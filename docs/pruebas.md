# Plan de pruebas y registro de fallas · Avance 9

Este plan prueba el MVP definido en [historias.md](historias.md): **HU-01, HU-02, HU-05 y HU-06**, todas del **Coordinador de Despacho**. Cada criterio de aceptación (C1 a C7) se prueba con tres filas: **flujo completo**, **camino alternativo o de error** y **caso límite**. En total son **21 filas**.

- **Dónde se prueba:** la app publicada, <https://grupo-4-sigma.vercel.app/>, con una cuenta de Coordinador de Despacho que tenga despachos en curso a su cargo (datos ficticios).
- **Quién ejecuta (decisión B2):** nadie prueba lo que programó. **Macarena Valdivieso** ejecuta C1, C2, C3, C4, C6 y C7 (18 filas, programadas por Marcelo). **Marcelo Lineros** ejecuta C5 (3 filas, cambio del 06-12).
- **Textos:** lo que está entre «» es el texto exacto que muestra la aplicación.
- **Estados posibles:** ⏳ Pendiente de ejecutar · ✅ Cumple · ❌ Falla (se anota en el [registro de fallas](#registro-de-fallas)).

## C1 · HU-01 · El imprevisto se registra y se avisa

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** registrar un imprevisto | En «Registrar imprevisto» de un despacho en curso propio, elige «Carga no lista», escribe una descripción válida (por ejemplo, «La carga no está lista, se estima una espera de 2 horas») y presiona «Confirmar» | Se abre «Imprevisto registrado» con el folio (formato IMP-AAAA-NNN), el tipo y la descripción, y la lista de avisados (jefe/a de operaciones y conductor/a), cada uno con «Pendiente» a la derecha y la nota «El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.» | ⏳ Pendiente de ejecutar |
| **Error:** descripción con código | En «Registrar imprevisto», elige un tipo, escribe `<b>urgente</b>` en la descripción y presiona «Confirmar» | Aparece «La descripción solo puede contener texto, números y signos de puntuación básicos.», el campo queda marcado, sigue en la pantalla de registro y no se genera folio | ⏳ Pendiente de ejecutar |
| **Caso límite:** registro repetido | Justo después de registrar un imprevisto, vuelve al mismo despacho y, antes de 2 minutos, registra el mismo tipo con la misma descripción | Aparece «Este imprevisto ya fue registrado hace un momento con el folio IMP-…. No se creó un duplicado.» con el enlace «Ver IMP-…», y no se crea un segundo folio | ⏳ Pendiente de ejecutar |

## C2 · HU-01 · Falta un dato obligatorio

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** falta el tipo | En «Registrar imprevisto», deja el tipo en «Selecciona una opción», escribe una descripción válida y presiona «Confirmar» | Aparece «Para continuar debe haber seleccionado un tipo de imprevisto.», el selector de tipo queda marcado, sigue en la pantalla de registro y la descripción escrita se mantiene | ⏳ Pendiente de ejecutar |
| **Error:** faltan los dos datos | En «Registrar imprevisto», no elige tipo ni escribe descripción y presiona «Confirmar» | Aparece «Selecciona un tipo de imprevisto e indica una descripción», los dos campos quedan marcados y sigue en la pantalla de registro | ⏳ Pendiente de ejecutar |
| **Caso límite:** descripción solo con espacios | En «Registrar imprevisto», elige un tipo, escribe solo espacios en la descripción y presiona «Confirmar» | Aparece «Debes agregar una descripción para continuar», el campo de descripción queda marcado y el tipo elegido se mantiene | ⏳ Pendiente de ejecutar |

## C3 · HU-02 · Buscar y seleccionar el despacho

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** buscar por planta y seleccionar | En «Buscar despacho», escribe el nombre (o parte) de la planta de uno de sus despachos, toca ese despacho en la lista y presiona «Seleccionar despacho» | La lista muestra solo los despachos que coinciden; al seleccionar, se abre la pantalla de ese despacho con el botón «Registrar nuevo Imprevisto» | ⏳ Pendiente de ejecutar |
| **Error:** sin coincidencias | En «Buscar despacho», escribe una planta o patente que no existe entre sus despachos (por ejemplo, «zzz») | Aparece «No hay despachos en curso en esta planta» y el botón «Buscar de nuevo», que limpia la búsqueda | ⏳ Pendiente de ejecutar |
| **Caso límite:** seleccionar sin buscar | En «Buscar despacho», sin escribir nada, presiona «Seleccionar despacho» | Aparece «Debes indicar una planta o patente y seleccionar un despacho» y sigue en «Buscar despacho» | ⏳ Pendiente de ejecutar |

## C4 · HU-02 · Consultar el estado del despacho encontrado

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** abrir el estado | En la pantalla de un despacho en curso propio, toca el recuadro del despacho para abrir su estado | Se ve el código del despacho (DES-AAAA-NNN, con el número del despacho de al menos 3 dígitos: DES-2026-001 o DES-2026-2012), la planta y la patente, el «Estado actual» y el «Historial de estado» con «Despacho Creado», «Retiro de material» y «Entrega en destino» | ⏳ Pendiente de ejecutar |
| **Alternativo:** despacho con imprevisto | Registra un imprevisto en un despacho en curso y después abre el estado de ese despacho | El «Estado actual» cambia de «En curso» a «Con imprevisto» | ⏳ Pendiente de ejecutar |
| **Caso límite:** despacho que no existe | Escribe en la barra de direcciones `/coordinador/despachos/999999/estado` | Aparece «El despacho que buscas no existe o no tienes acceso a él.» con los botones «Reintentar» y «← Volver» | ⏳ Pendiente de ejecutar |

## C5 · HU-05 · Ver el estado de los avisos

Ejecuta: **Marcelo Lineros**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** avisos en la confirmación | Registra un imprevisto en un despacho en curso propio y presiona «Confirmar» | En «Imprevisto registrado», junto al folio aparecen «Jefe/a de operaciones» y «Conductor/a», cada uno con su nombre y «Pendiente» a la derecha, y la nota «El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.». No aparecen «Enviado», «Fallido» ni «Reintentar» | ⏳ Pendiente de ejecutar |
| **Alternativo:** despacho sin conductor asignado | Registra un imprevisto en el despacho ficticio 1005, cuyo camión (patente SIN-COND-01) no tiene conductor asignado. *El despacho 1005 ya existe en la base publicada: se creó el 13-12-2026 con [docs/sql/avance9-despacho-sin-conductor.sql](sql/avance9-despacho-sin-conductor.sql). En una instancia nueva, correr ese script antes de ejecutar esta fila* | En «Imprevisto registrado» aparece solo «Jefe/a de operaciones» con «Pendiente»; no aparece «Conductor/a» | ⏳ Pendiente de ejecutar |
| **Caso límite:** avisos guardados sin intentos | Después de la fila 1, en Supabase (Table Editor o SQL), revisa la tabla `notificaciones` filtrando por el `id_imprevisto` del folio registrado | Hay una fila por destinatario, con `estado_envio = 'pendiente'` e `intentos = 0`. Si no hay filas, el aviso no se guardó aunque la pantalla muestre «Pendiente» (la app no revisa el resultado de ese guardado) | ⏳ Pendiente de ejecutar |

## C6 · HU-06 · Corregir el tipo

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** cambiar el tipo | Abre un imprevisto abierto o en proceso, presiona «Editar» junto al tipo, elige un tipo distinto y presiona «Guardar tipo» | Aparece «Tipo de imprevisto actualizado.» y el imprevisto muestra el nuevo tipo | ⏳ Pendiente de ejecutar |
| **Error:** sin elegir un tipo | Presiona «Editar», elige «Selecciona el nuevo tipo» y presiona «Guardar tipo» | Aparece «Selecciona el nuevo tipo de imprevisto.» y el tipo no cambia | ⏳ Pendiente de ejecutar |
| **Caso límite:** el mismo tipo | Presiona «Editar» y, sin cambiar la opción (queda el tipo actual), presiona «Guardar tipo» | Aparece «El imprevisto ya tiene ese tipo. Elige un tipo distinto para cambiarlo.» y no se guarda ningún cambio | ⏳ Pendiente de ejecutar |

## C7 · HU-06 · Anular un imprevisto propio

Ejecuta: **Macarena Valdivieso**.

| Elemento evaluado | Situación inicial y acción | Resultado esperado observable | Estado |
|---|---|---|---|
| **Flujo completo:** anular con motivo | Abre un imprevisto abierto que registró con su cuenta, presiona «Anular imprevisto», escribe un motivo de 10 a 300 caracteres, presiona «Confirmar anulación» y acepta la pregunta «¿Anular este imprevisto? Quedará marcado como anulado con su motivo.» | Aparece «Imprevisto anulado. El registro se conserva con su motivo.»; el estado pasa a «Anulado» y el detalle muestra el motivo; el registro no se borra | ⏳ Pendiente de ejecutar |
| **Error:** motivo demasiado corto | Presiona «Anular imprevisto», escribe un motivo de 9 caracteres y presiona «Confirmar anulación» | Aparece «El motivo de la anulación debe tener al menos 10 caracteres.» y el imprevisto sigue abierto | ⏳ Pendiente de ejecutar |
| **Caso límite:** imprevisto que no es propio | Abre un imprevisto abierto registrado por otra persona (por ejemplo, el del despacho ficticio 1004) | Se puede consultar, pero no aparece «Anular imprevisto» | ⏳ Pendiente de ejecutar |

## Registro de fallas

Cada falla encontrada al ejecutar el plan se anota aquí, con los 6 campos de la ficha de hallazgo vista en clase, y se abre como Issue en GitHub.

| Campo | Qué se escribe |
|---|---|
| **Título** | Qué falla, en una línea. |
| **Dónde** | La pantalla, el equipo o el teléfono. |
| **Pasos** | Numerados, para poder repetirlo. |
| **Resultado** | El esperado y el obtenido. |
| **Evidencia** | Una captura o un video corto. |
| **Estado** | Abierto, en corrección, o cerrado y verificado. |

| N.º | Criterio y fila | Título | Dónde | Pasos | Resultado (esperado / obtenido) | Evidencia | Estado |
|---|---|---|---|---|---|---|---|
| 1 | C3 fila 1 | La pantalla del despacho no muestra «Registrar nuevo Imprevisto» y no explica por qué | App publicada, computador de escritorio, cuenta de Coordinador de Despacho participante1 (sesión de validación con Participante 1) | 1. Iniciar sesión con la cuenta participante1. 2. Abrir «Imprevistos» y entrar a IMP-2026-023. 3. Presionar «Despacho». 4. Revisar la pantalla del despacho DES-2026-2012 (Faena Minera Los Bronces · FHT8-56) | **Esperado:** se abre la pantalla de ese despacho con el botón «Registrar nuevo Imprevisto». **Obtenido:** se ven solo «Imprevistos (1)», «← Volver» y «Cerrar sesión». No aparece el botón ni un mensaje que explique por qué. El despacho fue creado por otra cuenta (Participante 4), así que es probable que el botón se oculte por permisos (`puede_registrar`). La participante cierra sesión sin registrar el imprevisto. *Si el equipo confirma que ocultar el botón es lo esperado, la corrección es agregar un mensaje que explique que solo se registran imprevistos en despachos propios* | Participante_1.MOV, min 1:37–1:56 | En corrección |
| 2 | C4 fila 1 | El código del despacho no sigue el formato DES-AAAA-NNN | App publicada, computador de escritorio, cuentas participante1 y participante3 (sesiones de validación) | 1. Iniciar sesión como Coordinador de Despacho. 2. Abrir un despacho en curso cuyo identificador sea mayor que 999 (por ejemplo, el 2012). 3. Tocar el recuadro del despacho para abrir su estado | **Esperado:** se ve el código del despacho con formato DES-AAAA-NNN, la planta y la patente, el «Estado actual» y el «Historial de estado». **Obtenido:** la planta, la patente, «Con imprevisto» y el historial («Despacho Creado», «Retiro de material», «Entrega en destino») sí aparecen, pero el código tiene cuatro dígitos: «DES-2026-2012» y «DES-2026-2008». `formatDespachoCodigo` rellena a 3 dígitos y no corta los identificadores mayores. El ejemplo del buscador también usa otro largo («DES-2026-001»). Severidad: estético | Participante_1.MOV, min 1:37; Participante_3.MOV, min 0:53 | En corrección |

*Criterio y fila* indica qué fila del plan la detectó (por ejemplo, «C5 fila 2»). Una falla solo pasa a «cerrado y verificado» cuando alguien distinto de quien la corrigió vuelve a ejecutar esa fila y cumple.

**Correcciones propuestas (pendientes de volver a probar por alguien distinto de quien corrigió):**
- **Falla 1:** ocultar el botón es lo esperado según la matriz de permisos (el Coordinador solo registra en sus propios despachos, `puedeCrearEnDespacho` en `src/lib/permisos.ts`). Se agregó el mensaje: en un despacho de otro coordinador, la pantalla dice «Solo puedes registrar imprevistos en los despachos a tu cargo. Este despacho está a cargo de …»; si el despacho ya no está en curso ni con imprevisto, dice su estado y que solo en esos estados se registran imprevistos. Archivos: `src/app/api/despachos/[id]/route.ts` y `src/components/VistaDespachoImprevistos.tsx`.
- **Falla 2:** la app muestra el número completo del despacho y solo rellena con ceros hasta 3 dígitos (`formatDespachoCodigo` en `src/lib/imprevistos.ts`). Recortar el número a 3 dígitos haría que dos despachos distintos tuvieran el mismo código, así que se corrigió el resultado esperado de la fila 1 de C4: el número tiene **al menos** 3 dígitos (DES-2026-001, DES-2026-2012).
