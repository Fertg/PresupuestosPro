// Validación, exportación e importación del fichero de copia de seguridad.
// Ver specs/001-presupuestos-pdf-freelance/contracts/copia-seguridad.md
// Funciones puras: no usan el navegador.

import { ordenNumero } from "./numeracion.js";

export const VERSION_ACTUAL = 1;

function esObjeto(valor) {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function fechaValida(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split("-").map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d;
}

function lineaValida(linea) {
  return (
    esObjeto(linea) &&
    Number.isInteger(linea.cantidadMilesimas) &&
    linea.cantidadMilesimas > 0 &&
    Number.isInteger(linea.precioCentimos) &&
    linea.precioCentimos >= 0
  );
}

function presupuestoValido(presupuesto) {
  return (
    esObjeto(presupuesto) &&
    typeof presupuesto.numero === "string" &&
    /^\d{4}-\d{3,}$/.test(presupuesto.numero) &&
    fechaValida(presupuesto.fechaEmision) &&
    Array.isArray(presupuesto.lineas) &&
    presupuesto.lineas.length > 0 &&
    presupuesto.lineas.every(lineaValida)
  );
}

export function validarCopia(objeto) {
  const invalida = { ok: false, motivo: "invalida" };
  if (!esObjeto(objeto) || objeto.app !== "PresupuestosPro") return invalida;
  if (typeof objeto.version === "number" && objeto.version > VERSION_ACTUAL) {
    return { ok: false, motivo: "version" };
  }
  if (objeto.version !== VERSION_ACTUAL) return invalida;
  if (
    !esObjeto(objeto.perfil) ||
    !esObjeto(objeto.logos) ||
    !Array.isArray(objeto.clientes) ||
    !Array.isArray(objeto.servicios) ||
    !Array.isArray(objeto.presupuestos) ||
    !esObjeto(objeto.contadores)
  ) {
    return invalida;
  }
  if (!objeto.presupuestos.every(presupuestoValido)) return invalida;
  return { ok: true };
}

// Cada contador queda en el mayor entre su valor y el número más alto de ese año
export function normalizarContadores(datos) {
  const contadores = { ...datos.contadores };
  for (const presupuesto of datos.presupuestos) {
    const [anio, secuencia] = ordenNumero(presupuesto.numero);
    const actual = Number(contadores[anio]) || 0;
    if (secuencia > actual) contadores[anio] = secuencia;
  }
  return { ...datos, contadores };
}

export function tieneDatos(datos) {
  return (
    datos.presupuestos.length > 0 ||
    datos.clientes.length > 0 ||
    datos.servicios.length > 0 ||
    (datos.perfil.nombre ?? "").trim() !== ""
  );
}

export function prepararExportacion(datos, instanteISO) {
  return { ...datos, exportadoEl: instanteISO };
}

export function prepararImportacion(objeto) {
  const { exportadoEl, ...datos } = objeto;
  return normalizarContadores(datos);
}

export function nombreFicheroCopia(hoyISO) {
  return `presupuestospro-copia-${hoyISO}.json`;
}
