# Modelo de datos: PresupuestosPro v0

**Fecha**: 2026-09-22 | **Plan**: [plan.md](plan.md) | **Spec**: [spec.md](spec.md)

## Idea general

**En lenguaje de negocio**: todo lo que el freelancer guarda (su perfil, sus logos, clientes,
servicios, presupuestos y el contador de numeración) vive en **un único documento** dentro del
navegador. Ese mismo documento es el fichero de la copia de seguridad. Los importes (base, IVA,
retención y total) y la fecha de validez **no se guardan**: se calculan siempre a partir de las
líneas y la fecha de emisión, de modo que nunca pueden quedar desalineados.

Convenciones:

- Dinero en **céntimos enteros** (`150000` = 1.500,00 €). Cantidades en **milésimas enteras**
  (`1500` = 1,5). Ver [research.md](research.md) D5.
- Fechas como texto `AAAA-MM-DD` en hora local del dispositivo.
- Identificadores internos: texto aleatorio generado con `crypto.randomUUID()`. No se muestran
  al usuario (el único identificador visible es el número del presupuesto).
- Los campos de texto opcionales se guardan como `""` (no como `null`).

## Documento raíz (`DatosApp`)

| Campo | Tipo | Notas |
|---|---|---|
| `app` | `"PresupuestosPro"` | Marca fija; sirve para reconocer una copia de seguridad válida |
| `version` | `1` | Versión del formato del documento |
| `perfil` | `Perfil` | Siempre existe; al principio con campos vacíos |
| `logos` | objeto `{ [logoId]: dataURL }` | Cada logo guardado **una sola vez** |
| `clientes` | `Cliente[]` | Agenda |
| `servicios` | `Servicio[]` | Catálogo |
| `presupuestos` | `Presupuesto[]` | Solo presupuestos guardados |
| `contadores` | objeto `{ [año]: últimoNúmeroUsado }` | p. ej. `{ "2026": 58 }` |

Documento inicial (primera apertura, FR-034): perfil vacío, retención por defecto desactivada
al 15 %, y listas y objetos vacíos.

## Perfil del freelancer (`Perfil`) — único

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `nombre` | texto | No* | Nombre o razón social |
| `nif` | texto | No* | Sin comprobación de formato (la spec no valida contra registros oficiales) |
| `email` | texto | No | Si se rellena, debe contener `@` |
| `telefono` | texto | No | Libre |
| `direccion` | texto (varias líneas) | No | Libre |
| `logoId` | texto o `null` | No | Debe existir en `logos` |
| `retencionPorDefecto.aplicada` | sí/no | Sí | Por defecto `false` |
| `retencionPorDefecto.porcentaje` | `15` o `7` | Sí | Por defecto `15` |

\* El perfil puede estar vacío. Si falta el nombre, al guardar o descargar un presupuesto se
avisa de que el PDF saldrá sin datos del emisor (caso límite de la spec), pero no se impide.

**Logo**: solo PNG o JPG de **1 MB como máximo** (FR-001). Si no cumple, se rechaza con un
mensaje y el perfil conserva el logo anterior. Al cambiar el logo se crea una entrada nueva en
`logos` y el perfil apunta a ella; el logo anterior se conserva mientras algún presupuesto lo
use.

## Cliente (`Cliente`) — agenda

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `id` | texto | Sí | Interno |
| `nombre` | texto | **Sí** | Nombre o razón social, no vacío |
| `tipo` | `"empresa"` o `"particular"` | **Sí** | `"empresa"` equivale a «empresa/autónomo» |
| `nif` | texto | No | |
| `direccion` | texto | No | |
| `email` | texto | No | Si se rellena, debe contener `@` |
| `telefono` | texto | No | |

Mismos obligatorios que el cliente de un presupuesto (aclaración 2 de la spec), para que elegir
un cliente de la agenda nunca bloquee el guardado. Eliminar o editar un cliente **no afecta** a
los presupuestos guardados (FR-010), porque estos llevan su propia copia.

## Servicio del catálogo (`Servicio`)

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `id` | texto | Sí | Interno |
| `descripcion` | texto | **Sí** | No vacío |
| `precioCentimos` | entero | **Sí** | ≥ 0 (0,00 € permitido; negativo no) |

Añadirlo a un presupuesto **copia** la descripción y el precio en una línea nueva (FR-005,
FR-006). No queda ningún vínculo entre la línea y el servicio.

