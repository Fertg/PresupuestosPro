# Guía rápida de validación: PresupuestosPro v0

**Fecha**: 2026-09-22 | **Plan**: [plan.md](plan.md) | **Spec**: [spec.md](spec.md)

Cómo arrancar la app, pasar las pruebas automáticas y comprobar a mano, sin leer código, que
cumple los criterios de éxito de la spec (principio IV).

## Requisitos previos

- Un navegador actual (Chrome, Edge, Firefox o Safari) en ordenador y, a ser posible, un móvil.
- Solo para desarrollar: **Node.js 20 o superior** (en este equipo está instalado el 22).

## Arrancar en local

Desde la carpeta raíz del proyecto:

```bash
npx serve web
```

Abre la dirección que aparece (normalmente `http://localhost:3000`).

> Abrir `index.html` con doble clic **no funciona**: el navegador bloquea los módulos de
> JavaScript en ficheros locales. Hace falta servir la carpeta como arriba.

**Para probar en el móvil**: con el ordenador y el móvil en la misma wifi, abre en el móvil
la dirección de red que muestra `serve` (por ejemplo `http://192.168.1.20:3000`). La app funciona
así, pero sin HTTPS el navegador puede no conservar los datos de forma persistente: la prueba F1
en el móvil se hace con la versión publicada con HTTPS (ver al final).

## Pruebas automáticas

```bash
npm test
```

Ejecuta `node --test` sobre `tests/`: cálculos, formato de euros, validación, numeración e
importación de la copia. Resultado esperado: todas en verde, sin ninguna librería instalada.

## Comprobaciones manuales

Cada comprobación indica el criterio de éxito (SC) o el escenario de la spec que valida. Parte de
una app vacía; para vaciarla, borra los datos del sitio desde el navegador o usa una ventana
privada.

### A. Primer uso y cálculos (US1)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| A1 | Abre la app por primera vez | Mensaje de bienvenida con «Configura tu perfil» y «Crea tu primer presupuesto»; ninguna pantalla vacía ni error | FR-034 |
| A2 | Nuevo presupuesto. Cliente «Tienda Ejemplo S.L.», tipo empresa/autónomo. Líneas «Diseño de página web» 1 × 1.500,00 y «Sesión de fotos de producto» 1 × 500,00. Activa retención 15 % | Base **2.000,00 €**, IVA **420,00 €**, retención **−300,00 €**, total **2.120,00 €** | SC-001, SC-012 |
| A3 | Cambia la retención a 7 % | Total **2.280,00 €** al instante, sin pulsar nada | SC-002 |
| A4 | Desactiva la retención | Total **2.420,00 €** | SC-002 |
| A5 | Vuelve a activarla y marca el cliente como particular | Retención «No aplicable», interruptor bloqueado, total **2.420,00 €** | SC-002, SC-004 |
| A6 | Pulsa «Guardar» | Número **2026-001**, fecha de hoy y validez a 30 días | SC-005, FR-025 |
| A7 | Pulsa «Descargar PDF» y ábrelo | Antes de descargar, la app avisa de que el perfil está vacío (sin impedirlo). El PDF muestra número, fechas, cliente, las dos líneas y el desglose, sin datos del emisor | SC-007, caso límite |
| A8 | Nuevo presupuesto sin líneas → «Guardar» | No se guarda; aviso «Añade al menos una línea…» | SC-010 |
| A9 | Añade una línea con cantidad 0 → «Guardar» | No se guarda; aviso sobre la cantidad | SC-010 |
| A10 | Deja el nombre del cliente vacío → «Guardar» | No se guarda; aviso sobre el nombre | SC-010 |
| A11 | Línea con precio 0,00 € y cantidad 1 | Se acepta; aporta 0,00 € a la base | Caso límite |
| A12 | Cantidad 1,5 y precio 40,00 | Importe **60,00 €** | Assumptions |

### B. Perfil y marca (US2)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| B1 | Rellena el perfil y sube un logo PNG de menos de 1 MB. Guarda, cambia de pantalla y vuelve | Datos y logo siguen ahí | US2-1 |
| B2 | Crea y descarga un presupuesto nuevo | El PDF lleva logo, nombre, NIF y contacto | US2-2, SC-007 |
| B3 | Retención por defecto 7 % activada → nuevo presupuesto para una empresa | Aparece con retención 7 % activada; cambiarla no altera el perfil | US2-3 |
| B4 | Cambia el logo y la dirección del perfil; vuelve a descargar el PDF de B2 | Sigue saliendo el logo y la dirección **anteriores** | US2-4, FR-003 |
| B5 | Intenta subir un logo de más de 1 MB o un GIF | Aviso «PNG o JPG de 1 MB como máximo»; se conserva el logo anterior | Caso límite |
| B6 | Quita el logo y descarga un presupuesto nuevo | El PDF muestra el nombre del emisor en lugar del logo | FR-028 |

