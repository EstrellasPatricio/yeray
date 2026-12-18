import { browser } from 'wxt/browser';
import { minimizeBrowserUrl } from '../utils/api';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender) => {
    if (
      typeof message !== 'object' || message === null ||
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
