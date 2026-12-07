---

description: "Lista de tareas para implementar PresupuestosPro v0"
---

# Tasks: PresupuestosPro v0 — Presupuestos con marca propia en PDF

**Input**: Documentos de diseño en `specs/001-presupuestos-pdf-freelance/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: la spec no exige pruebas automáticas, pero el plan (research D7) sí las incluye **solo para la lógica pura** (`web/js/logica/`) con `node --test`, sin librerías. Por eso hay tareas de prueba para cálculos, formato, validación, numeración y copia de seguridad. Las pantallas se validan a mano con [quickstart.md](quickstart.md).

**Organization**: tareas agrupadas por historia de usuario para poder implementar, probar y publicar cada una por separado.

## Formato: `[ID] [P?] [Story] Descripción`

- **[P]**: se puede hacer en paralelo (ficheros distintos, sin dependencias pendientes)
- **[Story]**: historia de usuario a la que pertenece (US1…US6)

## Convenciones para quien implemente

Válidas para **todas** las tareas (no se repiten en cada una):

- **Sin framework, sin compilación, sin dependencias npm.** JavaScript estándar con módulos del navegador (`import`/`export`, rutas relativas con extensión `.js`). Las únicas librerías externas son las de `web/vendor/`.
- **Todo lo visible en español de España** (pantallas, avisos, PDF, nombres de fichero descargados). El código (variables, funciones) también en español, como en el plan.
- **Dinero en céntimos enteros** y **cantidades en milésimas enteras**. Nunca se opera con euros decimales. Solo se convierte a texto con `formatearEuros` de `web/js/logica/formato.js`.
- **Los ficheros de `web/js/logica/` no tocan el navegador** (ni `document`, ni `window`, ni `indexedDB`, ni `crypto`): funciones puras que reciben datos y devuelven datos, para que `node --test` las pruebe. Si necesitan la fecha de hoy o un identificador, los reciben como parámetro.
- **Un único documento de datos** (`DatosApp`, ver [data-model.md](data-model.md)). Toda modificación sigue el patrón: obtener el documento → crear la versión nueva → `guardarDatos(nuevo)` en **una sola escritura**.
- **Valores derivados que no se guardan**: importes, base, IVA, retención, total y fecha de validez. Se calculan siempre con `web/js/logica/calculos.js` y `web/js/logica/formato.js`.
- **No construir nada que no esté en la spec** (constitución, principio III). En particular, **no** hay buscador, filtros, número de página en el PDF, PWA, recordatorios ni estados del presupuesto.
- Requisitos de pantalla de [contracts/pantallas.md](contracts/pantallas.md): campos con letra ≥ 16 px, botones ≥ 44 × 44 px, etiqueta visible en cada campo, avisos de error junto al campo, sin desplazamiento horizontal desde 320 px.

---

## Phase 1: Setup (infraestructura compartida)

**Purpose**: crear el esqueleto del proyecto y traer las dos librerías.

- [X] T001 Crear la estructura de carpetas del plan en la raíz del proyecto: `web/`, `web/js/`, `web/js/logica/`, `web/js/pantallas/`, `web/vendor/` y `tests/`
- [X] T002 Crear `package.json` en la raíz con exactamente `{"name": "presupuestospro", "private": true, "type": "module", "scripts": {"test": "node --test tests/"}}`, **sin** `dependencies` ni `devDependencies`
- [X] T003 [P] Descargar `idb-keyval` 6.3.0 en versión módulo ES desde `https://cdn.jsdelivr.net/npm/idb-keyval@6.3.0/dist/index.js` y guardarlo como `web/vendor/idb-keyval.js`. Comprobar que el fichero exporta `get` y `set`
- [X] T004 [P] Descargar `pdfmake` 0.3.11 desde `https://cdn.jsdelivr.net/npm/pdfmake@0.3.11/build/pdfmake.min.js` y `https://cdn.jsdelivr.net/npm/pdfmake@0.3.11/build/vfs_fonts.js` y guardarlos como `web/vendor/pdfmake.min.js` y `web/vendor/vfs_fonts.js`. Leer el README de esa versión (`https://cdn.jsdelivr.net/npm/pdfmake@0.3.11/README.md`) y crear `web/vendor/LEEME.txt` anotando cómo se registran las fuentes en el navegador y la firma de `createPdf(...).download(nombre)` en 0.3.x, junto con el origen y la versión de cada fichero de `web/vendor/`
- [X] T005 [P] Crear `web/index.html`: `<html lang="es">`, `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>PresupuestosPro</title>`, enlace a `estilos.css`; un `<nav id="menu">` con enlaces «Presupuestos» (`#/`), «Clientes» (`#/clientes`), «Catálogo» (`#/catalogo`) y «Perfil» (`#/perfil`); un `<div id="avisos" aria-live="polite">` para mensajes; un `<main id="app">`; y `<script type="module" src="js/app.js"></script>`. **No** cargar pdfmake aquí (se carga bajo demanda en US1)
- [X] T006 [P] Crear `web/estilos.css` móvil primero: variables de color y espaciado en `:root`; `box-sizing: border-box` global; `input, select, textarea, button { font-size: 16px }`; botones y enlaces del menú con `min-height: 44px; min-width: 44px`; menú fijo abajo en pantallas estrechas y arriba con `@media (min-width: 768px)`, dejando hueco a `main` para que el menú no tape contenido; clases `.tarjeta`, `.fila-acciones`, `.boton-principal`, `.boton-peligro`, `.error-campo` (texto rojo bajo el campo), `.aviso`, `.aviso-error`, `.aviso-exito`, `.aviso-info`, `.totales` y `.estado-vacio`; `overflow-wrap: anywhere` en textos de usuario para que nada provoque desplazamiento horizontal desde 320 px

---

## Phase 2: Foundational (requisitos que bloquean todo lo demás)

**Purpose**: formato español, cálculos en céntimos, almacenamiento y navegación, que usan todas las historias.

