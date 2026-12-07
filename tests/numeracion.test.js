import { test } from "node:test";
import assert from "node:assert/strict";
import {
  siguienteNumero,
  prepararPrimerGuardado,
  ordenNumero,
  crearDuplicado,
} from "../web/js/logica/numeracion.js";

const perfil = {
  nombre: "Laura Gómez Diseño",
  nif: "12345678Z",
  email: "hola@lauragomez.es",
  telefono: "600 000 000",
  direccion: "C/ Mayor 1",
  logoId: "logo-1",
  retencionPorDefecto: { aplicada: true, porcentaje: 15 },
};

function presupuestoSinNumero() {
  return {
    id: "p1",
    cliente: { nombre: "Tienda Ejemplo S.L.", tipo: "empresa", nif: "", direccion: "", email: "", telefono: "" },
    lineas: [{ descripcion: "Diseño", cantidadMilesimas: 1000, precioCentimos: 150000 }],
    retencion: { aplicada: true, porcentaje: 15 },
    nota: "Pago a 30 días",
  };
}

test("primer número del año", () => {
  assert.deepEqual(siguienteNumero({}, "2026-09-22"), { numero: "2026-001", contadores: { 2026: 1 } });
});

test("números consecutivos", () => {
  assert.equal(siguienteNumero({ 2026: 1 }, "2026-09-22").numero, "2026-002");
});

test("cambio de año reinicia la serie sin tocar la anterior", () => {
  const r = siguienteNumero({ 2026: 58 }, "2027-01-02");
  assert.equal(r.numero, "2027-001");
  assert.deepEqual(r.contadores, { 2026: 58, 2027: 1 });
});

test("más de 999 presupuestos", () => {
  assert.equal(siguienteNumero({ 2026: 999 }, "2026-12-31").numero, "2026-1000");
});

test("siguienteNumero no modifica los contadores recibidos", () => {
  const contadores = { 2026: 3 };
  siguienteNumero(contadores, "2026-09-22");
  assert.deepEqual(contadores, { 2026: 3 });
});

test("prepararPrimerGuardado asigna número, fecha y copia del emisor", () => {
  const original = presupuestoSinNumero();
  const r = prepararPrimerGuardado(original, perfil, { 2026: 4 }, "2026-09-22");
  assert.equal(r.presupuesto.numero, "2026-005");
  assert.equal(r.presupuesto.fechaEmision, "2026-09-22");
  assert.deepEqual(r.presupuesto.emisor, {
    nombre: "Laura Gómez Diseño",
    nif: "12345678Z",
    email: "hola@lauragomez.es",
    telefono: "600 000 000",
    direccion: "C/ Mayor 1",
    logoId: "logo-1",
  });
  assert.deepEqual(r.contadores, { 2026: 5 });
  assert.equal(original.numero, undefined);
});

test("prepararPrimerGuardado nunca renumera", () => {
  const ya = { ...presupuestoSinNumero(), numero: "2026-001" };
  assert.throws(() => prepararPrimerGuardado(ya, perfil, { 2026: 1 }, "2026-09-22"));
});

test("ordenNumero devuelve año y secuencia numéricos", () => {
  assert.deepEqual(ordenNumero("2026-1000"), [2026, 1000]);
  assert.deepEqual(ordenNumero("2027-001"), [2027, 1]);
});

test("crearDuplicado crea un presupuesto nuevo independiente", () => {
  const guardado = prepararPrimerGuardado(presupuestoSinNumero(), perfil, {}, "2026-09-22").presupuesto;
  const perfilActual = { ...perfil, nombre: "Laura Gómez Estudio", logoId: "logo-2" };
  const contadores = { 2026: 1 };
  const copiaGuardado = structuredClone(guardado);

  const r = crearDuplicado(guardado, perfilActual, contadores, "2026-10-01", "p2");

  assert.equal(r.presupuesto.id, "p2");
  assert.equal(r.presupuesto.numero, "2026-002");
  assert.equal(r.presupuesto.fechaEmision, "2026-10-01");
  assert.equal(r.presupuesto.emisor.nombre, "Laura Gómez Estudio");
  assert.equal(r.presupuesto.emisor.logoId, "logo-2");
  assert.deepEqual(r.presupuesto.cliente, guardado.cliente);
  assert.deepEqual(r.presupuesto.lineas, guardado.lineas);
  assert.deepEqual(r.presupuesto.retencion, guardado.retencion);
  assert.equal(r.presupuesto.nota, guardado.nota);
  assert.deepEqual(r.contadores, { 2026: 2 });

  r.presupuesto.lineas[0].descripcion = "Cambiada";
  r.presupuesto.cliente.nombre = "Otro";
  r.presupuesto.retencion.porcentaje = 7;
  assert.deepEqual(guardado, copiaGuardado);
  assert.deepEqual(contadores, { 2026: 1 });
});
