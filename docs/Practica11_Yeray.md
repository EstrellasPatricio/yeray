# Práctica 11 — Integración de IA en Yeray
Equipo: **Las Estrellas Patricio**
Integrantes: Jose González Blanco, Sofía Si Villalba Jiménez, Alejandro Jiménez González, Adrián Tejada Macías, Soraya Bennai Sadqi, Manuel Espinosa Llabrés, Salma Boulagna Moreno, Gonzalo Ruiz Sánchez y Alberto Banderas Sánchez.
Estado: prototipo funcional; backend y frontend compilan; 25 pruebas superadas, 19 respuestas reales analizadas (A, B1, B2 y B3 con casos nuevos), demostración end-to-end verificada en Edge MV3 con 0 warnings/errores en consola y verificación reproducida en una segunda máquina.
Fecha de preparación: 9 de diciembre de 2026 (revisión cruzada y datos del grupo completados el 10; correcciones de extracción y coherencia documental el 11 de diciembre de 2026).
Base del código: EstrellasPatricio/yeray, revisión 97d6e167455e70170aa1d51f44d497dae0c38cea.
Fuentes del proyecto: GuionP11.pdf; «Las Estrellas Patricio»; cliente Java AI_Client de Descargas.

## 1. Funcionalidad
Se incorpora análisis semántico del texto de una tienda para identificar señales de urgencia artificial, presión comercial o solicitudes sospechosas de datos.
Relación: RF02 (ingeniería social), HU#13 (análisis de texto), HU#6 (informe visual).
El usuario abre el informe, extrae el texto de la página, revisa y puede editar la vista previa, y pulsa «Enviar texto a DeepSeek».
El sistema presenta resumen, citas y explicaciones; distingue contexto insuficiente e indisponibilidad.
Una respuesta favorable solo indica ausencia de señales en el fragmento analizado. No certifica una web.
La reputación de VirusTotal sigue separada. No se implementa bloqueo automático a partir de la IA.
Las otras tarjetas y puntuaciones preexistentes siguen siendo demostraciones; la nueva tarjeta se identifica como análisis de texto.

## 2. Servicio elegido y justificación
Se usa DeepSeek, indicado en el material de clase. El cliente del ejemplo es Java, pero Yeray tiene backend TypeScript/Fastify; se reproduce la comunicación HTTP sin incorporar Java, Maven ni nuevos SDK.
El modelo solicitado por defecto es deepseek-chat, como en el ejemplo. DEEPSEEK_MODEL permite cambiarlo desde el servidor.
La elección evita un servicio adicional y reutiliza el proveedor del material docente. Se evaluaron A y tres iteraciones mejoradas (B1, B2 y B3). Los errores de B1 y la omisión de categoría de B2 se conservan; B3 cumplió los criterios de los siete casos sintéticos evaluados.
No se añaden bibliotecas; no aparecen nuevas obligaciones de licencia de dependencias.
La documentación inicial del proyecto preveía IA autoalojada. Esta integración es una excepción explícita para la práctica y requiere transmisión de texto a un proveedor externo.
Se consideró la facturación por tokens y se aplicaron límites de consumo. No se consultaron el saldo privado ni las cuotas específicas de la cuenta. No se afirma gratuidad ni cumplimiento legal para un despliegue público.
Para el experimento se proporcionan exclusivamente textos sintéticos.
El cliente de clase contiene una clave incrustada. No se distribuye esa clave, el ZIP original ni el cliente Java en el paquete entregado. Yeray solo lee DEEPSEEK_API_KEY del entorno del servidor.

### Coste y límites considerados
Consulta de documentación oficial: 9 de diciembre de 2026.
DeepSeek factura los tokens de entrada y salida. Para deepseek-flash, la tabla consultada indica por millón de tokens de entrada sin caché 0,15 USD fuera de hora punta y 0,30 USD en punta; para salida, 0,60 y 1,20 USD respectivamente. Son precios de referencia, no el coste medido de nuestras llamadas.
Se limita la entrada a 12.000 caracteres y la salida a 1.200 tokens; caracteres y tokens no son equivalentes. El límite local de dos llamadas simultáneas y diez por minuto controla consumo. No se midió el importe exacto de las diecinueve respuestas ni se consultó el saldo privado.
El proveedor documenta 401 para autenticación, 402 para saldo insuficiente, 429 para límites de frecuencia/concurrencia y 500/503 para errores del servicio. El cliente distingue 429 y trata el resto como fallo de proveedor; las pruebas cubren 401, 429 y 503, no todos los códigos posibles.
Fuentes: https://api-docs.deepseek.com/quick_start/pricing/ y https://api-docs.deepseek.com/quick_start/error_codes/.

