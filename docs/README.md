# Documentación de CamsLog

Esta carpeta reúne la documentación funcional, arquitectónica y visual del proyecto: qué problema resuelve, qué debe hacer, cómo se usa, cómo se estructuran sus datos y cómo lucen sus pantallas.

Es la base previa al código. Antes de implementar una funcionalidad, conviene revisar el archivo correspondiente y actualizarlo si cambia el alcance.

## Contenido

| Archivo | Qué contiene |
| --- | --- |
| [`01-problem-and-goals.md`](./01-problem-and-goals.md) | Definición del problema, el objetivo del proyecto y los criterios para considerarlo exitoso. |
| [`02-requirements.md`](./02-requirements.md) | Historias de usuario priorizadas: entrenamiento en curso, catálogo de ejercicios, rutinas, historial, estadísticas, ajustes e import/export. |
| [`03-user-flow.md`](./03-user-flow.md) | Flujo completo del usuario en formato diagrama (Mermaid) y las decisiones de arranque: valores por defecto sin onboarding y carga de datos solo desde "Configuración". |
| [`04-data-architecture.md`](./04-data-architecture.md) | Mapa arquitectónico de la información para una PWA React local-first: principios, capas, entidades, navegación, pantallas, flujos críticos, reglas de negocio y checkpoints de sesión. |
| [`05-tech-stack.md`](./05-tech-stack.md) | Stack tecnológico: React + TypeScript + Vite, PWA con vite-plugin-pwa, IndexedDB con Dexie, Zustand, Tailwind, i18next, Zod y estrategia de testing y despliegue. |
| [`wireframes/`](./wireframes/README.md) | Wireframes móviles editables (HTML) de las 9 pantallas de la aplicación, alineados con esta documentación. Ver [`wireframes/README.md`](./wireframes/README.md). |

## Orden de lectura sugerido

1. Problema y objetivo (`01`).
2. Requisitos (`02`).
3. Flujo del usuario (`03`).
4. Arquitectura de datos (`04`).
5. Stack tecnológico (`05`).
6. Wireframes (`wireframes/`).
