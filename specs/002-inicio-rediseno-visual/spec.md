# Especificación de la funcionalidad: Página de inicio y rediseño visual

**Rama de la funcionalidad**: `002-inicio-rediseno-visual`

**Creada**: 2026-10-05

**Estado**: Borrador

**Entrada**: Descripción del usuario: "Mejorar la presentación de PresupuestosPro (aplicación ya implementada en la spec 001) con dos cambios, sin alterar ninguna funcionalidad ni dato existente. Primero: añadir una página de inicio (index) que sea el punto de entrada de la aplicación al acceder a la raíz del servidor, con navegación clara hacia las cuatro secciones existentes (Presupuestos, Clientes, Catálogo y Perfil) y un pequeño resumen de actividad (por ejemplo, número de presupuestos por estado). Además, todas las páginas deben compartir una navegación común visible para moverse entre secciones sin usar el botón atrás. Segundo: rediseñar la apariencia visual de toda la aplicación para que resulte profesional y sobria: tipografía consistente, paleta de colores limitada definida en un único lugar, espaciado uniforme, jerarquía visual clara entre títulos, tablas, formularios y totales, y estados visuales distinguibles para los presupuestos (Borrador, Enviado, Aceptado, Rechazado, Caducado). El rediseño debe aplicarse también a la plantilla del PDF para que el documento que recibe el cliente transmita la misma imagen profesional. Debe mantenerse el enfoque mobile-first ya existente y todos los textos en español de España. La lógica de negocio, los cálculos, la API y el esquema de datos no deben cambiar en absoluto."

## Aclaraciones

### Sesión 2026-10-05

- P: Los estados Borrador/Enviado/Aceptado/Rechazado no existen en los datos (spec 001) y el esquema no puede cambiar; ¿de dónde sale el estado? → R: Solo se muestran estados calculables con los datos actuales: **Vigente** o **Caducado** según la fecha de validez. Los estilos de los cinco estados se definen en la paleta para el futuro; Enviado, Aceptado y Rechazado quedan como propuesta para una spec posterior.
- P: ¿Cómo es la navegación común en el móvil? → R: Barra fija en la parte inferior con las 5 secciones siempre visibles; en escritorio pasa a ser una barra superior.
- P: ¿Aparece el estado (Vigente/Caducado) en el PDF? → R: No; el estado solo se muestra dentro de la aplicación.
- P: ¿Qué incluye el resumen de actividad de la página de inicio? → R: Solo recuentos: total, vigentes y caducados (sin importes ni lista de recientes).
- P: ¿La app y el PDF usan la misma tipografía? → R: Sí, Roboto en ambos, incluida en la propia aplicación para que funcione sin conexión.

## Contexto

PresupuestosPro ya existe (spec 001). Hoy, al abrir la aplicación se cae directamente en la lista de presupuestos, y la apariencia es funcional pero poco cuidada. Esta funcionalidad es **solo de presentación**: añade una página de inicio, unifica la navegación y rediseña el aspecto de las pantallas y del PDF. Ningún dato guardado, cálculo, regla de numeración ni comportamiento existente cambia.

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Página de inicio como punto de entrada (Prioridad: P1)

El freelancer abre la aplicación y, en lugar de aterrizar en una lista, ve una página de inicio que le orienta: accesos claros a Presupuestos, Clientes, Catálogo y Perfil, un acceso directo para crear un presupuesto nuevo y un pequeño resumen de su actividad.

**Por qué esta prioridad**: es el cambio más visible y el que da sensación de producto terminado; además orienta a quien abre la aplicación por primera vez.

**Prueba independiente**: abrir la dirección raíz de la aplicación y comprobar que aparece la página de inicio con los cuatro accesos y el resumen, y que cada acceso lleva a su sección.

**Escenarios de aceptación**:

1. **Dado** que el freelancer abre la dirección raíz de la aplicación, **Cuando** se carga la página, **Entonces** ve la página de inicio (no la lista de presupuestos) con accesos a Presupuestos, Clientes, Catálogo y Perfil.
2. **Dado** que está en la página de inicio, **Cuando** pulsa cualquiera de los cuatro accesos, **Entonces** llega a la sección correspondiente, que funciona exactamente igual que antes.
3. **Dado** que tiene presupuestos guardados, **Cuando** abre la página de inicio, **Entonces** ve un resumen con el número total de presupuestos y cuántos están vigentes y cuántos caducados, y las cifras coinciden con lo que hay en la lista.
4. **Dado** que es la primera vez que abre la aplicación (sin perfil, catálogo ni presupuestos), **Cuando** ve la página de inicio, **Entonces** el resumen muestra ceros o un mensaje de bienvenida que invita a configurar el perfil y a crear el primer presupuesto, sin errores ni huecos sin explicación.
5. **Dado** que está en la página de inicio, **Cuando** pulsa «Nuevo presupuesto», **Entonces** se abre el editor de presupuesto vacío, como hasta ahora.

