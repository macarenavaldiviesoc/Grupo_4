-- =====================================================================
-- Datos de prueba mínimos · Gestión de imprevistos en despachos (Equipo 4)
--
-- Para una instancia NUEVA de Supabase, después de src/supabase/esquema.sql.
-- Todos los datos son FICTICIOS: nombres, direcciones y correos
-- @ejemplo.test no corresponden a personas ni empresas reales. No agregar aquí
-- correos ni claves reales (las cuentas reales se vinculan en el paso 7 de
-- docs/sql/avance8-supabase.sql, solo en el editor de Supabase).
--
-- Deja lo que la app necesita para funcionar: los 5 cargos de la matriz de
-- permisos, un Coordinador de Despacho, un Conductor/a y un Jefe/a de
-- Operaciones, y 3 despachos en curso (1001 a 1003) con planta y camión.
-- Se puede ejecutar más de una vez: no duplica filas.
-- =====================================================================

-- Cargos (los mismos ids que usa src/lib/permisos.ts → CARGO)
insert into public.cargos (id_cargo, nombre_cargo, descripcion) values
  (1, 'Coordinador de Despacho', 'Registra imprevistos de los despachos a su cargo'),
  (2, 'Conductor', 'Recibe los avisos de los despachos que tiene asignados'),
  (3, 'Jefe de Operaciones', 'Revisa y cierra los imprevistos de los despachos que supervisa'),
  (4, 'Supervisor de logística', 'Consulta todos los imprevistos y ajusta su clasificación; no opera ni cierra'),
  (5, 'Administrador', 'Gestiona roles, usuarios y reglas; puede anular con motivo')
on conflict (id_cargo) do nothing;

-- Usuarios ficticios (en el paso 7 de avance8-supabase.sql se reemplaza el
-- correo por el de las cuentas creadas en Authentication)
insert into public.usuarios (id_usuario, nombre, correo, id_cargo, estado) values
  (101, 'Coordinador de Despacho (ficticio)', 'coordinador.ficticio@ejemplo.test', 1, 'activo'),
  (102, 'Conductor (ficticio)',               'conductor.ficticio@ejemplo.test',   2, 'activo'),
  (103, 'Jefe de Operaciones (ficticio)',     'jefe.ficticio@ejemplo.test',        3, 'activo')
on conflict (id_usuario) do nothing;

insert into public.empresas_transporte (id_empresa, nombre, tipo, contacto) values
  (1, 'Transportes de Prueba (ficticia)', 'externo', 'Jefe de flota (ficticio)')
on conflict (id_empresa) do nothing;

insert into public.plantas (id_planta, nombre_planta, direccion) values
  (1, 'Planta Norte',  'Dirección ficticia 100'),
  (2, 'Planta Sur',    'Dirección ficticia 200'),
  (3, 'Planta Centro', 'Dirección ficticia 300')
on conflict (id_planta) do nothing;

-- Camiones con el conductor ficticio asignado (el aviso al Conductor/a sale de aquí)
insert into public.vehiculos (id_vehiculo, patente, tipo_camion, capacidad_kg, id_empresa, estado, id_conductor) values
  (1, 'JK-LP-82', 'Camión de residuos peligrosos', 20000, 1, 'en_ruta', 102),
  (2, 'BZ-XD-39', 'Camión de carga general',       25000, 1, 'en_ruta', 102),
  (3, 'PR-TT-17', 'Camión de carga general',       25000, 1, 'en_ruta', 102)
on conflict (id_vehiculo) do nothing;

-- Despachos en curso del Coordinador ficticio, supervisados por el Jefe ficticio
insert into public.despachos (id_despacho, id_planta, id_vehiculo, id_despachador, id_jefe_operaciones,
                              origen, destino, fecha_programada, estado) values
  (1001, 1, 1, 101, 103, 'Planta Norte',  'Destino de prueba (ficticio)', now(), 'en_curso'),
  (1002, 2, 2, 101, 103, 'Planta Sur',    'Destino de prueba (ficticio)', now(), 'en_curso'),
  (1003, 3, 3, 101, 103, 'Planta Centro', 'Destino de prueba (ficticio)', now(), 'en_curso')
on conflict (id_despacho) do nothing;

-- Como los ids se escribieron a mano, se adelantan los contadores para que los
-- próximos registros creados por la app no choquen con estos.
select setval(pg_get_serial_sequence('public.cargos', 'id_cargo'),                 (select max(id_cargo) from public.cargos));
select setval(pg_get_serial_sequence('public.usuarios', 'id_usuario'),             (select max(id_usuario) from public.usuarios));
select setval(pg_get_serial_sequence('public.empresas_transporte', 'id_empresa'),  (select max(id_empresa) from public.empresas_transporte));
select setval(pg_get_serial_sequence('public.plantas', 'id_planta'),               (select max(id_planta) from public.plantas));
select setval(pg_get_serial_sequence('public.vehiculos', 'id_vehiculo'),           (select max(id_vehiculo) from public.vehiculos));
select setval(pg_get_serial_sequence('public.despachos', 'id_despacho'),           (select max(id_despacho) from public.despachos));
