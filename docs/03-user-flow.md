# Flujo del usuario

Este documento describe el recorrido principal del usuario dentro de CamsLog: desde la apertura de la aplicación hasta la finalización de un entrenamiento, la gestión de rutinas, la consulta de estadísticas y la configuración.

## Consideraciones generales

La aplicación aplica valores por defecto al primer arranque, de modo que no existe una pantalla inicial de onboarding ni configuración obligatoria:

- Idioma: inglés.
- Tema: modo oscuro.
- Sistema de unidades: métrico (kg/cm).
- Descanso por defecto: definido por la aplicación.

La carga de datos externa (importación) se realiza únicamente desde la sección **Configuración**.

## Diagrama de flujo

```mermaid
flowchart TD
    A([Abrir aplicación]) --> B["Cargar datos locales y preferencias<br/>(defaults: inglés, modo oscuro, kg/cm)"]

    B --> C{¿Hay conexión a internet?}
    C -->|Sí| D["Pantalla principal"]
    C -->|No| E["Modo offline: rutinas, favoritos y datos locales"]
    E --> D

    D --> F{¿Qué desea hacer el usuario?}

    F -->|Entrenar| G["Seleccionar rutina o entrenamiento libre"]
    F -->|Explorar catálogo| H["Catálogo de ejercicios"]
    F -->|Gestionar rutinas| I["Rutinas y carpetas"]
    F -->|Historial y estadísticas| J["Entrenamientos previos y estadísticas"]
    F -->|Configuración| K["Ajustes y gestión de datos"]

    %% Catálogo de ejercicios
    H --> H1["Buscar ejercicio / filtrar por músculo"]
    H1 --> H2["Ver foto, video, favoritos, notas permanentes y estadísticas"]
    H2 --> H3{¿Agregar a una rutina?}
    H3 -->|Sí| H4["Agregar a rutina<br/>(queda en favoritos y disponible offline)"]
    H3 -->|No| H1
    H4 --> I

    %% Rutinas
    I --> I1["Crear o editar rutina:<br/>reps, peso aproximado, warm-ups, descanso y orden"]
    I1 --> I2["Agrupar rutinas en carpetas<br/>y ver fecha de creación"]
    I2 --> I3{¿Iniciar entrenamiento?}
    I3 -->|Sí| G
    I3 -->|No| D

    %% Entrenamiento
    G --> M["Seleccionar gimnasio (opcional) y confirmar rutina"]
    M --> N["Iniciar entrenamiento y mostrar tiempo transcurrido"]
    N --> O{¿Pausar?}
    O -->|Sí| P["Pausar y guardar estado local"]
    P --> Q["Reanudar o cerrar/recargar la aplicación"]
    Q --> R["Restaurar entrenamiento en curso"]
    R --> N

    O -->|No| S["Ejecutar serie o ejercicio"]
    S --> T["Registrar peso (kg/lb), warm-up, reps y notas temporales"]
    T --> U{¿Modificar ejercicio temporalmente?}
    U -->|Sí| V["Editar ejercicio solo para esta sesión"]
    U -->|No| W{¿Saltar, editar o eliminar serie?}
    V --> W
    W -->|Sí| X["Aplicar cambio en la serie actual"]
    W -->|No| Y["Finalizar serie"]
    X --> Y

    Y --> Z["Iniciar descanso<br/>(por ejercicio o por defecto)"]
    Z --> AA["Vibrar y/o sonar al finalizar el descanso"]
    AA --> AB{¿Quedan series o ejercicios?}
    AB -->|Sí| S
    AB -->|No| AC["Finalizar entrenamiento"]

    AC --> AD["Responder encuesta: sueño, energía, sensación y notas finales"]
    AD --> AE["Guardar entrenamiento: duración, ejercicios, récords y notas"]
    AE --> AF["Actualizar estadísticas e historial"]
    AF --> D

    %% Historial y estadísticas
    J --> J1["Ver resumen: duración total, ejercicios, días transcurridos y récords"]
    J1 --> J2["Ver progresión y editar estadísticas previas"]
    J2 --> J3["Registrar peso/altura por fecha y persona,<br/>medidas corporales y calculadora de 1RM"]
    J3 --> D

    %% Configuración
    K --> K1["Configurar descanso por defecto<br/>(el descanso por ejercicio tiene prioridad)"]
    K1 --> K2["Ajustar idioma, unidades, tema, vibración y sonido"]
    K2 --> K3["Importar y exportar datos:<br/>rutinas, entrenamientos, medidas y pesos"]
    K3 --> D
```
