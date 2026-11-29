import AppShell from "@/components/AppShell";
import ListadoImprevistos from "@/components/ListadoImprevistos";
import { perfilDePagina } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ImprevistosPage() {
  const perfil = await perfilDePagina();
  return (
    <AppShell perfil={perfil}>
      <ListadoImprevistos />
    </AppShell>
  );
}
