# Guía para pulir el Secure Tropos en Visual Paradigm (`01.1 Tropos Analysis Diagram`)

La Fase 5 del guion exige que `secure-tropos.puml` sea una representación fiel del diagrama en Visual Paradigm (`ModeloSecureTropos_ReportePaginas.vpp`), y además alineado con la especificación acordada por el grupo en el Google Doc **`Las Estrellas Patricio`** (pestaña `P10 Descripcion de la funcionalidad`).

## 1. Lo que ya estaba en el `.vpp` de Manu (se mantiene intacto)
- **SUD**: `MODULO DE REPORTE DE PÁGINAS`
- **Actores (`<<Agent>>`)**: `USUARIO`, `DESARROLLADOR`, `IA`
- **Actor malicioso (`<<Malicious Agent>>`)**: `Hacker`
- **Objetivos (`<<Goal>>`)**:
  - `USUARIO` -> `Enviar el reporte`, `Mantener su privacidad al enviar un reporte`
  - `DESARROLLADOR` -> `Enriquecer el catalogo de la extensión`, `Garantizar la fiabilidad de la extensión`
  - `IA` -> `Evaluar las URL's reportadas`
- **Objetivos maliciosos (`<<Malicious Goal>>`)**:
  - `Hacker` -> `Envenenar BDD`, `Saturar el servicio`, `Inyeccion de prompts`

## 2. Qué añadir en Visual Paradigm para dejarlo pulido y coherente con Drive

### A. Objetivo legítimo que aparece en Drive (`P10 Descripcion de la funcionalidad`)
- En `USUARIO`, añadir `<<Goal>>` **`Consultar su historial de reportes`**, con `<<has>>` desde `USUARIO` y dependencia `..>` hacia `MODULO DE REPORTE DE PÁGINAS`.
- En la documentación del SUD (`MODULO DE REPORTE DE PÁGINAS`), reflejar que requiere sesión iniciada, recoge URL/motivos/descripción/texto seleccionado/imágenes/fecha/usuario y aplica límites configurables (1/min, 5/h, 10/día).

### B. Estereotipo `<<has>>` en las asociaciones Actor -> Objetivo
Añadir `<<has>>` en todas las asociaciones Actor -> Goal / Malicious Goal.

### C. Relaciones de amenaza `<<threatens>>` (en el `.vpp` estaban sueltas)
1. `Envenenar BDD` --`<<threatens>>`--> `Enriquecer el catalogo de la extensión` y `Garantizar la fiabilidad de la extensión`
2. `Saturar el servicio` --`<<threatens>>`--> `Enviar el reporte` y `MODULO DE REPORTE DE PÁGINAS`
3. `Inyeccion de prompts` --`<<threatens>>`--> `Evaluar las URL's reportadas` y `Garantizar la fiabilidad de la extensión`

### D. Medidas de mitigación / Objetivos de seguridad (`<<Mitigation Measure>>`, obligatorio Fase 2)
Añadir 5 `UseCase` con estereotipo `<<Mitigation Measure>>`, todos conectados desde `MODULO DE REPORTE DE PÁGINAS` con `<<requires>>`:
1. **`Requerir autenticación y asociar reporte al usuario`**
   - `<<mitigates>>` `Saturar el servicio`, `Envenenar BDD`
   - `<<satisfies>>` `Consultar su historial de reportes`
2. **`Limitar envíos por usuario (1/min, 5/h, 10/día configurables)`**
   - `<<mitigates>>` `Saturar el servicio`
   - `<<satisfies>>` `Enviar el reporte`
3. **`Validar datos, archivos y verificar reportes antes de persistir`**
   - `<<mitigates>>` `Envenenar BDD`
   - `<<satisfies>>` `Garantizar la fiabilidad de la extensión`, `Enriquecer el catalogo de la extensión`
4. **`Sanitizar entradas y aislar datos del prompt de la IA`**
   - `<<mitigates>>` `Inyeccion de prompts`
   - `<<satisfies>>` `Evaluar las URL's reportadas`, `Garantizar la fiabilidad de la extensión`
5. **`Proteger privacidad y aislar el historial por usuario`**
   - `<<satisfies>>` `Mantener su privacidad al enviar un reporte`, `Consultar su historial de reportes`

## 3. Nota para revisar el DSM de Alberto antes de pasarlo a `security-dsm.puml`
- Debe reflejar los límites acordados en el doc de Drive (**1/min, 5/h, 10/día como parámetros configurables**).
- Aunque en `ejemploDSM_plantUML.docx` no aparece, el guion (Fases 3, 5 y 6) y el ejemplo del profesor en el `.vpp` exigen incluir **`<<UMS_VVM_TestSuite>>`** conectada con `validates` al patrón de seguridad (en `plantilla-security-dsm.puml` ya tienes los tests preparados para los límites 1/min, 5/h, 10/día, aislamiento por usuario, autenticación y validación).
