# Integración organizacional y continuidad

**Para quién es:** para quien decide si este sistema sigue existiendo una vez que el equipo que lo construyó se retira: jefatura, informática, o un próximo equipo. Es la integración organizacional trabajada en la clase 8.1 del curso («Ingeniería Digital en Acción»), sobre la base de las guías del Laboratorio de Gobierno, la matriz RACI (HubSpot) y la documentación de Supabase y Vercel.

**La pregunta que responde:** ¿quién responde, dónde vive, cuánto cuesta y cuándo puede pasar a piloto?

La ruta de este documento son los **cinco entregables** de un plan de continuidad:

1. Mapa de actores.
2. Matriz RACI de las tareas que hay que sostener.
3. Sostenibilidad: costos y vencimientos.
4. Paquete de traspaso.
5. Condiciones de entrada al piloto y diseño del piloto.

Al final: el **roadmap de continuidad**, escrito por condiciones y no por fechas.

---

## 1. Mapa de actores

Ejes: **poder** (capacidad de decidir) e **interés** (cuánto le afecta el resultado). Anticipa qué necesita cada uno para decir que sí.

| Actor | Quién es en este caso | Zona del mapa | Qué necesita para decir que sí |
|---|---|---|---|
| **Quien patrocina y decide** | Jefe de logística o supervisor de operaciones (según README: quien autoriza/decide) | **Gestionar de cerca** (poder alto, interés alto) | Entender qué problema resuelve y qué cuesta; ver un recorrido funcionando y un pedido con fechas |
| **Quien aloja y da accesos** | Informática de la organización (o quien cumpla ese rol) | **Mantener satisfecho** (poder alto, interés bajo-medio) | Que no le sume riesgo ni trabajo imprevisto: cuentas traspasadas, secretos rotados, un plan de respaldo definido |
| **Quien opera día a día** | Coordinador de Despacho (usuario principal del MVP) | **Acompañar de cerca** (poder bajo-medio, interés alto) | Que el sistema le ahorre trabajo y pueda usarlo sin pedir ayuda (guía de uso paso a paso) |
| **Quien se ve afectado** | Jefe/a de Operaciones, conductores de flota, plantas mineras / cliente | **Informar** (interés variable) | Saber qué cambia en su trabajo; los conductores aún no usan el sistema en esta versión |

**Qué deja escrito el mapa:** nadie dice que sí por la misma razón — recursos, menos trabajo, ausencia de riesgo. El piloto se negocia con cada zona por separado, no con un anuncio general.

---

## 2. Matriz RACI: las tres tareas que sí o sí hay que sostener

R ejecuta · A aprueba (una sola persona) · C se consulta antes (ida y vuelta) · I se informa después.

| Tarea que hay que sostener | Responsable (R) | Aprobador (A) | Consultado (C) | Informado (I) |
|---|---|---|---|---|
| **1. Operar el registro de imprevistos** (registrar, corregir, anular, cerrar, avisar por el medio habitual) | Coordinador de Despacho de la operación | Jefe de logística o supervisor de operaciones | Jefe/a de Operaciones | Equipo 4 (hoy, como soporte de arranque) |
| **2. Mantener el sistema vivo** (cuentas Supabase/Vercel/Resend, costos, respaldos, actualizaciones) | Informática o quien se designe — **pendiente de nombrar** | Jefe de logística o supervisor de operaciones (dueño del presupuesto) | Equipo 4 (traspaso documentado) | Coordinador de Despacho |
| **3. Cuidar el traspaso y la continuidad** (titularidad, credenciales, documentación viva) | Equipo 4, hasta la fecha de traspaso | Coordinación del curso / jefatura que recibe | Informática | Todos los anteriores |

> Estado actual: **el equipo original es hoy R de las tres tareas**. Esa es exactamente la condición que este documento busca romper: nada crítico puede depender de una sola cabeza. Cada «pendiente de nombrar» de esta tabla es una decisión de gestión, no técnica.

---

## 3. Sostenibilidad: costos y vencimientos

### Los tres servicios y sus planes (revisados una vez, anotado el costo mensual y quién paga — por definir)

