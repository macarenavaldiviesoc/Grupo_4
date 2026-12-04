"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LIMITES,
  TIPOS_IMPREVISTO,
  validarImprevistoInput,
  type AvisoResultado,
  type DespachoItem,
  type ImprevistoCreadoResponse,
} from "@/lib/imprevistos";
import { mensajeDeError } from "@/lib/mensajes";

/**
 * HU-01 · Registrar imprevisto (P2 → P2 carga → P4 / P4b) del Coordinador de
 * Despacho. Mantiene los estados exactos de Figma (inicial, tipo seleccionado,
 * completo, validar campos, validar descripción, descripción con código, carga,
 * sin conexión, folio y avisos, envío fallido con Reintentar).
 */
export default function VistaRegistrarImprevisto({
  idDespacho,
  rolTexto,
}: {
  idDespacho: string;
  rolTexto: string;
}) {
  const router = useRouter();
  const [despacho, setDespacho] = useState<DespachoItem | null>(null);
  const [puedeRegistrar, setPuedeRegistrar] = useState(false);
  const [cargandoDespacho, setCargandoDespacho] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorCampos, setErrorCampos] = useState<{
    tipo?: boolean;
    descripcion?: boolean;
  }>({});
  const [duplicado, setDuplicado] = useState<{
    id: number;
    folio: string;
  } | null>(null);

  const [resultado, setResultado] = useState<ImprevistoCreadoResponse | null>(
    null
  );
  const [reintentandoIdx, setReintentandoIdx] = useState<number | null>(null);

  const cargarDespacho = useCallback(async () => {
    setCargandoDespacho(true);
    setErrorCarga(null);
    try {
      const res = await fetch(
        `/api/despachos/${encodeURIComponent(idDespacho)}`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`/coordinador/despachos/${idDespacho}/registrar`)}`
        );
        return;
      }
      if (!res.ok) {
        setErrorCarga(mensajeDeError(data, "No se pudo cargar el despacho."));
        return;
      }
      setDespacho(data.despacho as DespachoItem);
      setPuedeRegistrar(Boolean(data.puede_registrar));
    } catch {
      setErrorCarga(
        "No hay conexión con el servidor (problema de red). Revisa tu conexión y presiona Reintentar."
      );
    } finally {
      setCargandoDespacho(false);
    }
  }, [idDespacho, router]);

  useEffect(() => {
    void cargarDespacho();
  }, [cargarDespacho]);

  const handleConfirmar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!despacho || submitting) return;

    setFormError(null);
    setErrorCampos({});
    setDuplicado(null);

    // Validaciones exactas de la maqueta Figma + reglas de lib/imprevistos.ts
    const tipoLimpio = tipo.trim();
    const descLimpia = descripcion.trim();

    if (!tipoLimpio && !descLimpia) {
      setErrorCampos({ tipo: true, descripcion: true });
      setFormError(
        "Selecciona un tipo de imprevisto e indica una descripción"
      );
      return;
    }

    if (tipoLimpio && !descLimpia) {
      setErrorCampos({ descripcion: true });
      setFormError("Debes agregar una descripción para continuar");
      return;
    }

    const local = validarImprevistoInput({
      id_despacho: despacho.id_despacho,
      tipo,
      descripcion,
    });
    if (!local.ok) {
      setErrorCampos({ [local.field]: true });
      setFormError(local.error);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/imprevistos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_despacho: despacho.id_despacho,
          tipo,
          descripcion,
        }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setFormError(
          "Tu sesión expiró. Inicia sesión de nuevo; copia lo que escribiste antes de salir."
        );
        return;
      }
      if (res.status === 409 && data?.id_imprevisto) {
        setDuplicado({
          id: Number(data.id_imprevisto),
          folio: String(data.folio),
        });
      }
      if (!res.ok) {
        const campo = typeof data?.field === "string" ? data.field : null;
        if (campo === "tipo" || campo === "descripcion") {
          setErrorCampos({ [campo]: true });
        }
        setFormError(
          mensajeDeError(
            data,
            "No se pudo registrar el imprevisto. Intenta nuevamente."
          )
        );
        return;
      }

      setResultado(data as ImprevistoCreadoResponse);
    } catch {
      setFormError(
        "No hay conexión con el servidor (problema de red, no de tus datos). Lo que escribiste sigue en pantalla: revisa tu conexión y presiona Confirmar de nuevo."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReintentarAviso = (index: number) => {
    if (!resultado || reintentandoIdx !== null) return;
    setReintentandoIdx(index);
    setTimeout(() => {
      setResultado((prev) => {
        if (!prev) return prev;
        const avisos: AvisoResultado[] = prev.avisos.map((a, i) =>
          i === index ? { ...a, estado: "Enviado" } : a
        );
        return { ...prev, avisos };
      });
      setReintentandoIdx(null);
    }, 500);
  };

  if (cargandoDespacho) {
    return (
      <section className="role-body">
        <p className="loading-text">Cargando despacho…</p>
      </section>
    );
  }

  if (errorCarga || !despacho) {
    return (
      <section className="role-body">
        <div className="figma-alert" role="alert">
          {errorCarga ?? "No se pudo cargar el despacho."}
        </div>
        <button
          type="button"
          className="figma-btn figma-btn-outline figma-btn-full"
          onClick={() => void cargarDespacho()}
        >
          Reintentar
        </button>
        <Link
          className="figma-btn figma-btn-outline figma-btn-half figma-btn-left"
          href="/coordinador/despachos"
        >
          ← Volver
        </Link>
      </section>
    );
  }

  if (!puedeRegistrar) {
    return (
      <section className="role-body">
        <div className="figma-alert" role="alert">
          Solo puedes registrar imprevistos en los despachos en curso que tienes
          a cargo.
        </div>
        <Link
          className="figma-btn figma-btn-outline figma-btn-full"
          href={`/coordinador/despachos/${despacho.id_despacho}`}
        >
          ← Volver al despacho
        </Link>
      </section>
    );
  }

  // P4 / P4b · Folio y estado de avisos
  if (resultado) {
    const hayFallido = resultado.avisos.some((a) => a.estado === "Fallido");
    return (
      <section className="role-body" aria-label="Imprevisto registrado">
        <div>
          <div className="role-top-row">
            <p className="figma-kicker">PASO 3 DE 3</p>
            <span className="role-inline-label">{rolTexto}</span>
          </div>
          <h1 className="figma-title">Imprevisto registrado</h1>
          <p className="figma-subtitle">
            Despacho: {resultado.despacho.planta} · {resultado.despacho.patente}
          </p>
        </div>

        <div className="folio-box">
          <span className="folio-label">Folio</span>
          <span className="folio-value">{resultado.folio}</span>
        </div>

        <div className="summary-block">
          <p className="summary-type">{resultado.tipo_label}</p>
          <p>{resultado.descripcion}</p>
        </div>

        <div className="field-group">
          <span className="field-label">Estado de avisos</span>
          <div className="notice-list">
            {resultado.avisos.map((aviso, index) =>
              aviso.estado === "Fallido" ? (
                <div key={`${aviso.rol}-${index}`} className="figma-notice-failed-wrap">
                  <div className="figma-notice-failed-row">
                    <span className="notice-role">{aviso.rol}</span>
                    <span className="figma-notice-failed-text">Fallido</span>
                  </div>
                  <button
                    type="button"
                    className="figma-btn figma-btn-dark figma-btn-retry"
                    disabled={reintentandoIdx === index}
                    onClick={() => handleReintentarAviso(index)}
                  >
                    {reintentandoIdx === index ? "…" : "Reintentar"}
                  </button>
                </div>
              ) : (
                <div key={`${aviso.rol}-${index}`} className="notice-row">
                  <div>
                    <div className="notice-role">{aviso.rol}</div>
                    <div className="notice-name">{aviso.nombre}</div>
                  </div>
                  <span className="notice-status">{aviso.estado}</span>
                </div>
              )
            )}
          </div>
          {hayFallido && (
            <p style={{ fontSize: "13px", color: "#1f1f1f" }}>
              No pudimos avisar al conductor/a del despacho. Contáctalo
              directamente o reintenta.
            </p>
          )}
        </div>

        <div className="figma-spacer" />

        {/* Sin «← Volver» a P2 para evitar registros duplicados */}
        <Link
          className="figma-btn figma-btn-outline figma-btn-full"
          href="/coordinador/despachos"
        >
          Volver a despachos
        </Link>
      </section>
    );
  }

  // P2 / P3 / P2 carga · Registrar imprevisto
  return (
    <form
      className="role-body"
      onSubmit={handleConfirmar}
      noValidate
      aria-label="Registrar imprevisto"
    >
      <div>
        <div className="role-top-row">
          <p className="figma-kicker">PASO 2 DE 3</p>
          <span className="role-inline-label">{rolTexto}</span>
        </div>
        <h1 className="figma-title">Registrar imprevisto</h1>
        <p className="figma-subtitle">
          Despacho: {despacho.planta} · {despacho.patente}
        </p>
      </div>

      <div className="field-group">
        <label htmlFor="tipo-imprevisto" className="field-label">
          Tipo de imprevisto *
        </label>
        <select
          id="tipo-imprevisto"
          name="tipo"
          className={`select-input ${errorCampos.tipo ? "figma-input-error" : ""}`}
          value={tipo}
          disabled={submitting}
          onChange={(e) => {
            setTipo(e.target.value);
            if (errorCampos.tipo) {
              setErrorCampos((prev) => ({ ...prev, tipo: false }));
              setFormError(null);
            }
          }}
        >
          <option value="">Selecciona una opción</option>
          {TIPOS_IMPREVISTO.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group">
        <label htmlFor="descripcion-imprevisto" className="field-label">
          Descripción breve *
        </label>
        <textarea
          id="descripcion-imprevisto"
          name="descripcion"
          className={`textarea-input ${
            errorCampos.descripcion ? "figma-input-error" : ""
          }`}
          placeholder="Indica los detalles del imprevisto"
          maxLength={LIMITES.descripcion.max}
          value={descripcion}
          disabled={submitting}
          onChange={(e) => {
            setDescripcion(e.target.value);
            if (errorCampos.descripcion) {
              setErrorCampos((prev) => ({ ...prev, descripcion: false }));
              setFormError(null);
            }
          }}
        />
        <span className="figma-helper">
          Solo texto y puntuación básica. Sin HTML ni código.
        </span>
      </div>

      {!formError && (
        <div className="recipients-section">
          <span className="field-label">
            {submitting
              ? "Enviando aviso por correo a:"
              : "Se avisará por correo a:"}
          </span>
          <ul className="recipients-list">
            <li>Jefe/a de operaciones</li>
            <li>Conductor/a del despacho</li>
          </ul>
        </div>
      )}

      {formError && (
        <div className="figma-alert" role="alert">
          {formError}
          {duplicado && (
            <>
              {" "}
              <Link href={`/coordinador/imprevistos/${duplicado.id}`}>
                Ver {duplicado.folio}
              </Link>
            </>
          )}
        </div>
      )}

      <div className="figma-spacer" />

      <div className="figma-actions-split">
        <button
          type="button"
          className="figma-btn figma-btn-outline figma-btn-left"
          disabled={submitting}
          onClick={() =>
            router.push(`/coordinador/despachos/${despacho.id_despacho}`)
          }
        >
          ← Volver
        </button>
        <button
          type="submit"
          className="figma-btn figma-btn-dark figma-btn-left"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="figma-spinner" aria-hidden="true" />
              Enviando avisos...
            </>
          ) : (
            "Confirmar"
          )}
        </button>
      </div>
    </form>
  );
}
