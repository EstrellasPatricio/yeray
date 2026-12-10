import type { FastifyInstance } from 'fastify';
import {
    createReportsRepository,
    type ReportsRepository,
} from '../repositories/reports.repository.js';
import { SupabaseConfigError } from '../repositories/supabase.js';
import { InMemoryRateLimiter } from '../services/rate-limiter.js';
import {
    normalizeDomain,
    ReportValidationError,
    validateCreateReportInput,
    type CreateReportInput,
} from '../services/reports.js';

export type ReportsRoutesOptions = {
    repository?: ReportsRepository | undefined;
    rateLimiter?: InMemoryRateLimiter | undefined;
};

type ListReportsQuery = {
    limit?: string | undefined;
    domain?: string | undefined;
};

function parsePositiveInt(raw: string | undefined, fallback: number): number {
    if (!raw) return fallback;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export async function reportsRoutes(
    fastify: FastifyInstance,
    options: ReportsRoutesOptions = {},
) {
    const repository = options.repository ?? createReportsRepository();
    const rateLimiter =
        options.rateLimiter ??
        new InMemoryRateLimiter({
            maxRequests: parsePositiveInt(process.env.REPORT_RATE_LIMIT_MAX, 5),
            windowMs: parsePositiveInt(process.env.REPORT_RATE_LIMIT_WINDOW_MS, 60_000),
        });

    fastify.post<{ Body: CreateReportInput }>(
        '/reports',
        {
            onRequest: async (request, reply) => {
                reply.header('Cache-Control', 'no-store');
                const limit = rateLimiter.consume(request.ip);
                reply.header('X-RateLimit-Limit', String(limit.limit));
                reply.header('X-RateLimit-Remaining', String(limit.remaining));
                reply.header('X-RateLimit-Reset', String(Math.ceil(limit.resetAtMs / 1000)));

                if (!limit.allowed) {
                    reply.header('Retry-After', String(limit.retryAfterSeconds));
                    return reply.code(429).send({
                        error: 'rate_limit_exceeded',
                        message: 'Has alcanzado el límite de envíos. Inténtalo de nuevo más tarde.',
                        retryAfterSeconds: limit.retryAfterSeconds,
                    });
                }
            },
            schema: {
                body: {
                    type: 'object',
                    required: ['rating'],
                    additionalProperties: false,
                    properties: {
                        url: { type: 'string', maxLength: 2048 },
                        domain: { type: 'string', maxLength: 254 },
                        reasons: {
                            type: 'array',
                            maxItems: 20,
                            items: { type: 'string', maxLength: 50 },
                        },
                        rating: { type: 'integer', minimum: 0, maximum: 100 },
                        selectedText: { type: 'string', maxLength: 1000 },
                        details: { type: 'string', maxLength: 500 },
                        evidenceRef: { type: 'string', maxLength: 512 },
                    },
                },
            },
        },
        async (request, reply) => {
            try {
                const validated = validateCreateReportInput(request.body);
                const report = await repository.create(validated);
                return reply.code(201).send({ report });
            } catch (err) {
                if (err instanceof ReportValidationError) {
                    return reply.code(400).send({
                        error: err.code,
                        message: err.message,
                    });
                }
                if (err instanceof SupabaseConfigError) {
                    return reply.code(503).send({
                        error: 'database_unavailable',
                        message: 'El servicio de almacenamiento no está configurado.',
                    });
                }

                request.log.error(err, 'Error al guardar el reporte en Supabase');
                return reply.code(500).send({
                    error: 'database_error',
                    message: 'No se pudo guardar el reporte.',
                });
            }
        },
    );

    fastify.get<{ Querystring: ListReportsQuery }>(
        '/reports',
        {
            onRequest: async (_request, reply) => {
                reply.header('Cache-Control', 'no-store');
            },
        },
        async (request, reply) => {
            let limit = 50;
            const rawLimit = request.query.limit?.trim();
            if (rawLimit !== undefined && rawLimit !== '') {
                const parsedLimit = Number(rawLimit);
                if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
                    return reply.code(400).send({
                        error: 'invalid_limit',
                        message: 'El parámetro limit debe ser un entero entre 1 y 100.',
                    });
                }
                limit = parsedLimit;
            }

            let domainFilter: string | undefined;
            const rawDomain = request.query.domain?.trim();
            if (rawDomain !== undefined && rawDomain !== '') {
                const normalized = normalizeDomain(rawDomain);
                if (!normalized) {
                    return reply.code(400).send({
                        error: 'invalid_domain',
                        message: 'El parámetro domain no es válido.',
                    });
                }
                domainFilter = normalized;
            }

            try {
                const reports = await repository.list({ limit, domain: domainFilter });
                return reply.code(200).send({ reports });
            } catch (err) {
                if (err instanceof SupabaseConfigError) {
                    return reply.code(503).send({
                        error: 'database_unavailable',
                        message: 'El servicio de almacenamiento no está configurado.',
                    });
                }

                request.log.error(err, 'Error al consultar el historial de reportes');
                return reply.code(500).send({
                    error: 'database_error',
                    message: 'No se pudo cargar el historial de reportes.',
                });
            }
        },
    );
}
