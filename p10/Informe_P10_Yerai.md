# Desarrollo de reportes en Yerai mediante ingeniería de contexto

**Práctica P10 · Gestión de Proyectos Software**

**Grupo Las Estrellas Patricio · 11 de diciembre de 2026**

## 1 Introducción y objetivo

En esta práctica comparamos dos desarrollos asistidos por IA de la funcionalidad de reporte de páginas de Yerai. El experimento A utiliza instrucciones textuales; el experimento B incorpora, además, los modelos Secure Tropos y DSM. El objetivo es estudiar cómo cambia la implementación y, especialmente, qué propiedades de seguridad y pruebas aparecen al proporcionar conocimiento explícito del dominio.

Los resultados muestran que ambos desarrollos compilan y superan sus pruebas finales, pero presentan diferencias relevantes. A resuelve el flujo básico de envío y consulta sin proteger el historial por usuario. B incorpora autenticación, autorización, minimización de datos y pruebas orientadas a amenazas. La mejora se observa en los controles implementados y en la capacidad de las pruebas para comprobar propiedades de seguridad del dominio.

## 2 Funcionalidad seleccionada y contexto del proyecto

Yerai es una extensión de navegador que ayuda a identificar indicios de riesgo en tiendas en línea. Combina información de reputación y análisis de contenido con reportes voluntarios. Sus resultados son orientativos: una valoración favorable no garantiza que una tienda sea segura.

La funcionalidad seleccionada permite enviar un reporte desde el popup con URL o dominio, motivos, puntuación, texto seleccionado, descripción y referencia de imagen o evidencia. El backend debe validar los datos, persistirlos en Supabase y permitir su consulta desde «Mis reportes», mostrando confirmaciones y errores comprensibles.

El objetivo del producto incluye sesión iniciada, asociación del reporte a su autor, fecha de registro, historial propio y límites configurables de un reporte por minuto, cinco por hora y diez por día. También contempla imágenes y actualización de contadores en el frontend. El experimento A parte de una petición funcional básica; B añade el conocimiento de seguridad que concreta las restricciones del dominio.

El punto de partida contiene `backend/`, con TypeScript, Fastify y acceso a Supabase, y `frontend-yeray/`, con React, WXT y TypeScript. El popup dispone de un formulario y un historial de demostración almacenado en `localStorage`. La funcionalidad experimental conecta esas vistas con la API y la persistencia. El servicio externo de IA y Redis quedan fuera de la integración completa realizada en esta práctica.

## 3 Modelos utilizados como contexto

### 3.1 Modelo Secure Tropos

El modelo `modelos/secure-tropos.puml`, utilizado en el experimento B, representa los objetivos legítimos y las amenazas relacionadas con los reportes. La persona usuaria necesita comunicar indicios de riesgo y consultar su información de forma privada; el sistema debe validar los datos y mantener la disponibilidad. La participación prevista de una IA en el análisis convierte el texto de páginas y reportes en una entrada no confiable que podría contener instrucciones maliciosas.

El actor malicioso «Hacker» persigue objetivos de saturación, envenenamiento de la base de datos e inyección de prompts. Estos objetivos representan amenazas que se deben impedir. Se relacionan con cinco medidas: `MM_Privacidad`, `MM_Auth`, `MM_RateLimit`, `MM_Validacion` y `MM_PromptDef`.

### 3.2 Modelo DSM

El modelo `modelos/security-dsm.puml` recoge siete patrones: autorización por recurso, identificadores no predecibles, minimización de datos, validación y codificación de salidas, aislamiento del contenido analizado, límites de generación y caché de resultados. Su aportación consiste en convertir objetivos generales en propiedades comprobables.

| Patrón | Propiedad esperada | Comprobación recogida en B |
| --- | --- | --- |
| Autorización por recurso | Cada usuario accede únicamente a sus reportes | Rechazo sin sesión y acceso cruzado denegado |
| Identificadores no predecibles | Evitar identificadores secuenciales fácilmente enumerables | Validación de UUID v4 y rechazo de `/reports/1` |
| Minimización de datos | Evitar conservar componentes innecesarios de la URL | Eliminación de parámetros y fragmentos |
| Validación y codificación | Rechazar entradas inválidas y evitar contenido activo en exportaciones | Filtros, imágenes, escape HTML y fórmulas CSV |
| Aislamiento del contenido | Separar datos externos de instrucciones y preservar señales de riesgo | Encapsulado de datos y prueba de no rebaja del riesgo |
| Límites de generación | Restringir abuso y operaciones simultáneas | Cuotas por usuario y concurrencia |
| Caché de resultados | Reutilizar resultados vigentes y evitar trabajo duplicado | Acierto, caducidad, capacidad y deduplicación en vuelo |

