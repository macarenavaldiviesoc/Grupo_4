# Prototipo navegable · Gestión de imprevistos en despachos mineros

Enlace: https://www.figma.com/design/LsDxkm3a9WNEiHiWuEvOw0/Entrega-4--copia-?node-id=95-2

## Sistema mínimo (A2)

Texto: 20 px (títulos) y 14 px (contenido), color #1C1F23 · Acción: azul
oscuro #1F3A4D, botones de 44 px de alto con esquinas redondeadas · Éxito:
verde #2F6B4F (folio y estado del aviso) · Alerta: fondo rosado #E8CECE
(mensaje de error) o #F4E6E6 (fila de aviso fallido), texto y borde en rojo
#9A2B2B · Espaciado: 8 px

*Colores actualizados el 13-12-2026 con el diseño nuevo de Figma (antes: texto
#212121, botones #404040 y rojo #891212). Los contrastes medidos están en
[etica.md](etica.md), sección B3.*

## Mapa de navegación (A3)

```mermaid
flowchart TD
    P0["P0 · Inicio de sesión"]
    P1["P1 · Buscar despacho (HU-02)"]
    P2["P2 · Registrar imprevisto (HU-01)"]
    P3["P3 · Falta un dato (HU-01)"]
    P3d["P3 · Descripción no válida (HU-01)"]
    P4["P4 · Folio y avisos (HU-01, 03-05)"]
    P4b["P4b · Envío fallido (HU-05)"]
    P1v["P1 vacío · No hay despachos en curso"]
    P2c["P2 carga · Registrando…"]

    P0 -- Ingresar --> P1
    P1 -- Búsqueda sin resultados --> P1v
    P1v -- Buscar de nuevo --> P1
    P1 -- Seleccionar despacho --> P2
    P2 -- Confirmar --> P2c
    P2c -- Avisos enviados --> P4
    P2 -- Falta el tipo --> P3
    P3 -- Volver --> P2
    P2 -- Descripción con HTML o símbolos --> P3d
    P3d -- Corregir y confirmar --> P2
    P2 -- Volver --> P1
    P2c -- Sin conexión --> P4b
    P4 -- Volver a despachos --> P1
    P4b -- Volver a despachos --> P1
```

Caminos alternativos: 1) falta el tipo de imprevisto (P2 → P3 → P2, criterio
del Avance 4) 2) sin conexión / envío fallido (P2 → P2 carga → P4b)
3) descripción con HTML o símbolos no permitidos (P2 → P3 descripción no válida
→ P2; captura en [p3-descripcion-no-valida.png](capturas/p3-descripcion-no-valida.png))

**Corrección según la retroalimentación (22-11-2026):**
- El mapa decía que P2 tenía «Cancelar», pero en la pantalla solo existe
  «Volver», que lleva a P1. Se corrigió el mapa para que coincida con la pantalla.
- Se agregaron dos estados que faltaban: **P1 vacío** (la búsqueda no encuentra
  despachos en curso en esa planta: «No hay despachos en curso en esta planta»)
  y **P2 carga** (al tocar Confirmar: «Enviando avisos…», con el botón
  desactivado para no enviar dos veces).
- **Actualización (23-11-2026): P1 vacío, P2 carga y P4b ya están creadas en
  Figma.** Capturas en [docs/capturas/](capturas/):
  [p1-vacio.jpg](capturas/p1-vacio.jpg), [p2-carga.jpg](capturas/p2-carga.jpg) y
  [p4b-envio-fallido.png](capturas/p4b-envio-fallido.png). En la misma carpeta
  están las pantallas principales: [P1](capturas/p1-lista-despachos.jpg) y
  [P4](capturas/p4-folio-y-avisos.png).
- Al hacer clic en «Seleccionar despacho» el prototipo no avanzaba.
  **Actualización (23-11-2026):** los botones ya están conectados y el recorrido
  avanza al hacer clic en el modo de presentación de Figma. Pendiente: probar el
  enlace en una ventana de incógnito para confirmar que abre sin iniciar sesión.
- **P0 · Inicio de sesión** es la pantalla con la que comienza la app en el
  prototipo ([p0-inicio-sesion.jpg](capturas/p0-inicio-sesion.jpg)). En el
  camino delgado del Avance 7 la PoC no la incluía; **desde el Avance 8 la
  aplicación publicada sí tiene inicio de sesión** con Supabase Auth (ver
  [permisos.md](permisos.md)).