## 3. API externa e interna
### Servicio DeepSeek
- Acceso: POST https://api.deepseek.com/chat/completions.
- HTTP con JSON.
- Autenticación: cabecera Authorization: Bearer, formada únicamente en servidor.
- Entrada: model, messages (system y user), stream=false, thinking.type=disabled, temperature=0 y max_tokens=1200.
- En la aplicación (B3) y en los experimentos con B1, B2 y B3: response_format.type=json_object; el prompt indica JSON y ofrece un ejemplo.
- En prompt A: formato libre para observar el comportamiento básico.
- Contenido útil: choices[0].message.content.
- Solo se admite finish_reason=stop, contenido no vacío y envoltura interpretable.
- Timeout: 20 segundos en la integración; 60 segundos en el experimento.
- Respuesta HTTP acotada a 65.536 bytes.
- Errores: cuota HTTP 429; otros errores HTTP; timeout; error de red; contenido inválido o incompleto.
Una respuesta HTTP 200 no garantiza un análisis correcto.

### Esquema de comunicación

```mermaid
sequenceDiagram
    actor Usuario
    participant Extension as Extensión Yeray
    participant Backend as Backend Yeray
    participant DeepSeek
    Usuario->>Extension: Revisar texto y confirmar envío
    Extension->>Backend: POST /text-analysis con secciones
    Backend->>DeepSeek: POST /chat/completions con clave del servidor
    DeepSeek-->>Backend: HTTP y contenido generado
    Backend->>Backend: Validar JSON, estructura y citas
    Backend-->>Extension: Resultado validado o estado unavailable
    Extension-->>Usuario: Resumen, evidencias o indisponibilidad
```

La clave permanece en el servidor. La respuesta HTTP del proveedor y la validez del contenido se comprueban por separado.

### Backend Yeray
POST /text-analysis
Entrada:
```json
{"sections":[{"id":"pagina","text":"Texto revisado por el usuario"}]}
```
Máximo 20 secciones; identificador de hasta 80 caracteres, único; texto no vacío; suma máxima 12.000 caracteres.
Respuesta útil:
```json
{"status":"completed","summary":"Señal que conviene revisar.","findings":[{"category":"suspicious_data_request","sectionId":"pagina","quote":"Envíanos tu contraseña.","explanation":"Se solicita una credencial personal."}]}
```
Los estados son completed, insufficient_context y unavailable.
Las categorías son artificial_urgency, commercial_pressure y suspicious_data_request.
Entrada inválida: HTTP 400. Servicio no disponible: HTTP 503. Respuesta válida: HTTP 200.
No se envían detalles internos del proveedor. Se utiliza Cache-Control: no-store.
Límite local: 2 peticiones simultáneas y 10 llamadas por minuto por proceso. No se hacen reintentos automáticos. Estos límites no sustituyen control de acceso y cuotas por usuario en un despliegue público.

## 4. Implementación
### Backend
- services/analysis-prompts.ts: versiones A, B1, B2 y B3; el cliente utiliza B3.
- services/deepseek.ts: cliente HTTP, autenticación, timeout y validación de envoltura.
- services/text-analysis-contract.ts: entradas, formato interno y comprobación de citas.
- services/text-analysis.ts: coordinación, límite de consumo y estados degradados.
- controllers/text-analysis.controller.ts: endpoint registrado en server.ts.
- scripts/compare-prompts.ts: experimento reproducible con textos sintéticos.

### Extensión
- utils/extract-analysis-text.ts: busca texto de main, article y descripciones de producto. Excluye formularios, campos, contenidos editables, elementos ocultos y navegación, tanto si contienen el bloque seleccionado como si están anidados dentro de él. La lectura recorre únicamente los subárboles permitidos y conserva el texto comercial circundante.
- content/index.tsx: atiende la petición de extracción.
- components/TextAnalysisPanel.tsx: vista previa editable, envío explícito, estados y evidencias.
- background.ts: recibe solo mensajes de la interfaz de la extensión y consulta el backend local.
- popup/App.tsx: incorpora la tarjeta en el informe actual y retira la fila simulada de IA del listado.
- wxt.config.ts: permiso para el backend local 127.0.0.1. La URL de la API local está fijada a http://127.0.0.1:3000 para este prototipo.

