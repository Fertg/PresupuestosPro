# Feature Specification: PresupuestosPro v0 — Presupuestos con marca propia en PDF

**Feature Branch**: `001-presupuestos-pdf-freelance`

**Created**: 2026-09-22

**Status**: Draft

**Input**: User description: "PresupuestosPro es una herramienta para que un freelancer español cree presupuestos profesionales con su marca y los descargue en PDF para enviárselos a sus clientes, sin pelearse con Excel ni con plantillas. Éxito de negocio: poder emitir un presupuesto correcto y con buena imagen en menos de 5 minutos."

## Clarifications

### Session 2026-09-22

- Q: Si el freelancer cambia en su perfil el nombre, el NIF, los datos de contacto o el logo, ¿qué datos debe mostrar el PDF de un presupuesto guardado antes? → A: Cada presupuesto guarda una copia de los datos del emisor y del logo tal como estaban al guardarlo por primera vez; los presupuestos antiguos no cambian.
- Q: ¿Qué datos del cliente son obligatorios para poder guardar un presupuesto? → A: Nombre o razón social y tipo (empresa/autónomo o particular); el resto (NIF, dirección, contacto) es opcional.
- Q: ¿Se puede cambiar la fecha de emisión de un presupuesto, y de qué año sale su número? → A: No se puede cambiar: la fecha de emisión es siempre el día en que se guarda por primera vez, y el número usa ese mismo año.
- Q: ¿Cuál es el tamaño máximo del logo que se admite (en formato PNG o JPG)? → A: Hasta 1 MB.
- Q: ¿Qué debe mostrar la lista de presupuestos y hace falta poder buscar en ella? → A: Lista del más reciente al más antiguo con número, fecha de emisión, cliente y total, sin buscador.

### Session 2026-10-05

- Q: ¿Se incorporan a la spec los comportamientos de uso que el plan añadía (detectados por `/speckit-analyze` como alcance no escrito, principio III)? → A: Sí: confirmación al eliminar, aviso de cambios sin guardar al salir del editor o duplicar, «Descargar PDF» guarda antes de descargar, petición de almacenamiento persistente y email con @ si se rellena (FR-001, FR-008, FR-011, FR-029).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear un presupuesto y descargarlo en PDF (Priority: P1)

Son las once de la noche y un cliente ha pedido precio. El freelancer abre la aplicación, crea un presupuesto nuevo, escribe a quién va dirigido y si es empresa/autónomo o particular, añade las líneas del encargo (descripción, cantidad y precio unitario) y ve cómo la base imponible, el IVA, la retención de IRPF y el total se calculan solos mientras escribe. Pulsa «Descargar PDF» y obtiene un documento numerado y con fecha, listo para adjuntar a un email.

**Why this priority**: Es el producto. Sin esto no hay nada que validar; con solo esto el freelancer ya deja de usar la hoja de cálculo y la calculadora del móvil.

**Independent Test**: Se puede probar entero sin haber configurado perfil, catálogo ni clientes: crear un presupuesto desde cero, comprobar que el total coincide con el ejemplo de referencia y descargar el PDF.

**Acceptance Scenarios**:

1. **Given** la aplicación abierta sin ningún presupuesto previo, **When** el freelancer crea un presupuesto para un cliente de tipo empresa/autónomo con las líneas «Diseño de página web» (1 × 1.500,00 €) y «Sesión de fotos de producto» (1 × 500,00 €) y retención del 15 %, **Then** la pantalla muestra base imponible 2.000,00 €, IVA 420,00 €, retención −300,00 € y total 2.120,00 €.
2. **Given** ese mismo presupuesto en pantalla, **When** el freelancer cambia la retención del 15 % al 7 %, **Then** el total pasa a 2.280,00 € sin tener que pulsar ningún botón de recalcular.
3. **Given** ese mismo presupuesto en pantalla, **When** el freelancer marca el cliente como «particular», **Then** la retención deja de aplicarse, se muestra como no aplicable y el total pasa a 2.420,00 €.
4. **Given** un presupuesto con al menos una línea, **When** el freelancer lo guarda, **Then** recibe automáticamente el número `2026-001` (primer presupuesto del año en curso), una fecha de emisión y una validez de 30 días.
5. **Given** un presupuesto guardado, **When** el freelancer pulsa «Descargar PDF», **Then** obtiene un PDF con el número, la fecha de emisión, la fecha de validez, los datos del cliente, la tabla de líneas y el desglose de base, IVA, retención y total.
6. **Given** un presupuesto sin ninguna línea, **When** el freelancer intenta guardarlo o descargar el PDF, **Then** la aplicación lo impide y muestra un aviso indicando que hace falta al menos una línea.

