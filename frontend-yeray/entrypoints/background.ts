import { browser } from 'wxt/browser';
import { getApiBaseUrl, getStoredSession, minimizeBrowserUrl } from '../utils/api';
import { completeDraftSelection, reportDraftKey, reportDraftKeys, type ReportDraft } from '../utils/report-draft';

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
      sender.frameId !== 0 || sender.tab?.id == null || !sender.url
    ) return;
    return saveSelection(sender.tab.id, sender.url, message.selectionId, message.text);
  });

  browser.tabs.onRemoved.addListener((tabId) => {
    void browser.storage.session.get(null).then(async (stored) => {
      const keys = reportDraftKeys(stored, tabId);
      if (keys.length) await browser.storage.session.remove(keys);
    }).catch(() => undefined);
  });
});

async function saveSelection(tabId: number, url: string, selectionId: unknown, text: unknown) {
  if (!minimizeBrowserUrl(url)) return false;
  const key = await reportDraftKey(tabId, url);
  if (!key) return false;
  const ownerId = (await getStoredSession())?.user.id ?? null;
  const stored = await browser.storage.session.get(key);
  const completed = completeDraftSelection(stored[key] as ReportDraft | undefined, ownerId, selectionId, text);
  if (!completed) return false;
  await browser.storage.session.set({ [key]: completed });
  return true;
}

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
