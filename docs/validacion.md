# Validación con usuarios · Gestión de imprevistos en despachos mineros

Este documento registra los resultados de las pruebas de usuarios planificadas en
[prueba-usuarios.md](prueba-usuarios.md), con el guion de
[pauta-validacion.md](pauta-validacion.md). El plan contempla **7 personas**: 5
coordinadores de despacho (P1) y 2 conductores (P2). Para cada participante se
distingue lo que **hizo** (comportamiento observado) de lo que **declaró**
(opinión o comentario verbal), para luego agrupar los hallazgos por patrón y
formular los insights como afirmaciones.

> **Estado:** en curso. Hay registro de 5 participantes: `Participante1` a
> `Participante4` (coordinadores de despacho) y `Participante5` (conductor). Las
> fuentes son el registro de fallas de [pruebas.md](pruebas.md) (Participante1
> y Participante3) y el «Resumen de pruebas de usuario» del equipo
> (Participante2, Participante4 y Participante5). No se escribe ningún hallazgo,
> cita o número que no venga de una sesión: lo que el resumen no trae queda como
> *(pendiente)*.

**Datos personales:** aquí no van nombres, correos, teléfonos ni empresas de
los participantes. Grabaciones, consentimientos y planillas quedan en la
carpeta del curso en Drive, con acceso restringido.

---

## 1. Sesiones realizadas

| Sesión | Participante | Perfil | Fecha | Condición (presencial, remota, sin señal…) | Consentimiento firmado | Grabación en Drive | SUS |
|---|---|---|---|---|---|---|---|
| 1 | Participante1 | P1 · Coordinador/a | 13-12-2026 | App publicada, computador de escritorio | | Participante_1.MOV | 67,5 |
| 2 | Participante2 | P1 · Coordinador/a | 13-12-2026 | App publicada | | | 75 |
| 3 | Participante3 | P1 · Coordinador/a | 13-12-2026 | App publicada, computador de escritorio | | Participante_3.MOV | 72,5 |
| 4 | Participante4 | P1 · Coordinador/a | 13-12-2026 | App publicada | | | 72,5 |
| 5 | Participante5 | P2 · Conductor/a | 14-12-2026 | App publicada | | | 32,5 |
| 6 | *(por confirmar)* | | | | | | |
| 7 | *(por confirmar)* | | | | | | |

Responsables de cada sesión (facilita, registra, resguarda): ver
[prueba-usuarios.md](prueba-usuarios.md), sección 5.

**Diferencia con el plan:** el plan asignaba a los conductores solo la tarea 4
con el prototipo de Figma. Según el resumen, Participante5 usó la app publicada.

---

## 2. Registro por participante (lo observado vs. lo declarado)

### Participante1 (P1 · Coordinador/a)
- **Qué hizo (observado):** abrió «Imprevistos», entró a IMP-2026-023 y presionó «Despacho». En la pantalla del despacho DES-2026-2012 no encontró cómo registrar un imprevisto (no aparecía el botón ni un mensaje) y cerró sesión sin registrarlo. Ver falla 1 de [pruebas.md](pruebas.md). El código del despacho se mostró con cuatro dígitos (falla 2).
- **Qué declaró:** *(pendiente)*
- **Minutos relevantes de la grabación:** Participante_1.MOV, min 1:37–1:56

### Participante2 (P1 · Coordinador/a)
- **Qué hizo (observado):** registró un imprevisto dentro de un despacho sin ayuda (Despachos → En curso → despacho → Registrar → Confirmar). Entró por «Despachos». Después de guardar volvió a revisar si la acción había quedado. En la anulación no quedó claro si se anulaba el despacho o el imprevisto.
- **Qué declaró:** «voy a verificar si esto quedó».
- **Minutos relevantes de la grabación:** min 1:38–1:57 (anulación)

### Participante3 (P1 · Coordinador/a)
- **Qué hizo (observado):** al abrir el estado del despacho, el código se mostró como «DES-2026-2008», con cuatro dígitos. Ver falla 2 de [pruebas.md](pruebas.md).
- **Qué declaró:** *(pendiente)*
- **Minutos relevantes de la grabación:** Participante_3.MOV, min 0:53

