"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatearFechaRelativa } from "@/lib/fechas";
import {
  FILTROS_P5,
  getEstadoP5Label,
  type ImprevistoListado,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

const POR_PAGINA = 6; // Notas · P5: Se muestran hasta 6 imprevistos en la lista a la vez

function clasePillP5(estado: string): string {
  switch (estado) {
    case "abierto":
      return "figma-pill figma-pill-creado";
    case "en_proceso":
      return "figma-pill figma-pill-en_revision";
    case "resuelto":
    case "cerrado":
      return "figma-pill figma-pill-finalizado";
    case "anulado":
      return "figma-pill figma-pill-anulado";
    default:
      return "figma-pill";
  }
}

/**
 * Sección compartida P5 · Estado de imprevistos | Seguimiento.
 * Reutilizada por Coordinador de Despacho (4011:3320, 2127:56, 2127:99, 2127:171)
 * y Supervisor de logística (4011:3286, 4002:2957, 4011:3299, 4002:3073).
 */
export default function VistaEstadoImprevistos({
  basePath,
  labelBusqueda = "ID Imprevisto, planta o patente",
}: {
  basePath: "/coordinador" | "/supervisor";
  labelBusqueda?: string;
}) {
  const router = useRouter();
  const [filtroEstado, setFiltroEstado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [items, setItems] = useState<ImprevistoListado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const qs = filtroEstado
        ? `?estado=${encodeURIComponent(filtroEstado)}`
        : "";
      const res = await fetch(`/api/imprevistos${qs}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`${basePath}/imprevistos`)}`
        );
        return;
      }
      if (!res.ok) {
        setError(
          mensajeDeError(data, "No se pudieron cargar los imprevistos.")
        );
        return;
      }
      setItems(Array.isArray(data?.imprevistos) ? data.imprevistos : []);
      setPagina(1);
    } catch {
      setError(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [basePath, filtroEstado, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.folio.toLowerCase().includes(q) ||
        item.planta.toLowerCase().includes(q) ||
        item.patente.toLowerCase().includes(q) ||
        item.tipo_label.toLowerCase().includes(q) ||
        String(item.id_imprevisto).includes(q)
    );
  }, [items, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = useMemo(() => {
    const inicio = (paginaActual - 1) * POR_PAGINA;
    return filtrados.slice(inicio, inicio + POR_PAGINA);
  }, [filtrados, paginaActual]);

  const filtroActual = FILTROS_P5.find((f) => f.value === filtroEstado);
  const tituloLista = busqueda.trim()
    ? basePath === "/coordinador"
      ? "Imprevistos de este despacho"
      : "Imprevistos"
    : filtroEstado && filtroActual
      ? `${filtroActual.label} (${filtrados.length})`
      : `Imprevistos (${filtrados.length})`;

  const sinResultados = !cargando && !error && filtrados.length === 0;

  return (
    <section className="role-body" aria-label="Estado de imprevistos">
      <div>
        <p className="figma-kicker">SEGUIMIENTO</p>
        <h1 className="figma-title">Estado de imprevistos</h1>
        <p className="figma-subtitle">
          Revisa en qué estado está cada imprevisto
        </p>
      </div>

      <div className="field-group">
        <label htmlFor="p5-busqueda" className="field-label">
          {busqueda.trim() && sinResultados
            ? "Folio, planta o patente"
            : labelBusqueda}
        </label>
        <div className="figma-input-wrap">
          <input
            id="p5-busqueda"
            type="text"
            className="text-input"
            placeholder="Ej. IMP-2026-001, Planta Norte o JK-LP-82"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
          />
          {busqueda.trim() ? (
            <button
              type="button"
              className="figma-input-action"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                setBusqueda("");
                setPagina(1);
              }}
            >
              ×
            </button>
          ) : (
            <span className="figma-input-action" aria-hidden="true">
              Buscar
            </span>
          )}
        </div>
      </div>

      <div className="figma-chips" role="tablist" aria-label="Filtrar por estado">
        {FILTROS_P5.map((chip) => {
          const activo = filtroEstado === chip.value;
          return (
            <button
              key={chip.value || "todos"}
              type="button"
              role="tab"
              aria-selected={activo}
              className={`figma-chip ${activo ? "figma-chip-active" : ""}`}
              disabled={cargando}
              onClick={() => {
                setFiltroEstado(chip.value);
                setPagina(1);
              }}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {cargando && <p className="loading-text">Cargando imprevistos…</p>}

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
          <div className="figma-empty-card" role="status">
            <p className="figma-empty-title">No encontramos imprevistos</p>
            <p className="figma-empty-desc">
              Revisa el folio, la planta o la patente e intenta otra vez.
            </p>
          </div>
          <button
            type="button"
            className="figma-btn figma-btn-outline figma-btn-full"
            onClick={() => {
              setBusqueda("");
              setFiltroEstado("");
              setPagina(1);
            }}
          >
            Limpiar búsqueda
          </button>
        </>
      )}

      {!cargando && !error && visibles.length > 0 && (
        <div className="field-group">
          <span className="field-label">{tituloLista}</span>
          <ul className="figma-card-list">
            {visibles.map((item) => (
              <li key={item.id_imprevisto}>
                <Link
                  className="figma-item-card"
                  href={`${basePath}/imprevistos/${item.id_imprevisto}`}
                >
                  <span className="imprevisto-top">
                    <span className="imprevisto-folio">{item.folio}</span>
                    <span className={clasePillP5(item.estado)}>
                      {getEstadoP5Label(item.estado)}
                    </span>
                  </span>
                  <span className="dispatch-meta">
                    {item.planta} · {item.patente} · {item.tipo_label}
                  </span>
                  <span className="imprevisto-meta">
                    {formatearFechaRelativa(item.fecha_registro)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {totalPaginas > 1 && (
            <div className="figma-pagination">
              <button
                type="button"
                className="figma-btn figma-btn-outline"
                style={{ minHeight: "36px", padding: "6px 12px" }}
                disabled={paginaActual <= 1}
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
              >
                ← Anterior
              </button>
              <span>
                Página {paginaActual} de {totalPaginas}
              </span>
              <button
                type="button"
                className="figma-btn figma-btn-outline"
                style={{ minHeight: "36px", padding: "6px 12px" }}
                disabled={paginaActual >= totalPaginas}
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              >
                Siguiente →
              </button>
            </div>
          )}
        </div>
      )}

      <div className="figma-spacer" />

      {!sinResultados && (
        <div>
          <Link
            className="figma-btn figma-btn-outline figma-btn-left"
            href={basePath}
          >
            ← Despachos/Imprevistos
          </Link>
        </div>
      )}
    </section>
  );
}
