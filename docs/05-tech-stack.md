# Stack tecnológico

Este documento define el stack y las herramientas de CamsLog, en coherencia con la arquitectura local-first descrita en [`04-data-architecture.md`](./04-data-architecture.md), los requisitos de [`02-requirements.md`](./02-requirements.md) y el diseño de [`wireframes/`](./wireframes/README.md).

## Resumen

CamsLog es una **PWA (Progressive Web App) local-first**: React + TypeScript + Vite en el frontend, IndexedDB como fuente de verdad, Service Worker para offline y sin backend ni sincronización remota.

| Área | Tecnología | Motivo |
| --- | --- | --- |
| Lenguaje | **TypeScript** | Tipado estático del modelo de entidades, contratos de servicios y payloads de import/export. |
| UI | **React** | Componentización de pantallas, estado predecible y ecosistema maduro para PWA. |
| Build y dev server | **Vite** | Arranque rápido, HMR, build estático listo para hosting y soporte nativo de PWA. |
| PWA / offline | **vite-plugin-pwa** (Workbox) | Generación del Service Worker, precache del app shell y runtime caching del catálogo y posters. |
| Estilos | **Tailwind CSS** | Los wireframes ya usan Tailwind con tokens de diseño (colores, tipografía, radios, espaciados). |
| Persistencia local | **IndexedDB** vía **Dexie.js** | Almacenamiento estructurado, consultas por índices, transacciones y versionado de esquema. |
| Estado de aplicación | **Zustand** + servicios de dominio | Estado liviano y desacoplado de las reglas de negocio. |
| Navegación | **React Router** | Rutas anidadas para AppShell, pestañas y detalle de pantallas. |
| i18n | **i18next** + **react-i18next** | Inglés por defecto, cambio de idioma desde Ajustes y textos centralizados. |
| Fechas y formatos | **date-fns** + `Intl` | Cálculo de días transcurridos, duraciones y formatos localizados. |
| Validación | **Zod** | Validación de formularios, del esquema de importación y de la versión del paquete exportado. |
| Gráficos | **Recharts** | Progresión de ejercicios y evolución de medidas corporales. |
| Iconografía | **Material Symbols** | Set ya utilizado en los wireframes. |
| Catálogo de ejercicios | **MoveKit Exercise Database API** | API pública y gratuita, sin autenticación ni backend propio: ejercicios, grupos musculares, equipamiento, imágenes y videos. |
| Testing | **Vitest**, **React Testing Library**, **Playwright** | Unitarios de dominio, componentes y pruebas E2E incluyendo modo offline. |
| Calidad | **ESLint** + **Prettier** + **typescript-eslint** | Consistencia de código y reglas estrictas de TypeScript. |

## 1. Frontend

- **React** con componentes funcionales y hooks.
- **TypeScript** en modo `strict`: el modelo de entidades de `04-data-architecture.md` se define primero como tipos (`Exercise`, `Routine`, `WorkoutSession`, `WorkoutCheckpoint`, `Settings`, `ImportExportPackage`, etc.).
- **Vite** como bundler y dev server; build de producción estático (HTML/JS/CSS + Service Worker) desplegable en cualquier hosting estático.
- **React Router** para la navegación definida en el mapa de navegación: Home / Train, Rutinas, Catálogo, Historial y Ajustes.

## 2. PWA y modo offline

- **vite-plugin-pwa** con Workbox:
  - precache del app shell (HTML, JS, CSS, fuentes e íconos);
  - runtime caching del catálogo `exercises.json` y de los posters;
  - estrategia network-first para el catálogo y cache-first para posters.
- **Video (`preview`) fuera del precache**: los posters y metadatos se guardan; el video se reproduce solo online.
- El Service Worker se actualiza de forma controlada (prompt de nueva versión) para no interrumpir una sesión de entrenamiento activa.
- Instalación en el celular como PWA (manifest, iconos, `display: standalone`).

## 3. Datos locales

- **IndexedDB** como fuente de verdad mutable, accedido mediante **Dexie.js**.
- Stores alineados con el modelo de información: `routines`, `routineExercises`, `routineSetTemplates`, `routineFolders`, `gyms`, `workoutSessions`, `workoutExercises`, `workoutSets`, `workoutCheckpoints`, `workoutSurveys`, `records`, `exerciseSnapshots`, `favoriteExercises`, `exercisePermanentNotes`, `exerciseCatalog`, `people`, `weightHeightEntries`, `bodyMeasurements`, `settings`.
- Migraciones de esquema versionadas con Dexie.
- **Checkpoints**: `WorkoutCheckpoint` se escribe cada 5 minutos durante una sesión activa y permite restaurar el entrenamiento tras un cierre inesperado.