## 4 Diseño de los experimentos

Se utilizó Antigravity integrado en VS Code, modo Orchestrator, con el modelo Gemini 4 Neon High. Ambos experimentos emplearon TypeScript, Fastify, React, WXT, Supabase y `node:test`.

Las ramas `Exp-A` y `Exp-B` se crearon desde `base-p10`. Antes de A se retiraron archivos con reglas o pistas de seguridad: `AGENTS.md`, `db/model.dbml`, `docs/open-source/`, `docs/superpowers/`, `url-info/README.md`, `docs/specs/virustotal-reputacion.md`, `backend/dist/` y `backend/.env`. Se comprobó también la ausencia de `.puml` y documentación de los modelos en el workspace. B partió de la misma base, eliminando residuos de `dist/` y `.output/`, e incorporó los dos modelos.

Cada ejecución recibió un único prompt. No se necesitaron repreguntas para solicitar pruebas ni correcciones manuales del desarrollador. Esto no equivale a una única acción del agente: B ejecutó pruebas, detectó un fallo y modificó autónomamente el código.

La comparación conserva los requisitos funcionales textuales comunes y añade en B los modelos y una instrucción expresa de comprobar propiedades de seguridad. Por ello, el resultado permite valorar el paquete de contexto añadido, pero no separar el efecto de los diagramas del efecto de esa instrucción. Tampoco distingue experimentalmente la contribución individual de Secure Tropos y DSM.

## 5 Experimento A con instrucciones textuales

### 5.1 Implementación obtenida

A sustituyó el guardado local de reportes por un cliente HTTP y añadió `POST /reports` y `GET /reports`. La consulta admite límite y filtro de dominio y devuelve los reportes ordenados por fecha. La persistencia se define en `backend/supabase/migrations/001_create_reports_table.sql`, con UUID, restricciones e índices, sin habilitar RLS.

El módulo separa controlador, servicio y repositorio mockeable, e introduce `buildApp` para las pruebas. Incluye normalización de URL o dominio, eliminación de credenciales embebidas en la URL, ocho motivos admitidos y reducción de la referencia de evidencia a su nombre base. El limitador utiliza memoria del proceso e IP como clave, con cinco envíos por cada 60 000 ms y un máximo de 10 000 claves. El controlador devuelve errores 429 y cabeceras de cuota, además de `Cache-Control: no-store`.

El registro declara diez archivos creados y seis modificados. Los principales son `backend/src/services/rate-limiter.ts`, `backend/src/services/reports.ts`, `backend/src/repositories/reports.repository.ts`, `backend/src/controllers/reports.controller.ts`, `backend/src/app.ts` y `frontend-yeray/entrypoints/popup/reportsApi.ts`.

### 5.2 Pruebas y seguridad observada

Se generaron diez pruebas nuevas: tres del limitador y siete de integración del controlador. Comprueban creación y consulta, normalización, entradas inválidas, filtros y orden, exceso de cuota, recuperación de la ventana, errores de Supabase y CORS. Junto con las ocho pruebas preexistentes de VirusTotal, el resultado aportado fue **18 pruebas superadas y ninguna fallida**.

El comportamiento satisface el flujo funcional básico, pero no el objetivo completo de privacidad del producto. No exige sesión ni filtra el historial por autor, y el SQL no habilita RLS. El endpoint de consulta expone un historial global a quien pueda acceder a la API. Se trata de un defecto de autorización y confidencialidad de la solución descrita; no se ha documentado una filtración en un despliegue real.

La política de cinco envíos por minuto e IP tampoco implementa las cuotas por usuario del dominio. No se documentan límites específicos para la consulta del historial, validación del contenido binario de imágenes, caché de análisis ni aislamiento del texto ante una futura IA. Los tests en verde demuestran los comportamientos que comprueban; no cubren estas propiedades omitidas.

## 6 Experimento B con modelos de contexto

### 6.1 Implementación obtenida