| Servicio | Plan actual (USD 0/mes) | Límites y vencimientos | Plan pago |
|---|---|---|---|
| **Vercel** (despliegue) | Hobby, USD 0 | **Restringido a uso personal, no comercial**: operarlo en una empresa exige plan pago. Sin aviso previo de corte | Pro: USD 20/mes |
| **Supabase** (base de datos y autenticación) | Free, USD 0 (500 MB, 50.000 usuarios activos/mes) | **Se pausa tras ~7 días de baja actividad, sin aviso previo**; **sin respaldos diarios**: los datos se exportan a mano; la recuperación a un punto en el tiempo es de pago | Pro: USD 25/mes (base de 8 GB, respaldos diarios, sin pausas) |
| **Correo** (previsto: Resend o SMTP) | Sin costo hoy (no integrado) | Los avisos quedan «Pendiente»; al integrarlo: plan gratuito de Resend = 3.000 correos/mes y 100/día | Resend Pro: USD 20/mes (50.000); alternativa a escala: AWS SES ≈ USD 0,10 por 1.000 |

### Tres escenarios de costo mensual

| Escenario | Costo | Qué incluye |
|---|---|---|
| **MVP como está hoy** | **USD 0** | Planes gratuitos; exige iniciar sesión al menos 1 vez por semana (evitar pausa) y respaldar a mano |
| **Operación real (piloto)** | **USD 45–65/mes** | Vercel Pro (uso comercial) USD 20 + Supabase Pro USD 25 (respaldos diarios, sin pausas) + correo USD 0–20 según volumen |
| **Crecimiento** | **USD 65–100/mes** | Lo anterior + volumen de datos/correos; el correo migra a SES si supera los 50.000/mes |

**Costo unitario del aviso por correo:** menos de USD 0,01 (≈ USD 0,0004 por correo en Resend Pro). **El costo de no decidir:** Supabase Free se pausa tras una semana sin uso y no hay respaldos diarios; el sistema, aunque funciona, se deteriora solo.

### Vencimientos y riesgos silenciosos (ninguno avisa con anticipación)

| Riesgo | Detalle | Mitigación escrita |
|---|---|---|
| Pausa de la base de datos | Proyecto gratuito de Supabase tras ~7 días de baja actividad | Ingreso semanal; al reactivar, verificar el recorrido principal |
| Respaldo inexistente | Plan gratuito: sin respaldos diarios ni recuperación a punto en el tiempo | Exportación manual definida: cada cuánto, dónde queda la copia y quién revisa que exista — **pendiente asignar** |
| Claves huérfanas | Cuentas de Vercel, Supabase, GitHub, Google Drive, Notion y Figma atadas a correos personales de 4 integrantes | Paquete de traspaso (sección 4) |
| Uso no comercial | Vercel Hobby no permite operación en una empresa | Mover a Pro antes del piloto, con presupuesto asignado |

---

## 4. Paquete de traspaso (cuatro piezas, pieza por pieza)

Transferir no es una conversación de despedida: son cuatro piezas que se arman. Estado al cierre del Avance 10:

| Pieza | Qué debe quedar | Estado |
|---|---|---|
| **1. Titularidad de las cuentas** | Cuentas de Vercel, Supabase, Google Drive (videos), Notion (espacio de trabajo) y Figma a nombre de la organización o del correo que continúa, **no del correo personal de quien egresa** | **Pendiente** — hoy todas en correos personales del equipo |
| **2. Repositorio traspasado** | Repositorio revisado pieza por pieza: al transferir, los enlaces antiguos se redirigen solos, pero los permisos de colaboradores cambian según el destino y las páginas publicadas **no** se redirigen. Archivar solo congela (solo lectura, sin tareas): sirve para conservar, no para entregar | **Documento listo** (README, guía de uso, guía técnica); traspaso no iniciado |
| **3. Credenciales rotadas** | Quien se va debe dejar de tener acceso el mismo día: remover colaboradores de GitHub/Vercel/Supabase y rotar claves que hayan quedado expuestas (borrarlas del historial no las invalida) | **Pendiente** — planificado para la fecha de traspaso |
| **4. Registro de por qué está así** | Decisiones con su motivo (guía técnica, sección 5), límites conocidos (README), bitácora de uso de IA (docs/bitacora-ia) y este documento | **Cumplido** |

---

## 5. Condiciones para pasar a piloto

**Las cinco condiciones de entrada:** si alguna falta, el paso siguiente **no es pilotear**.

