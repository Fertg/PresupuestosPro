# Contrato: sistema visual (variables de diseño)

**En lenguaje de negocio**: la lista de colores, letras y espacios que usa toda la aplicación y
el PDF. Está definida **en un único sitio** (`:root` de `web/estilos.css`): cambiar un valor
aquí lo cambia en todas las pantallas y en el PDF (FR-014, SC-009).

Reglas:

- Ninguna regla CSS usa un color, tamaño de letra o espacio escrito a mano: siempre una variable
  de esta lista (excepción: bordes de 1 px).
- `web/js/pdf.js` no contiene colores: los lee de estas variables al generar el PDF
  ([research R4](../research.md#r4-paleta-definida-en-un-único-lugar-también-para-el-pdf)).
- Los colores se escriben en hexadecimal de 6 cifras (`#rrggbb`), único formato que entiende el
  generador del PDF.
- Contrastes medidos con la fórmula WCAG 2.x; texto ≥ 4,5:1, bordes de campo y foco ≥ 3:1.

## Colores

| Variable | Valor | Uso | Contraste |
|---|---|---|---|
| `--color-fondo` | `#f4f5f7` | Fondo de la página | — |
| `--color-superficie` | `#ffffff` | Tarjetas, formularios, barra de navegación | — |
| `--color-texto` | `#1b2230` | Texto principal | 15,9:1 sobre superficie |
| `--color-suave` | `#5a6474` | Texto secundario, rótulos, cabeceras de tabla | 5,3:1 sobre relleno |
| `--color-borde` | `#d6dae1` | Separadores y bordes decorativos | (decorativo) |
| `--color-borde-campo` | `#8b94a3` | Borde de campos de formulario | 3,1:1 |
| `--color-relleno` | `#f0f2f5` | Cabecera de tablas, fondo de bloques de totales | — |
| `--color-principal` | `#1f3a5f` | Botón principal, títulos del PDF, total, sección activa | 11,5:1 |
| `--color-principal-oscuro` | `#162b47` | Botón principal al pasar el ratón / pulsar | — |
| `--color-principal-claro` | `#e8eef6` | Fondo de la sección activa en la navegación | — |
| `--color-sobre-principal` | `#ffffff` | Texto sobre color principal | 11,5:1 |
| `--color-peligro` | `#b42318` | Errores, botón eliminar, aviso de error | 6,6:1 |
| `--color-exito` | `#1e7a3c` | Aviso de guardado correcto | 5,4:1 (blanco encima) |
| `--color-foco` | `#2563eb` | Contorno de foco del teclado (2 px, separado 2 px) | ≥ 3:1 |

## Estados del presupuesto

Cada estado es una etiqueta con **texto + fondo claro + texto oscuro del mismo tono**. El
texto de la etiqueta siempre está presente, por lo que se distinguen sin color (SC-004).

| Estado | Texto | Fondo | Contraste | ¿Se usa en esta versión? |
|---|---|---|---|---|
| Borrador | `--estado-borrador-texto: #4b5563` | `--estado-borrador-fondo: #eef0f3` | 6,6:1 | No (FR-012a) |
| Vigente | `--estado-vigente-texto: #166534` | `--estado-vigente-fondo: #e7f4ec` | 6,3:1 | **Sí** |
| Enviado | `--estado-enviado-texto: #1d4f91` | `--estado-enviado-fondo: #e6eefa` | 7,0:1 | No |
| Aceptado | `--estado-aceptado-texto: #0f5e5a` | `--estado-aceptado-fondo: #e3f3f1` | 6,6:1 | No |
| Rechazado | `--estado-rechazado-texto: #9b1c1c` | `--estado-rechazado-fondo: #fbeaea` | 7,0:1 | No |
| Caducado | `--estado-caducado-texto: #8a4b08` | `--estado-caducado-fondo: #fdf1e1` | 6,1:1 | **Sí** |

Clase CSS: `.etiqueta-estado` + `.estado-{nombre}` (p. ej. `estado-vigente`).

## Tipografía

| Variable | Valor | Uso |
|---|---|---|
| `--fuente` | `"Roboto", system-ui, sans-serif` | Toda la app (Roboto incluida en `web/fuentes/`) |
| `--peso-normal` | `400` | Texto |
| `--peso-fuerte` | `500` | Títulos, botones, cifras destacadas (= «negrita» del PDF) |
| `--texto-xs` | `0.75rem` (12 px) | Etiquetas de navegación móvil, etiquetas de estado |
| `--texto-sm` | `0.875rem` (14 px) | Texto secundario, rótulos de campo, cabeceras de tabla |
| `--texto-base` | `1rem` (16 px) | Texto y campos (16 px evita el zoom automático en iPhone) |
| `--texto-lg` | `1.125rem` (18 px) | Subtítulos (h2) |
| `--texto-xl` | `1.375rem` (22 px) | Título de pantalla (h1) en móvil; total del presupuesto |
| `--texto-2xl` | `1.75rem` (28 px) | Título de pantalla en escritorio; cifras del resumen de inicio |
| `--interlineado` | `1.5` | Texto; títulos usan `1.2` |

Las cifras (importes, recuentos) usan `font-variant-numeric: tabular-nums` para que se alineen
en columnas.

## Espaciado, bordes y medidas

| Variable | Valor |
|---|---|
| `--espacio-1` … `--espacio-8` | `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px` |
| `--radio` | `8px` (tarjetas, botones, campos) |
| `--radio-etiqueta` | `999px` (etiquetas de estado) |
| `--sombra` | `0 1px 2px rgba(27, 34, 48, 0.08)` (tarjetas; única excepción al formato hexadecimal, no se usa en el PDF) |
| `--alto-menu` | `64px` (barra de navegación) |
| `--ancho-max` | `960px` (ancho máximo del contenido en escritorio) |
| `--alto-pulsable` | `48px` (mínimo de botones y accesos táctiles) |

## Jerarquía visual (qué se distingue de qué)

| Elemento | Tratamiento |
|---|---|
| Título de pantalla (h1) | `--texto-xl`/`--texto-2xl`, `--peso-fuerte`, `--color-texto` |
| Subtítulo de bloque (h2) | `--texto-lg`, `--peso-fuerte` |
| Tarjeta / formulario | `--color-superficie`, borde `--color-borde`, `--radio`, relleno `--espacio-4` (móvil) / `--espacio-6` (escritorio) |
| Rótulo de campo | `--texto-sm`, `--peso-fuerte`, `--color-suave` |
| Tabla / lista | Cabecera `--texto-sm` `--color-suave` sobre `--color-relleno`; filas separadas por `--color-borde` |
| Totales | Bloque `--color-relleno`; base/IVA/retención en `--texto-base`; **total** en `--texto-xl`, `--peso-fuerte`, `--color-principal`, con línea superior |
| Botón principal | Fondo `--color-principal`, texto `--color-sobre-principal` |
| Botón secundario | Fondo `--color-superficie`, borde `--color-borde-campo`, texto `--color-texto` |
| Botón peligro | Texto y borde `--color-peligro` |
| Error de campo | Borde del campo y mensaje en `--color-peligro`, mensaje bajo el campo (igual que 001) |
