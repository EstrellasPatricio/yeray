import { browser } from 'wxt/browser';
import { extractAnalysisText } from '../../utils/extract-analysis-text';
import ReactDOM from 'react-dom/client';

import App from './App';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    const extractListener = (message: unknown) => {
      if (message && typeof message === 'object' && 'type' in message && message.type === 'YERAY_EXTRACT_ANALYSIS_TEXT') {
        return Promise.resolve(extractAnalysisText(document));
      }
    };
    browser.runtime.onMessage.addListener(extractListener);
    ctx.onInvalidated(() => browser.runtime.onMessage.removeListener(extractListener));
    const ui = await createShadowRootUi(ctx, {
      name: 'frontend-yeray-ui',
      position: 'inline',
      anchor: 'body',

      onMount: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(<App />);
        return root;
      },

      onRemove: (root) => {
        root?.unmount();
      },
    });

    ui.mount();
  },
});
