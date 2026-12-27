# Contexto Arquitectónico: Almacenamiento en Manifest V3 (Yerai)

## 1\. El Problema: Restricciones de Manifest V3

Debido a la migración obligatoria a la arquitectura Manifest V3 de Chrome, el "cerebro" de la extensión (el *Service Worker*) es un proceso efímero. Esto significa que:

- Se apaga automáticamente tras 30 segundos de inactividad para ahorrar memoria RAM.\
- **No tiene acceso al DOM ni al `localStorage` tradicional del navegador.**\
- Cualquier variable global guardada en memoria se perderá constantemente al suspenderse el servicio.

## 2\. La Solución: API `chrome.storage`

Para persistir los datos de la extensión sin bloquear el flujo de desarrollo, utilizaremos exclusivamente la API nativa de almacenamiento de Chrome. Se ha decidido dividir los datos de Yerai en tres capas distintas según su ciclo de vida y tamaño:

### A. Capa de Preferencias (`storage.sync`)

- **Propósito:** Datos de configuración ligeros que deben sincronizarse en todos los ordenadores del usuario a través de su cuenta de Google.\
- **Límite de tamaño:** Muy restrictivo (100 KB en total).\
- **Datos de Yerai a guardar aquí:**\
  - Nivel de seguridad elegido (Bajo, Medio, Estricto).\
  - Modo de visualización (Claro/Oscuro).\
  - Lista blanca (dominios exceptuados por el usuario).

### B. Capa de Caché Pesada (`storage.local`)

- **Propósito:** El "disco duro" local de la extensión. Los datos no salen del ordenador del usuario.\
- **Límite de tamaño:** 10 MB (ampliable).\
- **Datos de Yerai a guardar aquí:**\
  - Resultados de la API de VirusTotal y los análisis de Inteligencia Artificial de las URLs visitadas.\
  - *Justificación:* Esto es vital para evitar agotar las cuotas de peticiones gratuitas. Si el usuario recarga una web 5 veces, el resultado se leerá de esta caché local en lugar de disparar 5 peticiones nuevas al backend.

### C. Capa de Memoria Volátil (`storage.session`)

- **Propósito:** Almacenamiento de alta seguridad que reside en la memoria RAM y se destruye irreversiblemente al cerrar el navegador.\
- **Datos de Yerai a guardar aquí:**\
  - El Token JWT de inicio de sesión.\
  - Estados efímeros de la interfaz (ej. guardando el estado "Analizando web..." para que el pop-up sepa qué mostrar si el usuario lo cierra y lo vuelve a abrir rápido).

## 3\. Normas de Integración para el Equipo

Para mantener el código limpio y cumplir con los principios de diseño de nuestra metodología XP, se establecen las siguientes reglas de integración para el Sprint 1:

1. **Patrón Fachada (Wrapper):** El equipo de Frontend (Maquetación/React) **nunca** hará llamadas directas a la API de Chrome. Todo el acceso a datos se hará a través de una clase intermediaria (`YeraiStorage`) que se programará como parte de la historia de usuario técnica.\
2. **Asincronía Obligatoria:** A diferencia de `localStorage`, todos los métodos de `chrome.storage` son Promesas (asíncronos). El equipo de Frontend debe diseñar la interfaz (spinners, botones) teniendo en cuenta que guardar o leer un dato tardará unos milisegundos.\
3. **Gestión de Caducidad:** La capa de almacenamiento implementará una lógica de caducidad automática (Time-To-Live). Si el Frontend pide el análisis de una URL y han pasado más de 2 horas desde que se guardó, la capa de almacenamiento devolverá "vacío" para obligar al Backend a realizar un nuevo análisis fresco.\
4. **Permisos:** Es estrictamente obligatorio incluir el permiso `"storage"` en el archivo `manifest.json` para que todo este sistema funcione en el entorno de producción.
