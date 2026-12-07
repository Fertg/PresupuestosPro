// Numeración AAAA-NNN, primer guardado y duplicado de presupuestos.
// Funciones puras: no usan el navegador.

export function siguienteNumero(contadores, fechaISO) {
  const anio = fechaISO.slice(0, 4);
  const n = (contadores[anio] ?? 0) + 1;
  return {
    numero: `${anio}-${String(n).padStart(3, "0")}`,
    contadores: { ...contadores, [anio]: n },
  };
}

export function prepararPrimerGuardado(presupuesto, perfil, contadores, hoyISO) {
  if (presupuesto.numero) {
    throw new Error("El presupuesto ya tiene número: no se puede renumerar.");
  }
  const { numero, contadores: nuevosContadores } = siguienteNumero(contadores, hoyISO);
  return {
    presupuesto: {
      ...presupuesto,
      numero,
      fechaEmision: hoyISO,
      emisor: {
        nombre: perfil.nombre,
        nif: perfil.nif,
        email: perfil.email,
        telefono: perfil.telefono,
        direccion: perfil.direccion,
        logoId: perfil.logoId,
      },
    },
    contadores: nuevosContadores,
  };
}

// "2026-001" → [2026, 1], para ordenar listas
export function ordenNumero(numero) {
  const [anio, secuencia] = numero.split("-");
  return [Number(anio), Number(secuencia)];
}

export function crearDuplicado(original, perfil, contadores, hoyISO, idNuevo) {
  const copia = {
    id: idNuevo,
    cliente: structuredClone(original.cliente),
    lineas: structuredClone(original.lineas),
    retencion: structuredClone(original.retencion),
    nota: original.nota,
  };
  return prepararPrimerGuardado(copia, perfil, contadores, hoyISO);
}
