import { NextRequest, NextResponse } from "next/server";
import { errorJson, requerirSesion } from "@/lib/auth";
import {
  ESTADOS_IMPREVISTO,
  formatFolio,
  getTipoLabel,
  validarImprevistoInput,
  type AvisoResultado,
  type ImprevistoCreadoResponse,
} from "@/lib/imprevistos";
import {
  SELECT_IMPREVISTO,
  aListado,
  contextoDe,
  firstOf,
  nombresDeUsuarios,
  registrarHistorial,
  type FilaImprevisto,
} from "@/lib/imprevistos-servidor";
import { puedeConsultar, puedeCrearEnDespacho, puedeRegistrar } from "@/lib/permisos";

export const dynamic = "force-dynamic";

/** Ventana para detectar un registro repetido (doble envío). */
const VENTANA_DUPLICADO_MS = 2 * 60 * 1000;

/**
 * GET /api/imprevistos · Consultar: listado de imprevistos con su estado.
 * Todos los roles ven todos, salvo el conductor (solo los de su vehículo).
 */
export async function GET(request: NextRequest) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  const estado = (request.nextUrl.searchParams.get("estado") ?? "").trim();
  const esFinalizado = estado === "finalizado";
  if (estado && !esFinalizado && !ESTADOS_IMPREVISTO.some((e) => e.value === estado)) {
    return errorJson(400, "El estado indicado para filtrar no existe.", "usuario");
  }

  let consulta = supabase
    .from("imprevistos")
    .select(SELECT_IMPREVISTO)
    .order("id_imprevisto", { ascending: false })
    .limit(200);
  if (esFinalizado) {
    consulta = consulta.in("estado", ["resuelto", "cerrado"]);
  } else if (estado) {
    consulta = consulta.eq("estado", estado);
  }

  const { data, error } = await consulta;
  if (error) {
    return errorJson(
      500,
      "No se pudieron cargar los imprevistos. Es un problema del sistema; intenta de nuevo en unos minutos.",
      "sistema"
    );
  }

  const filas = (data ?? []) as FilaImprevisto[];
  // Verificación en el servidor además de RLS: se descarta lo que el rol no puede ver.
  const visibles = filas.filter((f) => puedeConsultar(perfil, contextoDe(f)));
  const nombres = await nombresDeUsuarios(
    supabase,
    visibles.map((f) => Number(f.id_usuario_registra))
  );

  return NextResponse.json(
    {
      imprevistos: visibles.map((f) => aListado(f, nombres)),
      puede_registrar: puedeRegistrar(perfil),
    },
    { status: 200 }
  );
}

/**
 * POST /api/imprevistos · Crear. Solo Coordinador de Despacho (en sus
 * despachos) y Administrador. Valida en el servidor aunque la solicitud no
 * venga de la interfaz.
 */
