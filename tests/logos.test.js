import { test } from "node:test";
import assert from "node:assert/strict";
import { logosEnUso, quitarLogosHuerfanos } from "../web/js/logica/logos.js";

function datos() {
  return {
    perfil: { nombre: "Laura", logoId: "actual" },
    logos: { actual: "data:image/png;base64,A", antiguo: "data:image/png;base64,B", huerfano: "data:image/png;base64,C" },
    presupuestos: [
      { numero: "2026-001", emisor: { logoId: "antiguo" } },
      { numero: "2026-002", emisor: { logoId: null } },
    ],
  };
}

test("logosEnUso reúne el del perfil y los de los presupuestos", () => {
  assert.deepEqual([...logosEnUso(datos())].sort(), ["actual", "antiguo"]);
});

test("quitarLogosHuerfanos conserva los usados y elimina el resto", () => {
  const original = datos();
  const limpio = quitarLogosHuerfanos(original);
  assert.deepEqual(Object.keys(limpio.logos).sort(), ["actual", "antiguo"]);
  assert.ok("huerfano" in original.logos, "no modifica el documento recibido");
});

test("un logo usado solo por un presupuesto guardado se conserva aunque el perfil no tenga logo", () => {
  const d = datos();
  d.perfil.logoId = null;
  assert.deepEqual(Object.keys(quitarLogosHuerfanos(d).logos), ["antiguo"]);
});
