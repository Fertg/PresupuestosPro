# Investigación (fase 0): PresupuestosPro v0

**Fecha**: 2026-09-22 | **Plan**: [plan.md](plan.md) | **Spec**: [spec.md](spec.md)

Cada decisión se explica primero en lenguaje de negocio y después con el detalle técnico
que necesita quien la construya. Criterio común: **la opción más simple que cumple la spec**
(constitución, principio I).

---

## D1. Tipo de aplicación: una página web que funciona entera en el navegador

**En lenguaje de negocio**: PresupuestosPro es una página web que, una vez abierta, hace todo
en el propio móvil u ordenador del freelancer: calcula, guarda y genera el PDF. No hay
servidor propio, ni cuentas, ni base de datos en la nube. Es lo más barato de publicar
(gratis en la práctica), lo más rápido de poner online y lo que la spec pide (FR-029, FR-030):
los datos no salen del equipo.

- **Decisión**: aplicación web estática (HTML, CSS y JavaScript) sin servidor de aplicación.
- **Motivo**: cumple FR-029/FR-030 por diseño; no hay nada que mantener, securizar ni pagar
  en un servidor; funciona igual en móvil, tablet y ordenador (FR-033).
- **Alternativas descartadas**:
  - *Web con servidor y base de datos*: contradice FR-030 y la indicación de no usar nube.
  - *App móvil nativa*: fuera de alcance según la spec; multiplica el trabajo por dos.
  - *App de escritorio (Electron)*: no llega al móvil y complica la distribución.

## D2. Sin framework y sin paso de compilación

**En lenguaje de negocio**: la app se escribe con las herramientas que ya trae cualquier
navegador. No hay que instalar ni actualizar un «motor» externo para construirla, y la carpeta
del proyecto es exactamente lo que se publica. Menos piezas significa menos cosas que se
rompen y un arranque inmediato.

- **Decisión**: JavaScript estándar con módulos del navegador (`<script type="module">`),
  sin React/Vue/etc. y sin empaquetador (Vite, webpack…).
- **Motivo**: son unas seis pantallas con formularios y una lista. El recálculo al teclear
  (FR-019) se resuelve escuchando los cambios de los campos, sin necesidad de un framework.
- **Alternativas descartadas**:
  - *React/Vue con Vite*: añade dependencias, un paso de compilación y conocimientos
    específicos que no aportan nada a este tamaño de producto.
  - *Web Components / librerías de estado*: capas «por si acaso» (principio I).

## D3. Dónde se guardan los datos: en el navegador (IndexedDB) con una librería mínima

**En lenguaje de negocio**: todo se guarda en el propio navegador del equipo, sin registrarse.
Elegimos el almacén del navegador pensado para volúmenes medianos porque el logo (hasta 1 MB)
se guarda junto a los presupuestos, y el almacén pequeño (el que usa la mayoría de webs para
recordar preferencias) se llenaría con unos pocos logos.

- **Decisión**: IndexedDB a través de `idb-keyval` 6.x (≈ 1 KB, una sola función para leer y
  otra para escribir). Todos los datos se guardan como **un único documento** (ver
  [data-model.md](data-model.md)).
- **Motivo**:
  - `localStorage` tiene un tope de unos 5 MB por web y solo guarda texto: un logo de 1 MB
    ocupa ≈ 1,4 MB como texto, así que tres o cuatro logos lo agotarían.
  - IndexedDB admite cientos de MB en móviles y ordenadores actuales.
  - Guardar un único documento hace que la copia de seguridad (FR-031) sea literalmente ese
    documento: exportar e importar no necesitan conversión.
  - Con «decenas de presupuestos al año» el documento pesa unos pocos KB más los logos; leerlo
    y escribirlo entero es instantáneo.
- **Alternativas descartadas**:
  - *`localStorage`*: se queda corto por los logos (ver arriba).
  - *IndexedDB «a mano»*: su interfaz es verbosa y propensa a errores; `idb-keyval` la reduce
    a `get`/`set` sin coste apreciable.
  - *Base de datos en la nube (Firebase, Supabase…)*: contradice FR-030 y la indicación
    explícita de esta versión.

### D3.1 Riesgo de borrado por el navegador y cómo se mitiga

**En lenguaje de negocio**: los navegadores pueden borrar los datos de una web en situaciones
concretas (el usuario «limpia el navegador», o Safari en iPhone/iPad borra los datos de webs
que no se han visitado en 7 días si no se han añadido a la pantalla de inicio). Es el motivo
por el que la copia de seguridad (US6) es imprescindible.

- **Mitigaciones incluidas** (sin añadir funciones fuera de la spec):
  1. Al arrancar, la app pide al navegador que trate sus datos como persistentes
     (`navigator.storage.persist()`). Es una línea y reduce el riesgo en Chrome, Edge y Firefox.
  2. La copia de seguridad (FR-031) es la red de seguridad real.