### C. Catálogo (US3)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| C1 | Crea «Diseño de página web» a 1.500,00 €; recarga la página | Sigue en el catálogo | US3-1 |
| C2 | Añádelo a un presupuesto y cambia el precio a 1.200,00 | El presupuesto usa 1.200,00 €; el catálogo sigue a 1.500,00 € | US3-2 |
| C3 | Escribe una línea a mano | Se acepta; el catálogo no cambia | US3-3 |
| C4 | Edita el precio del servicio o elimínalo | Los presupuestos guardados mantienen sus importes | US3-4 |

### D. Clientes (US4)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| D1 | Crea un cliente empresa y otro particular; recarga | Siguen en la agenda | US4-1 |
| D2 | Elige el particular en un presupuesto nuevo | Datos rellenos, retención «No aplicable» | US4-2 |
| D3 | Cambia la dirección de un cliente ya usado | El presupuesto guardado conserva la dirección antigua | US4-3, FR-010 |

### E. Duplicar, numeración y lista (US5)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| E1 | Duplica el 2026-001 | Se crea y abre el **2026-002** con las mismas líneas; el 2026-001 no cambia | US5-1, SC-005 |
| E2 | Corrige una línea del 2026-001 y descarga de nuevo | El PDF refleja el cambio; número y fecha iguales | US5-2 |
| E3 | Elimina el último presupuesto y crea otro | Recibe el número siguiente; el eliminado no se reutiliza | FR-024 |
| E4 | Mira la lista de presupuestos | Del más reciente al más antiguo, con número, fecha, cliente y total | FR-011 |
| E5 | Presupuesto con 40 líneas y alguna descripción de varios párrafos → PDF | Varias páginas, cabecera de tabla repetida, textos completos, totales sin partir | Casos límite |
| E6 | Cambia la fecha del dispositivo al 1 de enero del año siguiente, crea y guarda un presupuesto, y después vuelve a poner la fecha correcta | Recibe **2027-001** (año nuevo, serie reiniciada) | SC-005 |

La serie de cuatro cifras (2026-1000) se valida en las pruebas automáticas, porque requiere crear
mil presupuestos.

### F. Persistencia y copia de seguridad (US6)

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| F1 | Cierra el navegador del todo y vuelve a abrir la app | Perfil, catálogo, clientes, presupuestos y siguiente número intactos | SC-008 |
| F2 | «Exportar copia» | Se descarga `presupuestospro-copia-AAAA-MM-DD.json` | US6-1 |
| F3 | En otro navegador o equipo vacío, «Importar copia» con ese fichero | Todo aparece igual, con los mismos números e importes al céntimo; el siguiente presupuesto continúa la serie | US6-2, SC-009 |
| F4 | Importa en una app que ya tiene datos | Pide confirmación antes de sustituir; si cancelas, no cambia nada | US6-3 |
| F5 | Importa un `.json` cualquiera o una imagen renombrada | Aviso «no es una copia de seguridad válida»; nada cambia | Caso límite |

### G. Móvil, tablet y ordenador

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| G1 | Recorre Presupuestos, Editor, Catálogo, Perfil y Clientes en un móvil (o con las herramientas de desarrollo a 360 px) | Sin desplazamiento horizontal ni textos cortados; campos cómodos al tacto | SC-011 |
| G2 | En el móvil, rellena un precio | Aparece el teclado numérico y se puede escribir la coma | FR-032 |
| G3 | En el móvil, «Descargar PDF» | El PDF se descarga o se abre para guardarlo o compartirlo | FR-026 |

### H. Objetivo de negocio

| # | Pasos | Resultado esperado | Valida |
|---|---|---|---|
| H1 | Una persona que no conozca la app, con perfil y catálogo ya configurados, crea un presupuesto de tres líneas y lo descarga | Lo consigue en **menos de 5 minutos**, sin ayuda | SC-006 |

## Publicar online

1. Comprueba que `npm test` pasa y que las comprobaciones A y F son correctas.
2. Sube **solo la carpeta `web/`** a un alojamiento estático con HTTPS: por ejemplo, arrástrala a
   **Netlify Drop** (app.netlify.com/drop) o publícala con **GitHub Pages**. No hay nada que
   compilar ni configurar.
3. Abre la dirección publicada en el móvil y repite A2, A7 y F1.

Todo lo demás (`specs/`, `tests/`, `package.json`, `.specify/`, `.claude/`) es material de
desarrollo y no se publica.
