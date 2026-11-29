import { NextRequest, NextResponse } from "next/server";
import { errorJson, requerirSesion } from "@/lib/auth";
import type { DespachoItem } from "@/lib/imprevistos";
import { CARGO, puedeRegistrar } from "@/lib/permisos";

export const dynamic = "force-dynamic";

function firstOf<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

/**
 * GET /api/despachos · Despachos en curso donde se puede registrar un
 * imprevisto. El Coordinador de Despacho ve solo los que tiene a cargo; el
 * Administrador, todos. Los demás roles no registran, por lo que se deniega.
 */
export async function GET(request: NextRequest) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  if (!puedeRegistrar(perfil)) {
    return errorJson(403, "Tu rol no permite registrar imprevistos.", "permiso");
  }

  try {
    const query = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

    let consulta = supabase
      .from("despachos")
      .select(
        `
        id_despacho,
        origen,
        destino,
        estado,
        fecha_programada,
        plantas ( id_planta, nombre_planta ),
        vehiculos ( id_vehiculo, patente, tipo_camion )
      `
      )
      .in("estado", ["en_curso", "con_imprevisto"])
      .order("id_despacho", { ascending: true });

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

    const despachos: DespachoItem[] = (data ?? []).map((row) => {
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

      return {
        id_despacho: Number(row.id_despacho),
        planta: plantaObj?.nombre_planta ?? row.origen,
        patente: vehiculoObj?.patente ?? "Sin patente",
        detalle: row.destino || vehiculoObj?.tipo_camion || "Despacho en curso",
        estado: String(row.estado),
        fecha_programada: String(row.fecha_programada),
      };
    });

    const filtered = query
      ? despachos.filter(
          (item) =>
            item.planta.toLowerCase().includes(query) ||
            item.patente.toLowerCase().includes(query) ||
            item.detalle.toLowerCase().includes(query)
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
