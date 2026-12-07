# Data Model: Página de inicio y rediseño visual

**Feature**: [spec.md](spec.md) · **Fecha**: 2026-10-05

## Datos guardados: sin cambios

El documento guardado en IndexedDB, el formato de la copia de seguridad y todas sus reglas son
exactamente los de [001/data-model.md](../001-presupuestos-pdf-freelance/data-model.md) y
[001/contracts/copia-seguridad.md](../001-presupuestos-pdf-freelance/contracts/copia-seguridad.md).
Esta funcionalidad **no añade, quita ni renombra ningún campo** y no necesita migración
(FR-022).

## Valores derivados (se calculan al pintar, nunca se guardan)

Viven en `web/js/logica/estado.js` (ver [research.md R2](research.md#r2-cálculo-del-estado-vigentecaducado)).

### Fecha de validez

| Campo | Origen | Regla |
|---|---|---|
| `fechaValidez` | `presupuesto.fechaEmision` | `fechaEmision + DIAS_VALIDEZ` (30 días naturales, igual que 001 FR-025) |

### Estado del presupuesto

| Valor | Etiqueta visible | Condición (`hoy` = fecha local del dispositivo, `AAAA-MM-DD`) |
|---|---|---|
| `vigente` | Vigente | `hoy <= fechaValidez` |
| `caducado` | Caducado | `hoy > fechaValidez` |

- Solo existen para presupuestos **guardados** (tienen `fechaEmision`). El editor de un
  presupuesto nuevo sin número no muestra estado.
- No hay transiciones manuales: el paso de Vigente a Caducado ocurre solo al cambiar el día.
- Duplicar un presupuesto crea uno nuevo con fecha de emisión de hoy → nace Vigente
  (consecuencia de 001 FR-025, no regla nueva).
- Los estilos `borrador`, `enviado`, `aceptado` y `rechazado` existen en el sistema visual
  (FR-012a) pero ningún presupuesto los recibe en esta versión.

### Resumen de actividad

| Campo | Regla |
|---|---|
| `total` | Número de presupuestos guardados |
| `vigentes` | Número con estado `vigente` |
| `caducados` | Número con estado `caducado` |

Invariante: `vigentes + caducados = total`. Con 0 presupuestos los tres valen 0.
