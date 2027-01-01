import { createScopedSupabaseClient, getSupabaseClient, isSupabaseConfigured } from '../repositories/supabase.js';
import type { AuthenticatedUser } from '../types/reports.js';

export interface AuthVerifier {
    verifyAccessToken(token: string): Promise<AuthenticatedUser | null>;
}

export interface AuthSignInInput {
    email: string;
    password: string;
}

export interface AuthSignUpInput {
    email: string;
    password: string;
    firstName: string;
    surname: string;
}

export interface AuthSessionResponse {
    accessToken: string;
    expiresIn: number | null;
    user: {
        id: string;
        email?: string;
    };
}

export type AuthOperationResult =
    | { ok: true; session: AuthSessionResponse | null; confirmationRequired: boolean }
    | { ok: false; status: number; error: string };

export interface AuthService {
    signIn(input: AuthSignInInput): Promise<AuthOperationResult>;
    signUp(input: AuthSignUpInput): Promise<AuthOperationResult>;
}

export function extractBearerToken(authorizationHeader: string | undefined): string | null {
    if (typeof authorizationHeader !== 'string') return null;
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorizationHeader.trim());
    if (!match?.[1]) return null;
    const token = match[1].trim();
    return token.length > 0 && token.length <= 4096 ? token : null;
}

export class SupabaseAuthVerifier implements AuthVerifier {
    async verifyAccessToken(token: string): Promise<AuthenticatedUser | null> {
        if (!isSupabaseConfigured()) {
            return null;
        }
        const supabase = getSupabaseClient();
        const { data, error } = await supabase.auth.getUser(token);
        if (error || !data.user) {
            return null;
        }

        const user: AuthenticatedUser = {
            id: data.user.id,
            accessToken: token,
        };
        if (data.user.email) {
            user.email = data.user.email;
        }
        return user;
    }
}

export class SupabaseAuthService implements AuthService {
    async signIn(input: AuthSignInInput): Promise<AuthOperationResult> {
        if (!isSupabaseConfigured()) {
            return { ok: false, status: 503, error: 'auth_no_configurada' };
        }

        const supabase = createScopedSupabaseClient();
        const { data, error } = await supabase.auth.signInWithPassword({
            email: input.email,
            password: input.password,
        });

        if (error || !data.session || !data.user) {
            return { ok: false, status: 401, error: 'credenciales_invalidas' };
        }

        const sessionUser: { id: string; email?: string } = { id: data.user.id };
        if (data.user.email) {
            sessionUser.email = data.user.email;
        }

        return {
            ok: true,
            confirmationRequired: false,
            session: {
                accessToken: data.session.access_token,
                expiresIn: data.session.expires_in ?? null,
                user: sessionUser,
            },
        };
    }

    async signUp(input: AuthSignUpInput): Promise<AuthOperationResult> {
        if (!isSupabaseConfigured()) {
            return { ok: false, status: 503, error: 'auth_no_configurada' };
        }

        const supabase = createScopedSupabaseClient();
        const { data, error } = await supabase.auth.signUp({
            email: input.email,
            password: input.password,
            options: {
                data: {
                    first_name: input.firstName,
                    surname: input.surname,
                },
            },
        });

        if (error) {
            const status = error.status && error.status >= 400 && error.status < 500 ? 400 : 502;
            return { ok: false, status, error: 'registro_rechazado' };
        }

        if (!data.session || !data.user) {
            return {
                ok: true,
                confirmationRequired: true,
                session: null,
            };
        }

        const sessionUser: { id: string; email?: string } = { id: data.user.id };
        if (data.user.email) {
            sessionUser.email = data.user.email;
        }

        return {
            ok: true,
            confirmationRequired: false,
            session: {
                accessToken: data.session.access_token,
                expiresIn: data.session.expires_in ?? null,
                user: sessionUser,
            },
        };
    }
}