## Presupuesto (`Presupuesto`)

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `id` | texto | Sí | Interno |
| `numero` | texto `AAAA-NNN` | Sí | Asignado al guardar por primera vez; **inmutable** (FR-023, FR-024) |
| `fechaEmision` | `AAAA-MM-DD` | Sí | Día del primer guardado; **inmutable** (FR-025) |
| `emisor` | `CopiaEmisor` | Sí | Copia del perfil en el primer guardado; **inmutable** (FR-003) |
| `cliente` | `CopiaCliente` | Sí | Copia editable dentro del presupuesto |
| `lineas` | `Linea[]` | Sí | **Al menos 1** (FR-021) |
| `retencion.aplicada` | sí/no | Sí | Siempre `false` si `cliente.tipo = "particular"` (FR-018) |
| `retencion.porcentaje` | `15` o `7` | Sí | Se conserva aunque no se aplique |
| `nota` | texto | No | Texto libre que aparece en el PDF (FR-022) |

**Valores calculados (no se guardan)**:

| Valor | Fórmula (céntimos enteros, redondeo mitad hacia arriba) |
|---|---|
| `importe` de cada línea | `redondeo(cantidadMilesimas × precioCentimos / 1000)` |
| `base` | suma de los importes de las líneas |
| `iva` | `redondeo(base × 21 / 100)` |
| `retencion` | si aplica: `redondeo(base × porcentaje / 100)`; si no: `0` y se muestra «No aplicable» (particular) o no se muestra (desactivada) |
| `total` | `base + iva − retencion` |
| `fechaValidez` | `fechaEmision + 30 días` |

### `CopiaEmisor`

`nombre`, `nif`, `email`, `telefono`, `direccion`, `logoId` (o `null`). Se toma del perfil **una
única vez**, en el primer guardado. Editar después el presupuesto **no** la actualiza
(aclaración 1 de la spec). Un duplicado toma una copia nueva del perfil **actual**, porque es un
presupuesto nuevo.

### `CopiaCliente`

`nombre` (**obligatorio**), `tipo` (**obligatorio**: `"empresa"` o `"particular"`), `nif`,
`direccion`, `email`, `telefono`. Se rellena al elegir un cliente de la agenda o a mano
(FR-009). Cambiar el tipo a `"particular"` pone `retencion.aplicada = false` al momento (FR-018).

### `Linea`

| Campo | Tipo | Validación |
|---|---|---|
| `descripcion` | texto | **No vacía** |
| `cantidadMilesimas` | entero | **> 0** (FR-020). Admite hasta 3 decimales |
| `precioCentimos` | entero | **≥ 0** (FR-020) |

El orden de la lista es el orden en pantalla y en el PDF (FR-013).

## Contadores de numeración

`contadores[año]` = último número usado en ese año. Para asignar un número al guardar por
primera vez:

1. `año` = año de la fecha del dispositivo en ese momento.
2. `n = (contadores[año] ?? 0) + 1`; se guarda `contadores[año] = n`.
3. `numero = año + "-" + n` con al menos 3 cifras (`001`…`999`, `1000`…; caso límite de la spec).

El contador **nunca baja**: eliminar un presupuesto no libera su número (FR-024). La asignación
del número y el guardado del presupuesto se escriben en la misma operación, así que no pueden
quedar números duplicados ni huecos por un fallo a mitad de camino.

## Ciclo de vida del presupuesto

```text
 (nuevo, solo en pantalla) ──Guardar / Descargar PDF──▶ GUARDADO ──Eliminar──▶ (no existe)
        │  sin número ni fecha                           │ número y fecha fijos
        │  cerrar sin guardar = se descarta              ├── Editar y guardar: mismo número,
        │                                                │   misma fecha, mismo emisor
        │                                                └── Duplicar ──▶ nuevo GUARDADO
        │                                                    (número, fecha y emisor nuevos)
```

No existen más estados (borrador, enviado, aceptado…): la spec los deja fuera de la v0.

## Reglas de validación al guardar (resumen)

Un presupuesto no se guarda ni se descarga si ocurre cualquiera de estos casos, y el aviso dice
exactamente qué falta (SC-010):

| Regla | Aviso (texto orientativo) |
|---|---|
| Sin líneas | «Añade al menos una línea al presupuesto.» |
| Cliente sin nombre | «Escribe el nombre o la razón social del cliente.» |
| Cliente sin tipo | «Indica si el cliente es empresa/autónomo o particular.» |
| Línea sin descripción | «La línea N necesita una descripción.» |
| Cantidad ≤ 0 | «La cantidad de la línea N debe ser mayor que cero.» |
| Precio negativo | «El precio de la línea N no puede ser negativo.» |
| Número no válido en cantidad o precio | «Revisa la cantidad (o el precio) de la línea N: no es un número válido.» |

Aviso que **no** bloquea: perfil sin nombre → «Tu perfil está vacío: el PDF saldrá sin tus
datos de emisor.»

## Volumen esperado

Decenas de presupuestos al año con unas pocas líneas cada uno: el documento pesa unos pocos KB
más los logos (normalmente uno, como mucho unos pocos de hasta ≈ 1,4 MB cada uno una vez
guardados). Leerlo y escribirlo entero en cada cambio es instantáneo.
