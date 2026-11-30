const DESTINO_POR_DEFECTO = "/imprevistos";

/**
 * Destino seguro después de iniciar sesión, a partir del parámetro `next`.
 *
 * Revisar solo el texto («empieza con / y no con //») no basta: el navegador
 * interpreta `/\sitio.com` y `/<TAB>/sitio.com` como `//sitio.com`, es decir,
 * otro sitio (redirección abierta, hallazgo de /security-review). Por eso se
 * rechazan la barra invertida y los caracteres de control, y además se
 * resuelve la dirección y se exige que tenga el mismo origen que la app.
 */
export function destinoSeguro(next: string | null | undefined, origen: string): string {
  if (!next) return DESTINO_POR_DEFECTO;
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return DESTINO_POR_DEFECTO;
  if (!next.startsWith("/") || next.startsWith("//")) return DESTINO_POR_DEFECTO;
  try {
    const base = new URL(origen);
    const url = new URL(next, base);
    if (url.origin !== base.origin) return DESTINO_POR_DEFECTO;
    return url.pathname + url.search + url.hash;
  } catch {
    return DESTINO_POR_DEFECTO;
  }
}
