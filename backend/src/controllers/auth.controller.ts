import type { FastifyInstance } from 'fastify';
import {
    extractBearerToken,
    type AuthService,
    type AuthVerifier,
} from '../services/auth.js';

export interface AuthControllerOptions {
    authService: AuthService;
    authVerifier: AuthVerifier;
}

type SignInBody = {
    email: string;
    password: string;
};

type SignUpBody = {
    email: string;
    password: string;
    firstName: string;
    surname: string;
};

export async function authRoutes(
    fastify: FastifyInstance,
    options: AuthControllerOptions,
) {
    const { authService, authVerifier } = options;

    fastify.post<{ Body: SignInBody }>('/auth/signin', {
        bodyLimit: 4 * 1024,
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
        schema: {
            body: {
                type: 'object',
                required: ['email', 'password'],
                additionalProperties: false,
                properties: {
                    email: { type: 'string', minLength: 3, maxLength: 254 },
                    password: { type: 'string', minLength: 1, maxLength: 256 },
                },
            },
        },
    }, async (request, reply) => {
        const result = await authService.signIn({
            email: request.body.email.trim(),
            password: request.body.password,
        });

        if (!result.ok) {
            return reply.code(result.status).send({ error: result.error });
        }

        return reply.code(200).send({
            session: result.session,
            confirmationRequired: result.confirmationRequired,
        });
    });

    fastify.post<{ Body: SignUpBody }>('/auth/signup', {
        bodyLimit: 4 * 1024,
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
        schema: {
            body: {
                type: 'object',
                required: ['email', 'password', 'firstName', 'surname'],
                additionalProperties: false,
                properties: {
                    email: { type: 'string', minLength: 3, maxLength: 254 },
                    password: { type: 'string', minLength: 8, maxLength: 256 },
                    firstName: { type: 'string', minLength: 1, maxLength: 80 },
                    surname: { type: 'string', minLength: 1, maxLength: 80 },
                },
            },
        },
    }, async (request, reply) => {
        const result = await authService.signUp({
            email: request.body.email.trim(),
            password: request.body.password,
            firstName: request.body.firstName.trim(),
            surname: request.body.surname.trim(),
        });

        if (!result.ok) {
            return reply.code(result.status).send({ error: result.error });
        }

        return reply.code(201).send({
            session: result.session,
            confirmationRequired: result.confirmationRequired,
        });
    });

    fastify.get('/auth/me', {
        onRequest: async (_request, reply) => {
            reply.header('Cache-Control', 'no-store');
        },
    }, async (request, reply) => {
        const token = extractBearerToken(request.headers.authorization);
        if (!token) {
            return reply.code(401).send({ error: 'sesion_requerida' });
        }

        const user = await authVerifier.verifyAccessToken(token);
        if (!user) {
            return reply.code(401).send({ error: 'sesion_invalida' });
        }

        return reply.code(200).send({
            user: {
                id: user.id,
                ...(user.email ? { email: user.email } : {}),
            },
        });
    });
}