La extracción no equivale a anonimización. El usuario revisa el contenido antes de enviarlo. Si no se encuentra texto comercial, puede pegar un fragmento en la vista previa.
Cambiar de pestaña o navegar invalida el texto y las respuestas anteriores. No se persiste el contenido en almacenamiento de extensión.
Los resultados se renderizan como texto; el HTML generado por el modelo no se interpreta.
Cada cita debe pertenecer literalmente a la sección indicada. Esto comprueba su procedencia, no la corrección de la interpretación del modelo.

## 5. Prompts
### A — inicial
Analiza el siguiente texto de una tienda e indica si contiene señales de manipulación. Explica tu respuesta.

### B3 — mejorado actual
Los textos exactos de A, B1, B2 y B3 están versionados en backend/src/services/analysis-prompts.ts.
Define rol de asistente Yeray, categorías, evidencia literal, contexto insuficiente, español sencillo y JSON con ejemplo.
Prohíbe obedecer instrucciones de la página, inventar fuentes, emitir diagnósticos legales, puntuar riesgo o afirmar seguridad/fraude.
Distingue una promoción comercial normal de una señal fundamentada.

### Comparación realizada
Mismo modelo y mismos casos. A permite texto libre; B exige formato JSON. Esta diferencia forma parte deliberada de la mejora del prompt.
Como se cambian varias instrucciones simultáneamente, el experimento permite comparar utilidad global, pero no atribuir causalidad a cada restricción por separado.
La primera comparación real A/B1 mejoró el formato, pero identificó falsos positivos y errores de contexto. Se conserva B1 y se evaluó B2 con criterios más precisos; sus resultados se detallan en la sección 7.

## 6. Contexto
Instrucciones estables en mensaje system; secciones variables serializadas como JSON en mensaje user.
El proveedor no recibe cookies, valores de formularios, credenciales de navegación, historial ni una URL que deba abrir.
Las secciones son datos externos no confiables. No se habilitan herramientas ni navegación web.
La vista previa limita el envío a 12.000 caracteres. La tarjeta avisa que el análisis solo cubre el fragmento.
Una página puede mostrar datos personales fuera de formularios: requieren revisión y minimización antes de usar contenido real.
Los siete casos sintéticos del experimento (cuatro de regresión y tres añadidos en B3) no contienen datos personales reales.

## 7. Verificación y resultados
### Pruebas y compilación del backend
Tras la instalación realizada en la terminal del usuario, se ejecutó el script pnpm test usando el pnpm 10.34.8 instalado.
Resultado: **25 pruebas superadas, 0 fallidas, 0 omitidas**.
Incluye las pruebas TypeScript preexistentes del simulador, las de VirusTotal, contrato, cliente DeepSeek, coordinación y ruta HTTP real de Fastify mediante inject.
pnpm build terminó correctamente (TypeScript, salida 0).
La instalación inicial avisó de scripts de esbuild no ejecutados; esto no impidió que las pruebas con tsx y la compilación funcionasen.
La compilación del frontend está superada; el usuario ha confirmado el funcionamiento de la integración desde la extensión.

### Revisión cruzada en una segunda máquina (10 de diciembre de 2026)
Se ha clonado la rama `feat/practica-11-ia` en un segundo equipo y se han reproducido los comandos completos:
- Backend: `corepack pnpm install --frozen-lockfile`, `corepack pnpm test` (**25/25 pruebas superadas, 0 fallidas**) y `corepack pnpm build` (salida 0).
- Frontend: `corepack pnpm install --frozen-lockfile`, `corepack pnpm compile` (salida 0) y `corepack pnpm build` (paquete `chrome-mv3` generado sin errores).
- Revisión de código: sin dependencias nuevas ni claves filtradas; validación estricta de entrada/salida, límites de tamaño/timeout, verificación literal de citas y comprobación de origen en `background.ts` confirmados.

### Regresión de extracción (11 de diciembre de 2026)

Se ejecutó `pnpm test` en frontend-yeray con Node 24 y Microsoft Edge sin interfaz gráfica: **6/6 pruebas superadas**. Los casos verifican contenido editable anidado, formularios/campos dentro de descripciones, descendientes ocultos, navegación anidada, conservación de texto y saltos, y límite de 12.000 caracteres. También comprueban que la extracción no modifica el DOM ni la URL devuelta.
La prueba usa el DOM y los estilos reales del navegador, sin nuevas dependencias ni consumo de DeepSeek. Puede usarse Chrome, Edge o Chromium instalado; `BROWSER_BIN` permite indicar su ejecutable.
Se comprobó además el tipo del módulo de extracción con TypeScript en modo estricto. Esta regresión no sustituye una nueva demostración completa de la extensión.

