// Presupuestos: lista del más reciente al más antiguo (con su estado) y estado inicial.

import { hoyISO, obtenerDatos } from "../almacen.js";
import { calcularTotales } from "../logica/calculos.js";
import { estadoPresupuesto } from "../logica/estado.js";
import { formatearEuros, formatearFecha } from "../logica/formato.js";
import { ordenNumero } from "../logica/numeracion.js";
import { crearElemento, etiquetaEstado } from "../ui.js";

function compararMasRecientePrimero(a, b) {
  const [anioA, secA] = ordenNumero(a.numero);
  const [anioB, secB] = ordenNumero(b.numero);
  return anioB - anioA || secB - secA;
}

export function pintar(contenedor) {
  const datos = obtenerDatos();
  const perfilVacio = datos.perfil.nombre.trim() === "";

  contenedor.append(
    crearElemento(
      "div",
      { class: "cabecera-pantalla" },
      crearElemento("h1", {}, "Presupuestos"),
      crearElemento("a", { class: "boton boton-principal", href: "#/presupuesto/nuevo" }, "Nuevo presupuesto"),
    ),
  );

  if (datos.presupuestos.length === 0) {
    contenedor.append(
      crearElemento(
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
          crearElemento(
            "a",
            { class: "boton boton-principal", href: "#/presupuesto/nuevo" },
            "Crea tu primer presupuesto",
          ),
        ),
      ),
    );
    return;
  }

  const ordenados = [...datos.presupuestos].sort(compararMasRecientePrimero);
  const hoy = hoyISO();
  contenedor.append(
    crearElemento(
      "div",
      { class: "tabla-presupuestos" },
      // Cabecera de columnas: solo visible desde 768 px, cuando la lista se ve como tabla
      crearElemento(
        "div",
        { class: "cabecera-lista", "aria-hidden": "true" },
        crearElemento("span", {}, "Número"),
        crearElemento("span", {}, "Fecha"),
        crearElemento("span", {}, "Cliente"),
        crearElemento("span", {}, "Estado"),
        crearElemento("span", { class: "derecha" }, "Total"),
      ),
      crearElemento(
        "ul",
        { class: "lista" },
        ordenados.map((p) =>
          crearElemento(
            "li",
            {},
            crearElemento(
              "a",
              { class: "fila-presupuesto", href: `#/presupuesto/${encodeURIComponent(p.id)}` },
              crearElemento("span", { class: "numero" }, p.numero),
              crearElemento("span", { class: "estado" }, etiquetaEstado(estadoPresupuesto(p, hoy))),
              crearElemento("span", { class: "fecha" }, formatearFecha(p.fechaEmision)),
              crearElemento("span", { class: "cliente" }, p.cliente.nombre),
              crearElemento("span", { class: "total" }, formatearEuros(calcularTotales(p).total)),
            ),
          ),
        ),
      ),
    ),
  );
}
