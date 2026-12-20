# Guía técnica — Registro de imprevistos en despachos

**Para quién es esta guía:** para quien va a **mantener** el sistema o **instalarlo** desde cero: soporte, informática, u otro equipo de desarrollo que lo reciba. No es para quien lo usa a diario (eso está en la [guía de uso](Avance10_guia-de-uso.md)) ni para quien solo quiere saber qué es (eso está en el [README](../Readme.md)).

**Qué encontrará aquí:**

1. Las piezas y cómo se conectan.
2. Cómo dejarlo corriendo desde cero (la «prueba del computador ajeno»).
3. Variables de entorno y secretos.
4. Cómo se despliega y se actualiza.
5. Decisiones tomadas y su motivo.
6. Deuda técnica y pendientes (lista visible, no secreta).
7. Qué vigilar en operación.

---

## 1. Las piezas y cómo se conectan

| Pieza | Qué es | Qué hace en el sistema |
|---|---|---|
| **Next.js 15 (App Router)** | Framework de React con TypeScript (`src/`) | Las pantallas que ve el usuario **y** los servicios del servidor (Route Handlers) que validan y guardan. Es frontend y backend en un mismo código. |
| **Supabase (PostgreSQL)** | Base de datos administrada | Guarda todo: despachos, imprevistos, usuarios, avisos. Esquema completo en [src/supabase/esquema.sql](../src/supabase/esquema.sql) (10 tablas, restricciones, llaves foráneas y funciones para las políticas RLS). |
| **Supabase Auth** | Autenticación | Inicio de sesión y sesión por usuario. El rol (coordinador / jefe de operaciones) se verifica en el servidor en cada consulta. |
| **RLS (Row Level Security)** | Políticas en la base de datos | La base de datos misma niega ver o tocar lo que no corresponde al rol del usuario. Activa en las 8 tablas del flujo. Detalle en [docs/permisos.md](permisos.md). |
| **Vercel** | Despliegue | Publica la aplicación en <https://grupo-4-sigma.vercel.app/> cada vez que se hace `push` a la rama `main`. Las variables de entorno viven en el panel de Vercel, no en el código. |
| **Proveedor de correo (previsto)** | Resend o SMTP | **No integrado todavía**: los avisos se guardan con estado «Pendiente» (HU-03/HU-04 fuera del MVP). Ver sección de deuda técnica. |

```mermaid
flowchart LR
    U[Coordinador / Jefe de Operaciones] -->|navegador| V[Vercel: grupo-4-sigma.vercel.app]
    V --> A[App Next.js en src/ - pantallas + Route Handlers]
    A -->|valida rol y pertenencia| S[(Supabase: PostgreSQL + Auth + RLS)]
    A -.->|previsto, no integrado| R[Resend / SMTP: correos]
```

El diagrama de componentes, el camino delgado y el plan de falla del servicio externo están en [docs/arquitectura.md](arquitectura.md).

**Principio de la arquitectura (camino delgado):** el sistema valida de punta a punta **una sola acción**: registrar un imprevisto de un despacho en curso y devolver su folio visible junto al estado de los avisos. Todo lo demás (correos, área del conductor, reprogramación) se agregó después o quedó pendiente, para no bloquear la validación del flujo principal.

---

## 2. Cómo dejarlo corriendo desde cero (prueba del computador ajeno)

> Regla del curso que aplica aquí: **las instrucciones se prueban desde un computador que nunca ejecutó el proyecto y siguiendo solo este texto.** Si en algún paso hay que preguntar algo, eso que falta va escrito aquí. Cada vez que alguien nuevo levante el proyecto, anote qué faltó y corríjalo en esta guía.

### Camino A: usar la base de datos del equipo (solo desarrollo)

