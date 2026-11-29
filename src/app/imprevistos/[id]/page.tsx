import AppShell from "@/components/AppShell";
import DetalleImprevisto from "@/components/DetalleImprevisto";
import { perfilDePagina } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DetalleImprevistoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await perfilDePagina();
  return (
    <AppShell perfil={perfil}>
      <DetalleImprevisto id={id} />
    </AppShell>
  );
}
