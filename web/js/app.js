// Arranque, rutas (#/…) y menú.

import { cargarDatos, solicitarPersistencia } from "./almacen.js";
import { confirmar, crearElemento, hayCambiosSinGuardar, limpiarAvisosDeError, marcarCambiosSinGuardar } from "./ui.js";
import * as pantallaInicio from "./pantallas/inicio.js";
import * as pantallaLista from "./pantallas/lista.js";
import * as pantallaEditor from "./pantallas/editor.js";
import * as pantallaPerfil from "./pantallas/perfil.js";
import * as pantallaCatalogo from "./pantallas/catalogo.js";
import * as pantallaClientes from "./pantallas/clientes.js";
import * as pantallaCopia from "./pantallas/copia.js";

// Rutas fijas. Una pantalla a null muestra «Esta sección estará disponible pronto.»
const rutas = {
  "#/": pantallaInicio,
  "#/presupuestos": pantallaLista,
  "#/presupuesto/nuevo": pantallaEditor,
  "#/perfil": pantallaPerfil,
  "#/catalogo": pantallaCatalogo,
  "#/clientes": pantallaClientes,
  "#/copia": pantallaCopia,
};

// Sección del menú que se marca como activa en cada ruta
const seccionMenu = {
  "#/": "#/",
  "#/presupuestos": "#/presupuestos",
  "#/presupuesto": "#/presupuestos",
  "#/presupuesto/nuevo": "#/presupuestos",
  "#/perfil": "#/perfil",
  "#/copia": "#/perfil",
  "#/catalogo": "#/catalogo",
  "#/clientes": "#/clientes",
};

const contenedor = document.getElementById("app");
let hashActual = null;
let ignorarSiguienteCambio = false;

function resolverRuta(hash) {
  if (hash in rutas) return { pantalla: rutas[hash], parametros: {}, base: hash };
  const coincidencia = hash.match(/^#\/presupuesto\/([^/]+)$/);
  if (coincidencia) {
    return { pantalla: pantallaEditor, parametros: { id: decodeURIComponent(coincidencia[1]) }, base: "#/presupuesto" };
  }
  return null;
}

function marcarMenu(base) {
  const activo = seccionMenu[base] ?? null;
  for (const enlace of document.querySelectorAll("#menu a:not(.marca)")) {
    if (enlace.getAttribute("href") === activo) {
      enlace.setAttribute("aria-current", "page");
    } else {
      enlace.removeAttribute("aria-current");
    }
  }
}

function pintarRuta() {
  const hash = location.hash || "#/";
  const ruta = resolverRuta(hash);
  if (!ruta) {
    location.replace("#/");
    return;
  }
  hashActual = hash;
  marcarCambiosSinGuardar(false);
  limpiarAvisosDeError();
  contenedor.replaceChildren();
  marcarMenu(ruta.base);
  window.scrollTo(0, 0);
  if (ruta.pantalla) {
    ruta.pantalla.pintar(contenedor, ruta.parametros);
  } else {
    contenedor.append(crearElemento("p", { class: "estado-vacio" }, "Esta sección estará disponible pronto."));
  }
}

window.addEventListener("hashchange", () => {
  if (ignorarSiguienteCambio) {
    ignorarSiguienteCambio = false;
    return;
  }
  if (hayCambiosSinGuardar() && !confirmar("Tienes cambios sin guardar. ¿Salir sin guardar?")) {
    ignorarSiguienteCambio = true;
    location.hash = hashActual;
    return;
  }
  pintarRuta();
});

async function arrancar() {
  try {
    await cargarDatos();
  } catch {
    contenedor.replaceChildren(
      crearElemento("p", { class: "aviso-fijo", role: "alert" }, "No se han podido leer tus datos en este navegador."),
    );
    return;
  }
  solicitarPersistencia();
  pintarRuta();
}

arrancar();
