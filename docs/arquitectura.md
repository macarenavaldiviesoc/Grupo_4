# Arquitectura y Camino Delgado · Gestión de imprevistos en despachos

---

## 1. Arquitectura de componentes

### Diagrama de componentes

```mermaid
flowchart LR
    U["Coordinador de Despacho (Navegador)"]
    PUB["Publicación (Vercel)"]
    FE["Frontend (Next.js / React)"]
    BE["Backend API (Next.js Route Handlers)"]
    DB[("Datos (Supabase / PostgreSQL)")]
    EXT["Servicio externo de correo (Siguiente iteración)"]

    U -- "Abre URL pública (HTTPS)" --> PUB
    PUB -- "Sirve la aplicación web" --> FE
    U -- "Busca despacho y envía imprevisto" --> FE
    FE -- "Envía solicitud y recibe folio/errores (HTTPS / JSON)" --> BE
    BE -- "Consulta despachos seed y guarda imprevisto/avisos (SDK Supabase / HTTPS)" --> DB
    BE -. "Envía correos a Jefe de Ops. y Conductor (API REST / SMTP - iteración 2)" .-> EXT
```

> **Nota sobre la flecha punteada:** En el camino delgado actual (PoC), el backend guarda los registros de aviso en Supabase y devuelve su estado visible en pantalla sin llamar aún al servicio externo de correo. La integración real de envío de correos queda definida explícitamente para la siguiente iteración.

---

### Tabla de componentes

| Pieza | Qué hace en esta solución | Con qué está hecha | Con quién se comunica |
|---|---|---|---|
| **Frontend** | Muestra al Coordinador de Despacho los despachos en curso (P1), el formulario para registrar un imprevisto seleccionando planta/despacho, tipo (`Carga no lista`, `Retraso` o `Camión en espera`) y descripción (P2), el aviso de campo faltante conservando lo escrito (P3), y la confirmación con folio y estado de avisos (P4). | Next.js (React), TypeScript y CSS con el sistema mínimo definido en `docs/prototipo.md`. | Con el **Coordinador de Despacho** (navegador), con la **Publicación (Vercel)** que la sirve y con el **Backend API** vía HTTPS/JSON. |
| **Backend (API)** | Recibe el envío del formulario, valida que el despacho exista y que el tipo de imprevisto y la descripción sean obligatorios, asocia el registro al Coordinador de Despacho fijo de prueba (seed), guarda el imprevisto generando su folio y registra los avisos para Jefe de operaciones y Conductor. | Next.js Route Handlers (Node.js / TypeScript) ejecutándose en el mismo repositorio que el frontend. | Con el **Frontend** (recibe solicitudes y responde folio o errores de validación), con **Datos (Supabase)** y, en la siguiente iteración, con el **Servicio externo de correo**. |
| **Datos** | Almacena de forma persistente los 2–3 despachos semilla (`DESPACHOS`), el Coordinador de Despacho fijo de prueba (`USUARIOS`), los imprevistos registrados con su folio (`IMPREVISTOS`) y el registro de avisos asociados (`NOTIFICACIONES`). | Supabase (base de datos PostgreSQL administrada). | Exclusivamente con el **Backend (API)** mediante el SDK oficial de Supabase usando variables de entorno. |
| **Servicio externo *(siguiente iteración)*** | Envía por correo electrónico el aviso del imprevisto con folio, planta, despacho y tipo de cambio al Jefe de operaciones (HU-03) y al Conductor (HU-04), devolviendo confirmación de envío o error por destinatario (HU-05). | Proveedor de correo transaccional (ej. Resend o SMTP) integrado desde el Backend. | Recibe solicitudes del **Backend (API)** y entrega los correos a los destinatarios externos. |
| **Publicación** | Despliega automáticamente el Frontend y el Backend desde GitHub y expone una dirección web pública y repetible para que cualquier integrante o usuario de prueba abra la aplicación sin instalar nada local. | Vercel (conectado al repositorio de GitHub y con las variables de entorno de Supabase). | Con el **navegador del Coordinador de Despacho** (sirve el Frontend y enruta las llamadas al Backend API). |

