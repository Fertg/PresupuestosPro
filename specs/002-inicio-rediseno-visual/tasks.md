# Tasks: Página de inicio y rediseño visual

**Input**: Design documents from `specs/002-inicio-rediseno-visual/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/sistema-visual.md](contracts/sistema-visual.md), [contracts/pantallas.md](contracts/pantallas.md), [quickstart.md](quickstart.md)

**Tests**: solo las pruebas de lógica pura que pide el plan (research R9): `tests/estado.test.js`. El resto se valida a mano con [quickstart.md](quickstart.md).

**Organization**: por historia de usuario (US1–US4 de la spec), para implementar y comprobar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (fichero distinto, sin depender de tareas pendientes)
- **[Story]**: historia de la spec a la que pertenece (US1, US2, US3, US4)

## Reglas para todas las tareas

- **Solo presentación** (FR-022): NO modificar `web/js/almacen.js` ni `web/js/logica/{calculos,formato,validacion,numeracion,logos,copia}.js`, ni las pruebas existentes en `tests/`. No cambiar textos de botones, validaciones ni orden de los bloques salvo donde la tarea lo diga.
- **Sin dependencias nuevas**: nada desde internet, ni librerías, ni compilación.
- **Estilos**: en `web/estilos.css`, usar siempre las variables de [contracts/sistema-visual.md](contracts/sistema-visual.md); no escribir colores, tamaños de letra ni espacios a mano (excepción: bordes de `1px`). Colores en `#rrggbb`.
- **Textos** en español de España.
- Las pantallas generan su marcado con `crearElemento(etiqueta, atributos, ...hijos)` de `web/js/ui.js`, como el código existente.

## Path Conventions