---

### User Story 2 - Configurar mi marca una sola vez (Priority: P2)

El freelancer entra en su perfil y guarda su nombre o razón social, su NIF, sus datos de contacto y su logo, además de su situación de retención habitual (15 % o 7 %, activada o no). A partir de ese momento, todos los presupuestos salen con su marca sin volver a escribir nada.

**Why this priority**: Es lo que convierte un PDF correcto en un PDF profesional, que es la mitad del problema que se quiere resolver. No bloquea la emisión de presupuestos, por eso va después de P1.

**Independent Test**: Guardar el perfil con logo, crear un presupuesto cualquiera y comprobar que el PDF sale con el nombre, el NIF, el contacto y el logo sin haberlos escrito en el presupuesto.

**Acceptance Scenarios**:

1. **Given** el perfil vacío, **When** el freelancer guarda nombre, NIF, contacto y logo, **Then** al volver a entrar en el perfil los datos y el logo siguen ahí.
2. **Given** un perfil con logo guardado, **When** el freelancer guarda un presupuesto nuevo y descarga su PDF, **Then** el PDF muestra el logo y los datos del emisor.
3. **Given** un perfil donde la retención por defecto es del 7 % y está activada, **When** el freelancer crea un presupuesto nuevo para una empresa, **Then** el presupuesto aparece ya con retención activada al 7 %, y puede cambiarla en ese presupuesto sin alterar el perfil.
4. **Given** un presupuesto guardado y un perfil que se modifica después (nuevo logo o nueva dirección), **When** el freelancer vuelve a descargar el PDF de ese presupuesto, **Then** el PDF sigue mostrando el logo y los datos del emisor con los que se guardó por primera vez.

---

### User Story 3 - Catálogo de servicios para no reescribir lo mismo (Priority: P3)

El freelancer guarda sus servicios habituales con su precio por defecto. Al montar un presupuesto, elige uno del catálogo y la línea se rellena sola con su descripción y su precio, que puede ajustar solo para ese presupuesto.

**Why this priority**: Es el mayor ahorro de tiempo recurrente y donde se gana el objetivo de «menos de 5 minutos», pero el presupuesto ya funciona sin él escribiendo las líneas a mano.

**Independent Test**: Crear tres servicios en el catálogo, montar un presupuesto eligiéndolos y comprobar que las líneas se rellenan con el precio guardado.

**Acceptance Scenarios**:

1. **Given** el catálogo vacío, **When** el freelancer crea el servicio «Diseño de página web» con precio 1.500,00 €, **Then** aparece en el catálogo y sigue ahí al reabrir la aplicación.
2. **Given** un servicio del catálogo, **When** el freelancer lo añade como línea de un presupuesto y cambia su precio unitario a 1.200,00 €, **Then** el presupuesto usa 1.200,00 € y el precio del catálogo sigue siendo 1.500,00 €.
3. **Given** un presupuesto en edición, **When** el freelancer escribe una línea a mano que no está en el catálogo, **Then** la línea se acepta con normalidad y el catálogo no se modifica.
4. **Given** un servicio usado en presupuestos anteriores, **When** el freelancer edita su precio o lo elimina del catálogo, **Then** los presupuestos ya guardados conservan los importes con los que se emitieron.

---

### User Story 4 - Agenda de clientes (Priority: P4)

El freelancer guarda sus clientes (nombre o razón social, NIF, dirección, contacto y tipo empresa/autónomo o particular). Al crear un presupuesto elige uno de la lista y sus datos y su tipo se rellenan solos, incluida la consecuencia fiscal de ser particular.

