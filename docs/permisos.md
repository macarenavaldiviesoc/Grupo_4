# Permisos · Gestión de imprevistos en despachos (Equipo 4)

El dato protegido es el **imprevisto** (tabla `IMPREVISTOS`) y sus tablas asociadas. Las reglas de validación están en [robustecimiento.md](robustecimiento.md).

## Matriz de roles y permisos

Roles definidos a partir de los arquetipos de la clase 6.2. Alcance de cada celda: **ninguno**, **solo los propios** o **todos**, con su justificación.

| Rol | Crear | Consultar | Actualizar | Dar de baja |
|---|---|---|---|---|
| **Quien registra**<br>*(Coordinador de Despacho)* | **Solo los propios** · es quien detecta el imprevisto, y solo en los despachos que tiene a cargo | **Todos** · para no duplicar imprevistos ya reportados | **Todos**, solo el tipo de imprevisto · corrige si lo clasificó mal | **Solo los propios**, solo mientras estén abiertos · para descartar un registro erróneo |
| **Quien resuelve**<br>*(Jefe/a de Operaciones)* | **Ninguno** · no está en planta, lo informa el Coordinador de Despacho | **Todos** · necesita el contexto de toda la operación | **Todos**, solo el tipo · reclasifica al revisar el caso. **Solo los propios** para cerrar (los despachos que supervisa) · es quien resuelve | **Ninguno** · anular le quitaría trazabilidad al caso que resuelve |
| **Quien es afectado**<br>*(Conductor/a)* | **Ninguno** · lo informa el Coordinador de Despacho | **Solo los propios** · los de su vehículo | **Solo los propios**, solo el tipo · conoce lo que pasó en ruta, pero no puede modificar lo que no puede ver | **Ninguno** · no le corresponde decidir |
| **Quien supervisa**<br>*(Supervisor/a de logística)* | **Ninguno** · controla, no opera | **Todos** · necesita la visión global | **Todos**, solo el tipo · ajusta la clasificación global | **Ninguno** · controla, no ejecuta |
| **Quien administra**<br>*(Administrador/a)* | **Todos** · puede registrar, igual que el Coordinador de Despacho, para casos excepcionales | **Todos** · responsable del sistema | **Todos** · corrige casos excepcionales y puede cerrar | **Todos** · anular siempre exige dejar el motivo registrado |

**Reglas comunes a todos los roles:**
- **Actualizar** solo es posible mientras el imprevisto está abierto o en proceso. Un imprevisto cerrado o anulado ya no se modifica, para no alterar el registro histórico.
- **Dar de baja** es siempre un borrado lógico: el estado pasa a «anulado», con motivo obligatorio, fecha y quién anuló. Nadie puede eliminar un registro.
- **Cambiar reglas y usuarios** (roles, cuentas y cargos) corresponde solo al Administrador/a, y se hace en Supabase, no en la aplicación.

**Cambios respecto de la primera versión de la matriz:**
- La antigua columna «Cerrar o anular» se separó: **cerrar** es una actualización del estado (columna Actualizar) y **anular** es la baja (columna Dar de baja).
- Para el conductor, «Actualizar» pasó de **todos** a **solo los propios**: si solo puede consultar los de su vehículo, no tiene sentido que pueda modificar otros.

**Qué se implementa en esta entrega:** los cinco roles se verifican en el servidor (`src/lib/permisos.ts`) y en las políticas RLS. Para las pruebas se habilitan **dos cuentas ficticias**: Coordinador de Despacho y Jefe/a de Operaciones. Sus credenciales se envían por correo al profesor y **no están en el repositorio**.

---

## Denegación por defecto

Cada solicitud pasa por cuatro controles. Si alguno no se cumple, la acción se rechaza.

| Control | Dónde | Qué hace |
|---|---|---|
| 1. Autenticación en las pantallas | `src/middleware.ts` | Sin sesión, toda pantalla interna redirige a `/login`. Si falta la configuración de Supabase, también redirige: **falla cerrado** |
| 2. Autenticación en la API | `src/lib/auth.ts` (`requerirSesion`) | Sin sesión → 401. Con sesión pero sin un rol activo en `USUARIOS` → 403. Se aplica aunque la solicitud no venga de la interfaz |
| 3. Rol y pertenencia en el servidor | `src/lib/permisos.ts` y las rutas `src/app/api/...` | Antes de cada acción se verifica el rol y si el registro le pertenece (quién lo registró, qué despacho supervisa o qué vehículo conduce). La interfaz solo muestra las acciones que el servidor informa como permitidas; **ocultar un botón no reemplaza este control** |
| 4. Políticas RLS en Supabase | Sección siguiente | Aunque alguien llame directamente a la base de datos con la clave pública y su sesión, solo ve y modifica las filas que su rol permite, solo en las columnas autorizadas, y no puede borrar |