**⚠️ CRITICAL**: ninguna historia puede empezar hasta terminar esta fase.

- [X] T007 [P] Escribir pruebas en `tests/formato.test.js` (con `node:test` y `node:assert/strict`) para `web/js/logica/formato.js`: `formatearEuros(212000)` → `"2.120,00 €"`; `formatearEuros(150000)` → `"1.500,00 €"` (punto de miles también con 4 cifras); `formatearEuros(5)` → `"0,05 €"`; `formatearEuros(123456789)` → `"1.234.567,89 €"`; `formatearEuros(-30000)` → `"-300,00 €"`; `formatearFecha("2026-09-22")` → `"22/09/2026"`; `sumarDias("2026-12-15", 30)` → `"2027-01-14"`; `leerImporte` acepta `"1500"`, `"1500,5"`, `"1.500,50"`, `"1500.50"` y `" 1.500,50 € "` → `150000`/`150050` y devuelve `null` con `""`, `"abc"`, `"1,2,3"` o más de 2 decimales; `leerCantidad` acepta `"1"`, `"1,5"`, `"0,125"` → `1000`, `1500`, `125` y devuelve `null` con texto no numérico o más de 3 decimales; `formatearCantidad(1500)` → `"1,5"` y `formatearCantidad(1000)` → `"1"`
- [X] T008 [P] Implementar `web/js/logica/formato.js` según research D6, sin usar `Intl.NumberFormat` para euros: `formatearEuros(centimos)` (siempre punto de miles, coma decimal, 2 decimales y `" €"`, signo `-` delante si es negativo), `formatearFecha(iso)` → `dd/mm/aaaa`, `sumarDias(iso, dias)` (aritmética de calendario sin depender de la zona horaria, por ejemplo construyendo la fecha con `Date.UTC`), `leerImporte(texto)` → céntimos enteros o `null`, `leerCantidad(texto)` → milésimas enteras o `null`, `formatearCantidad(milesimas)` (coma decimal, sin ceros sobrantes). Regla de lectura: quitar espacios y `€`; si hay coma, los puntos son de miles y la coma es decimal; si no hay coma, un único punto seguido de 1 o 2 cifras (importes) o de 1 a 3 cifras (cantidades) es decimal. Convertir a entero operando con el texto, no multiplicando decimales. Hacer pasar T007
- [X] T009 [P] Escribir pruebas en `tests/calculos.test.js` para `web/js/logica/calculos.js`: con líneas `[{cantidadMilesimas:1000, precioCentimos:150000}, {cantidadMilesimas:1000, precioCentimos:50000}]` y cliente `"empresa"`: retención 15 % aplicada → `{base:200000, iva:42000, retencion:30000, total:212000}`; 7 % → total `228000`; retención no aplicada → total `242000`, retención `0`; cliente `"particular"` con `retencion.aplicada: true` → retención `0`, total `242000` y `retencionNoAplicable: true`; `importeLinea({cantidadMilesimas:1500, precioCentimos:4000})` → `6000`; redondeo mitad hacia arriba: `importeLinea({cantidadMilesimas:1, precioCentimos:500})` → `1` (0,5 céntimos → 1) e IVA de base `50` → `11` (10,5 → 11); precio `0` → importe `0`
- [X] T010 [P] Implementar `web/js/logica/calculos.js` según data-model («Valores calculados»): `redondeoDivision(numerador, divisor)` = `Math.floor((numerador + Math.floor(divisor / 2)) / divisor)` para valores ≥ 0; `importeLinea(linea)` = `redondeoDivision(cantidadMilesimas × precioCentimos, 1000)`; `calcularTotales(presupuesto)` devuelve `{importes: number[], base, iva, retencion, total, retencionNoAplicable}` con IVA = `redondeoDivision(base × 21, 100)` (21 % fijo, no configurable), retención = `redondeoDivision(base × porcentaje, 100)` solo si `retencion.aplicada` **y** `cliente.tipo !== "particular"`, si no `0`; `retencionNoAplicable = cliente.tipo === "particular"`; total = base + iva − retención. Exportar también la constante `TIPO_IVA = 21`. Hacer pasar T009
- [X] T011 [P] Implementar `web/js/ui.js` (utilidades de pantalla comunes): `mostrarAviso(texto, tipo)` con `tipo` en `"exito" | "error" | "info"`, pintado en `#avisos` y que se oculta solo a los 4 s salvo los de error; `confirmar(texto)` = `window.confirm(texto)`; `crearElemento(etiqueta, atributos, ...hijos)` para construir DOM sin `innerHTML` con datos del usuario (evita inyectar HTML); `descargarFichero(nombre, blob)` (crea un enlace temporal con `URL.createObjectURL` y lo revoca después); `marcarCambiosSinGuardar(bool)` y `hayCambiosSinGuardar()`, y un oyente `beforeunload` que avisa si hay cambios sin guardar (FR-011)
- [X] T012 Implementar `web/js/almacen.js` (usa `mostrarAviso` de T011): importar `get` y `set` de `../vendor/idb-keyval.js`; clave única `"presupuestospro"`; `crearDatosIniciales()` devuelve exactamente el documento inicial del data-model (`{app:"PresupuestosPro", version:1, perfil:{nombre:"", nif:"", email:"", telefono:"", direccion:"", logoId:null, retencionPorDefecto:{aplicada:false, porcentaje:15}}, logos:{}, clientes:[], servicios:[], presupuestos:[], contadores:{}}`); `cargarDatos()` lee de IndexedDB (o crea el inicial si no hay nada) y lo deja en una variable del módulo; `obtenerDatos()` devuelve esa copia en memoria; `guardarDatos(nuevos)` escribe el documento completo en una sola llamada a `set` y actualiza la copia en memoria; `nuevoId()` usa `crypto.randomUUID()` si existe y, si no (página sin HTTPS, por ejemplo al probar el móvil por wifi), genera el identificador con `crypto.getRandomValues()` (16 bytes en hexadecimal); `hoyISO()` = fecha local del dispositivo en `AAAA-MM-DD`; `solicitarPersistencia()` llama a `navigator.storage?.persist?.()` sin fallar si no existe (FR-029). Si `set` falla, mostrar el error con `mostrarAviso` «No se han podido guardar los datos en este navegador.» y relanzar el error para que la pantalla no dé el cambio por hecho
- [X] T013 Implementar `web/js/app.js`: al arrancar, `await cargarDatos()`, llamar a `solicitarPersistencia()` y pintar la pantalla según `location.hash`. Router por tabla `{ "#/": pantallaLista, "#/presupuesto/nuevo": …, "#/presupuesto/{id}": …, "#/perfil": …, "#/catalogo": …, "#/clientes": …, "#/copia": … }`, donde cada pantalla es un módulo de `web/js/pantallas/` que exporta `pintar(contenedor, parametros)`. Mientras una pantalla no exista, la ruta muestra «Esta sección estará disponible pronto.» (se irán registrando en cada historia). Las rutas desconocidas redirigen a `#/`. En `hashchange`, si `hayCambiosSinGuardar()` es cierto, preguntar con `confirmar("Tienes cambios sin guardar. ¿Salir sin guardar?")` y, si se cancela, volver al hash anterior sin repintar. Marcar en `#menu` el enlace de la sección activa (`aria-current="page"`). Si `cargarDatos()` falla, mostrar «No se han podido leer tus datos en este navegador.» en lugar de una pantalla en blanco

