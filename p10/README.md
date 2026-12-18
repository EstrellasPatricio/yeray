# Práctica P10

[Informe y análisis comparativo de los experimentos A y B](Informe_P10_Yerai.md) sobre el desarrollo de reportes de Yerai mediante ingeniería de contexto y modelos de seguridad.

El informe incluye la funcionalidad seleccionada, los modelos utilizados como contexto, las condiciones de ambos experimentos, los resultados de compilación y pruebas, la tabla comparativa, las siete cuestiones de análisis, las conclusiones y los prompts ejecutados.

## Integración en el producto

La rama histórica [Exp-B](https://github.com/EstrellasPatricio/yeray/tree/Exp-B) conserva la ejecución del experimento. Su módulo de reportes se integra en [la extensión](../frontend-yeray/entrypoints/popup/App.tsx), [el backend](../backend/src/services/reports.service.ts) y [la migración SQL](../backend/sql/001_create_page_reports.sql). Consulta el [README principal](../README.md) para ejecutar la aplicación y encontrar cada componente.