---

### Plan de falla del servicio externo

La solución depende del **servicio externo de correo** para notificar automáticamente al Jefe de operaciones y al Conductor (activado en la siguiente iteración), así como de la conectividad con **Supabase** para persistir el folio:

- **Si el servicio externo de correo no responde o rechaza un envío:**
  - **Qué ve la persona:** El imprevisto **sí queda guardado** en Supabase y la pantalla muestra igualmente el **folio generado**, pero junto al destinatario afectado aparece el estado **«Fallido»** (escenario **P4b · Envío fallido** de `docs/prototipo.md`) en vez de «Enviado».
  - **Qué hace mientras el servicio no responde:** Como ya cuenta con el folio y sabe exactamente a quién no le llegó el aviso, el Coordinador de Despacho contacta directamente por teléfono o radio solo al destinatario marcado como «Fallido» usando el folio registrado, sin perder la trazabilidad ni tener que reingresar el imprevisto.
- **Si Supabase o la conexión a internet fallan al confirmar:**
  - **Qué ve la persona:** Un mensaje de alerta claro indicando que no fue posible guardar el imprevisto, manteniendo intactos los datos escritos en el formulario.
  - **Qué hace mientras no responde:** Puede reintentar el envío apenas vuelva la conexión sin reescribir el registro, o escalar el incidente manualmente por radio/teléfono si la urgencia operativa no permite esperar.

---

## 2. Camino delgado

### Acción elegida (una sola, de punta a punta)

**Registrar un imprevisto de un despacho en curso y devolver su folio visible junto al estado de los avisos** (flujo **P1 → P2 → [P3 si falta dato] → P4**):