**Credenciales:**
- La aplicación usa solo la **clave pública** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) junto con la sesión de la persona, de modo que RLS se aplica a cada consulta.
- Desde este avance **ya no se usa la clave secreta** (`service_role`), que se salta RLS. Se eliminó del código y de [.env.example](../.env.example).
- Las variables se guardan en `src/.env.local` (ignorado por Git) y en Vercel → Environment Variables.

---

## Políticas de acceso (RLS)

Políticas activadas en las tablas de la acción. El archivo ejecutable, por pasos y con las restricciones y los datos de prueba, es [docs/sql/avance8-supabase.sql](sql/avance8-supabase.sql). Aquí van las funciones y las políticas (pasos 4 y 5).

Cargos: 1 Coordinador de Despacho · 2 Conductor/a · 3 Jefe/a de Operaciones · 4 Supervisor/a de logística · 5 Administrador/a.

```sql
-- ---------------------------------------------------------------------
-- PASO 4 · Funciones auxiliares (quién es la persona de la sesión)
-- SECURITY DEFINER: leen USUARIOS y DESPACHOS sin abrir esas tablas.
-- ---------------------------------------------------------------------
create or replace function public.mi_perfil()
returns table (id_usuario integer, nombre text, id_cargo integer)
language sql stable security definer set search_path = public as $$
  select u.id_usuario::integer, u.nombre::text, u.id_cargo::integer
  from public.usuarios u
  where lower(u.correo) = lower(auth.jwt() ->> 'email')
    and u.estado::text = 'activo'
  limit 1
$$;

create or replace function public.mi_id_usuario()
returns integer language sql stable security definer set search_path = public as $$
  select id_usuario from public.mi_perfil()
$$;

create or replace function public.mi_cargo()
returns integer language sql stable security definer set search_path = public as $$
  select id_cargo from public.mi_perfil()
$$;

create or replace function public.es_despachador_de(p_id_despacho bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.despachos d
                 where d.id_despacho = p_id_despacho and d.id_despachador = public.mi_id_usuario())
$$;

create or replace function public.es_jefe_de(p_id_despacho bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.despachos d
                 where d.id_despacho = p_id_despacho and d.id_jefe_operaciones = public.mi_id_usuario())
$$;

create or replace function public.es_conductor_de(p_id_despacho bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.despachos d
                 join public.vehiculos v on v.id_vehiculo = d.id_vehiculo
                 where d.id_despacho = p_id_despacho and v.id_conductor = public.mi_id_usuario())
$$;

revoke execute on function public.mi_perfil(), public.mi_id_usuario(), public.mi_cargo(),
  public.es_despachador_de(bigint), public.es_jefe_de(bigint), public.es_conductor_de(bigint)
  from public, anon;
grant execute on function public.mi_perfil(), public.mi_id_usuario(), public.mi_cargo(),
  public.es_despachador_de(bigint), public.es_jefe_de(bigint), public.es_conductor_de(bigint)
  to authenticated;


-- ---------------------------------------------------------------------
-- PASO 5 · RLS activado y políticas (denegar por defecto)
-- Cargos: 1 Coordinador de Despacho · 2 Conductor · 3 Jefe de Operaciones
--         4 Supervisor de logística · 5 Administrador
-- Sin política = sin acceso. El rol anon (sin sesión) no tiene ninguna.
-- ---------------------------------------------------------------------
alter table public.imprevistos    enable row level security;
alter table public.notificaciones enable row level security;
alter table public.historial      enable row level security;
alter table public.despachos      enable row level security;
alter table public.usuarios       enable row level security;
alter table public.cargos         enable row level security;
alter table public.plantas        enable row level security;
alter table public.vehiculos      enable row level security;

revoke all on public.imprevistos, public.notificaciones, public.historial, public.despachos,
  public.usuarios, public.cargos, public.plantas, public.vehiculos from anon;

-- IMPREVISTOS · Consultar: todos los roles; el conductor solo los de su vehículo
drop policy if exists imprevistos_consultar on public.imprevistos;
create policy imprevistos_consultar on public.imprevistos
  for select to authenticated
  using (public.mi_cargo() in (1, 3, 4, 5)
         or (public.mi_cargo() = 2 and public.es_conductor_de(id_despacho)));

-- IMPREVISTOS · Crear: Coordinador de Despacho en sus despachos; Administrador en todos.
-- Siempre a nombre de quien inicia sesión y en estado «abierto».
drop policy if exists imprevistos_crear on public.imprevistos;
create policy imprevistos_crear on public.imprevistos
  for insert to authenticated
  with check (estado::text = 'abierto'
              and id_usuario_registra = public.mi_id_usuario()
              and (public.mi_cargo() = 5
                   or (public.mi_cargo() = 1 and public.es_despachador_de(id_despacho))));

-- IMPREVISTOS · Actualizar y dar de baja: solo filas abiertas o en proceso.
-- «cerrado» solo Jefe de Operaciones del despacho o Administrador;
-- «anulado» solo quien lo registró (Coordinador) o Administrador.
drop policy if exists imprevistos_actualizar on public.imprevistos;
create policy imprevistos_actualizar on public.imprevistos
  for update to authenticated
  using (estado::text in ('abierto', 'en_proceso')
         and (public.mi_cargo() in (1, 3, 4, 5)
              or (public.mi_cargo() = 2 and public.es_conductor_de(id_despacho))))
  with check (estado::text in ('abierto', 'en_proceso')
              or (estado::text = 'cerrado'
                  and (public.mi_cargo() = 5
                       or (public.mi_cargo() = 3 and public.es_jefe_de(id_despacho))))
              or (estado::text = 'anulado'
                  and id_usuario_anula = public.mi_id_usuario()
                  and (public.mi_cargo() = 5
                       or (public.mi_cargo() = 1 and id_usuario_registra = public.mi_id_usuario()))));

-- Solo se pueden modificar estas columnas; nadie puede borrar (la baja es lógica).
revoke update, delete on public.imprevistos from authenticated;
grant update (tipo, estado, descripcion_resolucion, fecha_resolucion,
              motivo_anulacion, fecha_anulacion, id_usuario_anula)
  on public.imprevistos to authenticated;

-- DESPACHOS · Consultar: igual que los imprevistos. Actualizar (solo estado): su Coordinador o Administrador.
drop policy if exists despachos_consultar on public.despachos;
create policy despachos_consultar on public.despachos
  for select to authenticated
  using (public.mi_cargo() in (1, 3, 4, 5)
         or (public.mi_cargo() = 2 and public.es_conductor_de(id_despacho)));

drop policy if exists despachos_actualizar_estado on public.despachos;
create policy despachos_actualizar_estado on public.despachos
  for update to authenticated
  using (public.mi_cargo() = 5 or (public.mi_cargo() = 1 and id_despachador = public.mi_id_usuario()))
  with check (public.mi_cargo() = 5 or (public.mi_cargo() = 1 and id_despachador = public.mi_id_usuario()));

revoke insert, update, delete on public.despachos from authenticated;
grant update (estado) on public.despachos to authenticated;

-- NOTIFICACIONES · se ven si se ve el imprevisto; las crea quien registró el imprevisto
drop policy if exists notificaciones_consultar on public.notificaciones;
create policy notificaciones_consultar on public.notificaciones
  for select to authenticated
  using (exists (select 1 from public.imprevistos i where i.id_imprevisto = notificaciones.id_imprevisto));

drop policy if exists notificaciones_crear on public.notificaciones;
create policy notificaciones_crear on public.notificaciones
  for insert to authenticated
  with check (exists (select 1 from public.imprevistos i
                      where i.id_imprevisto = notificaciones.id_imprevisto
                        and i.id_usuario_registra = public.mi_id_usuario()));

revoke update, delete on public.notificaciones from authenticated;

-- HISTORIAL · se ve si se ve el imprevisto; cada persona registra solo a su nombre; no se modifica ni borra
drop policy if exists historial_consultar on public.historial;
create policy historial_consultar on public.historial
  for select to authenticated
  using (exists (select 1 from public.imprevistos i where i.id_imprevisto = historial.id_imprevisto));

drop policy if exists historial_crear on public.historial;
create policy historial_crear on public.historial
  for insert to authenticated
  with check (id_usuario = public.mi_id_usuario()
              and exists (select 1 from public.imprevistos i where i.id_imprevisto = historial.id_imprevisto));

revoke update, delete on public.historial from authenticated;

-- USUARIOS · solo nombre y cargo (el correo y el teléfono no se exponen), y solo para cuentas con un rol activo
drop policy if exists usuarios_consultar on public.usuarios;
create policy usuarios_consultar on public.usuarios
  for select to authenticated using (public.mi_cargo() is not null);

revoke select, insert, update, delete on public.usuarios from authenticated;
grant select (id_usuario, nombre, id_cargo) on public.usuarios to authenticated;

-- Tablas de referencia: lectura solo para cuentas con un rol activo, sin escritura
drop policy if exists cargos_consultar on public.cargos;
create policy cargos_consultar on public.cargos for select to authenticated using (public.mi_cargo() is not null);
drop policy if exists plantas_consultar on public.plantas;
create policy plantas_consultar on public.plantas for select to authenticated using (public.mi_cargo() is not null);
drop policy if exists vehiculos_consultar on public.vehiculos;
create policy vehiculos_consultar on public.vehiculos for select to authenticated using (public.mi_cargo() is not null);

revoke insert, update, delete on public.cargos, public.plantas, public.vehiculos from authenticated;


```