---

### Historia de usuario 2 - Navegación común en todas las páginas (Prioridad: P1)

En cualquier pantalla (inicio, lista, editor, clientes, catálogo, perfil, copia de seguridad) el freelancer ve la misma barra de navegación y puede saltar a cualquier sección o volver al inicio sin usar el botón «atrás» del navegador.

**Por qué esta prioridad**: sin una navegación común la nueva página de inicio quedaría aislada; ambas piezas forman el núcleo del cambio.

**Prueba independiente**: recorrer todas las pantallas y comprobar que la barra está siempre visible, en el mismo sitio, que marca la sección actual y que permite ir a cualquier otra.

**Escenarios de aceptación**:

1. **Dado** que el freelancer está en cualquier pantalla, **Cuando** mira la barra de navegación (abajo en móvil, arriba en escritorio), **Entonces** ve la misma navegación con acceso a Inicio, Presupuestos, Clientes, Catálogo y Perfil.
2. **Dado** que está dentro de una sección, **Cuando** observa la navegación, **Entonces** la sección actual aparece destacada de forma distinguible.
3. **Dado** que está editando un presupuesto con cambios sin guardar, **Cuando** pulsa otra sección en la navegación, **Entonces** se mantiene el aviso de cambios sin guardar que ya existía.
4. **Dado** un móvil de 360 px de ancho, **Cuando** el freelancer usa la navegación, **Entonces** los cinco accesos están siempre visibles en una barra fija inferior, sin desplazamiento horizontal, son fáciles de pulsar con el dedo y la barra no tapa el contenido ni los botones de la pantalla.

---

### Historia de usuario 3 - Aspecto profesional y coherente de la aplicación (Prioridad: P2)

Todas las pantallas comparten la misma tipografía, una paleta de colores corta, espaciados uniformes y una jerarquía clara: se distingue de un vistazo qué es un título, qué es una tabla, qué es un formulario y dónde está el total. Cada presupuesto muestra con una marca visual distinguible si está vigente o caducado.

**Por qué esta prioridad**: aporta la imagen profesional pedida, pero la aplicación ya es usable sin ella.

**Prueba independiente**: recorrer todas las pantallas en móvil y escritorio y comprobar la coherencia visual y que el estado de cada presupuesto se identifica sin leer texto pequeño.

**Escenarios de aceptación**:

1. **Dado** cualquier pantalla, **Cuando** se compara con otra, **Entonces** usan la misma tipografía, los mismos colores y los mismos espaciados para elementos equivalentes (títulos, botones, campos, tablas).
2. **Dado** el editor de presupuesto, **Cuando** el freelancer mira el desglose, **Entonces** el total es el elemento numérico más destacado y se distingue claramente de la base, el IVA y la retención.
3. **Dado** la lista de presupuestos, **Cuando** el freelancer la recorre, **Entonces** cada presupuesto muestra su estado (Vigente o Caducado) con una etiqueta de texto y un color propio, y ambos estados no se confunden entre sí.
4. **Dado** un presupuesto cuya fecha de validez ya ha pasado, **Cuando** se abre la lista o la página de inicio, **Entonces** aparece como Caducado y cuenta como caducado en el resumen, sin que el usuario haga nada.
4. **Dado** un formulario con un error de validación, **Cuando** se muestra el error, **Entonces** sigue siendo claramente visible y asociado a su campo, igual o mejor que antes.
5. **Dado** un móvil de 360 px, **Cuando** se abre cualquier pantalla, **Entonces** no hay desplazamiento horizontal de la página y los textos se leen sin hacer zoom.

---

### Historia de usuario 4 - PDF con la misma imagen profesional (Prioridad: P2)

El cliente que recibe el PDF ve un documento sobrio y ordenado, con la misma identidad visual que la aplicación: cabecera clara con logo y datos del emisor, bloque de cliente, tabla de líneas legible y un total destacado.

**Por qué esta prioridad**: es lo que ve el cliente final, pero depende de las decisiones visuales de la historia 3.

**Prueba independiente**: descargar el PDF de un presupuesto existente y comprobar que contiene exactamente la misma información que antes, con la nueva presentación.

**Escenarios de aceptación**:

1. **Dado** un presupuesto guardado, **Cuando** el freelancer descarga el PDF, **Entonces** el documento contiene todos los datos que ya exigía la spec 001 (logo o nombre del emisor, datos del emisor y del cliente, número, fecha de emisión, fecha de validez, líneas, base, IVA, retención si aplica, total y nota) con los mismos importes.
2. **Dado** el PDF descargado, **Cuando** se observa, **Entonces** usa la misma paleta de colores y la misma jerarquía (título, tabla, total destacado) que la aplicación.
3. **Dado** un presupuesto con muchas líneas que ocupa más de una página, **Cuando** se genera el PDF, **Entonces** la tabla sigue siendo legible en todas las páginas y el total no queda separado de su desglose.
4. **Dado** que el PDF se imprime en blanco y negro, **Cuando** se lee en papel, **Entonces** sigue siendo legible y el total sigue destacando.