1. Instalar **Node.js 18.18 o superior**.
2. Clonar el repositorio y entrar a la carpeta del código: `cd src`
3. Instalar dependencias: `npm install`
4. Crear `src/.env.local` a partir de [.env.example](../.env.example) (ver sección 3) y pedirle al equipo los valores de `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Ejecutar en desarrollo: `npm run dev` y abrir <http://localhost:3000>. Para producción local: `npm run build` y `npm start`.

### Camino B: instancia propia de Supabase, todo desde cero

1. Seguir los pasos 1 a 4 del Camino A.
2. Crear un proyecto en Supabase (<https://supabase.com>) y copiar su URL y su clave `anon` en `src/.env.local`.
3. En **SQL Editor** de Supabase, ejecutar completo [src/supabase/esquema.sql](../src/supabase/esquema.sql): las 10 tablas, restricciones, llaves foráneas y funciones.
4. Ejecutar [src/supabase/datos-prueba.sql](../src/supabase/datos-prueba.sql): datos ficticios (5 cargos, 3 usuarios y 3 despachos en curso).
5. De [docs/sql/avance8-supabase.sql](sql/avance8-supabase.sql) ejecutar **solo los pasos 5 y 6**, de a uno: (5) activación de RLS y políticas, (6) el despacho de las pruebas de rotura. Los pasos 1 a 4 ya vienen en los archivos anteriores; re-ejecutarlos falla porque las restricciones ya existen.
6. En **Authentication → Users → Add user** (con «Auto Confirm User») crear las cuentas de prueba. Luego ejecutar el **paso 7** del mismo archivo para vincular los correos a los usuarios ficticios 101 (Coordinador) y 103 (Jefe), y el **paso 8** para verificar.
7. Para la fila 2 del plan de pruebas (C5), ejecutar [docs/sql/avance9-despacho-sin-conductor.sql](sql/avance9-despacho-sin-conductor.sql): crea el despacho ficticio 1005 sin conductor asignado.
8. `npm run dev` y probar el recorrido principal con las cuentas de prueba.

**Comprobación final:** abrir <https://grupo-4-sigma.vercel.app/> **desde un equipo ajeno y sin sesión iniciada**, y recorrer: iniciar sesión → buscar despacho → registrar imprevisto → ver folio y avisos «Pendiente». El plan completo de pruebas (21 filas) está en [docs/pruebas.md](pruebas.md).

---

## 3. Variables de entorno y secretos

| Variable | Qué es | Viaja al repositorio |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto Supabase | **Solo el nombre en [.env.example](../.env.example)**; el valor va en `src/.env.local` y en el panel de Vercel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave **pública** de Supabase (el acceso restringido lo hacen las políticas RLS) | **Solo el nombre en `.env.example`**; el valor nunca se sube a GitHub |

Reglas de esta sección (aplicadas y que se deben mantener):

- **Nunca viaja al repositorio** ninguna clave real ni dato de una persona identificable.
- La clave `service_role` (secreta) **ya no se usa** en el código. Si aparece en algún historial, se rota; borrarla del historial no la invalida.
- Las capturas y datos de prueba que viajan son **ficticios** (5 cargos, 3 usuarios, 4 despachos, incluido el 1005 sin conductor).
- `src/.env.local` está en el `.gitignore` (verificado con `git check-ignore`).

---

## 4. Cómo se despliega y se actualiza

- **Publicación:** cada `push` a la rama `main` de GitHub se despliega automáticamente en Vercel (hoy en el plan Hobby, de uso no comercial).
- **Variables de producción:** se administran en el panel de Vercel, no en el código.
- **Base de datos:** no hay migraciones automáticas; los cambios al esquema se hacen con SQL en Supabase y quedan documentados en `docs/sql/`.
- **Para actualizar el sistema:** cambiar el código en `src/`, probar el recorrido principal en local, y hacer `push` a `main`.

---

## 5. Decisiones tomadas y su motivo

| Decisión | Motivo |
|---|---|
| Next.js con Route Handlers en un solo repositorio (`src/`) | Las pantallas y la validación del servidor comparten tipos y código; para un equipo de 4 personas reduce las piezas a mantener. |
| Camino delgado primero (registrar → folio → estado de avisos) | Valida el supuesto operativo central (que el coordinador registra antes de que el camión salga de planta) sin bloquearse en periféricos como el correo. |
| Supabase como base de datos y autenticación | Entrega PostgreSQL administrado, inicio de sesión y políticas RLS en un mismo servicio; suficiente para un MVP sin administrar servidores. |
| Validación en tres capas (formulario, servidor y base de datos) | La pantalla guía al usuario, el servidor verifica rol y pertenencia, y la base de datos (RLS) es la última barrera si lo anterior falla. Ver [docs/robustecimiento.md](robustecimiento.md) y [docs/permisos.md](permisos.md). |
| Anulación con motivo (borrado lógico) en vez de borrar | El historial del caso es el valor del sistema: un registro equivocado se anula con motivo y queda trazable. |
| Folio generado automáticamente | Quita al coordinador una carga y garantiza que el número de caso exista siempre y sea único. |
| Correos (HU-03/HU-04) fuera del MVP | Preferimos entregar el registro y la trazabilidad funcionando antes que la capa de envío; el aviso queda «Pendiente» y el límite está declarado en el README y en la guía de uso. |
| Clave `service_role` eliminada | Con RLS basta la clave pública `anon`; menos material secreto que administrar y rotar. |
| Cuentas de prueba ficticias fuera del repositorio | Permite demostrar roles distintos sin exponer credenciales en un repositorio público. |

---

## 6. Deuda técnica y pendientes

Lista visible, no secreta del equipo (el atajo de hoy se cobra después):

1. **Resultado observado de las pruebas de rotura:** falta registrar en [docs/robustecimiento.md](robustecimiento.md) y [docs/permisos.md](permisos.md) el resultado de cada prueba y el minuto del video en que aparece.
2. **Envío de correos (HU-03/HU-04):** diseñar la integración con un proveedor de correo transaccional (Resend o SMTP) sobre los avisos hoy «Pendiente», incluyendo reintentos y registro de fallos (`estado_envio`, `intentos`, `motivo_fallo` ya existen en el modelo).
3. **Avisos después de la confirmación:** el estado de los avisos se muestra solo al registrar; el detalle del imprevisto no los muestra.
4. **Áreas no validadas:** `/conductor` y `/supervisor` existen en el código pero no forman parte del MVP validado.
5. **Flujo de tareas/acciones de la aplicación** y **lógica de reprogramación en tiempo real**: por diseñar.
6. **Datos reales:** bloqueado hasta obtener programación real de camiones o una base autorizada para analizar casos reales.
7. **Respaldo de la base de datos:** en el plan gratuito de Supabase **no hay respaldos diarios**; se debe exportar a mano (ver sección 7).
8. **Prueba de los enlaces desde fuera:** cada enlace del README debe probarse desde una cuenta ajena al equipo antes de cada entrega.

---

## 7. Qué vigilar en operación

| Qué | Por qué | Qué hacer |
|---|---|---|
| **Supabase Free se pausa** tras ~7 días de baja actividad | Un proyecto gratuito sin uso deja de responder, **sin aviso previo** | Iniciar sesión al menos una vez por semana; al pausarse, reactivarlo desde el panel |
| **Respaldo manual de datos** | En el plan gratuito no hay respaldo diario ni recuperación a un punto en el tiempo | Definir cada cuánto se exporta (`CSV`/`SQL`), dónde queda la copia y quién revisa que exista. Hoy: sin responsable asignado |
| **Vercel Hobby es solo para uso no comercial** | Operar el sistema en una empresa exige pasarlo al plan Pro (USD 20/mes) | Decidir quién paga antes de pasar a piloto (ver [integración organizacional](Avance10_integracion-organizacional.md)) |
| **Cuentas atadas a correos personales** | Si un integrante se va, las credenciales quedan huérfanas | Traspasar titularidad de cuentas (GitHub, Vercel, Supabase, Google Drive, Notion, Figma) según el paquete de traspaso |
| **Dependencias desactualizadas** | Dependabot avisa de vulnerabilidades en GitHub | Revisar los avisos de seguridad del repositorio y actualizar con prueba del recorrido principal antes de hacer `push` |
| **Costos mensuales** | Hoy USD 0; operación real entre USD 45 y 65 al mes | Detalle de planes y escenarios en [docs/Avance10_integracion-organizacional.md](Avance10_integracion-organizacional.md), sección de costos y vencimientos |

---

## Dónde está la evidencia

- **Pruebas técnicas:** [docs/pruebas.md](pruebas.md) (plan de 21 filas), [docs/robustecimiento.md](robustecimiento.md), [docs/permisos.md](permisos.md) (pruebas de rotura con dos cuentas).
- **Pruebas con personas:** [docs/prueba-usuarios.md](prueba-usuarios.md), [docs/pauta-validacion.md](pauta-validacion.md) y [docs/validacion.md](validacion.md) (sesiones, consentimientos y análisis).
- **Videos:** recorrido de la PoC (Avance 7) y pruebas de rotura (Avance 8) en la [carpeta de Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing) enlazada desde el README.
- **Uso de IA:** cada uso, con su verificación, en [docs/bitacora-ia/bitacora.md](bitacora-ia/bitacora.md).

---

*Convenciones de esta guía: Twelve-Factor App para configuración (secretos fuera del código), GitHub Docs para secretos y `.env.example`, y la regla del computador ajeno del curso: este texto se redacta desde la ignorancia total de quien lo va a seguir y se corrige cada vez que alguien pregunta algo que no estaba escrito.*
