// Reglas de validación de presupuestos, clientes, servicios, logo y email.
// Funciones puras: no usan el navegador. Los errores son {campo, mensaje}.

const TAMANO_MAXIMO_LOGO = 1048576; // 1 MB
const TIPOS_LOGO = ["image/png", "image/jpeg"];

const MENSAJE_NOMBRE_CLIENTE = "Escribe el nombre o la razón social del cliente.";
const MENSAJE_TIPO_CLIENTE = "Indica si el cliente es empresa/autónomo o particular.";

function vacio(texto) {
  return typeof texto !== "string" || texto.trim() === "";
}

// Nombre y tipo, obligatorios tanto en la agenda como en el presupuesto
function erroresNombreYTipo(cliente, prefijo) {
  const errores = [];
  if (vacio(cliente.nombre)) {
    errores.push({ campo: `${prefijo}nombre`, mensaje: MENSAJE_NOMBRE_CLIENTE });
  }
  if (cliente.tipo !== "empresa" && cliente.tipo !== "particular") {
    errores.push({ campo: `${prefijo}tipo`, mensaje: MENSAJE_TIPO_CLIENTE });
  }
  return errores;
}

export function validarPresupuesto(presupuesto) {
  const errores = [];

  if (!presupuesto.lineas || presupuesto.lineas.length === 0) {
    errores.push({ campo: "lineas", mensaje: "Añade al menos una línea al presupuesto." });
  }

  errores.push(...erroresNombreYTipo(presupuesto.cliente, "cliente."));

  (presupuesto.lineas ?? []).forEach((linea, indice) => {
    const n = indice + 1;
    if (vacio(linea.descripcion)) {
      errores.push({ campo: `lineas.${n}.descripcion`, mensaje: `La línea ${n} necesita una descripción.` });
    }
    if (!Number.isInteger(linea.cantidadMilesimas)) {
      errores.push({ campo: `lineas.${n}.cantidad`, mensaje: `Revisa la cantidad de la línea ${n}: no es un número válido.` });
    } else if (linea.cantidadMilesimas <= 0) {
      errores.push({ campo: `lineas.${n}.cantidad`, mensaje: `La cantidad de la línea ${n} debe ser mayor que cero.` });
    }
    if (!Number.isInteger(linea.precioCentimos)) {
      errores.push({ campo: `lineas.${n}.precio`, mensaje: `Revisa el precio de la línea ${n}: no es un número válido.` });
    } else if (linea.precioCentimos < 0) {
      errores.push({ campo: `lineas.${n}.precio`, mensaje: `El precio de la línea ${n} no puede ser negativo.` });
    }
  });

  return errores;
}

// Devuelve el mensaje de error o null si el logo es válido
export function validarLogo({ tipo, tamanoBytes }) {
  if (!TIPOS_LOGO.includes(tipo) || tamanoBytes > TAMANO_MAXIMO_LOGO) {
    return "El logo debe ser una imagen PNG o JPG de 1 MB como máximo.";
  }
  return null;
}

// Devuelve el mensaje de error o null si el email es válido (vacío también lo es)
export function validarEmail(texto) {
  if (vacio(texto)) return null;
  if (!texto.includes("@")) return "Revisa el email: le falta la @.";
  return null;
}

export function validarServicio({ descripcion, precioCentimos }) {
  const errores = [];
  if (vacio(descripcion)) {
    errores.push({ campo: "descripcion", mensaje: "Escribe la descripción del servicio." });
  }
  if (!Number.isInteger(precioCentimos)) {
    errores.push({ campo: "precio", mensaje: "Revisa el precio: no es un número válido." });
  } else if (precioCentimos < 0) {
    errores.push({ campo: "precio", mensaje: "El precio no puede ser negativo." });
  }
  return errores;
}

export function validarCliente(cliente) {
  const errores = erroresNombreYTipo(cliente, "");
  const errorEmail = validarEmail(cliente.email);
  if (errorEmail) errores.push({ campo: "email", mensaje: errorEmail });
  return errores;
}
