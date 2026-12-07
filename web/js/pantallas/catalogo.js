// Catálogo de servicios: lista, alta, edición y eliminación.

import { guardarDatos, nuevoId, obtenerDatos } from "../almacen.js";
import { formatearEuros, importeParaEditar, leerImporte } from "../logica/formato.js";
import { validarServicio } from "../logica/validacion.js";
import { confirmar, crearCampo, crearElemento, idUnico, mostrarAviso, pintarErrores } from "../ui.js";

export function pintar(contenedor) {
  let enEdicion = null; // servicio que se está editando, o null si es uno nuevo

  function repintar() {
    contenedor.replaceChildren();
    pintarPantalla();
  }

  function pintarPantalla() {
    const servicios = [...obtenerDatos().servicios].sort((a, b) =>
      a.descripcion.localeCompare(b.descripcion, "es"),
    );

    // ---------- Formulario ----------

    const descripcion = crearElemento("textarea", { rows: 2, value: enEdicion?.descripcion ?? "" });
    descripcion.dataset.control = "descripcion";
    const precio = crearElemento("input", {
      type: "text",
      inputmode: "decimal",
      autocomplete: "off",
      value: enEdicion ? importeParaEditar(enEdicion.precioCentimos) : "",
    });
    precio.dataset.control = "precio";

    function campo(etiqueta, control, clave) {
      const idError = idUnico("error");
      const nodo = crearCampo({ etiqueta, control, idError, obligatorio: true });
      nodo.querySelector(".error-campo").dataset.campo = clave;
      return nodo;
    }

    async function guardar() {
      const servicio = {
        id: enEdicion?.id ?? nuevoId(),
        descripcion: descripcion.value.trim(),
        precioCentimos: leerImporte(precio.value),
      };
      const errores = validarServicio(servicio);
      pintarErrores(formulario, errores);
      if (errores.length > 0) {
        mostrarAviso(`No se ha guardado el servicio. ${errores.map((e) => e.mensaje).join(" ")}`, "error");
        formulario.querySelector("[aria-invalid='true']")?.focus();
        return;
      }
      const actuales = obtenerDatos();
      const lista = enEdicion
        ? actuales.servicios.map((s) => (s.id === servicio.id ? servicio : s))
        : [...actuales.servicios, servicio];
      try {
        await guardarDatos({ ...actuales, servicios: lista });
      } catch {
        return;
      }
      mostrarAviso("Servicio guardado", "exito");
      enEdicion = null;
      repintar();
    }

    const formulario = crearElemento(
      "section",
      { class: "tarjeta", "aria-labelledby": "titulo-form-servicio" },
      crearElemento("h2", { id: "titulo-form-servicio" }, enEdicion ? "Editar servicio" : "Nuevo servicio"),
      campo("Descripción", descripcion, "descripcion"),
      campo("Precio", precio, "precio"),
      crearElemento(
        "div",
        { class: "fila-acciones" },
        crearElemento("button", { type: "button", class: "boton-principal", onclick: guardar }, "Guardar servicio"),
        enEdicion
          ? crearElemento(
              "button",
              {
                type: "button",
                onclick: () => {
                  enEdicion = null;
                  repintar();
                },
              },
              "Cancelar",
            )
          : null,
      ),
    );

    // ---------- Lista ----------

    async function eliminar(servicio) {
      if (!confirmar(`¿Eliminar el servicio «${servicio.descripcion}»? Los presupuestos ya guardados no cambian.`)) {
        return;
      }
      const actuales = obtenerDatos();
      try {
        await guardarDatos({ ...actuales, servicios: actuales.servicios.filter((s) => s.id !== servicio.id) });
      } catch {
        return;
      }
      mostrarAviso("Servicio eliminado", "exito");
      if (enEdicion?.id === servicio.id) enEdicion = null;
      repintar();
    }

    const lista =
      servicios.length === 0
        ? crearElemento(
            "p",
            { class: "estado-vacio" },
            "Aún no tienes servicios. Guarda aquí lo que ofreces habitualmente para añadirlo a tus presupuestos con un toque.",
          )
        : crearElemento(
            "ul",
            { class: "lista" },
            servicios.map((s) =>
              crearElemento(
                "li",
                { class: "elemento-lista" },
                crearElemento(
                  "div",
                  { class: "datos" },
                  crearElemento("strong", {}, s.descripcion),
                  crearElemento("div", { class: "texto-suave" }, formatearEuros(s.precioCentimos)),
                ),
                crearElemento(
                  "div",
                  { class: "acciones" },
                  crearElemento(
                    "button",
                    {
                      type: "button",
                      "aria-label": `Editar ${s.descripcion}`,
                      onclick: () => {
                        enEdicion = s;
                        repintar();
                        contenedor.querySelector("textarea")?.focus();
                      },
                    },
                    "Editar",
                  ),
                  crearElemento(
                    "button",
                    {
                      type: "button",
                      class: "boton-peligro",
                      "aria-label": `Eliminar ${s.descripcion}`,
                      onclick: () => eliminar(s),
                    },
                    "Eliminar",
                  ),
                ),
              ),
            ),
          );

    contenedor.append(
      crearElemento("div", { class: "cabecera-pantalla" }, crearElemento("h1", {}, "Catálogo de servicios")),
      formulario,
      lista,
    );
  }

  pintarPantalla();
}
