# Conectarse a VirusTotal

## Funcionamiento general

La cuenta y las credenciales se gestionan fuera del repositorio. Configura VIRUSTOTAL_API_KEY únicamente en el entorno del backend; no guardes claves ni contraseñas en Git.

## Límites y uso

La API pública tiene cuotas y condiciones de uso. VirusTotal especifica que la API pública no puede utilizarse en productos o servicios comerciales ni como sustituto de un antivirus. Revisa las condiciones y límites actuales antes de integrarla en un flujo de producción.

En la investigación original se anotaron estos límites (comprobar la cuota vigente del proveedor): 4 peticiones por minuto, 500 por día y 15500 por mes.

## Como programarlo

Así es como se puede llamar a la API v3 (hecho en Typescript pero puede que haga falta migrarlo dependiendo del stack final elegido.

```ts
const apiKey = process.env.VIRUSTOTAL_API_KEY;

const sha256 = "HASH_SHA256_DEL_ARCHIVO";

if (!apiKey) throw new Error("Falta VIRUSTOTAL_API_KEY");

const response = await fetch(

  `https://www.virustotal.com/api/v3/files/${sha256}`,

  { headers: { "x-apikey": apiKey } },

);

if (!response.ok) {

  throw new Error(`VirusTotal respondió ${response.status}: ${await response.text()}`);

}

const report = await response.json();

console.log(report.data.attributes.last_analysis_stats);
```

## Referencias oficiales

- [Getting started](https://docs.virustotal.com/reference/getting-started) — registro, clave y alcance de la API.\
- [Authentication](https://docs.virustotal.com/reference/authentication) — cabecera `x-apikey` y uso de HTTPS.\
- [Obtener una API key](https://docs.virustotal.com/docs/please-give-me-an-api-key) — dónde encontrar la clave.\
- [VirusTotal API v3](https://docs.virustotal.com/reference) — referencia de endpoints.\
- [Página de la clave de API](https://www.virustotal.com/gui/my-apikey) — acceso tras iniciar sesión.
