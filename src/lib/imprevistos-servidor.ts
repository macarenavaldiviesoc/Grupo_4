import type { SupabaseClient } from "@supabase/supabase-js";
import {
  formatDespachoCodigo,
  formatFolio,
  getEstadoLabel,
  getTipoLabel,
  type HistorialItem,
  type ImprevistoListado,
} from "@/lib/imprevistos";
import type { ImprevistoContexto } from "@/lib/permisos";

/** Columnas que se leen de un imprevisto junto con su despacho. */
export const SELECT_IMPREVISTO = `
  id_imprevisto,
  id_despacho,
  id_usuario_registra,
  tipo,
  descripcion,
  estado,
  fecha_registro,
  descripcion_resolucion,
  fecha_resolucion,
  motivo_anulacion,
  fecha_anulacion,
  despachos (
    id_despacho,
    origen,
    destino,
    fecha_programada,
    id_despachador,
    id_jefe_operaciones,
    plantas ( nombre_planta ),
    vehiculos ( patente, id_conductor, tipo_camion )
  )
`;

export interface FilaImprevisto {
  id_imprevisto: number;
  id_despacho: number;
  id_usuario_registra: number;
  tipo: string;
  descripcion: string;
  estado: string;
  fecha_registro: string;
  descripcion_resolucion: string | null;
  fecha_resolucion: string | null;
  motivo_anulacion: string | null;
  fecha_anulacion: string | null;
  despachos: unknown;
}

export function firstOf<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

interface DespachoAnidado {
  id_despacho: number;
  origen: string | null;
  destino?: string | null;
  fecha_programada?: string | null;
  id_despachador: number | null;
  id_jefe_operaciones: number | null;
  plantas: unknown;
  vehiculos: unknown;
}

export function datosDespacho(fila: FilaImprevisto) {
  const despacho = firstOf(fila.despachos as DespachoAnidado | DespachoAnidado[] | null);
  const planta = firstOf(
    (despacho?.plantas ?? null) as { nombre_planta: string } | { nombre_planta: string }[] | null
  );
  const vehiculo = firstOf(
    (despacho?.vehiculos ?? null) as
      | { patente: string; id_conductor: number | null; tipo_camion?: string | null }
      | { patente: string; id_conductor: number | null; tipo_camion?: string | null }[]
      | null
  );
  return {
    planta: planta?.nombre_planta ?? despacho?.origen ?? "Sin planta",
    patente: vehiculo?.patente ?? "Sin patente",
    despacho_codigo: formatDespachoCodigo(
      Number(despacho?.id_despacho ?? fila.id_despacho),
      despacho?.fecha_programada
    ),
    despacho_detalle:
      despacho?.destino || vehiculo?.tipo_camion || "Despacho en curso",
    id_despachador: despacho?.id_despachador != null ? Number(despacho.id_despachador) : null,
    id_jefe_operaciones:
      despacho?.id_jefe_operaciones != null ? Number(despacho.id_jefe_operaciones) : null,
    id_conductor: vehiculo?.id_conductor != null ? Number(vehiculo.id_conductor) : null,
  };
}

export function contextoDe(fila: FilaImprevisto): ImprevistoContexto {
  const d = datosDespacho(fila);
  return {
    estado: String(fila.estado),
    id_usuario_registra: Number(fila.id_usuario_registra),
    id_despachador: d.id_despachador,
    id_jefe_operaciones: d.id_jefe_operaciones,
    id_conductor: d.id_conductor,
  };
}

/** Nombres de usuarios por id (solo columnas id_usuario y nombre). */
export async function nombresDeUsuarios(
  supabase: SupabaseClient,
  ids: number[]
): Promise<Map<number, string>> {
  const mapa = new Map<number, string>();
  const unicos = Array.from(new Set(ids.filter((id) => Number.isFinite(id))));
  if (unicos.length === 0) return mapa;
  const { data } = await supabase
    .from("usuarios")
    .select("id_usuario, nombre")
    .in("id_usuario", unicos);
  for (const u of data ?? []) {
    mapa.set(Number(u.id_usuario), String(u.nombre));
  }
  return mapa;
}

export function aListado(
  fila: FilaImprevisto,
  nombres: Map<number, string>
): ImprevistoListado {
  const d = datosDespacho(fila);
  return {
    id_imprevisto: Number(fila.id_imprevisto),
    id_despacho: Number(fila.id_despacho),
    folio: formatFolio(Number(fila.id_imprevisto), fila.fecha_registro),
    tipo: String(fila.tipo),
    tipo_label: getTipoLabel(String(fila.tipo)),
    estado: String(fila.estado),
    estado_label: getEstadoLabel(String(fila.estado)),
    fecha_registro: String(fila.fecha_registro),
    planta: d.planta,
    patente: d.patente,
    registrado_por: nombres.get(Number(fila.id_usuario_registra)) ?? "Usuario sin nombre",
  };
}

/** Lee los registros de historial de un imprevisto (trazabilidad). */
export async function historialDeImprevisto(
  supabase: SupabaseClient,
  idImprevisto: number
): Promise<HistorialItem[]> {
  const { data, error } = await supabase
    .from("historial")
    .select("id_historial, id_usuario, accion, descripcion, fecha_accion")
    .eq("id_imprevisto", idImprevisto)
    .order("fecha_accion", { ascending: true });

  if (error || !data) return [];

  const nombres = await nombresDeUsuarios(
    supabase,
    data
      .map((h) => (h.id_usuario != null ? Number(h.id_usuario) : NaN))
      .filter((id) => Number.isFinite(id))
  );

  return data.map((h) => ({
    id_historial: Number(h.id_historial),
    accion: String(h.accion ?? ""),
    descripcion: String(h.descripcion ?? ""),
    fecha_accion: String(h.fecha_accion ?? ""),
    usuario_nombre:
      h.id_usuario != null
        ? (nombres.get(Number(h.id_usuario)) ?? "Usuario del sistema")
        : "Sistema",
  }));
}

/** Registra una acción en HISTORIAL (trazabilidad). No interrumpe la operación si falla. */
export async function registrarHistorial(
  supabase: SupabaseClient,
  idImprevisto: number,
  idUsuario: number,
  accion: string,
  descripcion: string
): Promise<void> {
  await supabase.from("historial").insert({
    id_imprevisto: idImprevisto,
    id_usuario: idUsuario,
    accion,
    descripcion,
    fecha_accion: new Date().toISOString(),
  });
}
