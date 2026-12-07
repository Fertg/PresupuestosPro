# Implementation Plan: PresupuestosPro v0 — Presupuestos con marca propia en PDF

**Branch**: `001-presupuestos-pdf-freelance` | **Date**: 2026-09-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-presupuestos-pdf-freelance/spec.md`

## Summary

**Qué construimos**: una web que el freelancer abre en el móvil o en el ordenador para crear
presupuestos con su marca, ver los importes calculados al momento y descargarlos en PDF. Todo
ocurre dentro del navegador de su dispositivo: no hay registro, ni servidor propio, ni base de
datos en la nube.

**Cómo, en lenguaje de negocio**:

- **Una carpeta de ficheros que se publica tal cual.** La app es una página web «estática»: se
  sube a un alojamiento gratuito con HTTPS (Netlify, GitHub Pages…) y queda online en minutos,
  sin servidor que mantener ni cuota mensual.
- **Los datos se quedan en el dispositivo**, guardados en el almacén del navegador. La copia de
  seguridad descargable es la forma de llevarlos a otro equipo o de protegerlos.
- **El PDF se genera en el propio dispositivo**, con una librería consolidada que pagina, ajusta
  textos largos y nunca parte el cuadro de totales.
- **Los importes se calculan en céntimos enteros**, para que el total cuadre siempre al céntimo.
- **Diseño pensado primero para el móvil** y ampliado para tablet y ordenador.
- **Solo dos librerías externas**, copiadas dentro del proyecto: una para guardar datos
  (≈ 1 KB) y otra para el PDF. Sin framework, sin compilación, sin cuentas ni claves.

Detalle y alternativas descartadas en [research.md](research.md).

## Technical Context

**Language/Version**: HTML5, CSS3 y JavaScript estándar (ES2020+) con módulos nativos del
navegador. Sin TypeScript ni compilación.

**Primary Dependencies**: `pdfmake` 0.3.x (generación del PDF) e `idb-keyval` 6.x (acceso a
IndexedDB). Ambas se copian en `web/vendor/`; ninguna se carga desde internet en tiempo de uso.

**Storage**: IndexedDB del navegador, con todos los datos en un único documento JSON (ver
[data-model.md](data-model.md)). Sin almacenamiento en servidor.

**Testing**: `node --test` (incluido en Node.js 20 o superior, sin librerías) para la lógica pura:
cálculos, formato, validación, numeración e importación de la copia. Validación manual guiada
con [quickstart.md](quickstart.md).

**Target Platform**: navegadores actuales de móvil (Safari iOS 15.4+, necesario para `structuredClone`; Chrome Android), tablet y
ordenador (Chrome, Edge, Firefox, Safari). Publicación en alojamiento estático con HTTPS.

**Project Type**: aplicación web de una sola página, solo cliente (sin backend).

**Performance Goals**: recálculo de totales imperceptible al teclear (< 50 ms); primera pantalla
usable en un móvil con 4G en menos de 2 s (la librería del PDF, ≈ 2 MB, solo se descarga al
pulsar «Descargar PDF» la primera vez); PDF generado en menos de 3 s en un móvil de gama media.

**Constraints**: sin servidor, sin cuentas, sin nube y sin servicios externos (FR-029, FR-030);
funciona sin conexión una vez cargada; sin desplazamiento horizontal desde 320 px (SC-011); todo
en español de España y euros (FR-032).

**Scale/Scope**: un freelancer por dispositivo; decenas de presupuestos al año; 7 pantallas
(lista, editor, perfil, catálogo, clientes, copia de seguridad, más el PDF).

No queda ningún punto «NEEDS CLARIFICATION»: todos se resolvieron en
[research.md](research.md).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Resultado |
|---|---|---|
| **I. Simplicidad ante todo** | Web estática sin servidor, sin framework y sin compilación; un único documento de datos; solo dos dependencias pequeñas y justificadas (D3, D4). Se descartaron React/Vite, base de datos en la nube, pruebas automáticas de interfaz y frameworks CSS. | ✅ Cumple |
| **II. Español de España y euro** | Textos de pantalla, avisos y PDF en español; función propia de formato `1.234,56 €` que evita el fallo conocido del formato estándar con números de 4 cifras (D6); entrada con coma decimal. | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo se construye lo que está en la spec. Las ideas surgidas (recordatorio de copia, app instalable/PWA, buscador, número de página en el PDF) quedan como propuestas y **no** se construyen. | ✅ Cumple (ver nota) |
| **IV. Verificable por una persona no técnica** | [quickstart.md](quickstart.md) traduce cada criterio de éxito a pasos y resultados visibles en la app. | ✅ Cumple |
| **V. Respeto por los datos del usuario** | Los datos no salen del dispositivo; cliente con solo 2 campos obligatorios; sin claves, contraseñas ni secretos (ninguna dependencia los necesita). | ✅ Cumple |

**Nota sobre el principio III**: los detalles de uso que el plan proponía (confirmar antes de
eliminar, avisar de cambios sin guardar, «Descargar PDF» guarda antes de descargar, pedir
almacenamiento persistente y email con @) se incorporaron a la spec el 2026-10-05 (FR-001,
FR-008, FR-011, FR-029). Ya no hay nada en el plan que no esté en la spec.

**Re-evaluación tras la fase 1 (diseño)**: el modelo de datos, los contratos y la guía no
añaden piezas nuevas; el único ajuste fue guardar cada logo una sola vez para cumplir la
aclaración 1 sin llenar el almacenamiento. **Todas las puertas siguen en verde.**

## Project Structure

### Documentation (this feature)

```text
specs/001-presupuestos-pdf-freelance/
├── spec.md              # Especificación (con aclaraciones del 2026-09-22)
├── plan.md              # Este fichero
├── research.md          # Fase 0: decisiones y alternativas
├── data-model.md        # Fase 1: datos, validaciones y numeración
├── quickstart.md        # Fase 1: cómo arrancar, probar y publicar
├── contracts/
│   ├── copia-seguridad.md   # Formato del fichero de copia y reglas de importación
│   └── pantallas.md         # Pantallas, botones y contenido del PDF
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks; aún no creado)
```

### Source Code (repository root)

```text
web/                         # ← lo único que se publica
├── index.html               # Página única: menú y contenedor de pantallas
├── estilos.css              # Una sola hoja de estilos, móvil primero
├── js/
│   ├── app.js               # Arranque, rutas (#/…) y menú
│   ├── almacen.js           # Leer/guardar el documento en IndexedDB; persist()
│   ├── ui.js                # Avisos, confirmaciones, descargas y cambios sin guardar
│   ├── logica/              # Lógica pura, sin navegador (se prueba con node --test)
│   │   ├── calculos.js      # Importes de línea, base, IVA, retención y total en céntimos
│   │   ├── formato.js       # Euros «1.234,56 €», fechas dd/mm/aaaa, lectura de números
│   │   ├── validacion.js    # Reglas de guardado de presupuestos, clientes, servicios y logo
│   │   ├── numeracion.js    # Siguiente número AAAA-NNN, primer guardado y duplicado
│   │   ├── logos.js         # Qué logos están en uso y limpieza de los que no
│   │   └── copia.js         # Validar e importar el fichero de copia
│   ├── pantallas/
│   │   ├── lista.js         # Presupuestos (lista y estado inicial)
│   │   ├── editor.js        # Crear/editar/duplicar/eliminar presupuesto
│   │   ├── perfil.js        # Perfil, logo y retención por defecto
│   │   ├── catalogo.js      # Catálogo de servicios
│   │   ├── clientes.js      # Agenda de clientes
│   │   └── copia.js         # Exportar/importar copia
│   └── pdf.js               # Construye el documento pdfmake y lo descarga
└── vendor/
    ├── idb-keyval.js
    ├── pdfmake.min.js
    ├── vfs_fonts.js
    └── LEEME.txt            # Origen y versión de cada librería

