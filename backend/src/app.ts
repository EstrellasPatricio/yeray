import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { pingRoutes } from './controllers/ping.controller.js';
import { reputationRoutes } from './controllers/reputation.controller.js';
import { reportsRoutes, type ReportsRoutesOptions } from './controllers/reports.controller.js';

export type BuildAppOptions = {
    logger?: boolean | undefined;
    reports?: ReportsRoutesOptions | undefined;
};

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
    const fastify = Fastify({ logger: options.logger ?? true });

    const allowedOrigins = process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
        : ['http://localhost:5173'];
    const allowExtensions = process.env.CORS_ALLOW_EXTENSIONS !== 'false';

    await fastify.register(cors, {
        origin: (origin, callback) => {
            if (!origin) {
                callback(null, true);
                return;
            }
            if (
                allowedOrigins.includes(origin) ||
                (allowExtensions && (origin.startsWith('chrome-extension://') || origin.startsWith('moz-extension://')))
            ) {
                callback(null, true);
                return;
            }
            callback(null, false);
        },
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type'],
    });

    await fastify.register(pingRoutes);
    await fastify.register(reputationRoutes);
    await fastify.register(reportsRoutes, options.reports ?? {});

    return fastify;
}