**Checkpoint**: `npm test` pasa (formato y cálculos) y `npx serve web` abre la app con el menú y la navegación funcionando.

---

## Phase 3: User Story 1 - Crear un presupuesto y descargarlo en PDF (Priority: P1) 🎯 MVP

**Goal**: crear un presupuesto escribiendo a mano el cliente y las líneas, ver los totales al teclear, guardarlo con número y fecha, editarlo, eliminarlo y descargarlo en PDF.

**Independent Test**: sin perfil, catálogo ni clientes, crear el presupuesto del ejemplo de referencia (1 × 1.500,00 € y 1 × 500,00 €, empresa, retención 15 %), ver total **2.120,00 €**, cambiar a 7 % (**2.280,00 €**), marcar particular (**2.420,00 €**), guardar (**2026-001**) y descargar el PDF (quickstart A1–A12).

### Pruebas de la lógica de US1

- [X] T014 [P] [US1] Escribir pruebas en `tests/numeracion.test.js` para `web/js/logica/numeracion.js`: `siguienteNumero({}, "2026-09-22")` → `{numero:"2026-001", contadores:{"2026":1}}`; con `{"2026":1}` → `"2026-002"`; con `{"2026":58}` y fecha `"2027-01-02"` → `"2027-001"` y contadores `{"2026":58, "2027":1}`; con `{"2026":999}` → `"2026-1000"`; la función no modifica el objeto recibido. Para `prepararPrimerGuardado(presupuesto, perfil, contadores, hoyISO)`: asigna `numero` y `fechaEmision = hoyISO`, copia en `emisor` los campos `nombre, nif, email, telefono, direccion, logoId` del perfil, y devuelve `{presupuesto, contadores}` nuevos; si el presupuesto ya tiene `numero`, lanza un error (nunca se renumera)
- [X] T015 [P] [US1] Escribir pruebas en `tests/validacion.test.js` para `validarPresupuesto` de `web/js/logica/validacion.js`, comprobando los textos **exactos**: sin líneas → «Añade al menos una línea al presupuesto.»; `cliente.nombre` vacío o solo espacios → «Escribe el nombre o la razón social del cliente.»; `cliente.tipo` distinto de `"empresa"`/`"particular"` → «Indica si el cliente es empresa/autónomo o particular.»; línea 2 sin descripción → «La línea 2 necesita una descripción.»; línea 1 con `cantidadMilesimas` `0` o negativa → «La cantidad de la línea 1 debe ser mayor que cero.»; precio negativo → «El precio de la línea 1 no puede ser negativo.»; cantidad o precio `null` (texto no válido) → «Revisa la cantidad de la línea 1: no es un número válido.» o «Revisa el precio de la línea 1: no es un número válido.»; precio `0` válido; el presupuesto de referencia → lista vacía. Cada error es `{campo, mensaje}` con `campo` del tipo `"lineas"`, `"cliente.nombre"`, `"cliente.tipo"`, `"lineas.1.cantidad"`…

### Implementación de US1

