import AccesoDenegado from "@/components/AccesoDenegado";
import PantallasMaqueta from "@/components/maqueta/PantallasMaqueta";
import { perfilDePagina } from "@/lib/auth";
import { esRolConocido, NOMBRE_CARGO_UI } from "@/lib/permisos";

export const dynamic = "force-dynamic";

/**
 * Pantallas del Figma final sin backend todavía (datos de ejemplo).
 * Cualquier rol conocido puede verlas; no leen ni escriben en la base.
 */
export default async function MaquetaPage({
  params,
}: {
  params: Promise<{ ruta?: string[] }>;
}) {
  const perfil = await perfilDePagina();
  if (!perfil || !esRolConocido(perfil)) {
    return <AccesoDenegado perfil={perfil} />;
  }
  const { ruta = [] } = await params;

  return (
    <main className="page-shell">
      <div className="role-card">
        <header className="role-header">
          <span className="role-header-title">Despachos / Imprevistos</span>
          <span className="role-header-badge">{NOMBRE_CARGO_UI[perfil.id_cargo]}</span>
        </header>
        <PantallasMaqueta ruta={ruta.map((s) => decodeURIComponent(s))} />
      </div>
    </main>
  );
}
