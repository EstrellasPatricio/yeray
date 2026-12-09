import { browser } from 'wxt/browser';

export default defineBackground(() => {
    browser.runtime.onMessage.addListener((message, sender) => {
        if (message?.type !== 'YERAY_ANALYZE_TEXT') return;
        // La petición debe originarse en la interfaz de la extensión, no en un sitio visitado.
        if (sender.tab || !sender.url?.startsWith(browser.runtime.getURL('/'))) return;
        return analyze(message.text);
    });
});

async function analyze(text: unknown) {
    if (typeof text !== 'string' || !text.trim() || text.length > 12000) {
        return { status: 'unavailable', summary: 'El texto no es válido.', findings: [] };
    }
    try {
        const response = await fetch('http://127.0.0.1:3000/text-analysis', {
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
