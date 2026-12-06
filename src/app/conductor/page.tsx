import RoleShell from "@/components/RoleShell";
import VistaConductorPrincipal from "@/components/VistaConductorPrincipal";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function ConductorHomePage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.CONDUCTOR]}
      rolEnEncabezado={true}
    >
      <VistaConductorPrincipal />
    </RoleShell>
  );
}
