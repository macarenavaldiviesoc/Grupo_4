import RoleShell from "@/components/RoleShell";
import VistaBuscarDespacho from "@/components/VistaBuscarDespacho";
import { perfilDePagina } from "@/lib/auth";
import { CARGO, NOMBRE_CARGO_UI } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorBuscarDespachoPage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell perfil={perfil} cargosPermitidos={[CARGO.COORDINADOR]}>
      <VistaBuscarDespacho
        rolTexto={NOMBRE_CARGO_UI[CARGO.COORDINADOR]}
        basePath="/coordinador"
        mostrarPaso={true}
      />
    </RoleShell>
  );
}