- [X] T016 [P] [US1] Implementar `web/js/logica/numeracion.js` según data-model («Contadores de numeración»): `siguienteNumero(contadores, fechaISO)` (año = los 4 primeros caracteres de `fechaISO`; `n = (contadores[año] ?? 0) + 1`; número = `año + "-" + String(n).padStart(3, "0")`; devuelve contadores nuevos sin mutar los recibidos; el contador nunca baja) y `prepararPrimerGuardado(presupuesto, perfil, contadores, hoyISO)` (asigna número y `fechaEmision`, que son inmutables, y la copia `emisor` del perfil, que solo se toma en el primer guardado). Exportar también `ordenNumero(numero)` → `[año, secuencia]` numéricos para ordenar listas. Hacer pasar T014
- [X] T017 [P] [US1] Implementar `validarPresupuesto(presupuesto)` en `web/js/logica/validacion.js` con las reglas y textos exactos de la tabla «Reglas de validación al guardar» de data-model: «Sin líneas», «Cliente sin nombre» (nombre o razón social **obligatorio**), «Cliente sin tipo» (`tipo` **obligatorio**: `"empresa"` o `"particular"`), «Línea sin descripción», «Cantidad ≤ 0» (`cantidadMilesimas` **> 0**), «Precio negativo» (`precioCentimos` **≥ 0**; 0,00 € permitido) y «Número no válido». NIF, dirección, email y teléfono del cliente son **opcionales**. Devuelve una lista de `{campo, mensaje}`, vacía si es válido. Hacer pasar T015
- [X] T018 [US1] Crear `web/js/pantallas/editor.js` con `pintar(contenedor, {id})` (ruta `#/presupuesto/nuevo` sin `id`, o `#/presupuesto/{id}`; si el id no existe, aviso «No se ha encontrado el presupuesto.» y vuelta a `#/`). Mantener en memoria un borrador con la forma `Presupuesto` del data-model; un presupuesto nuevo empieza con `cliente` vacío (`tipo: ""`, sin valor por defecto), una línea en blanco con cantidad 1 (`cantidadMilesimas: 1000`) y precio vacío, `retencion` = `perfil.retencionPorDefecto` copiado, y `nota: ""`. Pintar, en este orden ([contracts/pantallas.md](contracts/pantallas.md) §2): cabecera (número, fecha de emisión y «Válido hasta» = `sumarDias(fechaEmision, 30)` formateados, o «Presupuesto nuevo (sin número)»; ninguno editable); bloque Cliente con campos nombre o razón social\*, tipo\* (dos radios «Empresa/autónomo» y «Particular»), NIF, dirección (textarea), email y teléfono; bloque Nota/condiciones (textarea); bloque de acciones. Cada cambio en un campo actualiza el borrador y llama a `marcarCambiosSinGuardar(true)`. Registrar las dos rutas en `web/js/app.js`
- [X] T019 [US1] Añadir el bloque de **líneas** en `web/js/pantallas/editor.js`: botón «Añadir línea» (añade una línea en blanco con cantidad 1); en cada línea, descripción (textarea de una fila que crece), cantidad y precio unitario (`<input type="text" inputmode="decimal">`, leídos con `leerCantidad`/`leerImporte`, conservando el texto escrito si aún no es válido), importe calculado de solo lectura y botones «Subir», «Bajar» y «Eliminar línea» (con `aria-label` que incluya el número de línea). En móvil cada línea se pinta como `.tarjeta`; desde 768 px como fila de tabla (solo CSS en `web/estilos.css`)
- [X] T020 [US1] Añadir los bloques **Retención** y **Totales** en `web/js/pantallas/editor.js`: interruptor «Aplicar retención» y radios «15 %» / «7 %»; si `cliente.tipo === "particular"`, poner `retencion.aplicada = false`, deshabilitar el interruptor y mostrar «No aplicable a particulares» (FR-018). Totales con `calcularTotales`: «Base imponible», «IVA (21 %)», «Retención IRPF (15 %|7 %)» como `-` + importe, o «No aplicable» si es particular, u oculta si está desactivada, y «Total» destacado. **Recalcular y repintar solo los importes de línea y los totales en cada evento `input`** (sin repintar el formulario, para no perder el foco ni el teclado del móvil) al cambiar cualquier línea, la retención o el tipo de cliente (FR-019)
- [X] T021 [US1] Implementar «Guardar» en `web/js/pantallas/editor.js`: convertir el borrador, ejecutar `validarPresupuesto`; si hay errores, pintar cada mensaje bajo su campo (`.error-campo`), un resumen arriba con `mostrarAviso(…, "error")`, y no guardar. Si es válido: si no tiene número, usar `prepararPrimerGuardado(borrador, datos.perfil, datos.contadores, hoyISO())` con `id = nuevoId()` y añadirlo a `presupuestos`; si ya lo tiene, sustituirlo en la lista **conservando** `numero`, `fechaEmision` y `emisor` del guardado anterior. Guardar el documento completo con una sola llamada a `guardarDatos`, `marcarCambiosSinGuardar(false)`, aviso «Presupuesto 2026-001 guardado» con su número, y si era nuevo cambiar la ruta a `#/presupuesto/{id}` sin preguntar por cambios. Si `datos.perfil.nombre` está vacío, mostrar además, sin bloquear, «Tu perfil está vacío: el PDF saldrá sin tus datos de emisor.» con enlace a `#/perfil`
- [X] T022 [P] [US1] Implementar `web/js/pdf.js` con `descargarPdf(presupuesto, datos)`: cargar bajo demanda, solo la primera vez, `vendor/pdfmake.min.js` y `vendor/vfs_fonts.js` insertando `<script>` y esperando a su `onload` (según lo anotado en T004 sobre cómo registrar las fuentes en 0.3.x), con aviso «Preparando el PDF…» mientras carga. Construir un documento A4 vertical según [contracts/pantallas.md](contracts/pantallas.md) §3: arriba a la izquierda, el nombre del emisor en grande (el logo se añade en US2); arriba a la derecha, «PRESUPUESTO», número, «Fecha: dd/mm/aaaa» y «Válido hasta: dd/mm/aaaa»; datos del emisor desde `presupuesto.emisor` (**no** desde el perfil actual), solo los rellenos; «Para:» con los datos rellenos de `presupuesto.cliente`; tabla `Descripción | Cantidad | Precio unitario | Importe` con `headerRows: 1` (cabecera repetida en cada página), descripciones completas sin cortar e importes alineados a la derecha con `formatearEuros`; bloque de totales (Base imponible, IVA (21 %), Retención IRPF (x %) solo si se aplica, **TOTAL**) dentro de un contenedor con `unbreakable: true` para que nunca quede partido entre páginas; nota si existe. Si el emisor no tiene nombre, la cabecera izquierda queda vacía, sin texto inventado. Descargar como `presupuesto-{numero}.pdf`. **No** añadir número de página ni pie
- [X] T023 [US1] Implementar «Descargar PDF» en `web/js/pantallas/editor.js`: ejecutar exactamente el mismo flujo que «Guardar» (T021) y, solo si ha guardado bien, llamar a `descargarPdf(presupuestoGuardado, obtenerDatos())`. Si la generación falla, aviso de error «No se ha podido generar el PDF. Inténtalo de nuevo.»
- [X] T024 [US1] Implementar «Eliminar» en `web/js/pantallas/editor.js` (solo en presupuestos guardados): `confirmar("¿Eliminar el presupuesto {numero}? Su número no se volverá a usar.")`; si se acepta, quitarlo de `presupuestos` **sin tocar** `contadores` (el número no se reutiliza, FR-024), `guardarDatos`, `marcarCambiosSinGuardar(false)`, aviso de éxito y navegar a `#/`
- [X] T025 [P] [US1] Crear `web/js/pantallas/lista.js` y registrarla en `#/` dentro de `web/js/app.js`: botón principal «Nuevo presupuesto» (→ `#/presupuesto/nuevo`) siempre visible; lista de presupuestos ordenada del más reciente al más antiguo con `ordenNumero` (año descendente y, dentro del año, secuencia descendente), donde cada fila muestra **número, fecha de emisión (`dd/mm/aaaa`), nombre del cliente y total** (`calcularTotales(p).total` con `formatearEuros`) y al pulsarla abre `#/presupuesto/{id}`; **sin buscador ni filtros**. Estado inicial (FR-034) si no hay presupuestos: `.estado-vacio` con un texto de bienvenida y las acciones «Configura tu perfil» (→ `#/perfil`, solo si `perfil.nombre` está vacío) y «Crea tu primer presupuesto» (→ `#/presupuesto/nuevo`)

