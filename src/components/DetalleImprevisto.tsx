"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LIMITES,
  TIPOS_IMPREVISTO,
  claseEstado,
  esTipoValido,
  validarTextoLibre,
  type ImprevistoDetalle,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

type AccionEnCurso = "cambiar_tipo" | "cerrar" | "anular" | null;

function formatearFecha(fecha: string | null): string {
  if (!fecha) return "—";
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

export default function DetalleImprevisto({ id }: { id: string }) {
  const router = useRouter();
  const [imp, setImp] = useState<ImprevistoDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [noExiste, setNoExiste] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  // Formularios de acciones (lo escrito se conserva si hay error)
  const [nuevoTipo, setNuevoTipo] = useState("");
  const [resolucion, setResolucion] = useState("");
  const [motivo, setMotivo] = useState("");
  const [enCurso, setEnCurso] = useState<AccionEnCurso>(null);
  const [errorAccion, setErrorAccion] = useState<{ accion: AccionEnCurso; texto: string } | null>(
    null
  );
  const [exito, setExito] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    setNoExiste(null);
    try {
      const res = await fetch(`/api/imprevistos/${encodeURIComponent(id)}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(`/login?next=/imprevistos/${encodeURIComponent(id)}`);
        return;
      }
      if (res.status === 404) {
        setNoExiste(mensajeDeError(data, "El imprevisto que buscas no existe."));
        return;
      }
      if (!res.ok) {
        setErrorCarga(mensajeDeError(data, "No se pudo cargar el imprevisto."));
        return;
      }
      setImp(data as ImprevistoDetalle);
    } catch {
      setErrorCarga(
        "No hay conexión con el servidor (problema de red, no de tus datos). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargando(false);
    }
  }, [id, router]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const ejecutar = async (accion: Exclude<AccionEnCurso, null>, cuerpo: Record<string, unknown>) => {
    if (enCurso) return; // evita el doble envío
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
        router.replace(`/login?next=/imprevistos/${encodeURIComponent(id)}`);
        return;
      }
      if (!res.ok) {
        setErrorAccion({ accion, texto: mensajeDeError(data, "No se pudo guardar el cambio.") });
        return;
      }
      setImp(data as ImprevistoDetalle);
      setNuevoTipo("");
      setResolucion("");
      setMotivo("");
      setExito(
        accion === "cambiar_tipo"
          ? "Tipo de imprevisto actualizado."
          : accion === "cerrar"
            ? "Imprevisto finalizado."
            : "Imprevisto anulado. El registro se conserva con su motivo."
      );
    } catch {
      setErrorAccion({
        accion,
        texto:
          "No hay conexión con el servidor (problema de red, no de tus datos). Lo que escribiste sigue en pantalla: revisa tu conexión e intenta de nuevo.",
      });
    } finally {
      setEnCurso(null);
    }
  };

  // Primera capa: validación en la interfaz, con los mismos mensajes del servidor.
  const enviarTipo = () => {
    if (!esTipoValido(nuevoTipo)) {
      setErrorAccion({ accion: "cambiar_tipo", texto: "Selecciona el nuevo tipo de imprevisto." });
      return;
    }
    if (imp && nuevoTipo === imp.tipo) {
      setErrorAccion({
        accion: "cambiar_tipo",
        texto: "El imprevisto ya tiene ese tipo. Elige un tipo distinto para cambiarlo.",
      });
      return;
    }
    void ejecutar("cambiar_tipo", { tipo: nuevoTipo });
  };

  const enviarCierre = () => {
    const v = validarTextoLibre(
      resolucion,
      "la descripción de la resolución",
      LIMITES.resolucion.min,
      LIMITES.resolucion.max
    );
    if (!v.ok) {
      setErrorAccion({ accion: "cerrar", texto: v.error });
      return;
    }
    void ejecutar("cerrar", { descripcion_resolucion: v.valor });
  };

  const enviarAnulacion = () => {
    const v = validarTextoLibre(
      motivo,
      "el motivo de la anulación",
      LIMITES.motivo.min,
      LIMITES.motivo.max
    );
    if (!v.ok) {
      setErrorAccion({ accion: "anular", texto: v.error });
      return;
    }
    if (!window.confirm("¿Anular este imprevisto? Quedará marcado como anulado con su motivo.")) {
      return;
    }
    void ejecutar("anular", { motivo: v.valor });
  };

  if (cargando) {
    return (
      <section className="app-body">
        <p className="loading-text">Cargando imprevisto…</p>
      </section>
    );
  }

  if (noExiste) {
    return (
      <section className="app-body" aria-label="Imprevisto no encontrado">
        <h1 className="screen-title">Imprevisto no encontrado</h1>
        <div className="empty-box" role="status">
          <p>{noExiste}</p>
          <Link className="btn btn-secondary btn-full" href="/imprevistos">
            Volver al listado
          </Link>
        </div>
      </section>
    );
  }

  if (errorCarga || !imp) {
    return (
      <section className="app-body">
        <h1 className="screen-title">Imprevisto</h1>
        <div className="empty-box" role="alert">
          <div className="alert-box">{errorCarga ?? "No se pudo cargar el imprevisto."}</div>
          <button type="button" className="btn btn-secondary btn-full" onClick={() => void cargar()}>
            Reintentar
          </button>
        </div>
      </section>
    );
  }

  const puede = (a: "cambiar_tipo" | "cerrar" | "anular") => imp.acciones_permitidas.includes(a);
  const errorDe = (a: AccionEnCurso) =>
    errorAccion && errorAccion.accion === a ? (
      <div className="alert-box" role="alert">
        {errorAccion.texto}
      </div>
    ) : null;

  return (
    <section className="app-body" aria-label="Detalle del imprevisto">
      <div>
        <p className="step-label">
          <Link href="/imprevistos">← Imprevistos</Link>
        </p>
        <h1 className="screen-title">{imp.folio}</h1>
        <p className="screen-subtitle">
          Despacho: {imp.planta} · {imp.patente}
        </p>
      </div>

      <div className="imprevisto-top">
        <span className="summary-type">{imp.tipo_label}</span>
        <span className={claseEstado(imp.estado)}>{imp.estado_label}</span>
      </div>

      <div className="summary-block">
        <p>{imp.descripcion}</p>
        <p className="imprevisto-meta">
          Registrado el {formatearFecha(imp.fecha_registro)} por {imp.registrado_por}
        </p>
      </div>

      {imp.estado === "cerrado" && (
        <div className="summary-block">
          <span className="field-label">Resolución</span>
          <p>{imp.descripcion_resolucion}</p>
          <p className="imprevisto-meta">Finalizado el {formatearFecha(imp.fecha_resolucion)}</p>
        </div>
      )}

      {imp.estado === "anulado" && (
        <div className="summary-block">
          <span className="field-label">Motivo de la anulación</span>
          <p>{imp.motivo_anulacion}</p>
          <p className="imprevisto-meta">Anulado el {formatearFecha(imp.fecha_anulacion)}</p>
        </div>
      )}

      {exito && (
        <div className="success-box" role="status">
          {exito}
        </div>
      )}

      {imp.acciones_permitidas.length === 0 && (
        <p className="imprevisto-meta">
          {imp.estado === "cerrado" || imp.estado === "anulado"
            ? "Este imprevisto ya no admite cambios."
            : "Tu rol puede consultar este imprevisto, pero no modificarlo."}
        </p>
      )}

      {puede("cambiar_tipo") && (
        <div className="action-block">
          <label htmlFor="nuevo-tipo" className="field-label">
            Cambiar tipo de imprevisto
          </label>
          <select
            id="nuevo-tipo"
            className={`select-input ${errorAccion?.accion === "cambiar_tipo" ? "input-error" : ""}`}
            value={nuevoTipo}
            disabled={enCurso !== null}
            onChange={(e) => {
              setNuevoTipo(e.target.value);
              if (errorAccion?.accion === "cambiar_tipo") setErrorAccion(null);
            }}
          >
            <option value="">Selecciona el nuevo tipo.</option>
            {TIPOS_IMPREVISTO.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {errorDe("cambiar_tipo")}
          <button
            type="button"
            className="btn btn-secondary btn-full"
            disabled={enCurso !== null}
            onClick={enviarTipo}
          >
            {enCurso === "cambiar_tipo" ? "Guardando…" : "Guardar tipo"}
          </button>
        </div>
      )}

      {puede("cerrar") && (
        <div className="action-block">
          <label htmlFor="resolucion" className="field-label">
            Finalizar imprevisto · descripción de la resolución *
          </label>
          <textarea
            id="resolucion"
            className={`textarea-input ${errorAccion?.accion === "cerrar" ? "input-error" : ""}`}
            maxLength={LIMITES.resolucion.max}
            placeholder="Ej. Se reasignó personal de bodega y el retiro salió a las 14:30."
            value={resolucion}
            disabled={enCurso !== null}
            onChange={(e) => {
              setResolucion(e.target.value);
              if (errorAccion?.accion === "cerrar") setErrorAccion(null);
            }}
          />
          <span className="char-count">
            {resolucion.trim().length}/{LIMITES.resolucion.max}
          </span>
          {errorDe("cerrar")}
          <button
            type="button"
            className="btn btn-primary btn-full"
            disabled={enCurso !== null}
            onClick={enviarCierre}
          >
            {enCurso === "cerrar" ? "Finalizando…" : "Finalizar imprevisto"}
          </button>
        </div>
      )}

      {puede("anular") && (
        <div className="action-block">
          <label htmlFor="motivo" className="field-label">
            Anular imprevisto · motivo *
          </label>
          <textarea
            id="motivo"
            className={`textarea-input ${errorAccion?.accion === "anular" ? "input-error" : ""}`}
            maxLength={LIMITES.motivo.max}
            placeholder="Ej. Se registró en el despacho equivocado."
            value={motivo}
            disabled={enCurso !== null}
            onChange={(e) => {
              setMotivo(e.target.value);
              if (errorAccion?.accion === "anular") setErrorAccion(null);
            }}
          />
          <span className="char-count">
            {motivo.trim().length}/{LIMITES.motivo.max}
          </span>
          {errorDe("anular")}
          <button
            type="button"
            className="btn btn-danger btn-full"
            disabled={enCurso !== null}
            onClick={enviarAnulacion}
          >
            {enCurso === "anular" ? "Anulando…" : "Anular imprevisto"}
          </button>
        </div>
      )}
    </section>
  );
}
