// Extraer texto comercial sin leer valores de campos ni contenidos editables.
const excluded = 'form, input, textarea, select, [contenteditable], [hidden], [aria-hidden="true"], script, style, nav, header, footer';

function readVisibleText(element: HTMLElement, doc: Document): string {
    if (element.matches(excluded)) return ' ';
    const style = doc.defaultView?.getComputedStyle(element);
    if (style?.display === 'none' || style?.visibility === 'hidden' || style?.visibility === 'collapse') return ' ';
    if (element.tagName === 'BR') return '\n';
    let text = '';
    for (const child of element.childNodes) {
        if (child.nodeType === 3) text += child.textContent ?? '';
        else if (child instanceof HTMLElement) text += readVisibleText(child, doc);
    }
    // Conservar separación entre bloques sin leer el texto de subárboles excluidos.
    return style?.display.startsWith('inline') ? text : '\n' + text + '\n';
}

export function extractAnalysisText(doc: Document) {
    const candidates = doc.querySelectorAll('main h1, main h2, main p, main li, main [itemprop="price"], article h1, article h2, article p, article li, [itemprop="description"]');
    const parts: string[] = [];
    let length = 0;
    let truncated = false;
    for (const element of candidates) {
        if (!(element instanceof HTMLElement) || element.closest(excluded)) continue;
        // Evitar doble inclusión de descripciones que contienen párrafos seleccionados.
        if (element.parentElement?.closest('[itemprop="description"]')) continue;
        if (!element.getClientRects().length) continue;
        const style = doc.defaultView?.getComputedStyle(element);
        if (style?.visibility === 'hidden' || style?.display === 'none') continue;
        const value = readVisibleText(element, doc).replace(/[ \t\f\v]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (!value) continue;
        const available = 12000 - length;
        if (value.length > available) { parts.push(value.slice(0, available)); truncated = true; break; }
        parts.push(value);
        length += value.length + 2;
        if (length >= 12000) { truncated = true; break; }
    }
    const joined = parts.join('\n\n');
    return { text: joined.slice(0, 12000), truncated: truncated || joined.length > 12000, url: doc.location.href };
}
