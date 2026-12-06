import RoleShell from "@/components/RoleShell";
import VistaEstadoImprevistos from "@/components/VistaEstadoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { CARGO } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function CoordinadorImprevistosPage() {
  const perfil = await perfilDePagina();
  return (
    <RoleShell
      perfil={perfil}
      cargosPermitidos={[CARGO.COORDINADOR]}
      rolEnEncabezado={true}
    >
      <VistaEstadoImprevistos
        basePath="/coordinador"
        labelBusqueda="ID Imprevisto, planta o patente"
      />
    </RoleShell>
  );
}
