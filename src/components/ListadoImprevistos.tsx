"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FILTROS_ESTADO_IMPREVISTO,
  claseEstado,
  type ImprevistoListado,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

function formatearFecha(fecha: string): string {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

export default function ListadoImprevistos() {
  const router = useRouter();
  const [estado, setEstado] = useState("");
  const [items, setItems] = useState<ImprevistoListado[]>([]);
  const [puedeRegistrar, setPuedeRegistrar] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const qs = estado ? `?estado=${encodeURIComponent(estado)}` : "";
      const res = await fetch(`/api/imprevistos${qs}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace("/login?next=/imprevistos");
        return;
      }
      if (!res.ok) {
        setError(mensajeDeError(data, "No se pudieron cargar los imprevistos."));
        return;
      }
      setItems(Array.isArray(data?.imprevistos) ? data.imprevistos : []);
      setPuedeRegistrar(Boolean(data?.puede_registrar));
    } catch {
      setError(
        "No hay conexión con el servidor (problema de red, no de tus datos). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [estado, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <section className="app-body" aria-label="Listado de imprevistos">
      <div>
        <h1 className="screen-title">Imprevistos</h1>
        <p className="screen-subtitle">Registros con su estado actual</p>
      </div>

      <div className="field-group">
        <label htmlFor="filtro-estado" className="field-label">
          Filtrar por estado
        </label>
        <select
          id="filtro-estado"
          className="select-input"
          value={estado}
          disabled={cargando}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {FILTROS_ESTADO_IMPREVISTO.map((e) => (
            <option key={e.value} value={e.value}>
              {e.label}
            </option>
          ))}
        </select>
      </div>

      {cargando && <p className="loading-text">Cargando imprevistos…</p>}

      {!cargando && error && (
        <div className="empty-box" role="alert">
          <div className="alert-box">{error}</div>
          <button type="button" className="btn btn-secondary btn-full" onClick={() => void cargar()}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && items.length === 0 && (
        <div className="empty-box" role="status">
          <p>
            {estado
              ? "No hay imprevistos con ese estado. Elige «Todos los estados» para ver el resto."
              : "Todavía no hay imprevistos registrados que puedas ver."}
          </p>
          {puedeRegistrar && (
            <Link className="btn btn-primary btn-full" href="/imprevistos/nuevo">
              Registrar imprevisto
            </Link>
          )}
        </div>
      )}

      {!cargando && !error && items.length > 0 && (
        <>
          <ul className="imprevisto-list">
            {items.map((item) => (
              <li key={item.id_imprevisto}>
                <Link className="imprevisto-item" href={`/imprevistos/${item.id_imprevisto}`}>
                  <span className="imprevisto-top">
                    <span className="imprevisto-folio">{item.folio}</span>
                    <span className={claseEstado(item.estado)}>
                      {item.estado_label}
                    </span>
                  </span>
                  <span className="dispatch-meta">
                    {item.tipo_label} · {item.planta} · {item.patente}
                  </span>
                  <span className="imprevisto-meta">
                    {formatearFecha(item.fecha_registro)} · Registró: {item.registrado_por}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {puedeRegistrar && (
            <Link className="btn btn-primary btn-full" href="/imprevistos/nuevo">
              Registrar imprevisto
            </Link>
          )}
        </>
      )}
    </section>
  );
}
