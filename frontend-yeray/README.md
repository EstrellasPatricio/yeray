# Extensión Yeray (WXT + React)

Proyecto React, TypeScript y WXT. El [README principal](../README.md) contiene la instalación del backend, la carga de la extensión y el mapa completo de código y documentación.

- [Popup (incluidos cuenta, reporte e historial)](entrypoints/popup/App.tsx)
- [Content script y selección de texto](entrypoints/content/App.tsx)
- [Panel de análisis textual (P11)](components/TextAnalysisPanel.tsx)
- [Background](entrypoints/background.ts)
- [Cliente API](utils/api.ts)
- [Configuración del manifest](wxt.config.ts)

## Requisitos y comandos

Desde esta carpeta y con pnpm 10.34.8 (ver `pnpm-lock.yaml`):

```bash
pnpm install --frozen-lockfile
pnpm dev            # extensión en modo desarrollo (servidor en el puerto 3100)
pnpm run compile    # comprobación de tipos
pnpm run build      # compilación en .output/chrome-mv3
pnpm test           # pruebas unitarias (Vitest + node:test)
```

Carga `.output/chrome-mv3/` como extensión sin empaquetar en Chrome o Edge. La API por defecto es `http://localhost:3000`.

## Variables de entorno

Copia `.env.example` como `.env`. No pongas secretos: las variables `VITE_` y `WXT_` acaban dentro del código de la extensión.

| Variable | Uso |
| --- | --- |
| `VITE_API_BASE_URL` / `WXT_API_BASE_URL` | URL base de la API principal. Por defecto `http://localhost:3000`. |
| `WXT_AUTH_MOCK` | `true` usa un cliente de autenticación simulado que no necesita backend. |
| `WXT_AUTH_MOCK_EMAIL_CONFIRMATION` | Con el mock, `true` simula que el registro exige confirmar el correo. |
| `WXT_REPUTATION_MOCK` | Escenario simulado de la consulta de reputación (por ejemplo `rate_limited`). Vacío usa el backend. |

## Documentación adicional

- Contrato de autenticación: [docs/contrato-api-auth.md](docs/contrato-api-auth.md).
- Estado degradado de VirusTotal: [docs/estado-degradado-virustotal.md](docs/estado-degradado-virustotal.md).
