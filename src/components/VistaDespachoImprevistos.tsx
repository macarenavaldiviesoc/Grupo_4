"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";
import { formatearFechaRelativa } from "@/lib/fechas";
import {
  getEstadoP5Label,
  type DespachoDetalleResponse,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

function clasePillImprevisto(estado: string): string {
  switch (estado) {
    case "abierto":
      return "figma-pill figma-pill-creado";
    case "en_proceso":
      return "figma-pill figma-pill-en_revision";
    case "resuelto":
    case "cerrado":
      return "figma-pill figma-pill-resuelto";
    case "anulado":
      return "figma-pill figma-pill-anulado";
    default:
      return "figma-pill";
  }
}

function textoEstadoEnDespacho(estado: string): string {
  if (estado === "resuelto" || estado === "cerrado") return "Resuelto";
  return getEstadoP5Label(estado);
}

/**
 * Pantalla compartida de un despacho y sus imprevistos asociados:
 * - Coordinador (4002:2302): incluye botón «Registrar nuevo Imprevisto» si tiene permiso.
 * - Conductor (4001:1891): solo lectura de su despacho e imprevistos asociados.
 * - Supervisor (4002:3137): consulta del despacho e imprevistos, sin botón registrar.
 */
export default function VistaDespachoImprevistos({
  id,
  basePath,
  volverHref,
  permitirEstadoDespacho,
  mostrarBotonRegistrar,
}: {
  id: string;
  basePath: "/coordinador" | "/conductor" | "/supervisor";
  volverHref: string;
  permitirEstadoDespacho: boolean;
  mostrarBotonRegistrar: boolean;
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
          `/login?next=${encodeURIComponent(`${basePath}/despachos/${id}`)}`
        );
        return;
      }
      if (!res.ok) {
        setError(mensajeDeError(data, "No se pudo cargar el despacho."));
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
        <p className="loading-text">Cargando despacho…</p>
      </section>
    );
  }

  if (error || !datos) {
    return (
      <section className="role-body" aria-label="Error al cargar despacho">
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
          href={volverHref}
        >
          ← Volver
        </Link>
        <BotonCerrarSesionFull />
      </section>
    );
  }

  const { despacho, imprevistos, puede_registrar } = datos;
  const totalImprevistos = imprevistos.length;

  const resumenContenido = (
    <>
      <span className="imprevisto-folio">{despacho.codigo}</span>
      <span className="dispatch-meta" style={{ fontWeight: 700, color: "#666666" }}>
        {despacho.planta} · {despacho.patente}
      </span>
      <span className="imprevisto-meta">
        {despacho.detalle} · {totalImprevistos}{" "}
        {totalImprevistos === 1 ? "imprevisto" : "imprevistos"}
      </span>
    </>
  );

  return (
    <section className="role-body" aria-label="Imprevistos del despacho">
      <div className="field-group">
        <span className="figma-kicker">DESPACHO</span>
        {permitirEstadoDespacho ? (
          <Link
            className="figma-summary-box"
            href={`${basePath}/despachos/${despacho.id_despacho}/estado`}
          >
            {resumenContenido}
          </Link>
        ) : (
          <div className="figma-summary-box">{resumenContenido}</div>
        )}
      </div>

      <div className="field-group">
        <span className="field-label">Imprevistos ({totalImprevistos})</span>

        {totalImprevistos === 0 ? (
          <div className="figma-empty-card" role="status">
            <p className="figma-empty-title">Sin imprevistos registrados</p>
            <p className="figma-empty-desc">
              Este despacho no tiene imprevistos asociados por el momento.
            </p>
          </div>
        ) : (
          <ul className="figma-card-list">
            {imprevistos.map((imp) => (
              <li key={imp.id_imprevisto}>
                <Link
                  className="figma-item-card"
                  href={`${basePath}/imprevistos/${imp.id_imprevisto}`}
                >
                  <span className="imprevisto-top">
                    <span className="imprevisto-folio">{imp.folio}</span>
                    <span className={clasePillImprevisto(imp.estado)}>
                      {textoEstadoEnDespacho(imp.estado)}
                    </span>
                  </span>
                  <span className="dispatch-meta">
                    {imp.planta} · {imp.patente} · {imp.tipo_label}
                  </span>
                  <span className="imprevisto-meta">
                    {formatearFechaRelativa(imp.fecha_registro)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="figma-spacer" />

      {mostrarBotonRegistrar && puede_registrar && (
        <Link
          className="figma-btn figma-btn-dark figma-btn-full figma-btn-left"
          href={`${basePath}/despachos/${despacho.id_despacho}/registrar`}
        >
          Registrar nuevo Imprevisto
        </Link>
      )}

      <div>
        <Link
          className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
          href={volverHref}
        >
          ← Volver
        </Link>
      </div>

      <BotonCerrarSesionFull />
    </section>
  );
}
