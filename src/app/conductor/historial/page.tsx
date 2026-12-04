import RoleShell from "@/components/RoleShell";
import VistaConductorHistorial from "@/components/VistaConductorHistorial";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function ConductorHistorialPage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.CONDUCTOR]}
      rolEnEncabezado={true}
    >
      <VistaConductorHistorial />
    </RoleShell>
  );
}
