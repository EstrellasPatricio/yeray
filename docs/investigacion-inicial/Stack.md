## Frontend \- Wxt \+ React&nbsp;

Wxt simplifica la compatibilidad con diferentes navegadores, React hace que crear vistas sea sencillo con componentes.

## Backend \- Typescript+fastify

Fastify tiene las ventajas de la simplicidad de node pero también con validación de la estructura de los json, tú defines el esquema y si no se cumple maneja los errores que se envían.

## BBDD- Postgres \+ supabase

Supabase maneja la autenticación y tiene muchas opciones como 2fa, mandar correos etc (en algún sprint alguien tendrá que pensar en detalle en cómo lo queremos hacer porque hay varias opciones). Nos ahorra mucho trabajo y por lo que tengo entendido no añade mucho overhead, y tiene una librería de javascript que hace que crear peticiones sea relativamente fácil.&nbsp;

## IA \- Fastapi

La ventaja respecto a hacerlo directamente en el otro backend es que las librerías de python están muy optimizadas y el lenguaje en conjunto es muy legible.

## Caché \- Redis

Tener una caché para el servidor hace que las respuestas sean más rápidas,&nbsp;

# Pipeline completo&nbsp;

El usuario interactúa con el frontend que ya hemos definido como wxt, se manda petición al backend de fastify, se manda petición a supabase para comprobar auth, y otra a fastapi si es algo de IA, y redis para cachear peticiones.&nbsp;

&nbsp;

&nbsp;
