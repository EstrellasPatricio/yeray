# Sprint único · 2 semanas

Instantánea del documento Organización Yeray (27/12/2026). Los resultados de fórmulas se conservan como valores estáticos; la disponibilidad personal no se publica. No representa necesariamente el estado actual de las tareas.

Sprint único de dos semanas — Yeray

Semana 1: arranque. Semana 2: desarrollo e integración. Objetivo: demostrar el recorrido desde la extensión hasta el informe de reputación visible.

Las horas de trabajo en pareja se imputan al compañero. La revisión se imputa a una tercera persona. La capacidad procede de la disponibilidad declarada para las dos semanas.

Carga consolidada por persona · 2 semanas

| Persona | Tareas principales | Capacidad (h) | Principal (h) | Pareja (h) | Revisión (h) | Total (h) | Margen (h) | Cobertura cruzada |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Salma | Maquetas, puntuación y casos reproducibles | 16 | 12 | 1 | 0.5 | 13.5 | 2.5 | Sofía cubre extensión; Gonzalo, LLM |
| Sofía | Extensión, planificación y revisión del popup | 16 | 7 | 3.5 | 0.5 | 11 | 5 | Salma y Suito cubren extensión |
| Jose | VirusTotal, niveles y revisión de integración | 20 | 11 | 2.5 | 2.5 | 16 | 4 | Adri cubre datos y Manu, backend |
| Adri | Modelo de datos y revisión de autenticación | 17 | 4 | 2.5 | 3 | 9.5 | 7.5 | Manu cubre BBDD y Alberto revisa el modelo |
| Suito | Login, puntuaciones y estado degradado | 18 | 10.5 | 3.5 | 0.5 | 14.5 | 3.5 | Manu cubre backend; Adri, datos |
| Soraya | Maquetas, resumen de riesgo y documentación | 16 | 6.25 | 2.5 | 1.25 | 10 | 6 | Salma y Suito cubren maquetas |
| Alberto | Privacidad, repositorio y persistencia | 16 | 9 | 1 | 1.25 | 11.25 | 4.75 | Jose cubre URL; Adri, datos |
| Manu | Backend, BBDD, registro y persistencia de sesión | 16 | 9 | 3.5 | 1.25 | 13.75 | 2.25 | Suito cubre backend; Adri, BBDD |
| Gonzalo | Recorrido completo, CI y revisión | 16 | 8 | 4 | 1.1 | 13.1 | 2.9 | Jose y Suito cubren integración |
| TOTAL |  | 151 | 76.75 | 24 | 11.85 | 112.6 | 38.4 |  |

Backlog comprometido del sprint único

La semana indica la fase prevista. Abre cada ficha de ClickUp para consultar su estado. El historial figura debajo del total, en el Product Backlog.

