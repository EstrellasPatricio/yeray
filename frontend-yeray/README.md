# Extensión Yeray

Proyecto React, TypeScript y WXT. El [README principal](../README.md) contiene la instalación del backend, la carga de la extensión y el mapa completo de código y documentación.

- [Popup (incluidos cuenta, reporte e historial)](entrypoints/popup/App.tsx)
- [Content script y selección de texto](entrypoints/content/App.tsx)
- [Panel de análisis textual (P11)](components/TextAnalysisPanel.tsx)
- [Background](entrypoints/background.ts)
- [Cliente API](utils/api.ts)
- [Configuración del manifest](wxt.config.ts)

Desde esta carpeta y con pnpm 10.34.8:

```bash
pnpm install --frozen-lockfile
pnpm run compile
pnpm run build
pnpm test
```

Carga `.output/chrome-mv3/` en Chrome o Edge. La API por defecto es `http://localhost:3000`; consulta el README principal para configurar otra URL.
