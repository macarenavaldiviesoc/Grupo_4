import RoleShell from "@/components/RoleShell";
import VistaRegistrarImprevisto from "@/components/VistaRegistrarImprevisto";
import { perfilDePagina } from "@/lib/auth";
import { CARGO, NOMBRE_CARGO_UI } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorRegistrarImprevistoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  return (
    <RoleShell perfil={perfil} cargosPermitidos={[CARGO.COORDINADOR]}>
      <VistaRegistrarImprevisto
        idDespacho={id}
        rolTexto={NOMBRE_CARGO_UI[CARGO.COORDINADOR]}
      />
    </RoleShell>
  );
}
