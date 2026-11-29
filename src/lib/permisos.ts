/**
 * Matriz de roles y permisos (docs/permisos.md) traducida a código.
 *
 * Estas funciones se usan en el SERVIDOR antes de ejecutar cada acción. La
 * interfaz solo muestra lo que el servidor informa como permitido; ocultar un
 * botón no es un control de acceso. Además, las políticas RLS de Supabase
 * repiten estas reglas en la base de datos.
 */

export const CARGO = {
  COORDINADOR: 1, // Quien registra · Coordinador de Despacho
  CONDUCTOR: 2, // Quien es afectado
  JEFE_OPERACIONES: 3, // Quien resuelve
  SUPERVISOR: 4, // Quien supervisa · supervisor de logística
  ADMINISTRADOR: 5, // Quien administra
} as const;

export const NOMBRE_CARGO: Record<number, string> = {
  [CARGO.COORDINADOR]: "Coordinador de Despacho",
  [CARGO.CONDUCTOR]: "Conductor/a",
  [CARGO.JEFE_OPERACIONES]: "Jefe/a de Operaciones",
  [CARGO.SUPERVISOR]: "Supervisor/a de logística",
  [CARGO.ADMINISTRADOR]: "Administrador/a",
};

export interface Perfil {
  id_usuario: number;
  nombre: string;
  id_cargo: number;
}

/** Datos mínimos de un imprevisto para decidir permisos sobre él. */
export interface ImprevistoContexto {
  estado: string;
  id_usuario_registra: number;
  id_despachador: number | null;
  id_jefe_operaciones: number | null;
  id_conductor: number | null;
}

export type Accion = "cambiar_tipo" | "cerrar" | "anular";

const ESTADOS_EDITABLES = ["abierto", "en_proceso"];

export function esRolConocido(perfil: Perfil): boolean {
  return Object.values(CARGO).includes(
    perfil.id_cargo as (typeof CARGO)[keyof typeof CARGO]
  );
}

/** Crear: Coordinador de Despacho solo en sus despachos; Administrador en todos. */
export function puedeCrearEnDespacho(
  perfil: Perfil,
  despacho: { id_despachador: number | null }
): boolean {
  if (perfil.id_cargo === CARGO.ADMINISTRADOR) return true;
  if (perfil.id_cargo === CARGO.COORDINADOR) {
    return despacho.id_despachador === perfil.id_usuario;
  }
  return false;
}

export function puedeRegistrar(perfil: Perfil): boolean {
  return (
    perfil.id_cargo === CARGO.COORDINADOR ||
    perfil.id_cargo === CARGO.ADMINISTRADOR
  );
}

/** Consultar: todos los roles ven todos, salvo el conductor (solo los de su vehículo). */
export function puedeConsultar(perfil: Perfil, imp: ImprevistoContexto): boolean {
  if (perfil.id_cargo === CARGO.CONDUCTOR) {
    return imp.id_conductor === perfil.id_usuario;
  }
  return esRolConocido(perfil);
}

/**
 * Actualizar (tipo): todos los roles, mientras el imprevisto esté abierto o en
 * proceso. El conductor solo en los de su vehículo (no puede modificar lo que
 * no puede ver).
 */
export function puedeCambiarTipo(perfil: Perfil, imp: ImprevistoContexto): boolean {
  if (!ESTADOS_EDITABLES.includes(imp.estado)) return false;
  if (perfil.id_cargo === CARGO.CONDUCTOR) {
    return imp.id_conductor === perfil.id_usuario;
  }
  return esRolConocido(perfil);
}

/** Actualizar (cerrar): Jefe/a de Operaciones en los despachos que supervisa; Administrador en todos. */
export function puedeCerrar(perfil: Perfil, imp: ImprevistoContexto): boolean {
  if (!ESTADOS_EDITABLES.includes(imp.estado)) return false;
  if (perfil.id_cargo === CARGO.ADMINISTRADOR) return true;
  if (perfil.id_cargo === CARGO.JEFE_OPERACIONES) {
    return imp.id_jefe_operaciones === perfil.id_usuario;
  }
  return false;
}

/**
 * Dar de baja (anular, borrado lógico): Coordinador de Despacho solo los que
 * registró y mientras estén abiertos; Administrador cualquiera abierto o en
 * proceso. Siempre exige motivo.
 */
export function puedeAnular(perfil: Perfil, imp: ImprevistoContexto): boolean {
  if (perfil.id_cargo === CARGO.ADMINISTRADOR) {
    return ESTADOS_EDITABLES.includes(imp.estado);
  }
  if (perfil.id_cargo === CARGO.COORDINADOR) {
    return imp.estado === "abierto" && imp.id_usuario_registra === perfil.id_usuario;
  }
  return false;
}

export function accionesPermitidas(perfil: Perfil, imp: ImprevistoContexto): Accion[] {
  const acciones: Accion[] = [];
  if (puedeCambiarTipo(perfil, imp)) acciones.push("cambiar_tipo");
  if (puedeCerrar(perfil, imp)) acciones.push("cerrar");
  if (puedeAnular(perfil, imp)) acciones.push("anular");
  return acciones;
}