### Participante4 (P1 · Coordinador/a)
- **Qué hizo (observado):** encontró los despachos (1:10) y registró el imprevisto hasta «Confirmar» (2:03). Después fue a buscarlo en el listado de imprevistos y no supo en qué estado quedaba: buscó «En proceso» y no lo encontró donde esperaba (2:57–3:55). Intentó marcar un imprevisto como «resuelto» y no pudo (4:51–5:07). Se confundió entre el estado del despacho y el del imprevisto.
- **Qué declaró:** «¿Estonces se le manda el aviso a ellos?» (2:25); «¿Ya está en "finalizado"? No, en "en proceso" solamente. ¿Dónde quedó? Aquí quedó con el "en espera"» (3:55); «En verdad, aquí no sé... cuándo aparecen en cada una. En "proceso" debieran aparecer las que están en curso, ¿cierto? Y "finalizados" los... los que ya se resolvieron» (4:20–4:35); «¿No se puede poner "resuelto"?» (5:04).
- **Preguntas de facilidad (1 a 5):** encontrar el despacho 4 · registrar el imprevisto 3 · saber si los avisos llegaron 5.
- **Preguntas de cierre:** lo que más le costó fue «entender la diferencia entre los Despachos y los Imprevistos, cómo se modifican o qué significan sus estados». Dudó «en el momento en que se había creado y modificado el Imprevisto, porque no se cambió el estado. Luego entendí que el estado era del Despacho y no del Imprevisto».
- **Observaciones de quien registra:** las credenciales de acceso eran muy largas para la prueba; se confundió entre Imprevistos y Despachos porque se presentan de forma parecida y con información similar; no supo cómo cambiar los estados (Abierto, En proceso, Finalizado), que el Coordinador no puede cambiar en las historias implementadas.
- **Minutos relevantes de la grabación:** 2:57–4:35 (estados), 3:55 («¿Dónde quedó?»), 4:51–5:07 («resuelto»)

### Participante5 (P2 · Conductor/a)
- **Qué hizo (observado):** exploró la app sin saber qué esperar en las pantallas vacías («Sin despachos en curso»). Vio patentes de otros conductores y funciones de coordinador, como programar reposiciones. Buscó borradores e historial sin saber si existían.
- **Qué declaró:** «salen patentes de otras personas… no deberías poder verlos»; «¿dónde programaría yo un despacho?… Me vienen a mí»; «hay como harta opción»; «¿Tendré algo guardado como borrador?». Describió la app como «engorrosa» y «poco intuitiva».
- **Ayudas recibidas:** 2
- **Minutos relevantes de la grabación:** *(pendiente)*

---

## 3. Resultados por tarea

El resumen del equipo no trae tiempos ni el número de ayudas de los
coordinadores, así que la tabla sigue pendiente en esas columnas.

| Tarea | Umbral (prueba-usuarios.md) | Resultado obtenido | ¿Cumple? |
|---|---|---|---|
| 1. Encontrar el despacho afectado (HU-02) | Eficacia 4/5 sin ayuda · menos de 1 min | | |
| 2. Dejar registrado el imprevisto (HU-01) | Eficacia 4/5 sin ayuda · menos de 3 min, máximo 1 ayuda | Participante2 lo hizo sin ayuda; Participante1 no registró (falla 1). Resto *(pendiente)* | |
| 3. Saber si los avisos llegaron (HU-05) | Eficacia 5/5 · menos de 30 s, sin ayuda | | |
| 4. Leer el aviso en el teléfono (HU-04, P2, prototipo de Figma) | Eficacia 2/2 sin ayuda · menos de 1 min | No se hizo como estaba planificada (ver sección 1). Participante5 usó la app publicada y necesitó **2 ayudas** | |

**SUS (satisfacción):**

| Participante1 | Participante2 | Participante3 | Participante4 | Participante5 (conductor) |
|---|---|---|---|---|
| 67,5 | 75 | 72,5 | 72,5 | 32,5 |

