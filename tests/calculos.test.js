import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularTotales, importeLinea, TIPO_IVA } from "../web/js/logica/calculos.js";

const lineasReferencia = [
  { descripcion: "Diseño de página web", cantidadMilesimas: 1000, precioCentimos: 150000 },
  { descripcion: "Sesión de fotos", cantidadMilesimas: 1000, precioCentimos: 50000 },
];

function presupuesto(tipo, aplicada, porcentaje = 15) {
  return {
    cliente: { nombre: "Tienda Ejemplo S.L.", tipo },
    lineas: lineasReferencia,
    retencion: { aplicada, porcentaje },
  };
}

test("el IVA es el 21 %", () => {
  assert.equal(TIPO_IVA, 21);
});

test("ejemplo de referencia con retención del 15 %", () => {
  const t = calcularTotales(presupuesto("empresa", true, 15));
  assert.deepEqual(
    { base: t.base, iva: t.iva, retencion: t.retencion, total: t.total },
    { base: 200000, iva: 42000, retencion: 30000, total: 212000 },
  );
  assert.deepEqual(t.importes, [150000, 50000]);
  assert.equal(t.retencionNoAplicable, false);
});

test("retención del 7 %", () => {
  assert.equal(calcularTotales(presupuesto("empresa", true, 7)).total, 228000);
});

test("retención no aplicada", () => {
  const t = calcularTotales(presupuesto("empresa", false, 15));
  assert.equal(t.total, 242000);
  assert.equal(t.retencion, 0);
});

test("cliente particular nunca lleva retención", () => {
  const t = calcularTotales(presupuesto("particular", true, 15));
  assert.equal(t.retencion, 0);
  assert.equal(t.total, 242000);
  assert.equal(t.retencionNoAplicable, true);
});

test("importe de línea con cantidad decimal", () => {
  assert.equal(importeLinea({ cantidadMilesimas: 1500, precioCentimos: 4000 }), 6000);
});

test("redondeo mitad hacia arriba", () => {
  assert.equal(importeLinea({ cantidadMilesimas: 1, precioCentimos: 500 }), 1);
  const t = calcularTotales({
    cliente: { tipo: "empresa" },
    lineas: [{ cantidadMilesimas: 1000, precioCentimos: 50 }],
    retencion: { aplicada: false, porcentaje: 15 },
  });
  assert.equal(t.iva, 11);
});

test("precio 0 da importe 0", () => {
  assert.equal(importeLinea({ cantidadMilesimas: 3000, precioCentimos: 0 }), 0);
});
