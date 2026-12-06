/** Formatea fechas como en la maqueta Figma («Hoy, 09:42», «Ayer, 16:05» o fecha corta). */
export function formatearFechaRelativa(fecha: string | null | undefined): string {
  if (!fecha) return "—";
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return fecha;

  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const fechaDia = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDias = Math.round((hoy.getTime() - fechaDia.getTime()) / (24 * 60 * 60 * 1000));

  const hora = d.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  if (diffDias === 0) return `Hoy, ${hora}`;
  if (diffDias === 1) return `Ayer, ${hora}`;
  const dia = d.toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${dia}, ${hora}`;
}