---

### Casos límite

- Presupuestos guardados con la versión anterior: se muestran con el nuevo aspecto sin ninguna migración ni pérdida de datos.
- Enlaces o marcadores antiguos que apuntaban a la lista de presupuestos: deben seguir llevando a un sitio útil (la lista o el inicio), nunca a una pantalla vacía o de error.
- Nombres de cliente o descripciones muy largos: no rompen la maquetación ni provocan desplazamiento horizontal, ni en la aplicación ni en el PDF.
- Importes muy grandes (p. ej. `1.234.567,89 €`): caben en la lista, en el editor, en el resumen y en el PDF.
- Presupuesto sin logo: la cabecera del PDF sigue viéndose equilibrada con el nombre del emisor.
- Resumen de actividad sin presupuestos vigentes o sin caducados: el contador se muestra a cero, no desaparece de forma confusa.
- Presupuesto cuya validez vence hoy: se considera Vigente hasta que termine el día.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Página de inicio**

- **FR-001**: Al acceder a la dirección raíz de la aplicación, el sistema MUST mostrar una página de inicio como primera pantalla.
- **FR-002**: La página de inicio MUST ofrecer accesos claramente identificados a las cuatro secciones existentes: Presupuestos, Clientes, Catálogo y Perfil.
- **FR-003**: La página de inicio MUST ofrecer un acceso directo para crear un presupuesto nuevo.
- **FR-004**: La página de inicio MUST mostrar un resumen de actividad con el número total de presupuestos, el número de vigentes y el número de caducados (solo estos tres recuentos: sin importes ni listado de presupuestos recientes), calculado a partir de los datos ya guardados, sin guardar nada nuevo.
- **FR-005**: Cuando no hay datos, la página de inicio MUST mostrar el estado de bienvenida (invitación a configurar el perfil y a crear el primer presupuesto) que hoy muestra la lista vacía, de modo que no se pierde esa orientación.
- **FR-006**: La lista de presupuestos MUST seguir siendo accesible como sección propia desde la navegación y desde la página de inicio, con el mismo contenido y orden que hoy.

**Navegación común**

- **FR-007**: Todas las pantallas MUST mostrar la misma navegación, en la misma posición, con accesos a Inicio, Presupuestos, Clientes, Catálogo y Perfil.
- **FR-008**: La navegación MUST destacar la sección en la que se encuentra el usuario; las subpantallas (editor de presupuesto, copia de seguridad) destacan la sección a la que pertenecen, como ocurre hoy.
- **FR-009**: Usar la navegación MUST respetar el aviso de cambios sin guardar ya existente.
- **FR-010**: En móvil (desde 360 px de ancho), la navegación MUST ser una barra fija en la parte inferior de la pantalla con las 5 secciones siempre visibles a la vez, sin desplazamiento horizontal y con zonas de pulsación cómodas para el dedo; el contenido de la pantalla MUST NOT quedar tapado por la barra (el último elemento y los botones de acción siguen siendo alcanzables).
- **FR-010a**: En pantallas anchas (escritorio), la navegación MUST mostrarse como barra en la parte superior.

**Estados visuales de los presupuestos**

- **FR-011**: Cada presupuesto guardado MUST mostrarse en la lista (y en el editor) con una etiqueta de estado que combine texto y color, de modo que los estados se distingan entre sí también sin depender solo del color.
- **FR-012**: El estado de cada presupuesto MUST calcularse al vuelo a partir de su fecha de validez, sin guardar nada nuevo: **Vigente** si la fecha de hoy es igual o anterior a la fecha de validez, y **Caducado** si es posterior. No se muestran otros estados.
- **FR-012a**: La paleta MUST incluir ya los estilos visuales de los cinco estados pedidos (Borrador, Enviado, Aceptado, Rechazado, Caducado) más Vigente, para que una spec futura pueda usarlos sin rediseñar; en esta funcionalidad solo se usan Vigente y Caducado.

**Rediseño visual de la aplicación**

