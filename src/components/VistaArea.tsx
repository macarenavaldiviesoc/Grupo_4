import Link from "next/link";
import BotonCerrarSesionFull from "@/components/BotonCerrarSesionFull";

/**
 * Pantalla inicial «Área» compartida entre Coordinador de Despacho (41:441)
 * y Supervisor de logística (4002:2479).
 */
export default function VistaArea({
  rolTexto,
  basePath,
  puedeRegistrar,
}: {
  rolTexto: string;
  basePath: "/coordinador" | "/supervisor";
  puedeRegistrar: boolean;
}) {
  return (
    <section className="role-body" aria-label="Seleccionar área">
      <div>
        <div className="role-top-row">
          <div />
          <span className="role-inline-label">{rolTexto}</span>
        </div>
        <h1 className="figma-title">Área</h1>
        <p className="figma-subtitle">
          Seleccionar opción de Despachos o Imprevistos
        </p>
      </div>

      <div className="area-list">
        <Link className="area-card" href={`${basePath}/despachos`}>
          <span className="area-card-title">Despachos</span>
          <span className="area-card-desc">
            {puedeRegistrar
              ? "Estado y reportar imprevistos"
              : "Estado de despachos"}
          </span>
        </Link>

        <Link className="area-card" href={`${basePath}/imprevistos`}>
          <span className="area-card-title">Imprevistos</span>
          <span className="area-card-desc">Estado de imprevistos</span>
        </Link>
      </div>

      <Link className="figma-link-box" href="/maqueta">
        <span>Otras pantallas (maqueta)</span>
        <span aria-hidden="true">›</span>
      </Link>

      <div className="figma-spacer" />

      <BotonCerrarSesionFull />
    </section>
  );
}
