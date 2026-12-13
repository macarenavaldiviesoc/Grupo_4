/**
 * Datos de ejemplo de las pantallas de maqueta (/maqueta).
 *
 * Estas pantallas vienen del Figma final y todavía no están conectadas a
 * Supabase: no leen ni guardan nada. Todos los nombres y correos son
 * ficticios (regla de datos de prueba: dominio @ejemplo.test).
 */

export const ROLES_MAQUETA = [
  {
    rol: "Coordinador de Despacho",
    pantallas: [
      { href: "/maqueta/coordinador", titulo: "Despachos de hoy" },
      { href: "/maqueta/coordinador/caso-abierto", titulo: "Ya hay un caso abierto" },
      { href: "/maqueta/coordinador/borrador", titulo: "Guardado como borrador" },
      { href: "/maqueta/reposiciones", titulo: "Reposiciones programadas" },
      { href: "/maqueta/reposiciones/nueva", titulo: "Programar reposición" },
      { href: "/maqueta/reposiciones/pausado", titulo: "Día pausado" },
      { href: "/maqueta/guia", titulo: "Guía de despacho" },
    ],
  },
  {
    rol: "Facturación",
    pantallas: [
      { href: "/maqueta/facturacion", titulo: "Guías sin factura" },
      { href: "/maqueta/facturacion/asociar", titulo: "Asociar factura" },
    ],
  },
  {
    rol: "Conductor/a",
    pantallas: [
      { href: "/maqueta/conductor/despacho-hoy", titulo: "Despacho de hoy (sin guía)" },
      { href: "/maqueta/conductor/despacho-hoy-guia", titulo: "Despacho de hoy (con guía)" },
      { href: "/maqueta/conductor/entrega", titulo: "Confirmar entrega" },
      { href: "/maqueta/conductor/entrega-confirmada", titulo: "Entrega confirmada" },
      { href: "/maqueta/conductor/diferencia", titulo: "Diferencia detectada" },
      { href: "/maqueta/conductor/reportar", titulo: "Reportar imprevisto (rápido)" },
      { href: "/maqueta/conductor/aviso", titulo: "Nuevo aviso" },
      { href: "/maqueta/conductor/lectura", titulo: "Lectura confirmada" },
    ],
  },
  {
    rol: "Jefe/a de Operaciones",
    pantallas: [
      { href: "/maqueta/jefe", titulo: "Casos abiertos" },
      { href: "/maqueta/jefe/caso", titulo: "Gestionar caso" },
    ],
  },
  {
    rol: "Supervisor/a de logística",
    pantallas: [
      { href: "/maqueta/supervisor/proximos", titulo: "Próximos despachos" },
      { href: "/maqueta/supervisor/reportes", titulo: "Reportes" },
    ],
  },
  {
    rol: "Soporte",
    pantallas: [
      { href: "/maqueta/soporte", titulo: "Panel de soporte" },
      { href: "/maqueta/soporte/usuarios", titulo: "Usuarios" },
      { href: "/maqueta/soporte/usuarios/nuevo", titulo: "Agregar usuario" },
      { href: "/maqueta/soporte/usuarios/editar", titulo: "Editar perfil" },
      { href: "/maqueta/soporte/usuarios/desactivar", titulo: "Desactivar cuenta" },
      { href: "/maqueta/soporte/permisos", titulo: "Permisos por rol" },
      { href: "/maqueta/soporte/cambios", titulo: "Registro de cambios" },
      { href: "/maqueta/soporte/estadisticas", titulo: "Estadísticas" },
      { href: "/maqueta/soporte/fallos", titulo: "Fallos de la app" },
      { href: "/maqueta/soporte/fallos/aviso", titulo: "Detalle de un fallo" },
    ],
  },
  {
    rol: "Cliente",
    pantallas: [
      { href: "/maqueta/cliente", titulo: "Mis despachos" },
      { href: "/maqueta/cliente/estado/programado", titulo: "Estado del despacho" },
    ],
  },
  {
    rol: "Todos los roles",
    pantallas: [{ href: "/maqueta/notificaciones", titulo: "Notificaciones" }],
  },
] as const;

export const DESPACHOS_HOY = [
  { planta: "Planta Norte", patente: "JK-LP-82", carga: "Retiro de residuos peligrosos" },
  { planta: "Planta Sur", patente: "BZ-XD-39", carga: "Materias primas" },
];

export const REPOSICIONES = [
  { estacion: "Estación Norte", frecuencia: "Todos los días", hora: "08:00", activa: true },
  { estacion: "Estación Sur", frecuencia: "Todos los días", hora: "11:30", activa: true },
  { estacion: "Estación Centro", frecuencia: "Lunes a viernes", hora: "14:00", activa: false },
];

export const GUIAS_SIN_FACTURA = [
  { guia: "10311", estacion: "Estación Sur", entregada: "27 nov", plazo: "10 dic", vencida: true },
  { guia: "10455", estacion: "Estación Centro", entregada: "9 dic", plazo: "10 ene", vencida: false },
  { guia: "10470", estacion: "Estación Norte", entregada: "11 dic", plazo: "10 ene", vencida: false },
];

export const CASOS_ABIERTOS = [
  { folio: "IMP-2026-004", tipo: "Retraso en ruta", detalle: "sin responsable", urgente: true },
  { folio: "IMP-2026-003", tipo: "Documentación", detalle: "en proceso", urgente: false },
  { folio: "IMP-2026-001", tipo: "Carga no lista", detalle: "en proceso", urgente: false },
];

