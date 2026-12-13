"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";
import type { DespachoItem } from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * P6 · Conductor · PantallaPrincipal (4001:1989).
 * Inicio del conductor: muestra su(s) despacho(s) en curso o próximos
 * asignados, acceso al Historial y Cerrar sesión. No registra imprevistos.
 */
export default function VistaConductorPrincipal() {
  const router = useRouter();
  const [despachos, setDespachos] = useState<DespachoItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch("/api/despachos", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace("/login?next=/conductor");
        return;
      }
      if (!res.ok) {
        setError(
          mensajeDeError(data, "No se pudieron cargar tus despachos asignados.")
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

  return (
    <section className="role-body" aria-label="Mis despachos">
      <div>
        <p className="figma-kicker">MIS DESPACHOS</p>
        <h1 className="figma-title">Despacho en curso o próximo</h1>
        <p className="figma-subtitle">Despachos que tienes asignados</p>
      </div>

      {cargando && <p className="loading-text">Cargando tus despachos…</p>}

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

      {!cargando && !error && despachos.length === 0 && (
        <div className="figma-empty-card" role="status">
          <p className="figma-empty-title">Sin despachos en curso</p>
          <p className="figma-empty-desc">
            No tienes despachos activos o próximos asignados en este momento.
          </p>
        </div>
      )}

      {!cargando && !error && despachos.length > 0 && (
        <ul className="figma-card-list">
          {despachos.map((d) => {
            const count = d.imprevistos_count ?? 0;
            return (
              <li key={d.id_despacho}>
                <Link
                  className="figma-summary-box"
                  href={`/conductor/despachos/${d.id_despacho}`}
                >
                  <span className="imprevisto-folio">
                    {d.planta} · {d.patente}
                  </span>
                  <span className="imprevisto-meta">
                    {d.detalle} · {count}{" "}
                    {count === 1 ? "imprevisto" : "imprevistos"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="field-group" style={{ marginTop: "12px" }}>
        <div>
          <p className="field-label">Mis Despachos</p>
          <p className="imprevisto-meta">Historial de Despachos</p>
        </div>
        <Link
          className="figma-btn figma-btn-dark figma-btn-full figma-btn-left"
          href="/conductor/historial"
        >
          Historial
        </Link>
      </div>

      <Link className="figma-link-box" href="/maqueta">
        <span>Otras pantallas (maqueta)</span>
        <span aria-hidden="true">›</span>
      </Link>

      <div className="figma-spacer" />

      <BotonCerrarSesionFull />
    </section>
  );
}
