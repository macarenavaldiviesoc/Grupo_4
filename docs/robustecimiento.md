# Robustecimiento funcional · Gestión de imprevistos en despachos (Equipo 4)

**Objeto de la acción de la PoC:** el **imprevisto** (tabla `IMPREVISTOS`) que el Coordinador de Despacho registra sobre un despacho en curso. El alcance se limita a ese dato y a sus tablas asociadas (`DESPACHOS`, `NOTIFICACIONES` e `HISTORIAL`).

Quién puede ejecutar cada operación está en [permisos.md](permisos.md).

---

## 1. Operaciones sobre el dato

| Operación | Qué hace | Dónde (pantalla · API) |
|---|---|---|
| **Crear** | Registra el imprevisto en un despacho en curso, con folio y avisos | P1 → P2 → P4 en `/imprevistos/nuevo` · `POST /api/imprevistos` |
| **Consultar** | Listado de imprevistos con su estado (filtrable por estado) y detalle de cada uno | `/imprevistos` · `GET /api/imprevistos?estado=` y `/imprevistos/[id]` · `GET /api/imprevistos/[id]` |
| **Actualizar** | Cambio de **tipo** (reclasificar) y cambio de **estado a «cerrado»** con la descripción de la resolución | `/imprevistos/[id]` · `PATCH /api/imprevistos/[id]` con `accion: "cambiar_tipo"` o `"cerrar"` |
| **Dar de baja** | **Borrado lógico:** el estado pasa a «anulado» con motivo, fecha y quién anuló. El registro **no se elimina** | `/imprevistos/[id]` · `PATCH /api/imprevistos/[id]` con `accion: "anular"` |

**Lo que no se implementa, y por qué:**
- **Borrado físico:** no existe a propósito. `DELETE /api/imprevistos/[id]` responde 405 con el mensaje «Los imprevistos no se eliminan. Para darlos de baja se anulan indicando el motivo.», y en la base de datos se retiró el privilegio `DELETE` (ver [permisos.md](permisos.md)). Así se conserva la trazabilidad de qué se anuló y por qué.
- **Estados «en proceso» y «resuelto»:** existen en el modelo de datos, pero en esta etapa no hay una acción para pasar a ellos; el cierre se hace directamente desde «abierto» o «en proceso». Marcar un caso como «en proceso» queda para la siguiente iteración, junto con el envío real de correos.
- **Editar la descripción:** no se permite después de registrar. Según la matriz, lo único modificable es el tipo; si la descripción está mal, el registro se anula con motivo y se registra de nuevo.

Cada operación queda registrada en `HISTORIAL` (quién, qué y cuándo).

---

## 2. Reglas de validación

Una fila por campo. Los mensajes son los textos exactos que recibe la persona, iguales en el formulario y en el servidor (`src/lib/imprevistos.ts`).

| Campo | Obligatorio | Tipo de dato | Largo o rango permitido | Mensaje exacto si no se cumple |
|---|---|---|---|---|
| `id_despacho` | Sí | Número entero | Mayor que 0; el despacho debe existir, estar en curso y estar a cargo de quien registra | «Debe seleccionar un despacho válido en curso.» · «El despacho indicado no existe o ya no está en curso. Vuelve a la lista y elige otro.» · «Solo puedes registrar imprevistos en los despachos que tienes a cargo.» |
| `tipo` | Sí | Lista cerrada | `carga_no_lista`, `retraso` o `camion_en_espera` | Vacío: «Para continuar debe haber seleccionado un tipo de imprevisto.» · Otro valor: «Tipo de imprevisto inválido. Valores permitidos: Carga no lista, Retraso o Camión en espera.» |
| `descripcion` | Sí | Texto | De 3 a 500 caracteres. Solo letras (con tildes y ñ), números, espacios y `. , ; : ¿ ? ¡ ! ( ) - / ' " % ° # +` | «Para continuar debe ingresar una descripción breve del imprevisto.» · «La descripción debe tener al menos 3 caracteres.» · «La descripción no puede superar los 500 caracteres.» · «La descripción solo puede contener texto, números y signos de puntuación básicos.» |
| `tipo` (al cambiarlo) | Sí | Lista cerrada | Uno de los 3 tipos y distinto del actual; solo si el imprevisto está abierto o en proceso | «El imprevisto ya tiene ese tipo. Elige un tipo distinto para cambiarlo.» · «No se puede cambiar el tipo de un imprevisto cerrado o anulado.» |
| `descripcion_resolucion` | Sí, al cerrar | Texto | De 10 a 500 caracteres, mismos caracteres permitidos | «Para continuar debe ingresar la descripción de la resolución.» · «La descripción de la resolución debe tener al menos 10 caracteres.» · «La descripción de la resolución no puede superar los 500 caracteres.» · «La descripción de la resolución solo puede contener texto, números y signos de puntuación básicos.» |
| `motivo_anulacion` | Sí, al anular | Texto | De 10 a 300 caracteres, mismos caracteres permitidos | «Para continuar debe ingresar el motivo de la anulación.» · «El motivo de la anulación debe tener al menos 10 caracteres.» · «El motivo de la anulación no puede superar los 300 caracteres.» · «El motivo de la anulación solo puede contener texto, números y signos de puntuación básicos.» |
| `estado` | Sí (lo fija el sistema) | Lista cerrada | `abierto`, `en_proceso`, `resuelto`, `cerrado` o `anulado`; al crear siempre es `abierto` | La persona no lo escribe: lo cambian las acciones «cerrar» y «anular» según su rol |
| `id_usuario_registra` | Sí (lo fija el servidor) | Número entero | Siempre la persona de la sesión | La persona no lo escribe: el servidor ignora cualquier valor enviado y usa la sesión |

