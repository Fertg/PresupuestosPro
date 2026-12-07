// Qué logos están en uso y limpieza de los que ya no usa nadie.
// Funciones puras: no usan el navegador.

export function logosEnUso(datos) {
  const enUso = new Set();
  if (datos.perfil?.logoId) enUso.add(datos.perfil.logoId);
  for (const presupuesto of datos.presupuestos ?? []) {
    if (presupuesto.emisor?.logoId) enUso.add(presupuesto.emisor.logoId);
  }
  return enUso;
}

export function quitarLogosHuerfanos(datos) {
  const enUso = logosEnUso(datos);
  const logos = {};
  for (const [id, dataURL] of Object.entries(datos.logos ?? {})) {
    if (enUso.has(id)) logos[id] = dataURL;
  }
  return { ...datos, logos };
}
