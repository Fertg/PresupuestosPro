// Estado de un presupuesto (Vigente/Caducado) y resumen de actividad.
// Se deducen de la fecha de emisión al pintar; nunca se guardan. Funciones puras: no usan el navegador.

import { sumarDias } from "./formato.js";

// Días naturales de validez desde la fecha de emisión (única definición en la app)
export const DIAS_VALIDEZ = 30;

export const ETIQUETAS_ESTADO = { vigente: "Vigente", caducado: "Caducado" };

// "2026-09-01" → "2026-10-01"
export function fechaValidez(fechaEmisionISO) {
  return sumarDias(fechaEmisionISO, DIAS_VALIDEZ);
}

// Vigente hasta que termina el día de validez (comparación de cadenas AAAA-MM-DD)
export function estadoPresupuesto(presupuesto, hoyISO) {
  return hoyISO <= fechaValidez(presupuesto.fechaEmision) ? "vigente" : "caducado";
}

// Invariante: vigentes + caducados = total. Con 0 presupuestos los tres valen 0.
export function resumirPresupuestos(presupuestos, hoyISO) {
  let vigentes = 0;
  for (const p of presupuestos) {
    if (estadoPresupuesto(p, hoyISO) === "vigente") vigentes += 1;
  }
  return { total: presupuestos.length, vigentes, caducados: presupuestos.length - vigentes };
}