| N.º | Tarea | Principal (h) | Responsable | Pareja | Pareja (h) | Revisor | Revisión (h) | Equipo | Objetivo de cobertura | Módulo | Semana o ámbito | ClickUp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.0 | Montar REPO | 2.0 | Alberto | Jose | 0.5 | Adri | 0.25 | Backend | Arranque compartido | Repo e investigación | Semana 1 | Abrir tarea |
| 2.0 | Crear README | 1.0 | Jose |  |  | Gonzalo | 0.1 | Backend |  | Repo e investigación | Semana 1 | Abrir tarea |
| 3.0 | Crear AGENTS | 1.0 | Jose |  |  | Adri | 0.25 | Backend | Normas de trabajo compartidas | Repo e investigación | Semana 1 | Abrir tarea |
| 5.0 | Crear plantilla PR | 1.0 | Gonzalo |  |  | Jose | 0.25 | Frontend | PR #7. Plantilla de contribución para las pull requests. | Repo e investigación | Semana 1 | Abrir tarea |
| 7.0 | Investigar cómo funciona una extensión | 3.0 | Sofía | Gonzalo | 1.0 | Suito | 0.25 | Frontend | Conocimiento de extensión compartido | Repo e investigación | Semana 1 | Abrir tarea |
| 8.0 | Investigar stack para una extensión | 2.0 | Gonzalo | Manu | 1.0 | Adri | 0.25 | Frontend | Decisión de stack compartida | Repo e investigación | Semana 1 | Abrir tarea |
| 9.0 | Investigar almacenamiento | 2.0 | Suito | Gonzalo | 1.0 | Manu | 0.25 | Frontend | Almacenamiento entre capas | Repo e investigación | Semana 1 | Traslado sin verificar |
| 10.0 | Levantar backend | 2.0 | Manu | Suito | 1.0 | Jose | 0.25 | Backend | PR #1. Resolver observaciones de revisión sobre puertos, CORS y comprobación de /ping. | MVP | Semana 1 | Traslado sin verificar |
| 11.0 | Levantar frontend extensión | 2.0 | Sofía | Salma | 1.0 | Gonzalo | 0.25 | Frontend | PR #4. Resolver conflictos y comprobar que la extensión se carga en Chromium. | MVP | Semana 1 | Traslado sin verificar |
| 12.0 | Levantar frontend pop-up | 2.0 | Suito | Soraya | 1.0 | Salma | 0.25 | Frontend | Base pop-up compartida | MVP | Semana 1 | Abrir tarea |
| 13.0 | Investigar cómo conectarse a VirusTotal | 2.0 | Jose | Manu | 1.0 | Alberto | 0.25 | Backend | API externa compartida | Repo e investigación | Semana 1 | Traslado sin verificar |
| 15.0 | Hacer modelo de datos preliminar | 4.0 | Adri | Sofía | 1.0 | Alberto | 0.5 | Backend | Compartir modelo con frontend | Repo e investigación | Semana 1 | Traslado sin verificar |
| 16.0 | Montar BBDD | 3.0 | Manu | Adri | 2.0 | Jose | 0.5 | Backend | Aplicar una migración y comprobar una lectura y escritura. El DBML provisional es el punto de partida. | MVP | Semana 1 | Traslado sin verificar |
| 18.0 | Investigar cómo obtener la URL del navegador del cliente respetando la privacidad | 2.0 | Alberto | Jose | 1.0 | Adri | 0.5 | Frontend | Permisos y privacidad | Repo e investigación | Semana 1 | Traslado sin verificar |
| 19.0 | Maquetar extensión | 3.0 | Salma | Sofía | 1.0 | Soraya | 0.25 | Frontend | Interfaz de extensión compartida | MVP | Semana 1 | Traslado sin verificar |
| 20.0 | Maquetar pop-up | 3.0 | Salma | Soraya | 1.0 | Suito | 0.25 | Frontend | Interfaz pop-up compartida | MVP | Semana 1 | Traslado sin verificar |
| 4.0 | Crear CONTRIBUTING | 1.0 | Soraya |  |  | Jose | 0.25 | Frontend | Guía de colaboración | Repo e investigación | Semana 2 | Abrir tarea |
| 6.0 | Crear plantilla SPEC frontend | 1.0 | Soraya |  |  | Sofía | 0.25 | Frontend |  | Repo e investigación | Semana 2 | Abrir tarea |
| 14.0 | Simular función VirusTotal | 1.0 | Jose | Alberto | 1.0 | Manu | 0.25 | Backend | Simulador compartido | MVP | Semana 2 | Traslado sin verificar |
| 17.0 | Hacer un recorrido completo | 4.0 | Gonzalo | Suito | 1.0 | Jose | 0.5 | Backend | Demostrar extensión → API → veredicto → informe visible; usar simulación mientras se integra el cliente real. | MVP | Semana 2 | Traslado sin verificar |
| 21.0 | Crear plantilla spec backend | 1.0 | Alberto |  |  | Adri | 0.25 | Backend | Especificaciones backend | Repo e investigación | Semana 2 | Traslado sin verificar |
| 22.0 | Implementar Maquetas | 3.0 | Soraya | Suito | 1.0 | Salma | 0.25 | Frontend | Implementación visual compartida | MVP | Semana 2 | Traslado sin verificar |
| 23.0 | Acordar el alcance del sprint único y las tareas de la semana 2 | 2.0 | Sofía |  |  | Gonzalo | 0.25 | Transversal | Acuerdo de alcance y prioridades | Repo e investigación | Semana 2 | Abrir tarea |
| 24.0 | Implementar inicio y cierre de sesión | 4.0 | Suito | Manu | 1.0 | Adri | 0.5 | Frontend y backend | HU#18. Iniciar y cerrar sesión con Supabase Auth; mostrar errores y verificar cierre. | MVP | Semana 2 | Abrir tarea |
| 25.0 | Guardar el informe de reputación de VirusTotal | 2.0 | Alberto | Jose | 0.5 | Adri | 0.5 | Backend | Persistir el informe con dominio normalizado y retención documentada, excluyendo ruta, consulta y fragmento. | MVP | Semana 2 | Abrir tarea |
| 26.0 | Diseñar niveles de seguridad y triggers | 2.0 | Jose | Sofía | 0.5 | Alberto | 0.5 | Frontend y backend | Criterios de riesgo y disparadores compartidos | Repo e investigación | Semana 2 | Abrir tarea |
| 27.0 | Incluir texto flagueado como sospechoso en la reseña  | 2.0 | Salma | Gonzalo | 2.0 | Jose | 0.25 | Transversal | Conocimiento del LLM compartido con backend | Repo e investigación | Semana 2 | Abrir tarea |
| 28.0 | Conectar backend con VirusTotal | 4.0 | Jose | Manu | 0.5 | Gonzalo | 0.25 | Backend | RF01. Implementar cliente y contrato backend–VirusTotal. La clave permanece en el servidor. | Repo e investigación | Semana 2 | Abrir tarea |
| 29.0 | Puntuar Página Web y enviar puntuación al backend | 2.0 | Salma | Sofía | 1.0 | Jose | 0.5 | Frontend | Puntuación web e integración con backend | MVP | Semana 2 | Abrir tarea |
| 30.0 | Almacenar puntuación de página web en backend | 1.0 | Suito | Adri | 0.5 | Manu | 0.5 | Backend | Persistencia de puntuaciones compartida | MVP | Semana 2 | Abrir tarea |
| 31.0 | Desarrollar política de privacidad que cumpla RGPD para el usuario | 2.0 | Alberto | Jose | 0.5 | Soraya | 0.5 | Transversal | Datos, consentimiento y retención | Repo e investigación | Semana 2 | Abrir tarea |
| 32.0 | Crear Workflows de Frontend y Backend | 1.0 | Gonzalo | Soraya | 0.5 | Manu | 0.25 | Transversal | Automatización frontend y backend | Repo e investigación | Semana 2 | Abrir tarea |
| 34.0 | Preparar casos reproducibles de reputación | 2.0 | Salma |  |  | Soraya | 0.5 | Frontend y backend | La misma tienda de prueba devuelve riesgo bajo, sospechoso o alto; funciona sin clave externa. | MVP | Semana 2 | Pendiente de alta |
| 35.0 | Mostrar el resumen de riesgo en el popup | 1.25 | Soraya |  |  | Sofía | 0.25 | Frontend | Mostrar nivel, motivo y estado de consulta mediante texto e icono, además de color. | MVP | Semana 2 | Pendiente de alta |
| 36.0 | Manejar el estado degradado de VirusTotal | 1.5 | Suito |  |  | Gonzalo | 0.25 | Frontend y backend | RNF02. Ante cuota agotada o timeout, devolver y mostrar «análisis no disponible». | MVP | Semana 2 | Pendiente de alta |
| 37.0 | Implementar registro y persistencia de sesión | 4.0 | Manu | Suito | 0.5 | Adri | 0.5 | Frontend y backend | HU#14 y persistencia. Registrar, restaurar una sesión válida al volver a abrir y limpiar una sesión expirada. | MVP | Semana 2 | Abrir tarea |
|  |  | 76.75 | TOTAL DEL SPRINT |  | 24 |  | 11.85 |  |  |  |  |  |

Trabajo aplazado

| 33.0 | Almacenar páginas webs visitadas de un usuario backend (bloqueado por login) | 2.0 | Jose | Adri | 1.0 | Alberto | 0.5 | Backend | Aplazada al Product Backlog. Retomar tras autenticación y tras acordar minimización, acceso y retención. | MVP | Product Backlog | Abrir tarea |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
