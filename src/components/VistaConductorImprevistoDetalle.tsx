"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";
import { formatearFechaRelativa } from "@/lib/fechas";
import { getEstadoP5Label, type ImprevistoDetalle } from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * P6 · Conductor · ImprevistoDetalles (4002:2145).
 * Muestra el detalle del imprevisto asignado al despacho del conductor con su
 * línea de tiempo de estado, botón Volver, Despachos y Cerrar sesión.
 */
export default function VistaConductorImprevistoDetalle({
  id,
}: {
  id: string;
}) {
  const router = useRouter();
  const [imp, setImp] = useState<ImprevistoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch(`/api/imprevistos/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`/conductor/imprevistos/${id}`)}`
        );
        return;
      }
      if (!res.ok) {
        setError(
          mensajeDeError(data, "No se pudo cargar el detalle del imprevisto.")
        );
        return;
      }
      setImp(data as ImprevistoDetalle);
    } catch {
      setError(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [id, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <section className="role-body">
        <p className="loading-text">Cargando imprevisto…</p>
      </section>
    );
  }

  if (error || !imp) {
    return (
      <section className="role-body">
        <div className="figma-alert" role="alert">
          {error ?? "No se pudo cargar el imprevisto."}
        </div>
        <button
          type="button"
          className="figma-btn figma-btn-outline figma-btn-full"
          onClick={() => void cargar()}
        >
          Reintentar
        </button>
        <Link
          className="figma-btn figma-btn-outline figma-btn-full"
          href="/conductor"
        >
          Despachos
        </Link>
        <BotonCerrarSesionFull />
      </section>
    );
  }

  const estaEnEspera = imp.estado === "abierto";
  const alcanzoRevision = ["en_proceso", "resuelto", "cerrado"].includes(
    imp.estado
  );
  const estaEnRevision = imp.estado === "en_proceso";
  const estaFinalizado = ["resuelto", "cerrado"].includes(imp.estado);
  const estaAnulado = imp.estado === "anulado";

  const eventoRevision = imp.historial?.find(
    (h) =>
      h.accion.toLowerCase().includes("revisi") ||
      h.accion.toLowerCase().includes("cambio")
  );

  return (
    <section className="role-body" aria-label="Detalle del imprevisto">
      <div className="field-group">
        <span className="figma-kicker" style={{ textTransform: "none" }}>
          Imprevisto
        </span>

        <div className="figma-conductor-box">
          <div>
            <p className="imprevisto-folio">{imp.folio}</p>
            <p className="dispatch-meta" style={{ fontWeight: 700, color: "#666666" }}>
              {imp.planta} · {imp.patente}
            </p>
            {imp.despacho_detalle && (
              <p className="imprevisto-meta">{imp.despacho_detalle}</p>
            )}
          </div>

          <div>
            <p className="imprevisto-meta" style={{ color: "#444444" }}>
              {imp.tipo_label}
            </p>
            {imp.descripcion && (
              <p className="imprevisto-meta" style={{ marginTop: "4px" }}>
                {imp.descripcion}
              </p>
            )}
          </div>

          <p className="imprevisto-meta">
            Estado: {getEstadoP5Label(imp.estado)}
          </p>

          <ul className="figma-timeline" style={{ marginTop: "8px" }}>
            <li className="figma-timeline-step">
              <div className="figma-timeline-marker">
                <span className="figma-timeline-dot figma-timeline-dot-done" />
                <span className="figma-timeline-line" />
              </div>
              <div>
                <p className="figma-timeline-title">
                  En espera{estaEnEspera ? " (actual)" : ""}
                </p>
                <p className="figma-timeline-meta">
                  {formatearFechaRelativa(imp.fecha_registro)} · Registrado por{" "}
                  {imp.registrado_por}
                </p>
              </div>
            </li>

            <li className="figma-timeline-step">
              <div className="figma-timeline-marker">
                <span
                  className={`figma-timeline-dot ${
                    alcanzoRevision ? "figma-timeline-dot-done" : ""
                  }`}
                />
                <span className="figma-timeline-line" />
              </div>
              <div>
                <p
                  className={`figma-timeline-title ${
                    !alcanzoRevision ? "figma-timeline-title-pending" : ""
                  }`}
                >
                  En revisión{estaEnRevision ? " (actual)" : ""}
                </p>
                <p className="figma-timeline-meta">
                  {alcanzoRevision
                    ? eventoRevision
                      ? `${formatearFechaRelativa(eventoRevision.fecha_accion)} · ${eventoRevision.usuario_nombre}`
                      : "Jefe/a de operaciones"
                    : "Pendiente"}
                </p>
              </div>
            </li>

            <li className="figma-timeline-step">
              <div className="figma-timeline-marker">
                <span
                  className={`figma-timeline-dot ${
                    estaFinalizado || estaAnulado ? "figma-timeline-dot-done" : ""
                  }`}
                />
              </div>
              <div>
                <p
                  className={`figma-timeline-title ${
                    !estaFinalizado && !estaAnulado
                      ? "figma-timeline-title-pending"
                      : ""
                  }`}
                >
                  {estaAnulado
                    ? "Anulado (actual)"
                    : `Finalizado${estaFinalizado ? " (actual)" : ""}`}
                </p>
                <p className="figma-timeline-meta">
                  {estaAnulado
                    ? `${formatearFechaRelativa(imp.fecha_anulacion)} · ${imp.motivo_anulacion ?? ""}`
                    : estaFinalizado
                      ? `${formatearFechaRelativa(imp.fecha_resolucion)}${imp.descripcion_resolucion ? ` · ${imp.descripcion_resolucion}` : ""}`
                      : "Pendiente"}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div className="figma-spacer" />

      <div className="figma-actions-split">
        <Link
          className="figma-btn figma-btn-outline figma-btn-left"
          href={`/conductor/despachos/${imp.id_despacho}`}
        >
          ← Volver
        </Link>
        <Link
          className="figma-btn figma-btn-dark figma-btn-left"
          href="/conductor"
        >
          Despachos
        </Link>
      </div>

      <BotonCerrarSesionFull />
    </section>
  );
}