- **Coordinadores de despacho (Participante1 a Participante4):** promedio **71,88**. **Cumple el umbral de ≥ 70** del plan, por poco, y está sobre el promedio de referencia del SUS (68). El umbral se definió para 5 coordinadores; el promedio se calculó con los 4 que hicieron la sesión. El más bajo es Participante1 (67,5).
- **Conductor (Participante5):** **32,5**, deficiente. Se informa por separado, como pide el plan. Coincide con sus hallazgos A5 a A7 y con las 2 ayudas que necesitó.
- El promedio de los 5 participantes juntos es 64, pero no se usa para el umbral: mezcla dos perfiles que el plan evalúa por separado.
- **Fuente:** las respuestas de Participante4 son las de su registro individual (transcripción y planilla). Las de los demás vienen de la tabla resumen del equipo. Una primera versión de esa tabla traía para Participante4 respuestas distintas (puntaje 50), que se corrigieron con su registro individual.

**Respuestas por pregunta** (1 = Totalmente en desacuerdo · 5 = Totalmente de acuerdo; preguntas completas en [prueba-usuarios.md](prueba-usuarios.md), sección 2):

| # | Afirmación | P1 | P2 | P3 | P4 | P5 | Prom. |
|---|---|---|---|---|---|---|---|
| 1 | Me gustaría usarlo con frecuencia | 3 | 4 | 4 | 3 | 2 | 3,2 |
| 2 | Innecesariamente complejo | 2 | 2 | 2 | 2 | 4 | 2,4 |
| 3 | Fácil de usar | 4 | 4 | 4 | 4 | 2 | 3,6 |
| 4 | Necesitaría apoyo técnico | 2 | 2 | 2 | 1 | 3 | 2,0 |
| 5 | Funciones bien integradas | 3 | 4 | 4 | 4 | 2 | 3,4 |
| 6 | Demasiada inconsistencia | 2 | 2 | 3 | 3 | 3 | 2,6 |
| 7 | La mayoría aprendería rápido | 4 | 4 | 4 | 4 | 2 | 3,6 |
| 8 | Muy engorroso | 2 | 2 | 2 | 2 | 4 | 2,4 |
| 9 | Me sentí seguro/a | 3 | 4 | 4 | 3 | 2 | 3,2 |
| 10 | Necesité aprender mucho antes | 2 | 2 | 2 | 1 | 3 | 2,0 |
| | **Puntaje SUS** | **67,5** | **75** | **72,5** | **72,5** | **32,5** | |

*P1 a P5 son Participante1 a Participante5. En las preguntas pares un número más bajo es mejor. La columna «Prom.» mezcla coordinadores y conductor, así que se usa solo como referencia.*

Lo que muestran las respuestas, junto con los hallazgos:
- Entre los coordinadores, la pregunta 6 (demasiada inconsistencia) es la única donde dos de ellos responden 3 (Participante3 y Participante4). Coincide con H1 (estados poco claros) y con lo que Participante4 dijo al cierre: le costó «entender la diferencia entre los Despachos y los Imprevistos [...] o qué significan sus estados».
- Los coordinadores no responden más de 3 a las preguntas negativas, salvo esa: la satisfacción es aceptable, pero la inconsistencia aparece igual que en las observaciones.
- Participante5 (conductor) responde 4 a «Muy engorroso» y a «Innecesariamente complejo», igual que lo que dijo en la sesión («engorrosa», «hay como harta opción»).
- Nadie respondió más de 3 a «Necesitaría apoyo técnico» (pregunta 4): el problema no es que la app parezca técnica, sino orientarse en ella.

---

## 4. Hallazgos agrupados por patrón (observados en 3 o más participantes)

Un hallazgo por patrón (el mismo problema observado en **3 o más participantes**), cada uno con sus cuatro atributos:

- **Descripción de la falla**
- **Número de participantes afectados** *(expresado como conteo, no como porcentaje)*
- **Nivel de severidad** *(`bloquea`, `entorpece` o `estético`, según la regla de decisión de [prueba-usuarios.md](prueba-usuarios.md))*
- **Minuto de la grabación en que se observa**

| # | Descripción de la falla | Participantes afectados (conteo) | Nivel de severidad | Minuto de la grabación |
|---|---|---|---|---|
| H1 | Los nombres de los estados no se entienden: cada pantalla usa nombres distintos para cosas parecidas (abierto, en curso, en proceso, finalizado, resuelto), y se confunde el estado del despacho («En curso») con el del imprevisto («En proceso») | 3 de 5 (Participante2, Participante4 y Participante5) | Entorpece (el resumen la califica «Alta») | Participante4: 2:57–4:35. Resto *(pendiente)* |

