"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  claseEstado,
  ESTADOS_DESPACHO,
  getEstadoDespachoLabel,
  NOTA_AVISOS_PENDIENTES,
} from "@/lib/imprevistos";
import {
  CAMBIOS,
  CASOS_ABIERTOS,
  DESPACHOS_CLIENTE,
  DESPACHOS_HOY,
  FALLOS,
  GUIAS_SIN_FACTURA,
  IMPREVISTOS_POR_TIPO,
  NOTIFICACIONES,
  PERMISOS,
  PROXIMOS_DESPACHOS,
  REPOSICIONES,
  ROLES_MAQUETA,
  SEGUIMIENTO_CLIENTE,
  TIEMPO_POR_PLANTA,
  USUARIOS,
} from "@/lib/maqueta";

/**
 * Pantallas del Figma final que todavía no tienen backend.
 * Son navegables pero no leen ni guardan datos: todo es de ejemplo.
 */

const M = "/maqueta";

function Aviso() {
  return (
    <p className="maqueta-aviso" role="note">
      Pantalla de maqueta · datos de ejemplo, sin conexión a la base
    </p>
  );
}

function Pantalla({
  titulo,
  subtitulo,
  kicker,
  volver,
  children,
}: {
  titulo: string;
  subtitulo?: string;
  kicker?: string;
  volver?: string;
  children?: ReactNode;
}) {
  return (
    <section className="role-body">
      <Aviso />
      {volver && (
        <Link className="maqueta-volver" href={volver}>
          ← Volver
        </Link>
      )}
      <div>
        {kicker && <p className="figma-kicker">{kicker}</p>}
        <h1 className="figma-title">{titulo}</h1>
        {subtitulo && <p className="figma-subtitle">{subtitulo}</p>}
      </div>
      {children}
    </section>
  );
}

function Fila({ izq, der }: { izq: ReactNode; der: ReactNode }) {
  return (
    <div className="maqueta-fila">
      <span>{izq}</span>
      <span className="maqueta-fila-der">{der}</span>
    </div>
  );
}

function Exito({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="folio-box">
      <span className="folio-label">Listo</span>
      <span className="folio-value">{titulo}</span>
      {children && <span className="figma-helper">{children}</span>}
    </div>
  );
}

/* ---------------- Índice ---------------- */

