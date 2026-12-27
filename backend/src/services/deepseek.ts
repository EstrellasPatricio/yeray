import type { Section } from './text-analysis-contract.ts';
import { improvedPrompt } from './analysis-prompts.ts';

export type Completion = { content: string; model: string; elapsedMs: number };
export type ProviderFailure = 'not_configured' | 'timeout' | 'quota' | 'provider_error' | 'invalid_response' | 'network';
export class ProviderError extends Error {
    readonly reason: ProviderFailure;
    constructor(reason: ProviderFailure) { super(reason); this.reason = reason; }
}
export function createDeepSeekClient(options: {
    apiKey?: string | undefined; model?: string | undefined; timeoutMs?: number | undefined; fetcher?: typeof fetch;
} = {}) {
    const fetcher = options.fetcher ?? fetch;
    const timeoutMs = options.timeoutMs ?? 20000;
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) throw new Error('timeout_invalido');
    return async (sections: Section[], prompt = improvedPrompt, json = true): Promise<Completion> => {
        if (!options.apiKey?.trim()) throw new ProviderError('not_configured');
        const started = Date.now();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetcher('https://api.deepseek.com/chat/completions', {
                method: 'POST', redirect: 'error', signal: controller.signal,
                headers: { Authorization: `Bearer ${options.apiKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: options.model || 'deepseek-chat', stream: false, thinking: { type: 'disabled' },
                    temperature: 0, max_tokens: 1200,
                    ...(json ? { response_format: { type: 'json_object' } } : {}),
                    messages: [{ role: 'system', content: prompt },
                        { role: 'user', content: JSON.stringify({ sections }) }],
                }),
            });
            if (!response.ok) {
                await response.body?.cancel();
                throw new ProviderError(response.status === 429 ? 'quota' : 'provider_error');
            }
            // Acotar también la envoltura HTTP, sin registrar su contenido.
            const reader = response.body?.getReader();
            if (!reader) throw new ProviderError('invalid_response');
            const chunks: Uint8Array[] = [];
            let size = 0;
            while (true) {
                const item = await reader.read();
                if (item.done) break;
                size += item.value.byteLength;
                if (size > 65536) { await reader.cancel(); throw new ProviderError('invalid_response'); }
                chunks.push(item.value);
            }
            const bytes = Buffer.concat(chunks);
            let data;
            try { data = JSON.parse(bytes.toString('utf8')); }
            catch { throw new ProviderError('invalid_response'); }
            const choice = data?.choices?.[0];
            const content = choice?.message?.content;
            if (choice?.finish_reason !== 'stop' || typeof content !== 'string' || !content.trim()) {
                throw new ProviderError('invalid_response');
            }
            return { content, model: typeof data.model === 'string' ? data.model : (options.model || 'deepseek-chat'),
                elapsedMs: Date.now() - started };
        } catch (error) {
            if (error instanceof ProviderError) throw error;
            if (controller.signal.aborted) throw new ProviderError('timeout');
            throw new ProviderError('network');
        } finally { clearTimeout(timer); }
    };
}
