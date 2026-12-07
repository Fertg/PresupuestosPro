// Perfil: datos del emisor, logo y retención por defecto.

import { guardarDatos, nuevoId, obtenerDatos } from "../almacen.js";
import { quitarLogosHuerfanos } from "../logica/logos.js";
import { validarEmail, validarLogo } from "../logica/validacion.js";
import { crearCampo, crearElemento, idUnico, marcarCambiosSinGuardar, mostrarAviso, pintarErrores } from "../ui.js";

const CAMPOS = [
  ["nombre", "Nombre o razón social", "text", false],
  ["nif", "NIF", "text", false],
  ["email", "Email", "email", false],
  ["telefono", "Teléfono", "tel", false],
  ["direccion", "Dirección", null, true],
];

export function pintar(contenedor) {
  const perfil = structuredClone(obtenerDatos().perfil);
  const controles = {};

  function cambio() {
    marcarCambiosSinGuardar(true);
  }

  // ---------- Datos ----------

  const camposDatos = CAMPOS.map(([campo, etiqueta, tipo, multilinea]) => {
    const control = multilinea
      ? crearElemento("textarea", { rows: 3, value: perfil[campo] })
      : crearElemento("input", { type: tipo, value: perfil[campo] });
    control.dataset.control = campo;
    control.addEventListener("input", cambio);
    controles[campo] = control;
    const idError = campo === "email" ? idUnico("error") : null;
    const nodo = crearCampo({ etiqueta, control, idError });
    if (idError) nodo.querySelector(".error-campo").dataset.campo = "email";
    return nodo;
  });

  // ---------- Logo ----------

  const vistaLogo = crearElemento("div", { class: "vista-logo" });
  const botonQuitar = crearElemento("button", { type: "button", class: "boton-peligro", onclick: quitarLogo }, "Quitar logo");

  function pintarLogo() {
    const datos = obtenerDatos();
    const logo = datos.perfil.logoId ? datos.logos[datos.perfil.logoId] : null;
    vistaLogo.replaceChildren(
      logo ? crearElemento("img", { src: logo, alt: "Logo actual" }) : crearElemento("span", { class: "texto-suave" }, "Sin logo"),
    );
    botonQuitar.hidden = !logo;
  }

  // Cambia solo el logo del perfil guardado, sin tocar lo que se esté editando en el formulario
  async function guardarLogo(logoId, nuevoLogo) {
    const actuales = obtenerDatos();
    const logos = nuevoLogo ? { ...actuales.logos, [logoId]: nuevoLogo } : actuales.logos;
    const nuevos = quitarLogosHuerfanos({ ...actuales, logos, perfil: { ...actuales.perfil, logoId } });
    await guardarDatos(nuevos);
    pintarLogo();
  }

  const entradaLogo = crearElemento("input", {
    type: "file",
    accept: "image/png,image/jpeg",
    class: "oculto-visual",
    id: idUnico("logo"),
    onchange: () => {
      const fichero = entradaLogo.files[0];
      entradaLogo.value = "";
      if (!fichero) return;
      const error = validarLogo({ tipo: fichero.type, tamanoBytes: fichero.size });
      if (error) {
        mostrarAviso(error, "error");
        return;
      }
      const lector = new FileReader();
      lector.onload = async () => {
        try {
          await guardarLogo(nuevoId(), lector.result);
          mostrarAviso("Logo guardado", "exito");
        } catch {
          // El aviso de error ya lo muestra guardarDatos
        }
      };
      lector.onerror = () => mostrarAviso("No se ha podido leer la imagen.", "error");
      lector.readAsDataURL(fichero);
    },
  });

  async function quitarLogo() {
    try {
      await guardarLogo(null, null);
      mostrarAviso("Logo quitado", "exito");
    } catch {
      // El aviso de error ya lo muestra guardarDatos
    }
  }

  const bloqueLogo = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-logo" },
    crearElemento("h2", { id: "titulo-logo" }, "Logo"),
    vistaLogo,
    crearElemento("p", { class: "nota-campo" }, "PNG o JPG de 1 MB como máximo."),
    crearElemento(
      "div",
      { class: "fila-acciones" },
      entradaLogo,
      crearElemento(
        "button",
        { type: "button", onclick: () => entradaLogo.click() },
        "Cambiar logo",
      ),
      botonQuitar,
    ),
  );

  // ---------- Retención por defecto ----------

  const interruptor = crearElemento("input", {
    type: "checkbox",
    checked: perfil.retencionPorDefecto.aplicada,
    onchange: cambio,
  });
  const nombreRadios = idUnico("porcentaje-defecto");
  const radios = [15, 7].map((porcentaje) =>
    crearElemento("input", {
      type: "radio",
      name: nombreRadios,
      value: String(porcentaje),
      checked: perfil.retencionPorDefecto.porcentaje === porcentaje,
      onchange: cambio,
    }),
  );

  const bloqueRetencion = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-retencion-defecto" },
    crearElemento("h2", { id: "titulo-retencion-defecto" }, "Retención de IRPF por defecto"),
    crearElemento("p", { class: "nota-campo" }, "Se aplicará a cada presupuesto nuevo. Puedes cambiarla en cada uno."),
    crearElemento("label", { class: "opcion" }, interruptor, "Aplicar retención por defecto"),
    crearElemento(
      "fieldset",
      {},
      crearElemento("legend", { class: "oculto-visual" }, "Porcentaje de retención por defecto"),
      crearElemento(
        "div",
        { class: "opciones" },
        radios.map((radio) => crearElemento("label", { class: "opcion" }, radio, `${radio.value} %`)),
      ),
    ),
  );

  // ---------- Guardar ----------

  async function guardarPerfil() {
    const error = validarEmail(controles.email.value);
    const errores = error ? [{ campo: "email", mensaje: error }] : [];
    pintarErrores(contenedor, errores);
    if (errores.length > 0) {
      mostrarAviso(`No se ha guardado el perfil. ${error}`, "error");
      controles.email.focus();
      return;
    }
    const actuales = obtenerDatos();
    const nuevoPerfil = {
      ...actuales.perfil,
      nombre: controles.nombre.value.trim(),
      nif: controles.nif.value.trim(),
      email: controles.email.value.trim(),
      telefono: controles.telefono.value.trim(),
      direccion: controles.direccion.value.trim(),
      retencionPorDefecto: {
        aplicada: interruptor.checked,
        porcentaje: Number(radios.find((r) => r.checked)?.value ?? 15),
      },
    };
    try {
      await guardarDatos({ ...actuales, perfil: nuevoPerfil });
    } catch {
      return;
    }
    marcarCambiosSinGuardar(false);
    mostrarAviso("Perfil guardado", "exito");
  }

  contenedor.append(
    crearElemento("div", { class: "cabecera-pantalla" }, crearElemento("h1", {}, "Mi perfil y mi marca")),
    crearElemento(
      "section",
      { class: "tarjeta", "aria-labelledby": "titulo-datos" },
      crearElemento("h2", { id: "titulo-datos" }, "Tus datos"),
      crearElemento("p", { class: "nota-campo" }, "Aparecerán en cada presupuesto nuevo."),
      camposDatos,
    ),
    bloqueLogo,
    bloqueRetencion,
    crearElemento(
      "div",
      { class: "fila-acciones" },
      crearElemento("button", { type: "button", class: "boton-principal", onclick: guardarPerfil }, "Guardar perfil"),
    ),
    crearElemento(
      "section",
      { class: "tarjeta", "aria-labelledby": "titulo-copia" },
      crearElemento("h2", { id: "titulo-copia" }, "Tus datos en este navegador"),
      crearElemento("p", {}, crearElemento("a", { href: "#/copia" }, "Copia de seguridad")),
    ),
  );
  pintarLogo();
}
