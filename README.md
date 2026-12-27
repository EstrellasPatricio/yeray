# Yeray

Yeray es una extensión de navegador del grupo **Las Estrellas Patricio** que ayuda a identificar indicios de riesgo en tiendas en línea. Permite consultar señales de reputación y enviar reportes voluntarios sobre páginas sospechosas. Los resultados son orientativos: no garantizan la seguridad de una tienda.

## Estado del proyecto

| Funcionalidad | Estado |
| --- | --- |
| Extensión (popup, interfaz en página y preferencias) | Implementada; parte de las pantallas de análisis todavía usa datos de demostración. |
| API Fastify y consulta de reputación de VirusTotal | Implementadas; sin clave o sin resultado, el servicio devuelve una respuesta no disponible. |
| Registro e inicio de sesión con Supabase | Implementados. Requieren configurar Supabase Auth. |
| Reportes de páginas (experimento B de P10) | Integrados en la extensión: envío, historial privado y exportación CSV/HTML. |
| Evidencias en reportes | Validación de formato, tamaño y cabecera de imagen; se guardan metadatos, no el archivo completo. |
| Análisis de reportes mediante IA | Punto de integración y aislamiento de entradas preparado; el evaluador de IA no está conectado a un proveedor por defecto. |
| Análisis de texto (P11) | Integrado mediante DeepSeek; requiere clave del servidor y envío explícito del texto revisado. |
| Redis y servicio de análisis Python | Arquitectura prevista; no son necesarios para ejecutar esta versión. |

## Puesta en marcha

### Requisitos

- Node.js 22 (preferiblemente la última versión de la rama 22) o 24.
- pnpm **10.34.8** para ambos componentes.
- Chrome o Edge actualizado para cargar la extensión Manifest V3.
- Un proyecto Supabase con autenticación por correo/contraseña para enviar y consultar reportes.
- Clave de VirusTotal opcional para consultar reputación real.

### 1. Arrancar el backend

Desde la raíz del repositorio:

```bash
cd backend
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

En PowerShell, usa `Copy-Item .env.example .env` en lugar de `cp` si lo prefieres. Edita el archivo `backend/.env` antes de iniciar el servidor para activar las integraciones:

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto de la API; por defecto, 3000. |
| `CORS_ORIGIN` | Orígenes web permitidos (separados por comas); por defecto, `http://localhost:5173`. |
| `SUPABASE_URL` | URL del proyecto Supabase. |
| `SUPABASE_KEY` | Clave pública (publishable/anon) del proyecto; las operaciones de reportes utilizan el token del usuario y RLS. No usar la clave service role. |
| `VIRUSTOTAL_API_KEY` | Clave del servidor para la consulta de reputación; opcional. |
| `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL` | Clave y modelo del análisis textual de P11; opcionales (modelo por defecto: `deepseek-chat`). |
| `REPORT_RATE_LIMIT_PER_MIN`, `REPORT_RATE_LIMIT_PER_HOUR`, `REPORT_RATE_LIMIT_PER_DAY` | Cuotas de creación (1/min, 5/h, 10/día). |
| `REPORT_EXPORT_RATE_LIMIT_PER_MIN`, `REPORT_EXPORT_RATE_LIMIT_PER_HOUR`, `REPORT_EXPORT_RATE_LIMIT_PER_DAY` | Cuotas de exportación (5/min, 20/h, 50/día). |
| `REPORT_MAX_CONCURRENT_PER_USER` | Límite de operaciones simultáneas (2). |
| `ANALYSIS_CACHE_TTL_MS`, `ANALYSIS_CACHE_MAX_ENTRIES` | TTL de reputación (7 200 000 ms) y máximo de entradas en memoria (500). |

Antes de usar reportes, ejecuta [`backend/sql/001_create_page_reports.sql`](backend/sql/001_create_page_reports.sql) en el SQL Editor de **tu proyecto Supabase**. Crea la tabla `public.page_reports`, índices y políticas RLS por `auth.uid()`. Habilita el proveedor de correo/contraseña en Auth; si se exige confirmación por correo, confírmala antes de iniciar sesión. No es necesario aplicar el DBML: es un modelo de diseño, no una migración.

