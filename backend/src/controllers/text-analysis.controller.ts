import type { FastifyInstance } from 'fastify';
import { createTextAnalyzer } from '../services/text-analysis.ts';
import type { Analyzer } from '../services/text-analysis.ts';
import type { Section } from '../services/text-analysis-contract.ts';

export async function registerTextAnalysis(fastify: FastifyInstance, analyze: Analyzer) {
    fastify.post<{ Body: { sections: Section[] } }>('/text-analysis', {
        bodyLimit: 60000,
        schema: { body: {
            type: 'object', additionalProperties: false, required: ['sections'],
            properties: { sections: { type: 'array', minItems: 1, maxItems: 20,
                items: { type: 'object', additionalProperties: false, required: ['id', 'text'],
                    properties: { id: { type: 'string', minLength: 1, maxLength: 80 },
                        text: { type: 'string', minLength: 1, maxLength: 12000 } } } } },
        } },
    }, async ({ body }, reply) => {
        reply.header('Cache-Control', 'no-store');
        try {
            const result = await analyze(body.sections);
            return reply.code(result.status === 'unavailable' ? 503 : 200).send(result);
        } catch {
            return reply.code(400).send({ error: 'entrada_invalida' });
        }
    });
}
export async function textAnalysisRoutes(fastify: FastifyInstance) {
    await registerTextAnalysis(fastify, createTextAnalyzer());
}