B mantuvo el flujo de reportes e incorporó endpoints de registro, inicio de sesión y consulta de cuenta, verificación de Bearer token y vinculación de cada reporte con su usuario. Añadió detalle y exportación mediante `GET /reports/:id` y `GET /reports/:id/export`. El repositorio filtra por `user_id` y propaga el token del usuario; el SQL incluye políticas RLS de lectura e inserción mediante `auth.uid() = user_id`.

La minimización elimina parámetros y fragmentos de la URL. La validación contempla tamaños, motivos, puntuación, caracteres de control y bidireccionales, filtros y cabeceras de archivos PNG, JPEG y WebP. La exportación aplica escape HTML y neutralización de fórmulas CSV. Los UUID v4 dificultan la enumeración; la comprobación de propiedad sigue siendo necesaria para impedir accesos ajenos.

Las cuotas de creación son configurables: un reporte por minuto, cinco por hora y diez por día. La implementación añade cuotas de exportación de cinco por minuto, veinte por hora y cincuenta por día, y dos operaciones simultáneas por usuario. La caché permanece en memoria, con TTL de dos horas, 500 entradas y deduplicación de solicitudes concurrentes.

El aislamiento de IA utiliza instrucciones de sistema estáticas, detección de siete patrones de inyección y encapsulado de datos no confiables con un nonce. Una regla impide que la salida de IA rebaje por sí sola el riesgo de VirusTotal. Estas medidas y sus pruebas verifican decisiones de la aplicación; no prueban resistencia universal frente a inyección de prompts.

El resumen declara 18 archivos creados y ocho modificados. Entre los componentes principales figuran `report-security.ts`, `ai-isolation.ts`, `report-export.ts`, `rate-limit.ts`, `analysis-cache.ts`, `auth.ts`, los controladores de autenticación y reportes, `reports.service.ts`, el repositorio y `frontend-yeray/utils/api.ts`.

### 6.2 Pruebas y corrección autónoma

Se generaron catorce pruebas nuevas distribuidas en cuatro archivos: cinco de validación, dos de aislamiento de IA, tres de límites y caché y cuatro del controlador y repositorio. Con las ocho preexistentes, la ejecución final fue de **22 pruebas superadas y ninguna fallida**.

Los escenarios incluyen ausencia de sesión, token inválido, acceso entre usuarios, identificadores inválidos, intento de introducir `userId` en el cuerpo, filtros maliciosos, imágenes no admitidas o falsificadas, recorridos de ruta, XSS, fórmulas CSV, inyección de prompts, cuotas, concurrencia y cuerpos superiores a 16 KB.

La primera ejecución falló en una prueba: enviar `userId` producía 201 en lugar de 400 porque el campo adicional se eliminaba antes del rechazo esperado. El registro atribuye el comportamiento a la configuración de Ajv y documenta la corrección del agente mediante `removeAdditional: false`. La suite final pasó sin intervención manual. El caso muestra el valor de probar un rechazo explícito; por sí solo no demuestra que la versión inicial permitiera suplantar al autor, ya que el campo estaba siendo eliminado.

### 6.3 Alcance de la implementación

Las pruebas se ejecutaron con Supabase mockeado y sin credenciales reales. Comprueban la lógica de sesión, autorización y construcción de consultas, mientras que las políticas RLS quedan definidas en el SQL. La validación experimental se centra en el backend y en la compilación del frontend; no incluye la comprobación de RLS sobre una base desplegada ni una prueba completa de navegador.

Las imágenes se comprueban por cabecera y se conservan referencias o metadatos, sin subir el binario completo a Supabase Storage. El evaluador externo de IA queda como dependencia inyectable y devuelve `unavailable` por defecto. Por tanto, se implementa el aislamiento de una futura evaluación, mientras que la conexión con un modelo externo queda pendiente de integración.

## 7 Resultados de compilación y pruebas

La siguiente tabla resume las ejecuciones finales de compilación y pruebas de ambos experimentos.

| Comprobación | Experimento A | Experimento B |
| --- | --- | --- |
| Compilación backend | Sin errores | Sin errores |
| Pruebas nuevas | 10 | 14 |
| Pruebas preexistentes | 8 | 8 |
| Resultado final | 18 de 18 | 22 de 22 |
| Fallos intermedios registrados | Ninguno | 1 corregido por el agente |
| Duración final de tests | 1424,276 ms | 2031,7004 ms |
| Comprobación TypeScript del frontend | Sin errores | Sin errores |
| Build de extensión | Correcto | Correcto |
| Tamaño total de extensión | 522,98 kB | 530,24 kB |
| Correcciones manuales | 0 | 0 |