La API responde en `http://localhost:3000/ping`. Sin Supabase, el servidor puede arrancar, pero no se pueden usar las funciones autenticadas. Para compilar y arrancar sin el modo watch: `pnpm build` y `pnpm start`.

Alternativa con Docker (desde `backend/` y después de preparar `.env`):

```bash
docker compose up --build
```

### 2. Cargar la extensión

En otra terminal, desde la raíz:

```bash
cd frontend-yeray
pnpm install --frozen-lockfile
pnpm run compile
pnpm run build
pnpm test
```

1. Abre `chrome://extensions` o `edge://extensions`.
2. Activa el modo de desarrollador y pulsa **Cargar descomprimida**.
3. Selecciona la carpeta `frontend-yeray/.output/chrome-mv3/` generada por WXT.
4. Abre una página web pública y pulsa sobre el icono de Yeray.

La extensión apunta a `http://localhost:3000` por defecto. Si necesitas cambiarlo, copia [`frontend-yeray/.env.example`](frontend-yeray/.env.example) a `.env` y configura `VITE_API_BASE_URL` antes de compilar. Para un host distinto de localhost o 127.0.0.1, añade únicamente su patrón a `host_permissions` en [`wxt.config.ts`](frontend-yeray/wxt.config.ts). Usa HTTPS para cualquier backend remoto. Nunca introduzcas secretos en variables `VITE_*`: se incluyen en el código distribuido.

Para desarrollo interactivo puedes usar `pnpm dev` (WXT). La build no debe subirse al repositorio.

### 3. Probar los reportes

1. Desde el icono de cuenta del popup, crea una cuenta o inicia sesión.
2. En la página que quieras reportar, pulsa **Reportar**. Selecciona al menos un motivo e indica la peligrosidad.
3. Opcionalmente, selecciona texto sospechoso en la página, vuelve a abrir el popup y regresa al formulario antes de rellenar los demás datos. También puedes añadir detalles y una referencia de evidencia.
4. Envía el reporte. El backend valida, evalúa las señales disponibles y guarda el resultado en Supabase.
5. Abre **Historial → Mis reportes**. Comprueba que aparece el reporte y que se puede exportar a CSV o HTML.
6. Cierra sesión e inicia sesión con otra cuenta: no debe aparecer el reporte de la primera.

La selección de texto se asocia a la URL minimizada y se guarda temporalmente en el almacenamiento de sesión del navegador. Evita reportar contraseñas, datos de pago o datos personales. La actividad local y las pantallas de análisis de demostración son distintas del historial privado de reportes.

### 4. Probar el análisis de texto (P11)

1. Abre el informe de seguridad de la página actual.
2. En **Análisis de texto con IA**, extrae el contenido y revisa el fragmento antes de enviarlo. Elimina datos personales.
3. Envía el texto a DeepSeek y comprueba el resultado orientativo. Sin clave del servidor, el análisis se indica como no disponible.

## Arquitectura

```text
Página web
    │ selección explícita de texto
    ▼
Content script ──► Background (selección temporal)
                        │
                        ▼
Popup React/WXT ──► Cliente HTTP (utils/api.ts)
                        │
                        ▼
                    Fastify API
                    ├─ Auth ────────────► Supabase Auth
                    ├─ Reportes ────────► PostgreSQL/Supabase (RLS)
                    │     ├─ Validación, límites y exportación
                    │     ├─ Caché en memoria
                    │     └─ VirusTotal / evaluador IA opcional
                    ├─ Reputación ───────► VirusTotal
                    └─ Análisis textual ─► DeepSeek (P11)
```

## Dónde está cada cosa

### Código de la extensión

