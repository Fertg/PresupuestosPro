// Utilidades de pantalla comunes: avisos, confirmaciones, construcción de DOM,
// descargas y control de cambios sin guardar.

import { ETIQUETAS_ESTADO } from "./logica/estado.js";

const TIEMPO_AVISO_MS = 4000;

export function mostrarAviso(texto, tipo = "info") {
  const contenedor = document.getElementById("avisos");
  if (!contenedor) return;
  const aviso = crearElemento(
    "div",
    { class: `aviso aviso-${tipo}`, role: tipo === "error" ? "alert" : "status" },
    crearElemento("p", {}, texto),
    crearElemento(
      "button",
      { type: "button", "aria-label": "Cerrar aviso", onclick: () => aviso.remove() },
      "×",
    ),
  );
  contenedor.append(aviso);
  if (tipo !== "error") {
    setTimeout(() => aviso.remove(), TIEMPO_AVISO_MS);
  }
  return aviso;
}

// Quita los avisos de error (que no se ocultan solos), p. ej. al cambiar de pantalla
export function limpiarAvisosDeError() {
  for (const aviso of document.querySelectorAll("#avisos .aviso-error")) aviso.remove();
}

export function confirmar(texto) {
  return window.confirm(texto);
}

// Construye DOM sin innerHTML. Los atributos que empiezan por "on" se registran como oyentes;
// los valores false/null/undefined no se añaden.
export function crearElemento(etiqueta, atributos = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === false || valor === null || valor === undefined) continue;
    if (nombre.startsWith("on") && typeof valor === "function") {
      elemento.addEventListener(nombre.slice(2), valor);
    } else if (nombre === "value") {
      elemento.value = valor;
    } else if (nombre === "checked") {
      elemento.checked = Boolean(valor);
    } else if (valor === true) {
      elemento.setAttribute(nombre, "");
    } else {
      elemento.setAttribute(nombre, String(valor));
    }
  }
  for (const hijo of hijos.flat()) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    elemento.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return elemento;
}

// Etiqueta de estado del presupuesto: texto + color (se distingue también sin color)
export function etiquetaEstado(estado) {
  return crearElemento("span", { class: `etiqueta-estado estado-${estado}` }, ETIQUETAS_ESTADO[estado]);
}

export function descargarFichero(nombre, blob) {
  const url = URL.createObjectURL(blob);
  const enlace = crearElemento("a", { href: url, download: nombre });
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Cambios sin guardar (FR-011) ---

let cambiosSinGuardar = false;

export function marcarCambiosSinGuardar(valor) {
  cambiosSinGuardar = Boolean(valor);
}

export function hayCambiosSinGuardar() {
  return cambiosSinGuardar;
}

window.addEventListener("beforeunload", (evento) => {
  if (cambiosSinGuardar) {
    evento.preventDefault();
    evento.returnValue = "";
  }
});

// --- Ayudas para formularios ---

let contadorIds = 0;

export function idUnico(prefijo) {
  contadorIds += 1;
  return `${prefijo}-${contadorIds}`;
}

// Campo con etiqueta visible y hueco para el aviso de error enlazado con aria-describedby
export function crearCampo({ etiqueta, control, idError, obligatorio = false, nota }) {
  const idControl = control.id || idUnico("campo");
  control.id = idControl;
  const idNota = nota ? `${idControl}-nota` : null;
  const descripciones = [idNota, idError].filter(Boolean).join(" ");
  if (descripciones) control.setAttribute("aria-describedby", descripciones);
  return crearElemento(
    "div",
    { class: "campo" },
    crearElemento("label", { for: idControl }, etiqueta, obligatorio ? " *" : ""),
    control,
    nota ? crearElemento("p", { class: "nota-campo", id: idNota }, nota) : null,
    idError ? crearElemento("p", { class: "error-campo", id: idError, hidden: true }) : null,
  );
}

// Pinta errores {campo, mensaje} bajo sus campos (data-campo) y devuelve cuántos se mostraron
export function pintarErrores(contenedor, errores) {
  for (const p of contenedor.querySelectorAll(".error-campo")) {
    p.textContent = "";
    p.hidden = true;
  }
  for (const control of contenedor.querySelectorAll(".campo-invalido")) {
    control.classList.remove("campo-invalido");
    control.removeAttribute("aria-invalid");
  }
  for (const error of errores) {
    const hueco = contenedor.querySelector(`.error-campo[data-campo="${error.campo}"]`);
    if (hueco) {
      hueco.textContent = hueco.textContent ? `${hueco.textContent} ${error.mensaje}` : error.mensaje;
      hueco.hidden = false;
    }
    const control = contenedor.querySelector(`[data-control="${error.campo}"]`);
    if (control) {
      control.classList.add("campo-invalido");
      control.setAttribute("aria-invalid", "true");
    }
  }
}
