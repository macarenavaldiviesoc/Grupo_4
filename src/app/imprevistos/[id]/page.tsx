import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import DetalleImprevisto from "@/components/DetalleImprevisto";
import { perfilDePagina } from "@/lib/auth";
import { rutaCoordinadorEquivalente } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function DetalleImprevistoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  // El Coordinador de Despacho ve el detalle en su flujo (/coordinador/imprevistos/[id]).
  const equivalente = rutaCoordinadorEquivalente(
    perfil,
    `/imprevistos/${encodeURIComponent(id)}`
  );
  if (equivalente) redirect(equivalente);
  return (
    <AppShell perfil={perfil}>
      <DetalleImprevisto id={id} />
    </AppShell>
  );
}