| Ruta | Contenido |
| --- | --- |
| [`frontend-yeray/`](frontend-yeray/) | Proyecto WXT + React + TypeScript de la extensión. |
| [`frontend-yeray/entrypoints/popup/App.tsx`](frontend-yeray/entrypoints/popup/App.tsx) | Inicio, informe de seguridad, formulario de reporte, historial, cuenta y preferencias. |
| [`frontend-yeray/entrypoints/popup/App.css`](frontend-yeray/entrypoints/popup/App.css) | Estilos del popup, incluyendo reportes y autenticación. |
| [`frontend-yeray/entrypoints/content/App.tsx`](frontend-yeray/entrypoints/content/App.tsx) | Aviso de demostración y selección de texto sospechoso. |
| [`frontend-yeray/entrypoints/content/index.tsx`](frontend-yeray/entrypoints/content/index.tsx) | Inserción de la interfaz en las páginas. |
| [`frontend-yeray/entrypoints/background.ts`](frontend-yeray/entrypoints/background.ts) | Mensajes de selección, almacenamiento temporal y envío explícito del análisis textual. |
| [`frontend-yeray/utils/api.ts`](frontend-yeray/utils/api.ts) | Cliente HTTP, tipos, sesión, minimización de URL, evidencia y descarga de exportaciones. |
| [`frontend-yeray/wxt.config.ts`](frontend-yeray/wxt.config.ts) | Manifest, permisos e iconos. |
| [`frontend-yeray/public/icon/`](frontend-yeray/public/icon/) | Iconos de la extensión. |

### Backend y datos

| Ruta | Contenido |
| --- | --- |
| [`backend/src/server.ts`](backend/src/server.ts) | Entrada y arranque del servidor. |
| [`backend/src/app.ts`](backend/src/app.ts) | Configuración Fastify, rutas e inyección de dependencias para las pruebas. |
| [`backend/src/controllers/`](backend/src/controllers/) | Endpoints de salud, reputación, análisis textual, autenticación y reportes. |
| [`backend/src/services/reports.service.ts`](backend/src/services/reports.service.ts) | Flujo de creación, consulta, evaluación y exportación de reportes. |
| [`backend/src/services/report-security.ts`](backend/src/services/report-security.ts) | Validación y minimización de datos, identificadores y evidencias. |
| [`backend/src/services/auth.ts`](backend/src/services/auth.ts) | Registro, autenticación y verificación de tokens. |
| [`backend/src/services/report-export.ts`](backend/src/services/report-export.ts) | Exportación segura a CSV y HTML. |
| [`backend/src/services/rate-limit.ts`](backend/src/services/rate-limit.ts) | Cuotas y concurrencia por usuario. |
| [`backend/src/services/analysis-cache.ts`](backend/src/services/analysis-cache.ts) | Caché y deduplicación del análisis. |
| [`backend/src/services/ai-isolation.ts`](backend/src/services/ai-isolation.ts) | Encapsulado de datos y regla de combinación de señales de riesgo. |
| [`backend/src/services/virustotal.ts`](backend/src/services/virustotal.ts) | Cliente del proveedor de reputación. |
| [`backend/src/services/virustotal-simulator.ts`](backend/src/services/virustotal-simulator.ts) | Simulador de reputación para pruebas. |
| [`backend/src/repositories/`](backend/src/repositories/) | Conexión a Supabase y persistencia de reportes. |
| [`backend/src/types/reports.ts`](backend/src/types/reports.ts) | Tipos y contratos internos de reportes. |
| [`backend/sql/001_create_page_reports.sql`](backend/sql/001_create_page_reports.sql) | Esquema desplegable de reportes y políticas RLS. |
| [`db/model.dbml`](db/model.dbml) | Modelo de datos de diseño. |

### API del backend

| Método y ruta | Autenticación | Uso |
| --- | --- | --- |
| `GET /ping` | No | Comprobar el servidor. |
| `POST /reputation` | No | Consultar reputación del origen web. |
| `POST /text-analysis` | No | Analizar el texto revisado y enviado explícitamente desde el popup (P11). |
| `POST /auth/signup` | No | Crear una cuenta. |
| `POST /auth/signin` | No | Iniciar sesión. |
| `GET /auth/me` | Bearer | Consultar la cuenta autenticada. |
| `POST /reports` | Bearer | Crear un reporte del usuario autenticado. |
| `GET /reports` | Bearer | Listar reportes propios; admite filtros y paginación. |
| `GET /reports/:id` | Bearer | Obtener un reporte propio. |
| `GET /reports/:id/export?format=csv` | Bearer | Descargar CSV o HTML (`format=html`). |

