import RoleShell from "@/components/RoleShell";
import VistaBuscarDespacho from "@/components/VistaBuscarDespacho";
import { perfilDePagina } from "@/lib/auth";
import { CARGO, NOMBRE_CARGO_UI } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function SupervisorBuscarDespachoPage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell perfil={perfil} cargosPermitidos={[CARGO.SUPERVISOR]}>
      <VistaBuscarDespacho
        rolTexto={NOMBRE_CARGO_UI[CARGO.SUPERVISOR]}
        basePath="/supervisor"
        mostrarPaso={true}
      />
    </RoleShell>
  );
}
