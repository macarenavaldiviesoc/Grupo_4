export const TIPOS_IMPREVISTO = [
  { value: "carga_no_lista", label: "Carga no lista" },
  { value: "retraso", label: "Retraso" },
  { value: "camion_en_espera", label: "Camión en espera" },
] as const;

export type TipoImprevistoValue = (typeof TIPOS_IMPREVISTO)[number]["value"];

export interface DespachoItem {
  id_despacho: number;
  codigo: string;
  planta: string;
  patente: string;
  detalle: string;
  estado: string;
  fecha_programada: string;
  origen?: string;
  destino?: string;
  fecha_real_entrega?: string | null;
  imprevistos_count?: number;
  coordinador_nombre?: string | null;
  jefe_nombre?: string | null;
}

export interface HistorialItem {
  id_historial: number;
  accion: string;
  descripcion: string;
  fecha_accion: string;
  usuario_nombre: string;
}

export interface DespachoDetalleResponse {
  despacho: DespachoItem;
  imprevistos: ImprevistoListado[];
  puede_registrar: boolean;
  /**
   * Por qué no se puede registrar, para explicarlo en pantalla (falla 1 de
   * docs/pruebas.md): el despacho está a cargo de otro coordinador, o su
   * estado ya no admite imprevistos. null si se puede registrar.
   */
  motivo_sin_registro: "despacho_ajeno" | "estado" | null;
}

export interface AvisoResultado {
  rol: string;
  nombre: string;
  estado: "Enviado" | "Fallido" | "Pendiente";
}

export interface ImprevistoCreadoResponse {
  folio: string;
  id_imprevisto: number;
  despacho: {
    id_despacho: number;
    planta: string;
    patente: string;
  };
  tipo: TipoImprevistoValue;
  tipo_label: string;
  descripcion: string;
  fecha_registro: string;
  avisos: AvisoResultado[];
}

export interface ValidationErrorDetail {
  field: "id_despacho" | "tipo" | "descripcion";
  message: string;
}

/**
 * Estados del imprevisto: una sola fuente para los nombres que ve el usuario en
 * todas las pantallas (Coordinador, Supervisor y Conductor). Los nombres siguen
 * las historias (HU-06, C6 y C7): «Abierto», «En proceso», «Finalizado», «Anulado».
 * «resuelto» y «cerrado» son dos valores de BD que se muestran como «Finalizado».
 * «anulado» es la baja lógica: el registro no se borra.
 */
export const ESTADOS_IMPREVISTO = [
  { value: "abierto", label: "Abierto" },
  { value: "en_proceso", label: "En proceso" },
  { value: "resuelto", label: "Finalizado" },
  { value: "cerrado", label: "Finalizado" },
  { value: "anulado", label: "Anulado" },
] as const;

export function getEstadoLabel(estado: string): string {
  return ESTADOS_IMPREVISTO.find((e) => e.value === estado)?.label ?? estado;
}

/** Chips de filtro de P5 · Estado de imprevistos, con los mismos nombres de estado. */
export const FILTROS_P5 = [
  { value: "", label: "Todos" },
  { value: "abierto", label: "Abierto" },
  { value: "en_proceso", label: "En proceso" },
  { value: "finalizado", label: "Finalizado" },
] as const;

/**
 * Opciones del filtro por estado del listado general: los mismos nombres, sin
 * repetir «Finalizado» (la API traduce «finalizado» a resuelto + cerrado).
 */
export const FILTROS_ESTADO_IMPREVISTO = [
  { value: "abierto", label: "Abierto" },
  { value: "en_proceso", label: "En proceso" },
  { value: "finalizado", label: "Finalizado" },
  { value: "anulado", label: "Anulado" },
] as const;

/** Estados del despacho. «con_imprevisto» ya no comparte nombre con los del imprevisto. */
export const ESTADOS_DESPACHO = [
  { value: "programado", label: "Programado" },
  { value: "en_curso", label: "En curso" },
  { value: "con_imprevisto", label: "Con imprevisto" },
  { value: "completado", label: "Completado" },
  { value: "cancelado", label: "Cancelado" },
] as const;

export function getEstadoDespachoLabel(estado: string): string {
  return ESTADOS_DESPACHO.find((e) => e.value === estado)?.label ?? estado;
}

/**
 * Clase del distintivo de estado (imprevisto o despacho). Es el único elemento
 * con color en la interfaz; botones y demás controles van en grises.
 * Los valores de ambos estados no se repiten, así que basta con el valor de BD.
 */
export function claseEstado(estado: string): string {
  return `figma-pill figma-pill-${estado}`;
}

export function formatDespachoCodigo(
  idDespacho: number,
  fechaProgramada?: string | null
): string {
  const year = fechaProgramada
    ? new Date(fechaProgramada).getUTCFullYear()
    : new Date().getUTCFullYear();
  const safeYear = Number.isNaN(year) ? new Date().getUTCFullYear() : year;
  return `DES-${safeYear}-${String(idDespacho).padStart(3, "0")}`;
}

/** Límites de las reglas de validación (docs/robustecimiento.md). */
/**
 * Avance 9 · Decisión A2: la app no envía correos (HU-03 y HU-04 fuera del
 * MVP), así que cada aviso queda «Pendiente» y se muestra esta nota.
 */
export const NOTA_AVISOS_PENDIENTES =
  "El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.";

export const LIMITES = {
  descripcion: { min: 3, max: 500 },
  resolucion: { min: 10, max: 500 },
  motivo: { min: 10, max: 300 },
} as const;