function Indice() {
  return (
    <Pantalla
      titulo="Otras pantallas"
      subtitulo="Pantallas del diseño final que aún no están conectadas a la base de datos."
    >
      {ROLES_MAQUETA.map((g) => (
        <div key={g.rol} className="maqueta-grupo">
          <p className="figma-kicker">{g.rol}</p>
          <ul className="figma-card-list">
            {g.pantallas.map((p) => (
              <li key={p.href}>
                <Link className="figma-link-box" href={p.href}>
                  <span>{p.titulo}</span>
                  <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link className="figma-btn figma-btn-outline figma-btn-full" href="/">
        Ir a mi inicio
      </Link>
    </Pantalla>
  );
}

/* ---------------- Coordinador ---------------- */

function CoordinadorHoy() {
  return (
    <Pantalla
      kicker="Coordinador de Despacho"
      titulo="Despachos de hoy"
      subtitulo="Lunes 14 de diciembre"
      volver={M}
    >
      <ul className="figma-card-list">
        {DESPACHOS_HOY.map((d) => (
          <li key={d.patente} className="figma-item-card">
            <strong>{d.planta}</strong>
            <span className="figma-helper">
              {d.patente} · {d.carga}
            </span>
            <span className={claseEstado("en_curso")} style={{ alignSelf: "flex-start" }}>
              {getEstadoDespachoLabel("en_curso")}
            </span>
          </li>
        ))}
      </ul>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/reposiciones`}>
        Reposiciones programadas
      </Link>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/guia`}>
        Guía de despacho
      </Link>
    </Pantalla>
  );
}

function CasoAbierto() {
  return (
    <Pantalla titulo="Ya hay un caso abierto" volver={M}>
      <div className="figma-alert">
        Este despacho ya tiene el imprevisto IMP-2026-004 abierto. Agrega la
        información a ese caso en vez de crear uno nuevo.
      </div>
      <div className="figma-summary-box">
        <strong>IMP-2026-004 · Retraso en ruta</strong>
        <span className="figma-helper">Planta Norte · JK-LP-82</span>
        <span className={claseEstado("abierto")} style={{ alignSelf: "flex-start" }}>
          Abierto
        </span>
      </div>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/jefe/caso`}>
        Ver caso abierto
      </Link>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={M}>
        Cancelar
      </Link>
    </Pantalla>
  );
}

function Borrador() {
  return (
    <Pantalla titulo="Guardado como borrador" volver={M}>
      <Exito titulo="Imprevisto guardado sin enviar">
        Puedes terminarlo cuando vuelva la conexión.
      </Exito>
      <div className="figma-summary-box">
        <strong>Carga no lista</strong>
        <span className="figma-helper">Planta Sur · BZ-XD-39 · hoy 10:42</span>
      </div>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={M}>
        Volver al inicio
      </Link>
    </Pantalla>
  );
}

function Reposiciones() {
  const [lista, setLista] = useState(REPOSICIONES.map((r) => ({ ...r })));
  return (
    <Pantalla
      kicker="Coordinador de Despacho"
      titulo="Reposiciones programadas"
      subtitulo="Despachos que se repiten solos"
      volver={M}
    >
      <ul className="figma-card-list">
        {lista.map((r, i) => (
          <li key={r.estacion} className="figma-item-card">
            <div className="maqueta-fila">
              <strong>{r.estacion}</strong>
              <button
                type="button"
                className={`figma-chip ${r.activa ? "figma-chip-active" : ""}`}
                aria-pressed={r.activa}
                onClick={() =>
                  setLista((l) => l.map((x, j) => (j === i ? { ...x, activa: !x.activa } : x)))
                }
              >
                {r.activa ? "Activa" : "Pausada"}
              </button>
            </div>
            <span className="figma-helper">
              {r.frecuencia} · {r.hora}
            </span>
          </li>
        ))}
      </ul>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/reposiciones/nueva`}>
        Programar reposición
      </Link>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/reposiciones/pausado`}>
        Pausar un día
      </Link>
    </Pantalla>
  );
}

function NuevaReposicion() {
  const [dias, setDias] = useState<string[]>(["L", "M", "X", "J", "V"]);
  const [listo, setListo] = useState(false);
  const todos = ["L", "M", "X", "J", "V", "S", "D"];
  if (listo) {
    return (
      <Pantalla titulo="Reposición programada" volver={`${M}/reposiciones`}>
        <Exito titulo="Estación Centro · 14:00">Se repetirá los días elegidos.</Exito>
        <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/reposiciones`}>
          Ver reposiciones
        </Link>
      </Pantalla>
    );
  }
  return (
    <Pantalla titulo="Programar reposición" volver={`${M}/reposiciones`}>
      <div className="field-group">
        <label className="field-label" htmlFor="m-estacion">Estación</label>
        <select id="m-estacion" className="select-input" defaultValue="Estación Centro">
          <option>Estación Norte</option>
          <option>Estación Sur</option>
          <option>Estación Centro</option>
        </select>
      </div>
      <div className="field-group">
        <span className="field-label">Días</span>
        <div className="figma-chips">
          {todos.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={dias.includes(d)}
              className={`figma-chip ${dias.includes(d) ? "figma-chip-active" : ""}`}
              onClick={() =>
                setDias((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))
              }
            >
              {d}
            </button>
          ))}
        </div>
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="m-hora">Hora</label>
        <input id="m-hora" className="text-input" type="time" defaultValue="14:00" />
      </div>
      <div className="figma-spacer" />
      <button
        type="button"
        className="figma-btn figma-btn-dark figma-btn-full"
        disabled={dias.length === 0}
        onClick={() => setListo(true)}
      >
        Guardar
      </button>
    </Pantalla>
  );
}

function DiaPausado() {
  return (
    <Pantalla titulo="Día pausado" volver={`${M}/reposiciones`}>
      <Exito titulo="Martes 15 de diciembre">
        Ese día no se crearán reposiciones. El resto sigue igual.
      </Exito>
      <ul className="figma-card-list">
        {REPOSICIONES.filter((r) => r.activa).map((r) => (
          <li key={r.estacion} className="figma-item-card">
            <strong>{r.estacion}</strong>
            <span className="figma-helper">Martes 15 · sin despacho</span>
          </li>
        ))}
      </ul>
      <button type="button" className="figma-btn figma-btn-outline figma-btn-full">
        Deshacer pausa
      </button>
    </Pantalla>
  );
}

function Guia() {
  return (
    <Pantalla kicker="Despacho 000123" titulo="Guía de despacho" volver={M}>
      <div className="figma-summary-box">
        <Fila izq="N° de guía" der="10470" />
        <Fila izq="Estación" der="Estación Norte" />
        <Fila izq="Patente" der="JK-LP-82" />
        <Fila izq="Carga" der="12.000 L" />
        <Fila izq="Fecha" der="11/12/2026" />
      </div>
      <span className={claseEstado("en_curso")} style={{ alignSelf: "flex-start" }}>
        {getEstadoDespachoLabel("en_curso")}
      </span>
      <div className="figma-spacer" />
      <button type="button" className="figma-btn figma-btn-outline figma-btn-full">
        Descargar guía
      </button>
    </Pantalla>
  );
}

