import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { errorJson, requerirSesion } from "@/lib/auth";
import {
  LIMITES,
  esTipoValido,
  getTipoLabel,
  validarTextoLibre,
  type ImprevistoDetalle,
} from "@/lib/imprevistos";
import {
  SELECT_IMPREVISTO,
  aListado,
  contextoDe,
  datosDespacho,
  historialDeImprevisto,
  nombresDeUsuarios,
  registrarHistorial,
  type FilaImprevisto,
} from "@/lib/imprevistos-servidor";
import {
  accionesPermitidas,
  puedeAnular,
  puedeCambiarTipo,
  puedeCerrar,
  puedeConsultar,
  type Perfil,
} from "@/lib/permisos";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

const NO_EXISTE =
  "El imprevisto que buscas no existe o no tienes acceso a él. Vuelve al listado de imprevistos.";

function parsearId(valor: string): number | null {
  if (!/^\d{1,9}$/.test(valor)) return null;
  const id = Number(valor);
  return id > 0 ? id : null;
}

async function cargarImprevisto(
  supabase: SupabaseClient,
  perfil: Perfil,
  id: number
): Promise<{ fila: FilaImprevisto } | { respuesta: NextResponse }> {
  const { data, error } = await supabase
    .from("imprevistos")
    .select(SELECT_IMPREVISTO)
    .eq("id_imprevisto", id)
    .maybeSingle();

  if (error) {
    return {
      respuesta: errorJson(
        500,
        "No se pudo cargar el imprevisto. Es un problema del sistema; intenta de nuevo en unos minutos.",
        "sistema"
      ),
    };
  }
  const fila = data as FilaImprevisto | null;
  // Si no existe o el rol no puede verlo, la respuesta es la misma (404): no se
  // revela si el registro existe.
  if (!fila || !puedeConsultar(perfil, contextoDe(fila))) {
    return { respuesta: errorJson(404, NO_EXISTE, "usuario") };
  }
  return { fila };
}

async function detalle(
  supabase: SupabaseClient,
  perfil: Perfil,
  fila: FilaImprevisto
): Promise<ImprevistoDetalle> {
  const [nombres, historial] = await Promise.all([
    nombresDeUsuarios(supabase, [Number(fila.id_usuario_registra)]),
    historialDeImprevisto(supabase, Number(fila.id_imprevisto)),
  ]);
  const d = datosDespacho(fila);
  return {
    ...aListado(fila, nombres),
    id_despacho: Number(fila.id_despacho),
    descripcion: String(fila.descripcion),
    descripcion_resolucion: fila.descripcion_resolucion,
    fecha_resolucion: fila.fecha_resolucion,
    motivo_anulacion: fila.motivo_anulacion,
    fecha_anulacion: fila.fecha_anulacion,
    acciones_permitidas: accionesPermitidas(perfil, contextoDe(fila)),
    despacho_codigo: d.despacho_codigo,
    despacho_detalle: d.despacho_detalle,
    historial,
  };
}

/** GET /api/imprevistos/[id] · Consultar un imprevisto. */
export async function GET(_request: NextRequest, { params }: Contexto) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  const { id: idTexto } = await params;
  const id = parsearId(idTexto);
  if (!id) return errorJson(404, NO_EXISTE, "usuario");

  const cargado = await cargarImprevisto(supabase, perfil, id);
  if ("respuesta" in cargado) return cargado.respuesta;

  return NextResponse.json(await detalle(supabase, perfil, cargado.fila), { status: 200 });
}

/**
 * PATCH /api/imprevistos/[id] · Actualizar o dar de baja.
 * Cuerpo: { accion: "cambiar_tipo", tipo } | { accion: "cerrar", descripcion_resolucion }
 *       | { accion: "anular", motivo }
 */