Proyecto único de 001: la app es `web/` (se publica tal cual) y las pruebas `tests/` (`node --test`). Rutas reales según [research R0](research.md#r0-correspondencia-de-rutas-indicadas-con-el-proyecto-real).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: preparar la fuente Roboto local (research R3).

- [X] T001 Extraer `Roboto-Regular.ttf` y `Roboto-Medium.ttf` del objeto `vfs` de `web/vendor/vfs_fonts.js` (cadenas base64) y guardarlas como binario en `web/fuentes/Roboto-Regular.ttf` y `web/fuentes/Roboto-Medium.ttf`. Hacerlo con un comando puntual de Node desde la raíz (p. ej. leer el fichero, buscar con la expresión regular `"(Roboto-(Regular|Medium)\.ttf)":\s*"([^"]+)"` y `fs.writeFileSync(destino, Buffer.from(base64, "base64"))`); no dejar ningún script en el repositorio. Comprobar que cada fichero ocupa ≈ 154 KB y empieza por los bytes `00 01 00 00`.
- [X] T002 [P] Añadir al final de `web/vendor/LEEME.txt` una sección «Fuentes de la interfaz (web/fuentes/)» que explique: `Roboto-Regular.ttf` (peso 400) y `Roboto-Medium.ttf` (peso 500) se extrajeron una vez de `vfs_fonts.js` 0.3.11 (la misma Roboto del PDF), sin descarga externa; cómo volver a extraerlas (comando de T001 descrito en prosa); licencia Apache 2.0 de Roboto.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: regla de estado, sistema visual y etiqueta de estado, que usan todas las historias.

**⚠️ CRITICAL**: ninguna historia puede empezar hasta terminar esta fase.

- [X] T003 [P] Crear `web/js/logica/estado.js` (lógica pura, sin navegador; ver [data-model.md](data-model.md)) que exporte:
  - `DIAS_VALIDEZ = 30`
  - `fechaValidez(fechaEmisionISO)` → `sumarDias(fechaEmisionISO, DIAS_VALIDEZ)` importando `sumarDias` de `./formato.js`
  - `estadoPresupuesto(presupuesto, hoyISO)` → `"vigente"` si `hoyISO <= fechaValidez(presupuesto.fechaEmision)`, si no `"caducado"` (comparación de cadenas `AAAA-MM-DD`)
  - `ETIQUETAS_ESTADO = { vigente: "Vigente", caducado: "Caducado" }`
  - `resumirPresupuestos(presupuestos, hoyISO)` → `{ total, vigentes, caducados }`, con invariante «`vigentes + caducados = total`. Con 0 presupuestos los tres valen 0.»
  - Comentario de cabecera en español, en el estilo de los demás módulos de `logica/`.
- [X] T004 [P] Crear `tests/estado.test.js` (mismo estilo que `tests/numeracion.test.js`: `node:test` + `node:assert/strict`, importando de `../web/js/logica/estado.js`) con casos: emisión `2026-09-01` → validez `2026-10-01`; `hoy = 2026-10-01` → `vigente` (vence hoy); `hoy = 2026-10-02` → `caducado`; cambio de año (emisión `2026-12-15` → validez `2027-01-14`; `hoy = 2027-01-15` → `caducado`); `resumirPresupuestos([])` → `{ total: 0, vigentes: 0, caducados: 0 }`; lista mixta de 3 con 2 vigentes y 1 caducado. Ejecutar `npm test`: todo en verde, incluidas las 6 pruebas de 001.
- [X] T005 Reescribir el bloque `:root` de `web/estilos.css` con **todas** las variables de [contracts/sistema-visual.md](contracts/sistema-visual.md) (colores, 6 pares `--estado-*-texto`/`--estado-*-fondo`, `--fuente`, pesos, escala `--texto-*`, `--interlineado`, `--espacio-1`…`--espacio-8`, `--radio`, `--radio-etiqueta`, `--sombra`, `--alto-menu: 64px`, `--ancho-max: 960px`, `--alto-pulsable: 48px`), con los valores exactos del contrato. Encima de `:root`, añadir dos `@font-face` (`font-family: "Roboto"`, `src: url("fuentes/Roboto-Regular.ttf") format("truetype")` con `font-weight: 400`, y `Roboto-Medium.ttf` con `font-weight: 500`; ambas `font-style: normal; font-display: swap`). En `body` usar `font-family: var(--fuente)`, `font-size: var(--texto-base)`, `line-height: var(--interlineado)`. Sustituir **todas** las apariciones de las variables antiguas para que nada se rompa: `--espacio` → `--espacio-4`, `--espacio-peq` → `--espacio-2`, `--color-info` → `--color-principal`, y cambiar `font-weight: 700` por `var(--peso-fuerte)` en toda la hoja (Roboto local solo tiene 400 y 500). Tras esta tarea la app debe verse y funcionar igual que antes salvo la letra y los colores nuevos.
- [X] T006 Añadir en `web/js/ui.js` la función exportada `etiquetaEstado(estado)` que devuelve `crearElemento("span", { class: \`etiqueta-estado estado-${estado}\` }, ETIQUETAS_ESTADO[estado])` (importar `ETIQUETAS_ESTADO` de `./logica/estado.js`). En `web/estilos.css` añadir `.etiqueta-estado` (inline-block, `--texto-xs`, `--peso-fuerte`, relleno `--espacio-1` `--espacio-2`, `border-radius: var(--radio-etiqueta)`, `white-space: nowrap`) y las 6 clases `.estado-borrador`, `.estado-vigente`, `.estado-enviado`, `.estado-aceptado`, `.estado-rechazado`, `.estado-caducado`, cada una con `color: var(--estado-X-texto)` y `background: var(--estado-X-fondo)` (FR-011, FR-012a).

**Checkpoint**: `npm test` en verde; la app arranca con Roboto y la paleta nueva sin errores en consola.

---

## Phase 3: User Story 1 - Página de inicio como punto de entrada (Priority: P1) 🎯 MVP

**Goal**: al abrir la raíz aparece Inicio con accesos a las 4 secciones, «Nuevo presupuesto» y el resumen Total / Vigentes / Caducados (o la bienvenida sin datos).

**Independent Test**: [quickstart V1](quickstart.md#v1-página-de-inicio-us1--fr-001006--sc-001-sc-003): abrir `http://localhost:3000` → Inicio; cifras del resumen coinciden con la lista; cada tarjeta lleva a su sección.

- [X] T007 [US1] Crear `web/js/pantallas/inicio.js` con `export function pintar(contenedor)` según [contracts/pantallas.md §Inicio](contracts/pantallas.md#inicio--):
  1. Cabecera `div.cabecera-pantalla` con `h1` «Inicio» y enlace `a.boton.boton-principal` «Nuevo presupuesto» → `#/presupuesto/nuevo`.
  2. Si `obtenerDatos().presupuestos.length > 0`: enlace `a.resumen` → `#/presupuestos` con tres `div.cifra-resumen`, cada uno con un `span.valor` (número) y un `span.rotulo`: «Presupuestos» (total), «Vigentes» (con clase `estado-vigente` en el valor) y «Caducados» (clase `estado-caducado`); valores de `resumirPresupuestos(datos.presupuestos, hoyISO())` (`hoyISO` de `../almacen.js`). Un contador a 0 se muestra `0`.
  3. Si no hay presupuestos: el mismo bloque de bienvenida que hoy pinta `web/js/pantallas/lista.js` (`div.estado-vacio` con h2 «Te damos la bienvenida a PresupuestosPro», el párrafo y los botones «Configura tu perfil» —solo si `datos.perfil.nombre.trim() === ""`— y «Crea tu primer presupuesto»). Copiar textos exactos.
  4. `nav.secciones` (con `aria-label="Secciones"`) con 4 enlaces `a.tarjeta-seccion`, cada uno con `h2` y `p`: Presupuestos → `#/presupuestos` «Consulta, edita y descarga tus presupuestos.»; Clientes → `#/clientes` «Tu agenda de clientes habituales.»; Catálogo → `#/catalogo` «Los servicios que ofreces y sus precios.»; Perfil → `#/perfil` «Tus datos, tu logo y la copia de seguridad.»
- [X] T008 [US1] En `web/js/app.js`: importar `pantallaInicio` de `./pantallas/inicio.js`; en `rutas` poner `"#/": pantallaInicio` y añadir `"#/presupuestos": pantallaLista`; en `seccionMenu` poner `"#/": "#/"`, `"#/presupuestos": "#/presupuestos"`, `"#/presupuesto": "#/presupuestos"` (el resto igual). Actualizar el comentario de la cabecera si menciona la lista como inicio. Las rutas desconocidas siguen yendo a `#/`.
- [X] T009 [US1] En `web/index.html` cambiar el `href` del enlace «Presupuestos» del menú de `#/` a `#/presupuestos`, para que siga llevando a la lista (FR-006). Revisar con Grep que ningún otro enlace a la lista en `web/js/pantallas/*.js` use `href: "#/"` con intención de ir a la lista (p. ej. tras eliminar un presupuesto en `editor.js`, o botones «Volver»); cambiarlos a `#/presupuestos`.
- [X] T010 [P] [US1] Añadir en `web/estilos.css` una sección `/* --- Inicio --- */`: `.resumen` (rejilla de 3 columnas iguales, `--color-superficie`, borde `--color-borde`, `--radio`, `--sombra`, relleno `--espacio-4`, sin subrayado, color heredado), `.cifra-resumen .valor` (`--texto-2xl`, `--peso-fuerte`, `font-variant-numeric: tabular-nums`, bloque), `.cifra-resumen .rotulo` (`--texto-sm`, `--color-suave`); `.cifra-resumen .valor.estado-vigente/.estado-caducado` solo con `color` (sin fondo, `background: none`); `.secciones` (una columna, `gap: var(--espacio-3)`; desde 768 px, 2 columnas); `.tarjeta-seccion` (bloque, superficie, borde, `--radio`, relleno `--espacio-4`, `min-height: var(--alto-pulsable)`, sin subrayado, `h2` en `--color-principal`, `p` en `--color-suave` `--texto-sm`, margen 0; al pasar el ratón borde `--color-principal`).

**Checkpoint**: V1 de quickstart completo; la lista sigue funcionando en `#/presupuestos`.

---

## Phase 4: User Story 2 - Navegación común en todas las páginas (Priority: P1)

**Goal**: la misma barra de 5 accesos (Inicio primero) en todas las pantallas: abajo en móvil con icono + etiqueta, arriba en escritorio con la marca; sección activa destacada.

**Independent Test**: [quickstart V2](quickstart.md#v2-navegación-común-us2--fr-007010a--sc-002): recorrer todas las pantallas a 320, 360 y ≥ 768 px.

- [X] T011 [US2] En `web/index.html` reescribir `<nav id="menu" aria-label="Menú principal">`: primero un enlace `a.marca` «PresupuestosPro» → `#/` (visible solo ≥ 768 px), luego 5 enlaces en este orden: Inicio `#/`, Presupuestos `#/presupuestos`, Clientes `#/clientes`, Catálogo `#/catalogo`, Perfil `#/perfil`. Cada enlace contiene un `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">` de trazo simple (`fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`) y un `<span class="etiqueta">` con el texto. Iconos dibujados a mano, sin librería: casa (Inicio), documento con líneas (Presupuestos), dos personas (Clientes), lista con viñetas (Catálogo), persona en círculo (Perfil).
- [X] T012 [US2] En `web/js/app.js` ajustar `marcarMenu` para que ignore el enlace `.marca` (seleccionar `#menu a:not(.marca)`), de modo que solo los 5 accesos reciban `aria-current="page"` según la tabla de [contracts/pantallas.md §Navegación](contracts/pantallas.md#navegación).
- [X] T013 [US2] En `web/estilos.css` reescribir la sección del menú (`#menu`, `#menu a`, `main`, y el bloque `@media (min-width: 768px)` correspondiente) según el contrato:
  - Móvil: barra fija abajo, `height: calc(var(--alto-menu) + env(safe-area-inset-bottom))`, `padding-bottom: env(safe-area-inset-bottom)`, superficie y borde superior; `.marca` oculta; cada acceso `flex: 1 1 0; min-width: 0`, columna (icono 24 px encima de `.etiqueta`), `gap: var(--espacio-1)`, `min-height: var(--alto-pulsable)`, `.etiqueta` en `--texto-xs` sin salto de línea (`white-space: nowrap`), color `--color-suave`. Si «Presupuestos» no cabe a 320 px, aplicar `letter-spacing: -0.01em` solo a `.etiqueta` (research R7).
  - Activo (`[aria-current="page"]`): fondo `--color-principal-claro`, color `--color-principal`, `--peso-fuerte`.
  - `main`: `max-width: var(--ancho-max)`, relleno `--espacio-4`, `padding-bottom: calc(var(--alto-menu) + env(safe-area-inset-bottom) + var(--espacio-6))` para que la barra no tape nada (FR-010).
  - ≥ 768 px: barra arriba (`top: 0; bottom: auto`), borde inferior, alto `--alto-menu`, contenido alineado a `--ancho-max` centrado; `.marca` visible a la izquierda (`--texto-lg`, `--peso-fuerte`, `--color-principal`, `margin-right: auto`); accesos en fila, solo texto (`.icono` oculto), `--texto-sm`, relleno horizontal `--espacio-4`, `--radio`; `main` con `padding-top: calc(var(--alto-menu) + var(--espacio-6))`; `#avisos` debajo de la barra como ahora.
- [X] T014 [P] [US2] En `web/estilos.css` asegurar un único estilo de foco: `:focus-visible { outline: 2px solid var(--color-foco); outline-offset: 2px; }` y eliminar cualquier otra regla de foco con color propio (FR-017).

**Checkpoint**: V2 de quickstart completo (incluido el aviso de cambios sin guardar al usar la barra).

---

## Phase 5: User Story 3 - Aspecto profesional y coherente de la aplicación (Priority: P2)

**Goal**: todas las pantallas con la misma jerarquía visual; etiqueta Vigente/Caducado en lista y editor; total como cifra más destacada.

**Independent Test**: [quickstart V3](quickstart.md#v3-aspecto-y-estados-us3--fr-011018--sc-004-sc-005-sc-009).

- [X] T015 [US3] En `web/estilos.css` restilar la base y los formularios según la tabla «Jerarquía visual» de [contracts/sistema-visual.md](contracts/sistema-visual.md): `h1` (`--texto-xl`, desde 768 px `--texto-2xl`), `h2` (`--texto-lg`), `h3` (`--texto-base`), todos `--peso-fuerte` e interlineado 1.2; márgenes con `--espacio-*`; `input/select/textarea` con borde `1px solid var(--color-borde-campo)`, `--radio`, relleno `--espacio-3`, `min-height: var(--alto-pulsable)`, `font-size: var(--texto-base)`; `.campo > .etiqueta` y `legend` en `--texto-sm`, `--peso-fuerte`, `--color-suave`; `.campo-invalido` y `.error-campo` en `--color-peligro` (mensaje bajo el campo, como hoy); `.nota-campo` y `.texto-suave` en `--texto-sm` `--color-suave`; `fieldset` sin estilos sueltos.
- [X] T016 [US3] En `web/estilos.css` restilar botones y contenedores: `.boton`/`button` (`min-height: var(--alto-pulsable)`, relleno `--espacio-2` `--espacio-4`, `--radio`, `--peso-fuerte`, superficie, borde `--color-borde-campo`, texto `--color-texto`); `.boton-principal` (fondo `--color-principal`, texto `--color-sobre-principal`, sin borde visible; hover/activo `--color-principal-oscuro`); `.boton-peligro` (texto y borde `--color-peligro`); `button:disabled` atenuado; `.tarjeta` (superficie, borde `--color-borde`, `--radio`, `--sombra`, relleno `--espacio-4`, desde 768 px `--espacio-6`, separación entre tarjetas `--espacio-4`); `.cabecera-pantalla` (fila flexible que se parte en móvil, `gap: var(--espacio-3)`, margen inferior `--espacio-6`); `.fila-acciones` (`gap: var(--espacio-2)`); `.estado-vacio` (tarjeta centrada con relleno `--espacio-8`); avisos `.aviso-*` con `--radio`, relleno `--espacio-3` y colores del contrato.
- [X] T017 [US3] En `web/js/pantallas/lista.js` añadir el estado a cada fila: importar `estadoPresupuesto` de `../logica/estado.js`, `hoyISO` de `../almacen.js` y `etiquetaEstado` de `../ui.js`; calcular `hoyISO()` una vez por pintado; dentro de cada `a.fila-presupuesto` añadir `etiquetaEstado(estadoPresupuesto(p, hoy))` envuelto en `span.estado`, colocado tras `span.numero`. Mantener orden, textos, enlaces y el estado inicial existentes. Añadir antes de la `ul.lista` una fila de cabecera `div.cabecera-lista` con `aria-hidden="true"` y los textos «Número», «Fecha», «Cliente», «Estado», «Total» (solo visible ≥ 768 px).
- [X] T018 [US3] En `web/estilos.css` restilar la lista ([contracts/pantallas.md §Presupuestos](contracts/pantallas.md#presupuestos-lista--presupuestos)): móvil, cada `.fila-presupuesto` es una tarjeta con rejilla de áreas «numero estado / cliente cliente / fecha total» (`grid-template-areas`), `gap: var(--espacio-1) var(--espacio-3)`, relleno `--espacio-4`, superficie, borde, `--radio`, sin subrayado; `.total` a la derecha en `--peso-fuerte` y `tabular-nums`; `.fecha` en `--color-suave` `--texto-sm`; `.cabecera-lista` oculta. ≥ 768 px: `.cabecera-lista` visible y filas como tabla con columnas `8rem 7rem 1fr 7rem 9rem` (Número · Fecha · Cliente · Estado · Total), cabecera en `--texto-sm` `--color-suave` sobre `--color-relleno`, filas separadas por `1px solid var(--color-borde)`, hover con fondo `--color-relleno`. Aplicar el mismo tratamiento de tarjeta a `.elemento-lista` (clientes y catálogo) para que sea coherente.
- [X] T019 [US3] En `web/js/pantallas/editor.js`: eliminar `const DIAS_VALIDEZ = 30;` e importar `DIAS_VALIDEZ` y `estadoPresupuesto` de `../logica/estado.js` (mismo valor, sin cambio de comportamiento); importar `hoyISO` de `../almacen.js` si no está y `etiquetaEstado` de `../ui.js`. En la cabecera de un presupuesto **guardado**, poner dentro del `h1` (o justo al lado, en un `div.titulo-con-estado`) `etiquetaEstado(estadoPresupuesto(guardado, hoyISO()))`. Un presupuesto nuevo no lleva etiqueta. Asegurar que cada bloque (Cliente, Líneas, Retención, Nota, Totales) es una `section.tarjeta` con `h2`; si ya existen contenedores, solo añadir la clase. No cambiar campos, botones, textos ni orden.
- [X] T020 [US3] En `web/estilos.css` restilar el editor: líneas (`.linea`, `.cabecera-lineas`, `.numero-linea`, `.col-importe`, `.col-acciones`) con espacios y colores de variables, manteniendo tarjeta en móvil y fila de tabla en ≥ 768 px (cabecera de líneas en `--texto-sm` `--color-suave` sobre `--color-relleno`); `.totales` como bloque `--color-relleno`, `--radio`, relleno `--espacio-4`, `dt`/`dd` en `--texto-base` con `tabular-nums` e importes a la derecha; `.totales .total-final` con línea superior `2px solid var(--color-principal)`, `--texto-xl`, `--peso-fuerte`, `--color-principal` (cifra más destacada, FR-016); `.titulo-con-estado` en fila con `gap: var(--espacio-2)` y alineado al centro; `.vista-logo` con superficie y borde de variables.
- [X] T021 [P] [US3] Revisar `web/js/pantallas/perfil.js`, `web/js/pantallas/catalogo.js`, `web/js/pantallas/clientes.js` y `web/js/pantallas/copia.js`: que cada pantalla use `div.cabecera-pantalla` con `h1` y agrupe sus formularios/listas en `.tarjeta` como el editor. Solo añadir o cambiar **clases** CSS; no tocar textos, campos, botones ni lógica. Si ya cumplen, no modificar el fichero.
- [X] T022 [US3] Revisar `web/estilos.css` completo: buscar con Grep valores sueltos (`#[0-9a-fA-F]{3,6}`, `\d+px`, `\d*\.?\d+rem`, `font-weight: \d`) fuera de `:root` y de `@font-face`, y sustituirlos por variables (permitidos: `1px`/`2px` de bordes y contornos, `0`, medidas de `@media` 768/1024 px y el `24px` del icono). Eliminar reglas que hayan quedado sin uso. Comprobar a 320 px que ninguna pantalla tiene desplazamiento horizontal (FR-018).

**Checkpoint**: V3 de quickstart completo.

---

## Phase 6: User Story 4 - PDF con la misma imagen profesional (Priority: P2)

**Goal**: el PDF con los mismos datos que 001, la paleta y la jerarquía de la app, legible en blanco y negro.

**Independent Test**: [quickstart V4](quickstart.md#v4-pdf-us4--fr-019021--sc-007): descargar el PDF de un presupuesto anterior y comparar.

- [X] T023 [US4] En `web/js/pdf.js`: eliminar `const DIAS_VALIDEZ = 30;` y `const COLOR_SUAVE = "#5b6475";`; importar `DIAS_VALIDEZ` de `./logica/estado.js`. Añadir `function leerPaleta()` que lea con `getComputedStyle(document.documentElement).getPropertyValue(nombre).trim()` las variables `--color-texto`, `--color-suave`, `--color-borde`, `--color-relleno` y `--color-principal` y devuelva `{ texto, suave, borde, relleno, principal }`. Llamarla al principio de `construirDocumento` (research R4). No dejar ningún color escrito a mano en el fichero.
- [X] T024 [US4] En `web/js/pdf.js` restilar `construirDocumento` según la tabla de [contracts/pantallas.md §PDF](contracts/pantallas.md#pdf), **sin añadir ni quitar datos** (FR-020) y **sin etiqueta de estado**:
  - Cabecera: nombre del emisor (si no hay logo) a 20 pt, `bold`, color `principal`; logo igual (`fit: [150, 70]`); «PRESUPUESTO» a 18 pt `bold` color `principal`; número a 12 pt `bold`; «Fecha: …» y «Válido hasta: …» en color `suave`.
  - Separador tras la cabecera: `{ canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, lineColor: principal }], margin: [0, 12, 0, 0] }` (515 pt = ancho A4 − márgenes 40 + 40).
  - Bloques emisor/cliente: rótulos «EMISOR» y «CLIENTE» a 8 pt, `bold`, color `suave`, `characterSpacing: 0.5`, encima de cada columna (sustituye «Para:»); el resto igual.
  - Tabla de líneas: mantener `headerRows: 1`, anchos y alineaciones; cabecera con `fillColor: relleno` y color `suave`; sustituir `layout: "lightHorizontalLines"` por un objeto de layout con `hLineWidth` 0,5 (0 en los bordes verticales: `vLineWidth: () => 0`), `hLineColor: borde`, `paddingTop`/`paddingBottom` 6 y `paddingLeft`/`paddingRight` 6.
  - Totales: mantener `unbreakable: true` y la alineación a la derecha; filas normales en color `texto`; fila TOTAL a 14 pt, `bold`, color `principal`, con línea superior de 1,5 pt color `principal` (layout con `hLineWidth` que devuelva 1.5 solo antes de la última fila y 0 en el resto; `vLineWidth: () => 0`).
  - Nota (si hay): rótulo «NOTAS Y CONDICIONES» a 8 pt `bold` color `suave`, y el texto debajo.
  - `defaultStyle`: `{ fontSize: 10, lineHeight: 1.3, color: texto }`; estilo `cabeceraTabla` con `bold: true, color: suave, fontSize: 9`. Mantener `pageSize: "A4"`, `pageMargins: [40, 40, 40, 40]`, `info.title` y el nombre del fichero en `descargarPdf`.

**Checkpoint**: V4 de quickstart completo.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T025 Ejecutar `npm test` y confirmar que pasan las 6 pruebas de 001 sin modificarlas y `tests/estado.test.js`. Comprobar con Grep que `web/js/almacen.js` y `web/js/logica/{calculos,formato,validacion,numeracion,logos,copia}.js` no tienen cambios respecto a antes de la feature (FR-022).
- [X] T026 [P] Comprobar con Grep que no queda ninguna referencia a `--espacio-peq`, `--color-info` ni `--espacio)` en `web/estilos.css`, ni `DIAS_VALIDEZ = 30` fuera de `web/js/logica/estado.js`, ni colores `#…` en `web/js/pdf.js`.
- [ ] T027 Recorrer [quickstart.md](quickstart.md) V1–V5 completo con `npx serve web`, incluidos 320 px, 360 px, ≥ 768 px, modo sin conexión (V3-8), cambio de `--color-principal` (V3-9, deshacer después), PDF de ~40 líneas (V4-5) e impresión en blanco y negro (V4-7). Anotar y corregir cualquier fallo en la tarea de la historia correspondiente.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de T001 (la `@font-face` de T005 apunta a `web/fuentes/`). Bloquea todas las historias.
- **US1 (Phase 3)**: depende de Phase 2 (usa `resumirPresupuestos` y las clases de estado).
- **US2 (Phase 4)**: depende de Phase 2 y de T008/T009 de US1 (rutas `#/` y `#/presupuestos`).
- **US3 (Phase 5)**: depende de Phase 2 (`etiquetaEstado`, variables). Independiente de US1/US2 salvo que la lista vive en `#/presupuestos` tras T008.
- **US4 (Phase 6)**: depende solo de Phase 2 (variables CSS y `DIAS_VALIDEZ`). Puede hacerse en paralelo con US1–US3.
- **Polish (Phase 7)**: después de todas las historias.

### Dentro de cada fase

- `web/estilos.css` lo tocan T005, T006, T010, T013, T014, T015, T016, T018, T020 y T022: **no** se hacen a la vez entre sí; seguir el orden numérico.
- `web/js/app.js`: T008 antes de T012. `web/index.html`: T009 antes de T011. `web/js/pdf.js`: T023 antes de T024.

### Parallel Opportunities

- T002 en paralelo con T001.
- T003 y T004 en paralelo entre sí y con T005.
- T010 (CSS de Inicio) en paralelo con T007–T009 (JS/HTML).
- T014 en paralelo con T011–T012.
- T021 en paralelo con T017 y T019 (ficheros distintos).
- Toda la fase US4 (T023–T024, `pdf.js`) en paralelo con US1–US3.

## Parallel Example: Foundational + US4

```text
Persona A: T003 web/js/logica/estado.js  →  T004 tests/estado.test.js
Persona B: T005 web/estilos.css (:root, @font-face)  →  T006 ui.js + clases de estado
Después de Phase 2:
Persona A: T007–T010 (Inicio)  →  T011–T014 (navegación)
Persona B: T023–T024 (PDF)  →  T017, T019, T021 (pantallas)
```

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 + Phase 2 (fuente, regla de estado, variables).
2. Phase 3 (Inicio) → **parar y validar V1**: ya hay página de inicio en la raíz con resumen y la lista sigue accesible.

### Incremental Delivery

1. + US2 (navegación) → validar V2. Con US1 + US2 queda cerrado el bloque de navegación (ambas P1).
2. + US3 (aspecto y estados) → validar V3.
3. + US4 (PDF) → validar V4.
4. Polish → V5 y repaso completo de quickstart.

Cada historia se entrega sin romper las anteriores ni ninguna comprobación de 001.