Los caracteres se limitan para que el texto se pueda usar sin riesgo en los avisos por correo: se rechazan etiquetas HTML y símbolos como `< > { } [ ] = & \` y `@`.

### Dónde se aplica cada regla (tres capas)

Un dato que no cumple las reglas no se guarda, aunque se envíe sin usar la interfaz.

| Regla | 1. Formulario | 2. Servidor | 3. Base de datos |
|---|---|---|---|
| `id_despacho` | Solo se puede elegir de la lista de despachos propios | Existe, está en curso y es de quien registra | `NOT NULL`, clave foránea y política RLS de inserción |
| `tipo` | Lista desplegable y validación antes de enviar | Lista cerrada | `NOT NULL` y `CHECK imprevistos_tipo_check` |
| `descripcion` | Validación antes de enviar, `maxLength=500` y contador | Largo y caracteres | `NOT NULL` y `CHECK imprevistos_descripcion_check` (largo y caracteres) |
| `descripcion_resolucion` | Validación antes de enviar, `maxLength=500` y contador | Obligatoria al cerrar, largo y caracteres | `CHECK imprevistos_cierre_check` |
| `motivo_anulacion` | Validación antes de enviar, `maxLength=300` y contador | Obligatorio al anular, largo y caracteres | `CHECK imprevistos_anulacion_check` |
| `estado` | No se escribe | Transiciones permitidas por rol | `NOT NULL`, `CHECK imprevistos_estado_check` y política RLS de actualización |

El formulario y el servidor usan las **mismas funciones** (`validarImprevistoInput` y `validarTextoLibre`), así que no pueden quedar desalineados. Las restricciones de la base de datos están en [docs/sql/avance8-supabase.sql](sql/avance8-supabase.sql) (paso 2).

---

## 3. Estados de la interfaz y manejo de errores

| Pantalla | Carga | Vacío | Error | Éxito |
|---|---|---|---|---|
| Inicio de sesión | «Ingresando…», botón desactivado | — | «El correo o la clave no son correctos…» / problema del sistema / sin conexión | Entra al listado |
| Listado (`/imprevistos`) | «Cargando imprevistos…» | «Todavía no hay imprevistos registrados que puedas ver.» o, con filtro, «No hay imprevistos con ese estado…», con botón «Registrar imprevisto» si el rol puede | Mensaje y botón «Reintentar» | Lista con folio, tipo, despacho y **estado** |
| P1 · Buscar despacho | «Cargando despachos en curso…» | «No hay despachos en curso en esta planta» y «Buscar de nuevo» | Mensaje y botón «Reintentar» | Lista de despachos propios |
| P2 · Registrar | «Registrando…», botones desactivados | — | Mensaje bajo el formulario y campo marcado en rojo; **lo escrito se conserva** | P4 con folio y estado de avisos |
| Detalle (`/imprevistos/[id]`) | «Cargando imprevisto…» | «Imprevisto no encontrado» con «Volver al listado» | Mensaje junto a la acción que falló; **lo escrito se conserva** | Mensaje en verde («Imprevisto finalizado», etc.) y estado actualizado |

**Los mensajes distinguen el origen del problema:**
- **De los datos ingresados:** dicen qué campo corregir (tabla de la sección 2).
- **De permisos:** dicen qué rol puede hacerlo, por ejemplo «Tu rol no permite registrar imprevistos.».
- **Del sistema:** terminan con «Es un problema del sistema, no de tus datos: intenta de nuevo en unos minutos.».
- **De la red:** «No hay conexión con el servidor (problema de red, no de tus datos). Lo que escribiste sigue en pantalla…».

---

## 4. Pruebas de robustez

Cada prueba debe ejecutarla en la versión publicada un integrante **distinto** de quien programó la funcionalidad. Las marcadas con ✅ ya se verificaron en local; las marcadas con ⏳ quedan con el resultado esperado hasta ejecutarlas en Vercel.

### Los cinco intentos de rotura (clase 6.1)

| Intento | Resultado |
|---|---|
| **1. Enviar un campo obligatorio vacío:** confirmar sin descripción en P2, y enviar lo mismo directamente a `POST /api/imprevistos` sin pasar por la interfaz | ✅ En local (función de validación del proyecto): se rechaza con «Para continuar debe ingresar una descripción breve del imprevisto.»; también se rechazan una descripción de solo espacios y un tipo vacío. En el formulario no se envía nada y el campo queda marcado; por la API responde 400 y no se guarda. ⏳ Confirmar en Vercel |
| **2. Presionar dos veces seguidas «Confirmar»** | El botón se desactiva al primer clic («Registrando…»). Además, si llegan dos solicitudes iguales, el servidor detecta que la misma persona registró el mismo imprevisto hace menos de 2 minutos y responde 409: «Este imprevisto ya fue registrado hace un momento con el folio IMP-…. No se creó un duplicado.», con un enlace a ese folio. ⏳ Confirmar en Vercel |
| **3. Ingresar un texto de longitud excesiva** (10.000 caracteres) | ✅ En local: la función de validación rechaza 501 y 10.000 caracteres con «La descripción no puede superar los 500 caracteres.» y acepta exactamente 500. En el formulario, el campo no deja escribir más de 500 (`maxLength`) y muestra el contador. Si se envía por la API, responde 400; si llegara a la base de datos, la rechaza `imprevistos_descripcion_check`. ⏳ Confirmar en Vercel |
| **4. Interrumpir la conexión durante el envío** (modo avión o «Offline» en las herramientas del navegador, y luego «Confirmar») | Mensaje: «No hay conexión con el servidor (problema de red, no de tus datos). Lo que escribiste sigue en pantalla: revisa tu conexión y presiona Confirmar de nuevo.». El tipo y la descripción se conservan. ⏳ Confirmar en Vercel |
| **5. Acceder a la dirección de un registro inexistente:** `/imprevistos/999999` y `/imprevistos/abc` | Pantalla «Imprevisto no encontrado» con «El imprevisto que buscas no existe o no tienes acceso a él. Vuelve al listado de imprevistos.» y el botón «Volver al listado». La API responde 404 con el mismo mensaje cuando el registro no existe y cuando el rol no puede verlo, para no revelar qué folios existen. ✅ En local, sin sesión, la dirección redirige a `/login` y la API responde 401. ⏳ Confirmar con sesión en Vercel |

### Casos límite adicionales

| Intento | Resultado |
|---|---|
| Descripción de exactamente 500 caracteres, y de 501 | ✅ En local: 500 se acepta y 501 se rechaza |
| Descripción con HTML (`<script>alert(1)</script>`) | ✅ En local: se rechaza con «La descripción solo puede contener texto, números y signos de puntuación básicos.» |
| Tipo inventado (`"incendio"`) o `id_despacho` con texto o negativo, enviados por la API | ✅ En local: se rechazan con «Tipo de imprevisto inválido…» y «Debe seleccionar un despacho válido en curso.» |
| Cuerpo de la solicitud vacío o que no es JSON | Responde 400: «La solicitud no tiene un formato válido.» |
| Motivo de anulación de 9 caracteres, o de 301 | ✅ En local: se rechazan; 10 caracteres se acepta |
| Cerrar sin escribir la resolución | Se rechaza con «Para continuar debe ingresar la descripción de la resolución.» ⏳ Confirmar en Vercel |
| Anular dos veces el mismo imprevisto, o anularlo mientras otra persona lo cierra | La segunda acción no se aplica, porque la actualización solo procede si el estado no cambió: «No se aplicó el cambio: el imprevisto fue modificado por otra persona…» (409). ⏳ Confirmar en Vercel |
| Cambiar el tipo de un imprevisto cerrado o anulado | Se rechaza con «No se puede cambiar el tipo de un imprevisto cerrado o anulado.» (403) |
| Borrar un imprevisto con `DELETE /api/imprevistos/1` | ✅ En local: responde 405 «Los imprevistos no se eliminan…» |
| Sesión expirada en medio del registro | Mensaje «Tu sesión expiró. Inicia sesión de nuevo…»; en las demás pantallas redirige a `/login` y vuelve después a la misma dirección |

**Fallos detectados y su estado:**
- **Corregido:** al volver desde P4 con «← Volver» se podía duplicar un imprevisto (Avance 7, commit `29b1e9e`). Ahora, además, el servidor rechaza el registro repetido en una ventana de 2 minutos.
- **Corregido:** el formulario no validaba (tenía `noValidate` para forzar la validación en el servidor). Ahora valida antes de enviar con las mismas reglas, y el servidor sigue validando.
- **Corregido (Avance 9, decisión A2):** el estado «Enviado» de los avisos no reflejaba un envío real de correo. Ahora cada aviso se muestra como «Pendiente», con la nota «El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.». El envío real sigue declarado para la siguiente iteración en [arquitectura.md](arquitectura.md).
