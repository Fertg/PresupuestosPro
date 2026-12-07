// Formato español de importes, fechas y cantidades, y lectura de lo que escribe el usuario.
// Funciones puras: no usan el navegador.

function agruparMiles(textoEntero) {
  return textoEntero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// 212000 → "2.120,00 €"
export function formatearEuros(centimos) {
  const negativo = centimos < 0;
  const absoluto = Math.abs(Math.trunc(centimos));
  const euros = Math.floor(absoluto / 100);
  const resto = String(absoluto % 100).padStart(2, "0");
  return (negativo ? "-" : "") + agruparMiles(String(euros)) + "," + resto + " €";
}

// "2026-09-22" → "22/09/2026"
export function formatearFecha(iso) {
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}

// Aritmética de calendario sin depender de la zona horaria
export function sumarDias(iso, dias) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia + dias));
  const a = String(fecha.getUTCFullYear()).padStart(4, "0");
  const m = String(fecha.getUTCMonth() + 1).padStart(2, "0");
  const d = String(fecha.getUTCDate()).padStart(2, "0");
  return `${a}-${m}-${d}`;
}

// Convierte un texto numérico a entero escalado (×10^decimales) sin operar con decimales.
// Devuelve null si el texto no es válido.
function leerNumero(texto, maxDecimales) {
  if (typeof texto !== "string") return null;
  let limpio = texto.replace(/\s/g, "").replace(/€/g, "");
  if (limpio === "") return null;

  let signo = 1;
  if (limpio.startsWith("-")) {
    signo = -1;
    limpio = limpio.slice(1);
  }

  let parteEntera;
  let parteDecimal = "";

  if (limpio.includes(",")) {
    const trozos = limpio.split(",");
    if (trozos.length !== 2) return null;
    [parteEntera, parteDecimal] = trozos;
    if (!/^\d{1,3}(\.\d{3})+$|^\d+$/.test(parteEntera)) return null;
    parteEntera = parteEntera.replace(/\./g, "");
  } else {
    const puntoDecimal = new RegExp(`^(\\d+)\\.(\\d{1,${maxDecimales}})$`);
    const coincidencia = limpio.match(puntoDecimal);
    if (coincidencia) {
      parteEntera = coincidencia[1];
      parteDecimal = coincidencia[2];
    } else if (/^\d{1,3}(\.\d{3})+$|^\d+$/.test(limpio)) {
      parteEntera = limpio.replace(/\./g, "");
    } else {
      return null;
    }
  }

  if (!/^\d*$/.test(parteDecimal) || parteDecimal.length > maxDecimales) return null;
  if (parteEntera === "" && parteDecimal === "") return null;

  const textoEscalado = (parteEntera || "0") + parteDecimal.padEnd(maxDecimales, "0");
  const valor = Number.parseInt(textoEscalado, 10);
  if (!Number.isSafeInteger(valor)) return null;
  return signo * valor;
}

// "1.500,50" → 150050 céntimos
export function leerImporte(texto) {
  return leerNumero(texto, 2);
}

// "1,5" → 1500 milésimas
export function leerCantidad(texto) {
  return leerNumero(texto, 3);
}

// 1500 → "1,5"; 1000 → "1"
export function formatearCantidad(milesimas) {
  const negativo = milesimas < 0;
  const absoluto = Math.abs(Math.trunc(milesimas));
  const entero = Math.floor(absoluto / 1000);
  const decimales = String(absoluto % 1000).padStart(3, "0").replace(/0+$/, "");
  return (negativo ? "-" : "") + agruparMiles(String(entero)) + (decimales ? "," + decimales : "");
}

// Texto editable para un importe ya leído: 150050 → "1500,50"
export function importeParaEditar(centimos) {
  const negativo = centimos < 0;
  const absoluto = Math.abs(centimos);
  return (negativo ? "-" : "") + Math.floor(absoluto / 100) + "," + String(absoluto % 100).padStart(2, "0");
}

// Texto editable para una cantidad ya leída: 1500 → "1,5"
export function cantidadParaEditar(milesimas) {
  return formatearCantidad(milesimas).replace(/\./g, "");
}
