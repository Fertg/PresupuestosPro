# Specification Quality Checklist: PresupuestosPro v0 — Presupuestos con marca propia en PDF

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-09-22
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Alineación con la constitución (v1.0.0)

- [x] **I. Simplicidad ante todo** — se ha elegido la opción más simple en IVA fijo al 21 %, numeración inmutable y ausencia de estados de presupuesto.
- [x] **II. Español de España y euro** — FR-032 y SC-012 lo exigen de forma comprobable.
- [x] **III. Cero alcance fantasma** — todo RF nace de la descripción o de una decisión tomada por el usuario; el resto está en «Out of Scope».
- [x] **IV. Verificable por una persona no técnica** — los 12 criterios de éxito se comprueban usando la app, con importes concretos.
- [x] **V. Respeto por los datos del usuario** — FR-029 y FR-030: solo datos imprescindibles, sin cuentas, sin nube, sin secretos.

## Ambigüedades resueltas con el usuario (2026-09-22)

| # | Ambigüedad del borrador | Decisión |
|---|---|---|
| 1 | HU3 («eligiendo el cliente») frente a RF3 («indicando los datos»), sin RF de gestión de clientes | Agenda de clientes guardada (FR-008 a FR-010, US4) |
| 2 | «IVA = base × 21 % (tipo por defecto)»: ¿fijo o modificable? | Fijo al 21 %, no configurable (FR-015) |
| 3 | RF9 permitía editar «antes de generar el PDF»: ¿y después? | Siempre editable y duplicable (FR-011, US5) |
| 4 | CA7 exigía persistencia sin nube: riesgo de pérdida total | Exportar/importar copia de seguridad (FR-031, US6) |
| 5 | RF7 no decía cuándo se asigna el número ni si es editable | Al guardar por primera vez, automático e inmutable (FR-023, FR-024) |
| 6 | RF5 no decía dónde se decide el 15 % o el 7 % | Por defecto en el perfil, ajustable por presupuesto (FR-002) |
| 7 | RF10 no contemplaba texto libre en el PDF | Campo de notas por presupuesto (FR-022, FR-027) |
| 8 | La v0 no mencionaba móvil ni tablet (la versión anterior sí) | Diseño adaptable sin sincronización entre dispositivos (FR-033) |

## Notes

- Validación superada en la primera iteración: no quedan marcadores [NEEDS CLARIFICATION] ni elementos pendientes.
- Los puntos recogidos en «Assumptions» del spec son decisiones por defecto, no ambigüedades abiertas. Se pueden revisar antes de `/speckit-plan` sin reescribir la especificación.
- Punto de atención para el plan: el ejemplo de referencia de la sección de criterios de éxito (2.000,00 € de base) debe cuadrar al céntimo; conviene que sea uno de los primeros casos de prueba.
