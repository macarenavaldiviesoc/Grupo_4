# Equipo 4 · Registro de imprevistos en despachos (MVP)

Aplicación web para que el **Coordinador de Despacho** registre imprevistos de camiones (camión no disponible, retraso en carga/descarga, ruta bloqueada), deje un **historial trazable con folio** y sepa **a quién avisar**. Industria objetivo: logística y transporte minero en Chile.

> **Estado: MVP del flujo principal, validado y documentado (Avance 10).** No es un producto terminado: esta versión **no envía correos** (HU-03 y HU-04 están fuera de alcance) y los avisos quedan registrados como «Pendiente».

**Aplicación publicada:** <https://grupo-4-sigma.vercel.app/> (requiere inicio de sesión; las cuentas de prueba se entregan por correo y no están en este repositorio).

**Quién lo mantiene y dónde pedir ayuda:** Equipo 4 (correos en la sección 10) o un *issue* en este repositorio.

---

## Cómo leer este repositorio: tres documentos, tres lectores

| Documento | Para quién | Pregunta que responde |
|---|---|---|
| Este README | Quien llega al repositorio | ¿Qué es esto, me sirve y en qué estado está? |
| [Roadmap de Continuidad en Notion](https://app.notion.com/p/Avance-10-Roadmap-de-continuidad-43c498f17d4780b7b142c73e87943777?source=copy_link) | Quien pretende utilizar este desarrollo | ¿Cómo mantengo funcionando y de que funciones debo agregar? |
| [Guía de uso](docs/Avance10_guia-de-uso.md) | Quien va a usarlo en su trabajo | ¿Cómo hago mi tarea, paso a paso? |
| [Guía técnica](docs/Avance10_guia-tecnica.md) | Quien lo mantiene o lo instala | ¿Cómo lo levanto desde cero y por qué está así? |

Complementos:

- [Integración organizacional y continuidad](docs/Avance10_integracion-organizacional.md): mapa de actores, matriz RACI, costos y vencimientos, paquete de traspaso y condiciones para pasar a piloto (trabajado en la clase 8.1).
- [Historias de usuario](docs/historias.md) · [Arquitectura y camino delgado](docs/arquitectura.md) · [Permisos](docs/permisos.md) · [Robustecimiento](docs/robustecimiento.md) · [Pruebas](docs/pruebas.md) · [Bitácora de uso de IA](docs/bitacora-ia/bitacora.md).

**Enlaces principales**

| Qué | Enlace |
|---|---|
| Aplicación publicada (requiere inicio de sesión desde el Avance 8) | <https://grupo-4-sigma.vercel.app/> |
| Video de las pruebas de rotura (Avance 8) | [Carpeta en Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing) |
| Video de demostración de la PoC (Avance 7) | [Carpeta en Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing) |
| Guía de uso (Avance 10) | [docs/Avance10_guia-de-uso.md](docs/Avance10_guia-de-uso.md) |
| Guía técnica (Avance 10) | [docs/Avance10_guia-tecnica.md](docs/Avance10_guia-tecnica.md) |
| Integración organizacional y continuidad (Avance 10, clase 8.1) | [docs/Avance10_integracion-organizacional.md](docs/Avance10_integracion-organizacional.md) |
| Robustecimiento: reglas de validación y pruebas | [docs/robustecimiento.md](docs/robustecimiento.md) |
| Permisos: matriz, políticas RLS y pruebas de rotura | [docs/permisos.md](docs/permisos.md) |
| Prototipo en Figma | [Entrega 4](https://www.figma.com/design/LsDxkm3a9WNEiHiWuEvOw0/Entrega-4--copia-?node-id=95-2) |
| Arquitectura y camino delgado | [docs/arquitectura.md](docs/arquitectura.md) |
| Bitácora de uso de IA | [docs/bitacora-ia/bitacora.md](docs/bitacora-ia/bitacora.md) |
| Tablero Notion | [Notion](https://app.notion.com/p/Equipo-4-Proyecto-de-Log-stica-y-Transporte-3d8498f17d4780fb820cc64ae09ef488?source=copy_link) |

---

## MVP DEL FLUJO PRINCIPAL (AVANCE 9)

**Quién lo usa:** el **Coordinador de Despacho**. Al iniciar sesión entra a su flujo (`/coordinador`).
**Historias de usuario que forman el flujo principal** (detalle en [docs/historias.md](docs/historias.md)):

| HU | Historia | Cómo se cumple en esta versión |
|---|---|---|
| HU-01 | Registrar un imprevisto de un despacho en curso | Elegir el despacho, el tipo y la descripción, y confirmar. Se genera el folio |
| HU-02 | Buscar el despacho afectado | Buscar por planta o patente. Incluye consultar el **estado del despacho** (planta, patente, estado actual e historial) |
| HU-05 | Ver el estado de los avisos | En la pantalla de confirmación, junto al folio, cada destinatario aparece con estado **«Pendiente»** y la nota «El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.» |
| HU-06 | Corregir o anular un imprevisto mal registrado | Cambiar el tipo de un imprevisto abierto o en proceso, o anular con motivo uno propio que sigue abierto. La funcionalidad existe desde el Avance 8; la historia se agregó en el Avance 9 |

**Fuera del alcance de esta versión** (límites conocidos, declarados deliberadamente):

- **HU-03 y HU-04** (el jefe de operaciones y el conductor reciben el aviso **por correo**): la aplicación no envía correos. Los avisos quedan registrados como «Pendiente».
- **Área del Conductor/a** (`/conductor`) y **área del Supervisor/a de logística** (`/supervisor`): existen en el código, pero no forman parte del MVP ni se validan en esta ronda.
- **Cierre de imprevistos por el Jefe/a de Operaciones** (pantallas `/imprevistos`): disponible para ese rol, pero fuera del flujo principal del MVP.
- **Ver los avisos después de la confirmación:** el estado de los avisos se muestra solo al registrar; el detalle del imprevisto no los muestra.

---

## 1. QUÉ ES LA SOLUCIÓN

Es una aplicación para gestionar imprevistos en despachos de camiones. Permite que el Coordinador de Despacho registre rápidamente un imprevisto (camión no disponible, retraso en carga/descarga o ruta bloqueada) y que ese cambio quede **trazable con un folio consultable**, identificando a las personas que deben ser avisadas, sin que nadie tenga que «correr la voz» por llamadas o radio.

**Problema que aborda:**
¿Cómo lograr que las empresas gestionen y ajusten masivamente su programación de despachos en tiempo real, manteniendo la trazabilidad y comunicando automáticamente los cambios a todas las áreas involucradas, frente a imprevistos como disponibilidad de camiones, riesgos de ruta y cuellos de botella en carga/descarga?

La solución se compone de tres capas:

- **Registro:** historial trazable del imprevisto y su resolución.
- **Interacción:** tablero donde el Coordinador de Despacho ingresa el cambio.
- **Automatización (capa dominante, prevista):** envío automático de la notificación a las áreas afectadas. En esta versión la capa existe solo como registro del aviso con estado «Pendiente».

Funcionalidades previstas (según caso de uso y maqueta preliminar):

- Inicio de sesión y validación de usuario, con acceso según responsabilidades.
- Búsqueda o ingreso del despacho por cliente, patente o N° de despacho.
- Registro del imprevisto: tipo, descripción y cambio provocado (retraso, cambio de camión, cambio de ruta).
- Validación de datos y generación automática de un folio (número de caso).
- Identificación automática de los afectados (jefe de operaciones, conductor, cliente) y envío de la notificación.
- Control de notificación y confirmación de lectura por destinatario.
- Historial consultable: qué cambió, cuándo y por qué.
- Base de datos de camiones (internos o externos) para uso frente a emergencias.

**Fuera de alcance:**

- Geolocalización GPS en tiempo real de los camiones.
- Gestión directa o disponibilidad mecánica de los camiones.
- Facturación y contratos con transportistas.
- Optimización automática de rutas (algoritmos de ruteo).

---

## 2. PARA QUIÉN ES

Industria objetivo: minería en Chile — retiro de residuos peligrosos y movimiento de materias primas entre faenas mineras y las empresas de transporte que les prestan servicio (ej. Enaex S.A.).

**Usuarios directos:**

- Coordinador de Despacho: hoy coordina la salida y llegada de camiones por radio y planillas; es quien registra los imprevistos.
- Conductores de flota: registran o consultan el estado de sus rutas y entregas.

**Beneficiarios (sin usar el sistema directamente):**

- Jefe/a de Operaciones: recibe reportes de despacho más confiables y oportunos.
- Plantas mineras (origen del retiro): obtienen trazabilidad del proceso sin necesidad de interactuar con el sistema.

**Quién autoriza/decide:**

- Jefe de logística o supervisor de operaciones.

---

## 3. CÓMO SE INSTALA

Para usar la aplicación no hay que instalar nada: está publicada en <https://grupo-4-sigma.vercel.app/> y se abre desde cualquier navegador. Desde el Avance 8 **pide iniciar sesión**. Las cuentas de prueba (ficticias, con roles distintos) se entregan por correo y no están en el repositorio.

Para correrla en un computador propio (solo desarrollo):

1. Instalar Node.js 18.18 o superior.
2. Clonar el repositorio y entrar a la carpeta del código: `cd src`
3. Instalar las dependencias: `npm install`
4. Copiar [.env.example](.env.example) a `src/.env.local` y completar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (la clave pública de Supabase). Los valores se piden al equipo y **nunca** se suben a GitHub. La clave secreta (`service_role`) ya no se usa.
5. **Base de datos.** El esquema completo está en [src/supabase/esquema.sql](src/supabase/esquema.sql): las 10 tablas, sus restricciones, las llaves foráneas y las funciones que usan las políticas RLS.
   - **Con la base del equipo** (ya creada): no hay que ejecutar nada; basta con las variables del paso 4.
   - **En una instancia propia de Supabase, desde cero:**
     1. Crear un proyecto en Supabase y copiar su URL y su clave `anon` en `src/.env.local` (paso 4).
     2. En **SQL Editor**, ejecutar completo [src/supabase/esquema.sql](src/supabase/esquema.sql).
     3. Ejecutar [src/supabase/datos-prueba.sql](src/supabase/datos-prueba.sql) (datos ficticios: 5 cargos, 3 usuarios y 3 despachos en curso).
     4. En [docs/sql/avance8-supabase.sql](docs/sql/avance8-supabase.sql), ejecutar **solo los pasos 5 y 6**, de a uno: RLS y políticas, y el despacho de las pruebas de rotura. Los pasos 1 a 4 ya están incluidos en los dos archivos anteriores. Si se ejecutan de nuevo, el paso 2 falla porque las restricciones ya existen.
     5. En **Authentication → Users → Add user** (con «Auto Confirm User»), crear las cuentas de prueba. Después, ejecutar el paso 7 de avance8-supabase.sql para vincular sus correos a los usuarios ficticios 101 (Coordinador) y 103 (Jefe), y el paso 8 para verificar.
     6. Para el plan de pruebas (fila 2 de C5), ejecutar [docs/sql/avance9-despacho-sin-conductor.sql](docs/sql/avance9-despacho-sin-conductor.sql), que crea el despacho ficticio 1005 sin conductor asignado.

El detalle de cada paso, con las decisiones técnicas y sus motivos, está en la [guía técnica](docs/Avance10_guia-tecnica.md).

---

## 4. CÓMO SE EJECUTA

**Versión publicada:** abrir <https://grupo-4-sigma.vercel.app/> e iniciar sesión. Según el rol, se puede:

- **Coordinador de Despacho:** registrar un imprevisto (elegir un despacho propio, el tipo y la descripción), ver el listado de imprevistos con su estado, cambiar el tipo y anular los propios mientras estén abiertos, indicando el motivo.
- **Jefe/a de Operaciones:** ver el listado, cambiar el tipo y cerrar los imprevistos de los despachos que supervisa, con la descripción de la resolución.

La matriz completa de permisos está en [docs/permisos.md](docs/permisos.md). El paso a paso, con una captura por cada paso decisivo, está en la [guía de uso](docs/Avance10_guia-de-uso.md).

**Videos:** en [esta carpeta de Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing) están el recorrido de la PoC (Avance 7) y las pruebas de rotura con las dos cuentas de prueba (Avance 8).

**Versión local:** desde `src/`, ejecutar `npm run dev` y abrir <http://localhost:3000>.

---

## 5. EN QUÉ ESTADO ESTÁ

**Etapa actual:** Avance 10 — documentación del proyecto (README, guía de uso y guía técnica) e integración organizacional (mapa de actores, RACI, costos, traspaso y condiciones para pasar a piloto). El alcance del MVP está en la sección «MVP del flujo principal», al inicio de este documento.

**Completado:**

- **Avance 1:** definición del problema y del usuario.
- **Avance 2:** propuesta de solución, caso de uso principal, maqueta digital preliminar y roadmap inicial.
- **Avance 3:** repositorio del equipo con su estructura de carpetas (`src/`, `docs/`), `.gitignore`, `.env.example` con los nombres de las variables de Supabase (sin valores), bitácora de uso de IA ([docs/bitacora-ia/bitacora.md](docs/bitacora-ia/bitacora.md)) y modelo de datos ([docs/datos/estructura_datos.md](docs/datos/estructura_datos.md)).
- **Avance 4:** historias de usuario y criterios de aceptación, estructura de datos adaptada al caso minero y wireframes de las 5 pantallas.
- **Avance 5:** prototipo navegable y análisis ético del prototipo.
- **Avance 6:** diseño de la prueba de usuarios y guion de la sesión de validación.
- **Avance 7:** diagrama de arquitectura y camino delgado ([docs/arquitectura.md](docs/arquitectura.md)), y PoC del flujo principal publicada en <https://grupo-4-sigma.vercel.app/>: registrar un imprevisto, validarlo en el backend, guardarlo en Supabase y mostrar su folio ([video de demostración](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing)).
- **Correcciones según la retroalimentación** (ver sección 9).
- **Avance 8 (robustecimiento y seguridad):**
  - **Parte A, robustecimiento ([docs/robustecimiento.md](docs/robustecimiento.md)):** listado de imprevistos con su estado, cambio de tipo, cierre con resolución y anulación con motivo (borrado lógico). Validación en tres capas (formulario, servidor y base de datos), estados de carga, vacío, error y éxito, y pruebas de robustez.
  - **Parte B, seguridad ([docs/permisos.md](docs/permisos.md)):** inicio de sesión con Supabase Auth, verificación de rol y pertenencia en el servidor, políticas RLS y pruebas de rotura con dos cuentas de roles distintos.
  - SQL ejecutado en Supabase (restricciones, roles y RLS activado en las 8 tablas), dos cuentas de prueba creadas y vinculadas, variables configuradas en Vercel y video de las pruebas de rotura ([Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing)).
- **Avance 9 (validación):** alcance del MVP definido (HU-01, HU-02, HU-05 y HU-06); plan de pruebas con 21 filas ([docs/pruebas.md](docs/pruebas.md)); esquema de la base de datos ([src/supabase/esquema.sql](src/supabase/esquema.sql)); sesiones con participantes, reunión con quien decide y análisis ([docs/validacion.md](docs/validacion.md)).
- **Avance 10 (documentación):** este README actualizado con el estado real y lo que el sistema no hace, [guía de uso](docs/Avance10_guia-de-uso.md), [guía técnica](docs/Avance10_guia-tecnica.md) e [integración organizacional y continuidad](docs/Avance10_integracion-organizacional.md), con los enlaces probados desde fuera del equipo.

**En curso:**

- Registrar en [docs/robustecimiento.md](docs/robustecimiento.md) y [docs/permisos.md](docs/permisos.md) el resultado observado de cada prueba y el minuto del video en que aparece.

**Por hacer:**

- Flujo de tareas/acciones de la aplicación.
- Diseño de lógica de reprogramación en tiempo real.
- Envío de correos (HU-03 y HU-04): integración con un proveedor de correo transaccional (Resend o SMTP) sobre los avisos hoy registrados como «Pendiente».

**Bloqueado:**

- Búsqueda de información necesaria.
- Obtención de la programación actual de camiones de una empresa o base de datos para analizar casos reales.
- Integración con API para base de datos y automatización.

**Roadmap:**

- **Ahora:**
  - El Coordinador de Despacho identifica el despacho y el camión afectado.
  - El Coordinador de Despacho registra el imprevisto y sus consecuencias.
  - Coordinador de Despacho, jefe y cliente obtienen el número de caso para consultas posteriores.
- **Próximo:**
  - El cliente puede confirmar recepción.
  - Los involucrados (jefe, cliente, transportista) reciben automáticamente los cambios de estado.
  - El Coordinador de Despacho revisa estado e historial por número de caso.
- **Después:**
  - El Coordinador de Despacho comunica la resolución del imprevisto.
  - El Coordinador de Despacho puede cerrar un imprevisto resuelto, conservando los antecedentes.
  - Los involucrados reciben una actualización automática al cerrarse el caso.

**Espacio de trabajo del equipo (Notion):**
<https://app.notion.com/p/Equipo-4-Proyecto-de-Log-stica-y-Transporte-3d8498f17d4780fb820cc64ae09ef488>

---

## 6. HISTORIAS DE USUARIO Y WIREFRAMES (AVANCE 4)

A partir de una conversación con una Ingeniera de Proyectos que coordina despachos mineros, se definieron 5 historias de usuario y sus criterios de aceptación, la estructura de datos asociada y los wireframes de las 5 pantallas del flujo. Las tres piezas describen el mismo caso (folio 5003: camión en espera en el acceso al polvorín de una faena minera):

- [docs/historias.md](docs/historias.md) — historias de usuario y criterios de aceptación.
- [docs/datos/estructura_datos.md](docs/datos/estructura_datos.md) — diagrama de base de datos y ejemplos de registros.
- [docs/wireframes/](docs/wireframes/) — bocetos de las 5 pantallas (Login, Buscar despacho, Registrar imprevisto, Notificación y estado de envío, Historial).

---

## 7. PROTOTIPO Y ÉTICA (AVANCE 5)

- [docs/prototipo.md](docs/prototipo.md) — enlace al prototipo navegable y su mapa de navegación.
- [docs/etica.md](docs/etica.md) — análisis ético del prototipo.
- Enlace a prototipo en figma:
  <https://www.figma.com/design/LsDxkm3a9WNEiHiWuEvOw0/Entrega-4--copia-?node-id=95-2>

---

## 8. DISEÑO DE PRUEBA DE USUARIOS (AVANCE 6)

- [docs/prueba-usuarios.md](docs/prueba-usuarios.md) — hipótesis, tareas, perfiles y plan de levantamiento.
- [docs/pauta-validacion.md](docs/pauta-validacion.md) — guion de la sesión de validación.

---

## 9. RETROALIMENTACIÓN Y CORRECCIONES

| Observación recibida | Qué se corrigió | Archivo |
|---|---|---|
| El envío fallido (extensión 2 del caso de uso) no tenía dónde guardarse | `estado_envio` con valor «pendiente», más los campos `intentos` y `motivo_fallo` | [docs/datos/estructura_datos.md](docs/datos/estructura_datos.md) |
| Al cambiar de camión se perdía el original | `id_vehiculo_original` e `id_vehiculo_nuevo` en IMPREVISTOS | [docs/datos/estructura_datos.md](docs/datos/estructura_datos.md) |
| No se sabía qué jefe de operaciones notificar | `id_jefe_operaciones` en DESPACHOS | [docs/datos/estructura_datos.md](docs/datos/estructura_datos.md) |
| Detalles menores del modelo (relación conductor-vehículo, claves foráneas con texto, destino que repetía el cliente) | Texto de la relación corregido, solo números en las claves foráneas, `destino` como punto de entrega | [docs/datos/estructura_datos.md](docs/datos/estructura_datos.md) |
| La verificación del `.gitignore` no tenía fuente | Comparación con la plantilla oficial de GitHub y prueba con `git check-ignore`; se agregaron `.next/` y `.vercel/` | [docs/bitacora-ia/bitacora.md](docs/bitacora-ia/bitacora.md) (Uso 3), [.gitignore](.gitignore) |
| El Uso 6 describía la corrección en forma general y solo verificaba que el diagrama se viera bien | Detalle de lo corregido y contraste del modelo con cada paso del caso de uso | [docs/bitacora-ia/bitacora.md](docs/bitacora-ia/bitacora.md) (Uso 6) |
| El README seguía en el Avance 2 y no mencionaba el Avance 3 | Estado actualizado por avance; se eliminó la copia antigua del manual en `src/Readme.md` | Este archivo |
| Avance 5: faltaban estados vacío y de carga; el mapa decía «Cancelar» en P2, pero la pantalla tiene «Volver» | Se agregaron al mapa P1 vacío y P2 carga; el mapa se corrigió a «Volver». Ambos cuadros ya están creados en Figma | [docs/prototipo.md](docs/prototipo.md), [docs/capturas/](docs/capturas/) |
| Avance 5: la ficha de datos no daba plazos de conservación | Plazo de 12 meses desde el cierre del caso, con su justificación | [docs/etica.md](docs/etica.md) (B2) |
| Avance 5: la accesibilidad decía «cumple» sin medir | Contraste medido en Figma para el texto, los botones, los mensajes de alerta y el estado «Fallido» (entre 7,5:1 y 16,1:1, todo cumple AA y AAA). Botones de 44 px de alto (mínimo 24 px) | [docs/etica.md](docs/etica.md) (B3) |
| Avance 5: P4b (envío fallido) no existe en el prototipo y falta la captura del «después» | P4b creada en Figma con «Fallido» y «Reintentar»; su captura quedó como «después» | [docs/etica.md](docs/etica.md) (Integración), [docs/prototipo.md](docs/prototipo.md) |
| Avance 5: los botones del prototipo no avanzaban al hacer clic | Botones conectados: el recorrido avanza al hacer clic. Falta probar el enlace en una ventana de incógnito | [docs/prototipo.md](docs/prototipo.md), prototipo en Figma |
| Recomendación: incluir en la prueba a un conductor que haya quedado sin señal en ruta | Ya estaba en el perfil P2; se eliminó la línea de «Fuera de alcance» que lo contradecía | [docs/prueba-usuarios.md](docs/prueba-usuarios.md) |
| Avance 6: el SUS se reemplazó por una pregunta por tarea | SUS completo al cierre de cada sesión, con umbral ≥ 70; la pregunta por tarea queda como complemento | [docs/prueba-usuarios.md](docs/prueba-usuarios.md) |
| Avance 6: stakeholders con 0 personas; el conductor sin cobertura no tenía contacto ni tarea | S1 y S2, una persona cada uno, vía la coordinadora; 2 conductores contactados por el jefe de flota, con la tarea 4 (leer el aviso en su teléfono) | [docs/prueba-usuarios.md](docs/prueba-usuarios.md) |
| Avance 6: la hipótesis no tenía métrica | «Lo sabremos cuando» exige que 4 de 5 coordinadores completen el registro en menos de 3 minutos | [docs/prueba-usuarios.md](docs/prueba-usuarios.md) |
| Avance 6: roles genéricos (Integrante 1, 2 y 3) y grabación sin audio | Responsable con nombre para cada rol en cada sesión; grabación de pantalla y voz, con consentimiento | [docs/prueba-usuarios.md](docs/prueba-usuarios.md) |
| Avance 7: faltaba el esquema SQL de las tablas | Esquema exportado de Supabase, más datos de prueba ficticios y los pasos para levantar el proyecto desde cero | [src/supabase/esquema.sql](src/supabase/esquema.sql), sección 3 de este archivo |
| Avance 7: el camino delgado no decía qué supuesto de la operación se prueba | Se reescribió con la situación del camión en planta y el folio correcto en el aviso al jefe de operaciones | [docs/arquitectura.md](docs/arquitectura.md) |
| Avance 7: al Uso 12 le faltaba la verificación pedida al agente; el Uso 16 tenía la respuesta de otra arquitectura | Se agregó la verificación al Uso 12; se corrigió el contexto del Uso 16 y se dejó constancia de dónde está la validación real | [docs/bitacora-ia/bitacora.md](docs/bitacora-ia/bitacora.md) |

---

## 10. QUIÉNES LA DESARROLLAN

**Equipo 4** — Departamento de Ingeniería Industrial, Universidad de Santiago de Chile.

| Integrante | Correo |
|---|---|
| Diego Catalán | diego.catalan.e@usach.cl |
| Marcelo Lineros | marcelo.lineros@usach.cl |
| Macarena Valdivieso | macarena.valdivieso@usach.cl |
| Alberto Vera | alberto.vera@usach.cl |
