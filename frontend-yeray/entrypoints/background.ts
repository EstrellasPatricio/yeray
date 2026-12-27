import { browser } from 'wxt/browser';
import { getApiBaseUrl, minimizeBrowserUrl } from '../utils/api';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender) => {
    if (typeof message !== 'object' || message === null) return;

    if (message.type === 'YERAY_ANALYZE_TEXT') {
      // La petición debe originarse en la interfaz de la extensión, no en un sitio visitado.
      if (sender.tab || !sender.url?.startsWith(browser.runtime.getURL('/'))) return;
      return analyze(message.text);
    }

    if (
      message.type !== 'YERAY_SAVE_SELECTION' ||
      typeof message.text !== 'string' || sender.frameId !== 0 || !sender.url
    ) return;

    const page = minimizeBrowserUrl(sender.url);
    const text = message.text.trim().slice(0, 1000);
    if (!page || !text) return;
    return browser.storage.session.set({
      'yeray-selected-text': text,
      'yeray-selected-url': page.url,
    }).then(() => true);
  });
});

async function analyze(text: unknown) {
    if (typeof text !== 'string' || !text.trim() || text.length > 12000) {
        return { status: 'unavailable', summary: 'El texto no es válido.', findings: [] };
    }
    try {
        const response = await fetch(`${getApiBaseUrl()}/text-analysis`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sections: [{ id: 'pagina', text }] }),
            signal: AbortSignal.timeout(25000), redirect: 'error',
        });
        if (!response.ok && response.status !== 503) throw new Error();
        return await response.json();
    } catch {
        return { status: 'unavailable', summary: 'No se pudo contactar con el servidor de análisis.', findings: [] };
    }
}