**Hallazgos vistos en menos de 3 participantes** (no son patrón todavía; se
siguen observando en las sesiones que faltan):

| # | Hallazgo | Participantes | Evidencia | Nivel de severidad |
|---|---|---|---|---|
| A1 | Cuesta encontrar el imprevisto, el historial o los borradores después de crearlos | 2 de 5 (Participante4 y Participante5) | «¿Dónde quedó?» (Participante4, 3:55); «¿Tendré algo guardado como borrador?» (Participante5) | Entorpece (el resumen la califica «Alta / Media») |
| A10 | Las credenciales de prueba son muy largas para escribirlas en la sesión | 1 de 5 (Participante4) | Observación de quien registra | — |
| A11 | El Coordinador quiere marcar un imprevisto como resuelto y no puede (según la matriz de permisos, finalizar le corresponde al Jefe/a de Operaciones) | 1 de 5 (Participante4) | «¿No se puede poner "resuelto"?» (Participante4, 5:04) | — |
| A2 | Los accesos «Despachos» e «Imprevistos» no parecen llevar a la misma información | 2 de 5 (Participante2 y Participante4) | Participante2 entra por Despachos; Participante4 busca por otro lado y se pierde | Entorpece (el resumen la califica «Media») |
| A3 | No queda claro si la acción se guardó | 1 de 5 (Participante2) | «voy a verificar si esto quedó» (Participante2) | Entorpece (el resumen la califica «Media») |
| A4 | En la anulación no queda claro si se anula el despacho o el imprevisto | 1 de 5 (Participante2) | min 1:38–1:57 | Entorpece (el resumen la califica «Media») |
| A5 | El conductor ve patentes y casos de otros conductores | 1 de 5 (Participante5) | «salen patentes de otras personas… no deberías poder verlos» (Participante5) | Bloquea (el resumen la califica «Crítica»; permisos y privacidad) |
| A6 | El conductor ve funciones de coordinador (programar despachos, «Programa reposición») y demasiadas opciones | 1 de 5 (Participante5) | «¿dónde programaría yo un despacho?… Me vienen a mí»; «hay como harta opción» (Participante5) | Entorpece (el resumen la califica «Alta») |
| A7 | Las pantallas vacías no explican qué va a pasar («Sin despachos en curso») | 1 de 5 (Participante5) | Explora sin saber qué esperar | Entorpece (el resumen la califica «Media») |
| A8 | Sin «Registrar nuevo Imprevisto» ni explicación en un despacho de otro coordinador | 1 de 5 (Participante1) | Falla 1 de [pruebas.md](pruebas.md), Participante_1.MOV min 1:37–1:56 | — |
| A9 | Código del despacho con cuatro dígitos | 2 de 5 (Participante1 y Participante3) | Falla 2 de [pruebas.md](pruebas.md) | Estético |

**Revisión técnica de A5 y A6.** Las APIs reales de la app filtran por
conductor: `/api/despachos` y `/api/despachos/[id]` solo devuelven los
despachos del camión asignado a esa cuenta, además de las políticas RLS. Las
reposiciones, los borradores y las patentes de ejemplo de otras personas solo
existen en las pantallas de maqueta (`/maqueta`), que tenían un enlace
«Otras pantallas (maqueta)» en el inicio del conductor y del coordinador. Lo
más probable es que Participante5 haya llegado a ellas por ese enlace. Hay que
confirmarlo con la grabación.

---

## 5. Insights

*(Formulados como afirmaciones, no como preguntas. Cada uno indica los hallazgos que lo respaldan. Salen de la conclusión del resumen del equipo).*

1. El coordinador de despacho completa la tarea principal (registrar, editar y anular imprevistos), pero pierde claridad después: le cuesta encontrar lo que creó y entender qué significa cada estado. — H1, A1, A2, A3
2. Los nombres de los estados no permiten distinguir el estado del despacho del estado del imprevisto. — H1
3. Mostrar pantallas que el rol no usa confunde al conductor y le hace creer que ve datos de otras personas. — A5, A6

---

## 6. Priorización

