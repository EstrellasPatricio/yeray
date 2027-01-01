# Las Estrellas Patricio

Instantánea histórica del documento compartido. Se han omitido correos personales y enlaces internos de acceso; no sustituye la documentación técnica vigente.

## Las Estrellas Patricio

### Integrantes

Jose González Blanco ([correo omitido] )

Sofia Si Villalba Jimenez ([correo omitido] )
Alejandro Jiménez González ([correo omitido] )

Adrián Tejada Macías ([correo omitido] )

Soraya Bennai Sadqi ([correo omitido])

Manuel Espinosa Llabrés ([correo omitido])

Salma Boulagna Moreno ([correo omitido] )

Gonzalo Ruiz Sánchez ([correo omitido])

Alberto Banderas Sanchez ([correo omitido])

### Idea 1 — Sistema inteligente de prevención de fraudes en comercio electrónico

#### Tema 2

Propuesta : Extensión de navegador basada en IA que intercepta la navegación hacia una tienda en línea y realiza un análisis preliminar antes de cargarla. Examina la legitimidad del dominio, su reputación, posibles indicios de suplantación y otros patrones engañosos. Según el nivel de riesgo detectado:

- Se le bloqueará el acceso a la página Web antes de entrar (el usuario puede ignorar el bloqueo y entrar)

- Se le advertirá de las amenazas que supone la página web

- Se le mostrará un mensaje al usuario indicando que la página web es de fiar

Una vez dentro de la página, el sistema continúa realizando un análisis más detallado, ya que determinados riesgos solo pueden detectarse al estudiar su contenido y funcionamiento. Por ejemplo, puede detectar mecanismos de seguimiento del comportamiento del usuario, rastreadores, cookies innecesarias, protocolos no seguros, datos que se envíen sin cifrar, o técnicas destinadas a analizar cómo interactúa el usuario con la página.

También analiza si la tienda proporciona de forma clara información relevante sobre sus productos, como su origen, materiales, garantía, vendedor, condiciones de devolución u otras características necesarias para que el consumidor pueda tomar una decisión informada.

Otros aspectos a destacar, si el usuario decide seguir navegando, serían:

- Subrayar o señalar dentro de la propia interfaz del cliente, los datos sospechosos, incongruentes o faltantes

- Detección de reseñas falsas o generadas mediante bots

Al finalizar la sesión, genera un informe con los riesgos y prácticas detectados. Las páginas confirmadas como peligrosas se incorporan a una lista de riesgo compartida, de modo que los siguientes usuarios puedan recibir una advertencia antes de acceder. Así, cuanto más se utiliza el sistema, mayor es su capacidad para proteger y mejorar la experiencia de futuros usuarios.

Además, el usuario puede enviar un reporte manual sobre comportamientos sospechosos que el sistema no haya identificado. La IA analiza el reporte, busca el mismo patrón en otras tiendas y, cuando existen evidencias suficientes, actualiza sus mecanismos de detección y las advertencias dirigidas a la comunidad.

Preguntas que responde:

- ¿Existen indicios de suplantación, phishing o manipulación del dominio?

- ¿Las condiciones de compra y la política de devolución presentan riesgos o información poco transparente?

- ¿Se detectan suscripciones encubiertas, costes inesperados, cláusulas abusivas o patrones de diseño engañosos?

- ¿Qué mecanismos de seguimiento o recopilación de datos utiliza la página mientras el usuario navega?

- ¿La tienda informa claramente sobre qué datos recopila y con qué finalidad?

- ¿Se proporciona información suficiente sobre el producto, como origen, materiales, garantía, vendedor y condiciones de devolución?

- ¿Existen elementos diseñados para presionar o manipular al usuario durante la compra?

Valor diferencial: combina prevención de fraude, análisis de textos legales, detección de patrones oscuros en el momento previo a la compra y facilita gracias a los parámetros analizados, la toma de decisiones a la hora de realizar o no el pago.

IDEA -> Sistema multicapa de evaluación de riesgos en comercio electrónico mediante Inteligencia Artificial, análisis de reputación y retroalimentación comunitaria.

Usuarios no familiarizados con internet o perfiles que no saben detectar estafas online están a día de hoy desprotegidos ante ataques de phishing o estafas por internet.