export const PROXIMOS_DESPACHOS = [
  {
    dia: "Lunes 14 dic",
    items: [
      { hora: "08:00", planta: "Planta Norte", patente: "JK-LP-82", carga: "Residuos peligrosos" },
      { hora: "11:30", planta: "Planta Sur", patente: "BZ-XD-39", carga: "Materias primas" },
    ],
  },
  {
    dia: "Martes 15 dic",
    items: [
      { hora: "09:00", planta: "Planta Centro", patente: "PR-TT-17", carga: "Materias primas" },
      { hora: "14:00", planta: "Planta Norte", patente: "JK-LP-82", carga: "Residuos peligrosos" },
    ],
  },
  {
    dia: "Miércoles 16 dic",
    items: [
      { hora: "10:00", planta: "Planta Sur", patente: "BZ-XD-39", carga: "Materias primas" },
    ],
  },
];

export const TIEMPO_POR_PLANTA = [
  { planta: "Planta Norte", texto: "2 h 05", minutos: 125 },
  { planta: "Planta Sur", texto: "1 h 30", minutos: 90 },
  { planta: "Planta Centro", texto: "1 h 10", minutos: 70 },
];

export const IMPREVISTOS_POR_TIPO = [
  { tipo: "Carga no lista", cantidad: 5 },
  { tipo: "Retraso en ruta", cantidad: 4 },
  { tipo: "Documentación", cantidad: 2 },
  { tipo: "Falla de vehículo", cantidad: 1 },
];

export const USUARIOS = [
  { iniciales: "CR", nombre: "Camila Rojas", rol: "Jefe/a de Operaciones", correo: "camila.rojas@ejemplo.test" },
  { iniciales: "TF", nombre: "Tomás Fuentes", rol: "Supervisor/a de logística", correo: "tomas.fuentes@ejemplo.test" },
  { iniciales: "VS", nombre: "Valentina Soto", rol: "Soporte", correo: "valentina.soto@ejemplo.test" },
  { iniciales: "IP", nombre: "Ignacio Pérez", rol: "Coordinador de Despacho", correo: "ignacio.perez@ejemplo.test" },
];

export const PERMISOS = {
  roles: ["Coord.", "Cond.", "Jefe", "Superv.", "Soporte"],
  filas: [
    { accion: "Registrar", valores: ["Sí", "No", "No", "No", "No"] },
    { accion: "Editar tipo", valores: ["Sí", "Propio", "Sí", "Sí", "No"] },
    { accion: "Finalizar", valores: ["No", "No", "Sí", "No", "No"] },
    { accion: "Anular", valores: ["Propio", "No", "No", "No", "No"] },
    { accion: "Ver reportes", valores: ["No", "No", "Sí", "Sí", "Sí"] },
    { accion: "Gestionar usuarios", valores: ["No", "No", "No", "No", "Sí"] },
  ],
};

export const CAMBIOS = [
  { titulo: "Cambio de estado · IMP-2026-001", quien: "Camila Rojas", cuando: "Hoy, 10:05" },
  { titulo: "Usuario creado", quien: "Valentina Soto", cuando: "Ayer, 16:20" },
  { titulo: "Rol modificado · Ignacio Pérez", quien: "Valentina Soto", cuando: "10 dic, 09:12" },
];

export const FALLOS = [
  { titulo: "Aviso al conductor pendiente", meta: "Hoy, 09:43 · IMP-2026-001", abierto: true, href: "/maqueta/soporte/fallos/aviso" },
  { titulo: "Pérdida de conexión al registrar", meta: "Ayer, 18:12 · 3 veces", abierto: true },
  { titulo: "Búsqueda sin respuesta", meta: "10 dic, 11:05", abierto: false },
];

export const NOTIFICACIONES = [
  { texto: "IMP-2026-004 abierto", meta: "Hoy, 11:20", leida: false },
  { texto: "IMP-2026-003 en proceso", meta: "Hoy, 10:58", leida: false },
  { texto: "IMP-2026-001 registrado", meta: "Hoy, 09:42", leida: true },
];

/** Despachos del cliente, con los estados de despacho de la app (ESTADOS_DESPACHO). */
export const DESPACHOS_CLIENTE = [
  { numero: "000123", estado: "en_curso", detalle: "Estimado 15/12/2026" },
  { numero: "000118", estado: "completado", detalle: "Completado 02/12/2026" },
  { numero: "000121", estado: "programado", detalle: "Creado 10/12/2026" },
  { numero: "000109", estado: "con_imprevisto", detalle: "Revisar dirección" },
];

/** Línea de tiempo del despacho según su estado actual. */
export const SEGUIMIENTO_CLIENTE: Record<string, { estado: string; fecha: string }[]> = {
  programado: [{ estado: "programado", fecha: "12/12/2026 · 08:00" }],
  en_curso: [
    { estado: "programado", fecha: "12/12/2026 · 08:00" },
    { estado: "en_curso", fecha: "14/12/2026 · 10:00" },
  ],
  completado: [
    { estado: "programado", fecha: "12/12/2026 · 08:00" },
    { estado: "en_curso", fecha: "14/12/2026 · 10:00" },
    { estado: "completado", fecha: "15/12/2026 · 11:00" },
  ],
  con_imprevisto: [
    { estado: "programado", fecha: "12/12/2026 · 08:00" },
    { estado: "en_curso", fecha: "14/12/2026 · 10:00" },
    { estado: "con_imprevisto", fecha: "15/12/2026 · 11:00" },
  ],
  cancelado: [
    { estado: "programado", fecha: "12/12/2026 · 08:00" },
    { estado: "cancelado", fecha: "13/12/2026 · 09:00" },
  ],
};