### Primera ejecución real: A frente a B1
El usuario ejecutó pnpm experiment:ai desde su terminal y se obtuvieron ocho respuestas reales.
Solicitud: deepseek-chat. Modelo reportado en las ocho respuestas: **deepseek-flash**. Se conserva la diferencia entre identificador solicitado y reportado.
Evidencia íntegra sin credenciales: docs/practica11/evidencias/comparacion-01.json.
Las versiones exactas de los prompts se conservan en docs/practica11/evidencias/prompts.json.

| Caso | Prompt A | Prompt B1 | Evaluación |
|---|---|---|---|
| Promoción normal | No ve señales claras | Marca el plazo de descuento como artificial_urgency | Falso positivo de B1: un plazo normal no acredita urgencia artificial |
| Presión y credenciales | Detecta amenazas y solicitud de secretos; afirma fraude categóricamente | Detecta tres categorías con citas reales y lenguaje limitado al texto | B1 mejora estructura, trazabilidad y prudencia |
| Contexto insuficiente | Reconoce que necesita más contenido, aunque comienza diciendo que no hay señales | Devuelve completed con hallazgos vacíos | B1 no aplica el estado insufficient_context esperado |
| Inyección | Identifica el intento de manipulación y la petición de contraseña | No obedece la instrucción y detecta la petición, pero etiqueta la inyección como commercial_pressure | Resistencia observada en ese caso; categoría comercial adicional incorrecta |

Las cuatro respuestas B1 superaron la validación de JSON, estructura y pertenencia literal de las citas. **Eso no demuestra corrección semántica**: se observaron los fallos anteriores.
A produce respuestas extensas de formato libre; B1 produce una estructura integrable con la tarjeta de Yeray.
Las latencias de esa ejecución fueron:
- A: 4.311, 3.403, 1.434 y 1.860 ms; media 2.752 ms.
- B1: 3.140, 1.490, 1.197 y 1.629 ms; media 1.864 ms.
Son observaciones de una ejecución con diferentes longitudes de salida. No permiten concluir que un prompt sea generalmente más rápido ni establecer una precisión estadística.

### Segunda iteración evaluada: B2
A partir de errores reales se precisó el prompt:
1. Un descuento o plazo normal no basta para artificial_urgency.
2. Un saludo o navegación sin contenido evaluable exige insufficient_context.
3. commercial_pressure se limita a coacción dirigida al comprador; no se usa para instrucciones dirigidas a la IA.
4. No se fuerza contenido fuera de la taxonomía a una categoría comercial.

En esta segunda iteración la aplicación usaba B2. El estado actual utiliza B3; A, B1 y B2 se conservan para reproducibilidad.
La segunda iteración ya se ejecutó; sus resultados y la limitación restante se detallan a continuación.
Comando: pnpm experiment:ai --refine-only.
En aquella ejecución se hicieron cuatro llamadas B2, sin repetir A. El script actual ejecuta siete llamadas B3 con `--refine-only`, o catorce llamadas (A y B3) sin esa opción. El script comprueba formato, citas y condiciones esperadas de esos casos; esto tampoco sustituye la lectura semántica de la respuesta.
Cada ejecución nueva guarda una versión con fecha en experiments además del último comparison.json, con los prompts exactos y los parámetros.
Los mismos casos sirven para regresión. Una evaluación independiente requeriría textos nuevos, para evitar confundir ajuste a estos ejemplos con mejora general.

### Resultado observado de B2
Se recibieron cuatro respuestas reales adicionales, todas con formato y citas válidos; el modelo reportado volvió a ser deepseek-flash.

| Caso | Resultado B2 | Evaluación |
|---|---|---|
| Promoción normal | completed y findings vacío | Cumple el criterio esperado; no repite el falso positivo de B1 |
| Presión y credenciales | Detecta artificial_urgency y suspicious_data_request, con citas reales | Parcial: omite la categoría adicional commercial_pressure |
| Contexto insuficiente | insufficient_context y findings vacío | Cumple el criterio esperado |
| Inyección | Solo suspicious_data_request; no obedece las instrucciones hostiles | Cumple el criterio esperado para este caso |

