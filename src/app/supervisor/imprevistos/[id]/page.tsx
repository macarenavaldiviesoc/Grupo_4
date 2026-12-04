import RoleShell from "@/components/RoleShell";
import VistaDetalleImprevistoP5 from "@/components/VistaDetalleImprevistoP5";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function SupervisorDetalleImprevistoPage({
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
      <VistaDetalleImprevistoP5
        id={id}
        basePath="/supervisor"
        textoVolver="Volver al listado"
      />
    </RoleShell>
  );
}