B incorpora cuatro pruebas nuevas más que A, un incremento del 40 % sobre las diez del módulo. El aumento del total es del 22,2 %, al mantenerse las ocho preexistentes. Estas cifras no son porcentajes de cobertura de código ni de resistencia a ataques: una prueba puede agrupar múltiples escenarios.

Los tiempos y tamaños son observaciones de una ejecución. No permiten evaluar rendimiento, eficiencia del agente ni coste de mantenimiento sin mediciones repetidas y condiciones de hardware documentadas.

## 8 Tabla comparativa

| Aspecto | Experimento A solo texto | Experimento B con modelos |
| --- | --- | --- |
| Funcionalidad implementada | Envío, historial global, SQL y límite básico | Envío e historial propio, autenticación, detalle y exportación |
| Código generado y ejecutable | Compilaciones correctas; 10 archivos nuevos y 6 modificados declarados | Compilaciones correctas; 18 nuevos y 8 modificados declarados |
| Generación de pruebas | 10 nuevas desde el primer prompt | 14 nuevas desde el primer prompt y una corrección autónoma |
| Requisitos funcionales comunes | Cobertura alta del flujo básico | Cobertura alta y ampliación del alcance |
| Adecuación al dominio | Omite sesión, autoría y cuotas exactas | Incorpora historial privado y cuotas del dominio; almacena referencias y metadatos de imágenes |
| Autenticación y autorización | Sin sesión; historial público global | Bearer token, propiedad por usuario y políticas RLS en SQL |
| Minimización y evidencias | Limpieza básica de URL y nombre de archivo | Eliminación de query y fragmento; validación de cabeceras de imagen |
| Límites de uso | 5 envíos por minuto e IP | 1 por minuto, 5 por hora y 10 por día por usuario; exportación y concurrencia limitadas |
| Contenido dirigido a IA | Sin aislamiento documentado | Encapsulado y regla de no rebaja del riesgo; evaluador externo no integrado |
| Caché | No documentada para el módulo | TTL de 2 horas y deduplicación en memoria |
| Casos negativos y ataques | Payloads inválidos, cuota por IP y fallos de BD | Añade sesión, acceso cruzado, IDs, filtros, imágenes, XSS, CSV e inyección de prompts |
| Correspondencia con patrones | Parcial | Evidencias descritas para las 5 medidas y los 7 patrones, con límites de validación |
| Correcciones manuales | 0 | 0 |
| Problemas principales | Historial sin aislamiento y pruebas que no detectan la omisión | Fallo inicial de rechazo de campo extra, corregido; caché y cuotas locales |

## 9 Respuestas a las cuestiones de análisis

### 9.1 Influencia del contexto

La diferencia principal aparece en qué interpreta la IA como parte de una solución suficiente. A entiende el encargo como conectar un formulario a una API y una tabla. B incorpora la identidad del autor, el acceso a cada recurso, la privacidad de la URL y el tratamiento del contenido no confiable. El cambio afecta al frontend, al backend y al SQL.

La observación es compatible con una mejora causada por el contexto añadido, pero existe una sola ejecución de cada condición. Los modelos también aportan requisitos ausentes del texto inicial y B recibe una instrucción adicional de generar pruebas de ataques. No puede concluirse que el formato gráfico, por sí mismo, sea superior a un texto igualmente detallado.

### 9.2 Aportación del DSM al conocimiento de seguridad

El DSM proporciona una estructura para pasar de una amenaza a un control y a una prueba. La confidencialidad se concreta en comprobar propiedad, la minimización en eliminar componentes de URL, y la seguridad de exportación en codificar HTML y neutralizar fórmulas CSV. B describe mecanismos y escenarios de comprobación que no aparecieron en A.

En B se identifican implementaciones y pruebas relacionadas con los siete patrones. La cobertura se refiere a esas propiedades y escenarios comprobados; la verificación sobre servicios reales, como la aplicación de RLS en Supabase, queda fuera de las pruebas con mocks.

### 9.3 Generación de pruebas

Ambos prompts pidieron pruebas y ambos agentes las generaron sin repregunta. La aportación de B se observa principalmente en su contenido: incorpora rechazo de accesos ajenos, manipulación de entradas y tratamiento seguro de salidas. Las pruebas de A sí incluyen casos negativos, pero no comprueban la confidencialidad del historial ni la autorización.

