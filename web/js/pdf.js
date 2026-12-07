// Construye el documento pdfmake del presupuesto y lo descarga.
// pdfmake (≈ 2 MB) se carga solo la primera vez que se descarga un PDF (ver vendor/LEEME.txt).

import { calcularTotales, TIPO_IVA } from "./logica/calculos.js";
import { DIAS_VALIDEZ } from "./logica/estado.js";
import { formatearCantidad, formatearEuros, formatearFecha, sumarDias } from "./logica/formato.js";
import { mostrarAviso } from "./ui.js";

let cargaPdfMake = null;

function cargarScript(ruta) {
  return new Promise((resolver, rechazar) => {
    const script = document.createElement("script");
    script.src = ruta;
    script.onload = resolver;
    script.onerror = () => rechazar(new Error(`No se ha podido cargar ${ruta}`));
    document.head.append(script);
  });
}

function cargarPdfMake() {
  if (window.pdfMake) return Promise.resolve(window.pdfMake);
  if (!cargaPdfMake) {
    mostrarAviso("Preparando el PDF…", "info");
    // vfs_fonts.js registra la fuente Roboto en window.pdfMake al cargarse
    cargaPdfMake = cargarScript("vendor/pdfmake.min.js")
      .then(() => cargarScript("vendor/vfs_fonts.js"))
      .then(() => window.pdfMake)
      .catch((error) => {
        cargaPdfMake = null;
        throw error;
      });
  }
  return cargaPdfMake;
}

// Solo las líneas de datos que estén rellenas
function datosRellenos(persona) {
  return [persona.nif, persona.direccion, persona.email, persona.telefono]
    .filter((valor) => valor && valor.trim() !== "")
    .map((valor) => ({ text: valor }));
}

// Colores del PDF: los mismos de la app, leídos de las variables de :root en estilos.css (#rrggbb)
function leerPaleta() {
  const estilos = getComputedStyle(document.documentElement);
  const leer = (nombre) => estilos.getPropertyValue(nombre).trim();
  return {
    texto: leer("--color-texto"),
    suave: leer("--color-suave"),
    borde: leer("--color-borde"),
    relleno: leer("--color-relleno"),
    principal: leer("--color-principal"),
  };
}

function cabeceraIzquierda(emisor, logos, paleta) {
  const logo = emisor.logoId ? logos[emisor.logoId] : null;
  if (logo) return { image: logo, fit: [150, 70] };
  if (emisor.nombre && emisor.nombre.trim() !== "") {
    return { text: emisor.nombre, fontSize: 20, bold: true, color: paleta.principal };
  }
  return { text: "" };
}

// Rótulo pequeño en mayúsculas sobre cada bloque (EMISOR, CLIENTE, NOTAS Y CONDICIONES)
function rotulo(texto, paleta) {
  return { text: texto, fontSize: 8, bold: true, color: paleta.suave, characterSpacing: 0.5, margin: [0, 0, 0, 4] };
}

