"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DespachoItem } from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * HU-02 · Buscar despacho (compartida por Coordinador de Despacho y Supervisor
 * de logística). Incluye todos los estados de la maqueta Figma como estados del
 * componente: carga, estado inicial, filtro, resultados, selección, validar
 * búsqueda, validar selección, P1 vacío y error de red.
 */
export default function VistaBuscarDespacho({
  rolTexto,
  basePath,
  mostrarPaso = true,
}: {
  rolTexto: string;
  basePath: "/coordinador" | "/supervisor";
  mostrarPaso?: boolean;
}) {
  const router = useRouter();
  const [despachos, setDespachos] = useState<DespachoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [validacion, setValidacion] = useState<"busqueda" | "seleccion" | null>(
    null
  );

  const cargar = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/despachos", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(`/login?next=${encodeURIComponent(`${basePath}/despachos`)}`);
        return;
      }
      if (!res.ok) {
        throw new Error(
          mensajeDeError(data, "No se pudieron cargar los despachos en curso.")
        );
      }
      setDespachos(Array.isArray(data?.despachos) ? data.despachos : []);
    } catch (err) {
      setLoadError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setLoading(false);
    }
  }, [basePath, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return despachos;
    return despachos.filter(
      (item) =>
        item.planta.toLowerCase().includes(q) ||
        item.patente.toLowerCase().includes(q) ||
        item.detalle.toLowerCase().includes(q) ||
        item.codigo.toLowerCase().includes(q) ||
        String(item.id_despacho).includes(q)
    );
  }, [despachos, query]);

  const estaVacio = !loading && !loadError && filtrados.length === 0;

  const handleSeleccionar = () => {
    if (selectedId != null && filtrados.some((d) => d.id_despacho === selectedId)) {
      setValidacion(null);
      router.push(`${basePath}/despachos/${selectedId}`);
      return;
    }
    if (!query.trim()) {
      setValidacion("busqueda");
      return;
    }
    setValidacion("seleccion");
  };

  return (
    <section className="role-body" aria-label="Buscar despacho">
      <div>
        <div className="role-top-row">
          <p className="figma-kicker">
            {mostrarPaso ? "PASO 1 DE 3" : "DESPACHOS"}
          </p>
          <span className="role-inline-label">{rolTexto}</span>
        </div>
        <h1 className="figma-title">Buscar despacho</h1>
        <p className="figma-subtitle">Encuentra el retiro afectado</p>
      </div>

      <div className="field-group">
        <label htmlFor="busqueda-despacho" className="field-label">
          Planta, cliente, ID o patente
        </label>
        <input
          id="busqueda-despacho"
          type="text"
          className={`text-input ${validacion === "busqueda" ? "figma-input-error" : ""}`}
          placeholder={
            validacion === "busqueda"
              ? "Indica una planta o patente"
              : "Ej. Planta Norte ; DES-2026-001; JKLP-82"
          }
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setValidacion(null);
            setSelectedId(null);
          }}
        />
      </div>

      {!loading && !loadError && !query.trim() && (
        <div className="field-group">
          <span className="field-label">Estado histórico de imprevistos</span>
          <Link className="figma-link-box" href={`${basePath}/imprevistos`}>
            <span>Ver todos</span>
          </Link>
        </div>
      )}

      {loading && (
        <p className="loading-text">Cargando despachos en curso…</p>
      )}

      {!loading && loadError && (
        <div className="empty-box" role="alert">
          <div className="figma-alert">{loadError}</div>
          <button
            type="button"
            className="figma-btn figma-btn-outline figma-btn-full"
            onClick={() => void cargar()}
          >
            Reintentar
          </button>
        </div>
      )}

      {estaVacio && (
        <div className="field-group" role="status">
          <h2 className="figma-title" style={{ fontSize: "20px" }}>
            No hay despachos en curso en esta planta
          </h2>
          <p className="figma-subtitle">
            Revisa el nombre de la planta o la patente, o busca otra planta.
          </p>
        </div>
      )}

      {!loading && !loadError && filtrados.length > 0 && (
        <div className="field-group">
          <span className="field-label">Despachos en curso</span>
          <div className="dispatch-list" role="listbox" aria-label="Despachos en curso">
            {filtrados.map((item) => {
              const selected = item.id_despacho === selectedId;
              return (
                <button
                  key={item.id_despacho}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`dispatch-item ${
                    selected ? "dispatch-item-selected" : ""
                  }`}
                  onClick={() => {
                    setSelectedId(item.id_despacho);
                    setValidacion(null);
                  }}
                >
                  <span className="dispatch-plant">{item.planta}</span>
                  <span className="dispatch-meta">
                    {item.patente} · {item.detalle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {validacion === "busqueda" && (
        <div className="figma-alert" role="alert">
          Debes indicar una planta o patente y seleccionar un despacho
        </div>
      )}

      {validacion === "seleccion" && (
        <div className="figma-alert" role="alert">
          Para continuar debes seleccionar un despacho
        </div>
      )}

      <div className="figma-spacer" />

      {estaVacio ? (
        <button
          type="button"
          className="figma-btn figma-btn-dark figma-btn-full figma-btn-left"
          onClick={() => {
            setQuery("");
            setSelectedId(null);
            setValidacion(null);
          }}
        >
          Buscar de nuevo
        </button>
      ) : (
        <>
          <div>
            <Link
              className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
              href={basePath}
            >
              ← Volver
            </Link>
          </div>
          <button
            type="button"
            className="figma-btn figma-btn-dark figma-btn-full figma-btn-left"
            disabled={loading}
            onClick={handleSeleccionar}
          >
            Seleccionar despacho
          </button>
        </>
      )}
    </section>
  );
}