export async function PATCH(request: NextRequest, { params }: Contexto) {
  const sesion = await requerirSesion();
  if (!sesion.ok) return sesion.respuesta;
  const { supabase, perfil } = sesion;

  const { id: idTexto } = await params;
  const id = parsearId(idTexto);
  if (!id) return errorJson(404, NO_EXISTE, "usuario");

  let body: Record<string, unknown>;
  try {
    const json = await request.json();
    body = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  } catch {
    return errorJson(400, "La solicitud no tiene un formato válido.", "usuario");
  }

  const cargado = await cargarImprevisto(supabase, perfil, id);
  if ("respuesta" in cargado) return cargado.respuesta;
  const fila = cargado.fila;
  const ctx = contextoDe(fila);
  const ahora = new Date().toISOString();

  let cambios: Record<string, unknown>;
  let historial: { accion: string; descripcion: string };

  switch (body.accion) {
    case "cambiar_tipo": {
      if (!puedeCambiarTipo(perfil, ctx)) {
        return errorJson(
          403,
          ctx.estado === "abierto" || ctx.estado === "en_proceso"
            ? "Tu rol no permite cambiar el tipo de este imprevisto."
            : "No se puede cambiar el tipo de un imprevisto cerrado o anulado.",
          "permiso"
        );
      }
      if (!esTipoValido(body.tipo)) {
        return errorJson(
          400,
          "Tipo de imprevisto inválido. Valores permitidos: Carga no lista, Retraso o Camión en espera.",
          "usuario",
          { field: "tipo" }
        );
      }
      if (body.tipo === fila.tipo) {
        return errorJson(
          400,
          "El imprevisto ya tiene ese tipo. Elige un tipo distinto para cambiarlo.",
          "usuario",
          { field: "tipo" }
        );
      }
      cambios = { tipo: body.tipo };
      historial = {
        accion: "Cambio de tipo",
        descripcion: `Tipo cambiado de ${getTipoLabel(fila.tipo)} a ${getTipoLabel(body.tipo)}.`,
      };
      break;
    }

    case "cerrar": {
      if (!puedeCerrar(perfil, ctx)) {
        return errorJson(
          403,
          "Tu rol no permite cerrar este imprevisto: solo lo cierra el jefe/a de operaciones que supervisa el despacho.",
          "permiso"
        );
      }
      const resolucion = validarTextoLibre(
        body.descripcion_resolucion,
        "la descripción de la resolución",
        LIMITES.resolucion.min,
        LIMITES.resolucion.max
      );
      if (!resolucion.ok) {
        return errorJson(400, resolucion.error, "usuario", { field: "descripcion_resolucion" });
      }
      cambios = {
        estado: "cerrado",
        descripcion_resolucion: resolucion.valor,
        fecha_resolucion: ahora,
      };
      historial = { accion: "Cierre de imprevisto", descripcion: resolucion.valor };
      break;
    }

    case "anular": {
      if (!puedeAnular(perfil, ctx)) {
        return errorJson(
          403,
          "Tu rol no permite anular este imprevisto: solo quien lo registró puede anularlo mientras está abierto.",
          "permiso"
        );
      }
      const motivo = validarTextoLibre(
        body.motivo,
        "el motivo de la anulación",
        LIMITES.motivo.min,
        LIMITES.motivo.max
      );
      if (!motivo.ok) {
        return errorJson(400, motivo.error, "usuario", { field: "motivo" });
      }
      cambios = {
        estado: "anulado",
        motivo_anulacion: motivo.valor,
        fecha_anulacion: ahora,
        id_usuario_anula: perfil.id_usuario,
      };
      historial = { accion: "Anulación de imprevisto", descripcion: motivo.valor };
      break;
    }

    default:
      return errorJson(
        400,
        "Acción no reconocida. Las acciones válidas son cambiar el tipo, cerrar o anular.",
        "usuario"
      );
  }

  // Solo se actualiza si el estado no cambió entre la lectura y la escritura.
  const { data: actualizado, error } = await supabase
    .from("imprevistos")
    .update(cambios)
    .eq("id_imprevisto", id)
    .eq("estado", fila.estado)
    .select(SELECT_IMPREVISTO)
    .maybeSingle();

  if (error) {
    const porPermiso = error.code === "42501";
    const porRegla = error.code === "23514";
    return errorJson(
      porPermiso ? 403 : porRegla ? 400 : 500,
      porPermiso
        ? "La base de datos rechazó la operación porque tu rol no tiene permiso."
        : porRegla
          ? "La base de datos rechazó los datos porque no cumplen las reglas de validación."
          : "No se pudo guardar el cambio. Es un problema del sistema; lo que escribiste sigue en pantalla para reintentar.",
      porPermiso ? "permiso" : porRegla ? "usuario" : "sistema"
    );
  }
  if (!actualizado) {
    // Cero filas: RLS no permitió la fila o el estado cambió mientras tanto.
    return errorJson(
      409,
      "No se aplicó el cambio: el imprevisto fue modificado por otra persona o tu rol no tiene permiso. Recarga la página para ver su estado actual.",
      "permiso"
    );
  }

  await registrarHistorial(supabase, id, perfil.id_usuario, historial.accion, historial.descripcion);

  return NextResponse.json(
    await detalle(supabase, perfil, actualizado as FilaImprevisto),
    { status: 200 }
  );
}

export async function DELETE() {
  return errorJson(
    405,
    "Los imprevistos no se eliminan. Para darlos de baja se anulan indicando el motivo.",
    "permiso"
  );
}