export async function POST(request: NextRequest) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  if (!puedeRegistrar(perfil)) {
    return errorJson(403, "Tu rol no permite registrar imprevistos.", "permiso");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorJson(400, "La solicitud no tiene un formato válido.", "usuario");
  }

  // 1. Validación en el servidor (segunda capa)
  const validation = validarImprevistoInput(body);
  if (!validation.ok) {
    return errorJson(400, validation.error, "usuario", {
      field: validation.field,
      errors: validation.errors,
    });
  }
  const { id_despacho, tipo, descripcion } = validation.data;

  try {
    // 2. El despacho debe existir, estar en curso y pertenecer a quien registra
    const { data: despacho, error: despachoError } = await supabase
      .from("despachos")
      .select(
        `
        id_despacho,
        origen,
        estado,
        id_despachador,
        id_jefe_operaciones,
        plantas ( nombre_planta ),
        vehiculos ( patente, id_conductor )
      `
      )
      .eq("id_despacho", id_despacho)
      .in("estado", ["en_curso", "con_imprevisto"])
      .maybeSingle();

    if (despachoError) {
      return errorJson(
        500,
        "No se pudo verificar el despacho. Es un problema del sistema; tus datos siguen en pantalla para reintentar.",
        "sistema"
      );
    }
    if (!despacho) {
      return errorJson(
        404,
        "El despacho indicado no existe o ya no está en curso. Vuelve a la lista y elige otro.",
        "usuario",
        { field: "id_despacho" }
      );
    }

    const idDespachador =
      despacho.id_despachador != null ? Number(despacho.id_despachador) : null;
    if (!puedeCrearEnDespacho(perfil, { id_despachador: idDespachador })) {
      return errorJson(
        403,
        "Solo puedes registrar imprevistos en los despachos que tienes a cargo.",
        "permiso",
        { field: "id_despacho" }
      );
    }

    // 3. Doble envío: si la misma persona registró lo mismo hace un momento, no se duplica
    const desde = new Date(Date.now() - VENTANA_DUPLICADO_MS).toISOString();
    const { data: repetido } = await supabase
      .from("imprevistos")
      .select("id_imprevisto, fecha_registro")
      .eq("id_despacho", id_despacho)
      .eq("id_usuario_registra", perfil.id_usuario)
      .eq("tipo", tipo)
      .eq("descripcion", descripcion)
      .neq("estado", "anulado")
      .gte("fecha_registro", desde)
      .limit(1)
      .maybeSingle();

    if (repetido) {
      const folio = formatFolio(Number(repetido.id_imprevisto), repetido.fecha_registro);
      return errorJson(
        409,
        `Este imprevisto ya fue registrado hace un momento con el folio ${folio}. No se creó un duplicado.`,
        "usuario",
        { id_imprevisto: Number(repetido.id_imprevisto), folio }
      );
    }

    // 4. Guardar (las restricciones de la base de datos son la tercera capa)
    const { data: imprevisto, error: insertError } = await supabase
      .from("imprevistos")
      .insert({
        id_despacho,
        id_usuario_registra: perfil.id_usuario,
        tipo,
        descripcion,
        estado: "abierto",
      })
      .select("id_imprevisto, id_despacho, tipo, descripcion, fecha_registro")
      .single();

    if (insertError || !imprevisto) {
      const rechazadoPorPermiso = insertError?.code === "42501";
      return errorJson(
        rechazadoPorPermiso ? 403 : 500,
        rechazadoPorPermiso
          ? "La base de datos rechazó el registro porque tu rol no tiene permiso sobre este despacho."
          : "No se pudo guardar el imprevisto. Es un problema del sistema; tus datos siguen en pantalla para reintentar.",
        rechazadoPorPermiso ? "permiso" : "sistema"
      );
    }

    const idImprevisto = Number(imprevisto.id_imprevisto);

    // 5. El despacho pasa a «con imprevisto»
    await supabase
      .from("despachos")
      .update({ estado: "con_imprevisto" })
      .eq("id_despacho", id_despacho);

    // 6. Avisos (el envío real por correo queda para la siguiente iteración)
    const plantaObj = firstOf(
      despacho.plantas as { nombre_planta: string } | { nombre_planta: string }[] | null
    );
    const vehiculoObj = firstOf(
      despacho.vehiculos as
        | { patente: string; id_conductor: number | null }
        | { patente: string; id_conductor: number | null }[]
        | null
    );

    const destinatarios: { id_usuario: number; rol: string }[] = [];
    if (despacho.id_jefe_operaciones) {
      destinatarios.push({
        id_usuario: Number(despacho.id_jefe_operaciones),
        rol: "Jefe/a de operaciones",
      });
    }
    if (vehiculoObj?.id_conductor) {
      destinatarios.push({ id_usuario: Number(vehiculoObj.id_conductor), rol: "Conductor/a" });
    }

    const nombres = await nombresDeUsuarios(
      supabase,
      destinatarios.map((d) => d.id_usuario)
    );
    if (destinatarios.length > 0) {
      await supabase.from("notificaciones").insert(
        destinatarios.map((d) => ({
          id_imprevisto: idImprevisto,
          id_usuario_destinatario: d.id_usuario,
          canal: "correo",
          // Avance 9 · Decisión A2: no hay envío real de correos, así que el
          // aviso queda pendiente y sin intentos de envío.
          estado_envio: "pendiente",
          intentos: 0,
          leido: false,
        }))
      );
    }

    await registrarHistorial(
      supabase,
      idImprevisto,
      perfil.id_usuario,
      "Registro de imprevisto",
      `Se registró el imprevisto (${getTipoLabel(tipo)}).`
    );

    const avisos: AvisoResultado[] = destinatarios.map((d) => ({
      rol: d.rol,
      nombre: nombres.get(d.id_usuario) ?? d.rol,
      estado: "Pendiente",
    }));

    const response: ImprevistoCreadoResponse = {
      folio: formatFolio(idImprevisto, imprevisto.fecha_registro),
      id_imprevisto: idImprevisto,
      despacho: {
        id_despacho,
        planta: plantaObj?.nombre_planta ?? despacho.origen,
        patente: vehiculoObj?.patente ?? "Sin patente",
      },
      tipo,
      tipo_label: getTipoLabel(tipo),
      descripcion: String(imprevisto.descripcion),
      fecha_registro: String(imprevisto.fecha_registro),
      avisos,
    };

    return NextResponse.json(response, { status: 201 });
  } catch {
    return errorJson(
      500,
      "Ocurrió un error inesperado al registrar el imprevisto. Es un problema del sistema; tus datos siguen en pantalla para reintentar.",
      "sistema"
    );
  }
}

// Las bajas son lógicas (PATCH con acción «anular»); el borrado físico no existe.
export async function DELETE() {
  return errorJson(
    405,
    "Los imprevistos no se eliminan. Para darlos de baja se anulan indicando el motivo.",
    "permiso"
  );
}

