# Problema, objetivo y criterios de éxito

## Contexto y problema

Actualmente existen numerosas aplicaciones para registrar entrenamientos de gimnasio. Algunas ofrecen funcionalidades interesantes, pero en general presentan un nivel de limitación alto: funcionalidades incompletas, restricciones de uso, falta de personalización o dependencia de servicios externos que condicionan la experiencia.

En la práctica, ninguna de las aplicaciones disponibles reúne todas las necesidades reales de seguimiento de entrenamiento, progresión y gestión de rutinas sin imponer limitaciones importantes.

## Objetivo

Desarrollar una aplicación propia (CamsLog) que reúna todas las funcionalidades deseadas provenientes de distintas aplicaciones, sin las limitaciones mencionadas.

La aplicación será una **PWA (Progressive Web App)**, pensada para funcionar sin conexión a internet. El diseño sigue un enfoque **offline-first**:

- El catálogo de ejercicios y sus recursos (grupos musculares, equipamiento, imágenes y videos) se consumen desde la API pública de [MoveKit Exercise Database](https://movekit-dev.github.io/exercise-database/), una fuente gratuita y sin autenticación, apta para una aplicación puramente front-end. La consulta inicial y actualización requieren conexión a internet.
- Cuando un ejercicio se marca como favorito o se incorpora a una rutina, su información se almacena localmente y queda disponible de forma offline.
- Las rutinas, los entrenamientos, las medidas, los pesos, las notas y los ajustes se guardan localmente en el dispositivo, de modo que el uso diario no dependa de la conectividad.

## Criterios de éxito

El proyecto se considerará exitoso cuando cumpla con los siguientes criterios:

1. **Uso móvil sin inconvenientes**: la aplicación funciona de manera estable y fluida en el celular, tanto con conexión como sin ella, durante más de un año de uso continuo.
2. **Cobertura funcional completa**: incluye todas las funcionalidades definidas en los requisitos, sin limitaciones impuestas por el diseño.
3. **Confiabilidad de los datos**: la información del usuario se conserva íntegra entre sesiones, recargas y cierres de la aplicación, y dispone de mecanismos de importación y exportación para respaldo.
4. **Experiencia offline real**: el entrenamiento, las rutinas favoritas y los datos personales están disponibles sin internet.
5. **Aprendizaje**: el desarrollo sirve como instancia de aprendizaje técnico en el diseño y construcción de una PWA local-first.
6. **Valor a largo plazo**: la aplicación resulta útil, sostenible y mantenible por el propio usuario sin depender de terceros.