**Why this priority**: Evita reescribir los datos del cliente habitual y elimina el error de olvidar marcar «particular». El presupuesto ya funciona escribiendo los datos a mano (P1), por eso va después.

**Independent Test**: Crear dos clientes, uno empresa y otro particular, y comprobar que al elegirlos en un presupuesto se rellenan sus datos y la retención se comporta como corresponde a cada tipo.

**Acceptance Scenarios**:

1. **Given** la agenda vacía, **When** el freelancer crea un cliente de tipo empresa/autónomo, **Then** aparece en la lista y sigue ahí al reabrir la aplicación.
2. **Given** un cliente de tipo particular en la agenda, **When** el freelancer lo elige en un presupuesto nuevo, **Then** los datos se rellenan solos y la retención de IRPF queda no aplicable.
3. **Given** un presupuesto ya guardado para un cliente, **When** el freelancer cambia después la dirección de ese cliente en la agenda, **Then** el presupuesto ya guardado sigue mostrando los datos con los que se emitió.

---

### User Story 5 - Duplicar un presupuesto anterior (Priority: P5)

El freelancer abre la lista de presupuestos (del más reciente al más antiguo, con número, fecha, cliente y total), localiza uno parecido al encargo nuevo y lo duplica. Obtiene una copia editable con las mismas líneas y un número nuevo; ajusta lo que cambie y lo descarga.

**Why this priority**: Es el atajo que más acerca al objetivo de «menos de 5 minutos» en el trabajo repetitivo, pero es una comodidad sobre una funcionalidad que ya está completa.

**Independent Test**: Duplicar un presupuesto existente, comprobar que la copia trae las mismas líneas, que su número es el siguiente de la serie y que el original no se ha modificado.

**Acceptance Scenarios**:

1. **Given** el presupuesto `2026-001` guardado, **When** el freelancer lo duplica, **Then** se crea un presupuesto nuevo con las mismas líneas, cliente y condiciones, numerado `2026-002`, y el `2026-001` permanece intacto.
2. **Given** un presupuesto ya descargado en PDF, **When** el freelancer corrige una línea y vuelve a descargar el PDF, **Then** el PDF refleja el cambio y ni el número ni la fecha de emisión del presupuesto varían.

---

### User Story 6 - Copia de seguridad de mis datos (Priority: P6)

El freelancer descarga un fichero con todo lo suyo (perfil, catálogo, clientes y presupuestos) y puede restaurarlo en el mismo ordenador o en otro. Es su red de seguridad, porque no hay nube ni cuentas.

**Why this priority**: Sin esto, limpiar el navegador borra el trabajo de un año sin aviso. Es imprescindible antes de confiarle datos reales, pero no aporta valor visible hasta que hay datos que proteger.

**Independent Test**: Exportar la copia, restaurarla en un navegador o equipo distinto y comprobar que perfil, catálogo, clientes y presupuestos aparecen íntegros.

**Acceptance Scenarios**:

1. **Given** datos guardados en la aplicación, **When** el freelancer pulsa «Exportar copia», **Then** obtiene un fichero descargado con todos sus datos.
2. **Given** una aplicación vacía y un fichero de copia, **When** el freelancer lo importa, **Then** recupera perfil, catálogo, clientes y presupuestos, y la numeración continúa por donde iba.
3. **Given** una aplicación con datos y un fichero de copia, **When** el freelancer lo importa, **Then** la aplicación avisa de que los datos actuales se van a sustituir y pide confirmación antes de hacerlo.

---

### Edge Cases