- **Pendiente como propuesta (no se construye)**: un recordatorio para exportar la copia, o
  convertir la app en instalable (PWA). No están en la spec (principio III); se anotan para
  una versión futura.

## D4. Generación del PDF: `pdfmake` dentro del navegador

**En lenguaje de negocio**: el PDF se crea en el propio dispositivo, al momento y sin conexión
a ningún servicio. Usamos una librería consolidada que ya sabe hacer lo difícil: partir en
páginas, ajustar textos largos, insertar el logo y no dejar el cuadro de totales cortado entre
dos páginas.

- **Decisión**: `pdfmake` 0.3.x (última publicada: 0.3.11), con su fuente Roboto incluida.
  Se copia el fichero dentro del proyecto (carpeta `web/vendor/`), no se carga de internet.
- **Motivo**:
  - Describe el documento como una estructura de datos (cabecera, tabla, totales), fácil de leer
    y de cambiar.
  - Pagina las tablas repitiendo la cabecera y ajusta las descripciones largas sin cortarlas
    (casos límite de la spec).
  - Permite marcar el bloque de totales como «no partible», que es justo lo que pide la spec.
  - Descarga directa del fichero en ordenador, Android e iPhone.
- **Alternativas descartadas**:
  - *Imprimir la página a PDF (función del navegador)*: cero dependencias, pero en móvil no es
    una descarga real (en iPhone obliga a pasar por el menú de compartir) y el resultado varía
    según el navegador. No cumple bien «pulsa Descargar PDF y obtiene un documento».
  - *jsPDF + autoTable*: válido, pero el diseño se hace con coordenadas a mano y evitar que los
    totales queden partidos requiere cálculo manual.
  - *Generar el PDF en un servidor*: contradice FR-030.
- **Coste**: ≈ 2 MB (librería + fuente) que el navegador descarga una sola vez y después guarda
  en caché. Se carga solo al pulsar «Descargar PDF», para que la primera pantalla abra rápido
  en el móvil.

## D5. Dinero sin errores de redondeo: todo en céntimos

**En lenguaje de negocio**: los ordenadores cometen errores diminutos al operar con decimales
(el famoso 0,1 + 0,2 = 0,30000000000000004). En un presupuesto un céntimo de diferencia es un
error visible. Por eso todos los importes se guardan y se calculan como números enteros de
céntimos, y solo se convierten a «1.234,56 €» para mostrarlos.

- **Decisión**:
  - Precios en **céntimos enteros** (1.500,00 € → `150000`).
  - Cantidades en **milésimas enteras** (1,5 horas → `1500`), lo que admite hasta tres
    decimales en la cantidad.
  - Importe de línea = `redondeo(cantidadMilesimas × precioCentimos / 1000)`.
  - Base = suma de importes de línea. IVA = `redondeo(base × 21 / 100)`.
    Retención = `redondeo(base × porcentaje / 100)`. Total = base + IVA − retención.
  - `redondeo` = mitad hacia arriba (2,345 → 2,35), calculado con aritmética entera
    `(numerador + divisor/2) div divisor`. Todos los valores son ≥ 0, así que no hay casos de
    números negativos.
- **Motivo**: reproduce exactamente las reglas de redondeo de la spec (sección Assumptions) y
  garantiza SC-001, SC-002, SC-003 y SC-009 al céntimo.
- **Comprobación del ejemplo de referencia**: base 200.000 cts; IVA 42.000; retención 15 %
  30.000 → total 212.000 cts = **2.120,00 €**; al 7 % 14.000 → **2.280,00 €**; sin retención
  → **2.420,00 €**.
- **Alternativa descartada**: operar con decimales normales y redondear al final (riesgo de
  desvíos de un céntimo); librerías de decimales (dependencia innecesaria).

## D6. Formato español de números y fechas

**En lenguaje de negocio**: todo importe se ve como `1.234,56 €`, también los de cuatro cifras.
Hay una trampa conocida: la función estándar del navegador para formato español escribe
`1500,00 €` (sin punto de miles) en los números de cuatro cifras, lo que incumpliría SC-012.

- **Decisión**: una función propia y corta `formatearEuros(centimos)` que siempre pone el punto
  de miles, la coma decimal, dos decimales y ` €`. Fechas en formato `dd/mm/aaaa`.
- **Entrada de números**: los campos de precio y cantidad aceptan coma decimal
  (`1500,50`, `1.500,50` o `1500.50`) y abren el teclado numérico en el móvil
  (`inputmode="decimal"`).
- **Alternativa descartada**: `Intl.NumberFormat('es-ES')` sin más (falla con 4 cifras);
  `useGrouping: 'always'` funciona en navegadores recientes, pero no en todos los móviles
  antiguos que aún circulan, y la función propia ocupa pocas líneas y se prueba fácilmente.

## D7. Pruebas: automáticas para los cálculos, manuales para lo demás

