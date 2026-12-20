# Guía de uso — Registro de imprevistos en despachos

**Para quién es esta guía:** para las personas que van a usar la aplicación en su trabajo diario: el **Coordinador de Despacho** (registra, corrige y anula imprevistos) y el **Jefe/a de Operaciones** (revisa y cierra casos). No necesita conocimientos técnicos: está organizada **por tareas**, en el orden en que ocurren en la operación.

**Qué necesita para empezar:**

- Un computador o teléfono con navegador de internet.
- La dirección de la aplicación: <https://grupo-4-sigma.vercel.app/>
- Su usuario y su clave (los entrega el equipo a cargo; si no los tiene, vea «A quién pedir ayuda» al final).

> **Antes de la primera vez:** pida su cuenta al equipo a cargo y pruebe iniciar sesión con calma. Cada persona ve solo lo que corresponde a su rol: si una pantalla de esta guía no le aparece, probablemente su cuenta tiene otro rol.

---

## Palabras que verá en la pantalla

| Palabra en la aplicación | Qué significa en la operación |
|---|---|
| **Imprevisto** | Cualquier cosa que afecta un despacho en curso: camión no disponible, retraso en carga/descarga o ruta bloqueada. |
| **Despacho** | La salida programada de un camión: desde qué planta retira, con qué patente y hacia dónde. |
| **Folio** | El número de caso que se genera al registrar un imprevisto. Sirve para consultar el caso después, sin buscar de nuevo. |
| **Estado del imprevisto** | Abierto, en proceso, resuelto o anulado. Dice en qué punto está el caso. |
| **Aviso «Pendiente»** | El sistema ya sabe a quién hay que avisar, pero **no envía el correo por sí solo en esta versión**: hay que avisar por el medio habitual (radio o teléfono). Vea la Tarea 4. |
| **Anular** | Dejar fuera de curso un registro equivocado, escribiendo el motivo. No borra el caso: queda con su historial. |

---

## Tarea 1. Iniciar sesión

1. Abra la dirección <https://grupo-4-sigma.vercel.app/> en su navegador.
2. Escriba su correo y su clave.
3. Según su rol, la aplicación lo dejará en su pantalla de trabajo:
   - **Coordinador de Despacho:** su pantalla de despachos.
   - **Jefe/a de Operaciones:** el listado de imprevistos.

![Captura: pantalla de inicio de sesión](capturas/uso-01-login.png)
<!-- COMPLETAR: insertar captura de la pantalla de inicio de sesión. Revisar que no muestre una clave real. -->

**Resultado esperado:** usted queda dentro de la aplicación, en la pantalla de su rol, sin mensajes de error.

**Si no funciona:** vea «Cuando algo salga mal», fila 1.

---

## Tarea 2. Registrar un imprevisto (la tarea principal)

Úsela cuando un camión de un despacho en curso tenga un problema: no está disponible, se retrasa en carga/descarga o la ruta quedó bloqueada.

1. Entre a la aplicación y ubique el **despacho afectado** (si no lo encuentra, vaya primero a la Tarea 3).
2. Abra el despacho afectado y elija **«Registrar imprevisto»**.
3. Elija el **tipo de imprevisto**: camión no disponible, retraso en carga/descarga o ruta bloqueada.
4. Escriba una **descripción** corta y concreta: qué pasó y dónde. Ejemplo: «Camión en espera en el acceso al polvorín».
5. Confirme. No necesita escribir ningún número: el **folio se genera solo**.
6. En la pantalla de confirmación verá el **folio** y la lista de **destinatarios a avisar**, cada uno con estado «Pendiente».

![Captura: elegir el despacho y el tipo de imprevisto](capturas/uso-02-registrar.png)
<!-- COMPLETAR: captura del formulario con el tipo y la descripción, con los datos ficticios del caso 5003. -->

![Captura: folio y avisos pendientes](capturas/uso-03-folio.png)
<!-- COMPLETAR: captura de la confirmación con el folio y los destinatarios en «Pendiente». -->

**Resultado esperado:** el caso queda registrado con folio, y usted sabe exactamente a quién avisar.

**Importante:** anote el folio. Con ese número se consulta el caso después (por teléfono, en un reporte o en el listado).

---

## Tarea 3. Buscar el despacho afectado y ver su estado

Úsela cuando sabe que algo pasó con un camión, pero necesita confirmar de qué despacho se trata.

1. En su pantalla de trabajo, use la **búsqueda por planta o por patente**.
2. Abra el despacho: verá planta, patente, **estado actual** e **historial** del despacho.
3. Con esa información, continúe con la Tarea 2 si corresponde registrar un imprevisto.

![Captura: búsqueda del despacho](capturas/uso-04-buscar.png)
<!-- COMPLETAR: captura de la búsqueda con resultado ficticio (patente de prueba, planta de prueba). -->

**Resultado esperado:** usted identifica el despacho y su estado antes de registrar, evitando registrar el caso sobre el despacho equivocado.

---

## Tarea 4. Revisar los avisos del imprevisto (y avisar por el medio habitual)

> **Aviso importante — límite conocido de esta versión:** la aplicación **no envía correos por sí sola**. En la pantalla de confirmación, cada destinatario aparece con estado **«Pendiente»** y con la nota: «El envío automático de correos aún no está disponible en esta fase. Avisa directamente al destinatario.» Esto está declarado como límite del alcance: es mejor avisar por radio o teléfono y que quede el folio, que prometer un correo que no llegará.

