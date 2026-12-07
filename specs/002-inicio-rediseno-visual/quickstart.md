# Guía rápida de validación: Página de inicio y rediseño visual

**Fecha**: 2026-10-05 | **Plan**: [plan.md](plan.md) | **Spec**: [spec.md](spec.md)

Cómo comprobar, sin leer código, que esta funcionalidad cumple la spec (principio IV).
Arranque, requisitos y publicación: igual que en
[001/quickstart.md](../001-presupuestos-pdf-freelance/quickstart.md) (`npx serve web`).

## Antes de empezar: datos de la versión anterior

1. Con la versión **anterior** (antes de aplicar los cambios), crea o conserva al menos
   3 presupuestos y **descarga una copia de seguridad** y el **PDF** de uno de ellos.
   Apunta número y total de cada presupuesto.
2. Para probar Caducado, importa una copia en la que un presupuesto tenga una fecha de emisión
   de hace más de 30 días (o edita la fecha de emisión en el fichero JSON de la copia antes de
   importarlo).

## Pruebas automáticas

```bash
npm test
```

Esperado: todas en verde, incluidas las 6 pruebas de 001 **sin modificar** y la nueva
`tests/estado.test.js` (vigente/caducado, vence hoy, cambio de año, resumen).

## Comprobaciones manuales

### V1. Página de inicio (US1 · FR-001–006 · SC-001, SC-003)

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Abre la dirección de la app sin nada detrás (`http://localhost:3000`) | Aparece **Inicio**, no la lista |
| 2 | Mira el resumen | «Presupuestos», «Vigentes», «Caducados» con cifras; vigentes + caducados = total; coincide con contar a mano en la lista |
| 3 | Pulsa cada tarjeta (Presupuestos, Clientes, Catálogo, Perfil) | Llega a su sección, que funciona como antes |
| 4 | Pulsa «Nuevo presupuesto» | Se abre el editor vacío |
| 5 | En una ventana privada (sin datos), abre la app | Mensaje de bienvenida con «Configura tu perfil» y «Crea tu primer presupuesto»; sin errores |
| 6 | Con presupuestos pero ninguno caducado | «Caducados» muestra `0` |

### V2. Navegación común (US2 · FR-007–010a · SC-002)

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Recorre Inicio, lista, editor, Clientes, Catálogo, Perfil y Copia | La misma barra en todas, en el mismo sitio, con 5 accesos |
| 2 | En cada pantalla, mira qué acceso está destacado | Coincide con la tabla de [contracts/pantallas.md](contracts/pantallas.md#navegación) |
| 3 | Desde cualquier pantalla, pulsa otra sección | Llegas en 1 pulsación, sin usar «atrás» |
| 4 | Edita un presupuesto sin guardar y pulsa «Clientes» en la barra | Aparece «Tienes cambios sin guardar. ¿Salir sin guardar?» |
| 5 | Herramientas del navegador → vista móvil a **320 px** y **360 px** | Barra fija abajo, 5 accesos legibles sin cortar texto, sin desplazamiento horizontal |
| 6 | En el editor, a 360 px, baja hasta el final | Los botones de abajo («Guardar», «Descargar PDF»…) se pueden pulsar; la barra no los tapa |
| 7 | Ensancha a ≥ 768 px | La barra pasa arriba con «PresupuestosPro» a la izquierda |
| 8 | Navega solo con el teclado (Tab) | Cada acceso y botón muestra un contorno de foco visible |

### V3. Aspecto y estados (US3 · FR-011–018 · SC-004, SC-005, SC-009)

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Compara títulos, botones, campos y tarjetas entre pantallas | Misma letra (Roboto), mismos tamaños, colores y separaciones para elementos equivalentes |
| 2 | Abre la lista | Cada fila tiene etiqueta «Vigente» (verde) o «Caducado» (ámbar) |
| 3 | Activa escala de grises (DevTools → Rendering → Emulate vision deficiencies → Achromatopsia) | Los estados se siguen identificando por su texto |
| 4 | Abre un presupuesto guardado | La cabecera muestra su etiqueta de estado; el **total** es la cifra más grande |
| 5 | Abre un presupuesto nuevo | No hay etiqueta de estado |
| 6 | Guarda un presupuesto sin cliente | El error se ve en rojo, junto al campo, como antes |
| 7 | Recorre todas las pantallas a 360 px | Sin desplazamiento horizontal, texto legible sin zoom |
| 8 | Desconecta la red (DevTools → Offline) y recarga | La letra sigue siendo Roboto |
| 9 | En `web/estilos.css` cambia `--color-principal` a `#7a1f5f`, recarga y descarga un PDF | Cambian botones, sección activa, total y títulos del PDF. Deshaz el cambio |

### V4. PDF (US4 · FR-019–021 · SC-007)

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Descarga el PDF del presupuesto apuntado al principio | Mismos datos y mismo total que el PDF anterior; nombre `presupuesto-AAAA-NNN.pdf` |
| 2 | Compara con una captura de la app | Mismos colores y estilo: «PRESUPUESTO» y total en azul marino, rótulos grises |
| 3 | Revisa la lista de elementos de 001 SC-007 | Están todos: logo o nombre, emisor, cliente, número, fechas, líneas, base, IVA, retención (si aplica), total, nota |
| 4 | Busca la etiqueta de estado | **No** aparece en el PDF |
| 5 | Presupuesto con ~40 líneas | La cabecera de la tabla se repite en cada página; el bloque de totales no se parte |
| 6 | Presupuesto sin logo | La cabecera muestra el nombre del emisor y se ve equilibrada |
| 7 | Imprime (o «Imprimir → Blanco y negro» en vista previa) | Legible; el total sigue destacando |

### V5. Nada más ha cambiado (FR-022 · SC-006, SC-008)

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Abre los presupuestos de la versión anterior | Mismos números, fechas, líneas y totales |
| 2 | Edita uno, guárdalo y descárgalo | Mismo número; importes correctos |
| 3 | Exporta una copia de seguridad y compárala con la de antes | Misma estructura; ningún campo nuevo |
| 4 | Repasa las comprobaciones A–G de [001/quickstart.md](../001-presupuestos-pdf-freelance/quickstart.md) | Todas se cumplen; la única diferencia es que la lista está en «Presupuestos», no en la primera pantalla |
