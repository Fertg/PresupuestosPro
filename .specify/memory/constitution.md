<!--
Sync Impact Report
- Versión: (plantilla sin rellenar) → 1.0.0
- Principios definidos:
  I. Simplicidad ante todo
  II. Español de España y euro
  III. Cero alcance fantasma
  IV. Verificable por una persona no técnica
  V. Respeto por los datos del usuario
- Secciones añadidas: Alcance de la versión 1, Flujo de trabajo
- Secciones eliminadas: ninguna
- TODOs pendientes: ninguno
-->

# Constitución de PresupuestosPro

PresupuestosPro es una herramienta web para que los freelancers generen presupuestos en PDF.

## Principios fundamentales

### I. Simplicidad ante todo

- Ante dos soluciones que resuelven lo mismo, se elige SIEMPRE la más simple.
- Esta es una versión 1: NO se añade complejidad "por si acaso" (capas, configuraciones,
  abstracciones o dependencias que hoy no hacen falta).
- Cualquier complejidad extra DEBE justificarse por escrito en el plan.

**Por qué**: un producto pequeño y fácil de entender se termina antes y se cambia mejor.

### II. Español de España y euro

- Todo lo que ve el usuario (pantallas, mensajes, errores y PDF) está en español de España.
- La única moneda es el euro (€), con el formato habitual en España: `1.234,56 €`.

**Por qué**: el producto está pensado para freelancers del mercado español.

### III. Cero alcance fantasma

- NO se implementa ninguna funcionalidad que no esté escrita en la spec.
- Si surge una idea nueva, se anota y se propone; no se construye hasta que entre en la spec.

**Por qué**: evita trabajo no pedido y mantiene el producto bajo control.

### IV. Verificable por una persona no técnica

- Cada criterio de éxito DEBE poder comprobarse usando la app, sin leer código.
- Los criterios se redactan como acciones y resultados visibles
  (por ejemplo: "relleno el formulario, pulso Descargar y obtengo un PDF con el total").

**Por qué**: quien decide si algo está terminado no tiene por qué ser programador.

### V. Respeto por los datos del usuario

- Solo se piden los datos imprescindibles para generar el presupuesto.
- NUNCA se escriben claves, contraseñas ni secretos en el código ni en el repositorio.

**Por qué**: menos datos significa menos riesgo, y los secretos en el código acaban filtrándose.

## Alcance de la versión 1

- El objetivo es uno: que un freelancer cree un presupuesto y lo descargue en PDF.
- Todo lo que no sirva a ese objetivo queda fuera, salvo que la spec diga lo contrario.

## Flujo de trabajo

- Orden de trabajo: spec → plan → tareas → implementación.
- Antes de dar algo por terminado, se revisa que cumple los cinco principios.
- Las ideas que no están en la spec se guardan como propuestas, no como código.

## Gobernanza

- Esta constitución manda sobre cualquier otra práctica del proyecto.
- Para cambiarla: se escribe el cambio, se explica el motivo y se actualiza la versión.
- Versionado: MAYOR si se quita o redefine un principio; MENOR si se añade uno o se amplía;
  PARCHE si solo se aclara la redacción.
- Cada plan y cada revisión DEBEN comprobar que se cumplen estos principios.

**Version**: 1.0.0 | **Ratified**: 2026-09-16 | **Last Amended**: 2026-09-16
