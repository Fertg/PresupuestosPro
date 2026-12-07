// Inicio: primera pantalla. Resumen de presupuestos (o bienvenida) y accesos a las secciones.

import { hoyISO, obtenerDatos } from "../almacen.js";
import { resumirPresupuestos } from "../logica/estado.js";
import { crearElemento } from "../ui.js";

const SECCIONES = [
  { titulo: "Presupuestos", href: "#/presupuestos", descripcion: "Consulta, edita y descarga tus presupuestos." },
  { titulo: "Clientes", href: "#/clientes", descripcion: "Tu agenda de clientes habituales." },
  { titulo: "Catálogo", href: "#/catalogo", descripcion: "Los servicios que ofreces y sus precios." },
  { titulo: "Perfil", href: "#/perfil", descripcion: "Tus datos, tu logo y la copia de seguridad." },
];

function cifra(valor, rotulo, claseValor) {
  return crearElemento(
    "div",
    { class: "cifra-resumen" },
    crearElemento("span", { class: claseValor ? `valor ${claseValor}` : "valor" }, String(valor)),
    crearElemento("span", { class: "rotulo" }, rotulo),
  );
}

function bienvenida(perfilVacio) {
  return crearElemento(
    "div",
    { class: "estado-vacio" },
    crearElemento("h2", {}, "Te damos la bienvenida a PresupuestosPro"),
    crearElemento(
      "p",
      {},
      "Crea presupuestos con tu marca, con los importes calculados al momento, y descárgalos en PDF.",
    ),
    crearElemento(
      "div",
      { class: "fila-acciones" },
      perfilVacio ? crearElemento("a", { class: "boton", href: "#/perfil" }, "Configura tu perfil") : null,
      crearElemento("a", { class: "boton boton-principal", href: "#/presupuesto/nuevo" }, "Crea tu primer presupuesto"),
    ),
  );
}

export function pintar(contenedor) {
  const datos = obtenerDatos();

  contenedor.append(
    crearElemento(
      "div",
      { class: "cabecera-pantalla" },
      crearElemento("h1", {}, "Inicio"),
      crearElemento("a", { class: "boton boton-principal", href: "#/presupuesto/nuevo" }, "Nuevo presupuesto"),
    ),
  );

  if (datos.presupuestos.length > 0) {
    const { total, vigentes, caducados } = resumirPresupuestos(datos.presupuestos, hoyISO());
    contenedor.append(
      crearElemento(
        "a",
        { class: "resumen", href: "#/presupuestos", "aria-label": `Ver los presupuestos: ${total} en total, ${vigentes} vigentes y ${caducados} caducados` },
        cifra(total, "Presupuestos"),
        cifra(vigentes, "Vigentes", "estado-vigente"),
        cifra(caducados, "Caducados", "estado-caducado"),
      ),
    );
  } else {
    contenedor.append(bienvenida(datos.perfil.nombre.trim() === ""));
  }

  contenedor.append(
    crearElemento(
      "nav",
      { class: "secciones", "aria-label": "Secciones" },
      SECCIONES.map((s) =>
        crearElemento(
          "a",
          { class: "tarjeta-seccion", href: s.href },
          crearElemento("h2", {}, s.titulo),
          crearElemento("p", {}, s.descripcion),
        ),
      ),
    ),
  );
}
