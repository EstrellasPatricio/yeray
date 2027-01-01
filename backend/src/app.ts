import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { authRoutes } from './controllers/auth.controller.js';
import { pageScoreRoutes } from './controllers/page-scores.controller.js';
import { pingRoutes } from './controllers/ping.controller.js';
import { readyRoutes } from './controllers/ready.controller.js';
import { reportsRoutes } from './controllers/reports.controller.js';
import { reputationRoutes } from './controllers/reputation.controller.js';
import { textAnalysisRoutes } from './controllers/text-analysis.controller.js';
import { createSupabasePageScoreRepository } from './repositories/page-scores.js';
import { SupabaseReportsRepository, type ReportsRepository } from './repositories/reports.repository.js';
import {
    SupabaseAuthService,
    SupabaseAuthVerifier,
    type AuthService,
    type AuthVerifier,
} from './services/auth.js';
import type { ExternalReputationPayload } from './services/ai-isolation.js';
import { AnalysisCache, loadAnalysisCacheOptionsFromEnv } from './services/analysis-cache.js';
import {
    ConcurrencyLimiter,
    loadRateLimitConfigFromEnv,
    MultiWindowRateLimiter,
} from './services/rate-limit.js';
import {
    ReportsService,
    type AiEvaluator,
    type ExternalEvaluator,
} from './services/reports.service.js';

export interface AppDependencies {
    logger?: boolean;
    corsOrigins?: string[];
    repository?: ReportsRepository;
    authVerifier?: AuthVerifier;
    authService?: AuthService;
    reportsService?: ReportsService;
    submitRateLimiter?: MultiWindowRateLimiter;
    exportRateLimiter?: MultiWindowRateLimiter;
    concurrencyLimiter?: ConcurrencyLimiter;
    reputationCache?: AnalysisCache<ExternalReputationPayload>;
    externalEvaluator?: ExternalEvaluator;
    aiEvaluator?: AiEvaluator;
    analysisTimeoutMs?: number;
}

export async function buildApp(deps: AppDependencies = {}): Promise<FastifyInstance> {
    const fastify = Fastify({
        logger: deps.logger ?? true,
        ajv: {
            customOptions: {
                removeAdditional: false,
            },
        },
    });

    const allowedOrigins = deps.corsOrigins ?? (
        process.env.CORS_ORIGIN
            ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
            : ['http://localhost:5173']
    );

    const rateConfig = loadRateLimitConfigFromEnv();
    const cacheConfig = loadAnalysisCacheOptionsFromEnv();

    const reputationCache = deps.reputationCache ?? new AnalysisCache<ExternalReputationPayload>({
        ttlMs: cacheConfig.ttlMs,
        maxEntries: cacheConfig.maxEntries,
    });
    const repository = deps.repository ?? new SupabaseReportsRepository();
    const authVerifier = deps.authVerifier ?? new SupabaseAuthVerifier();
    const authService = deps.authService ?? new SupabaseAuthService();

    const reportsService = deps.reportsService ?? new ReportsService({
        repository,
        submitRateLimiter: deps.submitRateLimiter ?? new MultiWindowRateLimiter(rateConfig.submit),
        exportRateLimiter: deps.exportRateLimiter ?? new MultiWindowRateLimiter(rateConfig.exportLimits),
        concurrencyLimiter: deps.concurrencyLimiter ?? new ConcurrencyLimiter(rateConfig.maxConcurrentPerUser),
        reputationCache,
        ...(deps.externalEvaluator ? { externalEvaluator: deps.externalEvaluator } : {}),
        ...(deps.aiEvaluator ? { aiEvaluator: deps.aiEvaluator } : {}),
        ...(deps.analysisTimeoutMs !== undefined ? { analysisTimeoutMs: deps.analysisTimeoutMs } : {}),
    });

    await fastify.register(cors, {
        origin: allowedOrigins,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });

    await fastify.register(pingRoutes);
    await fastify.register(readyRoutes);
    await fastify.register(reputationRoutes, { cache: reputationCache });
    await fastify.register(textAnalysisRoutes);
    await fastify.register(pageScoreRoutes(createSupabasePageScoreRepository()));
    await fastify.register(authRoutes, { authService, authVerifier });
    await fastify.register(reportsRoutes, { reportsService, authVerifier });

    return fastify;
}
