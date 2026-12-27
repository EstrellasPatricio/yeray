import { validateSections, validateAnalysis } from './text-analysis-contract.ts';
import { createDeepSeekClient, ProviderError } from './deepseek.ts';
import type { Completion, ProviderFailure } from './deepseek.ts';
import type { Analysis, Section } from './text-analysis-contract.ts';

export type Result = Analysis | { status: 'unavailable'; reason: ProviderFailure | 'busy'; summary: string; findings: [] };
export function createTextAnalyzer(complete = createDeepSeekClient({ apiKey: process.env.DEEPSEEK_API_KEY, model: process.env.DEEPSEEK_MODEL })) {
    let active = 0;
    let calls = 0;
    let windowStart = Date.now();
    return async (input: unknown): Promise<Result> => {
        const sections = validateSections(input); // Entrada inválida nunca consume API.
        if (Date.now() - windowStart >= 60000) { calls = 0; windowStart = Date.now(); }
        if (active >= 2 || calls >= 10) return unavailable('busy');
        active++; calls++;
        try {
            const response: Completion = await complete(sections);
            try { return validateAnalysis(JSON.parse(response.content), sections); }
            catch { return unavailable('invalid_response'); }
        } catch (error) {
            return unavailable(error instanceof ProviderError ? error.reason : 'network');
        } finally { active--; }
    };
}
function unavailable(reason: ProviderFailure | 'busy'): Result {
    return { status: 'unavailable', reason, summary: 'El análisis de IA no está disponible. No se ha emitido una valoración.', findings: [] };
}
export type Analyzer = (sections: Section[]) => Promise<Result>;
