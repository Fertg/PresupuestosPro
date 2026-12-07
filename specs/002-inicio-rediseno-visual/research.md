# Research: Página de inicio y rediseño visual

**Feature**: [spec.md](spec.md) · **Plan**: [plan.md](plan.md) · **Fecha**: 2026-10-05

Stack, convenciones y estructura heredados sin cambios de
[001/plan.md](../001-presupuestos-pdf-freelance/plan.md) y
[001/research.md](../001-presupuestos-pdf-freelance/research.md). Aquí solo se recogen las
decisiones nuevas de esta funcionalidad.

---

## R0. Correspondencia de rutas indicadas con el proyecto real

- **Decisión**: la instrucción del plan mencionaba `public/`, `public/css/estilos.css`,
  `src/services/plantillas/presupuesto.html` y `specs/001-presupuestospro-v0/`. Ninguna existe:
  el proyecto (spec 001) es una web estática sin servidor. Se aplica la misma intención a sus
  equivalentes reales:

  | Indicado | Real | Motivo |
  |---|---|---|
  | `specs/001-presupuestospro-v0/` | `specs/001-presupuestos-pdf-freelance/` | Único spec 001 existente |
  | `public/` | `web/` | Carpeta que se publica (001/plan, *Structure Decision*) |
  | `public/css/estilos.css` | `web/estilos.css` | Hoja de estilos única existente |
  | `src/services/plantillas/presupuesto.html` | `web/js/pdf.js` (`construirDocumento`) | El PDF se genera en el navegador con pdfmake a partir de una definición JS; no hay plantilla HTML ni servidor |

- **Rationale**: respetar el stack de 001 (sin backend) es requisito explícito de la
  instrucción; crear `public/` o una plantilla HTML sería cambiar la estructura.
- **Alternativas descartadas**: crear las rutas indicadas (rompe la estructura de 001 y
  obligaría a un servidor para la plantilla HTML).

## R1. Rutas: dónde vive la página de inicio

- **Decisión**: `#/` pasa a ser **Inicio**; la lista de presupuestos se mueve a
  `#/presupuestos`. El editor (`#/presupuesto/…`) marca «Presupuestos» en la navegación.
  Una dirección desconocida sigue redirigiendo a `#/` (ahora Inicio).
- **Rationale**: «raíz del servidor» = abrir la web sin `#` → `location.hash` vacío → `#/`
  (comportamiento actual de `pintarRuta`). Los marcadores antiguos a `#/` llevan a Inicio, desde
  donde la lista está a una pulsación (caso límite de la spec).
- **Alternativas descartadas**: un `inicio.html` separado (rompe la página única y el aviso de
  cambios sin guardar); mantener la lista en `#/` y poner Inicio en `#/inicio` (no cumple FR-001).

## R2. Cálculo del estado Vigente/Caducado

- **Decisión**: nuevo módulo de lógica pura `web/js/logica/estado.js` con:
  - `DIAS_VALIDEZ = 30` (pasa a ser la única definición; `editor.js` y `pdf.js` la importan en
    lugar de declarar su propia copia — mismo valor, cero cambio de comportamiento).
  - `fechaValidez(fechaEmisionISO)` → `sumarDias(fechaEmision, DIAS_VALIDEZ)`.
  - `estadoPresupuesto(presupuesto, hoyISO)` → `"vigente"` si `hoyISO <= fechaValidez`,
    `"caducado"` si es posterior (comparación de cadenas `AAAA-MM-DD`, válida y sin zona horaria).
  - `resumirPresupuestos(presupuestos, hoyISO)` → `{ total, vigentes, caducados }`.
  - `hoyISO` lo aporta la pantalla con la función ya existente `hoyISO()` de `almacen.js`.
- **Rationale**: sigue la convención de 001 (lógica sin navegador en `logica/`, probada con
  `node --test`); no guarda nada (FR-012, FR-022). El caso «vence hoy = Vigente» queda cubierto
  por el `<=`.
- **Alternativas descartadas**: calcularlo dentro de cada pantalla (duplicaría la regla entre
  inicio, lista y editor y no sería probable automáticamente).

## R3. Tipografía Roboto en la app sin nuevas dependencias

- **Decisión**: extraer **una sola vez** `Roboto-Regular.ttf` y `Roboto-Medium.ttf` (≈ 154 KB
  cada una) del `web/vendor/vfs_fonts.js` ya incluido y guardarlas en `web/fuentes/`. Declararlas
  con `@font-face` (`font-weight: 400` y `500`, `font-display: swap`). La «negrita» de la app usa
  el peso 500, el mismo que pdfmake usa para `bold` en el PDF. La extracción y su origen se
  documentan en `web/vendor/LEEME.txt`.
- **Rationale**: es exactamente la fuente que ya usa el PDF (aclaración Roboto en ambos), sin
  internet ni librería nueva. No se incluyen las cursivas: la interfaz no las usa.
- **Alternativas descartadas**: Google Fonts (servicio externo, rompe el funcionamiento sin
  conexión y FR-029 de 001); `local("Roboto")` (no existe en iOS/Windows por defecto); cargar
  `vfs_fonts.js` (≈ 800 KB) en el arranque para crear la fuente en tiempo de ejecución (empeora la
  primera carga, objetivo < 2 s de 001).
- **Impacto en rendimiento**: ≈ 310 KB más en la primera visita, en caché después; con `swap` el
  texto se ve desde el primer momento con la fuente del sistema.

## R4. Paleta definida en un único lugar, también para el PDF