## Prácticas y documentación

| Ubicación | Contenido |
| --- | --- |
| [`p10/README.md`](p10/README.md) | Índice de la práctica 10. |
| [`p10/Informe_P10_Yerai.md`](p10/Informe_P10_Yerai.md) | Diseño, análisis comparativo A/B, resultados, prompts y conclusiones de P10. |
| [`p10/modelos/`](p10/modelos/) | Fuentes PlantUML de [Secure Tropos](p10/modelos/secure-tropos.puml) y [DSM](p10/modelos/dsm_reportes.puml). |
| [`p10/diagramas/`](p10/diagramas/) | Diagramas visuales de los modelos. |
| [`Exp-A`](https://github.com/EstrellasPatricio/yeray/tree/Exp-A) | Rama histórica del experimento con contexto textual; no se integra por sus carencias de autorización. |
| [`Exp-B`](https://github.com/EstrellasPatricio/yeray/tree/Exp-B) | Rama histórica del experimento con Secure Tropos y DSM; su funcionalidad está incorporada en el código de la extensión y el backend. |
| [`docs/Practica11_Yeray.md`](docs/Practica11_Yeray.md) | P11: análisis textual con IA, ya integrado en `main` y conservado junto a P10. |
| [`docs/specs/`](docs/specs/) y [`docs/plans/`](docs/plans/) | Especificaciones y planes del backend y reputación. |
| [`docs/superpowers/`](docs/superpowers/) | Especificación y plan del simulador de VirusTotal. |
| [`docs/open-source/`](docs/open-source/) y [`community-readiness.md`](community-readiness.md) | Documentación de estrategia open source, gobernanza, sostenibilidad y preparación del proyecto. |
| [`scrum-meetings/`](scrum-meetings/) | Evidencias de reuniones Scrum. |
| [`url-info/README.md`](url-info/README.md) | Información de referencia de URL y reputación. |
| [`AGENTS.md`](AGENTS.md) | Convenciones de trabajo, pnpm, GPLv3, seguridad y verificación. |

Los resultados históricos de P10 se conservan sin modificarlos. Los archivos ejecutables están en `backend/` y `frontend-yeray/`; no hay que instalar una segunda extensión ni cambiar a `Exp-B`.

## Pruebas y calidad

Desde la raíz, ejecuta en cada componente:

```bash
cd backend
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

```bash
cd frontend-yeray
pnpm install --frozen-lockfile
pnpm run compile
pnpm run build
pnpm test
```

Las pruebas del backend están junto al código (`backend/src/**/*.test.ts`) y en [`backend/test/virustotal.test.mjs`](backend/test/virustotal.test.mjs). Incluyen autorización, aislamiento entre usuarios, validación, exportación, límites, caché y señales de IA; usan dobles de prueba y no requieren una cuenta real ni claves externas.

Los workflows de CI se encuentran en [`backend.yml`](.github/workflows/backend.yml) y [`frontend.yml`](.github/workflows/frontend.yml). La comprobación de extremo a extremo con Supabase real requiere configurar y aplicar el SQL indicados arriba.

**Límites actuales:** cuotas y caché en memoria por proceso (no distribuidas); las políticas RLS protegen la propiedad de los reportes, pero las cuotas se aplican en la API, no en la base de datos. No hay subida de archivos binarios, renovación automática del token ni garantía contra toda inyección de prompts. El evaluador de IA de reportes es opcional; las pruebas no sustituyen una auditoría de seguridad ni validan RLS en un proyecto desplegado.

## Equipo

Proyecto de **Las Estrellas Patricio**.

- Jose González Blanco
- Sofía Si Villalba Jiménez
- Alejandro Jiménez González
- Adrián Tejada Macías
- Soraya Bennai Sadqi
- Manuel Espinosa Llabrés
- Salma Boulagna Moreno
- Gonzalo Ruiz Sánchez
- Alberto Banderas Sánchez