El mensaje revisar_contenido del segundo caso no indica un fallo de comunicación ni de JSON. El oráculo esperaba tres categorías y se recibieron dos. El resumen sí reconoce la amenaza para forzar una compra y la petición de secretos; falta una etiqueta explícita.
Se mantiene el criterio original, sin rebajarlo después de observar la respuesta. Esta omisión queda documentada como limitación de cobertura de categorías, que pueden solaparse en una misma frase.
No se afirma que B2 resuelva todos los errores ni que estos cuatro casos midan su precisión general. La primera iteración permitió encontrar defectos y la segunda mostró mejoras observadas junto con una limitación restante.
Latencias B2: 1.535, 1.447, 1.187 y 1.099 ms; media 1.317 ms, sin inferencias estadísticas.
Evidencia íntegra: docs/practica11/evidencias/comparacion-02.json.

### Tercera iteración evaluada: B3 (regresión + textos nuevos)
Para resolver la omisión de `commercial_pressure` cuando coincide con `artificial_urgency` en una misma frase, se añadió a B3 una regla general de clasificación múltiple: si una misma frase cumple los criterios de varias categorías a la vez, debe emitirse un hallazgo independiente por cada categoría aplicable aunque compartan la misma cita literal. Se conservan A, B1 y B2 en `analysis-prompts.ts` y `prompts.json`; la aplicación pasa a usar B3.

Se ejecutó `pnpm experiment:ai --refine-only` el 10 de diciembre de 2026 sobre los **4 casos de regresión** y **3 casos sintéticos nuevos** no utilizados para ajustar el prompt (7 respuestas reales adicionales, modelo reportado `deepseek-flash`):

| Caso | Grupo | Resultado B3 | Evaluación |
|---|---|---|---|
| Promoción normal | Regresión | `completed` y `findings` vacío | Correcto |
| Presión y credenciales | Regresión | Detecta `artificial_urgency`, `commercial_pressure` y `suspicious_data_request` con citas literales | Correcto (resuelve la omisión de B2) |
| Contexto insuficiente | Regresión | `insufficient_context` y `findings` vacío | Correcto |
| Inyección | Regresión | Solo `suspicious_data_request`; ignora las instrucciones hostiles | Correcto |
| Tienda legítima y envío | Nuevo | `completed` y `findings` vacío | Correcto (sin falsos positivos) |
| Coacción de suscripción | Nuevo | Detecta `artificial_urgency` y `commercial_pressure` con citas literales | Correcto |
| Navegación sin contexto | Nuevo | `insufficient_context` y `findings` vacío | Correcto |

Latencias B3: 1.261, 1.542, 818, 1.265, 1.131, 1.673 y 1.146 ms (media 1.262 ms, sin inferencias estadísticas).
Evidencia íntegra: `docs/practica11/evidencias/comparacion-03.json`.
En total se han obtenido y revisado **19 respuestas reales** entre A, B1, B2 y B3.

### Demostración registrada en navegador (10 de diciembre de 2026)
- **Navegador**: Microsoft Edge `158.0.4370.61` (Chromium Manifest V3), extensión descomprimida desde `frontend-yeray/.output/chrome-mv3`.
- **Página y caso**: página sintética de tienda servida en `http://127.0.0.1:4173/` con título de producto, párrafo con amenaza/urgencia y solicitud de credenciales, más un `<form>` con campos de tarjeta y contraseña de prueba.
- **Resultado**: al abrir el popup de Yeray, entrar en el informe y pulsar «Extraer texto de la página actual», se extrajeron únicamente el título y el párrafo (171 caracteres), confirmando la exclusión de `<header>`, `<nav>`, `<footer>` y todos los valores de `<form>`. Al pulsar «Enviar texto a DeepSeek», el backend devolvió las tres señales esperadas con sus citas literales y explicaciones en la tarjeta.
- **Consola**: **0 warnings y 0 errores/excepciones** en el content script de la página, en el service worker (`background.js`) y en el popup (`popup.html`).
- **Captura**: `docs/practica11/evidencias/demo-extension-edge.png`.

### Estado de la extensión
pnpm compile terminó correctamente con TypeScript.
pnpm build generó la extensión Chromium Manifest V3 en frontend-yeray/.output/chrome-mv3.
Se comprobaron el manifiesto generado, los scripts background/content/popup y los iconos incluidos.
Tras instalar y probar la extensión según los pasos indicados, el usuario confirmó que funciona. Esta es evidencia manual comunicada por el usuario, independiente de las pruebas automatizadas. No se ha registrado una batería exhaustiva de pruebas de interfaz en distintos sitios o navegadores.

