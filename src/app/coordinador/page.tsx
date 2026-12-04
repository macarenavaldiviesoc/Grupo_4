import RoleShell from "@/components/RoleShell";
import VistaArea from "@/components/VistaArea";
import { perfilDePagina } from "@/lib/auth";
import { CARGO, NOMBRE_CARGO_UI } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorHomePage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell perfil={perfil} cargosPermitidos={[CARGO.COORDINADOR]}>
      <VistaArea
        rolTexto={NOMBRE_CARGO_UI[CARGO.COORDINADOR]}
        basePath="/coordinador"
        puedeRegistrar={true}
      />
    </RoleShell>
  );
}
