# Contrato: pantallas y comportamiento visible

**En lenguaje de negocio**: qué pantallas tiene la app, qué hay en cada una y qué ocurre al pulsar
cada botón. Es la referencia para construir y para comprobar la app sin leer código
(principio IV). Todos los textos van en español de España y todos los importes con el formato
`1.234,56 €` (FR-032).

## Navegación

Una sola página web. Cada pantalla tiene su propia dirección (con `#`), para que el botón
«atrás» del móvil funcione como se espera.

| Dirección | Pantalla | Historia |
|---|---|---|
| `#/` | Presupuestos (lista) — pantalla de inicio | US1, US5 |
| `#/presupuesto/nuevo` | Editor de un presupuesto nuevo | US1 |
| `#/presupuesto/{id}` | Editor de un presupuesto guardado | US1, US5 |
| `#/perfil` | Mi perfil y mi marca | US2 |
| `#/catalogo` | Catálogo de servicios | US3 |
| `#/clientes` | Agenda de clientes | US4 |
| `#/copia` | Copia de seguridad | US6 |

**Menú**: en el móvil, una barra fija abajo con Presupuestos, Clientes, Catálogo y Perfil, y la
copia de seguridad dentro de Perfil. En tablet y ordenador, el mismo menú arriba.

## 1. Presupuestos (lista) — `#/`

- Botón principal **«Nuevo presupuesto»**, siempre visible.
- Lista del más reciente al más antiguo (FR-011, aclaración 5). Cada fila: **número, fecha de
  emisión, cliente y total**. Pulsar una fila abre el editor.
- Sin buscador ni filtros en la v0.
- **Estado inicial** (FR-034), sin ningún presupuesto: mensaje de bienvenida con dos acciones,
  «Configura tu perfil» y «Crea tu primer presupuesto». Si el perfil ya tiene nombre, solo se
  muestra la segunda.

## 2. Editor de presupuesto — `#/presupuesto/nuevo` y `#/presupuesto/{id}`

Orden en pantalla (de arriba abajo en el móvil):

1. **Cabecera**: número y fecha de emisión si está guardado; «Presupuesto nuevo (sin
   número)» si no. Fecha de validez (emisión + 30 días) si está guardado. Ninguno es editable.
2. **Aviso de perfil vacío** (no bloquea): si el perfil no tiene nombre, con enlace a Perfil.
3. **Cliente**:
   - Selector «Elegir de mi agenda» (si hay clientes): rellena todos los campos y el tipo.
   - Campos: nombre o razón social\*, tipo\* (empresa/autónomo | particular), NIF, dirección,
     email, teléfono. Editables siempre.
4. **Líneas**:
   - Botón «Añadir del catálogo» (si hay servicios): añade una línea con la descripción y el
     precio copiados.
   - Botón «Añadir línea»: añade una línea en blanco (cantidad 1).
   - Cada línea: descripción, cantidad, precio unitario, **importe** (calculado, no editable),
     botones subir / bajar / eliminar.
   - En el móvil cada línea es una tarjeta; en pantallas anchas, una fila de tabla.
5. **Retención de IRPF**: interruptor «Aplicar retención» + elección 15 % / 7 %.
   - En un presupuesto nuevo empieza con el valor por defecto del perfil (US2-3).
   - Si el cliente es **particular**: interruptor apagado y bloqueado, con el texto «No
     aplicable a particulares» (FR-018).
6. **Nota / condiciones**: texto libre (FR-022).
7. **Totales** (se actualizan al teclear, FR-019): base imponible, IVA (21 %), retención
   (−importe, o «No aplicable»), **total**.
8. **Acciones**: **«Guardar»**, **«Descargar PDF»**; y en un guardado, además, **«Duplicar»**
   y **«Eliminar»**.

### Comportamiento de los botones