- **Presupuesto sin líneas**: no se guarda ni se genera el PDF; se avisa de que hace falta al menos una línea.
- **Presupuesto sin nombre de cliente o sin tipo de cliente**: no se guarda ni se genera el PDF; se avisa de qué dato falta. Si faltan el NIF, la dirección o el contacto, se guarda igualmente y el PDF muestra solo los datos rellenos.
- **Cantidad cero o negativa**: no se acepta la línea; se avisa de que la cantidad debe ser mayor que cero.
- **Precio unitario de 0,00 €**: se acepta (un servicio puede regalarse); la línea aporta 0,00 € a la base imponible.
- **Precio unitario negativo**: no se acepta; los descuentos están fuera del alcance de la v0.
- **Cliente particular con la retención activada por error**: manda el tipo de cliente; la retención se desactiva sola y el total se calcula sin ella.
- **Cambiar el tipo de cliente de empresa a particular en un presupuesto ya montado**: la retención desaparece y el total se recalcula al momento.
- **Cambio de año**: el primer presupuesto de 2027 recibe `2027-001` aunque el último de 2026 fuera `2026-058`.
- **Presupuesto eliminado**: su número no se reutiliza; la serie continúa por el siguiente.
- **Más de 999 presupuestos en un año**: la serie continúa con cuatro dígitos (`2026-1000`) en lugar de bloquearse.
- **Perfil sin logo**: el PDF se genera igualmente, mostrando el nombre o razón social del freelancer en lugar del logo.
- **Perfil sin rellenar**: se puede crear y descargar el presupuesto, pero la aplicación avisa de que el PDF saldrá sin datos de emisor.
- **Logo de más de 1 MB o en un formato distinto de PNG o JPG**: se rechaza con un mensaje que indica los formatos admitidos (PNG o JPG) y el tamaño máximo (1 MB), y el perfil conserva el logo anterior.
- **Fichero de copia corrupto o ajeno a la aplicación**: la importación se rechaza con un aviso y los datos actuales se quedan como estaban.
- **Descripción de línea muy larga**: no se corta en el PDF; la línea ocupa el alto que necesite.
- **Presupuesto con muchas líneas**: el PDF pagina correctamente y el desglose de totales no queda partido entre páginas.

## Requirements *(mandatory)*

### Functional Requirements

**Perfil del freelancer**

- **FR-001**: El sistema MUST permitir guardar y editar un perfil con nombre o razón social, NIF, datos de contacto (email, teléfono, dirección) y logo (PNG o JPG de 1 MB como máximo). Si se rellena el email, debe contener una @.
- **FR-002**: El sistema MUST permitir configurar en el perfil la retención de IRPF habitual: si se aplica por defecto y si el porcentaje es del 15 % o del 7 %.
- **FR-003**: El sistema MUST aplicar los datos del perfil a todos los presupuestos nuevos sin que el freelancer tenga que reescribirlos, y MUST conservar en cada presupuesto una copia de los datos del emisor y del logo tal como estaban al guardarlo por primera vez, de forma que editar el perfil después no altere los presupuestos ya guardados ni sus PDF.

**Catálogo de servicios**

- **FR-004**: El sistema MUST permitir crear, editar y eliminar servicios del catálogo, cada uno con descripción y precio unitario por defecto.
- **FR-005**: Los usuarios MUST poder añadir una línea de presupuesto eligiendo un servicio del catálogo, que rellena descripción y precio unitario.
- **FR-006**: El sistema MUST permitir modificar la descripción y el precio de una línea tomada del catálogo sin alterar el servicio del catálogo.
- **FR-007**: El sistema MUST permitir escribir líneas a mano que no estén en el catálogo, sin añadirlas automáticamente a él.

**Clientes**

- **FR-008**: El sistema MUST permitir crear, editar y eliminar clientes con nombre o razón social, NIF, dirección, datos de contacto y tipo: **empresa/autónomo** o **particular**. Si se rellena el email, debe contener una @.
- **FR-009**: Los usuarios MUST poder elegir un cliente de la agenda al crear un presupuesto, con sus datos y su tipo ya rellenos, o escribir los datos del cliente directamente en el presupuesto.
- **FR-010**: El sistema MUST conservar en cada presupuesto una copia de los datos del cliente tal como estaban al emitirlo, de forma que editar o eliminar el cliente después no altere los presupuestos ya guardados.

**Presupuesto y cálculos**

