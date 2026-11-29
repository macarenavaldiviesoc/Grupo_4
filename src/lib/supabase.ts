import { createBrowserClient, createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Avance 8 · Denegación por defecto.
 *
 * La aplicación ya NO usa la clave secreta (service_role), que se salta las
 * políticas RLS. Todas las consultas se hacen con la clave pública (anon) y con
 * la sesión de la persona que inició sesión, de modo que Supabase aplica las
 * políticas RLS de cada tabla a cada consulta.
 *
 * La clave anon es pública por diseño (puede ir al navegador): sin una sesión
 * válida no da acceso a ningún dato, porque las políticas solo permiten el rol
 * "authenticated".
 */

function getEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Faltan variables de entorno de Supabase (NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }
  return { url, anonKey };
}

/** Cliente para componentes del navegador (inicio y cierre de sesión). */
export function getSupabaseBrowserClient(): SupabaseClient {
  const { url, anonKey } = getEnv();
  return createBrowserClient(url, anonKey);
}

/**
 * Cliente para el servidor (Route Handlers y páginas del servidor), con la
 * sesión leída desde las cookies de la solicitud.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, anonKey } = getEnv();
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // En páginas del servidor no se pueden escribir cookies; el
          // middleware se encarga de refrescar la sesión.
        }
      },
    },
  });
}