La priorización la hace el equipo (la IA no prioriza). Tablero MoSCoW:
[Tablero MoSCoW en Notion](https://app.notion.com/p/436498f17d478006be00f901f8ea8b2d?v=436498f17d478016abb7000c319219ac). Cada mejora se liga a su hallazgo; los WON'T llevan su
justificación.

Recomendaciones del resumen del equipo, con su prioridad:

| Mejora | Hallazgo | Prioridad del resumen | MoSCoW | Justificación |
|---|---|---|---|---|
| Filtrar datos y funciones por perfil: el conductor solo ve lo suyo y nada de las acciones del coordinador | A5, A6 | Crítica | | |
| Usar un solo grupo de estados en todas las pantallas | H1 | Alta | | |
| Después de registrar un imprevisto, llevar a su detalle o mostrar un aviso con «Ver imprevisto» | A1, A3 | Alta | | |
| Simplificar la pantalla del conductor a sus despachos, su historial y el registro de imprevistos | A6 | Alta | | |
| Que el módulo Imprevistos muestre todos los imprevistos, con filtros por estado y por despacho | A1, A2 | Media | | |
| Pantallas vacías que expliquen qué pasará («Cuando te asignen un despacho, aparecerá aquí») | A7 | Media | | |
| Decir exactamente qué se anula en la confirmación | A4 | Media | | |

**Clasificación de las fallas:**

| Falla | Hallazgo o fila de [pruebas.md](pruebas.md) | Clasificación (corrección inmediata / pendiente / limitación conocida) |
|---|---|---|
| 1. Sin «Registrar nuevo Imprevisto» y sin explicación en un despacho ajeno (Participante1) | Falla 1 · C3 fila 1 | *(lo decide el equipo)* |
| 2. Código del despacho con cuatro dígitos (Participante1 y Participante3) · estético | Falla 2 · C4 fila 1 | *(lo decide el equipo)* |

---

## 7. Iteración: MUST implementadas y vueltas a probar

Las dos filas de abajo son correcciones ya hechas en el código. Falta que el equipo confirme en la MoSCoW si son MUST.

| MUST | Hallazgo | Commit o PR | Volvió a probarse (quién, cuándo, resultado) | Aviso al participante (fecha, medio) |
|---|---|---|---|---|
| Se quitaron los enlaces «Otras pantallas (maqueta)» del inicio del conductor, del área del coordinador y del supervisor, y del menú de /imprevistos. Las pantallas de maqueta siguen existiendo, pero no se llega a ellas desde la app | A5, A6 | *(pendiente)* | *(pendiente: repetir la sesión de Participante5)* | *(pendiente)* |
| Mensaje que explica por qué no se puede registrar en un despacho ajeno | A8 (falla 1) | *(pendiente)* | *(pendiente)* | *(pendiente)* |


---

## 8. Reunión con cliente (contraste con criterios de aceptación y solicitudes de cambio)

- **Fecha:** 13-12-2026.
- **Contraparte (rol):** Ingeniera de proyectos (Coordinadora de despachos).
- **Objetivo:** Contrastar la aplicación implementada con los criterios de aceptación acordados en [historias.md](historias.md) y registrar la clasificación y respuesta del equipo frente a cada solicitud de cambio.

### 8.1 Contraste con los criterios de aceptación acordados

| Historia / Criterio | Resultado observado en la reunión | Observaciones |
|---|---|---|
| **HU-01 (`C1`, `C2`) · Registrar un imprevisto de un despacho en curso** | **Cumplido** | Se verificó el registro completo indicando planta, tipo de imprevisto (*carga no lista*, *retraso* o *camión en espera*) y breve descripción, con generación de folio y validación de campos obligatorios. |
| **HU-02 (`C3`, `C4`) · Buscar despacho y consultar su estado** | **Cumplido con solicitudes de mejora** | Se cumplieron la búsqueda, selección y consulta del estado del despacho. La contraparte levantó tres solicitudes de cambio sobre la pantalla de estado del despacho (sección 8.2). |
| **HU-05 (`C5`) · Ver el estado de los avisos** | **Cumplido según alcance del MVP (pendiente de prueba real)** | Los avisos continúan en estado «Pendiente» con su nota informativa, tal como se acordó para esta fase. La cliente solicitó que el envío real se pruebe en una etapa posterior y pidió estimar el costo de esa implementación. |
| **HU-06 (`C6`, `C7`) · Corregir tipo y anular imprevisto propio** | **Cumplido** | Sin observaciones adicionales en la sesión. |

### 8.2 Solicitudes de cambio y respuesta del equipo

Cada solicitud se clasifica en **información nueva**, **preferencia** o **reversión de una decisión**, consignando la respuesta del equipo (decisión, fundamento, costo y alcance que se dejaría fuera).

| # | Solicitud del cliente | Clasificación | Decisión del equipo | Fundamento | Costo (esfuerzo e impacto) | Alcance que se dejaría fuera si se ejecuta ahora |
|---|---|---|---|---|---|---|
| 1 | **Cambiar la visual de la pantalla del Despacho para incluir a qué horas debe estar en cada lugar.** | **Información nueva** *(no estaba definida en `HU-02`/`C4`; actualmente `DESPACHOS` guarda solo `fecha_programada` y `fecha_real_entrega`, sin detalle horario por parada/lugar).* | **Posponer** para una iteración posterior. | El tiempo requerido para modificar el sistema y el esquema de la base de datos supera el plazo de entrega de este avance. | **Alto:** requiere modificar el esquema de BD (nuevas columnas o tabla de hitos/horarios por despacho y sus políticas RLS), actualizar la API `/api/despachos/[id]`, rediseñar la vista de despacho y re-ejecutar pruebas. | Comprometería el cierre, las pruebas funcionales ([pruebas.md](pruebas.md)) y la validación con usuarios del flujo principal comprometido para el MVP (`HU-01`, `HU-02`, `HU-05`, `HU-06`). |
| 2 | **Incorporar los imprevistos generados dentro de la línea de tiempo del estado de cada despacho**, para entender en qué parte del proceso ocurrió cada imprevisto. | **Información nueva** *(en `C4` el historial del despacho y el listado de imprevistos se muestran por separado; actualmente `IMPREVISTOS` no registra la etapa del despacho al momento del incidente).* | **Posponer** para una iteración posterior. | Por restricción de tiempo en este avance, no alcanza el plazo para implementar y validar de forma segura la integración cronológica de imprevistos por etapa del proceso. | **Medio-alto:** requiere definir la asociación entre etapa del despacho e imprevisto, ajustar el contrato de `/api/despachos/[id]` y la vista `VistaEstadoDespacho`, y probar casos con múltiples imprevistos o anulaciones. | Restaría tiempo de ejecución y verificación a las pruebas y documentación comprometidas para la entrega actual del MVP. |
| 3 | **Hacer más clara la descripción/etiqueta** para que se entienda que el «Estado actual» corresponde al despacho y no al imprevisto *(refuerza además el patrón `H1` de la sección 4)*. | **Preferencia** *(ajuste de redacción/claridad sobre la pantalla de `C4`, sin cambio funcional ni reversión de decisiones previas).* | **Aceptada para ejecutar luego** (no en este cierre inmediato). | Se acepta porque mejora la comprensión de la pantalla, pero se difiere a la siguiente actualización por tiempo de ejecución y verificación del despliegue actual. | **Bajo:** ajuste puntual de textos en la interfaz de estado del despacho (p. ej., especificar «Estado actual del despacho») seguido de una verificación visual y funcional acotada. | Ningún módulo funcional del MVP; sin embargo, aplicarlo ahora exigiría repetir el ciclo de despliegue y verificación antes del cierre del avance. |

### 8.3 Seguimiento de avisos y estimación de costos

- **Avisos en estado «Pendiente» (`HU-03`, `HU-04`, `HU-05`):** Se mantiene la decisión acordada para el MVP (sin envío automático de correos en esta fase). La cliente pidió que el envío real de avisos se pruebe posteriormente y solicitó **estimar el costo de esa implementación** (servicio externo de correo, horas de desarrollo/integración y pruebas) para evaluar la siguiente etapa.
- **Respuesta del equipo:** No se revierte el alcance del MVP actual; la estimación de costos de implementación y las pruebas de envío real de notificaciones quedan registradas como insumo prioritario para la planificación de la próxima iteración.
