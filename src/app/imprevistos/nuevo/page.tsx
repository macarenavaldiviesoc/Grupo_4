import Link from "next/link";
import AppShell from "@/components/AppShell";
import ImprevistosFlow from "@/components/ImprevistosFlow";
import { perfilDePagina } from "@/lib/auth";
import { puedeRegistrar } from "@/lib/permisos";

export const dynamic = "force-dynamic";

export default async function NuevoImprevistoPage() {
  const perfil = await perfilDePagina();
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
