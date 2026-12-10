import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { extractBearerToken, type AuthVerifier } from '../services/auth.js';
import type { ReportsService } from '../services/reports.service.js';
import type { AuthenticatedUser } from '../types/reports.js';

export interface ReportsControllerOptions {
    reportsService: ReportsService;
    authVerifier: AuthVerifier;
}

async function requireAuthenticatedUser(
    request: FastifyRequest,
    reply: FastifyReply,
    authVerifier: AuthVerifier,
): Promise<AuthenticatedUser | null> {
    const token = extractBearerToken(request.headers.authorization);
    if (!token) {
        await reply.code(401).send({ error: 'sesion_requerida' });
        return null;
    }

    const user = await authVerifier.verifyAccessToken(token);
    if (!user) {
        await reply.code(401).send({ error: 'sesion_invalida' });
        return null;
    }

    return user;
}

export async function reportsRoutes(
    fastify: FastifyInstance,
    options: ReportsControllerOptions,
) {
    const { reportsService, authVerifier } = options;

    fastify.post('/reports', {
        bodyLimit: 16 * 1024,
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
        schema: {
            body: {
                type: 'object',
                required: ['url', 'tags', 'rating'],
                additionalProperties: false,
                properties: {
                    url: { type: 'string', maxLength: 2048 },
                    tags: {
                        type: 'array',
                        minItems: 1,
                        maxItems: 8,
                        items: { type: 'string', maxLength: 32 },
                    },
                    rating: { type: 'integer', minimum: 0, maximum: 100 },
                    selectedText: { type: 'string', maxLength: 1000 },
                    details: { type: 'string', maxLength: 240 },
                    evidence: {
                        anyOf: [
                            { type: 'null' },
                            {
                                type: 'object',
                                required: ['fileName', 'mimeType', 'sizeBytes', 'headerBase64'],
                                additionalProperties: false,
                                properties: {
                                    fileName: { type: 'string', maxLength: 120 },
                                    mimeType: { type: 'string', maxLength: 64 },
                                    sizeBytes: { type: 'integer', minimum: 1, maximum: 5 * 1024 * 1024 },
                                    headerBase64: { type: 'string', maxLength: 256 },
                                },
                            },
                        ],
                    },
                },
            },
        },
    }, async (request, reply) => {
        const user = await requireAuthenticatedUser(request, reply, authVerifier);
        if (!user) return;

        const result = await reportsService.createReport(user, request.body);
        if (!result.ok) {
            if (result.status === 429 && result.retryAfterSeconds !== undefined) {
                reply.header('Retry-After', String(result.retryAfterSeconds));
                return reply.code(429).send({
                    error: result.error,
                    retryAfterSeconds: result.retryAfterSeconds,
                });
            }
            return reply.code(result.status).send({ error: result.error });
        }

        return reply.code(201).send({ report: result.report });
    });

    fastify.get('/reports', {
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
    }, async (request, reply) => {
        const user = await requireAuthenticatedUser(request, reply, authVerifier);
        if (!user) return;

        const result = await reportsService.listReports(user, request.query);
        if (!result.ok) {
            return reply.code(result.status).send({ error: result.error });
        }

        return reply.code(200).send({ reports: result.reports });
    });

    fastify.get<{ Params: { id: string } }>('/reports/:id', {
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
    }, async (request, reply) => {
        const user = await requireAuthenticatedUser(request, reply, authVerifier);
        if (!user) return;

        const result = await reportsService.getReportById(user, request.params.id);
        if (!result.ok) {
            return reply.code(result.status).send({ error: result.error });
        }

        return reply.code(200).send({ report: result.report });
    });

    fastify.get<{ Params: { id: string }; Querystring: { format?: string } }>('/reports/:id/export', {
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
            reply.header('X-Content-Type-Options', 'nosniff');
        },
    }, async (request, reply) => {
        const user = await requireAuthenticatedUser(request, reply, authVerifier);
        if (!user) return;

        const result = await reportsService.exportReportById(
            user,
            request.params.id,
            request.query.format ?? 'csv',
        );

        if (!result.ok) {
            if (result.status === 429 && result.retryAfterSeconds !== undefined) {
                reply.header('Retry-After', String(result.retryAfterSeconds));
                return reply.code(429).send({
                    error: result.error,
                    retryAfterSeconds: result.retryAfterSeconds,
                });
            }
            return reply.code(result.status).send({ error: result.error });
        }

        reply.header('Content-Type', result.contentType);
        reply.header('Content-Disposition', `attachment; filename="${result.fileName}"`);
        if (result.isHtml) {
            reply.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
        }
        return reply.code(200).send(result.body);
    });
}
