"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatearFechaRelativa } from "@/lib/fechas";
import {
  LIMITES,
  TIPOS_IMPREVISTO,
  esTipoValido,
  getEstadoP5Label,
  validarTextoLibre,
  type ImprevistoDetalle,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

function clasePillDetalle(estado: string): string {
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
 * Pantalla compartida P5 · Detalle del imprevisto (Coordinador 2127:138 y
 * Supervisor 4002:3040). Muestra estado actual, tipo editable según permiso,
 * línea de tiempo real (En espera → En revisión → Finalizado), acceso al
 * despacho y retorno al listado.
 */
export default function VistaDetalleImprevistoP5({
  id,
  basePath,
  textoVolver,
}: {
  id: string;
  basePath: "/coordinador" | "/supervisor";
  textoVolver: string;
}) {
  const router = useRouter();
  const [imp, setImp] = useState<ImprevistoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [noExiste, setNoExiste] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [editandoTipo, setEditandoTipo] = useState(false);
  const [nuevoTipo, setNuevoTipo] = useState("");
  const [mostrarAnular, setMostrarAnular] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [enCurso, setEnCurso] = useState<"cambiar_tipo" | "anular" | null>(
    null
  );
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    setNoExiste(null);
    try {
      const res = await fetch(`/api/imprevistos/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`${basePath}/imprevistos/${id}`)}`
        );
        return;
      }
      if (res.status === 404) {
        setNoExiste(
          mensajeDeError(data, "El imprevisto que buscas no existe.")
        );
        return;
      }
      if (!res.ok) {
        setErrorCarga(
          mensajeDeError(data, "No se pudo cargar el imprevisto.")
        );
        return;
      }
      setImp(data as ImprevistoDetalle);
    } catch {
      setErrorCarga(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [basePath, id, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const ejecutarPatch = async (
    accion: "cambiar_tipo" | "anular",
    cuerpo: Record<string, unknown>
  ) => {
    if (enCurso) return;
    setEnCurso(accion);
    setErrorAccion(null);
    setExito(null);
    try {
      const res = await fetch(`/api/imprevistos/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion, ...cuerpo }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`${basePath}/imprevistos/${id}`)}`
        );
        return;
      }
      if (!res.ok) {
        setErrorAccion(
          mensajeDeError(data, "No se pudo guardar el cambio.")
        );
        return;
      }
      setImp(data as ImprevistoDetalle);
      setEditandoTipo(false);
      setNuevoTipo("");
      setMostrarAnular(false);
      setMotivo("");
      setExito(
        accion === "cambiar_tipo"
          ? "Tipo de imprevisto actualizado."
          : "Imprevisto anulado. El registro se conserva con su motivo."
      );
    } catch {
      setErrorAccion(
        "No hay conexión con el servidor (problema de red). Intenta de nuevo."
      );
    } finally {
      setEnCurso(null);
    }
  };

  const guardarTipo = () => {
    if (!esTipoValido(nuevoTipo)) {
      setErrorAccion("Selecciona el nuevo tipo de imprevisto.");
      return;
    }
    if (imp && nuevoTipo === imp.tipo) {
      setErrorAccion(
        "El imprevisto ya tiene ese tipo. Elige un tipo distinto para cambiarlo."
      );
      return;
    }
    void ejecutarPatch("cambiar_tipo", { tipo: nuevoTipo });
  };

  const enviarAnulacion = () => {
    const v = validarTextoLibre(
      motivo,
      "el motivo de la anulación",
      LIMITES.motivo.min,
      LIMITES.motivo.max
    );
    if (!v.ok) {
      setErrorAccion(v.error);
      return;
    }
    if (
      !window.confirm(
        "¿Anular este imprevisto? Quedará marcado como anulado con su motivo."
      )
    ) {
      return;
    }
    void ejecutarPatch("anular", { motivo: v.valor });
  };

  if (cargando) {
    return (
      <section className="role-body">
        <p className="loading-text">Cargando imprevisto…</p>
      </section>
    );
  }

  if (noExiste) {
    return (
      <section className="role-body" aria-label="Imprevisto no encontrado">
        <h1 className="figma-title">Imprevisto no encontrado</h1>
        <div className="figma-empty-card" role="status">
          <p className="figma-empty-desc">{noExiste}</p>
        </div>
        <Link
          className="figma-btn figma-btn-outline figma-btn-full"
          href={`${basePath}/imprevistos`}
        >
          {textoVolver}
        </Link>
      </section>
    );
  }

  if (errorCarga || !imp) {
    return (
      <section className="role-body">
        <div className="figma-alert" role="alert">
          {errorCarga ?? "No se pudo cargar el imprevisto."}
        </div>
        <button
          type="button"
          className="figma-btn figma-btn-outline figma-btn-full"
          onClick={() => void cargar()}
        >
          Reintentar
        </button>
      </section>
    );
  }

  const puedeEditarTipo = imp.acciones_permitidas.includes("cambiar_tipo");
  const puedeAnular = imp.acciones_permitidas.includes("anular");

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
      <div>
        <p className="figma-kicker">DETALLE DEL IMPREVISTO</p>
        <h1 className="figma-title">{imp.folio}</h1>
        <p className="figma-subtitle">
          Despacho: {imp.planta} · {imp.patente}
        </p>
      </div>

      <div className="figma-status-row">
        <span>Estado actual</span>
        <span className={clasePillDetalle(imp.estado)}>
          {getEstadoP5Label(imp.estado)}
        </span>
      </div>

      <div className="field-group">
        <span className="field-label">Tipo de imprevisto</span>
        <div className="figma-editable-box">
          <span>{imp.tipo_label}</span>
          {puedeEditarTipo && (
            <button
              type="button"
              className="figma-edit-link"
              onClick={() => {
                setEditandoTipo((v) => !v);
                setNuevoTipo(imp.tipo);
                setErrorAccion(null);
                setExito(null);
              }}
            >
              {editandoTipo ? "Cancelar" : "Editar"}
            </button>
          )}
        </div>
        {editandoTipo && puedeEditarTipo && (
          <div className="field-group" style={{ marginTop: "6px" }}>
            <select
              aria-label="Seleccionar nuevo tipo de imprevisto"
              className="select-input"
              value={nuevoTipo}
              disabled={enCurso !== null}
              onChange={(e) => {
                setNuevoTipo(e.target.value);
                setErrorAccion(null);
              }}
            >
              <option value="">Selecciona el nuevo tipo</option>
              {TIPOS_IMPREVISTO.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="figma-btn figma-btn-dark figma-btn-full"
              disabled={enCurso !== null}
              onClick={guardarTipo}
            >
              {enCurso === "cambiar_tipo" ? "Guardando…" : "Guardar tipo"}
            </button>
          </div>
        )}
      </div>

      {exito && (
        <div className="success-box" role="status">
          {exito}
        </div>
      )}

      {errorAccion && (
        <div className="figma-alert" role="alert">
          {errorAccion}
        </div>
      )}

      <div className="field-group">
        <span className="field-label">Historial de estado</span>
        <ul className="figma-timeline">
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

      {puedeAnular && (
        <div className="field-group">
          {!mostrarAnular ? (
            <button
              type="button"
              className="figma-edit-link"
              style={{ alignSelf: "flex-start", color: "#891212" }}
              onClick={() => {
                setMostrarAnular(true);
                setErrorAccion(null);
              }}
            >
              Anular imprevisto
            </button>
          ) : (
            <div className="action-block">
              <label htmlFor="motivo-p5" className="field-label">
                Anular imprevisto · motivo *
              </label>
              <textarea
                id="motivo-p5"
                className="textarea-input"
                maxLength={LIMITES.motivo.max}
                placeholder="Ej. Se registró en el despacho equivocado."
                value={motivo}
                disabled={enCurso !== null}
                onChange={(e) => {
                  setMotivo(e.target.value);
                  setErrorAccion(null);
                }}
              />
              <div className="figma-actions-split">
                <button
                  type="button"
                  className="figma-btn figma-btn-outline"
                  disabled={enCurso !== null}
                  onClick={() => setMostrarAnular(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={enCurso !== null}
                  onClick={enviarAnulacion}
                >
                  {enCurso === "anular" ? "Anulando…" : "Confirmar anulación"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="figma-spacer" />

      <div>
        <Link
          className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
          href={`${basePath}/despachos/${imp.id_despacho}/estado`}
        >
          Despacho
        </Link>
      </div>

      <Link
        className="figma-btn figma-btn-outline figma-btn-full"
        href={`${basePath}/imprevistos`}
      >
        {textoVolver}
      </Link>
    </section>
  );
}
