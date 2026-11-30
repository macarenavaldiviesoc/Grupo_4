-- =====================================================================
-- Avance 8 · Robustecimiento y seguridad sobre IMPREVISTOS
-- Ejecutar en Supabase → SQL Editor, UN PASO A LA VEZ (cada bloque por separado).
-- Todos los datos son ficticios. No incluir aquí correos ni claves reales.
-- =====================================================================


-- ---------------------------------------------------------------------
-- PASO 0 · Diagnóstico (solo lectura). Revisar tipos de columnas.
-- ---------------------------------------------------------------------
select table_name, column_name, data_type, udt_name, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('imprevistos', 'despachos', 'usuarios', 'historial', 'notificaciones', 'cargos')
order by table_name, ordinal_position;

-- Si imprevistos.estado aparece con un udt_name distinto de text/varchar
-- (es decir, es un tipo ENUM), ejecutar ANTES del paso 2, reemplazando el nombre:
-- alter type <nombre_del_tipo_enum> add value if not exists 'anulado';


-- ---------------------------------------------------------------------
-- PASO 1 · Columnas para el cierre y la baja lógica (anulación con motivo)
-- ---------------------------------------------------------------------
alter table public.imprevistos
  add column if not exists descripcion_resolucion text,
  add column if not exists fecha_resolucion timestamptz,
  add column if not exists motivo_anulacion text,
  add column if not exists fecha_anulacion timestamptz,
  add column if not exists id_usuario_anula bigint references public.usuarios (id_usuario);


-- ---------------------------------------------------------------------
-- PASO 2 · Tercera capa de validación: restricciones en la base de datos
-- (NOT VALID: se aplican a todo registro nuevo o modificado, sin fallar por
-- datos de prueba antiguos).
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  -- Se reemplazan las restricciones CHECK previas sobre estado y tipo
  for r in
    select conname from pg_constraint
    where conrelid = 'public.imprevistos'::regclass and contype = 'c'
      and (pg_get_constraintdef(oid) ilike '%estado%' or pg_get_constraintdef(oid) ilike '%tipo%')
  loop
    execute format('alter table public.imprevistos drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.imprevistos
  alter column id_despacho set not null,
  alter column id_usuario_registra set not null,
  alter column tipo set not null,
  alter column descripcion set not null,
  alter column estado set not null,
  alter column estado set default 'abierto';

alter table public.imprevistos
  add constraint imprevistos_tipo_check
    check (tipo::text in ('carga_no_lista', 'retraso', 'camion_en_espera')) not valid,
  add constraint imprevistos_estado_check
    check (estado::text in ('abierto', 'en_proceso', 'resuelto', 'cerrado', 'anulado')) not valid,
  add constraint imprevistos_descripcion_check
    check (char_length(btrim(descripcion)) between 3 and 500
           and descripcion ~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ[:space:].,;:¿?¡!()/''"%°#+-]+$') not valid,
  add constraint imprevistos_cierre_check
    check (estado::text <> 'cerrado'
           or (descripcion_resolucion is not null
               and char_length(btrim(descripcion_resolucion)) between 10 and 500
               and fecha_resolucion is not null)) not valid,
  add constraint imprevistos_anulacion_check
    check (estado::text <> 'anulado'
           or (motivo_anulacion is not null
               and char_length(btrim(motivo_anulacion)) between 10 and 300
               and fecha_anulacion is not null)) not valid;


-- ---------------------------------------------------------------------
-- PASO 3 · Roles: los cinco cargos de la matriz de permisos
-- ---------------------------------------------------------------------
update public.cargos set nombre_cargo = 'Coordinador de Despacho' where id_cargo = 1;

insert into public.cargos (id_cargo, nombre_cargo, descripcion) values
  (4, 'Supervisor de logística', 'Consulta todos los imprevistos y ajusta su clasificación; no opera ni cierra'),
  (5, 'Administrador', 'Gestiona roles, usuarios y reglas; puede anular con motivo')
on conflict (id_cargo) do nothing;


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


-- ---------------------------------------------------------------------
-- PASO 6 · Datos ficticios para las pruebas de rotura: un despacho (1004)
-- que NO pertenece a las cuentas de prueba, con un imprevisto abierto.
-- ---------------------------------------------------------------------
insert into public.usuarios (id_usuario, nombre, correo, id_cargo, estado) values
  (9001, 'Coordinador de Despacho 2 (ficticio)', 'coordinador2.ficticio@ejemplo.test', 1, 'activo'),
  (9002, 'Jefe de Operaciones 2 (ficticio)',     'jefe2.ficticio@ejemplo.test',        3, 'activo')
on conflict (id_usuario) do nothing;

insert into public.despachos (id_despacho, id_cliente, id_planta, id_vehiculo, id_despachador,
                              id_jefe_operaciones, origen, destino, fecha_programada, estado)
select 1004, id_cliente, id_planta, id_vehiculo, 9001, 9002, origen,
       'Despacho de prueba de permisos', now(), 'en_curso'
from public.despachos where id_despacho = 1003
on conflict (id_despacho) do nothing;

insert into public.imprevistos (id_despacho, id_usuario_registra, tipo, descripcion, estado)
select 1004, 9001, 'retraso', 'Imprevisto ficticio para las pruebas de rotura de permisos.', 'abierto'
where not exists (select 1 from public.imprevistos where id_despacho = 1004);


-- ---------------------------------------------------------------------
-- PASO 7 · Vincular las dos cuentas de prueba (después de crearlas en
-- Authentication → Users → Add user, con «Auto Confirm User»).
-- Reemplazar los textos entre < > SOLO en el editor; no guardarlos en el repositorio.
-- ---------------------------------------------------------------------
-- Ver quién es el Coordinador y el Jefe de los despachos 1001 a 1003:
select id_despacho, id_despachador, id_jefe_operaciones from public.despachos order by id_despacho;

-- update public.usuarios set correo = '<correo de la cuenta Coordinador>', estado = 'activo'
--   where id_usuario = <id_despachador de 1001>;
-- update public.usuarios set correo = '<correo de la cuenta Jefe de Operaciones>', estado = 'activo'
--   where id_usuario = <id_jefe_operaciones de 1001>;


-- ---------------------------------------------------------------------
-- PASO 8 · Verificación (solo lectura)
-- ---------------------------------------------------------------------
select relname as tabla, relrowsecurity as rls_activado
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('imprevistos', 'notificaciones', 'historial', 'despachos',
                  'usuarios', 'cargos', 'plantas', 'vehiculos')
order by relname;

select tablename, policyname, cmd, roles
from pg_policies where schemaname = 'public' order by tablename, policyname;
