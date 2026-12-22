# CamsLog — Wireframes

Wireframes móviles editables de las 9 pantallas de CamsLog, sobre un lienzo de 390 × 884 px (mobile). Sirven como referencia visual de alto fidelidad para la implementación de la PWA descrita en la documentación de `docs/`.

El contenido de las pantallas está en inglés, ya que la aplicación tiene inglés como idioma por defecto. El panel del editor está en español, igual que el resto de la documentación.

## Cómo abrirlos

No requieren build ni servidor: abrí cualquier archivo HTML en un navegador.

- `index.html` — editor completo con las 9 pantallas y selector de pantalla. **Punto de entrada principal.**
- `<pantalla>.html` — editor independiente con una sola pantalla, mismo entorno gráfico.

Tailwind y Google Fonts se cargan desde CDN, igual que en los diseños originales, por lo que la primera apertura requiere conexión a internet.

## Inventario de pantallas

| Archivo | Pantalla | Documento relacionado |
| --- | --- | --- |
| `home_train.html` | Home / Train (rutina activa, entrenamiento pausado, selector de gimnasio, rutinas, entrenamiento libre) | `03-user-flow.md`, `04-data-architecture.md` |
| `routines.html` | Rutinas y carpetas (fechas de creación, ejercicios, warm-ups, descanso, iniciar) | `02-requirements.md` §3, §13, §17 |
| `exercise_catalog.html` | Catálogo de ejercicios (buscador, filtros por músculo, favoritos, estado offline) | `02-requirements.md` §2 |
| `exercise_detail.html` | Detalle de ejercicio (foto/poster, video online, notas permanentes, estadísticas, agregar a rutina) | `02-requirements.md` §2, §10, §11 |
| `active_workout.html` | Entrenamiento activo (timer, descanso, series kg/lb, warm-up, notas temporales, checkpoint) | `02-requirements.md` §1, §4–§9 |
| `create_routine.html` | Crear/editar rutina (nombre, carpeta, ejercicios, orden, series, peso aproximado, descanso) | `02-requirements.md` §3 |
| `history.html` | Historial y estadísticas (peso corporal, 1RM, resumen de entrenamientos, récords, edición) | `02-requirements.md` §13, §14, §18–§20 |
| `workout_summary.html` | Resumen al finalizar (totales, récords, encuesta de cierre) | `02-requirements.md` §24 |
| `settings.html` | Ajustes (unidades, descanso por defecto, apariencia, idioma, import/export) | `02-requirements.md` §7, §8, §18–§23, §25; `03-user-flow.md` |

## Alineación con la documentación

Los wireframes respetan las decisiones vigentes de `docs/`:

- **Sin onboarding**: no hay pantalla inicial de configuración. Los valores por defecto (inglés, modo oscuro, kg/cm) se reflejan en `settings.html`.
- **Import/Export solo en Settings**: la carga y el respaldo de datos viven en la sección de ajustes, no en la navegación principal.
- **Checkpoints de sesión**: `active_workout.html` indica el autoguardado cada 5 minutos y `home_train.html` muestra el estado del checkpoint del entrenamiento pausado.
- **Pesos mixtos**: `active_workout.html` permite alternar la unidad por serie y muestra la suma final en kg.
- **Encuesta de fin de entrenamiento**: `workout_summary.html` incluye sueño, energía, sensación posterior y notas finales.
- **Estadísticas editables**: `history.html` expone una acción de edición por entrenamiento.

## Convenciones de diseño

- **Lienzo**: mobile, 390 × 884 px.
- **Tema**: los wireframes representan el tema oscuro (valor por defecto); los tokens de tema claro existen en la configuración de Tailwind.
- **Design tokens**: colores, tipografía (`Space Grotesk`, `Plus Jakarta Sans`, `IBM Plex Mono`), radios y espaciados definidos en la configuración de Tailwind dentro de cada HTML.
- **Componentes**: bloques etiquetados con `data-component-id`, `data-component-type` y `data-component-variant`; textos con `data-design-text-token`.

## Archivos

- `index.html` — editor con las 9 pantallas.
- `<pantalla>.html` — editores independientes por pantalla.
- `editor.css` / `editor.js` — entorno del editor (vanilla JS, sin build). Selectores prefijados con `wf-` para evitar colisiones con Tailwind.
- `images/` — recursos utilizados en `exercise_detail`.

## Flujo de edición

1. Clic en **Editar** para activar el modo de edición.
2. Clic en cualquier texto del lienzo del teléfono y escribí. `Enter` confirma, `Esc` sale.
3. Clic en un bloque o texto para seleccionarlo. Desde el inspector se puede:
   - cambiar color de fondo y de texto,
   - ajustar radio, padding, gap, tamaño de fuente y opacidad,
   - subir/bajar, duplicar, eliminar o limpiar estilos inline,
   - navegar la jerarquía con las fichas de ruta.
4. Los cambios se autoguardan en `localStorage` (también se combinan entre pantallas independientes). **Reiniciar pantalla** restaura el diseño original de la pantalla activa.
5. **Exportar HTML** descarga la pantalla actual; **Exportar todas** descarga un único HTML con todas apiladas.

Atajos: `Ctrl/⌘+Z` deshacer, `Ctrl/⌘+S` guardar ahora, `Esc` deseleccionar.

## Notas

- Las ediciones se guardan por navegador/origen; no se escriben en los archivos fuente salvo que se exporten.
- El chrome `sticky`/`fixed` de las pantallas originales queda contenido dentro del marco del teléfono al previsualizar, para que cada pantalla sea autocontenida.
- La lista de pantallas y **Exportar todas** se ocultan en los archivos de pantalla única.
