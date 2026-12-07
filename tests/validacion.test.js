import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validarPresupuesto,
  validarLogo,
  validarEmail,
  validarServicio,
  validarCliente,
} from "../web/js/logica/validacion.js";

function referencia() {
  return {
    cliente: { nombre: "Tienda Ejemplo S.L.", tipo: "empresa", nif: "", direccion: "", email: "", telefono: "" },
    lineas: [
      { descripcion: "Diseño de página web", cantidadMilesimas: 1000, precioCentimos: 150000 },
      { descripcion: "Sesión de fotos de producto", cantidadMilesimas: 1000, precioCentimos: 50000 },
    ],
    retencion: { aplicada: true, porcentaje: 15 },
    nota: "",
  };
}

function mensajes(errores) {
  return errores.map((e) => e.mensaje);
}

// --- Presupuesto (US1) ---

test("el presupuesto de referencia es válido", () => {
  assert.deepEqual(validarPresupuesto(referencia()), []);
});

test("sin líneas", () => {
  const p = { ...referencia(), lineas: [] };
  assert.deepEqual(validarPresupuesto(p), [
    { campo: "lineas", mensaje: "Añade al menos una línea al presupuesto." },
  ]);
});

test("cliente sin nombre", () => {
  for (const nombre of ["", "   "]) {
    const p = referencia();
    p.cliente.nombre = nombre;
    assert.deepEqual(validarPresupuesto(p), [
      { campo: "cliente.nombre", mensaje: "Escribe el nombre o la razón social del cliente." },
    ]);
  }
});

test("cliente sin tipo", () => {
  for (const tipo of ["", "otro", undefined]) {
    const p = referencia();
    p.cliente.tipo = tipo;
    assert.deepEqual(validarPresupuesto(p), [
      { campo: "cliente.tipo", mensaje: "Indica si el cliente es empresa/autónomo o particular." },
    ]);
  }
});

test("línea sin descripción", () => {
  const p = referencia();
  p.lineas[1].descripcion = "  ";
  assert.deepEqual(validarPresupuesto(p), [
    { campo: "lineas.2.descripcion", mensaje: "La línea 2 necesita una descripción." },
  ]);
});

test("cantidad cero o negativa", () => {
  for (const cantidad of [0, -1000]) {
    const p = referencia();
    p.lineas[0].cantidadMilesimas = cantidad;
    assert.deepEqual(validarPresupuesto(p), [
      { campo: "lineas.1.cantidad", mensaje: "La cantidad de la línea 1 debe ser mayor que cero." },
    ]);
  }
});

test("precio negativo", () => {
  const p = referencia();
  p.lineas[0].precioCentimos = -100;
  assert.deepEqual(validarPresupuesto(p), [
    { campo: "lineas.1.precio", mensaje: "El precio de la línea 1 no puede ser negativo." },
  ]);
});

test("cantidad o precio no numéricos", () => {
  const p = referencia();
  p.lineas[0].cantidadMilesimas = null;
  p.lineas[0].precioCentimos = null;
  assert.deepEqual(mensajes(validarPresupuesto(p)), [
    "Revisa la cantidad de la línea 1: no es un número válido.",
    "Revisa el precio de la línea 1: no es un número válido.",
  ]);
});

test("precio 0 es válido", () => {
  const p = referencia();
  p.lineas[0].precioCentimos = 0;
  assert.deepEqual(validarPresupuesto(p), []);
});

// --- Logo y email (US2) ---

test("logo PNG o JPG de hasta 1 MB", () => {
  assert.equal(validarLogo({ tipo: "image/png", tamanoBytes: 1048576 }), null);
  assert.equal(validarLogo({ tipo: "image/jpeg", tamanoBytes: 1048576 }), null);
});

test("logo no válido", () => {
  const mensaje = "El logo debe ser una imagen PNG o JPG de 1 MB como máximo.";
  assert.equal(validarLogo({ tipo: "image/png", tamanoBytes: 1048577 }), mensaje);
  for (const tipo of ["image/gif", "image/webp", "image/svg+xml"]) {
    assert.equal(validarLogo({ tipo, tamanoBytes: 1000 }), mensaje);
  }
});

test("email opcional, pero con @ si se rellena", () => {
  assert.equal(validarEmail(""), null);
  assert.equal(validarEmail("hola@ejemplo.es"), null);
  assert.equal(validarEmail("hola.ejemplo.es"), "Revisa el email: le falta la @.");
});

// --- Servicio (US3) ---

test("servicio sin descripción", () => {
  assert.deepEqual(validarServicio({ descripcion: " ", precioCentimos: 100 }), [
    { campo: "descripcion", mensaje: "Escribe la descripción del servicio." },
  ]);
});

test("servicio con precio no válido o negativo", () => {
  assert.deepEqual(mensajes(validarServicio({ descripcion: "Logo", precioCentimos: null })), [
    "Revisa el precio: no es un número válido.",
  ]);
  assert.deepEqual(mensajes(validarServicio({ descripcion: "Logo", precioCentimos: -1 })), [
    "El precio no puede ser negativo.",
  ]);
});

test("servicio con precio 0 es válido", () => {
  assert.deepEqual(validarServicio({ descripcion: "Revisión", precioCentimos: 0 }), []);
});

// --- Cliente (US4) ---

test("cliente con solo nombre y tipo es válido", () => {
  assert.deepEqual(validarCliente({ nombre: "Ana", tipo: "particular" }), []);
});

test("cliente sin nombre, sin tipo o con email incorrecto", () => {
  assert.deepEqual(mensajes(validarCliente({ nombre: "", tipo: "empresa" })), [
    "Escribe el nombre o la razón social del cliente.",
  ]);
  assert.deepEqual(mensajes(validarCliente({ nombre: "Ana", tipo: "" })), [
    "Indica si el cliente es empresa/autónomo o particular.",
  ]);
  assert.deepEqual(validarCliente({ nombre: "Ana", tipo: "empresa", email: "ana" }), [
    { campo: "email", mensaje: "Revisa el email: le falta la @." },
  ]);
});