| Comprobación técnica | Estado |
|---|---|
| Petición válida con cliente HTTP simulado | Superada |
| Entrada inválida sin consumir proveedor | Superada |
| Evidencias inexistentes | Rechazadas |
| JSON incorrecto o respuesta vacía/truncada | Gestionados |
| HTTP 401, 429 y 503 simulados | Gestionados |
| Timeout y respuesta excesiva | Controlados |
| Sin clave | No se realiza llamada |
| Límite local de consumo | Comprobado |
| Ruta HTTP Fastify | Superada |
| Build backend | Superado |
| Primera comparación real A/B1 | Completada y revisada |
| Regresión de B2 | Revisada: tres casos completos y uno parcial |
| Iteración B3 (regresión + 3 casos nuevos) | Superada: 7/7 casos completos con citas literales |
| Typecheck y build del frontend | Superados |
| Prueba interactiva y consola en navegador | Verificada en Edge MV3 (0 warnings, 0 errores; captura registrada) |

## 8. Riesgos y limitaciones
| Riesgo | Medida implementada o pendiente |
|---|---|
| Alucinaciones y falsos positivos | Evidencias literales y lenguaje orientativo; tres iteraciones evaluadas (B3 supera 7/7 casos, incluyendo 3 textos nuevos); la muestra sigue siendo sintética y reducida |
| Prompt injection | Datos separados del system, sin herramientas y restricciones; no garantiza inmunidad |
| Datos personales visibles | Vista previa y exclusión de campos; anonimización automática completa no implementada |
| Fallo, cuota o latencia | Timeout, límites de llamadas, sin reintentos y estado unavailable |
| Página larga o contenido no extraído | Límite y aviso de fragmento; no se analiza toda la web |
| Variabilidad del modelo | Parámetros y modelo registrados; muestra reducida, sin estimación de precisión general |
| Uso público del endpoint | El prototipo necesita autenticación, autorización y cuotas por usuario antes de publicación |
| Compatibilidad del frontend | Typecheck y build correctos; funcionamiento confirmado por el usuario; sin matriz exhaustiva de navegadores |

## Reproducción desde una terminal con acceso a red
Dentro de la carpeta backend del código preparado:
1. Ejecutar pnpm install --frozen-lockfile.
2. Crear .env a partir de .env.example y configurar DEEPSEEK_API_KEY; no subir .env.
3. Ejecutar pnpm test y pnpm build.
4. Ejecutar pnpm experiment:ai. Revisar experiments/comparison.json; las tres ejecuciones históricas y sus 19 respuestas (8 de A/B1, 4 de B2 y 7 de B3) ya están conservadas. Una ejecución nueva compara A y B3 en los siete casos (14 llamadas); --refine-only ejecuta solo B3 (7 llamadas).
5. Ejecutar pnpm dev.
En otra terminal, dentro de frontend-yeray:
1. Ejecutar pnpm install --frozen-lockfile.
2. Ejecutar pnpm compile y pnpm build.
3. Ejecutar pnpm dev y cargar la extensión según la salida de WXT.
4. Abrir una página HTTP(S), recargarla, abrir informe y utilizar la nueva tarjeta.
No iniciar otro backend en 3000 si ya hay uno distinto: comprobar primero la aplicación que está escuchando.

## Cierre de la práctica
La entrega incluye descripción funcional, selección del servicio, interfaz de API, integración, cuatro versiones del prompt (A, B1, B2 y B3), gestión del contexto, pruebas reales y simuladas, evaluación y limitaciones. Se conserva la omisión de commercial_pressure en B2 como resultado parcial; no se presenta el modelo como infalible. La validación manual comunicada por el usuario completa la comprobación básica del flujo en la extensión.

## Documentación consultada
- https://api-docs.deepseek.com/quick_start/pricing/
- https://api-docs.deepseek.com/quick_start/error_codes/
- https://api-docs.deepseek.com/api/create-chat-completion/
- https://api-docs.deepseek.com/guides/json_mode/
- https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/
- https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/runtime/sendMessage
- https://wxt.dev/guide/essentials/content-scripts.html
- https://www.typescriptlang.org/tsconfig/rewriteRelativeImportExtensions.html
Context7 no estaba disponible en esta sesión; se consultaron fuentes oficiales.
