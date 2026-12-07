// Agenda de clientes: lista, alta, edición y eliminación.

import { guardarDatos, nuevoId, obtenerDatos } from "../almacen.js";
import { validarCliente } from "../logica/validacion.js";
import { confirmar, crearCampo, crearElemento, idUnico, mostrarAviso, pintarErrores } from "../ui.js";

const TEXTO_TIPO = { empresa: "Empresa/autónomo", particular: "Particular" };

export function pintar(contenedor) {
  let enEdicion = null; // cliente que se está editando, o null si es uno nuevo

  function repintar() {
    contenedor.replaceChildren();
    pintarPantalla();
  }

  function pintarPantalla() {
    const clientes = [...obtenerDatos().clientes].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    const base = enEdicion ?? { nombre: "", tipo: "", nif: "", direccion: "", email: "", telefono: "" };

    // ---------- Formulario ----------

    const controles = {};

    function campoTexto(clave, etiqueta, { tipo = "text", multilinea = false, obligatorio = false, conError = false } = {}) {
      const control = multilinea
        ? crearElemento("textarea", { rows: 2, value: base[clave] ?? "" })
        : crearElemento("input", { type: tipo, value: base[clave] ?? "" });
      control.dataset.control = clave;
      controles[clave] = control;
      const idError = conError ? idUnico("error") : null;
      const nodo = crearCampo({ etiqueta, control, idError, obligatorio });
      if (idError) nodo.querySelector(".error-campo").dataset.campo = clave;
      return nodo;
    }

    const nombreRadios = idUnico("tipo");
    const idErrorTipo = idUnico("error");
    const radios = Object.entries(TEXTO_TIPO).map(([valor]) =>
      crearElemento("input", { type: "radio", name: nombreRadios, value: valor, checked: base.tipo === valor }),
    );
    const fieldsetTipo = crearElemento(
      "fieldset",
      { "data-control": "tipo", "aria-describedby": idErrorTipo },
      crearElemento("legend", {}, "Tipo de cliente *"),
      crearElemento(
        "div",
        { class: "opciones" },
        radios.map((radio) => crearElemento("label", { class: "opcion" }, radio, TEXTO_TIPO[radio.value])),
      ),
      crearElemento("p", { class: "error-campo", id: idErrorTipo, "data-campo": "tipo", hidden: true }),
    );

    async function guardar() {
      const cliente = {
        id: enEdicion?.id ?? nuevoId(),
        nombre: controles.nombre.value.trim(),
        tipo: radios.find((r) => r.checked)?.value ?? "",
        nif: controles.nif.value.trim(),
        direccion: controles.direccion.value.trim(),
        email: controles.email.value.trim(),
        telefono: controles.telefono.value.trim(),
      };
      const errores = validarCliente(cliente);
      pintarErrores(formulario, errores);
      if (errores.length > 0) {
        mostrarAviso(`No se ha guardado el cliente. ${errores.map((e) => e.mensaje).join(" ")}`, "error");
        formulario.querySelector("input[aria-invalid='true']")?.focus();
        return;
      }
      const actuales = obtenerDatos();
      const lista = enEdicion
        ? actuales.clientes.map((c) => (c.id === cliente.id ? cliente : c))
        : [...actuales.clientes, cliente];
      try {
        await guardarDatos({ ...actuales, clientes: lista });
      } catch {
        return;
      }
      mostrarAviso("Cliente guardado", "exito");
      enEdicion = null;
      repintar();
    }

    const formulario = crearElemento(
      "section",
      { class: "tarjeta", "aria-labelledby": "titulo-form-cliente" },
      crearElemento("h2", { id: "titulo-form-cliente" }, enEdicion ? "Editar cliente" : "Nuevo cliente"),
      campoTexto("nombre", "Nombre o razón social", { obligatorio: true, conError: true }),
      fieldsetTipo,
      campoTexto("nif", "NIF"),
      campoTexto("direccion", "Dirección", { multilinea: true }),
      campoTexto("email", "Email", { tipo: "email", conError: true }),
      campoTexto("telefono", "Teléfono", { tipo: "tel" }),
      crearElemento(
        "div",
        { class: "fila-acciones" },
        crearElemento("button", { type: "button", class: "boton-principal", onclick: guardar }, "Guardar cliente"),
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

    async function eliminar(cliente) {
      if (!confirmar(`¿Eliminar a ${cliente.nombre} de tu agenda? Los presupuestos ya guardados no cambian.`)) return;
      const actuales = obtenerDatos();
      try {
        await guardarDatos({ ...actuales, clientes: actuales.clientes.filter((c) => c.id !== cliente.id) });
      } catch {
        return;
      }
      mostrarAviso("Cliente eliminado", "exito");
      if (enEdicion?.id === cliente.id) enEdicion = null;
      repintar();
    }

    const lista =
      clientes.length === 0
        ? crearElemento(
            "p",
            { class: "estado-vacio" },
            "Aún no tienes clientes guardados. Guárdalos aquí para no volver a escribir sus datos en cada presupuesto.",
          )
        : crearElemento(
            "ul",
            { class: "lista" },
            clientes.map((c) =>
              crearElemento(
                "li",
                { class: "elemento-lista" },
                crearElemento(
                  "div",
                  { class: "datos" },
                  crearElemento("strong", {}, c.nombre),
                  crearElemento("div", { class: "texto-suave" }, TEXTO_TIPO[c.tipo] ?? ""),
                ),
                crearElemento(
                  "div",
                  { class: "acciones" },
                  crearElemento(
                    "button",
                    {
                      type: "button",
                      "aria-label": `Editar ${c.nombre}`,
                      onclick: () => {
                        enEdicion = c;
                        repintar();
                        contenedor.querySelector("input")?.focus();
                      },
                    },
                    "Editar",
                  ),
                  crearElemento(
                    "button",
                    {
                      type: "button",
                      class: "boton-peligro",
                      "aria-label": `Eliminar ${c.nombre}`,
                      onclick: () => eliminar(c),
                    },
                    "Eliminar",
                  ),
                ),
              ),
            ),
          );

    contenedor.append(
      crearElemento("div", { class: "cabecera-pantalla" }, crearElemento("h1", {}, "Clientes")),
      formulario,
      lista,
    );
  }

  pintarPantalla();
}
