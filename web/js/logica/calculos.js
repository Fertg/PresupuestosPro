// Importes de línea, base, IVA, retención y total, siempre en céntimos enteros.
// Funciones puras: no usan el navegador.

export const TIPO_IVA = 21;

// División entera con redondeo mitad hacia arriba (valores ≥ 0)
export function redondeoDivision(numerador, divisor) {
  return Math.floor((numerador + Math.floor(divisor / 2)) / divisor);
}

export function importeLinea(linea) {
  return redondeoDivision(linea.cantidadMilesimas * linea.precioCentimos, 1000);
}

export function calcularTotales(presupuesto) {
  const importes = presupuesto.lineas.map(importeLinea);
  const base = importes.reduce((suma, importe) => suma + importe, 0);
  const iva = redondeoDivision(base * TIPO_IVA, 100);
  const retencionNoAplicable = presupuesto.cliente.tipo === "particular";
  const retencion =
    presupuesto.retencion.aplicada && !retencionNoAplicable
      ? redondeoDivision(base * presupuesto.retencion.porcentaje, 100)
      : 0;
  const total = base + iva - retencion;
  return { importes, base, iva, retencion, total, retencionNoAplicable };
}
