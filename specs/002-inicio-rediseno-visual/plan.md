# Implementation Plan: Página de inicio y rediseño visual

**Branch**: `002-inicio-rediseno-visual` | **Date**: 2026-10-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-inicio-rediseno-visual/spec.md`

## Summary

**Qué hacemos**: una página de **Inicio** como primera pantalla (accesos a las cuatro secciones,
botón «Nuevo presupuesto» y resumen Total / Vigentes / Caducados), una barra de navegación
común de 5 accesos en todas las pantallas, y un rediseño sobrio de toda la app y del PDF con un
sistema visual único.

**Cómo, en lenguaje de negocio**:

- **Solo cambia la capa de presentación.** Los datos guardados, los cálculos, la numeración,
  las validaciones y la copia de seguridad no se tocan.
- **Un único sitio para el aspecto**: colores, letras y espacios son variables en
  `web/estilos.css`; el PDF lee esas mismas variables, así que app y PDF cambian a la vez.
- **El estado (Vigente/Caducado) se deduce de la fecha de validez** que ya existe; no se guarda.
- **La letra es Roboto en app y PDF**, sacada de la fuente que el PDF ya incluía: sin internet
  y sin librerías nuevas.

Stack, convenciones y estructura: los de
[001/plan.md](../001-presupuestos-pdf-freelance/plan.md) y
[001/data-model.md](../001-presupuestos-pdf-freelance/data-model.md), sin cambios.
Decisiones nuevas en [research.md](research.md).

> **Nota sobre rutas** ([research R0](research.md#r0-correspondencia-de-rutas-indicadas-con-el-proyecto-real)):
> la instrucción del plan citaba `public/`, `public/css/estilos.css`,
> `src/services/plantillas/presupuesto.html` y `specs/001-presupuestospro-v0/`, que no existen.
> Se aplican a sus equivalentes reales: `web/`, `web/estilos.css`, `web/js/pdf.js` y
> `specs/001-presupuestos-pdf-freelance/`.

## Technical Context

**Language/Version**: heredado de 001 (HTML5, CSS3, JavaScript ES2020+ con módulos nativos; sin compilación).

**Primary Dependencies**: las mismas de 001 (`pdfmake` 0.3.11, `idb-keyval` 6.3.0). **Ninguna nueva.** Roboto se extrae de `web/vendor/vfs_fonts.js`, ya incluido (R3).

**Storage**: sin cambios (IndexedDB, documento único de 001). Ningún campo nuevo.

**Testing**: `node --test`; se añade `tests/estado.test.js` para la regla Vigente/Caducado y el resumen. Resto: validación manual con [quickstart.md](quickstart.md).

**Target Platform**: heredado de 001.

**Project Type**: heredado de 001 (aplicación web de una sola página, solo cliente).

**Performance Goals**: los de 001 se mantienen (primera pantalla < 2 s en 4G; PDF < 3 s). Las dos fuentes añaden ≈ 310 KB solo en la primera visita, con `font-display: swap` (el texto nunca queda invisible).

**Constraints**: solo presentación (FR-022); cambios limitados a `web/` (más la prueba nueva en `tests/`); sin dependencias nuevas; sistema visual centralizado en variables CSS de `web/estilos.css`; sin desplazamiento horizontal desde 320 px; textos en español de España.

**Scale/Scope**: 1 pantalla nueva (Inicio), 7 pantallas restiladas, plantilla del PDF restilada, 1 módulo de lógica pura nuevo.

No queda ningún punto «NEEDS CLARIFICATION».

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Resultado |
|---|---|---|
| **I. Simplicidad ante todo** | Sin librerías nuevas ni compilación. Variables CSS nativas como único sistema visual; el PDF las lee directamente en lugar de mantener una segunda copia. Iconos de la barra como 5 SVG en línea en lugar de una librería. | ✅ Cumple |
| **II. Español de España y euro** | Textos nuevos (Inicio, descripciones, «Vigente», «Caducado», rótulos del PDF) en español de España; importes con el formato existente de 001. | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo lo que pide la spec. Los 4 estilos de estado no usados están pedidos expresamente (FR-012a). Descartado explícitamente: importes en el resumen, lista de recientes, recuentos de clientes/catálogo, modo oscuro, número de página en el PDF. | ✅ Cumple |
| **IV. Verificable por una persona no técnica** | [quickstart.md](quickstart.md) traduce cada requisito y criterio a pasos y resultados visibles (V1–V5). | ✅ Cumple |
| **V. Respeto por los datos del usuario** | No se pide ni guarda ningún dato nuevo; el estado es derivado. Sin secretos. | ✅ Cumple |

**Re-evaluación tras la fase 1 (diseño)**: el modelo de datos confirma cero cambios en lo
guardado; los contratos solo describen presentación. Único ajuste de código fuera de lo visual:
`DIAS_VALIDEZ` pasa a definirse una sola vez en `logica/estado.js` (mismo valor, 30) y lo importan
`editor.js` y `pdf.js`, para que la regla de caducidad y la fecha mostrada no puedan divergir.
**Todas las puertas siguen en verde.**

## Project Structure

### Documentation (this feature)

```text
specs/002-inicio-rediseno-visual/
├── spec.md              # Especificación (con aclaraciones del 2026-10-05)
├── plan.md              # Este fichero
├── research.md          # Fase 0: decisiones R0–R9
├── data-model.md        # Fase 1: sin cambios guardados; valores derivados
├── quickstart.md        # Fase 1: validación V1–V5
├── contracts/
│   ├── sistema-visual.md    # Variables de diseño: colores, estados, letra, espacios
│   └── pantallas.md         # Cambios de navegación, Inicio, lista, editor y PDF
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks; aún no creado)
```

### Source Code (repository root)

Solo se listan los ficheros que cambian o se crean; el resto de `web/` queda igual.

```text
web/
├── index.html               # MOD: barra con 5 accesos (Inicio primero), iconos SVG, marca en escritorio
├── estilos.css              # MOD: sistema visual en :root (contracts/sistema-visual.md), @font-face Roboto, restilado completo
├── fuentes/                 # NUEVO
│   ├── Roboto-Regular.ttf   # Extraída de vendor/vfs_fonts.js (peso 400)
│   └── Roboto-Medium.ttf    # Extraída de vendor/vfs_fonts.js (peso 500)
├── js/
│   ├── app.js               # MOD: rutas #/ → Inicio, #/presupuestos → lista; sección activa
│   ├── logica/
│   │   └── estado.js        # NUEVO: DIAS_VALIDEZ, fechaValidez, estadoPresupuesto, resumirPresupuestos
│   ├── pantallas/
│   │   ├── inicio.js        # NUEVO: cabecera, resumen o bienvenida, tarjetas de secciones
│   │   ├── lista.js         # MOD: etiqueta de estado por fila; marcado para tarjeta/tabla
│   │   ├── editor.js        # MOD: etiqueta de estado en cabecera; DIAS_VALIDEZ importado; clases de bloques
│   │   ├── perfil.js        # MOD (si hace falta): solo clases CSS
│   │   ├── catalogo.js      # MOD (si hace falta): solo clases CSS
│   │   ├── clientes.js      # MOD (si hace falta): solo clases CSS
│   │   └── copia.js         # MOD (si hace falta): solo clases CSS
│   ├── ui.js                # MOD (si hace falta): helper etiquetaEstado(estado)
│   └── pdf.js               # MOD: «plantilla» del PDF restilada; colores leídos de las variables CSS; DIAS_VALIDEZ importado
└── vendor/
    └── LEEME.txt            # MOD: origen de web/fuentes/ (extraídas de vfs_fonts.js 0.3.11)

