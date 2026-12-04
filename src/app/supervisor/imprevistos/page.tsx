import RoleShell from "@/components/RoleShell";
import VistaEstadoImprevistos from "@/components/VistaEstadoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function SupervisorImprevistosPage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.SUPERVISOR]}
      rolEnEncabezado={true}
    >
      <VistaEstadoImprevistos
        basePath="/supervisor"
        labelBusqueda="Folio, planta o patente"
      />
    </RoleShell>
  );
}
