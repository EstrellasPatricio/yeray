import type { FastifyInstance } from 'fastify';
import type { AnalysisCache } from '../services/analysis-cache.js';
import type { ExternalReputationPayload } from '../services/ai-isolation.js';
import { getVirusTotalReputation, siteOrigin } from '../services/virustotal.js';

type ReputationBody = { hostname: string; protocolo: 'http' | 'https' };

export interface ReputationRoutesOptions {
    cache?: AnalysisCache<ExternalReputationPayload>;
}

export async function reputationRoutes(
    fastify: FastifyInstance,
    options: ReputationRoutesOptions = {},
) {
    fastify.post<{ Body: ReputationBody }>('/reputation', {
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
        schema: {
            body: {
                type: 'object',
                required: ['hostname', 'protocolo'],
                additionalProperties: false,
                properties: {
                    hostname: { type: 'string', maxLength: 254 },
                    protocolo: { type: 'string', enum: ['http', 'https'] },
                },
            },
        },
    }, async ({ body }, reply) => {
        const origin = siteOrigin(body.hostname, body.protocolo);
        if (!origin) return reply.code(400).send({ error: 'hostname_invalido' });

        if (options.cache) {
            return options.cache.getOrCompute(
                origin,
                () => getVirusTotalReputation(origin, process.env.VIRUSTOTAL_API_KEY),
            );
        }

        return getVirusTotalReputation(origin, process.env.VIRUSTOTAL_API_KEY);
    });
}
