import RoleShell from "@/components/RoleShell";
import VistaDespachoImprevistos from "@/components/VistaDespachoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function ConductorDespachoImprevistosPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.CONDUCTOR]}
      rolEnEncabezado={true}
    >
      <VistaDespachoImprevistos
        id={id}
        basePath="/conductor"
        volverHref="/conductor"
        permitirEstadoDespacho={false}
        mostrarBotonRegistrar={false}
      />
    </RoleShell>
  );
}