export interface ImprevistoListado {
  id_imprevisto: number;
  id_despacho: number;
  folio: string;
  tipo: string;
  tipo_label: string;
  estado: string;
  estado_label: string;
  fecha_registro: string;
  planta: string;
  patente: string;
  registrado_por: string;
}

export interface ImprevistoDetalle extends ImprevistoListado {
  descripcion: string;
  descripcion_resolucion: string | null;
  fecha_resolucion: string | null;
  motivo_anulacion: string | null;
  fecha_anulacion: string | null;
  acciones_permitidas: ("cambiar_tipo" | "cerrar" | "anular")[];
  despacho_codigo?: string;
  despacho_detalle?: string;
  historial?: HistorialItem[];
}

const VALID_TIPO_MAP = new Map<string, string>(
  TIPOS_IMPREVISTO.map((t) => [t.value, t.label])
);

/**
 * Descripción: solo letras (incluidas tildes y ñ), números, espacios y signos de
 * puntuación básicos. Rechaza etiquetas HTML y símbolos como < > { } [ ] = & ` \
 * para que el texto se pueda usar sin riesgo en los avisos por correo.
 */
const DESCRIPCION_PERMITIDA =
  /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ\s.,;:¿?¡!()\-\/'"%°#+]+$/;

export function getTipoLabel(tipo: string): string {
  return VALID_TIPO_MAP.get(tipo) ?? tipo;
}

export function esTipoValido(tipo: unknown): tipo is TipoImprevistoValue {
  return typeof tipo === "string" && VALID_TIPO_MAP.has(tipo);
}

/**
 * Valida un texto libre con las mismas reglas de caracteres que la
 * descripción. Devuelve el mensaje de error o null si es válido.
 */
export function validarTextoLibre(
  valor: unknown,
  nombre: string,
  min: number,
  max: number
): { ok: true; valor: string } | { ok: false; error: string } {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!texto) {
    return { ok: false, error: `Para continuar debe ingresar ${nombre}.` };
  }
  if (texto.length < min) {
    return { ok: false, error: `${capitalizar(nombre)} debe tener al menos ${min} caracteres.` };
  }
  if (texto.length > max) {
    return { ok: false, error: `${capitalizar(nombre)} no puede superar los ${max} caracteres.` };
  }
  if (!DESCRIPCION_PERMITIDA.test(texto)) {
    return {
      ok: false,
      error: `${capitalizar(nombre)} solo puede contener texto, números y signos de puntuación básicos.`,
    };
  }
  return { ok: true, valor: texto };
}

function capitalizar(texto: string): string {
  // "el motivo de la anulación" → "El motivo de la anulación"
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatFolio(
  idImprevisto: number,
  fechaRegistro?: string | null
): string {
  const year = fechaRegistro
    ? new Date(fechaRegistro).getUTCFullYear()
    : new Date().getUTCFullYear();
  const safeYear = Number.isNaN(year) ? new Date().getUTCFullYear() : year;
  return `IMP-${safeYear}-${String(idImprevisto).padStart(3, "0")}`;
}

export function validarImprevistoInput(body: unknown):
  | {
      ok: true;
      data: {
        id_despacho: number;
        tipo: TipoImprevistoValue;
        descripcion: string;
      };
    }
  | {
      ok: false;
      error: string;
      field: ValidationErrorDetail["field"];
      errors: ValidationErrorDetail[];
    } {
  const payload =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};

  const errors: ValidationErrorDetail[] = [];

  const rawId = payload.id_despacho;
  const parsedId =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string" && rawId.trim() !== ""
        ? Number(rawId)
        : NaN;

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    errors.push({
      field: "id_despacho",
      message: "Debe seleccionar un despacho válido en curso.",
    });
  }

  const rawTipo = typeof payload.tipo === "string" ? payload.tipo.trim() : "";
  if (!rawTipo) {
    errors.push({
      field: "tipo",
      message: "Para continuar debe haber seleccionado un tipo de imprevisto.",
    });
  } else if (!VALID_TIPO_MAP.has(rawTipo)) {
    errors.push({
      field: "tipo",
      message:
        "Tipo de imprevisto inválido. Valores permitidos: Carga no lista, Retraso o Camión en espera.",
    });
  }

  const rawDescripcion =
    typeof payload.descripcion === "string" ? payload.descripcion.trim() : "";
  if (!rawDescripcion) {
    errors.push({
      field: "descripcion",
      message: "Para continuar debe ingresar una descripción breve del imprevisto.",
    });
  } else if (rawDescripcion.length < 3) {
    errors.push({
      field: "descripcion",
      message: "La descripción debe tener al menos 3 caracteres.",
    });
  } else if (rawDescripcion.length > 500) {
    errors.push({
      field: "descripcion",
      message: "La descripción no puede superar los 500 caracteres.",
    });
  } else if (!DESCRIPCION_PERMITIDA.test(rawDescripcion)) {
    errors.push({
      field: "descripcion",
      message:
        "La descripción solo puede contener texto, números y signos de puntuación básicos.",
    });
  }

  if (errors.length > 0) {
    return {
      ok: false,
      error: errors[0].message,
      field: errors[0].field,
      errors,
    };
  }

  return {
    ok: true,
    data: {
      id_despacho: parsedId,
      tipo: rawTipo as TipoImprevistoValue,
      descripcion: rawDescripcion,
    },
  };
}
