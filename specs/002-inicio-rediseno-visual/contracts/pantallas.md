# Contrato: pantallas (cambios respecto a 001)

**En lenguaje de negocio**: qué cambia en lo que se ve. Todo lo que no aparece aquí se queda
exactamente como en [001/contracts/pantallas.md](../../001-presupuestos-pdf-freelance/contracts/pantallas.md)
(botones, campos, validaciones, avisos y su comportamiento). Textos en español de España e
importes `1.234,56 €`.

## Navegación

| Dirección | Pantalla | Cambio |
|---|---|---|
| `#/` | **Inicio** | **Nueva** (antes era la lista) |
| `#/presupuestos` | Presupuestos (lista) | **Movida** desde `#/` |
| `#/presupuesto/nuevo` | Editor (nuevo) | Sin cambio de dirección |
| `#/presupuesto/{id}` | Editor (guardado) | Sin cambio de dirección; muestra estado |
| `#/perfil` | Perfil | Sin cambio |
| `#/catalogo` | Catálogo | Sin cambio |
| `#/clientes` | Clientes | Sin cambio |
| `#/copia` | Copia de seguridad | Sin cambio |
| cualquier otra | → `#/` (Inicio) | Igual que antes, pero ahora lleva a Inicio |

**Barra de navegación** (todas las pantallas, FR-007 a FR-010a):

- Orden: **Inicio · Presupuestos · Clientes · Catálogo · Perfil**.
- Móvil (< 768 px): fija abajo, 5 accesos de igual ancho, icono + etiqueta, alto ≥ 48 px;
  respeta el área segura inferior del iPhone. El contenido nunca queda tapado.
- ≥ 768 px: barra superior; «PresupuestosPro» a la izquierda (enlace a Inicio) y los accesos
  en texto a la derecha.
- Sección activa: fondo `--color-principal-claro`, texto `--color-principal`, `--peso-fuerte`
  y `aria-current="page"`.

| Pantalla actual | Acceso destacado |
|---|---|
| Inicio | Inicio |
| Lista y editor de presupuestos | Presupuestos |
| Perfil y Copia de seguridad | Perfil |
| Catálogo | Catálogo |
| Clientes | Clientes |

- Pulsar un acceso con cambios sin guardar muestra la misma confirmación que en 001.

## Inicio — `#/`

De arriba abajo:

1. **Cabecera**: título «Inicio» y botón principal **«Nuevo presupuesto»** (→ `#/presupuesto/nuevo`).
2. **Resumen** (si hay al menos 1 presupuesto): tres cifras grandes con su rótulo:
   «Presupuestos» (total), «Vigentes», «Caducados». Un contador a 0 se muestra como `0`.
   Cada cifra de Vigentes/Caducados lleva el color de su estado. Pulsar el resumen lleva a la
   lista.
3. **Bienvenida** (si hay 0 presupuestos, en lugar del resumen): el mismo mensaje y acciones
   que el estado inicial de la lista en 001 (FR-034): «Te damos la bienvenida a
   PresupuestosPro», «Configura tu perfil» (solo si el perfil no tiene nombre) y «Crea tu primer
   presupuesto».
4. **Secciones**: cuatro tarjetas pulsables, cada una con título y una línea de descripción:
   - **Presupuestos** — «Consulta, edita y descarga tus presupuestos.»
   - **Clientes** — «Tu agenda de clientes habituales.»
   - **Catálogo** — «Los servicios que ofreces y sus precios.»
   - **Perfil** — «Tus datos, tu logo y la copia de seguridad.»

En móvil, las tarjetas van en una columna; en escritorio, en una cuadrícula de 2 × 2.

## Presupuestos (lista) — `#/presupuestos`

- Igual que en 001 (botón «Nuevo presupuesto», orden, contenido de cada fila, estado inicial),
  **más** una etiqueta de estado (Vigente/Caducado) en cada fila.
- Móvil: cada fila es una tarjeta: número y estado arriba, cliente en medio, fecha y total
  abajo (total a la derecha, en `--peso-fuerte`).
- ≥ 768 px: tabla con columnas Número · Fecha · Cliente · Estado · Total.

## Editor — `#/presupuesto/{id}`

- Cabecera: además del número, la fecha de emisión y la validez, la etiqueta de estado.
  Un presupuesto nuevo (sin número) no muestra etiqueta.
- Bloques (Cliente, Líneas, Retención, Nota) como tarjetas con subtítulo h2.
- Totales: bloque destacado con el **total** como cifra más grande de la pantalla.
- Sin cambios en campos, botones, validaciones ni orden de los bloques.

## Perfil, Catálogo, Clientes y Copia de seguridad

Solo cambia el aspecto (variables del [sistema visual](sistema-visual.md)): títulos,
tarjetas, campos y botones. Mismos contenidos y comportamiento.

## PDF

Mismos datos y mismos importes que 001 FR-027 / SC-007. Tamaño A4 vertical, márgenes de
40 pt, nombre de fichero `presupuesto-{numero}.pdf`, fuente Roboto. Colores leídos del
[sistema visual](sistema-visual.md).

| Zona | Contenido (sin cambios) | Presentación (nueva) |
|---|---|---|
| Cabecera izquierda | Logo (máx. 150 × 70 pt) o nombre del emisor | Nombre a 20 pt, peso fuerte, color principal |
| Cabecera derecha | «PRESUPUESTO», número, «Fecha: dd/mm/aaaa», «Válido hasta: dd/mm/aaaa» | «PRESUPUESTO» a 18 pt, color principal; número a 12 pt; fechas en color suave |
| Separador | — | Línea de 1 pt en color principal, todo el ancho |
| Emisor / Cliente | Nombre y datos rellenos de cada uno | Dos columnas con rótulo «EMISOR» / «CLIENTE» a 8 pt, color suave (sustituye «Para:») |
| Tabla de líneas | Descripción, Cantidad, Precio unitario, Importe | Cabecera con fondo `--color-relleno` y texto color suave; filas con línea inferior `--color-borde`; cabecera repetida en cada página |
| Totales | Base imponible, IVA (21 %), Retención IRPF (si aplica), TOTAL | Bloque a la derecha, indivisible; TOTAL a 14 pt, peso fuerte, color principal, con línea superior de 1,5 pt |
| Nota | Texto de la nota (si hay) | Rótulo «NOTAS Y CONDICIONES» a 8 pt color suave, texto debajo |

- **No** aparece la etiqueta de estado (aclaración del 2026-10-05).
- Impreso en blanco y negro: la jerarquía se mantiene por tamaño, peso y líneas.
