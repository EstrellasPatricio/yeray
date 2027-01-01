# Extensión de frontend

## Cómo se divide

El frontend se debe dividir, puesto que hay dos módulos independientes:
- La interfaz de la propia extensión (al pulsar sobre ella, su propio popup y ajustes)

- La interfaz inyectada (content scripts)

### Responsables de levantarlas

- Interfaz de la propia extensión: Sofía Si Villalba Jiménez

- Interfaz inyectada: Alejandro González Jiménez

## Stack para ambos frontend

- Lenguaje: TypeScript
- Frameworks: React (UI) + WXT (Infraestructura)

> [!note]
> Se utilizarán también librerías aunque no se hayan definido aún.

## Dudas a resolver

### ¿Ambos frontend deben ir en proyectos separados?

No. Ambos se levantan desde el mismo proyecto. Conviven en la misma carpeta `entrypoints/` y compartirán componentes, tipos y utilidades.

### ¿Cómo se programa en un frontend y cómo en otro?

Utilizaremos esta estructura base:

```text
mi-extension/
├── entrypoints/                 # Puntos de entrada que WXT compila por separado
│   ├── background.ts            # Service Worker (peticiones API, lógica en 2º plano)
│   ├── popup/                   # FRONT 1: La propia extensión (configuración y consulta)
│   │   ├── index.html
│   │   ├── main.tsx
│   │   └── App.tsx
│   └── content/                 # FRONT 2: Lo que se inyecta en la web anfitriona
│       ├── index.ts             # Orquestador: arranca el motor DOM y monta el Shadow DOM
│       ├── style.css            # Estilos específicos para el Shadow DOM (ej. Tailwind)
│       └── InjectedApp.tsx      # Árbol React raíz con tus popups/modales centrales
│
├── dom/                         # Capa pura de TypeScript sin React
│   ├── observer.ts              # MutationObserver / listeners para vigilar cambios en la web
│   ├── actions.ts               # Funciones que leen o modifican el DOM de la página
│   └── bridge.ts                # Pequeño bus de eventos (CustomEvent o store) para avisar a React
│
├── components/                  # Componentes React reutilizables entre Popup y Content
│   ├── ui/                      # Primitivos (Button, Switch, Badge, Card...)
│   └── modals/                  # Los popups que saltan en mitad de la pantalla
│
├── lib/                         # Infraestructura compartida
│   ├── storage.ts               # Definición tipada de wxt/storage reactiva
│   └── messaging.ts             # Helpers para hablar con background.ts si hace falta
│
├── types/                       # Contratos de datos compartidos
│
├── public/                      # Iconos de la extensión (16, 48, 128px)
├── wxt.config.ts                # Configuración de WXT, permisos del manifest y plugins (React)
└── package.jsonextension/

```

> [!important]
> **ESTO ES UNA ESTRUCTURA BASE**. No sería normal que al final del proyecto, esta organización de ficheros y directorios siguiera así. Lo más normal sería que al menos `popup/` y `content/` tuvieran más archivos.

## Inicialización

`npx wxt@latest init`