**Checkpoint**: la app ya sirve para trabajar (MVP). Validar con quickstart A1–A12 y E3–E6, y con `npm test`. Se puede publicar.

---

## Phase 4: User Story 2 - Configurar mi marca una sola vez (Priority: P2)

**Goal**: perfil con datos, logo y retención por defecto, aplicados a cada presupuesto nuevo y congelados en los ya guardados.

**Independent Test**: guardar el perfil con logo, crear un presupuesto y comprobar que el PDF sale con logo, nombre, NIF y contacto; después cambiar el logo y comprobar que el PDF del presupuesto anterior no cambia (quickstart B1–B6).

### Pruebas de la lógica de US2

- [X] T026 [P] [US2] Añadir pruebas a `tests/validacion.test.js` para `validarLogo({tipo, tamanoBytes})` y `validarEmail(texto)`: `image/png` y `image/jpeg` de 1.048.576 bytes son válidos; 1.048.577 bytes, `image/gif`, `image/webp` o `image/svg+xml` → «El logo debe ser una imagen PNG o JPG de 1 MB como máximo.»; email vacío válido; email sin `@` → «Revisa el email: le falta la @.». Crear `tests/logos.test.js` con pruebas para `logosEnUso(datos)` y `quitarLogosHuerfanos(datos)`: un logo usado solo por un presupuesto guardado se conserva; uno no usado ni por el perfil ni por ningún presupuesto se elimina

### Implementación de US2

- [X] T027 [P] [US2] Añadir a `web/js/logica/validacion.js`: `validarLogo({tipo, tamanoBytes})` (solo `"image/png"` o `"image/jpeg"`, **1 MB como máximo** = 1.048.576 bytes) y `validarEmail(texto)` (opcional; si se rellena debe contener `@`). Crear `web/js/logica/logos.js` con `logosEnUso(datos)` (conjunto de `logoId` del perfil y de todos los `presupuestos[].emisor.logoId`) y `quitarLogosHuerfanos(datos)` (documento nuevo cuyo `logos` solo contiene los que están en uso). Hacer pasar T026
- [X] T028 [US2] Crear `web/js/pantallas/perfil.js` y registrarla en `#/perfil` dentro de `web/js/app.js` ([contracts/pantallas.md](contracts/pantallas.md) §4): campos nombre o razón social, NIF, email, teléfono y dirección (textarea), todos opcionales; interruptor «Aplicar retención por defecto» y radios «15 %» / «7 %» (`retencionPorDefecto`, por defecto desactivada al 15 %); botón «Guardar perfil» que valida el email con `validarEmail`, guarda el perfil con `guardarDatos` y avisa «Perfil guardado». Marcar cambios sin guardar al editar
- [X] T029 [US2] Añadir el **logo** en `web/js/pantallas/perfil.js`: vista previa del logo actual (`datos.logos[perfil.logoId]`) o el texto «Sin logo»; «Cambiar logo» con `<input type="file" accept="image/png,image/jpeg">`, que valida con `validarLogo({tipo: file.type, tamanoBytes: file.size})` y, si falla, avisa con el mensaje y **conserva el logo anterior**; si es válido, lo lee como `dataURL` con `FileReader`, crea una entrada nueva `logos[nuevoId()] = dataURL` (sin sobrescribir la anterior) y apunta `perfil.logoId` a ella; «Quitar logo» pone `perfil.logoId = null`. En ambos casos aplicar `quitarLogosHuerfanos` antes de `guardarDatos`, para que un logo usado por presupuestos ya guardados se conserve (aclaración 1 de la spec)
- [X] T030 [US2] Ampliar `web/js/pdf.js`: si `presupuesto.emisor.logoId` existe en `datos.logos`, mostrar la imagen arriba a la izquierda (`fit: [150, 70]`) en lugar del nombre; si no hay logo, mostrar el nombre o razón social del emisor en grande (FR-028). Los datos del emisor siguen saliendo **siempre** de `presupuesto.emisor`, nunca del perfil actual
- [X] T031 [US2] Comprobar en `web/js/pantallas/editor.js` que un presupuesto **nuevo** toma `retencion` de `perfil.retencionPorDefecto` (copiado, no por referencia) y que cambiarla en el presupuesto no modifica el perfil (US2-3), y que editar y guardar un presupuesto ya guardado **no** actualiza su `emisor` (US2-4). Corregir lo que no se cumpla

**Checkpoint**: US1 y US2 funcionan. Validar con quickstart B1–B6.

---

## Phase 5: User Story 3 - Catálogo de servicios (Priority: P3)

