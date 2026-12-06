import type { ReactNode } from "react";
import AccesoDenegado from "@/components/AccesoDenegado";
import {
  NOMBRE_CARGO_UI,
  tieneAccesoARuta,
  type Perfil,
} from "@/lib/permisos";

/**
 * Marco común para las pantallas de los 3 roles diseñados en Figma
 * (Coordinador de Despacho, Conductor y Supervisor de logística).
 *
 * Aplica denegación por defecto: si no hay perfil verificado o el cargo no
 * pertenece a `cargosPermitidos`, bloquea la ruta sin renderizar `children`.
 */
export default function RoleShell({
  perfil,
  cargosPermitidos,
  rolEnEncabezado = false,
  children,
}: {
  perfil: Perfil | null;
  cargosPermitidos: readonly number[];
  rolEnEncabezado?: boolean;
  children: ReactNode;
}) {
  if (!tieneAccesoARuta(perfil, cargosPermitidos) || !perfil) {
    return <AccesoDenegado perfil={perfil} />;
  }

  const rolTexto = NOMBRE_CARGO_UI[perfil.id_cargo] ?? "Sin rol";

  return (
    <main className="page-shell">
      <div className="role-card">
        <header className="role-header">
          <span className="role-header-title">Despachos / Imprevistos</span>
          {rolEnEncabezado && (
            <span className="role-header-badge">{rolTexto}</span>
          )}
        </header>
        {children}
      </div>
    </main>
  );
}
