/**
 * Mensaje para la persona a partir de una respuesta de error de la API.
 * Distingue si el problema es de los datos ingresados (usuario), de permisos
 * o del sistema, para que sepa cómo proceder.
 */
export function mensajeDeError(data: unknown, porDefecto: string): string {
  const cuerpo = (data && typeof data === "object" ? data : {}) as {
    error?: unknown;
    origen?: unknown;
  };
  const texto = typeof cuerpo.error === "string" && cuerpo.error ? cuerpo.error : porDefecto;
  if (cuerpo.origen === "sistema" && !/problema del sistema/i.test(texto)) {
    return `${texto} Es un problema del sistema, no de tus datos: intenta de nuevo en unos minutos.`;
  }
  return texto;
}
