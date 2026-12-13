"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";
import { formatearFechaRelativa } from "@/lib/fechas";
import { claseEstado, getEstadoDespachoLabel, type DespachoItem } from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * P6 · Conductor · Mis Despachos / Historial (4002:2062) + estados de vacío y
 * error/validación (4002:2212) en el mismo componente.
 */
export default function VistaConductorHistorial() {
  const router = useRouter();
  const [despachos, setDespachos] = useState<DespachoItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch("/api/despachos?alcance=todos", {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace("/login?next=/conductor/historial");
        return;
      }
      if (!res.ok) {
        setError(
          mensajeDeError(data, "No se pudo cargar el historial de despachos.")
        );
        return;
      }
      setDespachos(Array.isArray(data?.despachos) ? data.despachos : []);
    } catch {
      setError(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return despachos;
    return despachos.filter(
      (d) =>
        d.planta.toLowerCase().includes(q) ||
        d.codigo.toLowerCase().includes(q) ||
        d.patente.toLowerCase().includes(q) ||
        d.detalle.toLowerCase().includes(q) ||
        String(d.id_despacho).includes(q)
    );
  }, [despachos, busqueda]);

  const sinResultados = !cargando && !error && filtrados.length === 0;

  return (
    <section className="role-body" aria-label="Historial de despachos">
      <div>
        <p className="figma-kicker">MIS DESPACHOS</p>
        <h1 className="figma-title">Despachos</h1>
        <p className="figma-subtitle">Historial de despachos</p>
      </div>

      <div className="field-group">
        <label htmlFor="conductor-busqueda" className="field-label">
          Planta o ID Despacho
        </label>
        <input
          id="conductor-busqueda"
          type="text"
          className={`text-input ${sinResultados && busqueda.trim() ? "figma-input-error" : ""}`}
          placeholder="Ej. Planta Norte o DES-2026-001"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && <p className="loading-text">Cargando historial…</p>}

      {!cargando && error && (
        <div className="empty-box" role="alert">
          <div className="figma-alert">{error}</div>
          <button
            type="button"
            className="figma-btn figma-btn-outline figma-btn-full"
            onClick={() => void cargar()}
          >
            Reintentar
          </button>
        </div>
      )}

      {sinResultados && (
        <>
          <div className="figma-alert" role="alert">
            {busqueda.trim()
              ? "No se encontraron despachos asignados con esa planta o ID. Revisa los datos para continuar."
              : "No tienes despachos asignados en tu historial."}
          </div>
          {busqueda.trim() && (
            <button
              type="button"
              className="figma-btn figma-btn-dark figma-btn-full figma-btn-left"
              onClick={() => setBusqueda("")}
            >
              Limpiar búsqueda
            </button>
          )}
        </>
      )}

      {!cargando && !error && filtrados.length > 0 && (
        <ul className="figma-card-list">
          {filtrados.map((d) => {
            const count = d.imprevistos_count ?? 0;
            return (
              <li key={d.id_despacho}>
                <Link
                  className="figma-item-card"
                  href={`/conductor/despachos/${d.id_despacho}`}
                >
                  <span className="imprevisto-top">
                    <span className="imprevisto-folio">{d.codigo}</span>
                    <span className={claseEstado(d.estado)}>
                      {getEstadoDespachoLabel(d.estado)}
                    </span>
                  </span>
                  <span className="dispatch-meta">
                    {d.planta} · {d.patente}
                  </span>
                  <span className="dispatch-meta">
                    {d.detalle}
                    {count > 0
                      ? ` · ${count} ${count === 1 ? "imprevisto" : "imprevistos"}`
                      : ""}
                  </span>
                  <span className="imprevisto-meta">
                    {formatearFechaRelativa(d.fecha_programada)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="figma-spacer" />

      <div>
        <Link
          className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
          href="/conductor"
        >
          ← Volver
        </Link>
      </div>

      <BotonCerrarSesionFull />
    </section>
  );
}