- **FR-013**: Toda la aplicación MUST usar una única familia tipográfica, Roboto (con sus pesos), incluida en la propia aplicación para que se vea igual sin conexión a internet, y una escala de tamaños consistente para títulos, texto, etiquetas y cifras.
- **FR-014**: La paleta de colores MUST ser limitada (un color principal, neutros y los colores de estado y de error) y estar definida en un único lugar, de forma que cambiar un color de la paleta lo cambie en toda la aplicación.
- **FR-015**: Los espaciados MUST seguir una escala uniforme, de modo que elementos equivalentes tengan la misma separación en todas las pantallas.
- **FR-016**: La jerarquía visual MUST distinguir claramente títulos de pantalla, tablas/listas, formularios y totales; el total de un presupuesto MUST ser la cifra más destacada allí donde aparezca.
- **FR-017**: Los textos y elementos interactivos MUST tener contraste suficiente para leerse con facilidad (nivel AA de las pautas de accesibilidad web) y los botones MUST tener un estado visible al recibir el foco del teclado.
- **FR-018**: El diseño MUST seguir siendo mobile-first: se diseña primero para móvil (desde 360 px) y se adapta a pantallas mayores sin desplazamiento horizontal.

**PDF**

- **FR-019**: La plantilla del PDF MUST usar la misma paleta, la misma tipografía (Roboto) y la misma jerarquía que la aplicación, con cabecera de emisor, bloque de cliente, tabla de líneas y total destacado.
- **FR-020**: El PDF MUST seguir conteniendo exactamente la misma información y los mismos importes que exige la spec 001 (FR-027); el rediseño no añade ni quita datos. En particular, el PDF MUST NOT mostrar la etiqueta de estado (Vigente/Caducado), que es solo de uso interno en la aplicación.
- **FR-021**: El PDF MUST ser legible impreso en blanco y negro y en papel A4.

**Restricciones (no cambia nada más)**

- **FR-022**: Los cálculos, la numeración, las validaciones, la forma de guardar los datos, la copia de seguridad y el formato de los datos guardados MUST permanecer exactamente iguales; los datos existentes MUST seguir funcionando sin migración.
- **FR-023**: Todos los textos nuevos (página de inicio, navegación, etiquetas de estado, resumen) MUST estar en español de España, y las cifras en euros con el formato `1.234,56 €`.
- **FR-024**: El sistema MUST NOT añadir funcionalidades no descritas aquí (por ejemplo, gráficos, filtros, búsquedas o temas configurables).

### Entidades clave

- **Estado del presupuesto (solo de presentación)**: etiqueta visible, Vigente o Caducado, deducida de la fecha de validez ya existente (fecha de emisión + 30 días). No introduce datos nuevos en el almacenamiento.
- **Resumen de actividad**: número total de presupuestos, número de vigentes y número de caducados, calculado al vuelo a partir de los presupuestos existentes; no se guarda.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Al abrir la dirección raíz de la aplicación, el 100 % de las veces aparece la página de inicio con los cuatro accesos y el resumen.
- **SC-002**: Desde cualquier pantalla se llega a cualquier otra sección en 1 pulsación, sin usar el botón «atrás» del navegador.
- **SC-003**: Las cifras del resumen de la página de inicio coinciden con las que se obtienen contando a mano los presupuestos de la lista.
- **SC-004**: Una persona que ve la lista identifica correctamente si cada presupuesto está vigente o caducado en el 100 % de los casos, incluso viéndolo en escala de grises.
- **SC-005**: Recorriendo todas las pantallas en un móvil de 360 px, ninguna presenta desplazamiento horizontal ni texto que obligue a hacer zoom.
- **SC-006**: Un presupuesto guardado antes del rediseño se abre, se edita, se guarda y se descarga en PDF con los mismos importes y el mismo número que antes del cambio.
- **SC-007**: El PDF de un presupuesto contiene todos los elementos exigidos por la spec 001 (SC-007) y, puesto junto a una captura de la aplicación, usa visiblemente los mismos colores y estilo.
- **SC-008**: Todas las comprobaciones de aceptación de la spec 001 siguen cumpliéndose tras el rediseño (salvo que la lista ya no es la primera pantalla).
- **SC-009**: Cambiar el color principal en el único lugar donde se define la paleta modifica ese color en todas las pantallas sin tocar nada más.

## Supuestos

- La página de inicio pasa a ocupar la dirección raíz; la lista de presupuestos se mueve a su propia dirección dentro de la aplicación. Los enlaces antiguos a la lista llevan al inicio, desde donde la lista está a una pulsación.
- La navegación común incorpora un acceso «Inicio» además de las cuatro secciones existentes; la copia de seguridad sigue accesible desde Perfil, como hoy.
- La tipografía (Roboto) no depende de servicios externos ni de conexión a internet, coherente con el funcionamiento actual de la aplicación.
- No se ofrece modo oscuro ni temas configurables: solo un aspecto, claro y sobrio.
- El rediseño del PDF no cambia su tamaño de página (A4) ni el nombre del archivo descargado.
- La identidad visual es neutra (sin marca propia de PresupuestosPro en el PDF): el protagonista del PDF es el emisor (su logo o su nombre).