tests/
└── estado.test.js           # NUEVO: pruebas de logica/estado.js
```

**Structure Decision**: se mantiene el proyecto único de 001. La regla nueva (estado) va en
`web/js/logica/` para probarla con `node --test`, como el resto de la lógica; todo lo demás es
marcado HTML generado por las pantallas y CSS. Los módulos de lógica existentes
(`calculos`, `formato`, `validacion`, `numeracion`, `logos`, `copia`) y `almacen.js` **no se
modifican**, y sus pruebas tampoco.

## Riesgos principales y cómo se cubren

| Riesgo (negocio) | Probabilidad | Mitigación |
|---|---|---|
| Un cambio «visual» altera sin querer un cálculo o un dato | Baja | No se tocan los módulos de lógica ni `almacen.js`; las 6 pruebas de 001 deben pasar sin modificarse; V5 compara totales y copia antes/después. |
| «Presupuestos» no cabe en la barra a 320 px | Media | Icono + etiqueta pequeña; ajuste de espaciado de letras si hace falta; se verifica en V2-5. |
| La barra inferior tapa los botones del editor | Media | Relleno inferior de `main` = alto de la barra + área segura; V2-6. |
| El PDF muestra colores incorrectos si una variable no está en hexadecimal | Baja | Regla del contrato (solo `#rrggbb`); V3-9 cambia el color principal y comprueba el PDF. |
| Enlaces guardados a la lista (`#/`) llevan ahora a Inicio | Baja | Aceptado en la spec: la lista queda a una pulsación. |

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No hay violaciones que justificar.