- **Decisión**: todos los colores, tamaños, pesos, espacios y radios se definen como
  variables CSS en `:root` de `web/estilos.css` (ver
  [contracts/sistema-visual.md](contracts/sistema-visual.md)). `pdf.js` **lee esas mismas
  variables** al generar el documento con
  `getComputedStyle(document.documentElement).getPropertyValue("--color-…")` y las pasa a
  pdfmake (que acepta colores `#rrggbb`).
- **Rationale**: cumple FR-014 y SC-009 literalmente (cambiar un color en un único sitio cambia
  app y PDF) sin herramientas de compilación. El PDF ya se genera en el navegador con la página
  cargada, así que las variables siempre están disponibles.
- **Requisito**: las variables de color usadas por el PDF se escriben en hexadecimal de 6 cifras
  (no `rgb()`, `oklch()` ni `color-mix()`), porque pdfmake no entiende otros formatos.
- **Alternativas descartadas**: copiar los colores en `pdf.js` (dos fuentes de verdad, como hoy
  con `COLOR_SUAVE`); un `paleta.js` importado por CSS (CSS no puede importar JS sin compilación).

## R5. Paleta propuesta (sobria, contraste AA)

- **Decisión**: un azul marino como color principal, neutros grises fríos y colores de estado
  con fondo claro + texto oscuro del mismo tono. Valores concretos en
  [contracts/sistema-visual.md](contracts/sistema-visual.md). Todos los pares texto/fondo
  cumplen contraste ≥ 4,5:1 (AA texto normal).
- **Estados**: cada etiqueta lleva **texto** («Vigente», «Caducado»…) además del color, así
  que se distinguen en escala de grises y para personas con daltonismo (SC-004). Se definen los
  seis estilos (Borrador, Vigente, Enviado, Aceptado, Rechazado, Caducado) por FR-012a; solo
  Vigente y Caducado se usan.
- **Alternativas descartadas**: modo oscuro o temas (fuera de alcance, supuesto de la spec).

## R6. Escalas tipográfica y de espaciado

- **Decisión**: escala de espacios de base 4 px (`--espacio-1` 4 px … `--espacio-8` 48 px) y
  escala de tamaños (`--texto-xs` 0,75 rem … `--texto-2xl` 1,75 rem). Las variables antiguas
  (`--espacio`, `--espacio-peq`) se sustituyen en toda la hoja; no quedan valores sueltos en px
  salvo bordes de 1 px.
- **Rationale**: FR-015 (espaciado uniforme) y FR-013 (escala consistente) comprobables
  revisando que la hoja solo usa variables.

## R7. Navegación inferior con 5 accesos desde 320 px

- **Decisión**: se mantiene la barra fija inferior/superior ya existente en 001 y se añade
  **Inicio** como primer acceso. En móvil cada acceso ocupa 1/5 del ancho y muestra un **icono
  SVG en línea** (dibujado en `index.html`, sin librería) sobre una etiqueta de `--texto-xs`.
  Desde 768 px: barra superior, solo texto, con el nombre «PresupuestosPro» a la izquierda.
  Zona de pulsación ≥ 48 px de alto. `main` conserva el relleno inferior igual al alto de la
  barra más el área segura del iPhone (`env(safe-area-inset-bottom)`), para no tapar contenido.
- **Rationale**: 5 etiquetas solo de texto no caben con holgura a 320 px («Presupuestos» es la
  más larga); el icono permite reducir la etiqueta sin perder claridad. Los iconos son 5 trazados
  SVG simples: no es una dependencia.
- **Riesgo**: si «Presupuestos» no cabe a 320 px, se reduce el espaciado entre letras de esa
  etiqueta; se verifica en quickstart (V2).
- **Alternativas descartadas**: menú hamburguesa (rechazado en la aclaración); librería de iconos.

## R8. Rediseño del PDF

- **Decisión** (solo presentación, mismos datos; ver
  [contracts/pantallas.md §PDF](contracts/pantallas.md#pdf)):
  - Cabecera: logo o nombre del emisor a la izquierda; a la derecha «PRESUPUESTO» en color
    principal, número, fecha y validez. Debajo, una línea fina en color principal.
  - Bloques «Emisor» y «Cliente» con rótulo pequeño en mayúsculas y gris (sustituye «Para:»).
  - Tabla: cabecera con fondo neutro claro, filas separadas por líneas finas grises, columnas
    numéricas a la derecha. La cabecera se repite en cada página (ya lo hace `headerRows: 1`).
  - Totales: bloque indivisible (ya `unbreakable`) alineado a la derecha; el **TOTAL** a 14 pt,
    peso 500, color principal, con una línea superior de 1,5 pt.
  - Nota: rótulo «Notas y condiciones» y texto debajo.
  - Sin etiqueta de estado (aclaración) y sin número de página (propuesta descartada en 001).
- **Impresión en blanco y negro**: la jerarquía no depende del color (tamaño, peso y líneas);
  los fondos son claros para que el texto negro siga legible.
- **Alternativas descartadas**: banda de color sólido detrás del total (gasta tinta y en
  blanco y negro puede quedar gris oscuro con poco contraste).

## R9. Pruebas

- **Decisión**: `tests/estado.test.js` con `node --test` para `estadoPresupuesto`,
  `fechaValidez` y `resumirPresupuestos` (incluye: vence hoy → vigente; mañana del vencimiento →
  caducado; cambio de año; lista vacía). El resto (aspecto, navegación, PDF) se valida a mano con
  [quickstart.md](quickstart.md), como en 001. Las 6 pruebas existentes deben seguir pasando sin
  modificarse.
