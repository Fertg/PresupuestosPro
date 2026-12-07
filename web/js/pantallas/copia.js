// Copia de seguridad: exportar e importar todos los datos.

import { guardarDatos, hoyISO, obtenerDatos } from "../almacen.js";
import { nombreFicheroCopia, prepararExportacion, prepararImportacion, tieneDatos, validarCopia } from "../logica/copia.js";
import { confirmar, crearElemento, descargarFichero, mostrarAviso } from "../ui.js";

const MENSAJE_NO_VALIDA =
  "Este fichero no es una copia de seguridad válida de PresupuestosPro. Tus datos actuales no se han modificado.";
const MENSAJE_VERSION =
  "Esta copia se hizo con una versión más nueva de PresupuestosPro. Actualiza la aplicación para poder importarla.";

export function pintar(contenedor) {
  function exportar() {
    const contenido = JSON.stringify(prepararExportacion(obtenerDatos(), new Date().toISOString()));
    descargarFichero(nombreFicheroCopia(hoyISO()), new Blob([contenido], { type: "application/json" }));
  }

  async function importar(fichero) {
    let objeto;
    try {
      objeto = JSON.parse(await fichero.text());
    } catch {
      mostrarAviso(MENSAJE_NO_VALIDA, "error");
      return;
    }
    const resultado = validarCopia(objeto);
    if (!resultado.ok) {
      mostrarAviso(resultado.motivo === "version" ? MENSAJE_VERSION : MENSAJE_NO_VALIDA, "error");
      return;
    }
    if (
      tieneDatos(obtenerDatos()) &&
      !confirmar("Vas a sustituir todos tus datos actuales por los de la copia. Esta acción no se puede deshacer. ¿Continuar?")
    ) {
      return;
    }
    try {
      await guardarDatos(prepararImportacion(objeto));
    } catch {
      return;
    }
    mostrarAviso("Copia importada correctamente.", "exito");
    location.hash = "#/presupuestos";
  }

  const entrada = crearElemento("input", {
    type: "file",
    accept: ".json,application/json",
    class: "oculto-visual",
    id: "fichero-copia",
    onchange: () => {
      const fichero = entrada.files[0];
      entrada.value = "";
      if (fichero) importar(fichero);
    },
  });

  contenedor.append(
    crearElemento("div", { class: "cabecera-pantalla" }, crearElemento("h1", {}, "Copia de seguridad")),
    crearElemento(
      "section",
      { class: "tarjeta" },
      crearElemento(
        "p",
        {},
        "Tus datos solo están en este navegador. Si lo limpias o cambias de equipo, los perderás. Descarga una copia de vez en cuando y guárdala en un lugar seguro.",
      ),
      crearElemento(
        "div",
        { class: "fila-acciones" },
        crearElemento("button", { type: "button", class: "boton-principal", onclick: exportar }, "Exportar copia"),
        entrada,
        crearElemento("button", { type: "button", onclick: () => entrada.click() }, "Importar copia"),
      ),
    ),
  );
}