1. **Pantalla de ingreso (Frontend):** El Coordinador de Despacho abre la URL pública, selecciona uno de los **2–3 despachos de prueba (seed)** cargados en Supabase (P1), elige uno de los **3 tipos actuales de imprevisto** (**`Carga no lista`**, **`Retraso`** o **`Camión en espera`**), ingresa una breve descripción y presiona **Confirmar** (P2).
2. **Validación (Backend):** El endpoint de Next.js verifica que el despacho seleccionado exista y que **tipo de imprevisto** y **descripción** no vengan vacíos.
3. **Persistencia (Datos):** El backend inserta el registro en Supabase (`IMPREVISTOS`) vinculado al **Coordinador de Despacho fijo de prueba (seed)**, obtiene el **folio** generado y crea los registros de aviso para Jefe de operaciones y Conductor (`NOTIFICACIONES`).
4. **Respuesta visible (Frontend):** La pantalla **P4** muestra el **folio del imprevisto** y la lista de destinatarios con su estado visible, con la opción de volver a los despachos y repetir la acción.
5. **Publicación (Despliegue):** Todo el recorrido corre desplegado en una URL pública de **Vercel** (<https://grupo-4-sigma.vercel.app/>), repetible desde cualquier navegador. El recorrido completo quedó grabado en un [video de demostración](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing).

### Inicio de sesión en esta etapa

En este camino delgado **no existe pantalla de login ni gestión de cuentas o permisos**. Al abrir la aplicación se ingresa directamente a la selección de despachos (P1), y todas las acciones de registro se asocian automáticamente a un **Coordinador de Despacho fijo de prueba (seed)** precargado en la tabla `USUARIOS` de Supabase (junto con los 2–3 despachos semilla en `DESPACHOS`). Esto permite probar el flujo real de punta a punta sin bloquear el avance por autenticación.

> **Actualización (Avance 8):** el Coordinador de Despacho fijo de prueba se reemplazó por **inicio de sesión con Supabase Auth**. Cada acción queda a nombre de la persona que inició sesión y se verifica su rol en el servidor y en las políticas RLS. El servidor dejó de usar la clave secreta (`service_role`). Detalle en la sección 3 y en [permisos.md](permisos.md).

### Qué supuesto de la operación pone a prueba

**Situación del despacho:** un camión llega a Planta Norte (patente JK-LP-82) a retirar residuos peligrosos y la carga todavía no está lista; se estima una espera de 2 horas. Hoy el coordinador avisa por teléfono o radio. Si el jefe de operaciones se entera tarde, el camión sale sin carga o queda esperando en planta, y la empresa paga sobreestadía (entrevista e historias en `docs/historias.md`).

**Supuesto que se pone a prueba:** el Coordinador de Despacho **alcanza a registrar el imprevisto en la app antes de que el camión salga de planta**, eligiendo el despacho correcto, y el aviso para el jefe de operaciones queda guardado **con el folio correcto** de ese imprevisto. Si el registro toma más que una llamada, o si el aviso queda asociado a otro despacho o a otro folio, la app no reemplaza al teléfono y la propuesta de valor no se sostiene.

**Lo sabremos cuando:**
- **4 de 5 coordinadores** completan el registro, desde buscar el despacho hasta ver el folio, **en menos de 3 minutos** (tarea 2 de [prueba-usuarios.md](prueba-usuarios.md)). Ese es el tiempo con que se cuenta antes de que el camión deje la planta.
- El despacho elegido coincide en planta y patente con el de la situación (C3 de [pruebas.md](pruebas.md)).
- El folio que ve el coordinador en la confirmación es el mismo que queda en el aviso del jefe de operaciones en la tabla `notificaciones` (fila 3 de C5 en [pruebas.md](pruebas.md)).

**Límite de esta versión (decisión A2):** la app todavía no envía el correo, así que el jefe de operaciones aún no recibe el aviso por sí solo. Lo que se comprueba es que el aviso quede guardado, con el folio correcto y como «Pendiente», listo para enviarse cuando se integre el correo (HU-03). Mientras tanto, la pantalla le pide al coordinador avisar directamente.

**Por qué se construyó primero el circuito completo:** para medir ese tiempo y ese folio en condiciones reales, el registro tiene que pasar de verdad por la validación del backend, el guardado en Supabase y la respuesta publicada en Vercel. Agregar login, historial o integraciones sobre un circuito no probado solo habría sumado complejidad sin validar el supuesto.

*(Avance 9: esta sección se reescribió a partir de la retroalimentación del Avance 7. Antes solo fundamentaba que el circuito técnico funcionara, sin decir qué supuesto de la operación se ponía a prueba).*

### Qué queda fuera por ahora (decisión explícita, no olvido)

| Qué queda fuera | Razón / Cuándo entra |
|---|---|
| **Envío real de notificaciones por correo electrónico (HU-03 y HU-04)** | **Siguiente iteración.** En el camino delgado los avisos se guardan en Supabase y, desde el Avance 9 (decisión A2), se muestran en P4 como «Pendiente», con una nota que pide avisar directamente. Integrar el proveedor de correo externo y la detección real de fallos (P4b) se aborda una vez que el registro y folio punta a punta ya corren estables. |
| **Cuentas, claves, inicio de sesión y permisos por rol** | Se reemplaza temporalmente por un **Coordinador de Despacho fijo de prueba (seed)** en Supabase. La autenticación real se diseña cuando el camino base ya funciona desplegado. **Incorporado en el Avance 8.** |
| **Editar, borrar o cerrar imprevistos, e historial consultable** | Llega al robustecer lo funcional, después de validar el alta de imprevistos con folio. **Incorporado en el Avance 8** (listado, cambio de tipo, cierre y anulación; ver [robustecimiento.md](robustecimiento.md)). |
| **Mantenedor de despachos y datos reales de producción** | En la PoC se usan **2–3 despachos semilla (seed)** precargados en Supabase para evitar construir pantallas administrativas antes de probar el flujo principal. |
| **Diseño visual terminado, modo sin conexión y otros canales (WhatsApp / app)** | Se utiliza el sistema mínimo funcional de `docs/prototipo.md`; pulido visual, soporte offline y canales adicionales quedan para etapas posteriores. |
| **Revisión de duplicados en el servidor** | **Siguiente iteración.** En la PoC el duplicado se evita desde la pantalla (ver punto 4 de «Qué ve la persona si algo falla»). El backend todavía no revisa si ya existe un imprevisto igual para el mismo despacho antes de guardarlo. |

### Qué ve la persona si algo falla

1. **Falta un campo obligatorio (tipo de imprevisto o descripción — P3):** El backend rechaza el envío y devuelve el detalle del campo faltante. La persona ve una alerta clara indicando qué dato falta, permanece en la pantalla de registro (P2/P3) y **conserva intacto lo que ya escribió** para corregir y volver a confirmar. Lo mismo ocurre si la descripción contiene etiquetas HTML o símbolos no permitidos (por ejemplo `< > { } = &`): el backend la rechaza con el mensaje «La descripción solo puede contener texto, números y signos de puntuación básicos», para que el texto se pueda usar sin riesgo en los avisos por correo.
2. **Error de servidor o caída de conexión con Supabase:** La persona ve un mensaje visible de error indicando que el imprevisto no pudo registrarse, sin borrar los datos ingresados en el formulario, permitiéndole reintentar.
3. **Falla del servicio externo de correo (cuando se integre en la siguiente iteración — P4b):** La persona ve igualmente el **folio** del imprevisto guardado y la etiqueta **«Fallido»** junto al destinatario afectado, para poder contactarlo directamente por teléfono o radio.
4. **Riesgo de imprevisto duplicado:** En la prueba en Vercel se detectó que, desde la confirmación (P4), el botón «← Volver» regresaba al formulario (P2) con los datos aún escritos; al confirmar de nuevo se guardaba un segundo imprevisto con otro folio y otros dos avisos. Se resolvió quitando ese botón: en P4 solo queda **«Volver a despachos»**, que limpia el formulario y vuelve a P1. Así, cada confirmación corresponde a un único folio.

---

## 3. Cambios del Avance 8 (robustecimiento y seguridad)

```mermaid
flowchart LR
    U["Persona con cuenta (Navegador)"]
    MW["Middleware (Next.js): exige sesión"]
    FE["Frontend (Next.js / React): valida el formulario"]
    BE["Backend API (Route Handlers): valida, verifica rol y pertenencia"]
    AUTH["Supabase Auth"]
    DB[("Supabase / PostgreSQL: restricciones + RLS")]

    U -- "Inicia sesión (correo y clave)" --> AUTH
    U -- "Abre una pantalla" --> MW
    MW -- "Con sesión" --> FE
    MW -. "Sin sesión: redirige a /login" .-> U
    FE -- "Solicitud con la cookie de sesión (HTTPS / JSON)" --> BE
    BE -- "Consulta con la clave pública + sesión del usuario" --> DB
```

| Pieza | Qué cambió |
|---|---|
| **Frontend** | Pantalla de inicio de sesión; listado de imprevistos con su estado (`/imprevistos`); detalle con las acciones de cambiar el tipo, cerrar y anular (`/imprevistos/[id]`); validación del formulario antes de enviar, con los mismos mensajes del servidor |
| **Middleware** | Toda pantalla interna exige sesión; sin ella redirige a `/login`. Si falta la configuración, también redirige (falla cerrado) |
| **Backend (API)** | Cada ruta verifica la sesión (401), el rol y la pertenencia del registro (403) y valida los datos (400) antes de actuar. Detecta el registro repetido (409). La baja es lógica: no existe borrado |
| **Datos** | Restricciones `NOT NULL` y `CHECK` en `IMPREVISTOS`, estado «anulado» con motivo, RLS activado en las tablas de la acción, permisos por columna y sin privilegio de borrado ([docs/sql/avance8-supabase.sql](sql/avance8-supabase.sql)) |
| **Credenciales** | Solo la clave pública (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), que sin sesión no da acceso a datos. La clave secreta `service_role` se retiró del código |
