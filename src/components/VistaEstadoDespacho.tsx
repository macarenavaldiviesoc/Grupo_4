"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatearFechaRelativa } from "@/lib/fechas";
import {
  getEstadoDespachoLabel,
  type DespachoDetalleResponse,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * Pantalla compartida «Despacho - Estado» (Coordinador 4011:3308 y Supervisor 4002:3107).
 */
export default function VistaEstadoDespacho({
  id,
  basePath,
}: {
  id: string;
  basePath: "/coordinador" | "/supervisor";
}) {
  const router = useRouter();
  const [datos, setDatos] = useState<DespachoDetalleResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch(`/api/despachos/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`${basePath}/despachos/${id}/estado`)}`
        );
        return;
      }
      if (!res.ok) {
        setError(mensajeDeError(data, "No se pudo cargar el estado del despacho."));
        return;
      }
      setDatos(data as DespachoDetalleResponse);
    } catch {
      setError(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [basePath, id, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <section className="role-body">
        <p className="loading-text">Cargando estado del despacho…</p>
      </section>
    );
  }

  if (error || !datos) {
    return (
      <section className="role-body">
        <div className="figma-alert" role="alert">
          {error ?? "No se pudo cargar el despacho."}
        </div>
        <button
          type="button"
          className="figma-btn figma-btn-outline figma-btn-full"
          onClick={() => void cargar()}
        >
          Reintentar
        </button>
        <Link
          className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
          href={`${basePath}/despachos`}
        >
          ← Volver
        </Link>
      </section>
    );
  }

  const { despacho } = datos;
  const retiroIniciado = ["en_curso", "con_imprevisto", "completado"].includes(
    despacho.estado
  );
  const entregado = despacho.estado === "completado";

  return (
    <section className="role-body" aria-label="Estado del despacho">
      <div>
        <p className="figma-kicker">DETALLE DEL DESPACHO</p>
        <h1 className="figma-title">{despacho.codigo}</h1>
        <p className="figma-subtitle">
          Despacho: {despacho.planta} · {despacho.patente}
        </p>
      </div>

      <div className="figma-status-row">
        <span>Estado actual</span>
        <span className="figma-pill figma-pill-en_revision">
          {despacho.estado === "en_curso"
            ? "En curso"
            : getEstadoDespachoLabel(despacho.estado)}
        </span>
      </div>

      <div className="field-group">
        <span className="field-label">Descripción</span>
        <div className="figma-editable-box">
          <span style={{ color: "#666666" }}>{despacho.detalle}</span>
        </div>
      </div>

      <div className="field-group">
        <span className="field-label">Historial de estado</span>
        <ul className="figma-timeline">
          <li className="figma-timeline-step">
            <div className="figma-timeline-marker">
              <span className="figma-timeline-dot figma-timeline-dot-done" />
              <span className="figma-timeline-line" />
            </div>
            <div>
              <p className="figma-timeline-title">Despacho Creado</p>
              <p className="figma-timeline-meta">
                {formatearFechaRelativa(despacho.fecha_programada)} ·{" "}
                {despacho.coordinador_nombre
                  ? `Registrado por ${despacho.coordinador_nombre}`
                  : "Registrado por despachador/a"}
              </p>
            </div>
          </li>

          <li className="figma-timeline-step">
            <div className="figma-timeline-marker">
              <span
                className={`figma-timeline-dot ${
                  retiroIniciado ? "figma-timeline-dot-done" : ""
                }`}
              />
              <span className="figma-timeline-line" />
            </div>
            <div>
              <p
                className={`figma-timeline-title ${
                  !retiroIniciado ? "figma-timeline-title-pending" : ""
                }`}
              >
                Retiro de material
              </p>
              <p className="figma-timeline-meta">
                {retiroIniciado
                  ? despacho.jefe_nombre
                    ? `Supervisa: ${despacho.jefe_nombre}`
                    : "Jefe/a de operaciones"
                  : "Pendiente"}
              </p>
            </div>
          </li>

          <li className="figma-timeline-step">
            <div className="figma-timeline-marker">
              <span
                className={`figma-timeline-dot ${
                  entregado ? "figma-timeline-dot-done" : ""
                }`}
              />
            </div>
            <div>
              <p
                className={`figma-timeline-title ${
                  !entregado ? "figma-timeline-title-pending" : ""
                }`}
              >
                Entrega en destino
              </p>
              <p className="figma-timeline-meta">
                {entregado
                  ? formatearFechaRelativa(despacho.fecha_real_entrega)
                  : "Pendiente"}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div className="figma-spacer" />

      <div className="figma-actions-split">
        <Link
          className="figma-btn figma-btn-outline figma-btn-left"
          href={`${basePath}/despachos/${despacho.id_despacho}`}
        >
          ← Volver
        </Link>
        <Link className="figma-btn figma-btn-dark" href={basePath}>
          Despachos / Imprevistos
        </Link>
      </div>
    </section>
  );
}
