import { redirect } from "next/navigation";
import AccesoDenegado from "@/components/AccesoDenegado";
import { perfilDePagina } from "@/lib/auth";
import { esRolConocido, rutaInicioPorCargo } from "@/lib/permisos";

export const dynamic = "force-dynamic";

/**
 * Puerta de entrada tras iniciar sesión: redirige al inicio del flujo según el
 * cargo verificado en Supabase. Si la cuenta no tiene un rol activo válido,
 * aplica denegación por defecto.
 */
export default async function HomePage() {
  const perfil = await perfilDePagina();
  if (!perfil || !esRolConocido(perfil)) {
    return <AccesoDenegado perfil={perfil} />;
  }
  redirect(rutaInicioPorCargo(perfil.id_cargo));
}
