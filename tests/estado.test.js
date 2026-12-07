import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIAS_VALIDEZ,
  fechaValidez,
  estadoPresupuesto,
  resumirPresupuestos,
} from "../web/js/logica/estado.js";

test("la validez es de 30 días naturales desde la emisión", () => {
  assert.equal(DIAS_VALIDEZ, 30);
  assert.equal(fechaValidez("2026-09-01"), "2026-10-01");
});

test("un presupuesto que vence hoy sigue vigente", () => {
  assert.equal(estadoPresupuesto({ fechaEmision: "2026-09-01" }, "2026-10-01"), "vigente");
});

test("al día siguiente del vencimiento está caducado", () => {
  assert.equal(estadoPresupuesto({ fechaEmision: "2026-09-01" }, "2026-10-02"), "caducado");
});

test("el vencimiento funciona con cambio de año", () => {
  assert.equal(fechaValidez("2026-12-15"), "2027-01-14");
  assert.equal(estadoPresupuesto({ fechaEmision: "2026-12-15" }, "2027-01-14"), "vigente");
  assert.equal(estadoPresupuesto({ fechaEmision: "2026-12-15" }, "2027-01-15"), "caducado");
});

test("sin presupuestos el resumen vale cero", () => {
  assert.deepEqual(resumirPresupuestos([], "2026-10-05"), { total: 0, vigentes: 0, caducados: 0 });
});

test("el resumen cuenta vigentes y caducados", () => {
  const presupuestos = [
    { fechaEmision: "2026-10-01" },
    { fechaEmision: "2026-09-05" },
    { fechaEmision: "2026-08-01" },
  ];
  assert.deepEqual(resumirPresupuestos(presupuestos, "2026-10-05"), { total: 3, vigentes: 2, caducados: 1 });
});
