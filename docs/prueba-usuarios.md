# Diseño de prueba de usuarios · Gestión de imprevistos en despachos mineros

## 1. Objetivo, hipótesis y alcance

**Pregunta que responde la prueba:** una persona que cumple el rol de
Coordinador de Despacho, ¿entiende y logra completar sola el flujo
principal (encontrar el despacho afectado, registrar el imprevisto y saber
si los avisos llegaron) usando el prototipo?

**Hipótesis (retoma la del Avance 2):**
Creemos que un Coordinador de Despacho, sin que nadie le explique qué
hacer, podrá registrar un imprevisto y confirmar a quién se avisó usando el
prototipo. Lo sabremos cuando **4 de 5 coordinadores completen el registro
del imprevisto en menos de 3 minutos**, sin pedir ayuda, y lean el estado de
los avisos sin perderse en el camino (umbrales de las tareas 2 y 3, sección 2).

**Fuera de alcance:**
- El prototipo es una simulación que de momento no considera Cuentas y permisos
  asociadas a roles de trabajo.
- No se prueba la resolución ni el cierre del imprevisto (no está en el
  prototipo actual).
- Para el perfil de Coordinador de Despacho (P1), la prueba se hace en un entorno
  controlado, con el prototipo en una pantalla. El conductor que ha quedado
  sin señal en ruta (perfil excluido, P2) **sí se incluye**, en sus
  condiciones reales (ver secciones 3 y 5).

Participantes de referencia para los umbrales de esta sección: **5
personas** que cumplan el perfil de Coordinador de Despacho o un rol
similar de logística.

## 2. Tareas, métricas y umbral

| Tarea | HU | Escenario | Objetivo | Éxito | No revelar | Umbral |
|---|---|---|---|---|---|---|
| 1. Encontrar el despacho afectado | HU-02 | "Te avisan que el camión de Planta Norte, patente JK-LP-82, que retira residuos peligrosos, va a tener un problema." | Ubicar el despacho de Planta Norte (JK-LP-82) entre los que están en curso. | Queda posicionado/a en el despacho correcto sin pedir ayuda. | El campo de búsqueda, la lista de despachos y el botón para seleccionarlo. | Eficacia: 4/5 lo logran sin ayuda · Eficiencia: en menos de 1 minuto |
| 2. Dejar registrado el imprevisto | HU-01 | "La carga de ese despacho todavía no está lista; se estima una espera de 2 horas." | Dejar constancia de que la carga no está lista y cuánto tomará, para que jefe y conductor se enteren. | Confirma el registro y ve que el sistema generó un folio y avisará a jefe y conductor. | El selector de tipo de imprevisto, sus opciones, el campo de descripción y el botón de confirmar. | Eficacia: 4/5 completan sin ayuda · Eficiencia: en menos de 3 minutos, con máximo 1 ayuda |
| 3. Saber si los avisos llegaron | HU-05 | "Ya registraste el imprevisto. Necesitas saber si el jefe y el conductor ya fueron avisados, para decidir si los llamas tú mismo/a." | Saber si la app ya avisó al jefe de operaciones y al conductor. | Dice, para cada destinatario, que el aviso quedó pendiente y que debe avisarle directamente. | La lista de destinatarios, la palabra «Pendiente» y la nota que la acompaña. | Eficacia: 5/5 lo identifican bien · Eficiencia: en menos de 30 segundos, sin ayuda |
| 4. Leer el aviso en el teléfono *(solo P2, conductor/a)* | HU-04 | "Estás detenido/a en la ruta y te llega un aviso sobre el despacho que llevas." | Leer el aviso en su propio teléfono y entender qué pasó con su despacho. | Dice qué despacho es (planta o patente), qué pasó («Carga no lista») y marca «Recibido». | El botón «Recibido» y dónde aparece el tipo de imprevisto. | Eficacia: 2/2 lo logran sin ayuda · Eficiencia: en menos de 1 minuto |

La tarea 4 usa la pantalla «Nuevo aviso» del prototipo en Figma. En la app el
envío de avisos todavía no existe (decisión A2), así que lo que se prueba es si
el/la conductor/a puede leer y entender el aviso en su teléfono y en sus
condiciones reales. HU-04 sigue fuera del MVP de la app (ver el README): esta
tarea no valida la app, sino si vale la pena construir el aviso para este
perfil y cómo, antes de hacerlo.

**Eficacia y eficiencia:** los umbrales de cada tarea (arriba) combinan
ambas métricas — porcentaje que completa sin ayuda, tiempo, número de
ayudas pedidas y desvíos del camino esperado (se cuentan aunque no tengan
umbral propio, ej. si intenta confirmar sin elegir el tipo de imprevisto).