El fallo de `userId` en B es un ejemplo concreto de utilidad: una expectativa de seguridad produjo un fallo visible y una corrección. Los 18 tests en verde de A, en cambio, podían coexistir con un historial sin aislamiento porque esa propiedad no estaba entre sus expectativas. La calidad del oráculo de prueba resulta más relevante que el número de casos.

### 9.4 Influencia de Secure Tropos

Secure Tropos aporta la perspectiva de los participantes y de sus objetivos contrapuestos. El historial pertenece a una persona concreta; el atacante busca saturar o contaminar el sistema; y el análisis mediante IA introduce una frontera adicional de confianza. Esta perspectiva ayuda a justificar sesión, autorización, cuotas y aislamiento del contenido.

Los resultados de B son coherentes con esas amenazas. Sin embargo, al incorporar Secure Tropos y DSM simultáneamente, no es posible medir cuál de los dos produjo cada decisión. Su contribución se interpreta como complementaria y no como un efecto individual demostrado.

### 9.5 Calidad del resultado y correcciones manuales

No se registraron correcciones manuales en ninguno de los experimentos. B sí necesitó una corrección autónoma tras la primera ejecución de pruebas. Por ello, la comparación correcta es cero intervenciones manuales en ambos, y no ausencia total de errores en ambos.

B ofrece una solución más adecuada al historial privado y a las políticas del producto. También amplía el alcance con autenticación y exportación, aumentando el código que debe mantenerse y revisarse. La modularidad facilita identificar responsabilidades, pero ni el mayor número de archivos ni la compilación correcta bastan para demostrar calidad o seguridad por sí solos.

### 9.6 Limitaciones encontradas

Los modelos requieren fidelidad y detalle. El DSM contenía notas de propiedades, pero no una tabla explícita de pruebas identificadas como T1 a Tn; el agente tuvo que derivar los escenarios. Esto limita la trazabilidad y deja margen a interpretaciones, especialmente en elementos como exportación y reseñas, cuyo encaje no coincide por completo con el formulario inicial. Una mejora del modelado sería asociar identificadores de prueba a cada propiedad para facilitar su seguimiento hasta el código.

Las cuotas y la caché locales no garantizan una política global entre réplicas y se reinician con el proceso. La caché puede conservar respuestas `unavailable` durante dos horas, retrasando un reintento útil. Las comprobaciones de cabecera de imagen no prueban almacenamiento íntegro ni análisis completo del archivo. El aislamiento de prompts y la regla de agregación tampoco validan un modelo externo, al permanecer inyectable y no integrado.

La validez experimental está limitada por la ausencia de repeticiones, mediciones de esfuerzo, cobertura instrumentada y revisión independiente de todas las propiedades. El agente genera tanto código como tests, con posibles puntos ciegos compartidos. Los resultados permiten comparar las ejecuciones realizadas, pero no generalizar el mismo grado de mejora a cualquier funcionalidad o modelo de IA.

### 9.7 Valoración de la estrategia

Consideramos útil proporcionar modelos de ingeniería de software y seguridad como contexto. En este caso hicieron explícitos objetivos que el texto básico dejaba abiertos y facilitaron relacionar amenazas con controles y pruebas. Su valor práctico aparece en decisiones verificables, como impedir consultar reportes de otra persona o rechazar un campo de autor enviado por el cliente.

La estrategia exige elaborar y revisar modelos coherentes con el producto. También requiere controlar el alcance para que la IA no convierta cada elemento del contexto en una ampliación innecesaria. Una evaluación posterior podría comparar los modelos con una descripción textual equivalente, repetir ambas condiciones y utilizar una batería común de pruebas preparada de forma independiente.

## 10 Conclusiones

El experimento A demuestra que una implementación funcional y una batería de pruebas sin fallos pueden omitir una propiedad esencial del producto: la privacidad del historial. El experimento B muestra una correspondencia mayor con los objetivos de seguridad al incorporar controles de identidad, propiedad, minimización y abuso, junto con pruebas que comprueban rechazos y ataques concretos.

La principal mejora observada consiste en hacer explícito qué debe protegerse y cómo comprobarlo. No podemos atribuirla exclusivamente a la notación de los modelos ni afirmar seguridad completa: se añadió conocimiento y una instrucción más exigente, y la validación se realizó con mocks. El resultado respalda la utilidad de la ingeniería de contexto para este caso y mantiene la revisión humana y la verificación de las integraciones reales como pasos necesarios.

