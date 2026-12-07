import { test } from "node:test";
import assert from "node:assert/strict";
import {
  VERSION_ACTUAL,
  validarCopia,
  normalizarContadores,
  tieneDatos,
  prepararExportacion,
  prepararImportacion,
  nombreFicheroCopia,
} from "../web/js/logica/copia.js";

// Ejemplo del contrato copia-seguridad.md
function ejemplo() {
  return {
    app: "PresupuestosPro",
    version: 1,
    exportadoEl: "2026-09-22T23:05:00.000Z",
    perfil: {
      nombre: "Laura Gómez Diseño",
      nif: "12345678Z",
      email: "hola@lauragomez.es",
      telefono: "600 000 000",
      direccion: "C/ Mayor 1\n28001 Madrid",
      logoId: "5f0c",
      retencionPorDefecto: { aplicada: true, porcentaje: 15 },
    },
    logos: { "5f0c": "data:image/png;base64,iVBORw0" },
    clientes: [
      { id: "a1", nombre: "Tienda Ejemplo S.L.", tipo: "empresa", nif: "B12345678", direccion: "", email: "", telefono: "" },
    ],
    servicios: [{ id: "s1", descripcion: "Diseño de página web", precioCentimos: 150000 }],
    presupuestos: [
      {
        id: "p1",
        numero: "2026-001",
        fechaEmision: "2026-09-22",
        emisor: {
          nombre: "Laura Gómez Diseño", nif: "12345678Z", email: "hola@lauragomez.es",
          telefono: "600 000 000", direccion: "C/ Mayor 1\n28001 Madrid", logoId: "5f0c",
        },
        cliente: { nombre: "Tienda Ejemplo S.L.", tipo: "empresa", nif: "B12345678", direccion: "", email: "", telefono: "" },
        lineas: [
          { descripcion: "Diseño de página web", cantidadMilesimas: 1000, precioCentimos: 150000 },
          { descripcion: "Sesión de fotos de producto", cantidadMilesimas: 1000, precioCentimos: 50000 },
        ],
        retencion: { aplicada: true, porcentaje: 15 },
        nota: "",
      },
    ],
    contadores: { 2026: 1 },
  };
}

function inicial() {
  return {
    app: "PresupuestosPro",
    version: 1,
    perfil: { nombre: "", nif: "", email: "", telefono: "", direccion: "", logoId: null, retencionPorDefecto: { aplicada: false, porcentaje: 15 } },
    logos: {},
    clientes: [],
    servicios: [],
    presupuestos: [],
    contadores: {},
  };
}

const INVALIDA = { ok: false, motivo: "invalida" };

test("la versión actual es la 1", () => {
  assert.equal(VERSION_ACTUAL, 1);
});

test("acepta el ejemplo del contrato", () => {
  assert.deepEqual(validarCopia(ejemplo()), { ok: true });
});

test("rechaza lo que no es un objeto o es de otra app", () => {
  assert.deepEqual(validarCopia(null), INVALIDA);
  assert.deepEqual(validarCopia([]), INVALIDA);
  const sinApp = ejemplo();
  delete sinApp.app;
  assert.deepEqual(validarCopia(sinApp), INVALIDA);
  assert.deepEqual(validarCopia({ ...ejemplo(), app: "OtraApp" }), INVALIDA);
});

test("rechaza versiones posteriores con su propio motivo", () => {
  assert.deepEqual(validarCopia({ ...ejemplo(), version: 2 }), { ok: false, motivo: "version" });
});

test("rechaza si falta alguna parte o tiene el tipo equivocado", () => {
  for (const campo of ["perfil", "logos", "contadores"]) {
    const c = ejemplo();
    c[campo] = [];
    assert.deepEqual(validarCopia(c), INVALIDA, campo);
  }
  for (const campo of ["clientes", "servicios", "presupuestos"]) {
    const c = ejemplo();
    c[campo] = {};
    assert.deepEqual(validarCopia(c), INVALIDA, campo);
    delete c[campo];
    assert.deepEqual(validarCopia(c), INVALIDA, campo);
  }
});

test("rechaza presupuestos con número, fecha o líneas no válidos", () => {
  const casos = [
    (p) => { p.numero = "26-1"; },
    (p) => { p.numero = "2026-01"; },
    (p) => { p.fechaEmision = "22/09/2026"; },
    (p) => { p.fechaEmision = "2026-02-30"; },
    (p) => { p.lineas = []; },
    (p) => { p.lineas[0].cantidadMilesimas = 0; },
    (p) => { p.lineas[0].precioCentimos = -1; },
    (p) => { p.lineas[0].cantidadMilesimas = 1.5; },
    (p) => { p.lineas[0].precioCentimos = "100"; },
  ];
  for (const estropear of casos) {
    const c = ejemplo();
    estropear(c.presupuestos[0]);
    assert.deepEqual(validarCopia(c), INVALIDA, estropear.toString());
  }
});

test("normalizarContadores sube el contador al número más alto y nunca lo baja", () => {
  const c = ejemplo();
  c.presupuestos[0].numero = "2026-007";
  assert.deepEqual(normalizarContadores(c).contadores, { 2026: 7 });

  const alto = { ...ejemplo(), contadores: { 2026: 20 } };
  assert.deepEqual(normalizarContadores(alto).contadores, { 2026: 20 });
});

test("tieneDatos", () => {
  assert.equal(tieneDatos(inicial()), false);
  assert.equal(tieneDatos({ ...inicial(), presupuestos: [{}] }), true);
  assert.equal(tieneDatos({ ...inicial(), clientes: [{}] }), true);
  assert.equal(tieneDatos({ ...inicial(), servicios: [{}] }), true);
  const conNombre = inicial();
  conNombre.perfil.nombre = "Laura";
  assert.equal(tieneDatos(conNombre), true);
});

test("prepararExportacion añade exportadoEl sin modificar los datos", () => {
  const datos = inicial();
  const exportado = prepararExportacion(datos, "2026-09-22T23:05:00.000Z");
  assert.equal(exportado.exportadoEl, "2026-09-22T23:05:00.000Z");
  assert.equal("exportadoEl" in datos, false);
});

test("prepararImportacion quita exportadoEl y ajusta los contadores", () => {
  const c = ejemplo();
  c.presupuestos[0].numero = "2026-007";
  const importado = prepararImportacion(c);
  assert.equal("exportadoEl" in importado, false);
  assert.deepEqual(importado.contadores, { 2026: 7 });
});

test("nombre del fichero de copia", () => {
  assert.equal(nombreFicheroCopia("2026-09-22"), "presupuestospro-copia-2026-09-22.json");
});