1. Al confirmar un imprevisto (Tarea 2, paso 6), revise la lista de destinatarios.
2. Avise a cada destinatario por su medio habitual (radio o teléfono), indicando el **folio** y el motivo.
3. Si más tarde necesita ver los avisos, recuerde que **se muestran solo al registrar**: el detalle del imprevisto no los vuelve a mostrar. El folio y su nota de quién fue avisado quedan en su registro de trabajo.

![Captura: nota de correos no disponibles](capturas/uso-05-pendiente.png)
<!-- COMPLETAR: captura del estado «Pendiente» con la nota, ya presente en la pantalla de confirmación. -->

**Resultado esperado:** cada persona afectada quedó avisada, y el caso quedó trazable con folio.

---

## Tarea 5. Corregir o anular un imprevisto propio

Úsela cuando se equivocó al registrar: eligió mal el tipo o registró un caso que no corresponde.

1. Entre al **listado de imprevistos**. Los suyos aparecen con su **estado**.
2. **Corregir el tipo:** abra el imprevisto y cambie el tipo mientras esté **abierto o en proceso**.
3. **Anular:** abra el imprevisto propio, elija **anular** y escriba el **motivo**. El caso no se borra: queda anulado con su motivo, para no perder la trazabilidad.
4. Si el caso ya no está abierto, no se puede anular: vea la Tarea 6 (lo cierra el Jefe/a de Operaciones).

![Captura: corregir tipo o anular con motivo](capturas/uso-06-corregir.png)
<!-- COMPLETAR: captura del listado con las acciones de corregir y anular, usando un registro ficticio. -->

**Resultado esperado:** el historial del caso muestra el cambio o la anulación con su motivo, sin borrar lo anterior.

---

## Tarea 6. Revisar y cerrar un imprevisto (solo Jefe/a de Operaciones)

1. Al iniciar sesión, entre al listado de imprevistos de **los despachos que usted supervisa**.
2. Abra el caso que corresponde y revise la descripción y el tipo.
3. Si el tipo está mal, puede **cambiarlo** igual que el Coordinador.
4. Cuando el caso quedó resuelto en la operación, elija **cerrar** y escriba **la descripción de la resolución**.

![Captura: cierre con resolución](capturas/uso-07-cerrar.png)
<!-- COMPLETAR: captura del cierre de un imprevisto ficticio con la descripción de la resolución. -->

**Resultado esperado:** el caso pasa a estado resuelto, con la resolución registrada y consultable.

---

## Cuando algo salga mal

| # | Qué le pasa a usted | Qué hacer |
|---|---|---|
| 1 | «Correo o clave incorrectos» y no puede entrar | Revise que el correo esté completo y sin espacios. Si sigue fallando, pida que le reenvíen las credenciales al equipo a cargo. No intente muchas veces seguidas: la cuenta puede bloquearse. |
| 2 | Entra, pero no ve despachos ni listados | Su cuenta puede tener otro rol o no estar vinculada a despachos. Pida al equipo a cargo que revise su usuario y su rol. |
| 3 | El formulario no deja confirmar el registro | Revise los campos: el tipo y la descripción son obligatorios. El mensaje de la pantalla indica qué falta. |
| 4 | Mensaje de error al guardar | Espere unos segundos y vuelva a intentar. Si vuelve a fallar, anote el mensaje exacto y avise al equipo a cargo con el folio del intento (si lo alcanzó a ver). No registre el mismo caso dos veces sin confirmar que el primero no quedó guardado. |
| 5 | Avisos en «Pendiente» | No es un error: esta versión no envía correos. Avise por el medio habitual (Tarea 4). |
| 6 | La pantalla se ve vacía o «cargando» por mucho tiempo | Revise su conexión de internet. Si la aplicación no responde, avise al equipo a cargo: el servicio puede estar en mantención. |

---

## Límites conocidos de esta versión

> **Aviso:** esta es una versión MVP, no un producto terminado. Límites declarados deliberadamente por el equipo:
>
> - **No envía correos** (HU-03 y HU-04 fuera de alcance): los avisos quedan «Pendiente» y se avisa por el medio habitual.
> - Los **avisos se muestran solo al registrar**; el detalle del imprevisto no los vuelve a mostrar.
> - Las áreas **Conductor/a** y **Supervisor/a de logística** no forman parte de esta versión validada.
> - Los **datos con los que se opera hoy son ficticios** (pruebas). No cargar datos reales de personas sin autorización.

---

## A quién pedir ayuda

- **Equipo a cargo del sistema (Equipo 4):** escriba a cualquiera de los correos del [README](../Readme.md#10-quiénes-la-desarrollan) del repositorio, indicando la tarea, el folio y qué esperaba que pasara.
- Para problemas de **acceso**, pida revisar su cuenta y su rol (ver fila 2 de la tabla anterior).
- Si algo del paso a paso de esta guía no coincide con lo que ve en pantalla, avísenos: esta guía se corrige con el uso.

---

*Esta guía sigue la estructura recomendada de TechSmith («Cómo hacer un manual de usuario»): organizada por tareas, con una captura por paso decisivo, en lenguaje de quien opera, y probada con alguien ajeno al equipo antes de publicarse.*
