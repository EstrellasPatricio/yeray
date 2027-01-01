import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Yeray',
    description: 'Extensión para consultar, analizar y reportar indicios de riesgo en tiendas en línea.',
    host_permissions: ['http://localhost/*', 'http://127.0.0.1/*'],
    permissions: ['activeTab', 'tabs', 'storage'],
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      96: 'icon/96.png',
      128: 'icon/128.png',
    },
    action: {
      default_icon: {
        16: 'icon/16.png',
        32: 'icon/32.png',
        48: 'icon/48.png',
        96: 'icon/96.png',
        128: 'icon/128.png',
      },
    },
  },
  dev: {
    // El puerto 3000 queda libre para la API principal (backend).
    server: { port: 3100 },
  },
});