1 de 4 adultos que navegan en Internet (datos obtenidos de EUAFRA, European Union Agency For Fundamental Rights, https://fra.europa.eu/en/publication/2026/victims-online-fraud), han sido estafados económicamente. Los tipos de sitios más comunes son:

- Páginas de comercio electrónico falsas (35% - 42%)

- Plataformas de inversión y criptomonedas (20% - 34%)

Datos obtenidos de FTD, Federal Trade Comission, https://www.ftc.gov/news-events/news/press-releases/2026/04/new-ftc-data-show-people-have-lost-billions-social-media-scams

Este problema sigue aumentando y sigue afectando diariamente a más de 3,5 millones de usuarios.

Datos obtenidos de https://thebestvpn.com/statistics/how-many-people-get-scammed-a-day/

Actualmente, no existe ninguna herramienta que funcione más allá de un simple análisis para alertar al usuario sobre estafas. Esto es debido a que los estafadores utilizan psicología social, y por ello se necesita una solución más allá de únicamente detectar una página Web falsa o código malicioso.

Debe existir una herramienta capaz de comprender lenguaje humano, que lea el contenido de la Web y pueda predecir si el contenido de la página trata de manipular al usuario, pone precios excesivos, o tiene unas cláusulas sospechosas. Además, debe cumplir las necesidades básicas que ya otorgan los sistemas existentes, aunque se desea mejorar aún más esas funcionalidades, haciéndolas más precisas y eficientes.

Por otro lado, otro bloque importante del análisis es el correcto cumplimiento de la Ley General de Protección de Datos (LGPD) de la Unión Europea, sin tener que leer los términos de cada web que visitas y sin tener que verificar manualmente que, al rechazar las cookies opcionales, realmente no se estén instalando.

## Yerai, la Extensión - RFP

### CONTEXTO Y PROBLEMA

Usuarios no familiarizados con internet o perfiles que no saben detectar estafas online están a día de hoy desprotegidos ante ataques de phishing o estafas por internet.

1 de 4 adultos que navegan en Internet (datos obtenidos de EUAFRA, European Union Agency For Fundamental Rights, https://fra.europa.eu/en/publication/2026/victims-online-fraud), han sido estafados económicamente. Los tipos de sitios más comunes son:

- Páginas de comercio electrónico falsas (35% - 42%)

- Plataformas de inversión y criptomonedas (20% - 34%)

Datos obtenidos de FTD, Federal Trade Comission, https://www.ftc.gov/news-events/news/press-releases/2026/04/new-ftc-data-show-people-have-lost-billions-social-media-scams

Este problema sigue aumentando y sigue afectando diariamente a más de 3,5 millones de usuarios.

Datos obtenidos de https://thebestvpn.com/statistics/how-many-people-get-scammed-a-day/

Actualmente, no existe ninguna herramienta que funcione más allá de un simple análisis para alertar al usuario sobre estafas. Esto es debido a que los estafadores utilizan psicología social, y por ello se necesita una solución más allá de únicamente detectar una página Web falsa o código malicioso.

Debe existir una herramienta capaz de comprender lenguaje humano, que lea el contenido de la Web y pueda predecir si el contenido de la página trata de manipular al usuario, pone precios excesivos, o tiene unas cláusulas sospechosas. Además, debe cumplir las necesidades básicas que ya otorgan los sistemas existentes, aunque se desea mejorar aún más esas funcionalidades, haciéndolas más precisas y eficientes.

Por otro lado, otro bloque importante del análisis es el correcto cumplimiento de la Ley General de Protección de Datos (LGPD) de la Unión Europea, sin tener que leer los términos de cada web que visitas y sin tener que verificar manualmente que, al rechazar las cookies opcionales, realmente no se estén instalando.

### OBJETIVOS Y ALCANCE ESPERADO

Objetivos:

Proteger al usuario frente a posibles fraudes online, relacionados con el robo de datos bancarios, suscripciones o precios encubiertos y productos de origen sospechoso o que nunca llegan al comprador.

Avisar al usuario de faltas de cumplimiento de la LGPD (basado en la Unión Europea), analizando cookies y avisos legales.

Toda persona que quiera utilizarla, ya sea fuera o dentro de la Unión Europea estará avalada por estas leyes.

Asegurar la protección de datos personales de los usuarios que deseen utilizarla.

Alcance esperado:

Usuarios domésticos que naveguen por la web usando un navegador dentro de la UE. Por ejemplo:

- Padres con la intención de evitar que su hijo realice una operación peligrosa de forma accidental.

- Usuarios con poco conocimiento en la Web.

- Cualquier otra persona que quiera sentirse segura al comprar.

- Personas que quieren garantizar que sus datos no queden expuestos ni se comercie con ellos.

### REQUISITOS

##### Boceto de Requisitos del Sistema

###### Requisitos Funcionales (RF)

### (Lo que el sistema debe hacer)

- RF01 - Análisis de Reputación (Capa 1): El sistema debe extraer la URL visitada por el usuario y consultarla contra la API de VirusTotal para obtener un diagnóstico inicial de seguridad.

- RF02 - Detección de Ingeniería Social (IA): El sistema debe extraer y procesar el texto visible de la web mediante un modelo de Inteligencia Artificial para identificar lenguaje manipulativo, sensación de urgencia injustificada o precios anormalmente bajos.

- RF03 - Inspección de Estructura y Código: El sistema debe analizar el DOM y el código HTML de la página en busca de scripts maliciosos, elementos ocultos o patrones propios del phishing.

- RF04 - Auditoría de Privacidad (GDPR): La extensión debe escanear los avisos legales y la política de cookies del sitio web para determinar si cumple con el Reglamento General de Protección de Datos (RGPD) de la Unión Europea.

- RF05 - Generación de Alertas e Informes: El sistema debe mostrar un reporte visual, claro y comprensible sobre el nivel de riesgo de la web, bloqueando o advirtiendo al usuario antes de que introduzca datos sensibles.

- RF06 - Contraste de Reseñas: El sistema debe integrar consultas a plataformas de terceros (ej. TrustPilot vía script/OpenWeb Ninja) para contrastar la legitimidad comercial de la página.

- RF07 - Soporte Multi Idioma: La interfaz de la extensión y los informes generados deben estar disponibles en varios idiomas para adaptarse a distintos usuarios dentro de la UE.

###### Requisitos No Funcionales (RNF)

### (Cómo debe comportarse el sistema)

- RNF01 - Rendimiento y Tiempos de Carga: La ejecución del análisis en segundo plano no debe aumentar de forma drástica el tiempo de carga nativo de la página web visitada.

- RNF02 - Tolerancia a Fallos (Rate Limits): El sistema debe mantener su funcionalidad básica y no colapsar en caso de que se agoten las cuotas gratuitas de las APIs de terceros (ej. límite de 500/día de VirusTotal), utilizando métodos de evaluación alternativos o informando al usuario del estado degradado.

- RNF03 - Usabilidad y Accesibilidad: El diseño del informe de riesgos debe estar adaptado para usuarios sin conocimientos técnicos, utilizando un lenguaje claro, códigos de colores (ej. semáforo) e interfaces intuitivas.

- RNF04 - Privacidad y Anonimización: Todos los datos extraídos de la navegación del usuario para ser enviados a APIs de terceros o a modelos de IA deben ser estrictamente anonimizados, cumpliendo íntegramente con las leyes europeas de protección de datos (RGPD).

- RNF05 - Despliegue y Arquitectura (IA): El modelo de Procesamiento de Lenguaje Natural (NLP) debe estar optimizado para funcionar inicialmente como un modelo autoalojado de bajo coste para la prueba de concepto, con capacidad de migrar a una arquitectura escalable en fases posteriores.

- RNF06 - Compatibilidad: El producto debe integrarse correctamente como una extensión en los principales navegadores web (ej. navegadores basados en Chromium).

### Disclaimer: Los requisitos se definirán formalmente en la próxima entrega.

### ENTREGABLES

1. Software y Componentes Técnicos

- Extensión de Navegador (Middleware de Seguridad): Módulo principal instalable en el navegador del usuario (cliente) encargado de realizar los análisis de URL, DOM y reputación en tiempo real.

- Aplicación Web (Panel de Control/Dashboard): Interfaz web complementaria, si aplica, para la gestión de preferencias, visualización de estadísticas de uso o alojamiento del modelo de IA.

2. Documentación de Usuario

- Manual de Usuario y Guía de Instalación: Documento redactado en lenguaje accesible (orientado a perfiles no técnicos) que explica paso a paso cómo instalar la extensión, interpretar los códigos de color o alertas, y configurar las opciones de privacidad.

3. Documentación Técnica y de Gestión

- Memoria Técnica del Proyecto: Documento académico/profesional que recoge todo el ciclo de vida del desarrollo, incluyendo arquitectura del sistema, integración de APIs (VirusTotal, TrustPilot), entrenamiento o despliegue del modelo de IA y pruebas de rendimiento.

- Request for Proposal (RFP): Documento fundacional que incluye el contexto, la problemática, los objetivos, el alcance, el cronograma y los requisitos del sistema.

### PLAZOS E HITOS

Entender cómo funciona VirusTotal

Deadlines:

- Entrega Ideas del Proyecto: 14/09

- Entrega Definición Proyecto: 24/09

- Entrega Requisitos Proyecto: 01/10

- Entrega Riesgos: 29/10

- Entrega Documentación Sprint: 18/11

- Entrega Métricas: 26/11

- Entrega Final del Proyecto: 20/12

- Entrega informes finales: 21/12

### CRITERIOS DE EVALUACIÓN

- Criterios del Desarrollador

  - ¿Está integrado el proyecto en una extensión de navegador?

  - ¿De las páginas que pasan la capa de VirusTotal, el porcentaje de falsos positivos / falsos negativos es razonable?

  - ¿De las páginas que se identifican como peligrosas, se encuentran todas las razones? ¿O hay algunas que esquivan el check?

  - ¿Los intentos que necesita el modelo para no realizar los mismos errores en dominios similares es alto?

  - En el caso de que se acabe el límite diario de VirusTotal, ¿se mantiene el rendimiento de la página? o sufre una caída de rendimiento considerable.

  - ¿Es consistente con la clasificación de nivel de riesgo de las páginas?

  - ¿Cuál es la disponibilidad de los servicios de los que dependemos?

  - ¿Están implementadas las funcionalidades prometidas?

- Criterios del Usuario

  - ¿Es fácilmente legible el informe de la página?, ¿Y para usuarios no tan acostumbrados a las nuevas tecnologías?

  - ¿El estudio del producto realizado por el proyecto es adecuado? ¿Se gana información extra a la que proporciona la página de venta?

  - ¿La extensión está disponible en varios idiomas?

  - ¿El proyecto cumple las leyes europeas?

  - ¿Están anonimizados los datos enviados a terceros?

  - ¿Aumenta demasiado el tiempo de carga de las páginas?

### PRESUPUESTO / CONDICIONES CONTRACTUALES

Gratis: OpenWeb Ninja (100 peticiones mensuales) / Script de Python que acceda al HTML de TrustPilot

Gratis: API VirusTotal tiene capa gratuita (ratelimit de 4/min y 500/dia)

Para el modelo de IA, el coste será muy bajo para las pruebas de concepto: Un modelo autoalojado. Para despliegue hay que investigar opciones de API o desplegar servidores (aquí el presupuesto es una variable importante).

Al utilizar nuestro producto el usuario se adhiere a los términos y condiciones de uso de las siguientes plataformas de terceros: OpenWeb Ninja, VirusTotal, TrustPilot.

El grado de confianza otorgado a una web por la aplicación no constituye una garantía por nuestra parte al usuario de que sea fiable, solo debe servir como guía a la hora de navegar páginas de origen desconocido.

Planificación del proyecto según la metodología SCRUM

- Plan de evaluación (métricas).

#### 1. Definición del proceso de gestión ágil basado en Scrum.

Para desarrollar Yerai utilizaremos Scrum, un marco de trabajo iterativo que nos permite organizar el proyecto en ciclos cortos, revisar los resultados y adaptar la planificación a medida que aprendemos. Esto resulta útil porque el proyecto combina distintos módulos, como la extensión del navegador, la consulta de reputación mediante VirusTotal y el análisis con inteligencia artificial y debido a la dificultad de cada una de ellas, la integración se debe comprobar constantemente durante el desarrollo.

El trabajo se organizará en Sprints de dos semanas. Antes de cada Sprint, el Product Owner ordenará el Product Backlog según la importancia de las funcionalidades, los riesgos y las fechas de entrega. El equipo tendrá en cuenta la disponibilidad de sus integrantes y seleccionará las historias de usuario que considere viable completar, definiendo un objetivo común para el Sprint y descomponiendo las historias en tareas.

Durante el Sprint, el equipo desarrollará, probará y revisará las tareas seleccionadas, manteniendo actualizado el tablero de ClickUp. En el Scrum Meeting diario, el equipo coordinará el trabajo, identificará bloqueos y ajustará el plan para alcanzar el objetivo del Sprint; el Scrum Master dirigirá la reunión. Las dudas y problemas también se comunicarán por WhatsApp sin esperar a la siguiente reunión.

Al finalizar cada Sprint, se revisará el incremento obtenido y se recogerán observaciones para actualizar las prioridades del Product Backlog. Una funcionalidad solo se considerará terminada cuando cumpla sus criterios de aceptación y la definición de terminado acordada: estar implementada, probada, revisada e integrada con el resto de la aplicación.

#### 2. Selección de roles, responsabilidades, eventos y artefactos.

- Roles: Los roles posibles son:

#### –   Product Owner: Sofia

#### –   Scrum Master: Jose

–   Equipo de Desarrollo: Salma, Adrián, Alejandro, Gonzalo, Alberto, Manu, Soraya, Sofía y Jose

Cada Developer decidirá cómo realizar sus tareas y colaborará con el equipo para alcanzar el objetivo del Sprint. El líder de gestión coordinará el reparto según la capacidad, disponibilidad y carga de trabajo, y tendrá la última palabra sobre las tareas asignadas. Los cambios se registrarán en ClickUp. Las dudas sobre requisitos serán resueltas idealmente por el Product Owner, al ser esta la persona con la visión más clara sobre el producto final.

- Eventos:

El Sprint durará 2 semanas, ya están establecidas la disponibilidad y capacidad de cada uno de nosotros en ese tiempo. Los objetivos de cada persona serán las historias de usuario asignadas para completar durante ese tiempo. Ya están definidas también las métricas a partir de las cuales se pueden reevaluar dichos objetivos.
El Sprint Planning se llevará a cabo al inicio de cada sprint, y la idea es definir las asignaciones del backlog de ese sprint, con los tiempos estimados de cada tarea.
El Scrum Meeting se celebrará todos los días del Sprint y durará aproximadamente 15 minutos. Participarán los Developers; será presencial u online según acuerde el equipo para cada Sprint. Servirá para coordinar el trabajo del día, señalar bloqueos y ajustar el plan hacia el objetivo del Sprint. Los asuntos que requieran más tiempo se tratarán después con las personas implicadas y se registrarán en ClickUp.

Una vez terminado el sprint, se puede analizar la cantidad de trabajo terminado para evaluar si es suficiente, y qué se puede hacer para ser más eficientes (ajustar asignaciones, evaluar las métricas para ver qué está funcionando peor de lo esperado…).

- Artefactos:

El product owner será el encargado de mantener el product backlog: una lista de prioridades de las historias de usuario.
El sprint backlog será la lista de historias de usuario a completar definida durante el sprint planning, con todas las tareas a realizar en este sprint, según la disponibilidad de cada miembro.

El incremento es el conjunto de funcionalidades que se hayan terminado correctamente durante el Sprint y que ya formen parte de una versión funcional del proyecto.

Una tarea se dará por completada cuando se haya implementado correctamente con el resto de la aplicación, pase las pruebas correspondientes y se haya revisado antes de integrar definitivamente.

#### 3. Selección y justificación de prácticas XP

Enlace al google sheets con la tabla y las justificaciones Enlace

#### 4. Definición de un proceso de desarrollo.

Cada Historia de Usuario se descompondrá, como mínimo, en una tarea. Generalmente, se organizarán en tareas con sus correspondientes subtareas, según la complejidad de cada funcionalidad. Esta descomposición se realizará durante la planificación de los Sprints.

Cada tarea incluirá su relación con los requisitos y criterios de aceptación correspondientes, de forma que quede definido qué debe implementarse y cómo se verificará su cumplimiento.

Las tareas seguirán un ciclo de desarrollo que comenzará con la creación de los tests mediante TDD (Red-Green-Refactor): primero se escribirá una prueba y se comprobará que falla, después se implementará el código necesario para superarla y, finalmente, se realizará una refactorización. A continuación, se ejecutarán las pruebas unitarias y de integración.

Una vez implementada la funcionalidad, la tarea pasará a revisión. La revisión de cada tarea la realizará otro Developer distinto de quien la implementó. Este comprobará el código, las pruebas pertinentes y cada criterio de aceptación vinculado a la tarea. Si detecta un incumplimiento, devolverá la tarea para corregirla; solo aprobará la revisión cuando se cumplan los criterios y la Definition of Done.

Para integrar un cambio en la rama de desarrollo se realizará mediante una Pull Request (PR), será necesario que no existan conflictos, que todos los tests se ejecuten correctamente y que la revisión haya sido aprobada. Si alguna condición no se cumple, deberán corregirse los problemas antes de volver a solicitar la integración.

Todas las pruebas se ejecutarán con cada integración (PR) a lo largo del Sprint, y no únicamente al finalizarlo. Estas deberán verificar tanto el correcto funcionamiento de la aplicación como el cumplimiento de los criterios de aceptación de las tareas.

Por último, una tarea sólo se considerará terminada cuando esté implementada, probada, revisada e integrada correctamente. De este modo, el incremento resultante deberá satisfacer los criterios de aceptación de las historias de usuario y cumplir la Definition of Done (DoD) acordada por el equipo.

#### Flujo de desarrollo y calidad

Historia de usuario pendiente → Sprint Backlog (objetivo y capacidad)

→ Tareas vinculadas a requisitos y criterios de aceptación

→ TDD: prueba escrita y fallo comprobado → implementación mínima y prueba superada → refactorización

→ Pruebas unitarias y de integración (si es posible) superadas → Revisión por otro Developer (código y criterios de aceptación) → Lanzamiento de PR asociado a tarea

→ PR aprobada e integrada → Incremento verificable (HU y Definition of Done cumplidas)

Si falla una prueba, la revisión o la integración, la tarea vuelve a desarrollo y se repiten las comprobaciones.

6	. Identificación de riesgos al aplicar SCRUM y medidas para evaluar si la metodología funciona.

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Disponibilidad irregular del equipo (otras asignaturas, exámenes) | Sprints que no se cumplen y velocidad imprevisible | Planificar con la capacidad real de cada sprint, restando las semanas de exámenes y dejando un margen del 20-30 % |
| Estimaciones poco fiables por falta de experiencia | Sobrecompromiso en el Sprint Backlog | Estimar con Planning Poker y comparar con historias de referencia; recalibrar con la velocidad real tras cada sprint |
| Roles mal asumidos (Product Owner o Scrum Master sin autoridad real, o rotativos sin criterio) | Nadie prioriza ni elimina bloqueos | Definir explícitamente quién ejerce cada rol y sus responsabilidades; el profesor puede actuar como cliente |
| Ceremonias vistas como burocracia (dailies que no se hacen, retrospectivas vacías) | Se pierde la inspección y adaptación, que es la base de Scrum | Mantener el Scrum Meeting diario de unos 15 minutos y al grano así se mantiene la concentración y productividad |
| Reparto desigual del trabajo | Sobrecarga de unos miembros y dependencia de pocas personas | Asignar tareas visibles en ClickUp y revisar en cada sprint los puntos completados por persona |
| Dependencia de una persona clave (bus factor) | Bloqueo si esa persona falta | Revisión cruzada en el estado En revisión y documentación mínima de cada componente |
| Definition of Done ambigua | Tareas “terminadas” que luego no funcionan | Acordar una DoD común: código revisado, probado, integrado y criterios de aceptación cumplidos |
| Cambios de alcance a mitad de sprint | Pérdida de foco y sprints incompletos | Los cambios nuevos van al Backlog, salvo bloqueo crítico, y se priorizan en la siguiente planificación |
| Incertidumbre técnica (límites de la API de VirusTotal, precisión de la IA, Manifest V3) | Historias que no se pueden completar en el sprint | Hacer spikes o prototipos previos y pasarlos por Gestionando riesgos antes de comprometer la HU |
| Plazos fijos de la asignatura frente al alcance flexible de Scrum | Llegar a la entrega sin las funcionalidades Must Have | Priorizar con MoSCoW y asegurar primero un incremento funcional mínimo |
| Herramienta desactualizada (el tablero de ClickUp no refleja la realidad) | Las métricas dejan de servir | Actualizar estados como parte de la DoD y revisarlo en la daily |
| Deuda técnica por priorizar la entrega rápida | Más fallos y refactorizaciones en sprints posteriores | Reservar parte de cada sprint para refactorización y pruebas |

Al aplicar Scrum pueden aparecer algunos problemas. Uno de ellos es que las tareas no estén bien repartidas y algunos miembros tengan demasiado trabajo mientras otros tengan menos. También puede ocurrir que las estimaciones de tiempo no sean correctas y no se consiga terminar todo lo previsto en el Sprint.

Otro riesgo es que las reuniones diarias se alarguen demasiado o no sean útiles. También debemos evitar depender demasiado del Product Owner o del coordinador técnico, ya que si alguna de estas personas no está disponible podría bloquear el trabajo del resto del equipo.

Para comprobar si Scrum nos está funcionando, después de cada Sprint revisaremos principalmente:

- Porcentaje de historias de usuario completadas: para comprobar cuánto del trabajo previsto hemos conseguido terminar.

- Tareas entregadas a tiempo: para ver si las estimaciones y la planificación están siendo realistas.

- Número de tareas bloqueadas: para detectar si existen problemas que estén impidiendo avanzar al equipo.

- Carga de trabajo de cada miembro: para comprobar que el trabajo está repartido de forma equilibrada.

- Trabajo pendiente al terminar el Sprint: para saber si estamos intentando incluir más trabajo del que realmente podemos realizar.

Si vemos que estos resultados empeoran durante varios Sprints, revisaremos la planificación, las estimaciones y el reparto de tareas para intentar mejorar la forma de trabajar.

#### 7. Simulación de problema.

Escenario elegido: una persona clave no está disponible y bloquea varias tareas.

Situación

A mitad del Sprint, el integrante que se encarga de la integración con la API de VirusTotal (HU#11 Consulta de reputación) avisa de que no va a poder trabajar durante el resto del Sprint, ya que le coinciden varios exámenes. De su trabajo dependen otras tareas de la misma historia, como procesar la respuesta de VirusTotal para saber si la web es segura, el sistema de caché de dominios consultados o mostrar la alerta en la extensión, por lo que todas ellas quedan bloqueadas.

Resolución del problema inmediato

Siguiendo lo establecido en el acuerdo de trabajo, el problema se comunica ese mismo día por WhatsApp y en la Scrum Meeting, y las tareas afectadas se pasan al estado «Necesito ayuda» en ClickUp, indicando qué impide avanzar y qué tareas dependen de ellas.

- Personas que participan: el líder de gestión, que junto al Product Owner evalúa en un máximo de 24 horas si el objetivo del Sprint sigue siendo alcanzable y reasigna las tareas; el Product Owner, que decide qué se mantiene en el Sprint y qué vuelve al Product Backlog; el líder técnico, que propone quién puede continuar con el módulo y resuelve las dudas técnicas; el integrante que no está disponible, que antes de dejar de trabajar documenta en ClickUp el estado de su tarea (qué está hecho, qué falta y qué pruebas existen) y hace un breve traspaso; y el desarrollador que asume la tarea.

- Decisiones: la consulta a VirusTotal se mantiene en el Sprint, al ser la primera capa del análisis (RF01), y la asume otro integrante. Para que el resto de tareas no sigan bloqueadas, se utiliza la simulación de la respuesta de VirusTotal ya prevista en la HU#11, de forma que procesar la respuesta y mostrar la alerta se pueden desarrollar y probar sin esperar a la integración real. Si aun así no se llega, la tarea de menor prioridad (por ejemplo, el sistema de caché) vuelve al Product Backlog para el siguiente Sprint, sin cambiar el objetivo del Sprint.

- Artefactos que se actualizan: el Sprint Backlog (nuevas asignaciones y tareas que salen del Sprint), el Product Backlog (tareas aplazadas, que el Product Owner vuelve a ordenar) y ClickUp (estados, responsables, fechas y registro de la incidencia).

- Prácticas que se aplican: propiedad colectiva del código, ya que cualquier integrante puede continuar el módulo sin depender de su autor; TDD, porque las pruebas ya escritas indican qué debe hacer el módulo y quien lo continúa sigue escribiendo primero la prueba, comprobando que falla y después implementando; Pair Programming en la primera sesión de quien asume la tarea, para que el conocimiento no vuelva a quedar en una sola persona; y paso sostenible, ya que el retraso se compensa reduciendo alcance y no con más horas. Antes de darse por terminada, la tarea pasa por «En revisión» como el resto.

Adaptación del proceso

En la retrospectiva se analiza por qué una sola persona ha podido bloquear varias tareas: el conocimiento del módulo estaba concentrado en ella y los exámenes no se tuvieron en cuenta al planificar. Para reducir la probabilidad de que vuelva a ocurrir, se acuerda:

- En el Sprint Planning cada integrante indicará sus semanas de exámenes y se planificará con la capacidad real, dejando margen.

- Las tareas críticas (VirusTotal, IA y Manifest V3) tendrán siempre a un segundo integrante que conozca su funcionamiento, mediante Pair Programming o revisión cruzada.

- Cada componente tendrá una documentación mínima en ClickUp o en el repositorio.

- Las tareas que dependen de servicios externos empezarán con una simulación de su respuesta, para que el resto de tareas no queden bloqueadas.

Para comprobar si estos cambios funcionan, en los siguientes Sprints revisaremos el número de tareas bloqueadas y la carga de trabajo de cada miembro, métricas que ya tenemos definidas.

### Actividad 4. Acuerdo de trabajo del equipo

Este acuerdo establece las reglas de colaboración de los nueve integrantes del equipo durante los Sprints.

#### 1. Canales y plazos de comunicación

- WhatsApp será el canal para avisos, consultas y coordinación. Los mensajes dirigidos a una persona deberán mencionarla y, cuando requieran una actuación, indicar qué se necesita y para cuándo.

- No se asumirá que una persona ha leído un mensaje por haberse enviado al grupo. Cuando sea necesaria su respuesta, deberá confirmar expresamente su recepción en un máximo de 24 horas, salvo indisponibilidad comunicada previamente.

- Si no hay respuesta en ese plazo, se contactará por mensaje privado. Si la falta de respuesta afecta al trabajo previsto, se avisará al líder de gestión.

- ClickUp será el registro de tareas, responsables, fechas, estados y decisiones que afecten al trabajo. Cada integrante actualizará sus tareas al cambiar su situación y antes de las reuniones de seguimiento.

- Los acuerdos alcanzados por WhatsApp que afecten a una tarea deberán quedar reflejados en ClickUp.

#### 2. Solicitud de ayuda y comunicación de bloqueos

Cualquier integrante podrá solicitar ayuda en el grupo de WhatsApp o cambiar su tarea al estado «Necesito ayuda» en ClickUp. En ambos casos deberá indicar:

- Qué problema impide avanzar.

- Qué ha intentado para resolverlo.

- Qué ayuda necesita y si afecta a otras tareas o al objetivo del Sprint.

El bloqueo se comunicará en cuanto se detecte, sin esperar a la siguiente reunión. El líder de gestión coordinará la ayuda necesaria en un máximo de 24 horas desde el aviso.

La tarea seguirá siendo responsabilidad de la persona asignada. Esta deberá facilitar la información necesaria, realizar el seguimiento y continuar con las partes que pueda desarrollar. La asignación solo cambiará si el líder de gestión lo decide.

#### 3. Asignación y revisión de tareas

El líder de gestión realizará la asignación inicial según la capacidad, disponibilidad, experiencia y carga de trabajo de cada integrante. Cada tarea tendrá un responsable principal, una descripción del resultado esperado y una fecha prevista.

Los integrantes podrán solicitar cambios de asignación, alcance o plazo, explicando el motivo, en un plazo de 24 horas tras la publicación. La decisión y la responsabilidad última sobre el reparto corresponderán al líder de gestión. Los cambios se registrarán en ClickUp.

Cuando una tarea esté lista, su responsable la pasará a «En revisión» e incluirá la información necesaria para comprobarla. Otro Developer, designado por el líder de gestión y distinto de quien implementó la tarea, la revisará antes de finalizar el Sprint. Comprobará el código, las pruebas y cada criterio de aceptación asociado. Si encuentra un incumplimiento, lo anotará en ClickUp y devolverá la tarea para su corrección; solo se marcará como terminada tras su aprobación, integración y cumplimiento de la Definition of Done.

#### 4. Desacuerdos técnicos y decisiones de diseño

Los desacuerdos técnicos se comunicarán inicialmente al líder técnico, indicando el problema, las alternativas y sus consecuencias. Este decidirá cómo proceder, se comunicará con el product owner, dándole contexto, y si el product owner acepta, el líder técnico dejará constancia de la decisión en ClickUp. Si el cambio es importante, se explicará al resto del equipo en la siguiente reunión.

Las cuestiones de diseño serán expuestas en una reunión por el desarrollador que las plantee. En ella se podrá:

- Tomar una decisión mediante votación por mayoría simple de los presentes.

- Asignar una persona para investigar las alternativas y tomar la decisión final dentro de un plazo acordado.

En caso de empate o de incompatibilidad con los requisitos o las restricciones técnicas, resolverá el Product Owner si el problema tiene que ver con los requisitos y producto, o líder técnico si son restricciones técnicas o de rendimiento. Las decisiones se registrarán para que puedan consultarlas quienes no hayan asistido.

#### 5. Cambios en requisitos y prioridades

Las propuestas de modificación de requisitos se comunicarán al Product Owner antes de implementarlas. La propuesta deberá explicar qué se quiere cambiar, por qué y qué tareas o plazos se verían afectados.

El Product Owner decidirá si el cambio se acepta, se aplaza o se descarta. Si modifica el trabajo del Sprint, el líder de gestión ajustará el reparto y los plazos según la capacidad disponible.

Los cambios importantes se comunicarán en la siguiente reunión. Cuando afecten a trabajo que ya está en curso, también se avisará por WhatsApp a las personas implicadas, solicitando confirmación, y se actualizará ClickUp antes de continuar.

#### 6. Disponibilidad, reparto del trabajo y ritmo sostenible

Antes de planificar cada Sprint, los integrantes comunicarán su disponibilidad y las ausencias o limitaciones conocidas. Cualquier reducción posterior de disponibilidad se avisará cuanto antes al líder de gestión.

El reparto se basará en la dedicación estimada y la dificultad de las tareas, no únicamente en su número. Si alguien prevé que no podrá cumplir lo asignado, deberá avisar antes del vencimiento para permitir un ajuste.

Las reuniones de trabajo adicionales en clase serán voluntarias. El Scrum Meeting diario, de unos 15 minutos, se celebrará presencial u online según acuerde el equipo. Quien tenga una ausencia justificada avisará con antelación y dejará por escrito su avance, bloqueo y ajuste necesario del plan. La asistencia a cada sesión adicional en clase se contabilizará como 90 minutos de trabajo por participante y se tendrá en cuenta al repartir el resto de las tareas. Quienes no asistan deberán consultar los acuerdos registrados y mantener actualizadas sus tareas.

No se dará por supuesta la disponibilidad inmediata, nocturna o fuera de las franjas comunicadas. Los retrasos se abordarán revisando alcance, prioridades o reparto, sin imponer una ampliación general de jornada.

#### 7. Incidencias que pongan en riesgo el objetivo del Sprint

Cuando una incidencia pueda impedir alcanzar el objetivo del Sprint, la persona que la detecte deberá comunicarla ese mismo día por WhatsApp y registrarla en ClickUp, indicando su impacto y las tareas afectadas.

El líder de gestión y el Product Owner evaluará la situación en un máximo de 24 horas y acordarán las medidas necesarias: prestar apoyo, dividir o reasignar tareas, aplicar una alternativa técnica o aplazar trabajo de menor prioridad.

Si es necesario, convocarán una reunión breve con las personas implicadas. Si el objetivo deja de ser viable, el Product Owner o líder técnico decidirá cómo proceder y el líder de gestión actualizará la planificación. La incidencia se revisará al finalizar el Sprint para acordar una medida concreta que reduzca su repetición.

#### 8. Revisión del acuerdo

El equipo revisará este acuerdo al finalizar cada Sprint. Las propuestas de modificación se tratarán en la reunión de retrospectiva y los cambios aprobados quedarán registrados en un documento accesible para los nueve integrantes.

## Sprint único de dos semanas — Yerai

El sprint único dura dos semanas. La primera se dedica al arranque y la segunda al desarrollo e integración. El plan operativo y el reparto por persona están en Organización Yeray. La lista Sprint único · 2 semanas es el destino del trabajo comprometido en ClickUp.

### Capacidad y compromiso

Disponibilidad actualizada de la hoja «Organización Yeray»: Soraya 16 h; Adri 17 h; Manu 16 h; Sofía 16 h; Gonzalo 16 h; Alberto 16 h; Suito 18 h; Salma 16 h; Jose 20 h. Total para dos semanas: 151 h.

Plan operativo del sprint único. 110,10 h comprometidas de 151 h disponibles. Quedan 40,90 h de margen para integración, incertidumbre y ausencias. El cómputo incluye trabajo principal, parejas y revisión independiente.

El historial de navegación queda en el Product Backlog hasta que estén resueltas la autenticación y las decisiones de privacidad. El plan operativo incorpora casos reproducibles, un estado degradado de VirusTotal y un resumen del riesgo en el popup.

### Objetivo del sprint

Demostrar en una extensión instalable el flujo completo desde la página visitada hasta el informe de reputación visible en el popup. El simulador permite probar el recorrido sin credenciales externas mientras se conecta VirusTotal. El resultado distingue un análisis no disponible y se comprueba con pruebas, revisión cruzada e integración.

### Desglose funcional de referencia (estimación original de 104 h)

#### HU técnica — Base instalable de Yerai (9 h)

(2h) Crear el repositorio y acordar la estructura de módulos

Trabajo y comprobación: Crear el repositorio compartido, un README con arranque local y carpetas separadas para extensión y backend. Comprobar que otra persona puede clonar y ejecutar el proyecto siguiendo el README.

(4h) Montar el frontal de la extensión

Trabajo y comprobación: Preparar popup y página de opciones con navegación y componentes base. Verificar que la extensión se carga en Chromium y que ambas vistas se abren sin errores.

(2h) Montar el backend y conectar la base de datos embebida

Trabajo y comprobación: Crear el servicio backend, configuración por entorno y conexión a la base de datos embebida. Incluir una ruta de salud y comprobar lectura y escritura básicas.

(1h) Definir la paleta mediante variables CSS

Trabajo y comprobación: Declarar colores de fondo, texto, estados y severidad como variables reutilizables. Comprobar contraste y uso consistente en popup y advertencias.

#### HU#1 — Alertas (7 h)

(1h) Definir los datos que recibe el aviso

Trabajo y comprobación: Definir un contrato con URL, severidad, motivos y evidencias sin datos personales superfluos. Validar una respuesta de ejemplo del mock.

(2h) Decidir cuándo se dispara la alerta

Trabajo y comprobación: Evaluar el resultado normalizado y elegir aviso, bloqueo o ningún aviso según perfil. Probar transiciones y resultados incompletos.

(2h) Maquetar el aviso

Trabajo y comprobación: Crear un componente con titular, motivo breve y acciones visibles. Verificar legibilidad, teclado y tamaños de popup.

(2h) Diferenciar los niveles de severidad en la interfaz

Trabajo y comprobación: Aplicar texto, icono y color consistentes a cada nivel. Probar que el significado se entiende sin depender únicamente del color.

#### HU#3 — Libertad de navegación y excepciones (8 h)

(2h) Definir la lista de dominios exceptuados

Trabajo y comprobación: Guardar dominio, alcance y caducidad de cada excepción sin duplicados. Probar alta, lectura y eliminación.

(2h) Mostrar la lista blanca en el popup

Trabajo y comprobación: Listar excepciones con dominio y alcance, y ofrecer acceso a su eliminación. Verificar estado vacío y dominios largos.

(2h) Comprobar las excepciones antes del bloqueo

Trabajo y comprobación: Consultar si el host tiene una excepción vigente antes de mostrar un bloqueo. Probar subdominios, expiración y ausencia de excepción.

(2h) Revocar permisos y borrar excepciones

Trabajo y comprobación: Permitir eliminar una excepción o todas, con confirmación adecuada. Comprobar que la siguiente visita vuelve a aplicar la protección.

#### HU#4 — Reseñas (11 h)

(2h) Diseñar el formulario de puntuación y comentario

Trabajo y comprobación: Permitir puntuación y texto opcional, con validación de longitud y aviso de publicación. Probar envío válido e inválido.

(2h) Diseñar el esquema de datos de reseñas

Trabajo y comprobación: Definir reseña, dominio normalizado, usuario, fecha y puntuación, con restricciones para evitar registros incoherentes. Documentar relaciones y anonimización necesaria.

(3h) Implementar los endpoints de reseñas

Trabajo y comprobación: Crear rutas para publicar y consultar reseñas por dominio con validación y autorización. Probar permisos, entradas inválidas y respuesta vacía.

(2h) Maquetar la vista pública de reseñas

Trabajo y comprobación: Mostrar puntuación, fecha y comentario sin exponer datos personales innecesarios. Verificar estado sin reseñas y visualización en móvil.

(2h) Obtener la valoración media de una web

Trabajo y comprobación: Calcular media y número de reseñas del dominio normalizado. Probar cero reseñas, varias puntuaciones y dominios parecidos.

#### HU#6 — Informe visual (10 h)

(2h) Consolidar los veredictos de reputación e IA

Trabajo y comprobación: Definir reglas de combinación y precedencia cuando las fuentes discrepan o faltan. Probar los principales pares de resultados.

(1h) Definir la estructura del informe

Trabajo y comprobación: Tipar URL, fecha, riesgo global, resultados de cada fuente y evidencias. Validar que el informe puede representarse con una fuente no disponible.

(2h) Crear la tarjeta de VirusTotal

Trabajo y comprobación: Mostrar detecciones, estado de consulta y enlace a detalle cuando exista. Probar respuesta válida y cuota agotada.

(2h) Crear la tarjeta del análisis de IA

Trabajo y comprobación: Mostrar categoría, resumen, confianza y estado del modelo. Señalar claramente análisis no disponible o incompleto.

(2h) Traducir resultados técnicos a lenguaje sencillo

Trabajo y comprobación: Mapear códigos técnicos con explicaciones breves y acciones útiles para usuarios no técnicos. Revisar ejemplos con el equipo.

(1h) Mostrar el desglose de evidencias

Trabajo y comprobación: Permitir expandir motivos y fragmentos relevantes sin sobrecargar el resumen. Verificar que cada evidencia remite a su fuente.

#### HU#8 — Niveles de seguridad (8 h)

(2h) Definir niveles y umbrales

Trabajo y comprobación: Documentar los perfiles de protección, sus umbrales y respuesta esperada ante cada riesgo. Probar los límites para evitar huecos entre niveles.

(2h) Maquetar el selector en el popup

Trabajo y comprobación: Mostrar el nivel actual y permitir elegir otro desde el popup con etiquetas comprensibles. Verificar selección con teclado y lector de pantalla.

(2h) Relacionar cada nivel con sus acciones

Trabajo y comprobación: Implementar una tabla única que decida cuándo informar, advertir o bloquear según perfil y riesgo. Probar todas las combinaciones.

(2h) Guardar y recuperar la preferencia

Trabajo y comprobación: Persistir la elección, cargarla al abrir la extensión y aplicar un valor seguro si no existe o está dañada. Probar recarga e instalación nueva.

#### HU#11 — Consulta de reputación (11 h)

(1h) Enviar la URL visitada al backend

Trabajo y comprobación: Capturar la URL HTTP(S) de la pestaña activa y enviarla al endpoint de reputación. Rechazar URLs vacías o de protocolos no compatibles sin hacer la petición.

(1h) Simular respuestas de VirusTotal para desarrollar sin la API

Trabajo y comprobación: Mantener el mock configurable ya descrito en ClickUp: respuesta compatible con la real y casos reproducibles de segura, sospechosa y maliciosa. Comprobar que el flujo funciona sin clave externa.

(4h) Implementar el cliente de VirusTotal

Trabajo y comprobación: Consultar la API v3 desde el backend, mantener la clave fuera del cliente y transformar la respuesta a un formato interno estable. Probar éxito, error HTTP y respuesta incompleta.

(1h) Procesar la respuesta y clasificar el riesgo

Trabajo y comprobación: Convertir las estadísticas de detección en segura, sospechosa o maliciosa según umbrales configurados. Cubrir los límites de categoría con pruebas.

(1h) Mostrar el indicador de riesgo en la extensión

Trabajo y comprobación: Mostrar el estado del análisis y su veredicto en el popup, con texto además de color. Verificar que cambia al recibir una respuesta y que no muestra un veredicto viejo.

(2h) Gestionar errores y límites de cuota

Trabajo y comprobación: Detectar timeout, 429 y errores de VirusTotal; devolver un estado degradado explícito sin bloquear toda la extensión. Probar cada caso con respuestas simuladas.

(1h) Guardar en caché los dominios consultados

Trabajo y comprobación: Guardar resultado y caducidad por dominio normalizado para evitar consultas repetidas. Verificar acierto de caché, expiración e invalidación.

#### HU#13 — Análisis del texto de la página (15 h)

(2h) Eliminar scripts, estilos y ruido del texto

Trabajo y comprobación: Extraer solo texto visible pertinente y excluir scripts, estilos, menús repetidos y metadatos. Probar con páginas de contenido breve y largo.

(1h) Priorizar las zonas relevantes del DOM

Trabajo y comprobación: Dar preferencia a titular, producto, precio, pago y condiciones; documentar el orden. Comprobar que el texto crítico no queda fuera del análisis.

(3h) Dividir textos largos en fragmentos

Trabajo y comprobación: Dividir el contenido por límites del modelo sin cortar frases relevantes y conservar la referencia al origen. Probar que todos los fragmentos se procesan una sola vez.

(1h) Definir la petición al modelo o simulador

Trabajo y comprobación: Especificar campos, tamaño máximo y formato de respuesta con score, categoría y evidencia. Crear ejemplos válidos e inválidos.

(2h) Gestionar esperas, errores y respuesta alternativa

Trabajo y comprobación: Fijar timeout, cancelar peticiones lentas y mostrar estado degradado sin inventar un veredicto. Probar timeout y respuesta malformada.

(3h) Clasificar los tipos de engaño

Trabajo y comprobación: Mapear categorías como phishing, urgencia artificial o soporte falso a códigos estables. Probar ejemplos y casos sin categoría.

(2h) Vincular el resultado con fragmentos concretos

Trabajo y comprobación: Guardar para cada señal el fragmento que la motivó y su posición de origen. Verificar que una explicación siempre señala evidencia real.

(1h) Mostrar el veredicto textual

Trabajo y comprobación: Presentar una frase clara junto a la puntuación y el estado del análisis. Verificar respuesta segura, sospechosa y no disponible.

#### HU#18 — Inicio de sesión (13 h)

(1h) Crear el formulario de inicio de sesión

Trabajo y comprobación: Maquetar campos de usuario o correo y contraseña, botón de envío y estados de carga. Verificar navegación por teclado y etiquetas accesibles.

(1h) Validar usuario y contraseña

Trabajo y comprobación: Rechazar campos vacíos y formatos inválidos en cliente y servidor; mostrar mensajes por campo. Probar valores válidos e inválidos.

(2h) Implementar el endpoint de autenticación

Trabajo y comprobación: Recibir credenciales, buscar usuario y verificar la contraseña sin exponer el motivo exacto del fallo. Devolver una sesión válida solo tras autenticación correcta.

(2h) Almacenar contraseñas con hash seguro

Trabajo y comprobación: Aplicar un algoritmo de hash de contraseñas con sal y parámetros documentados al alta, y usar su verificación en login. Comprobar que nunca se almacena contraseña en claro.

(1h) Crear la sesión al autenticarse

Trabajo y comprobación: Emitir la sesión o token definido por el equipo al validar credenciales. Probar que permite una petición autenticada y rechaza una no autenticada.

(2h) Guardar el token de sesión de forma segura

Trabajo y comprobación: Elegir el almacenamiento adecuado de la extensión, limitar exposición y limpiar tokens al cerrar sesión. Comprobar persistencia prevista y ausencia de tokens en logs.

(1h) Mostrar errores de credenciales

Trabajo y comprobación: Informar al usuario cuando falla el inicio de sesión sin revelar si existe la cuenta. Comprobar que el formulario conserva el usuario y limpia la contraseña.

(1h) Redirigir tras iniciar sesión

Trabajo y comprobación: Abrir la vista autenticada una vez creada la sesión. Verificar que no se accede a esa vista con una sesión inválida.

(2h) Cerrar sesión y revocar los tokens

Trabajo y comprobación: Añadir acción de cierre, eliminar el estado local y revocar la sesión en backend. Comprobar que un token anterior deja de permitir acceso.

#### HU#19 — Bloqueo preventivo (12 h)

(1h) Añadir el control para activar el bloqueo

Trabajo y comprobación: Colocar un interruptor con explicación de qué hace y valor inicial desactivado hasta la elección del usuario. Verificar accesibilidad.

(1h) Guardar el permiso del usuario

Trabajo y comprobación: Persistir la decisión y recuperarla al iniciar la extensión. Probar activación, desactivación y actualización entre vistas.

(1h) Definir el umbral de bloqueo

Trabajo y comprobación: Elegir un umbral explícito y documentar su relación con las alertas y niveles de protección. Probar valores justo por encima y por debajo.

(2h) Interceptar la navegación a tiempo

Trabajo y comprobación: Aplicar el bloqueo antes de que el usuario introduzca datos cuando exista diagnóstico y permiso. Medir la latencia y evitar bucles de navegación.

(1h) Comparar el riesgo con el umbral

Trabajo y comprobación: Evaluar el score normalizado y bloquear solo cuando corresponda. Probar score ausente y niveles distintos.

(1h) Maquetar la página de advertencia

Trabajo y comprobación: Crear una página interna legible con riesgo, dominio y acciones. Verificar que no carga recursos de la web sospechosa.

(1h) Redirigir a la advertencia cuando proceda

Trabajo y comprobación: Enviar la pestaña a la página interna cuando se cumpla la condición de bloqueo. Probar que páginas seguras siguen su curso.

(2h) Mostrar el diagnóstico clave

Trabajo y comprobación: Presentar motivos y evidencias disponibles, diferenciando datos confirmados de señales inciertas. Verificar que no se afirma una amenaza cuando falla el análisis.

(1h) Permitir salir de la web

Trabajo y comprobación: Añadir una acción principal que abandone la web peligrosa y lleve a una página segura. Probarla desde la advertencia.

(1h) Permitir continuar por decisión expresa

Trabajo y comprobación: Ofrecer continuación secundaria con aviso claro y registrar la excepción según el alcance elegido. Verificar que no se activa por accidente.

### Ampliación del Product Backlog (estimación original de 17 h)

Estas tareas permanecen en el backlog y no forman parte del compromiso de dos semanas. Se abordarían después de revisar el incremento y volver a estimar la capacidad.

#### HU técnica — Documentación de ampliación (3 h)

#### HU#2 — Reportar contenido sospechoso (4 h)

(1h) Capturar una selección de texto

Trabajo y comprobación: Escuchar la selección del usuario en la página y guardar el texto y una referencia estable a su ubicación. Ignorar selecciones vacías o fuera de la página.

(2h) Resaltar lo seleccionado

Trabajo y comprobación: Mostrar una marca visible y reversible sobre el texto elegido sin alterar su contenido. Probar varias selecciones y eliminación de marcas.

(1h) Definir los datos del reporte

Trabajo y comprobación: Especificar URL, fragmento, motivo y fecha, minimizando datos personales. Validar tamaño y campos antes de enviarlo.

#### HU#7 — Análisis de cookies (10 h)

(1h) Configurar el permiso de cookies

Trabajo y comprobación: Declarar el permiso mínimo necesario en el manifiesto y documentar por qué se solicita. Comprobar que la extensión carga con esos permisos.

(2h) Recoger las cookies del sitio

Trabajo y comprobación: Leer cookies accesibles del dominio activo y normalizar nombre, dominio y atributos. Evitar mostrar valores sensibles y probar ausencia de cookies.

(2h) Contrastar dominios con rastreadores conocidos

Trabajo y comprobación: Comparar dominios de cookies con una lista versionada y marcar coincidencias con su fuente. Probar dominios propios, terceros y falsos parecidos.

(2h) Revisar atributos de seguridad críticos

Trabajo y comprobación: Comprobar Secure, HttpOnly y SameSite cuando correspondan y explicar los hallazgos sin afirmar incumplimiento legal automático. Probar combinaciones.

(2h) Maquetar el resumen de privacidad

Trabajo y comprobación: Mostrar conteo y categorías de cookies con avisos claros y enlace a detalle. Verificar legibilidad y estado sin datos.

(1h) Mostrar un indicador sencillo

Trabajo y comprobación: Resumir las señales de privacidad con texto e icono además de color. Distinguir riesgo detectado de análisis no disponible.

(3h) Redactar la guía de instalación y alertas

Trabajo y comprobación: Escribir pasos de instalación, permisos, niveles de riesgo, bloqueo y excepciones para usuarios no técnicos. Validar la guía con alguien ajeno al módulo.

### Otras historias del Product Backlog — ampliación por estimar

Estas nueve historias existen en ClickUp y quedan fuera del compromiso de 104 h. No forman parte de las 17 h de ampliación detallada anteriores. Antes de planificarlas, hay que revisar sus subtareas, estimaciones y posibles solapamientos con el trabajo seleccionado.

#### HU#5 — Caché de URLs

Alcance por revisar: Evitar análisis repetidos de URLs mediante claves normalizadas, caducidad y actualización de resultados. Revisar las subtareas existentes y estimar el alcance antes de incorporarla a un sprint.

#### HU#9 — Recuperación de contraseña

Alcance por revisar: Permitir solicitar un restablecimiento y cambiar la contraseña mediante un token temporal de un solo uso, sin revelar si el correo está registrado. Revisar las subtareas existentes y su esfuerzo.

#### HU#10 — Persistencia de la sesión

Alcance por revisar: Mantener una sesión válida según el plazo elegido, renovar credenciales cuando corresponda y cerrar sesión al caducar. Revisar el almacenamiento seguro y las pruebas necesarias.

#### HU#12 — Modo oscuro y claro

Alcance por revisar: Permitir elegir tema o seguir el sistema y aplicarlo al popup, opciones y avisos. Revisar las subtareas existentes y su compatibilidad con accesibilidad.

#### HU#14 — Registro de usuario

Alcance por revisar: Permitir crear una cuenta con validación, almacenamiento seguro de contraseña y entrada a la vista autenticada. Revisar dependencias con inicio de sesión y base de datos.

#### HU#15 — Análisis de URL

Alcance por revisar: Validar y normalizar la URL, detectar señales como ofuscación o dominios sospechosos y enviar el resultado al diagnóstico. Revisar solapamientos con la consulta de reputación ya comprometida.

#### HU#16 — Seleccionar idioma

Alcance por revisar: Permitir elegir idioma para la interfaz y conservar la preferencia. Revisar diccionarios, textos pendientes y actualización de componentes de la extensión.

#### HU#17 — Eliminación de cuenta

Alcance por revisar: Permitir solicitar y confirmar la eliminación de la cuenta, revocar sesiones y gestionar los datos asociados conforme a la decisión del producto. Revisar requisitos y pruebas antes de estimarla.

#### HU#20 — Explicación del riesgo

Alcance por revisar: Explicar en lenguaje claro por qué se ha emitido una alerta, con motivos y evidencias. Revisar la relación con el informe visual y evitar duplicar subtareas ya comprometidas.

### Criterio de cierre

Una subtarea se considera terminada cuando está implementada, probada y revisada por otra persona. La historia se cierra cuando sus subtareas están integradas y se puede demostrar su comportamiento. Las tareas de ampliación no se marcan como completadas por figurar aquí.

### SPEC Frontend - (Nombre de la funcionalidad)

#### Historia de usuario relacionada

HU-nº- (Nombre de la historia de usuario)

#### Elementos principales

- Botones:

- Campos:

- Mensajes:

- Otros:

#### Funcionamiento

Explicar brevemente qué hace la pantalla y qué pasa cuando el usuario interactúa con ella.

#### Datos necesarios

- Datos que recibe:

- Datos que envía:

- Endpoint relacionado:

#### Criterios de aceptación

- La interfaz se muestra correctamente.

- Los botones y elementos principales funcionan.

- Los datos se muestran correctamente.

- Los errores se muestran de forma clara.

- Cumple la historia de usuario relacionada.

- Cumple los criterios de aceptación definidos.

- Ha sido revisada por otro miembro del equipo.

#### Observaciones

Añadir aquí cualquier detalle importante, limitación o decisión que hayais tomado durante el desarrollo, que considereis relevante

#### 1. Descripción de la funcionalidad

La funcionalidad elegida consiste en desarrollar un sistema de reportes en Yeray que permita a los usuarios informar sobre páginas web que consideren sospechosas o fraudulentas.

Para poder enviar un reporte, el usuario deberá haber iniciado sesión previamente.

Desde la extensión, el usuario podrá seleccionar uno o varios motivos por los que considera que una página es sospechosa, añadir una descripción, seleccionar fragmentos de texto de la propia página web y adjuntar imágenes como pruebas.

El sistema recogerá la URL de la página, los motivos seleccionados, la descripción, el texto seleccionado, las imágenes adjuntas, la fecha y el usuario que ha realizado el reporte.

Antes de realizar el envío, se comprobará que los datos introducidos son válidos y que se han rellenado los campos obligatorios.

Además, para evitar el envío masivo de reportes, se establecerán tres límites por usuario:

- 1 reporte por minuto.

- 5 reportes por hora.

- 10 reportes por día.

Estos límites se definirán mediante variables configurables. Cada vez que se envíe correctamente un reporte, se actualizarán los contadores correspondientes en el frontend.

Si se alcanza alguno de los límites, se impedirá el envío de nuevos reportes y se informará al usuario.

Los reportes enviados se almacenarán y el usuario podrá consultarlos posteriormente desde su historial.

El objetivo es disponer de un sistema de reportes que permita recoger información y pruebas sobre páginas sospechosas, evitando el spam y el uso abusivo de la funcionalidad.

#### 2. Experimento A

##### Prompt utilizado

Desarrolla un sistema de reportes para Yeray, una extensión de navegador que permite detectar y reportar páginas web sospechosas o fraudulentas.

El sistema debe cumplir los siguientes requisitos funcionales:

- Permitir enviar reportes a usuarios que hayan iniciado sesión.

- Obtener la URL de la página web.

- Permitir seleccionar uno o varios motivos del reporte.

- Permitir añadir una descripción adicional.

- Permitir seleccionar fragmentos de texto de la página web e incluirlos en el reporte.

- Permitir adjuntar imágenes como pruebas.

- Validar los datos introducidos y los campos obligatorios.

- Asociar cada reporte con el usuario que lo ha enviado.

- Registrar la fecha y hora del reporte.

- Almacenar los reportes enviados.

- Limitar el envío a 1 reporte por minuto, 5 por hora y 10 por día.

- Definir los límites mediante variables configurables.

- Actualizar los contadores en el frontend después de cada envío correcto.

- Impedir nuevos envíos cuando se alcance alguno de los límites.

- Mostrar mensajes de confirmación y error.

- Permitir consultar el historial de reportes.

Utiliza React, TypeScript y WXT para el frontend, y TypeScript y Fastify para el backend.

Genera el código ejecutable, las pruebas automatizadas necesarias y las instrucciones para ejecutar el proyecto y sus tests.
