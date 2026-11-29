import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase";
import { esRolConocido, type Perfil } from "@/lib/permisos";

export type OrigenError = "usuario" | "sistema" | "permiso";

/** Respuesta de error uniforme: qué pasó, de quién es el problema y qué campo. */
export function errorJson(
  status: number,
  error: string,
  origen: OrigenError,
  extra: Record<string, unknown> = {}
) {
  return NextResponse.json({ error, origen, ...extra }, { status });
}

type SesionOk = { ok: true; supabase: SupabaseClient; perfil: Perfil };
type SesionError = { ok: false; respuesta: NextResponse };

/**
 * Verifica la sesión y obtiene el perfil (usuario y cargo) desde la base de
 * datos. Denegación por defecto: sin sesión → 401; con sesión pero sin un rol
 * conocido y activo → 403.
 */
export async function requerirSesion(): Promise<SesionOk | SesionError> {
  let supabase: SupabaseClient;
  try {
    supabase = await getSupabaseServerClient();
  } catch {
    return {
      ok: false,
      respuesta: errorJson(
        500,
        "El servidor no está configurado para conectarse a la base de datos.",
        "sistema"
      ),
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      respuesta: errorJson(
        401,
        "Tu sesión no está iniciada o expiró. Inicia sesión para continuar.",
        "permiso"
      ),
    };
  }

  const perfil = await obtenerPerfil(supabase);
  if (!perfil || !esRolConocido(perfil)) {
    return {
      ok: false,
      respuesta: errorJson(
        403,
        "Tu cuenta no tiene un rol asignado en el sistema. Pide al administrador que la habilite.",
        "permiso"
      ),
    };
  }

  return { ok: true, supabase, perfil };
}

/**
 * Perfil de la persona que inició sesión, mediante la función SQL mi_perfil()
 * (busca en USUARIOS por el correo de la sesión, solo usuarios activos).
 */
export async function obtenerPerfil(supabase: SupabaseClient): Promise<Perfil | null> {
  const { data, error } = await supabase.rpc("mi_perfil");
  if (error || !data) return null;
  const fila = Array.isArray(data) ? data[0] : data;
  if (!fila) return null;
  return {
    id_usuario: Number(fila.id_usuario),
    nombre: String(fila.nombre),
    id_cargo: Number(fila.id_cargo),
  };
}

/** Para páginas del servidor: perfil o null (el middleware ya exige sesión). */
export async function perfilDePagina(): Promise<Perfil | null> {
  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return await obtenerPerfil(supabase);
  } catch {
    return null;
  }
}