- **FR-011**: El sistema MUST permitir crear, editar, duplicar y eliminar presupuestos, incluso después de haber descargado su PDF. Eliminar un presupuesto, un cliente o un servicio pide confirmación antes. Si el freelancer intenta salir del editor, o duplicar un presupuesto, con cambios sin guardar, la aplicación le pregunta antes de descartarlos. «Descargar PDF» guarda el presupuesto antes de descargarlo, con las mismas validaciones que «Guardar». Los presupuestos guardados se muestran en una lista ordenada del más reciente al más antiguo, con número, fecha de emisión, nombre del cliente y total de cada uno; la lista no tiene buscador ni filtros en la v0.
- **FR-012**: Cada línea del presupuesto MUST tener descripción, cantidad y precio unitario, y mostrar su importe (cantidad × precio unitario).
- **FR-013**: Los usuarios MUST poder editar, reordenar y eliminar cualquier línea del presupuesto en cualquier momento.
- **FR-014**: El sistema MUST calcular la **base imponible** como la suma de los importes de todas las líneas.
- **FR-015**: El sistema MUST calcular el **IVA** como el 21 % de la base imponible. El tipo de IVA no es modificable en la v0.
- **FR-016**: El sistema MUST calcular la **retención de IRPF**, cuando esté activada, como el 15 % o el 7 % de la base imponible, según lo elegido en el presupuesto.
- **FR-017**: El sistema MUST calcular el **total** como base imponible + IVA − retención de IRPF.
- **FR-018**: El sistema MUST impedir la retención de IRPF cuando el cliente es de tipo particular: se desactiva sola, se muestra como no aplicable y el total se calcula como base imponible + IVA.
- **FR-019**: El sistema MUST recalcular todos los importes automáticamente al cambiar cualquier línea, el porcentaje de retención o el tipo de cliente, sin necesidad de pulsar ningún botón de recalcular.
- **FR-020**: El sistema MUST rechazar líneas con cantidad menor o igual a cero o con precio unitario negativo, avisando del motivo; un precio unitario de 0,00 € sí se acepta.
- **FR-021**: El sistema MUST impedir guardar o exportar un presupuesto sin ninguna línea, o sin el nombre o razón social del cliente y su tipo (empresa/autónomo o particular), avisando del motivo. El NIF, la dirección y el contacto del cliente son opcionales.
- **FR-022**: El sistema MUST permitir escribir una nota o condiciones en texto libre en cada presupuesto, que aparece en el PDF.

**Numeración, fechas y validez**

- **FR-023**: El sistema MUST asignar automáticamente, al guardar el presupuesto por primera vez, un número con el formato `AAAA-NNN` (por ejemplo, `2026-001`), donde `AAAA` es el año del día en que se guarda por primera vez, correlativo dentro del año y que se reinicia en cada año nuevo.
- **FR-024**: El número asignado MUST ser inmutable: no se puede editar a mano, no se reutiliza el de un presupuesto eliminado y no se asignan números duplicados.
- **FR-025**: El sistema MUST registrar como fecha de emisión el día en que el presupuesto se guarda por primera vez y mostrar una fecha de validez de 30 días posterior a ella. La fecha de emisión no se puede modificar a mano ni cambia al editar el presupuesto después; un presupuesto duplicado recibe como fecha de emisión el día en que se guarda la copia.

**PDF**

- **FR-026**: Los usuarios MUST poder descargar cualquier presupuesto guardado como un fichero PDF.
- **FR-027**: El PDF MUST contener: logo y datos del emisor, datos del cliente, número de presupuesto, fecha de emisión, fecha de validez, tabla de líneas con descripción, cantidad, precio unitario e importe, el desglose de base imponible, IVA (21 %), retención de IRPF (si se aplica) y total, y la nota del presupuesto si la hay.
- **FR-028**: El PDF MUST generarse aunque el perfil no tenga logo, mostrando en su lugar el nombre o razón social del emisor.

**Datos, persistencia y presentación**

