# Estados unificados · cambios para aplicar en VS Code (rama dev)

Hechos sobre `dev` en el commit `c538826` («Avance 9, parte 2»). Compila sin errores (`tsc --noEmit` y `next build`).

## Opción A · Aplicar el parche (un paso)
Copia `estados-unificados.patch` a la raíz del repo `Grupo_4` y, en la terminal de VS Code:

```
git apply --ignore-whitespace estados-unificados.patch
```

Luego borra el `.patch` y revisa los cambios en la pestaña *Source Control*.

## Opción B · Reemplazar archivos
Copia el contenido de `archivos/` sobre la raíz del repo (misma estructura de carpetas) y acepta reemplazar.

## Qué cambia

**Nombres de estado (uno solo por estado, en todas las pantallas)**

| Objeto | Valor BD | Antes (según pantalla) | Ahora |
|---|---|---|---|
| Imprevisto | `abierto` | Abierto / Creado / En espera | **Abierto** |
| Imprevisto | `en_proceso` | En proceso / En revisión | **En proceso** |
| Imprevisto | `resuelto`, `cerrado` | Resuelto / Cerrado / Finalizado | **Finalizado** |
| Imprevisto | `anulado` | Anulado | **Anulado** |
| Despacho | `programado` | Programado | **Programado** |
| Despacho | `en_curso` | En curso | **En curso** |
| Despacho | `con_imprevisto` | En revisión | **Con imprevisto** |
| Despacho | `completado` | Resuelto | **Completado** |
| Despacho | `cancelado` | Cancelado | **Cancelado** |

- `lib/imprevistos.ts`: única fuente de nombres (`ESTADOS_IMPREVISTO`, `ESTADOS_DESPACHO`, `FILTROS_P5`, nuevo `FILTROS_ESTADO_IMPREVISTO`) y nueva `claseEstado()`. Se elimina `getEstadoP5Label`.
- Se eliminan las 3 funciones `clasePill…` repetidas en los componentes; todos usan `claseEstado()`.
- Las líneas de tiempo de P5 (Coordinador, Supervisor y Conductor) dicen «Abierto → En proceso → Finalizado».
- `DetalleImprevisto` y `ListadoImprevistos` usan el mismo distintivo (`figma-pill`) que el resto; el filtro ya no repite «Finalizado».
- `docs/pruebas.md` (C4, fila alternativa): «En revisión» → «Con imprevisto».

**Colores**
- Solo los distintivos de estado tienen color (ámbar = requiere atención, azul = en marcha, violeta = programado, verde = terminado, rojo = anulado/cancelado).
- El botón «Anular» (`.btn-danger`) pasa a gris oscuro como los demás botones.
- Se mantienen en rojo los mensajes de error y el aviso «Fallido» (no son botones).
- Antes, la pantalla «Estado del despacho» mostraba todos los estados con el mismo estilo gris; ahora cada estado tiene su color.

**No incluido**
- «Contactar soporte»: la app no tiene ese botón (solo aparecía en la maqueta generada por el plugin), así que no hay nada que mover.