- **Se quitó «← Volver» de P4 y P4b (23-11-2026).** En la prueba de la PoC en
  Vercel se detectó que ese botón regresaba a P2 con los datos aún escritos y, al
  confirmar de nuevo, se guardaba un imprevisto duplicado con otro folio. La PoC
  lo quitó (commit `29b1e9e`, ver [arquitectura.md](arquitectura.md), «Qué ve la
  persona si algo falla», punto 4) y el prototipo se ajusta para coincidir: desde
  P4 y P4b solo se sale con «Volver a despachos», que limpia el formulario y
  vuelve a P1.
- **Textos de los avisos (Avance 9, decisión A2).** Como la app no envía
  correos, en P2 «Se avisará por correo a:» pasó a ser «Al confirmar, el aviso
  quedará pendiente para:», y P2 carga muestra «Registrando…» en vez de
  «Enviando avisos…». En P4 cada aviso aparece como «Pendiente», con la nota «El
  envío automático de correos aún no está disponible en esta fase. Avisa
  directamente al destinatario.». P4b («Fallido» y «Reintentar») ya no aparece
  en la app. **Pendiente en Figma:** ajustar P2, P2 carga y P4, y eliminar P4b.
- **Capturas actualizadas (13-12-2026).** Las capturas de
  [docs/capturas/](capturas/) se exportaron de nuevo desde la versión final de
  Figma (mismo archivo y nodo), con el diseño nuevo: P0 (p. 1 del PDF), P1
  (p. 33), mensaje de error de P1 (p. 30), P1 vacío (p. 35), P2 carga (p. 44),
  P3 descripción no válida (p. 42), P4 (p. 46) y P4b (p. 47). Muestran Figma tal
  como está hoy, así que P2 carga todavía dice «Enviando avisos…», P4 muestra
  los avisos como «En camino» y P4b como «Con incidencia», textos que no
  coinciden con la app. Cuando se corrija Figma hay que exportarlas otra vez.
  La nota de accesibilidad ([nota-accesibilidad.png](capturas/nota-accesibilidad.png))
  no se cambió porque su contenido en Figma sigue siendo el del 23-11-2026.

## Registro de decisiones (A5)

| Pantalla | Historia | Criterio que verifica | Simulado | Funcional |
|---|---|---|---|---|
| P0 · Inicio de sesión | — (sin historia de usuario) | Solo una cuenta de Coordinador de Despacho entra a la app | Validación de usuario y clave, recuperar contraseña | Ingresar, navegación a P1 |
| P1 · Buscar despacho | HU-02 | Se elige un despacho en curso antes de registrar | Lista de despachos de ejemplo | Búsqueda, selección, navegación a P2 |
| P1 vacío | HU-02 (estado vacío) | Si la búsqueda no encuentra nada, se dice por qué y no queda una lista en blanco | Resultado de búsqueda vacío | Mensaje «No hay despachos en curso en esta planta», Buscar de nuevo |
| P2 · Registrar imprevisto | HU-01 | Tipo y descripción obligatorios | Envío real de la notificación | Validación del tipo, Confirmar, Volver |
| P2 carga | HU-01 (estado de carga) | Al confirmar, la persona ve que el registro está en curso | Tiempo de guardado | Aviso «Registrando…» (antes «Enviando avisos…»), botón Confirmar desactivado |
| P3 · Falta un dato | HU-01 (alternativo) | Se indica el campo faltante sin perder los datos | — | Mensaje de error, descripción se conserva, Volver |
| P3 · Descripción no válida | HU-01 (alternativo) | Se rechaza la descripción con HTML o símbolos no permitidos, sin perder lo escrito | — | Campo marcado en rojo, mensaje «La descripción solo puede contener texto, números y signos de puntuación básicos», Volver, Confirmar |
| P4 · Folio y avisos | HU-01, 03-05 | Folio visible y estado de cada aviso | Folio y estado de envío | Volver a despachos |
| P4b · Envío fallido | HU-05 (alternativo) | Estado "Fallido" visible junto al destinatario | Folio y estado de envío | Reintentar, Volver a despachos |