- **FR-029**: El sistema MUST conservar perfil, catálogo, clientes, presupuestos y el contador de numeración entre sesiones, sin cuentas de usuario ni contraseñas. La aplicación pide al navegador que conserve sus datos de forma persistente cuando el navegador lo permite.
- **FR-030**: El sistema MUST guardar los datos únicamente en el equipo del freelancer, sin enviarlos a ningún servicio externo.
- **FR-031**: Los usuarios MUST poder exportar todos sus datos a un fichero de copia de seguridad y restaurarlos desde él, con confirmación previa cuando la restauración vaya a sustituir datos existentes.
- **FR-032**: El sistema MUST mostrar todos los importes en euros con dos decimales y el formato español (`1.234,56 €`), y todos los textos de pantalla, avisos y PDF en español de España.
- **FR-033**: El sistema MUST ser usable en pantalla de ordenador, tablet y móvil. Los datos son propios de cada equipo y no se sincronizan entre dispositivos; trasladarlos es el cometido de la copia de seguridad (FR-031).
- **FR-034**: La primera vez que se abre la aplicación, sin perfil, catálogo ni presupuestos, el sistema MUST mostrar un estado inicial que invite a configurar el perfil y a crear el primer presupuesto, sin errores ni pantallas vacías sin explicación.

### Key Entities

- **Perfil del freelancer**: único en la aplicación. Nombre o razón social, NIF, email, teléfono, dirección, logo, y preferencia de retención por defecto (aplicada sí/no, 15 % o 7 %).
- **Cliente**: nombre o razón social, NIF, dirección, datos de contacto y tipo (empresa/autónomo o particular). El tipo determina si cabe retención de IRPF.
- **Servicio del catálogo**: descripción y precio unitario por defecto. Sirve de plantilla para las líneas; no queda ligado a los presupuestos ya emitidos.
- **Presupuesto**: número (`AAAA-NNN`), fecha de emisión, fecha de validez, copia de los datos del emisor y del logo tomada al guardarlo por primera vez, copia de los datos del cliente y de su tipo, líneas, indicador de retención aplicada y su porcentaje, nota en texto libre, e importes calculados (base imponible, IVA, retención, total).
- **Línea de presupuesto**: descripción, cantidad, precio unitario e importe. Pertenece a un único presupuesto.
- **Contador de numeración**: último número usado en cada año, para asignar el siguiente correlativo.
- **Copia de seguridad**: fichero exportable que contiene perfil, clientes, catálogo, presupuestos y contador de numeración.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con el ejemplo de referencia (1 × 1.500,00 € y 1 × 500,00 €) para un cliente empresa/autónomo y retención del 15 %, la aplicación muestra base imponible 2.000,00 €, IVA 420,00 €, retención 300,00 € y total **2.120,00 €**.
- **SC-002**: Sobre ese mismo presupuesto, cambiar la retención del 15 % al 7 % da un total de **2.280,00 €**, y desactivarla o marcar el cliente como particular da **2.420,00 €**; en ambos casos el total se actualiza en pantalla sin pulsar ningún botón de recalcular.
- **SC-003**: En cualquier presupuesto, el IVA mostrado es exactamente el 21 % de la base imponible y la retención mostrada es exactamente el porcentaje seleccionado sobre esa misma base, ambos con dos decimales.
- **SC-004**: Con un cliente marcado como particular, la aplicación no permite aplicar retención de IRPF en ningún caso.
- **SC-005**: El primer presupuesto guardado en 2026 recibe el número `2026-001` y el segundo `2026-002`; el primero de 2027 recibe `2027-001`.
- **SC-006**: Un freelancer con su perfil y su catálogo ya configurados crea un presupuesto de tres líneas y descarga el PDF en **menos de 5 minutos**, sin ayuda ni documentación.
- **SC-007**: El PDF descargado muestra, sin faltar ninguno, el logo (o el nombre del emisor si no hay logo), los datos del emisor y del cliente, el número, la fecha de emisión, la fecha de validez, todas las líneas y el desglose de base, IVA, retención y total.
- **SC-008**: Cerrar la aplicación y volver a abrirla conserva íntegros el perfil, el catálogo, los clientes y los presupuestos, así como el siguiente número de la serie.
- **SC-009**: Un conjunto de datos exportado y restaurado desde la copia de seguridad en otro equipo mantiene los mismos números, líneas e importes al céntimo.
- **SC-010**: Intentar guardar un presupuesto sin líneas, sin nombre de cliente, sin tipo de cliente, o con una línea con cantidad cero, se impide siempre y muestra un mensaje en español que explica qué falta.
- **SC-011**: Las pantallas de crear presupuesto, catálogo y perfil se manejan sin desplazamiento horizontal ni texto cortado en pantallas de móvil, tablet y ordenador.
- **SC-012**: Todos los importes visibles en pantalla y en el PDF aparecen con dos decimales y en formato español con el símbolo del euro (`2.120,00 €`).

