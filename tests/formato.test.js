import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatearEuros,
  formatearFecha,
  sumarDias,
  leerImporte,
  leerCantidad,
  formatearCantidad,
} from "../web/js/logica/formato.js";

test("formatearEuros usa punto de miles, coma decimal y €", () => {
  assert.equal(formatearEuros(212000), "2.120,00 €");
  assert.equal(formatearEuros(150000), "1.500,00 €");
  assert.equal(formatearEuros(5), "0,05 €");
  assert.equal(formatearEuros(123456789), "1.234.567,89 €");
  assert.equal(formatearEuros(-30000), "-300,00 €");
  assert.equal(formatearEuros(0), "0,00 €");
});

test("formatearFecha pasa de ISO a dd/mm/aaaa", () => {
  assert.equal(formatearFecha("2026-09-22"), "22/09/2026");
});

test("sumarDias cruza meses y años", () => {
  assert.equal(sumarDias("2026-12-15", 30), "2027-01-14");
  assert.equal(sumarDias("2026-09-22", 30), "2026-10-22");
  assert.equal(sumarDias("2028-02-15", 30), "2028-03-16");
});

test("leerImporte acepta formatos habituales", () => {
  assert.equal(leerImporte("1500"), 150000);
  assert.equal(leerImporte("1500,5"), 150050);
  assert.equal(leerImporte("1.500,50"), 150050);
  assert.equal(leerImporte("1500.50"), 150050);
  assert.equal(leerImporte(" 1.500,50 € "), 150050);
  assert.equal(leerImporte("0"), 0);
  assert.equal(leerImporte("-300"), -30000);
});

test("leerImporte devuelve null si el texto no es válido", () => {
  assert.equal(leerImporte(""), null);
  assert.equal(leerImporte("abc"), null);
  assert.equal(leerImporte("1,2,3"), null);
  assert.equal(leerImporte("1,234"), null);
  assert.equal(leerImporte("1500.505"), null);
});

test("leerCantidad devuelve milésimas", () => {
  assert.equal(leerCantidad("1"), 1000);
  assert.equal(leerCantidad("1,5"), 1500);
  assert.equal(leerCantidad("0,125"), 125);
  assert.equal(leerCantidad("1.5"), 1500);
});

test("leerCantidad devuelve null si el texto no es válido", () => {
  assert.equal(leerCantidad(""), null);
  assert.equal(leerCantidad("dos"), null);
  assert.equal(leerCantidad("1,2345"), null);
});

test("formatearCantidad quita ceros sobrantes", () => {
  assert.equal(formatearCantidad(1500), "1,5");
  assert.equal(formatearCantidad(1000), "1");
  assert.equal(formatearCantidad(125), "0,125");
  assert.equal(formatearCantidad(1234000), "1.234");
});
