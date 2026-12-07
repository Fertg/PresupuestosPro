# Contrato: fichero de copia de seguridad

**Cubre**: FR-031, US6, SC-009 y el caso límite «fichero de copia corrupto o ajeno».

**En lenguaje de negocio**: es la única «interfaz» que PresupuestosPro ofrece hacia fuera: un
fichero que el freelancer descarga, guarda donde quiera (correo, pendrive, Drive…) y vuelve a
cargar en el mismo equipo o en otro. Su formato debe mantenerse estable: una copia hecha hoy
tiene que poder restaurarse en versiones futuras de la app.

## Fichero

- **Nombre al exportar**: `presupuestospro-copia-AAAA-MM-DD.json` (fecha del día).
- **Formato**: JSON en UTF-8. Contenido: el documento `DatosApp` completo descrito en
  [data-model.md](../data-model.md), sin transformar.
- **Tamaño**: unos pocos KB más los logos (hasta ≈ 1,4 MB por logo).

## Estructura

```json
{
  "app": "PresupuestosPro",
  "version": 1,
  "exportadoEl": "2026-09-22T23:05:00.000Z",
  "perfil": {
    "nombre": "Laura Gómez Diseño",
    "nif": "12345678Z",
    "email": "hola@lauragomez.es",
    "telefono": "600 000 000",
    "direccion": "C/ Mayor 1\n28001 Madrid",
    "logoId": "5f0c…",
    "retencionPorDefecto": { "aplicada": true, "porcentaje": 15 }
  },
  "logos": { "5f0c…": "data:image/png;base64,iVBORw0…" },
  "clientes": [
    { "id": "a1…", "nombre": "Tienda Ejemplo S.L.", "tipo": "empresa",
      "nif": "B12345678", "direccion": "", "email": "", "telefono": "" }
  ],
  "servicios": [
    { "id": "s1…", "descripcion": "Diseño de página web", "precioCentimos": 150000 }
  ],
  "presupuestos": [
    {
      "id": "p1…",
      "numero": "2026-001",
      "fechaEmision": "2026-09-22",
      "emisor": { "nombre": "Laura Gómez Diseño", "nif": "12345678Z", "email": "hola@lauragomez.es",
                  "telefono": "600 000 000", "direccion": "C/ Mayor 1\n28001 Madrid", "logoId": "5f0c…" },
      "cliente": { "nombre": "Tienda Ejemplo S.L.", "tipo": "empresa", "nif": "B12345678",
                   "direccion": "", "email": "", "telefono": "" },
      "lineas": [
        { "descripcion": "Diseño de página web", "cantidadMilesimas": 1000, "precioCentimos": 150000 },
        { "descripcion": "Sesión de fotos de producto", "cantidadMilesimas": 1000, "precioCentimos": 50000 }
      ],
      "retencion": { "aplicada": true, "porcentaje": 15 },
      "nota": ""
    }
  ],
  "contadores": { "2026": 1 }
}
```

`exportadoEl` es informativo: se escribe al exportar y se ignora al importar.

## Reglas de importación

La importación es **todo o nada**: o se sustituye todo, o no cambia nada.

1. **Lectura**: si el fichero no es JSON válido → se rechaza.
2. **Identificación**: si `app` no es `"PresupuestosPro"` → se rechaza como «fichero ajeno».
3. **Versión**: si `version` es mayor que la que entiende la app → se rechaza pidiendo
   actualizar la app. (Hoy solo existe la `1`.)
4. **Estructura mínima**: deben existir `perfil` (objeto), `logos` (objeto), `clientes`,
   `servicios` y `presupuestos` (listas) y `contadores` (objeto). Cada presupuesto debe tener
   `numero` con formato `AAAA-NNN`, `fechaEmision` válida y al menos una línea con cantidad > 0
   y precio ≥ 0 en enteros. Si algo falla → se rechaza.
5. **Coherencia de la numeración**: para cada año, el contador importado se ajusta al mayor
   entre el valor del fichero y el número más alto de ese año entre los presupuestos. Así, la
   serie **continúa por donde iba** (US6-2) y nunca se repite un número.
6. **Confirmación**: si la app ya tiene datos (algún presupuesto, cliente, servicio o perfil
   con nombre), se muestra: «Vas a sustituir todos tus datos actuales por los de la copia. Esta
   acción no se puede deshacer. ¿Continuar?» (US6-3). Si se cancela, no cambia nada.
7. **Sustitución**: el documento importado reemplaza al actual en una sola escritura.

**Mensaje de rechazo** (pasos 1 a 4): «Este fichero no es una copia de seguridad válida de
PresupuestosPro. Tus datos actuales no se han modificado.» Para el paso 3: «Esta copia se hizo
con una versión más nueva de PresupuestosPro. Actualiza la aplicación para poder importarla.»

## Compatibilidad futura

- Si una versión futura cambia el formato, subirá `version` y deberá seguir importando las
  copias con `version: 1`.
- No se guardan en la copia datos que no estén en [data-model.md](../data-model.md).
