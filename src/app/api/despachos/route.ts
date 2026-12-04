import { NextRequest, NextResponse } from "next/server";
import { errorJson, requerirSesion } from "@/lib/auth";
import { formatDespachoCodigo, type DespachoItem } from "@/lib/imprevistos";
import { CARGO, puedeConsultarDespachos, puedeRegistrar } from "@/lib/permisos";

export const dynamic = "force-dynamic";

function firstOf<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

/**
 * GET /api/despachos · Consulta de despachos según el rol de la sesión.
 * - Coordinador de Despacho: solo los despachos que tiene a cargo.
 * - Conductor/a: solo los despachos asignados a su vehículo (reforzado por RLS).
 * - Supervisor de logística / Administrador / Jefe: todos los despachos.
 * - Si ?para=registrar=1, exige permiso de registro (403 a roles sin permiso).
 * - Si ?alcance=todos, incluye todos los estados (para historial); por defecto
 *   retorna despachos activos (en_curso, con_imprevisto y programado para Conductor).
 */
export async function GET(request: NextRequest) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  if (!puedeConsultarDespachos(perfil)) {
    return errorJson(403, "Tu rol no tiene permiso para consultar despachos.", "permiso");
  }

  const paraRegistrar = request.nextUrl.searchParams.get("para") === "registrar";
  if (paraRegistrar && !puedeRegistrar(perfil)) {
    return errorJson(403, "Tu rol no permite registrar imprevistos.", "permiso");
  }

  try {
    const query = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
    const alcance = (request.nextUrl.searchParams.get("alcance") ?? "").trim();

    let consulta = supabase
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
        plantas ( id_planta, nombre_planta ),
        vehiculos ( id_vehiculo, patente, tipo_camion, id_conductor )
      `
      )
      .order("id_despacho", { ascending: true });

    if (alcance !== "todos") {
      if (perfil.id_cargo === CARGO.CONDUCTOR) {
        consulta = consulta.in("estado", ["en_curso", "con_imprevisto", "programado"]);
      } else {
        consulta = consulta.in("estado", ["en_curso", "con_imprevisto"]);
      }
    }

    if (perfil.id_cargo === CARGO.COORDINADOR) {
      consulta = consulta.eq("id_despachador", perfil.id_usuario);
    }

    const { data, error } = await consulta;

    if (error) {
      return errorJson(
        500,
        "No se pudieron cargar los despachos en curso. Es un problema del sistema; presiona Reintentar en unos minutos.",
        "sistema"
      );
    }

    // Verificación adicional en servidor (además de RLS): Conductor solo ve los de su vehículo.
    const filasVisibles = (data ?? []).filter((row) => {
      if (perfil.id_cargo !== CARGO.CONDUCTOR) return true;
      const vehiculoObj = firstOf(
        row.vehiculos as
          | { id_conductor: number | null }
          | { id_conductor: number | null }[]
          | null
      );
      return vehiculoObj?.id_conductor != null && Number(vehiculoObj.id_conductor) === perfil.id_usuario;
    });

    // Contar imprevistos asociados visibles para cada despacho (bajo RLS).
    const ids = filasVisibles.map((r) => Number(r.id_despacho));
    const conteo = new Map<number, number>();
    if (ids.length > 0) {
      const { data: imps } = await supabase
        .from("imprevistos")
        .select("id_despacho, estado")
        .in("id_despacho", ids);
      for (const imp of imps ?? []) {
        if (String(imp.estado) === "anulado") continue;
        const idD = Number(imp.id_despacho);
        conteo.set(idD, (conteo.get(idD) ?? 0) + 1);
      }
    }

    const despachos: DespachoItem[] = filasVisibles.map((row) => {
      const plantaObj = firstOf(
        row.plantas as
          | { id_planta: number; nombre_planta: string }
          | { id_planta: number; nombre_planta: string }[]
          | null
      );
      const vehiculoObj = firstOf(
        row.vehiculos as
          | { id_vehiculo: number; patente: string; tipo_camion: string | null }
          | { id_vehiculo: number; patente: string; tipo_camion: string | null }[]
          | null
      );
      const idDespacho = Number(row.id_despacho);
      const fechaProgramada = String(row.fecha_programada);

      return {
        id_despacho: idDespacho,
        codigo: formatDespachoCodigo(idDespacho, fechaProgramada),
        planta: plantaObj?.nombre_planta ?? row.origen,
        patente: vehiculoObj?.patente ?? "Sin patente",
        detalle: row.destino || vehiculoObj?.tipo_camion || "Despacho en curso",
        estado: String(row.estado),
        fecha_programada: fechaProgramada,
        origen: String(row.origen ?? ""),
        destino: String(row.destino ?? ""),
        fecha_real_entrega: row.fecha_real_entrega ? String(row.fecha_real_entrega) : null,
        imprevistos_count: conteo.get(idDespacho) ?? 0,
      };
    });

    const filtered = query
      ? despachos.filter(
          (item) =>
            item.planta.toLowerCase().includes(query) ||
            item.patente.toLowerCase().includes(query) ||
            item.detalle.toLowerCase().includes(query) ||
            item.codigo.toLowerCase().includes(query) ||
            String(item.id_despacho).includes(query) ||
            (item.origen ?? "").toLowerCase().includes(query)
        )
      : despachos;

    return NextResponse.json({ despachos: filtered }, { status: 200 });
  } catch {
    return errorJson(
      500,
      "Ocurrió un error inesperado al cargar los despachos. Es un problema del sistema; presiona Reintentar en unos minutos.",
      "sistema"
    );
  }
}