**Goal**: guardar servicios habituales y añadirlos a un presupuesto con un toque, copiando descripción y precio.

**Independent Test**: crear tres servicios, montar un presupuesto eligiéndolos y comprobar que las líneas se rellenan con el precio guardado y que cambiarlo en el presupuesto no altera el catálogo (quickstart C1–C4).

- [X] T032 [P] [US3] Añadir pruebas a `tests/validacion.test.js` para `validarServicio({descripcion, precioCentimos})`: descripción vacía → «Escribe la descripción del servicio.»; precio `null` → «Revisa el precio: no es un número válido.»; precio negativo → «El precio no puede ser negativo.»; precio `0` válido
- [X] T033 [P] [US3] Añadir `validarServicio` a `web/js/logica/validacion.js`: `descripcion` **obligatoria** (no vacía) y `precioCentimos` **obligatorio**, entero **≥ 0** (0,00 € permitido; negativo no). Hacer pasar T032
- [X] T034 [US3] Crear `web/js/pantallas/catalogo.js` y registrarla en `#/catalogo` dentro de `web/js/app.js` ([contracts/pantallas.md](contracts/pantallas.md) §5): lista de servicios (descripción y precio formateado) con «Editar» y «Eliminar» (`confirmar("¿Eliminar el servicio «{descripcion}»? Los presupuestos ya guardados no cambian.")`); formulario «Nuevo servicio» / edición con descripción\* y precio\* (`inputmode="decimal"`, leído con `leerImporte`), validado con `validarServicio`; `id = nuevoId()` al crear; guardar con `guardarDatos`. Estado vacío: «Aún no tienes servicios. Guarda aquí lo que ofreces habitualmente para añadirlo a tus presupuestos con un toque.»
- [X] T035 [US3] Añadir «Añadir del catálogo» en el bloque de líneas de `web/js/pantallas/editor.js` (solo si hay servicios): un `<select>` con los servicios (descripción y precio) que, al elegir uno, **añade una línea nueva** con su `descripcion` y `precioCentimos` **copiados** y cantidad 1, y recalcula los totales. No queda ningún vínculo entre la línea y el servicio (FR-006); escribir líneas a mano nunca añade nada al catálogo (FR-007)

**Checkpoint**: validar con quickstart C1–C4.

---

## Phase 6: User Story 4 - Agenda de clientes (Priority: P4)

**Goal**: guardar clientes y elegirlos al crear un presupuesto, con su tipo y su consecuencia fiscal.

**Independent Test**: crear un cliente empresa y otro particular, elegirlos en un presupuesto y comprobar que se rellenan los datos y que la retención se comporta según el tipo; cambiar después la dirección del cliente y comprobar que el presupuesto guardado conserva la antigua (quickstart D1–D3).

- [X] T036 [P] [US4] Añadir pruebas a `tests/validacion.test.js` para `validarCliente(cliente)`: nombre vacío → «Escribe el nombre o la razón social del cliente.»; tipo distinto de `"empresa"`/`"particular"` → «Indica si el cliente es empresa/autónomo o particular.»; email sin `@` → «Revisa el email: le falta la @.»; con solo nombre y tipo es válido
- [X] T037 [US4] Añadir `validarCliente(cliente)` a `web/js/logica/validacion.js` (después de T033: ambas modifican `validacion.js`): `nombre` **obligatorio** (no vacío), `tipo` **obligatorio** (`"empresa"` o `"particular"`; `"empresa"` equivale a «empresa/autónomo»), `nif`, `direccion` y `telefono` **opcionales**, `email` opcional validado con `validarEmail`. Reutilizar en `validarPresupuesto` los mismos textos para el cliente del presupuesto. Hacer pasar T036
- [X] T038 [US4] Crear `web/js/pantallas/clientes.js` y registrarla en `#/clientes` dentro de `web/js/app.js` ([contracts/pantallas.md](contracts/pantallas.md) §6): lista con nombre y tipo («Empresa/autónomo» o «Particular») y acciones «Editar» y «Eliminar» (`confirmar("¿Eliminar a {nombre} de tu agenda? Los presupuestos ya guardados no cambian.")`); formulario nuevo/edición con nombre\*, tipo\* (radios, sin valor por defecto), NIF, dirección (textarea), email y teléfono, validado con `validarCliente`; `id = nuevoId()` al crear; guardar con `guardarDatos`. Estado vacío: «Aún no tienes clientes guardados. Guárdalos aquí para no volver a escribir sus datos en cada presupuesto.»
- [X] T039 [US4] Añadir «Elegir de mi agenda» al bloque Cliente de `web/js/pantallas/editor.js` (solo si hay clientes): un `<select>` que al elegir un cliente **copia** `nombre, tipo, nif, direccion, email, telefono` en `borrador.cliente` (sin guardar ningún vínculo con el cliente de la agenda, FR-010), repinta los campos del cliente y aplica la regla de retención de T020 (si es particular, retención desactivada y bloqueada). Los campos siguen siendo editables después

**Checkpoint**: validar con quickstart D1–D3.

---

## Phase 7: User Story 5 - Duplicar un presupuesto anterior (Priority: P5)

**Goal**: crear un presupuesto nuevo a partir de uno anterior con un toque.

**Independent Test**: duplicar el 2026-001 y comprobar que se crea y abre el 2026-002 con las mismas líneas, cliente y condiciones, y que el 2026-001 no ha cambiado (quickstart E1–E2).

