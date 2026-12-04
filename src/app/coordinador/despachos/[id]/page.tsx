import RoleShell from "@/components/RoleShell";
import VistaDespachoImprevistos from "@/components/VistaDespachoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorDespachoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.COORDINADOR]}
      rolEnEncabezado={true}
    >
      <VistaDespachoImprevistos
        id={id}
        basePath="/coordinador"
        volverHref="/coordinador/despachos"
        permitirEstadoDespacho={true}
        mostrarBotonRegistrar={true}
      />
    </RoleShell>
  );
}