tests/                       # Pruebas de la lógica pura (node --test)
├── calculos.test.js
├── formato.test.js
├── validacion.test.js
├── numeracion.test.js
├── logos.test.js
└── copia.test.js

package.json                 # Solo "type": "module" y el script "test"; sin dependencias
```

**Structure Decision**: un único proyecto web sin backend. La carpeta `web/` es la app completa
y lo único que se publica. La lógica de negocio (dinero, validaciones, numeración, copia) vive
separada en `web/js/logica/`, sin depender del navegador, para poder probarla automáticamente;
las pantallas solo leen el documento, llaman a esa lógica y pintan el resultado.

## Riesgos principales y cómo se cubren

| Riesgo (negocio) | Probabilidad | Mitigación en esta versión |
|---|---|---|
| El usuario pierde sus datos al limpiar el navegador, o Safari los borra tras 7 días sin usar la web | Media | Copia de seguridad (US6) con texto claro en su pantalla; petición de almacenamiento persistente. Propuesta futura: recordatorio de copia o app instalable. |
| Un céntimo de diferencia en un total | Baja | Cálculo en céntimos enteros y pruebas automáticas con el ejemplo de referencia (SC-001 a SC-003). |
| Números de presupuesto duplicados | Baja | Número y presupuesto se guardan en una sola escritura; el contador nunca baja; la importación lo recalcula. |
| La descarga del PDF se comporta distinto en iPhone | Media | pdfmake gestiona la descarga en iOS; se verifica en móvil real (quickstart G3). |
| El almacenamiento se llena por los logos | Baja | Logo ≤ 1 MB y guardado una sola vez aunque lo usen muchos presupuestos. |

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No hay violaciones que justificar. Las dos dependencias externas están justificadas en
[research.md](research.md) (D3 y D4) frente a alternativas más simples que no cumplían la spec.