**Satisfacción: cuestionario SUS al cierre de cada sesión.** Al terminar las
tareas, la persona que facilita entrega los 10 ítems del SUS (System Usability
Scale). Cada ítem se responde de 1 («Totalmente en desacuerdo») a 5
(«Totalmente de acuerdo»):

1. Creo que me gustaría usar este sistema con frecuencia.
2. Encontré el sistema innecesariamente complejo.
3. Pensé que el sistema era fácil de usar.
4. Creo que necesitaría el apoyo de una persona técnica para poder usar este sistema.
5. Encontré que las distintas funciones de este sistema estaban bien integradas.
6. Pensé que había demasiada inconsistencia en este sistema.
7. Imagino que la mayoría de las personas aprendería a usar este sistema muy rápidamente.
8. Encontré el sistema muy engorroso de usar.
9. Me sentí muy seguro/a usando el sistema.
10. Necesité aprender muchas cosas antes de poder empezar a usar este sistema.

**Cálculo:** en los ítems impares se resta 1 a la respuesta; en los pares, la
respuesta se resta de 5. Se suman los 10 resultados y la suma se multiplica
por 2,5, lo que da un puntaje de 0 a 100 por participante.

**Umbral:** puntaje SUS promedio **≥ 70** entre los 5 coordinadores (P1). Los
puntajes de los 2 conductores (P2) se informan por separado, porque dos
personas no alcanzan para sacar un promedio.

El SUS es un cuestionario estandarizado y se aplica completo, sin cambiar sus
ítems. La regla de no hacer preguntas de opinión o de futuro se aplica solo a
las preguntas que redacta el equipo.

**Complemento:** se mantiene la pregunta de facilidad por tarea (escala 1-5,
de muy difícil a muy fácil), hecha justo después de completar cada tarea.
Umbral: promedio ≥ 4/5 por tarea.

*(Avance 9: antes se usaba solo la pregunta por tarea en lugar del SUS. Se
corrigió a partir de la retroalimentación del Avance 6).*

## 3. Perfiles y reclutamiento

**Usuarios** son quienes ejecutan tareas en el celular (sección 2).
**Stakeholders** son a quienes se consulta por restricciones y condiciones
de adopción, sin que ejecuten tareas del prototipo.

La persona entrevistada en `docs/historias.md` tiene el cargo de Ingeniera
de Proyectos y, dentro de ese cargo, cumple el rol de **Coordinadora de
despachos**. Ese rol —no el cargo— es quien ejecuta directamente HU-01,
HU-02 y HU-05 en el prototipo (buscar despacho, registrar el imprevisto,
ver el estado de los avisos). Por eso se recluta como **usuario (P1)**: es
quien de verdad usará la app para hacer el trabajo, y no solo alguien que
opina sobre si conviene adoptarla.

| Perfil | Usuario o stakeholder | N.º | Cómo se contacta | Por qué |
|---|---|---|---|---|
| P1 · Coordinador de Despacho (minería) | Usuario | 5 | A través de la coordinadora ya entrevistada  y personas con cargos similares | Ejecuta HU-01, HU-02 y HU-05 directamente en el prototipo; representa a quien usará la app a diario |
| P2 · Conductor/a sin cobertura en ruta o con teléfono básico/antiguo | Usuario | 2 | Conductores de la empresa de transporte, contactados a través del jefe de flota | Es el perfil que docs/etica.md (B1) identifica como excluido. Hacen la **tarea 4** (leer el aviso en su teléfono) en sus condiciones reales, para observar si de verdad pueden leerlo y entenderlo (HU-04) en vez de solo asumirlo |
| S1 · Jefe/a de Operaciones | Stakeholder | 1 | A través de la coordinadora ya entrevistada; conversación de 15 minutos, sin tareas, el 15 de octubre | Según HU-03 recibe el aviso y decide si interviene. Se le pregunta cómo se entera hoy de un imprevisto y qué datos necesita en el aviso para actuar sin llamar |
| S2 · Jefe de logística / supervisor de operaciones | Stakeholder | 1 | A través de la coordinadora ya entrevistada; conversación de 15 minutos, sin tareas, el 15 de octubre | Según Readme.md ("Quién autoriza/decide") aprueba los cambios en el proceso de despacho. Se le pregunta qué condiciones exige hoy para cambiar la forma de avisar un imprevisto |


## 5. Plan de levantamiento

Este plan cubre las sesiones con **usuarios** (P1 y P2, sección 3), que son
quienes ejecutan tareas en el celular y por eso se pueden grabar en pantalla.
Los stakeholders (S1 y S2) se consultan aparte, en una conversación de 15
minutos sin tareas; la persona que facilita toma notas y no se graba pantalla.