## 4. Dominio y servicios

Servicios desacoplados de React, con contrato tipado y testeables de forma aislada:

| Servicio | Responsabilidad |
| --- | --- |
| `RoutineService` | CRUD de carpetas, rutinas, ejercicios de rutina y plantillas de series; orden y fechas de creación. |
| `WorkoutSessionService` | Ciclo de vida de la sesión (active/paused/completed), series, notas temporales, modificaciones temporales, checkpoints y recuperación. |
| `ExerciseCatalogService` | Consume la API pública de [MoveKit Exercise Database](https://movekit-dev.github.io/exercise-database/) (ejercicios, grupos musculares, equipamiento, imágenes y videos), indexa el catálogo localmente y crea snapshots offline de favoritos y ejercicios de rutinas. |
| `StatsService` | Cálculo y recálculo de récords, progresión por ejercicio y resumen de entrenamientos. |
| `RestTimerService` | Timer basado en timestamp `endAt`, prioridad serie > ejercicio > global, alertas por vibración y sonido. |
| `UnitService` | Conversión y normalización kg/lb y cm/ft, mostrando siempre en la unidad preferida. |
| `ImportExportService` | Serialización del `ImportExportPackage`, validación con Zod, versión de esquema y merge por UUID. |
| `OneRepMaxService` | Cálculo de 1RM (fórmulas configurables) para la calculadora y las estadísticas. |

## 5. Estado y presentación

- **Zustand** para estado global liviano (sesión activa, preferencias, catálogo, estado de red) y estado local de React para formularios y UI.
- **Tailwind CSS** con los design tokens de los wireframes:
  - paleta de tema oscuro y claro;
  - tipografías `Space Grotesk`, `Plus Jakarta Sans` e `IBM Plex Mono`;
  - radios, espaciados y tokens semánticos (`surface`, `primary`, `accent`, `success`, `error`).
- Modo oscuro por defecto y conmutador en Ajustes.
- Componentes de UI accesibles (roles `radiogroup`, `tablist`, etiquetas `aria-label`, áreas táctiles de 44/48 px), consistentes con los wireframes.
- `i18next` con inglés como idioma por defecto y recursos organizados por namespace.

## 6. Capa de plataforma del navegador

- **Vibration API** y audio para las alertas de fin de descanso.
- **Timestamp `endAt`** en lugar de contadores en memoria, para sobrevivir al throttling de la PWA en segundo plano.
- **`navigator.onLine` y eventos `online`/`offline`** para el indicador de estado offline.
- **`localStorage`** solo para preferencias mínimas de UI no críticas; los datos de dominio viven en IndexedDB.

## 7. Testing y calidad

- **Vitest** para servicios de dominio, conversiones de unidades, rest timer, récords y checkpoints.
- **React Testing Library** para pantallas y flujos de componentes.
- **fake-indexeddb** para probar la capa de datos sin navegador.
- **Playwright** para E2E: entrenamiento activo, pausa/recuperación, uso offline y exportación/importación.
- **ESLint + Prettier + typescript-eslint** en CI local (lint, typecheck, test, build).

## 8. Estructura de carpetas sugerida

```text
src/
├─ app/                  # entrada, router, providers, AppShell
├─ presentation/         # pantallas, componentes, hooks de UI
├─ domain/               # entidades, tipos, value objects, reglas
├─ services/             # RoutineService, WorkoutSessionService, etc.
├─ data/                 # IndexedDB (Dexie), migraciones, repositorios
├─ pwa/                  # manifest, registro del Service Worker, estrategias de caché
├─ i18n/                 # configuración y recursos por idioma
└─ styles/               # Tailwind y tokens de diseño
```

## 9. Restricciones y decisiones

- **Sin backend ni sincronización remota**: backup y traslado mediante export/import JSON versionado.
- **El catálogo se consume online desde MoveKit Exercise Database**: API pública, gratuita y sin autenticación, adecuada para una app solo front-end. Sin conexión solo están disponibles los ejercicios favoritos o agregados a rutinas (snapshots) y los ya cacheados.
- **Video no offline**: se muestra poster y aviso cuando no hay conexión.
- **Los pesos y medidas se normalizan a kg y cm** en persistencia; la conversión ocurre solo en presentación.
- **Despliegue estático**: la PWA se publica en un hosting estático con HTTPS (requisito para Service Worker e instalación).
- **Sin dependencias de pago ni servicios propietarios** para preservar el objetivo de una app propia, sostenible y sin limitaciones. La única integración externa es la API gratuita de MoveKit Exercise Database.