**En lenguaje de negocio**: lo que más daño haría si fallara (los importes, la numeración y la
copia de seguridad) se comprueba automáticamente cada vez que se cambie el código. El resto se
comprueba usando la app, con la guía [quickstart.md](quickstart.md), que puede seguir una
persona no técnica (principio IV).

- **Decisión**: pruebas con el ejecutor que ya trae Node.js (`node --test`), sin instalar
  ninguna librería de pruebas. Solo cubren los módulos de lógica pura: cálculos, formato,
  validación, numeración y validación de la copia de seguridad.
- **Motivo**: cero dependencias; la lógica pura se prueba sin navegador.
- **Alternativas descartadas**: Jest/Vitest (dependencias y configuración); pruebas
  automáticas de interfaz con Playwright (infraestructura desproporcionada para la v0; la guía
  manual cubre esos recorridos).
- **Nota**: Node.js solo hace falta en el equipo de quien desarrolla; la app publicada no lo usa.

## D8. Publicación online: alojamiento estático gratuito

**En lenguaje de negocio**: como la app es una carpeta de ficheros, publicarla es subir esa
carpeta a un servicio de alojamiento estático gratuito. En minutos tiene dirección web con
candado (HTTPS). No hay servidor que vigilar ni factura mensual.

- **Decisión**: cualquier alojamiento estático con HTTPS. Recomendado para salir ya:
  **Netlify Drop** (arrastrar la carpeta en el navegador) o **GitHub Pages** (si el proyecto
  pasa a estar en GitHub). Sin configuración de servidor.
- **Requisito**: HTTPS (todos lo dan por defecto), necesario para que el navegador trate la
  web como segura y admita el almacenamiento persistente.
- **Qué se publica**: solo la carpeta `web/`, que contiene la app completa. La
  documentación y las pruebas quedan fuera.
- **Desarrollo en local**: los módulos del navegador no funcionan abriendo el `index.html`
  con doble clic; hay que servir la carpeta, por ejemplo con `npx serve web`
  (ver [quickstart.md](quickstart.md)).
- **Alternativa descartada**: hosting con servidor (VPS, contenedores): coste y mantenimiento
  sin ninguna necesidad en la spec.

## D9. Móvil primero

**En lenguaje de negocio**: la pantalla se diseña primero para el móvil y se amplía en tablet
y ordenador, de modo que en ningún tamaño haya que desplazarse de lado ni se corte texto
(SC-011).

- **Decisión**:
  - Una sola hoja de estilos, diseñada para pantallas estrechas y ampliada con
    `@media (min-width: …)`.
  - En el móvil, cada línea del presupuesto se muestra como una tarjeta (descripción arriba;
    cantidad, precio e importe debajo) en lugar de una tabla de cinco columnas.
  - El resumen de totales queda siempre visible al final del formulario.
  - Campos con letra de al menos 16 px (evita el zoom automático del iPhone) y botones de al
    menos 44 × 44 px.
- **Alternativa descartada**: frameworks CSS (Bootstrap, Tailwind): dependencia o paso de
  compilación para una sola hoja de estilos.

## D10. Decisiones de comportamiento derivadas de la spec

**En lenguaje de negocio**: detalles de uso que la spec deja implícitos y que resolvemos por el
camino más corto para el freelancer.

| Tema | Decisión | Por qué |
|---|---|---|
| «Descargar PDF» en un presupuesto con cambios | Guarda primero (con las mismas validaciones) y después descarga | Un clic menos (objetivo < 5 min) y el PDF siempre coincide con lo guardado (US5-2) |
| Duplicar | Crea y **guarda** la copia al momento, con número y fecha nuevos, y abre la copia para editarla | Es lo que describe US5-1 («numerado 2026-002») |
| Retención con cliente particular | Al marcar «particular» se desactiva y se bloquea el interruptor; el cálculo también la ignora | Doble seguro para SC-004 |
| Eliminar (presupuesto, cliente, servicio) | Pide confirmación | Evita pérdidas por un toque accidental en el móvil |
| Logo en presupuestos antiguos | Cada logo se guarda **una sola vez** y los presupuestos lo referencian; un logo solo se borra cuando no lo usa nadie | Cumple la aclaración 1 de la spec sin duplicar 1 MB por presupuesto |
| Formato del fichero de copia | JSON con marca `"app": "PresupuestosPro"` y versión | Permite detectar ficheros ajenos o dañados (caso límite de la spec) |

## Resumen de dependencias externas

| Dependencia | Para qué | Tamaño aprox. | Cómo se incluye |
|---|---|---|---|
| `idb-keyval` 6.x | Guardar datos en el navegador | ≈ 1 KB | Copiada en `web/vendor/` |
| `pdfmake` 0.3.x + fuente Roboto | Generar el PDF | ≈ 2 MB | Copiada en `web/vendor/`, carga al descargar |

Ninguna necesita cuenta, clave ni conexión a un servicio: no hay secretos en el código
(principio V).