---

## Pruebas de rotura

Ejecutadas con dos cuentas de roles distintos: **Coordinador de Despacho** y **Jefe/a de Operaciones**. Para las pruebas 2 y 3 se usa el despacho ficticio **1004**, que no pertenece a ninguna de las dos cuentas (paso 6 del SQL). Las marcadas con ✅ ya se verificaron; las marcadas con ⏳ quedan con el resultado esperado hasta ejecutarlas en Vercel y grabarlas en el video.

| Prueba | Resultado | Minuto del video |
|---|---|---|
| **1. Acceder a una dirección interna sin haber iniciado sesión:** abrir `/imprevistos`, `/imprevistos/1` y `/imprevistos/nuevo` en una ventana de incógnito, y llamar a `GET /api/imprevistos` | ✅ En local (servidor de producción de Next.js): las tres pantallas responden 307 y redirigen a `/login?next=…`. `GET`, `POST` y `PATCH` sobre `/api/imprevistos` y `GET /api/despachos` responden **401** «Tu sesión no está iniciada o expiró. Inicia sesión para continuar.» sin mostrar datos. ⏳ Repetir en Vercel | ⏳ |
| **2. Solicitar el registro de otro usuario modificando el identificador:** con la cuenta de Coordinador, abrir `/imprevistos/<id del imprevisto del despacho 1004>` e intentar anularlo; con la cuenta de Jefe/a, intentar cerrarlo | Esperado: el Coordinador puede **consultarlo** (la matriz le permite ver todos), pero la pantalla no ofrece «Anular» y, si se envía la anulación por la API, responde **403** «Tu rol no permite anular este imprevisto: solo quien lo registró puede anularlo mientras está abierto.». El Jefe/a recibe **403** al cerrarlo, porque no supervisa ese despacho. ⏳ | ⏳ |
| **3. Ejecutar una acción no permitida para el rol sin usar la interfaz:** con la sesión de Jefe/a, desde la consola del navegador, `fetch('/api/imprevistos', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id_despacho:1001, tipo:'retraso', descripcion:'Prueba de rotura'})})`. También, con la clave pública y su sesión, intentar `DELETE` directo sobre la tabla `imprevistos` de Supabase | Esperado: **403** «Tu rol no permite registrar imprevistos.» y no se guarda nada. El `DELETE` directo es rechazado por la base de datos, porque nadie tiene el privilegio y no existe una política de borrado. ⏳ | ⏳ |
| **4. Revisar el repositorio, incluido su historial, en busca de credenciales expuestas** | ✅ Se revisaron los **74 commits** de todas las ramas con `git log --all -p`. No hay archivos `.env` versionados, ni tokens JWT (`eyJ…`), ni claves de Supabase (`sb_secret_…`, `sb_publishable_…`), ni la URL del proyecto. `.env.example` nunca tuvo valores. `git check-ignore` confirma que `.env` y `src/.env.local` están ignorados. Además, la clave `service_role` ya no se usa en el código | ⏳ |

**Video:** [carpeta en Google Drive](https://drive.google.com/drive/folders/1p0eljQNjPvJON0yX9kPhgGzzr6emPcjJ?usp=sharing) (2 a 3 minutos, con captura de pantalla y narración, mostrando estas pruebas con las dos cuentas). Va enlazado también desde el [README](../Readme.md).
