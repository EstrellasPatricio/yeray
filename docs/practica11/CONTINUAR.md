# Continuar y revisar la práctica 11
Rama: feat/practica-11-ia. Base: main, revisión 97d6e167455e70170aa1d51f44d497dae0c38cea.

## Qué está implementado
- Análisis de texto con DeepSeek a través del backend, endpoint POST /text-analysis.
- Vista previa editable y envío explícito desde el informe de la extensión.
- Validación de entrada, salida y pertenencia literal de cada evidencia.
- Manejo de respuestas inválidas, errores HTTP, timeout y límites locales de consumo.
- Prompts A, B1, B2 y B3; la aplicación utiliza B3.
- Experimento reproducible y diecinueve respuestas reales conservadas (comparaciones 01, 02 y 03).
- Memoria: ../Practica11_Yeray.md.
- La integración se ha probado end-to-end en Microsoft Edge MV3 (0 warnings/errores en consola) con captura en evidencias/demo-extension-edge.png.

## Verificación realizada
- Backend: pnpm test, 25 pruebas superadas; pnpm build correcto.
- Frontend: pnpm compile y pnpm build correctos en la verificación anterior.
- Regresión del 11/12/2026: pnpm test, 6/6 pruebas de extracción con DOM real en Edge sin interfaz gráfica; módulo de extracción comprobado con TypeScript estricto. Se excluyen también descendientes editables, formularios, campos, navegación y elementos ocultos.
- No se añaden dependencias.
- Las pruebas automatizadas simulan fallos del proveedor. Las diecinueve respuestas de los experimentos sí proceden de llamadas reales (8 de A/B1, 4 de B2 y 7 de B3).
- El funcionamiento manual confirmado no equivale a una batería exhaustiva de pruebas de interfaz.

## Pendientes para cerrar la revisión y entrega del equipo
- [x] Revisar el código y reproducir los comandos de comprobación en otra máquina (verificado el 10/12/2026: backend 25/25 tests + build OK; frontend compile + build OK; revisión de código sin incidencias).
- [x] Revisar la memoria frente a los ocho entregables del guion y corregir las referencias antiguas a B2, recuentos y esquema de comunicación (11/12/2026).
- [ ] Preparar el formato final que pida el profesor, si requiere uno distinto de la memoria Markdown.
- [x] Reproducir la demostración en la extensión y dejar una nota con página/caso, resultado, consola sin warnings/errores y navegador (Edge `158.0.4370.61`, `evidencias/demo-extension-edge.png`).
- [x] Revisar el resultado parcial de B2 y mejorar la cobertura de categorías con B3 repitiendo el experimento (`evidencias/comparacion-03.json`: 7/7 casos correctos).
- [x] Contrastar con textos nuevos no usados para ajustar el prompt (`tienda_legitima_envio`, `coaccion_suscripcion` y `navegacion_sin_contexto`: 3/3 correctos).
- [x] Analizar el solapamiento de cambios de popup y selección de texto con las PR #17 y #9 antes de integrar (ver sección siguiente; pendiente aplicar la resolución cuando se fusionen).
- [ ] Revisar la descripción final y obtener aprobación del equipo antes de fusionar.

## Coordinación con PR #17 y PR #9
- **PR #17** (`feat: conservar selección y borrador por pestaña y página`): solapamiento menor en `frontend-yeray/entrypoints/popup/App.tsx` (la PR #23 solo añade el import de `TextAnalysisPanel`, filtra `'ai'` de `currentChecks` y monta `<TextAnalysisPanel />` en la vista de informe). `content/App.tsx` (PR #17) y `content/index.tsx` (PR #23) no colisionan.
- **PR #9** (`feat: login, registro, logout y sesión persistente`): solapamiento alto en el popup. La PR #9 elimina `frontend-yeray/entrypoints/popup/App.css` (migra estilos a `style.css`), refactoriza `entrypoints/popup/App.tsx` y modifica `wxt.config.ts` y `package.json`. Al integrar ambas, habrá que trasladar los estilos `.ai-analysis-panel` a `style.css` y montar `<TextAnalysisPanel />` en la vista de informe resultante de la PR #9.

## Resultado parcial conocido: B2
En presion_y_credenciales, B2 identifica artificial_urgency y suspicious_data_request con citas reales y explica la amenaza para forzar una compra.
El criterio original también esperaba commercial_pressure. La etiqueta falta, por eso aparece revisar_contenido.
No se rebajó la expectativa después de observar la respuesta.
Los otros tres casos cumplen las condiciones esperadas.
Es una limitación semántica observada, no un fallo de HTTP, JSON ni de la comprobación de citas.

## Reproducir desde un clon real del repositorio
Usar Node 24 y pnpm 10.34.8. Obtener la rama:
```powershell
git fetch origin
git switch --track origin/feat/practica-11-ia
```
Si la rama local ya existe, cambiar a ella y actualizarla sin sobrescribir trabajo ajeno.

Backend:
```powershell
cd backend
corepack pnpm install --frozen-lockfile
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Configurar DEEPSEEK_API_KEY en .env; no sobrescribir un .env existente.
corepack pnpm test
corepack pnpm build
corepack pnpm start
```
Cada compañero necesita una credencial autorizada; no se publica la clave del ejemplo docente.
No ejecutar Copy-Item sobre una configuración ya existente.

Frontend, en otra terminal:
```powershell
cd frontend-yeray
corepack pnpm install --frozen-lockfile
corepack pnpm compile
corepack pnpm build
corepack pnpm test
```
Las pruebas requieren Chrome, Edge o Chromium instalado; configurar `BROWSER_BIN` si su ejecutable no está en una ubicación habitual. No consumen API.

En Chrome/Brave, abrir la gestión de extensiones, activar modo desarrollador y cargar .output/chrome-mv3.
Abrir y recargar una página HTTP(S); abrir Yeray, entrar en el informe y utilizar Análisis de texto con IA.
Extraer, revisar y enviar el fragmento. El backend de este prototipo debe escuchar en 127.0.0.1:3000.

## Experimentos y evidencias
Desde backend, con DEEPSEEK_API_KEY configurada:
```powershell
corepack pnpm experiment:ai
corepack pnpm experiment:ai --refine-only
```
El primer comando ejecuta A y B3 sobre siete casos (14 llamadas); el segundo ejecuta solo B3 sobre esos siete casos (7 llamadas). Se realizan llamadas facturables.
B1 permanece en analysis-prompts.ts y en evidencias/prompts.json; su ejecución original se conserva en comparacion-01.json.
La segunda ejecución (4 respuestas B2) está en comparacion-02.json. La tercera (7 respuestas B3) está en comparacion-03.json; junto con las 8 respuestas de A/B1 suman 19.
Los experimentos nuevos guardan la salida en backend/experiments, ignorado por Git. Revisar y copiar únicamente resultados sintéticos pertinentes a docs si se decide versionarlos.
JSON válido no garantiza clasificación correcta. Leer también el contenido, el contexto y las evidencias.

## Fuera del cierre académico mínimo
No se han implementado autenticación/autorización para este endpoint ni cuotas por usuario distribuidas. El límite actual es por proceso.
La URL local de la API está fijada para el prototipo.
Las otras tarjetas y puntuaciones preexistentes siguen siendo demostraciones; no deben presentarse como análisis reales de esta integración.
El texto visible puede contener datos personales aunque se excluyan formularios: revisar antes de enviarlo.
Estas cuestiones deben resolverse antes de un despliegue público.