- [X] T040 [P] [US5] Añadir pruebas a `tests/numeracion.test.js` para `crearDuplicado(original, perfil, contadores, hoyISO, idNuevo)`: la copia tiene `id = idNuevo`, número siguiente de la serie, `fechaEmision = hoyISO`, `emisor` tomado del **perfil actual**, y `cliente`, `lineas`, `retencion` y `nota` iguales al original pero como **copias independientes** (modificar la copia no altera el original); el original y los contadores recibidos no se modifican
- [X] T041 [P] [US5] Implementar `crearDuplicado(original, perfil, contadores, hoyISO, idNuevo)` en `web/js/logica/numeracion.js`: copia profunda (`structuredClone`) de `cliente`, `lineas`, `retencion` y `nota`, sin `numero`/`fechaEmision`/`emisor`, y después `prepararPrimerGuardado(copia, perfil, contadores, hoyISO)`. Devuelve `{presupuesto, contadores}`. Hacer pasar T040
- [X] T042 [US5] Añadir el botón «Duplicar» en `web/js/pantallas/editor.js` (solo en presupuestos guardados): si hay cambios sin guardar, preguntar antes con `confirmar("Tienes cambios sin guardar en este presupuesto. ¿Duplicar la versión guardada?")`; crear la copia con `crearDuplicado(guardado, datos.perfil, datos.contadores, hoyISO(), nuevoId())`, añadirla a `presupuestos` y guardar copia y contadores en **una sola** llamada a `guardarDatos` (US5-1); aviso «Creado el presupuesto {numero} a partir del {numeroOriginal}» y navegar a `#/presupuesto/{idNuevo}`

**Checkpoint**: validar con quickstart E1–E2.

---

## Phase 8: User Story 6 - Copia de seguridad de mis datos (Priority: P6)

**Goal**: exportar todos los datos a un fichero y restaurarlos en el mismo equipo o en otro.

**Independent Test**: exportar la copia, importarla en un navegador vacío y comprobar que perfil, catálogo, clientes y presupuestos aparecen íntegros y que la numeración continúa (quickstart F1–F5).

- [X] T043 [P] [US6] Escribir pruebas en `tests/copia.test.js` para `web/js/logica/copia.js` según [contracts/copia-seguridad.md](contracts/copia-seguridad.md): `validarCopia` rechaza con `{ok:false, motivo:"invalida"}` un objeto sin `app`, con `app` distinto de `"PresupuestosPro"`, sin `perfil`/`logos`/`clientes`/`servicios`/`presupuestos`/`contadores` del tipo correcto, con un presupuesto cuyo `numero` no cumpla `/^\d{4}-\d{3,}$/`, con `fechaEmision` no válida o con una línea con `cantidadMilesimas` ≤ 0, `precioCentimos` < 0 o valores no enteros; rechaza con `motivo:"version"` si `version > 1`; acepta el ejemplo del contrato. `normalizarContadores` sube `contadores["2026"]` de `1` a `7` si existe un presupuesto `"2026-007"` y no lo baja nunca. `tieneDatos` es falso para el documento inicial y verdadero si hay algún presupuesto, cliente, servicio o `perfil.nombre`. `prepararExportacion(datos, instanteISO)` añade `exportadoEl` sin modificar `datos`, y `prepararImportacion(objeto)` quita `exportadoEl` y aplica `normalizarContadores`
- [X] T044 [P] [US6] Implementar `web/js/logica/copia.js` según las «Reglas de importación» 2 a 5 de [contracts/copia-seguridad.md](contracts/copia-seguridad.md): `VERSION_ACTUAL = 1`, `validarCopia(objeto)`, `normalizarContadores(datos)`, `tieneDatos(datos)`, `prepararExportacion(datos, instanteISO)`, `prepararImportacion(objeto)` y `nombreFicheroCopia(hoyISO)` → `"presupuestospro-copia-AAAA-MM-DD.json"`. Hacer pasar T043
- [X] T045 [US6] Crear `web/js/pantallas/copia.js` y registrarla en `#/copia` dentro de `web/js/app.js` ([contracts/pantallas.md](contracts/pantallas.md) §7): texto «Tus datos solo están en este navegador. Si lo limpias o cambias de equipo, los perderás. Descarga una copia de vez en cuando y guárdala en un lugar seguro.»; botón «Exportar copia» que descarga `JSON.stringify(prepararExportacion(obtenerDatos(), new Date().toISOString()))` como `application/json` con `nombreFicheroCopia(hoyISO())` usando `descargarFichero`; botón «Importar copia» con `<input type="file" accept=".json,application/json">` que lee el texto, hace `JSON.parse` dentro de `try` y aplica `validarCopia`. Si el fichero no es válido: «Este fichero no es una copia de seguridad válida de PresupuestosPro. Tus datos actuales no se han modificado.»; si es de una versión posterior: «Esta copia se hizo con una versión más nueva de PresupuestosPro. Actualiza la aplicación para poder importarla.». Si es válido y `tieneDatos(obtenerDatos())`, pedir `confirmar("Vas a sustituir todos tus datos actuales por los de la copia. Esta acción no se puede deshacer. ¿Continuar?")`; si se acepta (o no había datos), `guardarDatos(prepararImportacion(objeto))` en una sola escritura, aviso «Copia importada correctamente.» y navegar a `#/`
- [X] T046 [US6] Añadir en `web/js/pantallas/perfil.js` un enlace visible «Copia de seguridad» a `#/copia` (el menú no tiene entrada propia para la copia, según [contracts/pantallas.md](contracts/pantallas.md)). Si US2 aún no está hecha, añadir el enlace temporalmente en `web/js/pantallas/lista.js`

**Checkpoint**: todas las historias funcionan. Validar con quickstart F1–F5.

---

## Phase 9: Polish & cross-cutting concerns

**Purpose**: repaso final de móvil, idioma, accesibilidad y publicación.