## Assumptions

Supuestos adoptados donde la descripción no lo concretaba. Cualquiera se puede corregir antes de planificar.

- **Redondeo**: el importe de cada línea se redondea a dos decimales; la base imponible es la suma de esos importes; el IVA y la retención se calculan sobre la base y se redondean a dos decimales cada uno; el total es la suma de esos tres valores ya redondeados. Se redondea al alza en el medio céntimo (2,345 → 2,35).
- **Cantidades**: se admiten cantidades con decimales (por ejemplo, 1,5 horas), siempre mayores que cero.
- **Validez**: los 30 días son fijos en la v0 y no se pueden cambiar por presupuesto.
- **IVA**: el 21 % es fijo y no configurable; no se contemplan tipos reducidos ni operaciones exentas.
- **Retención**: el freelancer elige libremente entre 15 % y 7 %; la aplicación no comprueba si cumple los requisitos del tipo reducido, solo impide aplicarla a particulares.
- **Numeración**: se asigna al guardar por primera vez y es inmutable; no se admite continuar una numeración procedente de otra herramienta.
- **Estado del presupuesto**: no hay estados (borrador, enviado, aceptado, rechazado) en la v0; un presupuesto está guardado o no existe.
- **Logo**: imagen PNG o JPG de 1 MB como máximo; se guarda junto al resto de los datos y viaja en la copia de seguridad.
- **Fecha de emisión**: es siempre la del día en que el presupuesto se guarda por primera vez y no es modificable (ver FR-025).
- **Plantilla del PDF**: hay una única plantilla definida por la aplicación; no es personalizable en la v0.
- **Uso individual**: un solo freelancer por equipo, sin usuarios múltiples ni permisos, sin cuentas ni contraseñas.
- **Sin conexión**: la aplicación no depende de ningún servicio externo para calcular ni para generar el PDF.
- **Volumen**: se asume un uso de decenas de presupuestos al año, no de miles.

## Out of Scope

Fuera del alcance de la v0, por decisión explícita:

- **Facturación**: esto es un presupuesto, no una factura. Nada de facturación electrónica, VeriFactu ni series de factura.
- **Envío por email desde la aplicación**: el freelancer descarga el PDF y lo manda él desde su correo.
- **Cuentas de usuario, contraseñas y nube**: no hay registro, ni inicio de sesión, ni almacenamiento en servidores.
- **Sincronización entre dispositivos**: los datos viven en cada equipo; trasladarlos es cosa de la copia de seguridad.
- **Multidivisa**: solo euros.
- **Descuentos** por línea o globales, gastos suplidos, anticipos y formas de pago calculadas.
- **Tipos de IVA distintos del 21 %** y operaciones exentas.
- **Plantillas de presupuesto personalizables** (colores, distribución, textos): se usa una única plantilla de la aplicación.
- **Gestión avanzada de clientes**: sin CRM, historial comercial, seguimiento de oportunidades ni recordatorios.
- **Contabilidad, sincronización bancaria e integración con la Agencia Tributaria.**
- **Aplicaciones móviles nativas** para Android o iOS.
- **Conversión de presupuesto a factura** y seguimiento de aceptación o firma por el cliente.

## Dependencies

- Ninguna dependencia de servicios externos, pasarelas de pago ni sistemas de terceros: la aplicación calcula y genera el PDF por sí misma.
- El freelancer aporta sus propios datos fiscales (nombre, NIF) y su logo; la aplicación no los valida contra ningún registro oficial.
- El envío al cliente depende del correo del propio freelancer, fuera de la aplicación.
