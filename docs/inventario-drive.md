# Inventario documental de EstrellasPatricio

Conciliación de la carpeta compartida de Google Drive y la rama `main` del repositorio, realizada el 27 de diciembre de 2026. La revisión incluye las subcarpetas y el documento principal al que apunta el acceso directo. Se han identificado 24 elementos documentales: 9 ya representados en el repositorio, 14 incorporados en esta actualización y 1 excluido por seguridad.

Esta documentación conserva el contexto histórico y académico del proyecto. Las maquetas, los diseños iniciales y la planificación no constituyen una descripción del comportamiento actual de la extensión. Para desarrollar o ejecutar el proyecto se deben consultar el README, las especificaciones vigentes y el código.

## Documentación general y entregables

| Elemento en Drive | Ubicación en el repositorio | Tratamiento |
| --- | --- | --- |
| Las Estrellas Patricio (acceso directo a documento) | [Las Estrellas Patricio](entregables/las-estrellas-patricio.md) | Texto y tablas en Markdown; se omiten correos personales y enlaces privados. |
| PlantillaConOps_v1.1.docx | [Concepto de operaciones](entregables/conops.md) y [recursos gráficos](entregables/conops-imagenes/) | Documento cumplimentado, convertido a Markdown con sus cuatro imágenes, sin correos personales. |
| GUIÓN DE LA PRESENTACIÓN | [Guion](presentacion/guion-presentacion.docx) | Exportación DOCX. |
| PlantillaPresentacionesFinales.pptx | [Presentación final](presentacion/presentacion-final.pptx) | Copia del fichero original. |
| Organización Yeray | [Métricas y KPIs](gestion/metricas-kpis.md), [XP](gestion/practicas-xp.md), [plan de la semana 1](gestion/semana-1-plan-inicial.md), [sprint único](gestion/sprint-unico.md) | Cuatro hojas de trabajo en Markdown con valores estáticos; se excluye la disponibilidad personal. |
| Datos env supabase | No versionado | Documento de configuración privada; las credenciales se gestionan fuera de Git. |
| Yeray.html | [Maqueta de Yeray](maquetas/Yeray.html) | Prototipo histórico, no código de la extensión. |
| alerta.html | [Maqueta de alerta](maquetas/alerta.html) | Prototipo histórico, no código de la extensión. |
| Yerai-palette.css | [Paleta](maquetas/Yerai-palette.css) | Recurso visual de las maquetas. |

## Práctica 10

| Elemento en Drive | Ubicación en el repositorio | Tratamiento |
| --- | --- | --- |
| dsm_reportes.png | [Diagrama DSM](../p10/diagramas/dsm_reportes.png) | Ya existente, mismos bytes. |
| dsm_reportes.puml | [Fuente DSM](../p10/modelos/dsm_reportes.puml) | Ya existente, equivalente tras normalizar saltos de línea. |
| secure-tropos.png | [Diagrama Secure Tropos](../p10/diagramas/secure-tropos.png) | Ya existente, mismos bytes. |
| secure-tropos.puml | [Fuente Secure Tropos](../p10/modelos/secure-tropos.puml) | Ya existente, equivalente tras normalizar saltos de línea. |
| guia-cambios-vpp-secure-tropos.md | [Guía de Visual Paradigm](../p10/guia-cambios-vpp-secure-tropos.md) | Incorporación. La guía hace referencia a un proyecto VPP no incluido en la carpeta inventariada. |

## Preparación del proyecto open source

Los cuatro documentos de esta carpeta ya están versionados con contenido idéntico.

| Elemento en Drive | Ubicación en el repositorio |
| --- | --- |
| open-source-strategy.md | [Estrategia](open-source/open-source-strategy.md) |
| technical-readiness.md | [Preparación técnica](open-source/technical-readiness.md) |
| governance-and-sustainability.md | [Gobernanza y sostenibilidad](open-source/governance-and-sustainability.md) |
| community-readiness.md | [Preparación de la comunidad](open-source/community-readiness.md) |

## Documentación técnica inicial

| Elemento en Drive | Ubicación en el repositorio | Tratamiento |
| --- | --- | --- |
| Recorrido completo | [Recorrido completo](entregables/recorrido-completo.docx) | Exportación con capturas originales. |
| pull_request_template.md | [Plantilla activa](../.github/pull_request_template.md) | Ya existente, mismo contenido semántico tras eliminar escapes de Markdown y espacios de exportación. |
| conectar-virustotal.md | [Investigación de VirusTotal](investigacion-inicial/conectar-virustotal.md) | Copia saneada: no incluye usuario, contraseña ni clave de API. Las cuotas son históricas. |
| Stack.md | [Investigación del stack](investigacion-inicial/Stack.md) | Investigación histórica. |
| frontend_extension.md | [Investigación de la extensión](investigacion-inicial/frontend_extension.md) | Investigación histórica. |
| ALMACENAMIENTO.md | [Investigación de almacenamiento](investigacion-inicial/ALMACENAMIENTO.md) | Investigación histórica. |

## Límites de la sincronización

- Los originales permanecen en Drive; no se ha modificado ni eliminado material compartido.
- Se han mantenido los archivos binarios exportados cuya publicación no exige eliminar datos privados. El documento principal y ConOps se han convertido a Markdown para que su contenido sea trazable y revisable en Git. No se conserva la maquetación de Word, y la planificación no incluye fórmulas editables.
- Se preservan las asignaciones y las estimaciones del trabajo del equipo, pero no la pestaña con calendarios de disponibilidad individuales.
- Los documentos de configuración privada y las credenciales nunca deben subirse al repositorio. La clave de VirusTotal y la contraseña presentes en la investigación original deben revisarse y rotarse si siguen activas.
- La sincronización es una instantánea del Drive en la fecha indicada, no una sincronización automática ni una revisión de vigencia de todas las afirmaciones históricas.