- [X] T047 [P] Revisar `web/estilos.css` y todas las pantallas a 320, 360, 768 y 1280 px de ancho: sin desplazamiento horizontal ni texto cortado (SC-011), menú sin tapar botones, editor usable con el teclado del móvil abierto y totales visibles al final del formulario. Corregir en `web/estilos.css`
- [X] T048 [P] Revisar textos en `web/js/pantallas/*.js`, `web/js/pdf.js`, `web/js/ui.js` y `web/js/app.js`: todo en español de España, sin textos en inglés ni de depuración, y todos los importes visibles con `formatearEuros` (SC-012). Comprobar que en ningún sitio se usa `innerHTML` con datos escritos por el usuario
- [X] T049 [P] Revisar accesibilidad básica en `web/js/pantallas/*.js`: cada campo con `<label for>` visible, errores enlazados al campo con `aria-describedby`, botones de iconos con `aria-label` y foco visible en `web/estilos.css`
- [X] T050 Ejecutar `npm test` desde la raíz y corregir cualquier fallo en `web/js/logica/`
- [ ] T051 Ejecutar la validación manual completa de `specs/001-presupuestos-pdf-freelance/quickstart.md` (secciones A a H) con `npx serve web` en ordenador y, publicada con HTTPS, en un móvil real (G1–G3 y F1). Anotar los fallos y corregirlos en el fichero afectado
- [X] T052 Repasar el cumplimiento de la constitución sobre el código final: no hay funcionalidades fuera de la spec (principio III), no hay claves ni secretos en `web/` (principio V) y la carpeta `web/` es todo lo que se publica (research D8). Actualizar `web/vendor/LEEME.txt` si alguna versión de librería cambió

---

## Dependencies & Execution Order

### Dependencias entre fases

- **Setup (fase 1)**: sin dependencias.
- **Foundational (fase 2)**: depende de Setup. **Bloquea todas las historias.**
- **US1 (fase 3)**: depende de Foundational. Es el MVP.
- **US2 a US6 (fases 4 a 8)**: dependen de Foundational y del **editor de US1** (`web/js/pantallas/editor.js`), porque todas añaden algo a esa pantalla o la usan:
  - **US2 (perfil)**: amplía el editor (T031) y `pdf.js` (T030).
  - **US3 (catálogo)** y **US4 (clientes)**: su pantalla propia es independiente; solo T035 y T039 tocan el editor.
  - **US5 (duplicar)**: solo toca el editor.
  - **US6 (copia)**: independiente del editor; T046 pone el enlace en el perfil de US2 o, si aún no existe, en la lista de US1.
- **Polish (fase 9)**: después de las historias que se quieran publicar.

### Orden recomendado (una sola persona)

Setup → Foundational → **US1 (publicar MVP)** → US2 → US3 → US4 → US5 → US6 → Polish.

Aviso para quien quiera publicar a usuarios reales: **US6 (copia de seguridad) es imprescindible antes de que alguien confíe datos reales a la app** (spec, US6). Si se publica antes, que sea solo para pruebas.

### Dentro de cada historia

- Pruebas de la lógica (`tests/`) → lógica pura (`web/js/logica/`) → pantallas → integración en el editor.
- Las tareas sobre `web/js/pantallas/editor.js` se hacen **en orden** (mismo fichero, nunca en paralelo).

### Oportunidades de paralelismo

- Setup: T003, T004, T005 y T006 en paralelo.
- Foundational: T007 + T008 (formato), T009 + T010 (cálculos) y T011 (ui) en paralelo; T012 (almacén, usa T011) y T013 después.
- US1: T014–T017 (pruebas y lógica) en paralelo; T022 (`pdf.js`) y T025 (`lista.js`) en paralelo con el editor (T018–T021); T023 y T024 al final.
- US3, US4 y US6: pantallas propias en ficheros distintos (`catalogo.js`, `clientes.js`, `copia.js`), que se pueden hacer en paralelo entre sí. Solo T035 y T039 compiten por el editor, y T033 y T037 modifican el mismo fichero (`validacion.js`): una detrás de otra.

---

## Parallel Example: User Story 1

```bash
# Pruebas y lógica pura de US1, a la vez (ficheros distintos):
Task: "T014 Pruebas de numeración en tests/numeracion.test.js"
Task: "T015 Pruebas de validación en tests/validacion.test.js"
Task: "T016 Implementar web/js/logica/numeracion.js"
Task: "T017 Implementar validarPresupuesto en web/js/logica/validacion.js"

# Mientras se construye el editor (T018 → T019 → T020 → T021), en paralelo:
Task: "T022 Generación del PDF en web/js/pdf.js"
Task: "T025 Lista de presupuestos en web/js/pantallas/lista.js"
```

## Parallel Example: US3 + US4 + US6 (tras US1)

```bash
Task: "T034 Pantalla de catálogo en web/js/pantallas/catalogo.js"
Task: "T038 Pantalla de clientes en web/js/pantallas/clientes.js"
Task: "T045 Pantalla de copia de seguridad en web/js/pantallas/copia.js"
```

---

## Implementation Strategy

### MVP primero (solo US1)

1. Fase 1 (Setup) y fase 2 (Foundational).
2. Fase 3 (US1).
3. **Parar y validar**: `npm test` + quickstart A1–A12, E3–E5.
4. Publicar la carpeta `web/` (Netlify Drop o GitHub Pages) **para pruebas**: el freelancer ya puede emitir presupuestos correctos en PDF.

### Entrega incremental

1. Setup + Foundational → base lista.
2. US1 → validar → publicar (MVP de pruebas).
3. US2 → validar → publicar (PDF con marca propia).
4. US3 + US4 → validar → publicar (objetivo de los 5 minutos, SC-006).
5. US5 → validar → publicar.
6. US6 → validar → publicar (**apta para datos reales**).
7. Polish → validación completa del quickstart.

Cada historia añade valor sin romper las anteriores; repetir `npm test` y las comprobaciones de las historias ya hechas antes de cada publicación.

---

## Notes

- [P] = ficheros distintos y sin dependencias pendientes.
- La etiqueta [USx] permite seguir cada tarea hasta su historia de la spec.
- Las pruebas de `tests/` se escriben antes que su lógica y deben fallar primero.
- Detenerse en cada checkpoint para validar la historia por separado.
- Evitar: tareas vagas, dos tareas a la vez sobre `editor.js`, y cualquier funcionalidad que no esté en la spec.
