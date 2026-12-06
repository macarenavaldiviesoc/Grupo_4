import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import ImprevistosFlow from "@/components/ImprevistosFlow";
import { perfilDePagina } from "@/lib/auth";
import { puedeRegistrar, rutaCoordinadorEquivalente } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function NuevoImprevistoPage() {
  const perfil = await perfilDePagina();
  // El Coordinador de Despacho registra desde su flujo (/coordinador/despachos).
  const equivalente = rutaCoordinadorEquivalente(perfil, "/imprevistos/nuevo");
  if (equivalente) redirect(equivalente);
  return (
    <AppShell perfil={perfil}>
      {perfil && puedeRegistrar(perfil) ? (
        <ImprevistosFlow />
      ) : (
        <section className="app-body">
          <h1 className="screen-title">Registrar imprevisto</h1>
          <div className="alert-box" role="alert">
            Tu rol no permite registrar imprevistos. Los registra el Coordinador de Despacho.
          </div>
          <Link className="btn btn-secondary btn-full" href="/imprevistos">
            Ver imprevistos
          </Link>
        </section>
      )}
    </AppShell>
  );
}
