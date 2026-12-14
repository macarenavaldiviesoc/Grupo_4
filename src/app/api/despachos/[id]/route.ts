import { NextRequest, NextResponse } from "next/server";
import { errorJson, requerirSesion } from "@/lib/auth";
import { formatDespachoCodigo, type DespachoDetalleResponse } from "@/lib/imprevistos";
import {
  SELECT_IMPREVISTO,
  aListado,
  contextoDe,
  firstOf,
  nombresDeUsuarios,
  type FilaImprevisto,
} from "@/lib/imprevistos-servidor";
import {
  CARGO,
  puedeConsultar,
  puedeConsultarDespachos,
  puedeCrearEnDespacho,
} from "@/lib/permisos";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

const NO_EXISTE =
  "El despacho que buscas no existe o no tienes acceso a él.";

function parsearId(valor: string): number | null {
  if (!/^\d{1,9}$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 ? id : null;
}

/**
 * GET /api/despachos/[id] · Detalle de un despacho y sus imprevistos asociados.
 * Verificado en servidor y respaldado por RLS: Conductor solo ve los de su vehículo.
 */
export async function GET(_request: NextRequest, { params }: Contexto) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  if (!puedeConsultarDespachos(perfil)) {
    return errorJson(403, "Tu rol no tiene permiso para consultar despachos.", "permiso");
  }

  const { id: idTexto } = await params;
  const id = parsearId(idTexto);
  if (!id) return errorJson(404, NO_EXISTE, "usuario");

  const { data: row, error } = await supabase
    .from("despachos")
    .select(
      `
      id_despacho,
      origen,
      destino,
      estado,
      fecha_programada,
      fecha_real_entrega,
      id_despachador,
      id_jefe_operaciones,
      plantas ( id_planta, nombre_planta ),
      vehiculos ( id_vehiculo, patente, tipo_camion, id_conductor )
    `
    )
    .eq("id_despacho", id)
    .maybeSingle();

  if (error) {
    return errorJson(
      500,
      "No se pudo cargar el despacho. Es un problema del sistema; intenta de nuevo en unos minutos.",
      "sistema"
    );
  }
  if (!row) {
    return errorJson(404, NO_EXISTE, "usuario");
  }

  const vehiculoObj = firstOf(
    row.vehiculos as
      | { id_vehiculo: number; patente: string; tipo_camion: string | null; id_conductor: number | null }
      | { id_vehiculo: number; patente: string; tipo_camion: string | null; id_conductor: number | null }[]
      | null
  );

  // Verificación de pertenencia en servidor para Conductor (además de RLS).
  if (
    perfil.id_cargo === CARGO.CONDUCTOR &&
    (vehiculoObj?.id_conductor == null || Number(vehiculoObj.id_conductor) !== perfil.id_usuario)
  ) {
    return errorJson(404, NO_EXISTE, "usuario");
  }

  const plantaObj = firstOf(
    row.plantas as
      | { id_planta: number; nombre_planta: string }
      | { id_planta: number; nombre_planta: string }[]
      | null
  );

  const { data: impsData, error: impsError } = await supabase
    .from("imprevistos")
    .select(SELECT_IMPREVISTO)
    .eq("id_despacho", id)
    .order("id_imprevisto", { ascending: false });

  if (impsError) {
    return errorJson(
      500,
      "No se pudieron cargar los imprevistos del despacho. Es un problema del sistema; intenta de nuevo en unos minutos.",
      "sistema"
    );
  }

  const filas = ((impsData ?? []) as FilaImprevisto[]).filter((f) =>
    puedeConsultar(perfil, contextoDe(f))
  );

  const idsUsuarios = [
    ...filas.map((f) => Number(f.id_usuario_registra)),
    ...(row.id_despachador != null ? [Number(row.id_despachador)] : []),
    ...(row.id_jefe_operaciones != null ? [Number(row.id_jefe_operaciones)] : []),
  ];
  const nombres = await nombresDeUsuarios(supabase, idsUsuarios);

  const imprevistos = filas.map((f) => aListado(f, nombres));
  const idDespacho = Number(row.id_despacho);
  const fechaProgramada = String(row.fecha_programada);
  const idDespachador = row.id_despachador != null ? Number(row.id_despachador) : null;
  const idJefe = row.id_jefe_operaciones != null ? Number(row.id_jefe_operaciones) : null;

  const estadoAdmiteRegistro = ["en_curso", "con_imprevisto"].includes(String(row.estado));
  const esSuDespacho = puedeCrearEnDespacho(perfil, { id_despachador: idDespachador });

  const respuesta: DespachoDetalleResponse = {
    despacho: {
      id_despacho: idDespacho,
      codigo: formatDespachoCodigo(idDespacho, fechaProgramada),
      planta: plantaObj?.nombre_planta ?? String(row.origen ?? "Sin planta"),
      patente: vehiculoObj?.patente ?? "Sin patente",
      detalle: String(row.destino || vehiculoObj?.tipo_camion || "Despacho en curso"),
      estado: String(row.estado),
      fecha_programada: fechaProgramada,
      origen: String(row.origen ?? ""),
      destino: String(row.destino ?? ""),
      fecha_real_entrega: row.fecha_real_entrega ? String(row.fecha_real_entrega) : null,
      imprevistos_count: imprevistos.filter((i) => i.estado !== "anulado").length,
      coordinador_nombre: idDespachador != null ? (nombres.get(idDespachador) ?? null) : null,
      jefe_nombre: idJefe != null ? (nombres.get(idJefe) ?? null) : null,
    },
    imprevistos,
    puede_registrar: estadoAdmiteRegistro && esSuDespacho,
    motivo_sin_registro: !esSuDespacho
      ? "despacho_ajeno"
      : !estadoAdmiteRegistro
        ? "estado"
        : null,
  };

  return NextResponse.json(respuesta, { status: 200 });
}
