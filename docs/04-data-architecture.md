# Arquitectura de los datos

Mapa Arquitectónico de la Información para CamsLog, una PWA React local-first sin backend.

**Idea central:** IndexedDB es la fuente de verdad de los datos mutables del usuario; la API pública de [MoveKit Exercise Database](https://movekit-dev.github.io/exercise-database/) solo alimenta el catálogo de ejercicios (metadatos, grupos musculares, imágenes y videos); Cache Storage y el Service Worker garantizan el funcionamiento offline; y el video `preview` no se cachea.

## 1. Principios rectores

1. **Local-first**: rutinas, entrenamientos, medidas, pesos, notas, ajustes y estadísticas viven en IndexedDB.
2. **Catálogo online-first, uso offline**: el catálogo completo se obtiene de la API pública de [MoveKit Exercise Database](https://movekit-dev.github.io/exercise-database/), gratuita y sin autenticación. De allí provienen los metadatos de cada ejercicio, los grupos musculares que involucra, el equipamiento, las imágenes y los videos. Los ejercicios favoritos o agregados a rutinas se guardan como snapshot offline.
3. **Sin backend**: no hay sincronización remota. Import/export es el mecanismo de backup y traslado.
4. **Sesión de entrenamiento resiliente**: cada cambio se persiste de forma inmediata y, adicionalmente, durante un entrenamiento activo se genera una captura (checkpoint) automática cada 5 minutos. Si ocurre un error, cierre inesperado o recarga, la aplicación puede recuperar el estado del entrenamiento a partir del último checkpoint.
5. **Unidades canónicas + presentación**: los pesos se guardan normalizados a kilogramos y las medidas a centímetros/kilogramos, junto con la unidad original y la preferencia de visualización (kg/cm o lb/ft).
6. **Video no offline**: se cachean poster y metadatos; `preview`/video solo están disponibles online.

## 2. Capas arquitectónicas

| Capa | Responsabilidad | Componentes |
| --- | --- | --- |
| Presentación | Pantallas, navegación, formularios, modo oscuro, i18n | AppShell, Router, BottomTabs, Modales, Temas |
| Dominio/Aplicación | Reglas de negocio: rutinas, series, descanso, récords, conversión | RoutineService, WorkoutSessionService, StatsService, RestTimerService, UnitService |
| Datos locales | Persistencia mutable, consultas y checkpoints de sesión | IndexedDB: `routines`, `workoutSessions`, `workoutCheckpoints`, `settings`, etc. |
| Caché PWA | App shell, catálogo, posters | Service Worker, Cache Storage, índice del catálogo en IndexedDB |
| Integración externa | Descarga del catálogo y sus recursos | ExerciseCatalogService → MoveKit Exercise Database API (pública y gratuita) |
| Import/Export | Backup y restauración versionados | ImportExportService, validador de esquema |

## 3. Modelo de información: entidades principales

| Entidad | Campos clave | Relación/Notas |
| --- | --- | --- |
| `Exercise` | `id`, `slug`, `name`, `aliases`, `primaryMuscles`, `secondaryMuscles`, `equipment`, `difficulty`, `poster`, `preview`, `url`, `met`, `mechanic`, `forceType`, `isUnilateral` | Viene de la API de MoveKit Exercise Database; se guarda snapshot al marcar favorito o agregar a una rutina |
| `ExerciseSnapshot` | `exerciseId`, metadatos necesarios, `posterUrl`, `previewUrl`, `cachedAt` | Permite uso offline sin depender del catálogo completo |
| `FavoriteExercise` | `exerciseId`, `addedAt` | Favorito → snapshot + poster offline |
| `ExercisePermanentNote` | `exerciseId`, `note`, `updatedAt` | Nota permanente por ejercicio |
| `RoutineFolder` | `id`, `name`, `createdAt` | Agrupa rutinas |
| `Routine` | `id`, `folderId?`, `name`, `createdAt`, `updatedAt` | Plantilla de entrenamiento |
| `RoutineExercise` | `id`, `routineId`, `exerciseId`, `order`, `restSeconds?`, `warmUpSets`, `targetReps`, `approxWeight`, `notes?` | Descanso por ejercicio con prioridad sobre el valor por defecto |
| `RoutineSetTemplate` | `id`, `routineExerciseId`, `type: warmup/working`, `reps`, `approxWeight`, `restSeconds?`, `order` | Series de la plantilla |
| `Gym` | `id`, `name`, `notes?` | Los pesos varían según el gimnasio |
| `WorkoutSession` | `id`, `routineId?`, `gymId?`, `startedAt`, `endedAt?`, `status: active/paused/completed`, `durationSeconds`, `surveyId?` | Entrenamiento real |
| `WorkoutCheckpoint` | `id`, `sessionId`, `createdAt`, `trigger: periodic/recovery/manual`, `payload` | Captura temporal del estado completo de la sesión activa; se genera automáticamente cada 5 minutos y en puntos clave |
| `WorkoutExercise` | `id`, `sessionId`, `exerciseId`, `order`, `temporaryOverride?`, `temporaryNote?` | La modificación temporal aplica solo a la sesión actual |
| `WorkoutSet` | `id`, `workoutExerciseId`, `order`, `type`, `reps`, `weightValue`, `weightUnit`, `weightKg`, `restSeconds?`, `status: pending/done/skipped/deleted`, `completedAt?` | Permite sumar lbs y kg y normalizar el total a kg |
| `WorkoutSurvey` | `id`, `sessionId`, `sleep`, `energy`, `postFeeling`, `finalNotes` | Encuesta al finalizar el entrenamiento |
| `Record` | `id`, `exerciseId`, `sessionId`, `type`, `value`, `unit`, `achievedAt` | Puede derivarse y cachearse; se recalcula al editar estadísticas |
| `Person` | `id`, `name` | Permite registrar pesos, altura y medidas de distintas personas |
| `WeightHeightEntry` | `id`, `personId`, `date`, `weightKg?`, `heightCm?`, `sourceUnit` | Registros por fecha y persona |
| `BodyMeasurement` | `id`, `personId`, `date`, `part`, `value`, `unit`, `valueCm?` | Medidas corporales |
| `Settings` | `language` (default `en`), `unitSystem: kg_cm/lb_ft`, `darkMode`, `defaultRestSeconds`, `vibration`, `sound` | Preferencias globales |
| `OneRepMaxCalculation` | `id?`, `exerciseId?`, `weight`, `reps`, `formula`, `result`, `createdAt` | Puede ser efímera o guardada |
| `ImportExportPackage` | `schemaVersion`, `exportedAt`, `routines`, `workouts`, `measurements`, `weights`, `settings?` | Backup JSON versionado |

### Relaciones clave

- `RoutineFolder 1—N Routine 1—N RoutineExercise 1—N RoutineSetTemplate`.
- `WorkoutSession 1—N WorkoutExercise 1—N WorkoutSet`.
- `WorkoutSession 1—N WorkoutCheckpoint`: cada sesión activa conserva checkpoints periódicos temporales.
- `WorkoutExercise` referencia `ExerciseSnapshot`/`Exercise`; `temporaryOverride` no modifica `RoutineExercise`.
- `FavoriteExercise` y `RoutineExercise` garantizan el snapshot offline del ejercicio.
- `Record` se deriva de `WorkoutSet`/`WorkoutSession`; si se editan estadísticas previas, se recalcula.

## 4. Mapa de navegación

```text
App
├─ Home / Entrenar
│  ├─ Entrenamiento activo → Reanudar
│  ├─ Seleccionar rutina
│  ├─ Entrenamiento libre
│  └─ Seleccionar gimnasio (opcional)
├─ Catálogo de ejercicios
│  ├─ Buscador
│  ├─ Filtro por músculo
│  ├─ Favoritos
│  └─ Detalle de ejercicio
│     ├─ Foto / poster
│     ├─ Video (online, no cacheado)
│     ├─ Notas permanentes
│     ├─ Estadísticas
│     └─ Agregar a rutina → queda favorito/offline
├─ Rutinas
│  ├─ Carpetas
│  ├─ Crear / editar rutina
│  │  ├─ Reps, peso aproximado, warm-ups
│  │  ├─ Descanso por serie o ejercicio
│  │  ├─ Orden de ejercicios
│  │  └─ Fecha de creación
│  └─ Iniciar entrenamiento
├─ Historial / Estadísticas
│  ├─ Resumen de entrenamientos
│  │  ├─ Duración total
│  │  ├─ Ejercicios
│  │  ├─ Días transcurridos
│  │  └─ Récords
│  ├─ Progresión por ejercicio
│  ├─ Edición de estadísticas previas
│  ├─ Peso / altura por fecha y persona
│  ├─ Medidas corporales
│  └─ Calculadora de 1RM
├─ Ajustes
│  ├─ Descanso por defecto
│  ├─ Unidades
│  ├─ Idioma
│  ├─ Modo oscuro
│  └─ Vibración / sonido
└─ Importar / Exportar
   ├─ Rutinas
   ├─ Entrenamientos previos
   ├─ Medidas
   └─ Pesos
```

## 5. Pantallas y datos que consumen

| Pantalla | Datos principales | Acciones |
| --- | --- | --- |
| Home | `WorkoutSession active`, rutinas recientes | Entrenar, reanudar, entrenamiento libre |
| Sesión de entrenamiento | `WorkoutSession`, `WorkoutExercise`, `WorkoutSet`, `Gym`, `WorkoutCheckpoint` | Pausar, reanudar, agregar peso kg/lb, warm-up, saltar/editar/eliminar serie, notas temporales, descanso |
| Catálogo | `Exercise`, favoritos | Buscar, filtrar, favoritear, agregar a rutina |
| Detalle de ejercicio | `ExerciseSnapshot`, notas permanentes, estadísticas | Ver foto/video, notas, estadísticas |
| Rutinas | `RoutineFolder`, `Routine`, `RoutineExercise` | Crear/editar, ordenar, agrupar, iniciar |
| Historial | `WorkoutSession`, `WorkoutExercise`, `WorkoutSet`, `Record` | Ver resumen, editar estadísticas previas |
| Estadísticas | `Record`, mediciones, pesos | Progresión, 1RM |
| Ajustes | `Settings` | Descanso por defecto, unidades, idioma, tema |
| Import/Export | `ImportExportPackage` | Exportar e importar con validación |

## 6. Flujos críticos y persistencia

### Crear rutina

1. El usuario crea una carpeta o rutina.
2. Agrega ejercicios desde el catálogo online o cacheado.
3. Al agregar un ejercicio, se guarda `ExerciseSnapshot` + poster y el ejercicio queda en favoritos.
4. Se guardan `RoutineExercise` y `RoutineSetTemplate`.
5. Todo se persiste en IndexedDB.

### Entrenar

1. Seleccionar rutina o entrenamiento libre; opcionalmente, seleccionar `Gym`.
2. Crear `WorkoutSession` con `status: active`.
3. Cada serie completada, omitida o editada actualiza `WorkoutSet` y se persiste de inmediato.
4. **Checkpoint automático**: mientras la sesión está activa, cada 5 minutos se guarda un `WorkoutCheckpoint` con el estado completo del entrenamiento (sesión, ejercicios, series, pesos, notas temporales, tiempo transcurrido y descanso en curso). También se genera un checkpoint al pausar y en transiciones relevantes.
5. Pausar → `status: paused`; al recargar, detectar la sesión activa o pausada y restaurarla a partir del estado más reciente (`WorkoutCheckpoint`).
6. **Recuperación ante errores**: si la aplicación se cierra de forma inesperada o falla durante una sesión activa, al volver a abrirla se detecta el checkpoint más reciente y se ofrece restaurar el entrenamiento desde ese punto.
7. Descanso: prioridad `WorkoutSet.restSeconds` > `RoutineExercise.restSeconds` > `Settings.defaultRestSeconds`.
8. El timer se basa en un timestamp `endAt` para sobrevivir al throttling de la PWA; al terminar, vibra y/o suena.
9. Finalizar → `WorkoutSurvey` → guardar duración, récords y estadísticas; al completar la sesión, los checkpoints temporales se eliminan.

### Offline

- El Service Worker precachea el app shell.
- Cache Storage guarda la respuesta del catálogo de MoveKit Exercise Database y los posters.
- IndexedDB guarda el catálogo indexado, snapshots, favoritos, rutinas, sesiones, checkpoints e historial.
- `preview`/video no se descarga; si no hay internet, se muestra el poster y un aviso.
- Si un ejercicio no está cacheado y no hay internet, no se puede agregar; se muestra un mensaje.

## 7. Reglas de negocio importantes

- **Pesos mixtos**: cada serie guarda `weightValue`, `weightUnit` y `weightKg`; la suma final se muestra en kg o en la unidad preferida.
- **Descanso**: valor por defecto global, override por ejercicio y override por serie si existe. Prioridad: serie > ejercicio > global.
- **Modificación temporal**: `WorkoutExercise.temporaryOverride` solo afecta a la sesión actual.
- **Notas**: temporales en `WorkoutExercise.temporaryNote`; permanentes en `ExercisePermanentNote`.
- **Récords**: se calculan al finalizar el entrenamiento y se recalculan si se editan estadísticas previas.
- **Gimnasio**: `WorkoutSession.gymId` permite comparar pesos por gimnasio.
- **Unidades**: idioma inglés por defecto; unidad preferida configurable; la conversión ocurre solo en la presentación.
- **Checkpoints de sesión**: durante un entrenamiento activo se guarda una captura completa cada 5 minutos; los checkpoints son temporales, se recuperan al reiniciar la aplicación y se descartan al finalizar la sesión.
- **Import/export**: JSON versionado; la importación valida el esquema y hace merge por UUID; la exportación incluye rutinas, entrenamientos, medidas, pesos y, opcionalmente, ajustes.

## 8. Decisión recomendada para el siguiente paso

Definir primero el **esquema TypeScript de entidades + stores de IndexedDB + contratos de servicios** (`RoutineService`, `WorkoutSessionService`, `ExerciseCatalogService`, `ImportExportService`). Luego especificar pantalla por pantalla con sus acciones y estados offline. Con eso el mapa de información queda implementable sin backend y con offline real.
