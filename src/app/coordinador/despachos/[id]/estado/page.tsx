import RoleShell from "@/components/RoleShell";
import VistaEstadoDespacho from "@/components/VistaEstadoDespacho";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorDespachoEstadoPage({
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
      <VistaEstadoDespacho id={id} basePath="/coordinador" />
    </RoleShell>
  );
}
