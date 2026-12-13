import Link from "next/link";
import type { ReactNode } from "react";
import { NOMBRE_CARGO, puedeRegistrar, type Perfil } from "@/lib/permisos";
import BotonCerrarSesion from "@/components/BotonCerrarSesion";

/** Marco común de las pantallas internas: encabezado, persona, rol y navegación. */
export default function AppShell({
  perfil,
  children,
}: {
  perfil: Perfil | null;
  children: ReactNode;
}) {
  return (
    <main className="page-shell">
      <div className="app-card">
        <header className="role-header">
          <span className="role-header-title">Despachos / Imprevistos</span>
          {perfil && (
            <span className="role-header-badge">
              {NOMBRE_CARGO[perfil.id_cargo] ?? "Sin rol"}
            </span>
          )}
        </header>

        {perfil ? (
          <>
            <nav className="app-nav" aria-label="Navegación principal">
              <div className="app-nav-user">
                <span className="app-nav-name">{perfil.nombre}</span>
                <span className="app-nav-role">
                  {NOMBRE_CARGO[perfil.id_cargo] ?? "Sin rol"}
                </span>
              </div>
              <div className="app-nav-links">
                <Link href="/imprevistos">Imprevistos</Link>
                {puedeRegistrar(perfil) && <Link href="/imprevistos/nuevo">Registrar</Link>}
                <Link href="/maqueta">Otras pantallas</Link>
                <BotonCerrarSesion />
              </div>
            </nav>
            {children}
          </>
        ) : (
          <section className="app-body">
            <h1 className="screen-title">Cuenta sin rol asignado</h1>
            <div className="alert-box" role="alert">
              Tu cuenta inició sesión, pero no tiene un rol activo en el sistema. Pide al
              administrador que la habilite.
            </div>
            <BotonCerrarSesion />
          </section>
        )}
      </div>
    </main>
  );
}