export function construirDocumento(presupuesto, datos) {
  const paleta = leerPaleta();
  const { emisor, cliente } = presupuesto;
  const totales = calcularTotales(presupuesto);

  // Las columnas numéricas no se parten en dos líneas (las descripciones sí)
  const filasLineas = presupuesto.lineas.map((linea, i) => [
    { text: linea.descripcion },
    { text: formatearCantidad(linea.cantidadMilesimas), alignment: "right", noWrap: true },
    { text: formatearEuros(linea.precioCentimos), alignment: "right", noWrap: true },
    { text: formatearEuros(totales.importes[i]), alignment: "right", noWrap: true },
  ]);

  const filasTotales = [
    ["Base imponible", formatearEuros(totales.base)],
    [`IVA (${TIPO_IVA} %)`, formatearEuros(totales.iva)],
  ];
  if (presupuesto.retencion.aplicada && !totales.retencionNoAplicable) {
    filasTotales.push([`Retención IRPF (${presupuesto.retencion.porcentaje} %)`, formatearEuros(-totales.retencion)]);
  }

  const contenido = [
    {
      columns: [
        { width: "*", ...cabeceraIzquierda(emisor, datos.logos, paleta) },
        {
          width: "auto",
          alignment: "right",
          stack: [
            { text: "PRESUPUESTO", fontSize: 18, bold: true, color: paleta.principal },
            { text: presupuesto.numero, fontSize: 12, bold: true, margin: [0, 2, 0, 4] },
            { text: `Fecha: ${formatearFecha(presupuesto.fechaEmision)}`, color: paleta.suave },
            {
              text: `Válido hasta: ${formatearFecha(sumarDias(presupuesto.fechaEmision, DIAS_VALIDEZ))}`,
              color: paleta.suave,
            },
          ],
        },
      ],
      columnGap: 20,
    },
    // Separador: 515 pt = ancho A4 (595) − márgenes 40 + 40
    {
      canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, lineColor: paleta.principal }],
      margin: [0, 12, 0, 0],
    },
    {
      columns: [
        {
          width: "*",
          stack: [
            rotulo("EMISOR", paleta),
            emisor.nombre ? { text: emisor.nombre, bold: true } : null,
            ...datosRellenos(emisor),
          ].filter(Boolean),
        },
        {
          width: "*",
          stack: [rotulo("CLIENTE", paleta), { text: cliente.nombre, bold: true }, ...datosRellenos(cliente)],
        },
      ],
      columnGap: 20,
      margin: [0, 20, 0, 24],
    },
    {
      table: {
        headerRows: 1,
        widths: ["*", "auto", "auto", "auto"],
        body: [
          [
            { text: "Descripción", style: "cabeceraTabla" },
            { text: "Cantidad", style: "cabeceraTabla", alignment: "right", noWrap: true },
            { text: "Precio unitario", style: "cabeceraTabla", alignment: "right", noWrap: true },
            { text: "Importe", style: "cabeceraTabla", alignment: "right", noWrap: true },
          ],
          ...filasLineas,
        ],
      },
      layout: {
        fillColor: (fila) => (fila === 0 ? paleta.relleno : null),
        hLineWidth: (i) => (i === 0 ? 0 : 0.5),
        vLineWidth: () => 0,
        hLineColor: () => paleta.borde,
        paddingTop: () => 6,
        paddingBottom: () => 6,
        paddingLeft: () => 6,
        paddingRight: () => 6,
      },
    },
    {
      unbreakable: true,
      margin: [0, 16, 0, 0],
      stack: [
        {
          columns: [
            { width: "*", text: "" },
            {
              width: "auto",
              table: {
                widths: ["auto", "auto"],
                body: [
                  ...filasTotales.map(([concepto, importe]) => [
                    { text: concepto },
                    { text: importe, alignment: "right" },
                  ]),
                  [
                    { text: "TOTAL", bold: true, fontSize: 14, color: paleta.principal },
                    {
                      text: formatearEuros(totales.total),
                      bold: true,
                      fontSize: 14,
                      color: paleta.principal,
                      alignment: "right",
                    },
                  ],
                ],
              },
              // Solo una línea de 1,5 pt encima de la fila del TOTAL
              layout: {
                hLineWidth: (i, nodo) => (i === nodo.table.body.length - 1 ? 1.5 : 0),
                vLineWidth: () => 0,
                hLineColor: () => paleta.principal,
                paddingTop: (i, nodo) => (i === nodo.table.body.length - 1 ? 6 : 2),
                paddingBottom: () => 2,
              },
            },
          ],
        },
      ],
    },
  ];

  if (presupuesto.nota && presupuesto.nota.trim() !== "") {
    contenido.push({
      stack: [rotulo("NOTAS Y CONDICIONES", paleta), { text: presupuesto.nota }],
      margin: [0, 24, 0, 0],
    });
  }

  return {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [40, 40, 40, 40],
    info: { title: `Presupuesto ${presupuesto.numero}` },
    content: contenido,
    defaultStyle: { fontSize: 10, lineHeight: 1.3, color: paleta.texto },
    styles: { cabeceraTabla: { bold: true, color: paleta.suave, fontSize: 9 } },
  };
}

export async function descargarPdf(presupuesto, datos) {
  const pdfMake = await cargarPdfMake();
  const documento = construirDocumento(presupuesto, datos);
  await pdfMake.createPdf(documento).download(`presupuesto-${presupuesto.numero}.pdf`);
}
