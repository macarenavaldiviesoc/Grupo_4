import { NextResponse } from "next/server";
import { requerirSesion } from "@/lib/auth";
import { NOMBRE_CARGO_UI, rutaInicioPorCargo } from "@/lib/permisos";

export const dynamic = "force-dynamic";

/**
 * GET /api/perfil · Perfil autenticado, nombre de cargo y ruta inicial del rol.
 * Denegación por defecto: sin sesión -> 401; sin rol activo -> 403.
 */
export async function GET() {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { perfil } = sesion;

  return NextResponse.json(
    {
      perfil,
      nombre_cargo: NOMBRE_CARGO_UI[perfil.id_cargo] ?? "Sin rol",
      inicio: rutaInicioPorCargo(perfil.id_cargo),
    },
    { status: 200 }
  );
}
