import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import ListadoImprevistos from "@/components/ListadoImprevistos";
import { perfilDePagina } from "@/lib/auth";
import { rutaCoordinadorEquivalente } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function ImprevistosPage() {
  const perfil = await perfilDePagina();
  // El Coordinador de Despacho usa solo su flujo (/coordinador).
  const equivalente = rutaCoordinadorEquivalente(perfil, "/imprevistos");
  if (equivalente) redirect(equivalente);
  return (
    <AppShell perfil={perfil}>
      <ListadoImprevistos />
    </AppShell>
  );
}
