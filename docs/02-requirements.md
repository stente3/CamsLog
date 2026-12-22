# Requisitos e historias de usuario

Este documento define las historias de usuario priorizadas para CamsLog. Cada historia describe una capacidad que la aplicación debe ofrecer al usuario durante el entrenamiento, la gestión de rutinas, el seguimiento de estadísticas y la configuración general.

## Fuente de datos de ejercicios

Los ejercicios, sus grupos musculares, equipamiento, imágenes y videos provienen de la API pública de [MoveKit Exercise Database](https://movekit-dev.github.io/exercise-database/): gratuita, sin API key ni backend propio. Los datos consultados se almacenan localmente cuando el ejercicio se marca como favorito o se agrega a una rutina (ver requisitos 2 y 6).

---

## Organización

Las historias se agrupan por área funcional:

1. Entrenamiento en curso
2. Catálogo de ejercicios
3. Rutinas
4. Sesión de entrenamiento resiliente
5. Gestión de series
6. Uso offline
7. Descanso configurable
8. Alertas de fin de descanso
9. Notas por ejercicio
10. Multimedia del ejercicio
11. Estadísticas del ejercicio
12. Historial de entrenamientos
13. Organización de rutinas
14. Gimnasio
15. Calculadora de 1RM
16. Seguimiento corporal
17. Fechas de creación
18. Apariencia
19. Unidades de medida
20. Idioma
21. Encuesta de fin de entrenamiento
22. Importación y exportación

---

## 1. Entrenamiento en curso

El usuario debe poder, mientras entrena:

- Ver el tiempo transcurrido de la sesión.
- Registrar el peso en kilogramos o libras.
- Ingresar pesos mixtos: algunos en libras y otros en kilogramos, obteniendo una suma final en kilogramos.
- Agregar series de calentamiento (warm-up).
- Modificar un ejercicio de forma temporal para la sesión actual, sin alterar la rutina.

## 2. Catálogo de ejercicios

El usuario debe poder consultar un catálogo amplio de ejercicios:

- Buscar ejercicios por nombre o término.
- Filtrar ejercicios por músculo.
- Marcar ejercicios como favoritos.
- Disponer offline de todos los ejercicios agregados a una rutina: al incorporarlos, pasan a favoritos y su información se almacena localmente.

## 3. Rutinas

El usuario debe poder crear y editar rutinas:

- Definir el número de repeticiones por serie.
- Definir un peso aproximado.
- Agregar series de calentamiento (warm-up).
- Configurar el tiempo de descanso entre series.
- Reordenar los ejercicios dentro de la rutina.

## 4. Sesión de entrenamiento resiliente

El usuario debe poder pausar y reanudar un entrenamiento en curso sin perder el progreso si recarga o cierra la aplicación.

## 5. Gestión de series durante el entrenamiento

El usuario debe poder, durante una sesión activa:

- Saltar una serie.
- Editar una serie.
- Eliminar una serie.

## 6. Uso offline

El usuario debe poder utilizar la aplicación sin conexión a internet para entrenar, acceder a sus rutinas y consultar los ejercicios almacenados localmente.

## 7. Descanso configurable

El usuario debe poder configurar el tiempo de descanso por defecto. Este valor puede sobrescribirse por ejercicio de forma individual, y la configuración del ejercicio tiene prioridad sobre el valor global.

## 8. Alertas de fin de descanso

La aplicación debe notificar el final del tiempo de descanso mediante vibración y/o sonido, según la preferencia del usuario.

## 9. Notas por ejercicio

El usuario debe poder registrar:

- Notas temporales por ejercicio, válidas únicamente para la sesión actual.
- Notas permanentes por ejercicio, conservadas entre sesiones.

## 10. Multimedia del ejercicio

El usuario debe poder visualizar:

- La foto del ejercicio (obtenida de MoveKit Exercise Database y almacenada offline al guardar el ejercicio).
- El video del ejercicio (obtenido de MoveKit Exercise Database; requiere conexión a internet).

## 11. Estadísticas del ejercicio

El usuario debe poder:

- Ver la progresión de un ejercicio a lo largo del tiempo.
- Editar estadísticas de entrenamientos previos.

## 12. Historial de entrenamientos

El usuario debe poder ver un resumen (preview) de los entrenamientos anteriores con:

- La duración total.
- Los ejercicios realizados.
- Los días transcurridos desde el entrenamiento.
- La identificación de si hubo o no récords.

## 13. Organización de rutinas

El usuario debe poder agrupar rutinas en carpetas.

## 14. Gimnasio

El usuario debe poder indicar en qué gimnasio realiza el entrenamiento, ya que los pesos disponibles varían entre gimnasios.

## 15. Calculadora de 1RM

El usuario debe disponer de una calculadora de 1 Rep Max.

## 16. Seguimiento corporal

El usuario debe poder:

- Registrar peso y altura para diferentes fechas y para diferentes personas.
- Registrar medidas corporales de distintas partes del cuerpo.

## 17. Fechas de creación

El usuario debe poder ver la fecha de creación de cada carpeta y de cada rutina.

## 18. Apariencia

La aplicación debe ofrecer modo oscuro.

## 19. Unidades de medida

La aplicación debe soportar diferentes sistemas de unidades: kilogramos/centímetros y libras/pies.

## 20. Idioma

La aplicación debe estar disponible en inglés como idioma por defecto.

## 21. Encuesta de fin de entrenamiento

Al finalizar un entrenamiento, el usuario debe poder responder:

- ¿Cómo dormí?
- ¿Cómo me sentí de energía en el entreno?
- ¿Cómo me siento después de entrenar?
- Notas finales.

## 22. Importación y exportación

El usuario debe poder importar y exportar:

- Rutinas.
- Entrenamientos previos.
- Medidas.
- Pesos.
