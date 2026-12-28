import { useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';

type Result = { status: 'completed' | 'insufficient_context' | 'unavailable'; summary: string;
    findings: { category: string; sectionId: string; quote: string; explanation: string }[] };
export default function TextAnalysisPanel() {
    const [text, setText] = useState('');
    const [page, setPage] = useState<{ id: number; url: string } | null>(null);
    const [result, setResult] = useState<Result | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const generation = useRef(0);

    useEffect(() => {
        const reset = () => { generation.current++; setText(''); setPage(null); setResult(null); setError(''); setBusy(false); };
        const updated = (_id: number, change: { url?: string }) => { if (change.url) reset(); };
        browser.tabs.onActivated.addListener(reset);
        browser.tabs.onUpdated.addListener(updated);
        return () => { generation.current++; browser.tabs.onActivated.removeListener(reset); browser.tabs.onUpdated.removeListener(updated); };
    }, []);

    async function extract() {
        const current = ++generation.current;
        setBusy(true); setError(''); setResult(null); setText(''); setPage(null);
        try {
            const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
            if (tab?.id === undefined || !tab.url || !/^https?:/.test(tab.url)) throw new Error();
            const data = await browser.tabs.sendMessage(tab.id, { type: 'YERAY_EXTRACT_ANALYSIS_TEXT' });
            if (generation.current !== current) return;
            if (typeof data?.text !== 'string' || data.url !== tab.url) throw new Error();
            setText(data.text.slice(0, 12000)); setPage({ id: tab.id, url: tab.url });
            if (!data.text.trim()) setError('No se encontró texto comercial. Puedes pegar un fragmento en la vista previa.');
            if (data.truncated) setError('Texto limitado a 12.000 caracteres. Solo se evaluará el fragmento mostrado.');
        } catch { if (generation.current === current) setError('No se pudo extraer texto. Abre una página HTTP(S) y recárgala tras instalar la extensión.'); }
        finally { if (generation.current === current) setBusy(false); }
    }

    async function analyze() {
        const current = ++generation.current;
        setBusy(true); setError(''); setResult(null);
        try {
            const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
            if (!page || tab?.id !== page.id || tab.url !== page.url) {
                setText(''); setPage(null); throw new Error('pagina_cambiada');
            }
            const data = await browser.runtime.sendMessage({ type: 'YERAY_ANALYZE_TEXT', text });
            if (generation.current !== current) return;
            if (!data || !['completed', 'insufficient_context', 'unavailable'].includes(data.status) ||
                typeof data.summary !== 'string' || !Array.isArray(data.findings) ||
                data.findings.some((f: unknown) => !f || typeof f !== 'object' ||
                    !('quote' in f) || typeof f.quote !== 'string' ||
                    !('explanation' in f) || typeof f.explanation !== 'string')) throw new Error();
            setResult(data);
        } catch { if (generation.current === current) setError('No se pudo completar el análisis. Comprueba el backend o vuelve a extraer el texto si cambió la página.'); }
        finally { if (generation.current === current) setBusy(false); }
    }

    return <section className="ai-analysis-panel">
        <h3>Análisis de texto con IA</h3>
        <p>Extrae y revisa el contenido antes de enviarlo a DeepSeek. Elimina datos personales. No se envían automáticamente formularios ni cookies.</p>
        <button type="button" className="outline-button" disabled={busy} onClick={() => void extract()}>Extraer texto de la página actual</button>
        {page && <>
            <label htmlFor="ai-preview">Texto que se enviará (puedes editarlo)</label>
            <textarea id="ai-preview" rows={8} maxLength={12000} value={text} disabled={busy}
                onChange={event => { setText(event.target.value); setResult(null); }} />
            <small>{text.length}/12.000 caracteres. Se analiza únicamente este fragmento.</small>
            <button type="button" className="outline-button" disabled={busy || !text.trim()} onClick={() => void analyze()}>Enviar texto a DeepSeek</button>
        </>}
        {busy && <p role="status">Procesando el análisis…</p>}
        {error && <p role="alert">{error}</p>}
        {result && <div role="status">
            <strong>{result.status === 'unavailable' ? 'Análisis no disponible' : result.status === 'insufficient_context' ? 'Información insuficiente' : result.findings.length ? 'Señales que conviene revisar' : 'Sin señales en el texto analizado'}</strong>
            <p>{result.summary}</p>
            {result.findings.map((finding, i) => <div key={i}><blockquote>{finding.quote}</blockquote><p>{finding.explanation}</p></div>)}
        </div>}
        <small>Este resultado es orientativo y no garantiza la seguridad de la página. Las otras tarjetas conservan sus estados de demostración.</small>
    </section>;
}
