# Continuar y revisar la práctica 11
Rama: feat/practica-11-ia. Base: main, revisión 97d6e167455e70170aa1d51f44d497dae0c38cea.

## Qué está implementado
- Análisis de texto con DeepSeek a través del backend, endpoint POST /text-analysis.
- Vista previa editable y envío explícito desde el informe de la extensión.
- Validación de entrada, salida y pertenencia literal de cada evidencia.
- Manejo de respuestas inválidas, errores HTTP, timeout y límites locales de consumo.
- Prompts A, B1 y B2; la aplicación utiliza B2.
- Experimento reproducible y doce respuestas reales conservadas.
- Memoria: ../Practica11_Yeray.md.
- La integración se ha probado manualmente y el usuario confirmó que funciona.

## Verificación realizada
- Backend: pnpm test, 25 pruebas superadas; pnpm build correcto.
- Frontend: pnpm compile y pnpm build correctos.
- No se añaden dependencias.
- Las pruebas automatizadas simulan fallos del proveedor. Las doce respuestas de los experimentos sí proceden de llamadas reales.
- El funcionamiento manual confirmado no equivale a una batería exhaustiva de pruebas de interfaz.

## Pendientes para cerrar la revisión y entrega del equipo
- [ ] Revisar el código y reproducir los comandos de comprobación en otra máquina.
- [ ] Revisar la memoria frente a los ocho entregables del guion, completar los datos del grupo y preparar el formato final que pida el profesor.
- [ ] Reproducir la demostración en la extensión y dejar una nota con página/caso, resultado y navegador; añadir capturas si el equipo decide usarlas en la entrega.
- [ ] Revisar el resultado parcial de B2 y acordar si se entrega documentado como limitación o se mejora la cobertura de categorías y se repite el experimento.
- [ ] Contrastar con algunos textos nuevos si se quiere sostener una mejora general: los cuatro ejemplos actuales son una muestra pequeña reutilizada para ajustar el prompt.
- [ ] Coordinar los cambios de popup y selección de texto con las PR #17 y #9 antes de integrar, para conservar el trabajo de los compañeros. Esta rama no integra esas PR.
- [ ] Revisar la descripción final y obtener aprobación del equipo antes de fusionar.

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
```
En Chrome/Brave, abrir la gestión de extensiones, activar modo desarrollador y cargar .output/chrome-mv3.
Abrir y recargar una página HTTP(S); abrir Yeray, entrar en el informe y utilizar Análisis de texto con IA.
Extraer, revisar y enviar el fragmento. El backend de este prototipo debe escuchar en 127.0.0.1:3000.

## Experimentos y evidencias
Desde backend, con DEEPSEEK_API_KEY configurada:
```powershell
corepack pnpm experiment:ai
corepack pnpm experiment:ai --refine-only
```
El primer comando ejecuta A y B2; el segundo ejecuta solo B2. Se realizan llamadas facturables.
B1 permanece en analysis-prompts.ts y en evidencias/prompts.json; su ejecución original se conserva en comparacion-01.json.
La segunda ejecución está en comparacion-02.json.
Los experimentos nuevos guardan la salida en backend/experiments, ignorado por Git. Revisar y copiar únicamente resultados sintéticos pertinentes a docs si se decide versionarlos.
JSON válido no garantiza clasificación correcta. Leer también el contenido, el contexto y las evidencias.

## Fuera del cierre académico mínimo
No se han implementado autenticación/autorización para este endpoint ni cuotas por usuario distribuidas. El límite actual es por proceso.
La URL local de la API está fijada para el prototipo.
Las otras tarjetas y puntuaciones preexistentes siguen siendo demostraciones; no deben presentarse como análisis reales de esta integración.
El texto visible puede contener datos personales aunque se excluyan formularios: revisar antes de enviarlo.
Estas cuestiones deben resolverse antes de un despliegue público.
