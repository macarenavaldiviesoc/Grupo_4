import RoleShell from "@/components/RoleShell";
import VistaDespachoImprevistos from "@/components/VistaDespachoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function SupervisorDespachoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.SUPERVISOR]}
      rolEnEncabezado={true}
    >
      <VistaDespachoImprevistos
        id={id}
        basePath="/supervisor"
        volverHref="/supervisor/despachos"
        permitirEstadoDespacho={true}
        mostrarBotonRegistrar={false}
      />
    </RoleShell>
  );
}