**Número de sesiones:** 7 en total: 5 con P1 (Coordinador de Despacho, tareas
1 a 3) y 2 con P2 (Conductor/a, perfil excluido, tarea 4). Es una sesión por
participante.

**Duración:** máximo 20 minutos por sesión, incluyendo el tiempo de
preparar el celular.

**Roles (en cada sesión, una persona por rol, sin repetir funciones):**
- **Facilita:** es la única persona que habla con el/la participante.
  Explica las tareas de la sección 2 sin mencionar lo que está en "No
  revelar", y aplica el cuestionario SUS al final.
- **Registra:** observa en silencio y transcribe en vivo, textual y entre
  comillas, lo que dice el/la participante mientras piensa en voz alta. Llena
  la planilla separando lo que observa de lo que interpreta.
- **Resguarda la evidencia:** al terminar la sesión, recibe la grabación,
  revisa que no se vean notificaciones ni datos personales en pantalla (si
  aparecen, los recorta antes de guardar) y la sube a la carpeta del curso en
  Drive, con acceso restringido. Ninguna copia queda en este repositorio.

**Responsable de cada rol por sesión.** Participa todo el equipo y los roles
rotan. En cada sesión, quien no tiene rol queda como apoyo y no interviene:

| Sesión | Perfil | Facilita | Registra | Resguarda la evidencia |
|---|---|---|---|---|
| 1 | P1 | Macarena Valdivieso | Marcelo Lineros | Diego Catalán |
| 2 | P1 | Marcelo Lineros | Diego Catalán | Alberto Vera |
| 3 | P1 | Diego Catalán | Alberto Vera | Macarena Valdivieso |
| 4 | P1 | Alberto Vera | Macarena Valdivieso | Marcelo Lineros |
| 5 | P1 | Macarena Valdivieso | Diego Catalán | Alberto Vera |
| 6 | P2 | Marcelo Lineros | Alberto Vera | Macarena Valdivieso |
| 7 | P2 | Diego Catalán | Macarena Valdivieso | Marcelo Lineros |

**Qué es la evidencia:**
- Grabación de la pantalla del celular **con audio**, o video del celular y
  las manos de la persona usándolo **con audio**. Es en la voz donde se
  escucha lo que piensa la persona mientras resuelve la tarea. Si es video, el
  encuadre muestra solo el celular y las manos (nunca el rostro). Antes de
  grabar se pide el consentimiento para grabar pantalla y voz; si la persona
  no acepta el audio, se graba solo la pantalla y se anota en la planilla.
- Transcripción escrita de lo que la persona dice mientras piensa en voz
  alta, tomada en vivo por quien registra. Después se coteja con el audio.

*(Avance 9: antes los roles figuraban como Integrante 1, 2 y 3 y la grabación
era sin audio. Se corrigió a partir de la retroalimentación del Avance 6).*
- Antes de grabar, si se usa el celular de la persona participante, se le
  pide activar "No molestar" para que no aparezcan notificaciones ni datos
  personales en pantalla; si igual aparece algo, se recorta antes de
  guardar. De preferencia se usa un celular de prueba del equipo, con el
  prototipo ya cargado y sin cuentas personales, para evitar este problema
  desde el inicio.
- La grabación y la transcripción se guardan en la carpeta del curso en
  Drive, con acceso restringido, fuera de este repositorio.

**Si el/la participante no tiene un celular compatible:**
- Para P1: se usa el celular de prueba del equipo (ya preparado, sin
  cuentas personales).
- Para P2 (perfil excluido): la sesión se hace en las mismas condiciones
  en que esa persona trabaja (sin señal, o con su propio tipo de teléfono),
  así que no se reemplaza por el celular de prueba salvo que el prototipo
  literalmente no cargue; en ese caso se aproxima la condición con el
  celular de prueba (ej. en modo avión) y se anota en la planilla que fue
  una aproximación, no la condición real de la persona.

**Planilla (vacía):**

| Participante | Tarea | Minuto | Observado | Interpretado | Severidad |
|---|---|---|---|---|---|
| | | | | | |

*Observado:* cita textual entre comillas de lo que la persona dijo o hizo.
*Interpretado:* lectura de quien registra sobre qué significa eso.
*Severidad:* Bloquea / Entorpece / Estético (ver regla de decisión).

Para el perfil excluido (P2), la columna "Observado" también anota la
condición real de la sesión (ej. "sin señal" o el tipo de teléfono usado).

**Regla de decisión:**
- **Bloquea** (no completa la tarea sin ayuda): se corrige antes de
  construir.
- **Entorpece** (completa con dudas o errores): se prioriza según cuántas
  personas lo vivieron.
- **Estético** (completa y solo le incomoda): se registra y espera.