| # | Condición | Estado al cierre del Avance 10 | Comentario |
|---|---|---|---|
| 1 | **Responsable** (nombre y horas asignadas) | **Pendiente** | Candidato: el Coordinador de Despacho de la faena piloto, con horas asignadas por la jefatura |
| 2 | **Continuidad** (el flujo funciona sin el equipo creador) | **Casi cumplida** | Documentación completa (README, guía de uso, guía técnica) y grabación del recorrido; falta que una persona ajena levante el sistema siguiendo la guía (prueba del computador ajeno) |
| 3 | **Entorno real** (datos autorizados y alojamiento institucional) | **Pendiente** | Hoy: datos ficticios y cuentas personales; se requieren datos autorizados y un alojamiento asumido por la organización |
| 4 | **Costo** (monto mensual conocido y financiado) | **Conocido, no financiado** | USD 0 hoy; USD 45–65/mes en operación real (sección 3). Falta quién paga |
| 5 | **Retorno** (plan de vuelta atrás si falla) | **Fácil de cumplir** | Volver atrás es dejar de usar el sistema: el método actual (radio y planilla) sigue existiendo; los datos se exportan antes de cerrar (plazo de conservación de 12 meses definido en docs/etica.md) |

> **Conclusión honesta: todavía no.** Faltan la 1, la 3 y la financión de la 4. El paso siguiente **no es pilotear**, sino conseguir la condición que falta: un responsable con horas, datos autorizados y un presupuesto mensual decidido. Un piloto no es un MVP mejor: es el mismo sistema usado en serio, pero de manera acotada.

### Diseño del piloto (cinco definiciones, escritas antes de partir)

| Definición | Para este proyecto |
|---|---|
| **Objetivo** | Comprobar en uso real que el Coordinador de Despacho registra los imprevistos con el sistema — más rápido y con folio trazable — y que el caso queda comunicado a quien corresponde |
| **Indicadores** | % de imprevistos registrados en menos de 3 minutos; % de casos con aviso confirmado al destinatario; tiempo promedio de registro; nº de registros corregidos o anulados; SUS al cierre (umbral ≥ 70) |
| **Punto de comparación** | El método actual: radio, llamadas y planilla, sin folio ni historial consultable |
| **Resultado esperado** (escrito antes de empezar, para que después ninguna cifra parezca buena) | 4 de 5 coordinadores completan el registro en menos de 3 minutos y sin ayuda (misma métrica definida en docs/prueba-usuarios.md) |
| **Instrumento** | Registro de uso en la base de datos (fechas y horas de creación de cada caso), observación de sesiones, SUS y bitácora del responsable |

**Alcance acotado:** una faena o planta y un turno de despacho, durante 4 semanas, con el Coordinador de Despacho de esa faena como responsable y el jefe de logística como aprobador.

**Las tres salidas posibles del piloto** (ninguna es un fracaso si queda escrita): **se escala** (cumplió lo esperado y crece a más faenas), **se ajusta y se repite** (mostró dónde falla y se corrige), **se detiene** (con el aprendizaje registrado: decisión barata).

**El pedido, con fechas:** la prueba acotada se pide con fecha de inicio y de término, revisión de evidencia al cierre y decisión explícita: continuar, ajustar o detener. Una intención dice «queremos probar»; un pedido define cuánto cuesta, cuándo ocurre y qué se sacrifica.

---

## 6. Roadmap de continuidad (por condiciones, no por fechas)

| Condición | Qué se puede hacer |
|---|---|
| **Con lo que hay hoy (USD 0/mes)** | Mantener el MVP activo con un ingreso semanal (evita la pausa de Supabase); respaldar los datos a mano con periodicidad definida; mantener la documentación viva (README, guías); grabar el recorrido principal como plan B de toda demo |
| **Si alguien asume un rol** | Nombrar responsable de operación (tarea 2 del RACI) con horas asignadas; informática toma el alojamiento y las cuentas (paquete de traspaso); una persona ajena repite la instalación con la guía técnica |
| **Si hay presupuesto (USD 45–65/mes)** | Vercel Pro (uso comercial), Supabase Pro (respaldos diarios y sin pausas) e integración de correos (Resend): los avisos «Pendiente» pasan a enviarse automáticamente |
| **Ruta alternativa** | El proyecto queda disponible en el ecosistema del curso (Ecosistema de Desarrollo de Soluciones Digitales, DII USACH) para que esta u otra generación — con el equipo original o sin él — pueda retomarlo |

---

*Fuentes: clase 8.1 «Integración organizacional y continuidad» (DII, USACH); Laboratorio de Gobierno (mapa de actores, matriz RACI, discurso de presentación y diseño de evaluación); HubSpot (RACI); Supabase Docs («Free project pausing», «Database backups»); Vercel («Hobby plan»); Asana (deuda técnica); GitHub Docs (transferir un repositorio). La IA ayudó a redactar y ordenar; decidir quién se hace cargo es una conversación entre personas.*
