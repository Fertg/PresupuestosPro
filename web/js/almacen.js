// Lectura y escritura del documento único de datos en IndexedDB.

import { get, set } from "../vendor/idb-keyval.js";
import { mostrarAviso } from "./ui.js";

const CLAVE = "presupuestospro";

let datosEnMemoria = null;

export function crearDatosIniciales() {
  return {
    app: "PresupuestosPro",
    version: 1,
    perfil: {
      nombre: "",
      nif: "",
      email: "",
      telefono: "",
      direccion: "",
      logoId: null,
      retencionPorDefecto: { aplicada: false, porcentaje: 15 },
    },
    logos: {},
    clientes: [],
    servicios: [],
    presupuestos: [],
    contadores: {},
  };
}

export async function cargarDatos() {
  const guardados = await get(CLAVE);
  datosEnMemoria = guardados ?? crearDatosIniciales();
  return datosEnMemoria;
}

export function obtenerDatos() {
  return datosEnMemoria;
}

export async function guardarDatos(nuevos) {
  try {
    await set(CLAVE, nuevos);
  } catch (error) {
    mostrarAviso("No se han podido guardar los datos en este navegador.", "error");
    throw error;
  }
  datosEnMemoria = nuevos;
}

export function nuevoId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function hoyISO() {
  const hoy = new Date();
  const a = String(hoy.getFullYear()).padStart(4, "0");
  const m = String(hoy.getMonth() + 1).padStart(2, "0");
  const d = String(hoy.getDate()).padStart(2, "0");
  return `${a}-${m}-${d}`;
}

export async function solicitarPersistencia() {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // El navegador no lo admite: no es un error para el usuario
  }
}
