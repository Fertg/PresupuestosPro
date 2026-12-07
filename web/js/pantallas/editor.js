// Editor de presupuesto: crear, editar, guardar, descargar PDF, duplicar y eliminar.

import { guardarDatos, hoyISO, nuevoId, obtenerDatos } from "../almacen.js";
import { calcularTotales, importeLinea, TIPO_IVA } from "../logica/calculos.js";
import {
  cantidadParaEditar,
  formatearEuros,
  formatearFecha,
  importeParaEditar,
  leerCantidad,
  leerImporte,
  sumarDias,
} from "../logica/formato.js";
import { DIAS_VALIDEZ, estadoPresupuesto } from "../logica/estado.js";
import { quitarLogosHuerfanos } from "../logica/logos.js";
import { crearDuplicado, prepararPrimerGuardado } from "../logica/numeracion.js";
import { validarPresupuesto } from "../logica/validacion.js";
import { descargarPdf } from "../pdf.js";
import {
  confirmar,
  crearCampo,
  crearElemento,
  etiquetaEstado,
  hayCambiosSinGuardar,
  idUnico,
  marcarCambiosSinGuardar,
  mostrarAviso,
  pintarErrores,
} from "../ui.js";

const CAMPOS_CLIENTE = ["nombre", "tipo", "nif", "direccion", "email", "telefono"];

function lineaEnBlanco() {
  return { descripcion: "", textoCantidad: "1", textoPrecio: "" };
}

function clienteVacio() {
  return { nombre: "", tipo: "", nif: "", direccion: "", email: "", telefono: "" };
}

