# Semana 1 · Plan inicial

Instantánea del documento Organización Yeray (27/12/2026). Los resultados de fórmulas se conservan como valores estáticos; la disponibilidad personal no se publica. No representa necesariamente el estado actual de las tareas.

Plan inicial de arranque — Semana 1 del sprint único

Referencia de la propuesta inicial. Consulta la pestaña Sprint único · 2 semanas para el reparto consolidado y la carga total.

Pareja: 0,5–1 h de trabajo compartido, incluidas en la tarea principal y añadidas a la carga del compañero. Revisión independiente: 15 min; 30 min en datos, BBDD, integración y privacidad.

Estimaciones de la propuesta inicial

| Persona | Tareas principales | Capacidad (h) | Principal (h) | Pareja (h) | Revisión (h) | Total (h) | Margen (h) | Cobertura cruzada |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Salma | Maquetación de extensión y pop-up | 8.0 | 6 | 1 | 0.5 | 7.5 | 0.5 | Sofía y Soraya conocen ambas interfaces |
| Sofía | Extensión y apoyo al modelo de datos | 8.0 | 5 | 2 | 0.25 | 7.25 | 0.75 | Gonzalo y Salma conocen la extensión; Adri, el modelo |
| Jose | VirusTotal y revisión de integración | 10.0 | 5 | 1.5 | 1.5 | 8 | 2 | Manu y Alberto comparten VirusTotal; Adri cubre datos |
| Adri | Modelo de datos y BBDD | 9.0 | 4 | 1 | 1.5 | 6.5 | 2.5 | Jose y Alberto cubren repositorio; Manu, BBDD |
| Suito | Almacenamiento y base del pop-up | 9.0 | 4 | 3 | 0.5 | 7.5 | 1.5 | Soraya cubre pop-up; Manu comparte backend |
| Soraya | Implementación de maquetas y SPEC frontend | 8.0 | 5 | 2 | 0.25 | 7.25 | 0.75 | Salma cubre maquetación; Suito, pop-up |
| Alberto | Repositorio y privacidad | 8.0 | 5 | 1 | 0.75 | 6.75 | 1.25 | Jose cubre repositorio y privacidad; Adri, modelo |
| Manu | Backend y base de datos | 8.0 | 5 | 2 | 0.5 | 7.5 | 0.5 | Suito comparte backend; Adri cubre BBDD |
| Gonzalo | Stack, PR y recorrido completo | 8.0 | 5 | 2 | 0.35 | 7.35 | 0.65 | Sofía cubre extensión; Jose revisa integración |
| TOTAL |  | 76 | 44 | 15.5 | 6.1 | 65.6 | 10.4 |  |

Detalle: responsable, pareja y revisor independiente

Las parejas comparten las partes críticas; el revisor es una tercera persona distinta de ambos.

| N.º | Tarea | Principal (h) | Responsable | Pareja | Pareja (h) | Revisor | Revisión (h) | Equipo | Objetivo de cobertura | Módulo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.0 | Montar REPO | 2.0 | Alberto | Jose | 0.5 | Adri | 0.25 | Backend | Arranque compartido | Repo e investigación |
| 17.0 | Hacer un recorrido completo | 2.0 | Gonzalo | Suito | 1.0 | Jose | 0.5 | Backend | Integración frontend-backend | MVP |
| 21.0 | Crear plantilla spec backend | 1.0 | Alberto |  |  | Adri | 0.25 | Backend | Especificaciones backend | Repo e investigación |
| 15.0 | Hacer modelo de datos preliminar | 4.0 | Adri | Sofía | 1.0 | Alberto | 0.5 | Backend | Compartir modelo con frontend | Repo e investigación |
| 5.0 | Crear plantilla PR | 1.0 | Gonzalo |  |  |  |  | Frontend |  | Repo e investigación |
| 8.0 | Investigar stack para una extensión | 2.0 | Gonzalo | Manu | 1.0 | Adri | 0.25 | Frontend | Decisión de stack compartida | Repo e investigación |
| 18.0 | Investigar cómo obtener la URL del navegador del cliente respetando la privacidad | 2.0 | Alberto | Jose | 1.0 | Adri | 0.5 | Frontend | Permisos y privacidad | Repo e investigación |
| 2.0 | Crear README | 1.0 | Jose |  |  | Gonzalo | 0.1 | Backend |  | Repo e investigación |
| 3.0 | Crear AGENTS | 1.0 | Jose |  |  | Adri | 0.25 | Backend | Normas de trabajo compartidas | Repo e investigación |
| 13.0 | Investigar cómo conectarse a VirusTotal | 2.0 | Jose | Manu | 1.0 | Alberto | 0.25 | Backend | API externa compartida | Repo e investigación |
| 14.0 | Simular función VirusTotal | 1.0 | Jose | Alberto | 1.0 | Manu | 0.25 | Backend | Simulador compartido | MVP |
| 10.0 | Levantar backend | 2.0 | Manu | Suito | 1.0 | Jose | 0.25 | Backend | Base backend compartida | MVP |
| 16.0 | Montar BBDD | 3.0 | Manu | Adri | 1.0 | Jose | 0.5 | Backend | Configuración de datos compartida | MVP |
| 19.0 | Maquetar extensión | 3.0 | Salma | Sofía | 1.0 | Soraya | 0.25 | Frontend | Interfaz de extensión compartida | MVP |
| 20.0 | Maquetar pop-up | 3.0 | Salma | Soraya | 1.0 | Suito | 0.25 | Frontend | Interfaz pop-up compartida | MVP |
| 7.0 | Investigar cómo funciona una extensión | 3.0 | Sofía | Gonzalo | 1.0 | Suito | 0.25 | Frontend | Conocimiento de extensión compartido | Repo e investigación |
| 11.0 | Levantar frontend extensión | 2.0 | Sofía | Salma | 1.0 | Gonzalo | 0.25 | Frontend | Base de extensión compartida | MVP |
| 4.0 | Crear CONTRIBUTING | 1.0 | Soraya |  |  | Jose | 0.25 | Frontend | Guía de colaboración | Repo e investigación |
| 22.0 | Implementar Maquetas | 3.0 | Soraya | Suito | 1.0 | Salma | 0.25 | Frontend | Implementación visual compartida | MVP |
| 6.0 | Crear plantilla SPEC frontend | 1.0 | Soraya |  |  | Sofía | 0.25 | Frontend |  | Repo e investigación |
| 9.0 | Investigar almacenamiento | 2.0 | Suito | Gonzalo | 1.0 | Manu | 0.25 | Frontend | Almacenamiento entre capas | Repo e investigación |
| 12.0 | Levantar frontend pop-up | 2.0 | Suito | Soraya | 1.0 | Salma | 0.25 | Frontend | Base pop-up compartida | MVP |
|  |  | 44 | TOTAL |  | 15.5 |  | 6.1 |  |  |  |
