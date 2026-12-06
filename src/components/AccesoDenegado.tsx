import Link from "next/link";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";
import { NOMBRE_CARGO_UI, rutaInicioPorCargo, type Perfil } from "@/lib/permisos";

/**
 * Pantalla de bloqueo por rol (denegación por defecto a nivel de ruta).
 * No renderiza ningún contenido del flujo protegido.
 */
export default function AccesoDenegado({
  perfil,
  motivo,
}: {
  perfil: Perfil | null;
  motivo?: string;
}) {
  const inicio = perfil ? rutaInicioPorCargo(perfil.id_cargo) : "/login";
  const rolTexto = perfil ? (NOMBRE_CARGO_UI[perfil.id_cargo] ?? "Sin rol") : "Sin permiso";

  return (
    <main className="page-shell">
      <div className="role-card">
        <header className="role-header">
          <span className="role-header-title">Despachos / Imprevistos</span>
          <span className="role-header-badge">{rolTexto}</span>
        </header>

        <section className="role-body" aria-label="Acceso denegado">
          <div>
            <p className="figma-kicker">CONTROL DE ACCESO</p>
            <h1 className="figma-title">Acceso denegado</h1>
            <p className="figma-subtitle">
              Esta pantalla no está disponible para tu cargo.
            </p>
          </div>

          <div className="figma-alert" role="alert">
            {motivo ??
              (perfil
                ? `Tu cuenta (${rolTexto}) no tiene permiso para abrir esta sección.`
                : "Tu cuenta no tiene un rol activo verificado en el sistema. Pide al administrador que la habilite.")}
          </div>

          <div className="figma-spacer" />

          {perfil && inicio !== "/login" && (
            <Link className="figma-btn figma-btn-dark figma-btn-full" href={inicio}>
              Ir a mi pantalla principal
            </Link>
          )}
          <BotonCerrarSesionFull />
        </section>
      </div>
    </main>
  );
}