export function pintar(contenedor, { id } = {}) {
  const datos = obtenerDatos();
  const guardado = id ? datos.presupuestos.find((p) => p.id === id) : null;

  if (id && !guardado) {
    mostrarAviso("No se ha encontrado el presupuesto.", "info");
    location.replace("#/presupuestos");
    return;
  }

  // Borrador en memoria. Cantidad y precio se guardan como texto escrito para no perderlo
  // mientras aún no es un número válido.
  const borrador = guardado
    ? {
        cliente: structuredClone(guardado.cliente),
        lineas: guardado.lineas.map((linea) => ({
          descripcion: linea.descripcion,
          textoCantidad: cantidadParaEditar(linea.cantidadMilesimas),
          textoPrecio: importeParaEditar(linea.precioCentimos),
        })),
        retencion: structuredClone(guardado.retencion),
        nota: guardado.nota ?? "",
      }
    : {
        cliente: clienteVacio(),
        lineas: [lineaEnBlanco()],
        retencion: structuredClone(datos.perfil.retencionPorDefecto),
        nota: "",
      };

  // ---------- Conversión del borrador ----------

  function lineasLeidas() {
    return borrador.lineas.map((linea) => ({
      descripcion: linea.descripcion,
      cantidadMilesimas: leerCantidad(linea.textoCantidad),
      precioCentimos: leerImporte(linea.textoPrecio),
    }));
  }

  function borradorComoPresupuesto() {
    const esParticular = borrador.cliente.tipo === "particular";
    return {
      cliente: { ...borrador.cliente },
      lineas: lineasLeidas(),
      retencion: {
        aplicada: esParticular ? false : borrador.retencion.aplicada,
        porcentaje: borrador.retencion.porcentaje,
      },
      nota: borrador.nota,
    };
  }

  // Para mostrar totales mientras se teclea: los números aún no válidos cuentan como 0
  function totalesProvisionales() {
    const presupuesto = borradorComoPresupuesto();
    presupuesto.lineas = presupuesto.lineas.map((l) => ({
      cantidadMilesimas: l.cantidadMilesimas ?? 0,
      precioCentimos: l.precioCentimos ?? 0,
    }));
    return calcularTotales(presupuesto);
  }

  function cambio() {
    marcarCambiosSinGuardar(true);
  }

  // ---------- Cabecera ----------

  const cabecera = guardado
    ? crearElemento(
        "div",
        { class: "cabecera-pantalla" },
        crearElemento(
          "div",
          { class: "titulo-con-estado" },
          crearElemento("h1", {}, `Presupuesto ${guardado.numero}`),
          etiquetaEstado(estadoPresupuesto(guardado, hoyISO())),
        ),
        crearElemento(
          "p",
          { class: "texto-suave" },
          `Fecha: ${formatearFecha(guardado.fechaEmision)} · Válido hasta: ${formatearFecha(
            sumarDias(guardado.fechaEmision, DIAS_VALIDEZ),
          )}`,
        ),
      )
    : crearElemento(
        "div",
        { class: "cabecera-pantalla" },
        crearElemento("h1", {}, "Presupuesto nuevo (sin número)"),
      );

  // ---------- Aviso de perfil vacío (no bloquea) ----------

  const nombreEmisor = guardado ? guardado.emisor?.nombre : datos.perfil.nombre;
  const emisorVacio = !nombreEmisor || nombreEmisor.trim() === "";

  function textoPerfilVacio() {
    return crearElemento(
      "span",
      {},
      "Tu perfil está vacío: el PDF saldrá sin tus datos de emisor. ",
      crearElemento("a", { href: "#/perfil" }, "Ir a mi perfil"),
    );
  }

  const avisoPerfil = emisorVacio
    ? crearElemento("p", { class: "aviso-fijo" }, textoPerfilVacio())
    : null;

  // ---------- Cliente ----------

  const controlesCliente = {};

  function crearControlTexto(campo, { multilinea = false, tipo = "text", autocompletar } = {}) {
    const control = multilinea
      ? crearElemento("textarea", { rows: 2, value: borrador.cliente[campo] })
      : crearElemento("input", { type: tipo, value: borrador.cliente[campo], autocomplete: autocompletar ?? "off" });
    control.dataset.control = `cliente.${campo}`;
    control.addEventListener("input", () => {
      borrador.cliente[campo] = control.value;
      cambio();
    });
    controlesCliente[campo] = control;
    return control;
  }

  const nombreRadiosTipo = idUnico("tipo-cliente");
  const radiosTipo = {};
  const idErrorTipo = idUnico("error");
  const fieldsetTipo = crearElemento(
    "fieldset",
    { "data-control": "cliente.tipo", "aria-describedby": idErrorTipo },
    crearElemento("legend", {}, "Tipo de cliente *"),
    crearElemento(
      "div",
      { class: "opciones" },
      [
        ["empresa", "Empresa/autónomo"],
        ["particular", "Particular"],
      ].map(([valor, texto]) => {
        const radio = crearElemento("input", {
          type: "radio",
          name: nombreRadiosTipo,
          value: valor,
          checked: borrador.cliente.tipo === valor,
          onchange: () => {
            borrador.cliente.tipo = valor;
            cambio();
            actualizarRetencion();
            actualizarCalculos();
          },
        });
        radiosTipo[valor] = radio;
        return crearElemento("label", { class: "opcion" }, radio, texto);
      }),
    ),
    crearElemento("p", { class: "error-campo", id: idErrorTipo, "data-campo": "cliente.tipo", hidden: true }),
  );

  function campoCliente(campo, etiqueta, opciones = {}) {
    const idError = opciones.obligatorio ? idUnico("error") : null;
    const nodo = crearCampo({
      etiqueta,
      control: crearControlTexto(campo, opciones),
      idError,
      obligatorio: opciones.obligatorio,
    });
    if (idError) nodo.querySelector(".error-campo").dataset.campo = `cliente.${campo}`;
    return nodo;
  }

  function pintarCamposCliente() {
    for (const campo of CAMPOS_CLIENTE) {
      if (campo === "tipo") continue;
      controlesCliente[campo].value = borrador.cliente[campo] ?? "";
    }
    for (const [valor, radio] of Object.entries(radiosTipo)) {
      radio.checked = borrador.cliente.tipo === valor;
    }
  }

  function selectorAgenda() {
    const clientes = [...datos.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (clientes.length === 0) return null;
    const select = crearElemento(
      "select",
      {
        onchange: () => {
          const elegido = clientes.find((c) => c.id === select.value);
          select.value = "";
          if (!elegido) return;
          for (const campo of CAMPOS_CLIENTE) borrador.cliente[campo] = elegido[campo] ?? "";
          pintarCamposCliente();
          cambio();
          actualizarRetencion();
          actualizarCalculos();
        },
      },
      crearElemento("option", { value: "" }, "Elige un cliente…"),
      clientes.map((c) =>
        crearElemento(
          "option",
          { value: c.id },
          `${c.nombre} (${c.tipo === "particular" ? "Particular" : "Empresa/autónomo"})`,
        ),
      ),
    );
    return crearCampo({ etiqueta: "Elegir de mi agenda", control: select });
  }

  const bloqueCliente = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-cliente" },
    crearElemento("h2", { id: "titulo-cliente" }, "Cliente"),
    selectorAgenda(),
    campoCliente("nombre", "Nombre o razón social", { obligatorio: true, autocompletar: "off" }),
    fieldsetTipo,
    campoCliente("nif", "NIF"),
    campoCliente("direccion", "Dirección", { multilinea: true }),
    campoCliente("email", "Email", { tipo: "email" }),
    campoCliente("telefono", "Teléfono", { tipo: "tel" }),
  );

  // ---------- Líneas ----------

  const contenedorLineas = crearElemento("div", {});
  const importesPintados = [];
  const errorLineas = crearElemento("p", {
    class: "error-campo",
    id: idUnico("error"),
    "data-campo": "lineas",
    hidden: true,
  });

  function ajustarAltura(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  function crearLinea(linea, indice) {
    const n = indice + 1;
    const total = borrador.lineas.length;

    const descripcion = crearElemento("textarea", { rows: 1, value: linea.descripcion });
    descripcion.dataset.control = `lineas.${n}.descripcion`;
    descripcion.addEventListener("input", () => {
      linea.descripcion = descripcion.value;
      ajustarAltura(descripcion);
      cambio();
    });

    const cantidad = crearElemento("input", {
      type: "text",
      inputmode: "decimal",
      autocomplete: "off",
      value: linea.textoCantidad,
    });
    cantidad.dataset.control = `lineas.${n}.cantidad`;
    cantidad.addEventListener("input", () => {
      linea.textoCantidad = cantidad.value;
      cambio();
      actualizarCalculos();
    });

    const precio = crearElemento("input", {
      type: "text",
      inputmode: "decimal",
      autocomplete: "off",
      value: linea.textoPrecio,
    });
    precio.dataset.control = `lineas.${n}.precio`;
    precio.addEventListener("input", () => {
      linea.textoPrecio = precio.value;
      cambio();
      actualizarCalculos();
    });

    function campoLinea(etiqueta, control, clave) {
      const idError = idUnico("error");
      const nodo = crearCampo({ etiqueta, control, idError });
      nodo.querySelector(".error-campo").dataset.campo = `lineas.${n}.${clave}`;
      return nodo;
    }

    const importe = crearElemento("span", { class: "valor" });
    importesPintados[indice] = importe;

    const nodo = crearElemento(
      "div",
      { class: "tarjeta linea", role: "group", "aria-label": `Línea ${n}` },
      crearElemento("span", { class: "numero-linea", "aria-hidden": "true" }, `Línea ${n}`),
      crearElemento("div", { class: "col-descripcion" }, campoLinea("Descripción", descripcion, "descripcion")),
      crearElemento("div", { class: "col-cantidad" }, campoLinea("Cantidad", cantidad, "cantidad")),
      crearElemento("div", { class: "col-precio" }, campoLinea("Precio unitario", precio, "precio")),
      crearElemento(
        "div",
        { class: "col-importe" },
        crearElemento("span", { class: "etiqueta texto-suave" }, "Importe: "),
        importe,
      ),
      crearElemento(
        "div",
        { class: "col-acciones" },
        crearElemento(
          "button",
          {
            type: "button",
            "aria-label": `Subir línea ${n}`,
            disabled: indice === 0,
            onclick: () => moverLinea(indice, -1),
          },
          "Subir",
        ),
        crearElemento(
          "button",
          {
            type: "button",
            "aria-label": `Bajar línea ${n}`,
            disabled: indice === total - 1,
            onclick: () => moverLinea(indice, 1),
          },
          "Bajar",
        ),
        crearElemento(
          "button",
          {
            type: "button",
            class: "boton-peligro",
            "aria-label": `Eliminar línea ${n}`,
            onclick: () => eliminarLinea(indice),
          },
          "Eliminar línea",
        ),
      ),
    );
    // La altura de la descripción se ajusta cuando ya está en la página
    requestAnimationFrame(() => ajustarAltura(descripcion));
    return nodo;
  }

  function pintarLineas() {
    importesPintados.length = 0;
    contenedorLineas.replaceChildren(...borrador.lineas.map(crearLinea));
    actualizarCalculos();
  }

  function moverLinea(indice, desplazamiento) {
    const destino = indice + desplazamiento;
    if (destino < 0 || destino >= borrador.lineas.length) return;
    const [linea] = borrador.lineas.splice(indice, 1);
    borrador.lineas.splice(destino, 0, linea);
    cambio();
    pintarLineas();
    const accion = desplazamiento < 0 ? "Subir" : "Bajar";
    const boton = contenedorLineas.querySelector(`[aria-label="${accion} línea ${destino + 1}"]`);
    (boton && !boton.disabled ? boton : contenedorLineas.querySelectorAll(".linea")[destino]?.querySelector("textarea"))?.focus();
  }

  function eliminarLinea(indice) {
    borrador.lineas.splice(indice, 1);
    cambio();
    pintarLineas();
  }

  function anadirLinea(linea) {
    borrador.lineas.push(linea);
    cambio();
    pintarLineas();
    contenedorLineas.lastElementChild?.querySelector("textarea")?.focus();
  }

  function selectorCatalogo() {
    const servicios = [...datos.servicios].sort((a, b) => a.descripcion.localeCompare(b.descripcion, "es"));
    if (servicios.length === 0) return null;
    const select = crearElemento(
      "select",
      {
        onchange: () => {
          const elegido = servicios.find((s) => s.id === select.value);
          select.value = "";
          if (!elegido) return;
          // Se copian descripción y precio: no queda vínculo con el catálogo
          anadirLinea({
            descripcion: elegido.descripcion,
            textoCantidad: "1",
            textoPrecio: importeParaEditar(elegido.precioCentimos),
          });
        },
      },
      crearElemento("option", { value: "" }, "Elige un servicio…"),
      servicios.map((s) =>
        crearElemento("option", { value: s.id }, `${s.descripcion} — ${formatearEuros(s.precioCentimos)}`),
      ),
    );
    return crearCampo({ etiqueta: "Añadir del catálogo", control: select });
  }

  const bloqueLineas = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-lineas" },
    crearElemento("h2", { id: "titulo-lineas" }, "Líneas"),
    errorLineas,
    crearElemento(
      "div",
      { class: "cabecera-lineas", "aria-hidden": "true" },
      crearElemento("span", {}, "Descripción"),
      crearElemento("span", {}, "Cantidad"),
      crearElemento("span", {}, "Precio unitario"),
      crearElemento("span", { class: "derecha" }, "Importe"),
      crearElemento("span", { class: "col-acciones-cabecera" }, ""),
    ),
    contenedorLineas,
    selectorCatalogo(),
    crearElemento(
      "div",
      { class: "fila-acciones" },
      crearElemento("button", { type: "button", onclick: () => anadirLinea(lineaEnBlanco()) }, "Añadir línea"),
    ),
  );

  // ---------- Retención ----------

  const interruptorRetencion = crearElemento("input", {
    type: "checkbox",
    checked: borrador.retencion.aplicada,
    onchange: () => {
      borrador.retencion.aplicada = interruptorRetencion.checked;
      cambio();
      actualizarRetencion();
      actualizarCalculos();
    },
  });
  const nombreRadiosRetencion = idUnico("porcentaje");
  const radiosRetencion = [15, 7].map((porcentaje) =>
    crearElemento("input", {
      type: "radio",
      name: nombreRadiosRetencion,
      value: String(porcentaje),
      checked: borrador.retencion.porcentaje === porcentaje,
      onchange: () => {
        borrador.retencion.porcentaje = porcentaje;
        cambio();
        actualizarCalculos();
      },
    }),
  );
  const textoNoAplicable = crearElemento("p", { class: "nota-campo", hidden: true }, "No aplicable a particulares");

  function actualizarRetencion() {
    const esParticular = borrador.cliente.tipo === "particular";
    if (esParticular) borrador.retencion.aplicada = false;
    interruptorRetencion.checked = borrador.retencion.aplicada;
    interruptorRetencion.disabled = esParticular;
    for (const radio of radiosRetencion) radio.disabled = esParticular;
    textoNoAplicable.hidden = !esParticular;
  }

  const bloqueRetencion = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-retencion" },
    crearElemento("h2", { id: "titulo-retencion" }, "Retención de IRPF"),
    crearElemento("label", { class: "opcion" }, interruptorRetencion, "Aplicar retención"),
    crearElemento(
      "fieldset",
      {},
      crearElemento("legend", { class: "oculto-visual" }, "Porcentaje de retención"),
      crearElemento(
        "div",
        { class: "opciones" },
        radiosRetencion.map((radio) => crearElemento("label", { class: "opcion" }, radio, `${radio.value} %`)),
      ),
    ),
    textoNoAplicable,
  );

  // ---------- Nota ----------

  const nota = crearElemento("textarea", { rows: 3, value: borrador.nota });
  nota.addEventListener("input", () => {
    borrador.nota = nota.value;
    cambio();
  });
  const bloqueNota = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-nota" },
    crearElemento("h2", { id: "titulo-nota" }, "Nota / condiciones"),
    crearCampo({ etiqueta: "Texto que aparecerá en el PDF (opcional)", control: nota }),
  );

  // ---------- Totales ----------

  const valorBase = crearElemento("dd", {});
  const valorIva = crearElemento("dd", {});
  const etiquetaRetencion = crearElemento("dt", {});
  const valorRetencion = crearElemento("dd", {});
  const valorTotal = crearElemento("dd", { class: "total-final" });

  const bloqueTotales = crearElemento(
    "section",
    { class: "tarjeta", "aria-labelledby": "titulo-totales" },
    crearElemento("h2", { id: "titulo-totales" }, "Totales"),
    crearElemento(
      "dl",
      { class: "totales", "aria-live": "polite" },
      crearElemento("dt", {}, "Base imponible"),
      valorBase,
      crearElemento("dt", {}, `IVA (${TIPO_IVA} %)`),
      valorIva,
      etiquetaRetencion,
      valorRetencion,
      crearElemento("dt", { class: "total-final" }, "Total"),
      valorTotal,
    ),
  );

  // Solo se repintan importes y totales: el formulario no se toca para no perder el foco
  function actualizarCalculos() {
    borrador.lineas.forEach((linea, i) => {
      const cantidad = leerCantidad(linea.textoCantidad);
      const precio = leerImporte(linea.textoPrecio);
      if (importesPintados[i]) {
        importesPintados[i].textContent =
          cantidad === null || precio === null
            ? "—"
            : formatearEuros(importeLinea({ cantidadMilesimas: cantidad, precioCentimos: precio }));
      }
    });

    const totales = totalesProvisionales();
    valorBase.textContent = formatearEuros(totales.base);
    valorIva.textContent = formatearEuros(totales.iva);
    if (totales.retencionNoAplicable) {
      etiquetaRetencion.textContent = "Retención IRPF";
      valorRetencion.textContent = "No aplicable";
      etiquetaRetencion.hidden = valorRetencion.hidden = false;
    } else if (borrador.retencion.aplicada) {
      etiquetaRetencion.textContent = `Retención IRPF (${borrador.retencion.porcentaje} %)`;
      valorRetencion.textContent = formatearEuros(-totales.retencion);
      etiquetaRetencion.hidden = valorRetencion.hidden = false;
    } else {
      etiquetaRetencion.hidden = valorRetencion.hidden = true;
    }
    valorTotal.textContent = formatearEuros(totales.total);
  }

  // ---------- Acciones ----------

  async function guardar() {
    const presupuesto = borradorComoPresupuesto();
    const errores = validarPresupuesto(presupuesto);
    pintarErrores(contenedor, errores);
    if (errores.length > 0) {
      mostrarAviso(`No se ha guardado. ${errores.map((e) => e.mensaje).join(" ")}`, "error");
      contenedor.querySelector("[aria-invalid='true']")?.focus();
      return null;
    }

    const actuales = obtenerDatos();
    let resultado;
    let nuevos;
    if (!guardado) {
      const r = prepararPrimerGuardado(
        { id: nuevoId(), ...presupuesto },
        actuales.perfil,
        actuales.contadores,
        hoyISO(),
      );
      resultado = r.presupuesto;
      nuevos = { ...actuales, presupuestos: [...actuales.presupuestos, resultado], contadores: r.contadores };
    } else {
      // Número, fecha de emisión y emisor no cambian nunca
      resultado = {
        id: guardado.id,
        numero: guardado.numero,
        fechaEmision: guardado.fechaEmision,
        emisor: guardado.emisor,
        ...presupuesto,
      };
      nuevos = {
        ...actuales,
        presupuestos: actuales.presupuestos.map((p) => (p.id === resultado.id ? resultado : p)),
      };
    }

    try {
      await guardarDatos(nuevos);
    } catch {
      return null;
    }
    marcarCambiosSinGuardar(false);
    mostrarAviso(`Presupuesto ${resultado.numero} guardado`, "exito");
    if (!resultado.emisor.nombre || resultado.emisor.nombre.trim() === "") {
      mostrarAviso(textoPerfilVacio(), "info");
    }
    if (!guardado) {
      location.hash = `#/presupuesto/${resultado.id}`;
    }
    return resultado;
  }

  async function descargar() {
    const resultado = await guardar();
    if (!resultado) return;
    try {
      await descargarPdf(resultado, obtenerDatos());
    } catch {
      mostrarAviso("No se ha podido generar el PDF. Inténtalo de nuevo.", "error");
    }
  }

  async function duplicar() {
    if (hayCambiosSinGuardar() && !confirmar("Tienes cambios sin guardar en este presupuesto. ¿Duplicar la versión guardada?")) {
      return;
    }
    const actuales = obtenerDatos();
    const original = actuales.presupuestos.find((p) => p.id === guardado.id);
    const r = crearDuplicado(original, actuales.perfil, actuales.contadores, hoyISO(), nuevoId());
    try {
      await guardarDatos({
        ...actuales,
        presupuestos: [...actuales.presupuestos, r.presupuesto],
        contadores: r.contadores,
      });
    } catch {
      return;
    }
    marcarCambiosSinGuardar(false);
    mostrarAviso(`Creado el presupuesto ${r.presupuesto.numero} a partir del ${original.numero}`, "exito");
    location.hash = `#/presupuesto/${r.presupuesto.id}`;
  }

  async function eliminar() {
    if (!confirmar(`¿Eliminar el presupuesto ${guardado.numero}? Su número no se volverá a usar.`)) return;
    const actuales = obtenerDatos();
    // Los contadores no se tocan: el número no se reutiliza
    const nuevos = quitarLogosHuerfanos({
      ...actuales,
      presupuestos: actuales.presupuestos.filter((p) => p.id !== guardado.id),
    });
    try {
      await guardarDatos(nuevos);
    } catch {
      return;
    }
    marcarCambiosSinGuardar(false);
    mostrarAviso(`Presupuesto ${guardado.numero} eliminado`, "exito");
    location.hash = "#/presupuestos";
  }

  const bloqueAcciones = crearElemento(
    "div",
    { class: "fila-acciones" },
    crearElemento("button", { type: "button", class: "boton-principal", onclick: guardar }, "Guardar"),
    crearElemento("button", { type: "button", onclick: descargar }, "Descargar PDF"),
    guardado ? crearElemento("button", { type: "button", onclick: duplicar }, "Duplicar") : null,
    guardado ? crearElemento("button", { type: "button", class: "boton-peligro", onclick: eliminar }, "Eliminar") : null,
  );

  // ---------- Montaje ----------

  contenedor.append(
    ...[
      cabecera,
      avisoPerfil,
      bloqueCliente,
      bloqueLineas,
      bloqueRetencion,
      bloqueNota,
      bloqueTotales,
      bloqueAcciones,
    ].filter(Boolean),
  );
  actualizarRetencion();
  pintarLineas();
}