/* ---------------- Facturación ---------------- */

function Facturacion() {
  return (
    <Pantalla
      kicker="Facturación"
      titulo="Guías sin factura"
      subtitulo="Plazo: día 10 del mes siguiente"
      volver={M}
    >
      <ul className="figma-card-list">
        {GUIAS_SIN_FACTURA.map((g) => (
          <li key={g.guia}>
            <Link className="figma-item-card" href={`${M}/facturacion/asociar/${g.guia}`}>
              <div className="maqueta-fila">
                <strong>Guía {g.guia}</strong>
                {g.vencida && <span className="maqueta-tag-peligro">Vencida</span>}
              </div>
              <span className="figma-helper">
                {g.estacion} · entregada {g.entregada} · plazo {g.plazo}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

/** Largo de un N° de guía de despacho (ej.: 10311). */
const LARGO_GUIA = 5;

function AsociarFactura({ guiaInicial }: { guiaInicial: string }) {
  const [numGuia, setNumGuia] = useState(guiaInicial);
  const [factura, setFactura] = useState("");
  const [asociada, setAsociada] = useState(false);

  // Solo se acepta un N° que corresponda a una guía de despacho sin factura.
  const guia = GUIAS_SIN_FACTURA.find((g) => g.guia === numGuia);
  const errorGuia =
    numGuia.length === LARGO_GUIA && !guia
      ? "No hay una guía de despacho sin factura con ese número."
      : null;

  if (asociada && guia) {
    return (
      <Pantalla titulo="Factura asociada" volver={`${M}/facturacion`}>
        <Exito titulo={`Factura ${factura} · Guía ${guia.guia}`}>{guia.estacion}</Exito>
        <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/facturacion`}>
          Volver a guías
        </Link>
      </Pantalla>
    );
  }

  return (
    <Pantalla titulo="Asociar factura" kicker="Facturación" volver={`${M}/facturacion`}>
      <div className="field-group">
        <label className="field-label" htmlFor="m-guia">N° de guía de despacho</label>
        <input
          id="m-guia"
          className={`text-input ${errorGuia ? "figma-input-error" : ""}`}
          inputMode="numeric"
          maxLength={LARGO_GUIA}
          value={numGuia}
          onChange={(e) => setNumGuia(e.target.value.replace(/\D/g, "").slice(0, LARGO_GUIA))}
          placeholder="Ej.: 10311"
          aria-invalid={errorGuia ? true : undefined}
          aria-describedby="m-guia-ayuda"
        />
        <span id="m-guia-ayuda" className="figma-helper" role={errorGuia ? "alert" : undefined}>
          {errorGuia ?? `Solo números, ${LARGO_GUIA} dígitos.`}
        </span>
      </div>
      {guia && (
        <div className="figma-summary-box">
          <Fila izq="Estación" der={guia.estacion} />
          <Fila izq="Entregada" der={guia.entregada} />
          <Fila izq="Plazo" der={guia.plazo} />
        </div>
      )}
      <div className="field-group">
        <label className="field-label" htmlFor="m-factura">N° de factura</label>
        <input
          id="m-factura"
          className="text-input"
          inputMode="numeric"
          value={factura}
          onChange={(e) => setFactura(e.target.value.replace(/\D/g, ""))}
          placeholder="Ej.: 5521"
        />
      </div>
      <div className="figma-spacer" />
      <button
        type="button"
        className="figma-btn figma-btn-dark figma-btn-full"
        disabled={!guia || !factura}
        onClick={() => setAsociada(true)}
      >
        Asociar
      </button>
    </Pantalla>
  );
}

/* ---------------- Conductor ---------------- */

function DespachoHoy({ conGuia }: { conGuia: boolean }) {
  return (
    <Pantalla kicker="Conductor/a" titulo="Despacho de hoy" volver={M}>
      <div className="figma-summary-box">
        <strong>Planta Norte</strong>
        <span className="figma-helper">JK-LP-82 · Residuos peligrosos · 08:00</span>
        <span className={claseEstado("en_curso")} style={{ alignSelf: "flex-start" }}>
          {getEstadoDespachoLabel("en_curso")}
        </span>
      </div>
      {conGuia ? (
        <Link className="figma-link-box" href={`${M}/guia`}>
          <span>Guía 10470</span>
          <span aria-hidden="true">›</span>
        </Link>
      ) : (
        <div className="figma-empty-card">
          <span className="figma-empty-title">Sin guía todavía</span>
          <span className="figma-empty-desc">La oficina la cargará antes de salir.</span>
        </div>
      )}
      <div className="figma-spacer" />
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/conductor/entrega`}>
        Confirmar entrega
      </Link>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/conductor/reportar`}>
        Reportar imprevisto
      </Link>
    </Pantalla>
  );
}

function ConfirmarEntrega() {
  const [litros, setLitros] = useState("12000");
  const diferencia = litros !== "" && Number(litros) !== 12000;
  return (
    <Pantalla titulo="Confirmar entrega" kicker="Guía 10470" volver={`${M}/conductor/despacho-hoy-guia`}>
      <div className="figma-summary-box">
        <Fila izq="En la guía" der="12.000 L" />
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="m-litros">Litros entregados</label>
        <input
          id="m-litros"
          className="text-input"
          inputMode="numeric"
          value={litros}
          onChange={(e) => setLitros(e.target.value.replace(/\D/g, ""))}
        />
      </div>
      <div className="figma-spacer" />
      <Link
        className="figma-btn figma-btn-dark figma-btn-full"
        href={diferencia ? `${M}/conductor/diferencia` : `${M}/conductor/entrega-confirmada`}
      >
        Confirmar
      </Link>
    </Pantalla>
  );
}

function EntregaConfirmada() {
  return (
    <Pantalla titulo="Entrega confirmada" volver={M}>
      <Exito titulo="Guía 10470 · 12.000 L">Hoy, 10:15</Exito>
      <span className={claseEstado("completado")} style={{ alignSelf: "flex-start" }}>
        {getEstadoDespachoLabel("completado")}
      </span>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={M}>
        Volver al inicio
      </Link>
    </Pantalla>
  );
}

function Diferencia() {
  return (
    <Pantalla titulo="Diferencia detectada" volver={`${M}/conductor/entrega`}>
      <div className="figma-alert">
        Entregaste 11.500 L y la guía dice 12.000 L (500 L menos).
      </div>
      <p className="figma-helper">
        Se registrará un imprevisto para que la oficina lo revise.
      </p>
      <div className="figma-spacer" />
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/conductor/reportar`}>
        Reportar diferencia
      </Link>
      <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/conductor/entrega`}>
        Corregir litros
      </Link>
    </Pantalla>
  );
}

function ReportarRapido() {
  const tipos = ["Retraso en ruta", "Falla de vehículo", "Carga no lista", "Otro"];
  const [tipo, setTipo] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  if (enviado) {
    return (
      <Pantalla titulo="Imprevisto registrado" volver={M}>
        <div className="folio-box">
          <span className="folio-label">Folio</span>
          <span className="folio-value">IMP-2026-005</span>
        </div>
        <div className="notice-list">
          <div className="notice-row">
            <span className="notice-role">Jefe/a de Operaciones</span>
            <span className="notice-status">Pendiente</span>
          </div>
        </div>
        <p className="figma-helper">{NOTA_AVISOS_PENDIENTES}</p>
        <Link className="figma-btn figma-btn-dark figma-btn-full" href={M}>
          Volver al inicio
        </Link>
      </Pantalla>
    );
  }
  return (
    <Pantalla titulo="Reportar imprevisto" subtitulo="Planta Norte · JK-LP-82" volver={M}>
      <div className="field-group">
        <span className="field-label">¿Qué pasó?</span>
        <div className="figma-chips">
          {tipos.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tipo === t}
              className={`figma-chip ${tipo === t ? "figma-chip-active" : ""}`}
              onClick={() => setTipo(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="m-detalle">Detalle (opcional)</label>
        <textarea id="m-detalle" className="textarea-input" rows={3} />
      </div>
      <div className="figma-spacer" />
      <button
        type="button"
        className="figma-btn figma-btn-dark figma-btn-full"
        disabled={!tipo}
        onClick={() => setEnviado(true)}
      >
        Enviar
      </button>
    </Pantalla>
  );
}

function NuevoAviso() {
  return (
    <Pantalla titulo="Nuevo aviso" volver={M}>
      <div className="figma-summary-box">
        <strong>Cambio de horario</strong>
        <span>El despacho a Planta Sur pasa de 11:30 a 13:00.</span>
        <span className="figma-helper">Coordinación · hoy 09:10</span>
      </div>
      <div className="figma-spacer" />
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/conductor/lectura`}>
        Recibido
      </Link>
    </Pantalla>
  );
}

function Lectura() {
  return (
    <Pantalla titulo="Lectura confirmada" volver={M}>
      <Exito titulo="Aviso marcado como recibido">Hoy, 09:12</Exito>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={M}>
        Volver al inicio
      </Link>
    </Pantalla>
  );
}

/* ---------------- Jefe/a de Operaciones ---------------- */

function Jefe() {
  return (
    <Pantalla kicker="Jefe/a de Operaciones" titulo="Casos abiertos" volver={M}>
      <ul className="figma-card-list">
        {CASOS_ABIERTOS.map((c) => (
          <li key={c.folio}>
            <Link className="figma-item-card" href={`${M}/jefe/caso`}>
              <div className="maqueta-fila">
                <strong>{c.folio}</strong>
                <span className={claseEstado(c.urgente ? "abierto" : "en_proceso")}>
                  {c.urgente ? "Abierto" : "En proceso"}
                </span>
              </div>
              <span className="figma-helper">
                {c.tipo} · {c.detalle}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

function GestionarCaso() {
  const [estado, setEstado] = useState<"abierto" | "en_proceso" | "resuelto">("abierto");
  const etiqueta = { abierto: "Abierto", en_proceso: "En proceso", resuelto: "Finalizado" }[estado];
  return (
    <Pantalla kicker="IMP-2026-004" titulo="Gestionar caso" volver={`${M}/jefe`}>
      <div className="figma-status-row">
        <span>Estado</span>
        <span className={claseEstado(estado)}>{etiqueta}</span>
      </div>
      <div className="figma-summary-box">
        <Fila izq="Tipo" der="Retraso en ruta" />
        <Fila izq="Despacho" der="Planta Norte · JK-LP-82" />
        <Fila izq="Responsable" der={estado === "abierto" ? "Sin asignar" : "Camila Rojas"} />
      </div>
      <div className="figma-spacer" />
      {estado === "abierto" && (
        <button type="button" className="figma-btn figma-btn-dark figma-btn-full" onClick={() => setEstado("en_proceso")}>
          Tomar caso
        </button>
      )}
      {estado === "en_proceso" && (
        <button type="button" className="figma-btn figma-btn-dark figma-btn-full" onClick={() => setEstado("resuelto")}>
          Finalizar
        </button>
      )}
      {estado === "resuelto" && <Exito titulo="Caso finalizado" />}
    </Pantalla>
  );
}

/* ---------------- Supervisor ---------------- */

function Proximos() {
  return (
    <Pantalla kicker="Supervisor/a de logística" titulo="Próximos despachos" volver={M}>
      {PROXIMOS_DESPACHOS.map((d) => (
        <div key={d.dia} className="maqueta-grupo">
          <p className="figma-kicker">{d.dia}</p>
          <ul className="figma-card-list">
            {d.items.map((it) => (
              <li key={it.hora + it.planta} className="figma-item-card">
                <div className="maqueta-fila">
                  <strong>
                    {it.hora} · {it.planta}
                  </strong>
                  <span className={claseEstado("programado")}>
                    {getEstadoDespachoLabel("programado")}
                  </span>
                </div>
                <span className="figma-helper">
                  {it.patente} · {it.carga}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Pantalla>
  );
}

function Barras({ datos }: { datos: { etiqueta: string; valor: number; texto: string }[] }) {
  const max = Math.max(...datos.map((d) => d.valor));
  return (
    <ul className="maqueta-barras">
      {datos.map((d) => (
        <li key={d.etiqueta}>
          <div className="maqueta-fila">
            <span>{d.etiqueta}</span>
            <strong>{d.texto}</strong>
          </div>
          <div className="maqueta-barra-fondo">
            <div className="maqueta-barra" style={{ width: `${(d.valor / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Reportes() {
  return (
    <Pantalla kicker="Supervisor/a de logística" titulo="Reportes" subtitulo="Diciembre 2026" volver={M}>
      <div className="maqueta-kpis">
        <div className="figma-summary-box">
          <span className="figma-helper">Despachos</span>
          <strong className="maqueta-kpi">48</strong>
        </div>
        <div className="figma-summary-box">
          <span className="figma-helper">Imprevistos</span>
          <strong className="maqueta-kpi">12</strong>
        </div>
      </div>
      <p className="figma-kicker">Tiempo promedio por planta</p>
      <Barras datos={TIEMPO_POR_PLANTA.map((t) => ({ etiqueta: t.planta, valor: t.minutos, texto: t.texto }))} />
      <p className="figma-kicker">Imprevistos por tipo</p>
      <Barras
        datos={IMPREVISTOS_POR_TIPO.map((t) => ({ etiqueta: t.tipo, valor: t.cantidad, texto: String(t.cantidad) }))}
      />
    </Pantalla>
  );
}

/* ---------------- Soporte ---------------- */

function Soporte() {
  const opciones = [
    { href: `${M}/soporte/usuarios`, t: "Usuarios", d: "Agregar, editar o desactivar" },
    { href: `${M}/soporte/permisos`, t: "Permisos por rol", d: "Qué puede hacer cada rol" },
    { href: `${M}/soporte/cambios`, t: "Registro de cambios", d: "Quién cambió qué" },
    { href: `${M}/soporte/estadisticas`, t: "Estadísticas", d: "Uso de la app" },
    { href: `${M}/soporte/fallos`, t: "Fallos", d: "Errores reportados" },
  ];
  return (
    <Pantalla kicker="Soporte" titulo="Panel de soporte" volver={M}>
      <div className="area-list">
        {opciones.map((o) => (
          <Link key={o.href} className="area-card" href={o.href}>
            <span className="area-card-title">{o.t}</span>
            <span className="area-card-desc">{o.d}</span>
          </Link>
        ))}
      </div>
    </Pantalla>
  );
}

function Usuarios() {
  return (
    <Pantalla kicker="Soporte" titulo="Usuarios" volver={`${M}/soporte`}>
      <ul className="figma-card-list">
        {USUARIOS.map((u) => (
          <li key={u.correo}>
            <Link className="figma-item-card maqueta-usuario" href={`${M}/soporte/usuarios/editar`}>
              <span className="maqueta-avatar" aria-hidden="true">{u.iniciales}</span>
              <span className="maqueta-usuario-texto">
                <strong>{u.nombre}</strong>
                <span className="figma-helper">{u.rol}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/soporte/usuarios/nuevo`}>
        Agregar usuario
      </Link>
    </Pantalla>
  );
}

function FormUsuario({ editar }: { editar: boolean }) {
  const [listo, setListo] = useState(false);
  const u = USUARIOS[3];
  if (listo) {
    return (
      <Pantalla titulo={editar ? "Perfil actualizado" : "Usuario agregado"} volver={`${M}/soporte/usuarios`}>
        <Exito titulo={editar ? u.nombre : "Nuevo usuario"}>
          {editar ? "Los cambios quedaron en el registro." : "Recibirá su acceso de parte de Soporte."}
        </Exito>
        <Link className="figma-btn figma-btn-dark figma-btn-full" href={`${M}/soporte/usuarios`}>
          Volver a usuarios
        </Link>
      </Pantalla>
    );
  }
  return (
    <Pantalla titulo={editar ? "Editar perfil" : "Agregar usuario"} volver={`${M}/soporte/usuarios`}>
      <div className="field-group">
        <label className="field-label" htmlFor="m-nombre">Nombre</label>
        <input id="m-nombre" className="text-input" defaultValue={editar ? u.nombre : ""} />
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="m-correo">Correo</label>
        <input
          id="m-correo"
          className="text-input"
          type="email"
          defaultValue={editar ? u.correo : ""}
          placeholder="nombre@ejemplo.test"
        />
      </div>
      <div className="field-group">
        <label className="field-label" htmlFor="m-rol">Rol</label>
        <select id="m-rol" className="select-input" defaultValue={editar ? u.rol : ""}>
          <option value="" disabled>Elegir rol</option>
          <option>Coordinador de Despacho</option>
          <option>Conductor/a</option>
          <option>Jefe/a de Operaciones</option>
          <option>Supervisor/a de logística</option>
          <option>Soporte</option>
        </select>
      </div>
      <div className="figma-spacer" />
      <button type="button" className="figma-btn figma-btn-dark figma-btn-full" onClick={() => setListo(true)}>
        Guardar
      </button>
      {editar && (
        <Link className="btn btn-danger btn-full" href={`${M}/soporte/usuarios/desactivar`}>
          Desactivar cuenta
        </Link>
      )}
    </Pantalla>
  );
}

function Desactivar() {
  const [hecho, setHecho] = useState(false);
  const u = USUARIOS[3];
  return (
    <Pantalla titulo="Desactivar cuenta" volver={`${M}/soporte/usuarios/editar`}>
      {hecho ? (
        <Exito titulo={`${u.nombre} ya no puede entrar`}>Su historial se conserva.</Exito>
      ) : (
        <>
          <div className="figma-alert">
            {u.nombre} no podrá iniciar sesión. Sus registros no se borran.
          </div>
          <div className="figma-spacer" />
          <button type="button" className="btn btn-danger btn-full" onClick={() => setHecho(true)}>
            Desactivar
          </button>
          <Link className="figma-btn figma-btn-outline figma-btn-full" href={`${M}/soporte/usuarios/editar`}>
            Cancelar
          </Link>
        </>
      )}
    </Pantalla>
  );
}

function Permisos() {
  return (
    <Pantalla kicker="Soporte" titulo="Permisos por rol" volver={`${M}/soporte`}>
      <div className="maqueta-tabla-wrap">
        <table className="maqueta-tabla">
          <thead>
            <tr>
              <th scope="col">Acción</th>
              {PERMISOS.roles.map((r) => (
                <th key={r} scope="col">{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISOS.filas.map((f) => (
              <tr key={f.accion}>
                <th scope="row">{f.accion}</th>
                {f.valores.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="figma-helper">«Propio»: solo sobre lo que esa persona registró.</p>
    </Pantalla>
  );
}

function Cambios() {
  return (
    <Pantalla kicker="Soporte" titulo="Registro de cambios" volver={`${M}/soporte`}>
      <ol className="figma-timeline">
        {CAMBIOS.map((c) => (
          <li key={c.titulo} className="figma-timeline-step">
            <span className="figma-timeline-marker">
              <span className="figma-timeline-dot figma-timeline-dot-done" />
              <span className="figma-timeline-line" />
            </span>
            <span>
              <span className="figma-timeline-title">{c.titulo}</span>
              <br />
              <span className="figma-timeline-meta">
                {c.quien} · {c.cuando}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </Pantalla>
  );
}

function Estadisticas() {
  return (
    <Pantalla kicker="Soporte" titulo="Estadísticas" subtitulo="Últimos 30 días" volver={`${M}/soporte`}>
      <div className="maqueta-kpis">
        <div className="figma-summary-box">
          <span className="figma-helper">Usuarios activos</span>
          <strong className="maqueta-kpi">14</strong>
        </div>
        <div className="figma-summary-box">
          <span className="figma-helper">Imprevistos</span>
          <strong className="maqueta-kpi">12</strong>
        </div>
        <div className="figma-summary-box">
          <span className="figma-helper">Tiempo de registro</span>
          <strong className="maqueta-kpi">1 min 40 s</strong>
        </div>
        <div className="figma-summary-box">
          <span className="figma-helper">Fallos abiertos</span>
          <strong className="maqueta-kpi">2</strong>
        </div>
      </div>
    </Pantalla>
  );
}

function Fallos() {
  return (
    <Pantalla kicker="Soporte" titulo="Fallos de la app" volver={`${M}/soporte`}>
      <ul className="figma-card-list">
        {FALLOS.map((f) => {
          const cuerpo = (
            <>
              <div className="maqueta-fila">
                <strong>{f.titulo}</strong>
                <span className={f.abierto ? "maqueta-tag-peligro" : "maqueta-tag-ok"}>
                  {f.abierto ? "Abierto" : "Resuelto"}
                </span>
              </div>
              <span className="figma-helper">{f.meta}</span>
            </>
          );
          return (
            <li key={f.titulo}>
              {"href" in f && f.href ? (
                <Link className="figma-item-card" href={f.href}>{cuerpo}</Link>
              ) : (
                <div className="figma-item-card">{cuerpo}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Pantalla>
  );
}

function FalloAviso() {
  return (
    <Pantalla kicker="Fallo" titulo="Aviso al conductor pendiente" volver={`${M}/soporte/fallos`}>
      <div className="figma-summary-box">
        <Fila izq="Imprevisto" der="IMP-2026-001" />
        <Fila izq="Destinatario" der="Conductor/a" />
        <Fila izq="Cuándo" der="Hoy, 09:43" />
      </div>
      <div className="figma-notice-failed-wrap">
        <div className="figma-notice-failed-row">
          <span className="figma-notice-failed-text">Aviso pendiente</span>
        </div>
      </div>
      <p className="figma-helper">{NOTA_AVISOS_PENDIENTES}</p>
      <div className="figma-spacer" />
      <button type="button" className="figma-btn figma-btn-dark figma-btn-full">
        Marcar como resuelto
      </button>
    </Pantalla>
  );
}

/* ---------------- Cliente ---------------- */

function Cliente() {
  return (
    <Pantalla kicker="Cliente" titulo="Mis despachos" volver={M}>
      <ul className="figma-card-list">
        {DESPACHOS_CLIENTE.map((d) => (
          <li key={d.numero}>
            <Link className="figma-item-card" href={`${M}/cliente/estado/${d.estado}`}>
              <div className="maqueta-fila">
                <strong>N° {d.numero}</strong>
                <span className={claseEstado(d.estado)}>{getEstadoDespachoLabel(d.estado)}</span>
              </div>
              <span className="figma-helper">{d.detalle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

function EstadoCliente({ estado }: { estado: string }) {
  const valido = ESTADOS_DESPACHO.some((e) => e.value === estado) ? estado : "programado";
  const pasos = SEGUIMIENTO_CLIENTE[valido];
  return (
    <Pantalla kicker="Despacho 000123" titulo="Estado del despacho" volver={`${M}/cliente`}>
      <div className="figma-status-row">
        <span>Estado actual</span>
        <span className={claseEstado(valido)}>{getEstadoDespachoLabel(valido)}</span>
      </div>
      <ol className="figma-timeline">
        {pasos.map((p) => (
          <li key={p.estado} className="figma-timeline-step">
            <span className="figma-timeline-marker">
              <span className="figma-timeline-dot figma-timeline-dot-done" />
              <span className="figma-timeline-line" />
            </span>
            <span>
              <span className="figma-timeline-title">{getEstadoDespachoLabel(p.estado)}</span>
              <br />
              <span className="figma-timeline-meta">{p.fecha}</span>
            </span>
          </li>
        ))}
      </ol>
      {valido === "con_imprevisto" && (
        <div className="figma-alert">Hay un problema con la dirección. Te contactaremos.</div>
      )}
      <p className="figma-kicker">Ver otro estado</p>
      <div className="figma-chips">
        {ESTADOS_DESPACHO.map((e) => (
          <Link
            key={e.value}
            href={`${M}/cliente/estado/${e.value}`}
            className={`figma-chip ${e.value === valido ? "figma-chip-active" : ""}`}
          >
            {e.label}
          </Link>
        ))}
      </div>
    </Pantalla>
  );
}

/* ---------------- Notificaciones ---------------- */

function Notificaciones() {
  const [lista, setLista] = useState(NOTIFICACIONES.map((n) => ({ ...n })));
  return (
    <Pantalla titulo="Notificaciones" volver={M}>
      <ul className="figma-card-list">
        {lista.map((n) => (
          <li key={n.texto} className={`figma-item-card ${n.leida ? "" : "maqueta-no-leida"}`}>
            <strong>{n.texto}</strong>
            <span className="figma-helper">{n.meta}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="figma-btn figma-btn-outline figma-btn-full"
        onClick={() => setLista((l) => l.map((n) => ({ ...n, leida: true })))}
      >
        Marcar todo como leído
      </button>
    </Pantalla>
  );
}

/* ---------------- Enrutador ---------------- */

export default function PantallasMaqueta({ ruta }: { ruta: string[] }) {
  const r = ruta.join("/");
  switch (r) {
    case "": return <Indice />;
    case "coordinador": return <CoordinadorHoy />;
    case "coordinador/caso-abierto": return <CasoAbierto />;
    case "coordinador/borrador": return <Borrador />;
    case "reposiciones": return <Reposiciones />;
    case "reposiciones/nueva": return <NuevaReposicion />;
    case "reposiciones/pausado": return <DiaPausado />;
    case "guia": return <Guia />;
    case "facturacion": return <Facturacion />;
    case "facturacion/asociar": return <AsociarFactura guiaInicial="" />;
    case "conductor/despacho-hoy": return <DespachoHoy conGuia={false} />;
    case "conductor/despacho-hoy-guia": return <DespachoHoy conGuia />;
    case "conductor/entrega": return <ConfirmarEntrega />;
    case "conductor/entrega-confirmada": return <EntregaConfirmada />;
    case "conductor/diferencia": return <Diferencia />;
    case "conductor/reportar": return <ReportarRapido />;
    case "conductor/aviso": return <NuevoAviso />;
    case "conductor/lectura": return <Lectura />;
    case "jefe": return <Jefe />;
    case "jefe/caso": return <GestionarCaso />;
    case "supervisor/proximos": return <Proximos />;
    case "supervisor/reportes": return <Reportes />;
    case "soporte": return <Soporte />;
    case "soporte/usuarios": return <Usuarios />;
    case "soporte/usuarios/nuevo": return <FormUsuario editar={false} />;
    case "soporte/usuarios/editar": return <FormUsuario editar />;
    case "soporte/usuarios/desactivar": return <Desactivar />;
    case "soporte/permisos": return <Permisos />;
    case "soporte/cambios": return <Cambios />;
    case "soporte/estadisticas": return <Estadisticas />;
    case "soporte/fallos": return <Fallos />;
    case "soporte/fallos/aviso": return <FalloAviso />;
    case "cliente": return <Cliente />;
    case "notificaciones": return <Notificaciones />;
  }
  if (ruta[0] === "facturacion" && ruta[1] === "asociar" && ruta.length === 3) {
    // Se precarga desde la lista solo si el segmento es un N° válido.
    const n = /^\d+$/.test(ruta[2]) ? ruta[2].slice(0, LARGO_GUIA) : "";
    return <AsociarFactura key={n} guiaInicial={n} />;
  }
  if (ruta[0] === "cliente" && ruta[1] === "estado" && ruta.length === 3) {
    return <EstadoCliente estado={ruta[2]} />;
  }
  return (
    <Pantalla titulo="Pantalla no encontrada" volver={M}>
      <p className="figma-helper">Esa pantalla de maqueta no existe.</p>
    </Pantalla>
  );
}