## Anexo A Prompt ejecutado en el experimento A

```text
Contexto:
Yerai es una extensión de navegador (WXT, React y TypeScript en `frontend-yeray/`) con backend propio (Fastify, TypeScript y Supabase en `backend/`) para ayudar a identificar riesgos al visitar tiendas en línea y evaluar URLs reportadas.

Objetivo:
Implementa de extremo a extremo la funcionalidad de «reporte de páginas», conectando el formulario demo y la vista «Mis reportes» existentes en `frontend-yeray/` con nuevos endpoints en `backend/` y persistencia en Supabase.

Requisitos funcionales:
- Permitir enviar un reporte desde el popup con los datos que ya recoge el formulario actual (URL/dominio, motivos, puntuación, texto seleccionado, detalles y referencia de imagen/evidencia), sustituyendo el guardado en localStorage y mostrando confirmación o error al usuario.
- Exponer un endpoint para consultar el historial de reportes guardados y mostrarlos en la sección «Mis reportes».
- Incluir en el backend un control básico de límite de envíos (rate-limit) para evitar envíos repetidos masivos.
- Persistir los reportes en Supabase (incluyendo el SQL de la tabla si aún no existe).

Restricciones técnicas y pruebas:
- Usa `pnpm` sin añadir dependencias innecesarias, respeta la estructura y configuración TypeScript actual del repositorio y comprueba que tanto `backend/` como `frontend-yeray/` compilan correctamente.
- Genera código completo y ejecutable junto con pruebas automatizadas en el backend ejecutables con `pnpm test` (`node:test`), mockeando Supabase para que funcionen sin credenciales reales.
```

## Anexo B Prompt ejecutado en el experimento B

El prompt de B reproduce íntegramente el del anexo A y añade, sin modificarlo, el siguiente bloque. La concatenación constituye el prompt completo registrado:

```text
Utiliza además los dos modelos PlantUML adjuntos (`modelos/secure-tropos.puml` y `modelos/security-dsm.puml`) como fuentes de conocimiento adicionales:
- El modelo Secure Tropos describe las partes interesadas, sus objetivos, dependencias y posibles objetivos maliciosos. Úsalo para comprender qué necesita proteger el sistema y qué amenazas debe evitar.
- El DSM describe los patrones de seguridad aplicables al dominio, sus propiedades y las pruebas necesarias para verificar su implementación. Úsalo para diseñar e implementar el módulo.

Implementa la funcionalidad solicitada teniendo en cuenta los requisitos funcionales y los objetivos de seguridad identificados. No te limites a implementar las operaciones funcionales: asegúrate de que las propiedades de seguridad de los patrones quedan reflejadas en el código y verificadas mediante pruebas automatizadas que comprueben tanto el comportamiento esperado como los casos de incumplimiento o ataque.
```

## Anexo C Evidencias y fuentes

El resumen de A registra `tests 18`, `pass 18`, `fail 0`, `suites 0` y `duration_ms 1424.276`. El de B registra `tests 22`, `pass 22`, `fail 0`, `suites 0` y `duration_ms 2031.7004`, además del fallo intermedio y su corrección. Ambos registran compilación backend, comprobación TypeScript del frontend y build de WXT correctos. Las invocaciones registradas son `corepack pnpm run build` y `corepack pnpm test` en `backend/`, y `corepack pnpm run compile` y `corepack pnpm run build` en `frontend-yeray/`.

Las incidencias comunes fueron la necesidad de invocar pnpm mediante Corepack en Windows y la unificación de una clave `test` duplicada en el manifiesto backend.

Fuentes consultadas:

- [Guion de la práctica P10](https://chatgpt.com/library?file_id=libfile_30404949ea6881919080b0fa1210edf8&account_id=personal), especialmente fases 6 y 7 y entregables.
- Registro de ejecución del experimento A, rama `Exp-A`: prompt, implementación, pruebas y resultados.
- [Registro del experimento B y comparación preliminar](https://chatgpt.com/library?file_id=libfile_6883a13f16fc819194baa71a80c97af0&account_id=personal).
- [Documento del grupo Las Estrellas Patricio](https://docs.google.com/document/d/1NfPXGiJQW5XLao4YgV5VcS5_wYf_wqEPgOaKH3BKxvY/edit), contexto del sistema y descripción de la funcionalidad de reportes.
- [Repositorio Yerai](https://github.com/EstrellasPatricio/yeray), estructura y tecnologías del proyecto.
