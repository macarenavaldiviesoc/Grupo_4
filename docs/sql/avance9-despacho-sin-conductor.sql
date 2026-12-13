-- =====================================================================
-- Avance 9 · Despacho de prueba sin conductor asignado (fila 2 de C5 en
-- docs/pruebas.md). Datos FICTICIOS.
--
-- Crea un camión sin conductor (patente SIN-COND-01) y el despacho 1005,
-- en curso, del mismo Coordinador de Despacho y Jefe/a de Operaciones que el
-- despacho 1001. Así la cuenta de prueba del Coordinador lo ve en «Buscar
-- despacho» y, al registrar un imprevisto, solo se avisa al Jefe/a.
--
-- Ejecutar una vez en Supabase → SQL Editor (base publicada o instancia
-- nueva, después de src/supabase/datos-prueba.sql). Se puede repetir: no
-- duplica filas.
-- =====================================================================

insert into public.vehiculos (patente, tipo_camion, capacidad_kg, id_empresa, estado, id_conductor)
select 'SIN-COND-01', 'Camión de prueba sin conductor (ficticio)', 20000, v.id_empresa, 'disponible', null
from public.despachos d
join public.vehiculos v on v.id_vehiculo = d.id_vehiculo
where d.id_despacho = 1001
on conflict (patente) do nothing;

insert into public.despachos (id_despacho, id_planta, id_cliente, id_vehiculo, id_despachador,
                              id_jefe_operaciones, origen, destino, fecha_programada, estado)
select 1005, d.id_planta, d.id_cliente,
       (select id_vehiculo from public.vehiculos where patente = 'SIN-COND-01'),
       d.id_despachador, d.id_jefe_operaciones, d.origen,
       'Despacho de prueba sin conductor (ficticio)', now(), 'en_curso'
from public.despachos d
where d.id_despacho = 1001
on conflict (id_despacho) do nothing;

-- Verificación (solo lectura): debe mostrar el despacho 1005 con id_conductor vacío
select d.id_despacho, d.estado, v.patente, v.id_conductor
from public.despachos d
join public.vehiculos v on v.id_vehiculo = d.id_vehiculo
where d.id_despacho = 1005;
