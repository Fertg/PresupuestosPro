# 📄 PresupuestosPro

**Presupuestos con tu marca, en PDF, en menos de 5 minutos.**
Una web para que un freelancer español cree presupuestos profesionales con su logo y sus datos,
vea los importes calculados al momento y los descargue en PDF, sin Excel ni plantillas.

🔗 **Demo:** https://fertg.github.io/PresupuestosPro/web/

> Construido con **Desarrollo Guiado por Especificaciones (SDD)** usando
> [Spec Kit](https://github.com/github/spec-kit) y Claude Code: primero se escribe *qué* hay que
> construir y *por qué*, y el código sale de ahí, no al revés.

---

## Cómo se construyó (SDD)

Todo el rastro del proceso está en el repositorio, en [`specs/`](specs) y [`.specify/`](.specify):

```
Constitución ─► Especificación ─► Aclaraciones ─► Plan ─► Tareas ─► Implementación ─► Tests
```

| Paso | Qué se hizo | Dónde verlo |
|------|-------------|-------------|
| **1. Constitución** | 5 principios que mandan sobre todo lo demás: simplicidad ante todo, español de España y euro, *cero alcance fantasma*, verificable por una persona no técnica y respeto por los datos del usuario | [`constitution.md`](.specify/memory/constitution.md) |
| **2. Especificación** | Historias de usuario priorizadas (P1…P6), con criterios de aceptación y requisitos funcionales numerados. Sin hablar de tecnología | [`spec.md`](specs/001-presupuestos-pdf-freelance/spec.md) |
| **3. Aclaraciones** | Preguntas sobre los casos dudosos, respondidas antes de diseñar (p. ej. qué datos del emisor muestra un presupuesto antiguo si cambias tu perfil) | sección *Clarifications* de la spec |
| **4. Plan e investigación** | Decisiones técnicas justificadas y alternativas descartadas, modelo de datos y contratos | [`plan.md`](specs/001-presupuestos-pdf-freelance/plan.md) · [`research.md`](specs/001-presupuestos-pdf-freelance/research.md) · [`data-model.md`](specs/001-presupuestos-pdf-freelance/data-model.md) · [`contracts/`](specs/001-presupuestos-pdf-freelance/contracts) |
| **5. Tareas** | Desglose en tareas pequeñas y ordenadas por historia de usuario | [`tasks.md`](specs/001-presupuestos-pdf-freelance/tasks.md) |
| **6. Implementación y tests** | Código generado tarea a tarea y revisado, con tests de la lógica de negocio | [`web/`](web) · [`tests/`](tests) |

### En números

| | Feature 001 · Presupuestos en PDF | Feature 002 · Inicio y rediseño visual |
|---|---|---|
| Historias de usuario | 6 | 4 |
| Requisitos funcionales | 34 | 26 |
| Tareas completadas | 51 de 52 | 26 de 27 |

**62 tests automáticos**, todos en verde.

La segunda funcionalidad ([`002-inicio-rediseno-visual`](specs/002-inicio-rediseno-visual)) muestra
cómo se evoluciona una app ya construida con SDD: nueva spec, mismo proceso y la condición explícita
de no romper nada de lo que ya funcionaba.

---

## Qué hace la app

- ✏️ **Crear presupuestos** con líneas, cantidades, IVA y retención de IRPF, con los totales al momento.
- 🎨 **Tu marca una sola vez**: nombre, NIF, contacto y logo, que salen en todos los PDF.
- 📚 **Catálogo de servicios** para no reescribir lo mismo en cada presupuesto.
- 👥 **Agenda de clientes**, tanto empresas como particulares.
- 📑 **Duplicar** un presupuesto anterior como punto de partida.
- 💾 **Copia de seguridad** descargable para llevarte tus datos a otro equipo.
- 📄 **PDF profesional** que pagina bien y nunca parte el cuadro de totales.

## Decisiones técnicas

- **Web estática**, sin servidor, sin registro y sin base de datos en la nube: se publica tal cual
  (aquí, en GitHub Pages).
- **Los datos no salen del dispositivo**: se guardan en IndexedDB del navegador.
- **Importes en céntimos enteros**, para que el total cuadre siempre al céntimo.
- **El PDF se genera en el navegador** con `pdfmake`.
- **HTML, CSS y JavaScript estándar** con módulos nativos: sin framework, sin compilación y con solo
  dos librerías, copiadas en [`web/vendor/`](web/vendor).
- **Diseño pensado primero para el móvil.**

## Probarlo en local

```bash
# Tests (Node 20+)
npm test

# App: sirve la carpeta web/ con cualquier servidor estático, por ejemplo:
npx serve web
```

## Estructura

```
.specify/        Constitución, plantillas y scripts de Spec Kit
specs/001-…      Spec, plan, investigación, modelo de datos, contratos y tareas de la v1
specs/002-…      Spec y tareas de la página de inicio y el rediseño visual
web/             La aplicación (index.html, js/logica, js/pantallas, estilos)
tests/           Tests de la lógica: cálculos, numeración, validación, copia de seguridad…
```

## Autor

Fernando Teodoro Guillén · [LinkedIn](https://www.linkedin.com/in/fernando-teodoro-guillen) · [GitHub](https://github.com/Fertg)