| Botón | Qué hace |
|---|---|
| Guardar | Valida ([data-model.md](../data-model.md), reglas de validación). Si falla: muestra los avisos junto a los campos y un resumen arriba, y no guarda. Si es el primer guardado: asigna número y fecha y copia el perfil como emisor. Muestra «Presupuesto 2026-001 guardado». |
| Descargar PDF | Hace lo mismo que Guardar y, si se ha guardado, genera y descarga el PDF `presupuesto-2026-001.pdf`. |
| Duplicar | Crea y guarda al momento una copia con las mismas líneas, cliente, retención y nota, con número, fecha y emisor nuevos, y abre la copia. El original no cambia (US5-1). |
| Eliminar | Pide confirmación («¿Eliminar el presupuesto 2026-001? Su número no se volverá a usar.») y vuelve a la lista. |

**Salir con cambios sin guardar**: si se intenta salir del editor con cambios sin guardar, se
pregunta «Tienes cambios sin guardar. ¿Salir sin guardar?».

### Entrada de números

- Cantidad y precio abren el teclado numérico del móvil.
- Se aceptan `1500`, `1500,5`, `1.500,50` y `1500.50`.
- El importe de la línea y los totales muestran siempre dos decimales.

## 3. PDF

Tamaño A4 vertical, plantilla única (FR-027):

1. **Arriba a la izquierda**: logo del emisor (o su nombre en grande si no hay logo, FR-028).
   **Arriba a la derecha**: «PRESUPUESTO», número, fecha de emisión y «Válido hasta».
2. Datos del **emisor** (nombre, NIF, dirección, email, teléfono), los que estén rellenos.
3. Datos del **cliente** («Para:»), los que estén rellenos.
4. **Tabla de líneas**: Descripción | Cantidad | Precio unitario | Importe. La cabecera se repite
   en cada página y las descripciones largas ocupan las líneas que necesiten.
5. **Totales** (nunca partidos entre páginas): Base imponible, IVA (21 %), Retención IRPF
   (15 % o 7 %), si se aplica, y **TOTAL**.
6. **Nota**, si la hay.

Los datos del emisor salen de la copia guardada en el presupuesto, no del perfil actual
(aclaración 1).

## 4. Perfil — `#/perfil`

- Campos: nombre o razón social, NIF, email, teléfono, dirección.
- Logo: vista previa, «Cambiar logo» y «Quitar logo». Si el logo no es PNG o JPG, o pasa de
  1 MB: «El logo debe ser una imagen PNG o JPG de 1 MB como máximo.», y se conserva el anterior.
- Retención por defecto: interruptor y 15 % / 7 % (FR-002).
- Botón «Guardar perfil».
- Enlace a «Copia de seguridad».

## 5. Catálogo — `#/catalogo`

- Lista de servicios (descripción y precio) con «Editar» y «Eliminar» (con confirmación).
- «Nuevo servicio»: descripción\* y precio\* (≥ 0).
- Estado vacío: «Aún no tienes servicios. Guarda aquí lo que ofreces habitualmente para añadirlo
  a tus presupuestos con un toque.»

## 6. Clientes — `#/clientes`

- Lista (nombre y tipo) con «Editar» y «Eliminar» (con confirmación).
- «Nuevo cliente»: nombre\*, tipo\*, NIF, dirección, email, teléfono.
- Estado vacío con una explicación breve.

## 7. Copia de seguridad — `#/copia`

- Texto: «Tus datos solo están en este navegador. Si lo limpias o cambias de equipo, los
  perderás. Descarga una copia de vez en cuando y guárdala en un lugar seguro.»
- **«Exportar copia»**: descarga el fichero (ver [copia-seguridad.md](copia-seguridad.md)).
- **«Importar copia»**: elige un fichero y aplica las reglas de importación de ese contrato.

## Requisitos transversales de pantalla

- Sin desplazamiento horizontal ni texto cortado desde 320 px de ancho (SC-011).
- Letra de al menos 16 px en los campos y botones de al menos 44 × 44 px.
- Cada campo tiene su etiqueta visible; los avisos de error se colocan junto al campo afectado.
- Todo funciona sin conexión una vez cargada la página: ninguna acción depende de un servicio
  externo.
