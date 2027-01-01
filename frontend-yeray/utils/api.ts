import { browser } from 'wxt/browser';

export type VerdictLevel = 'pending' | 'safe' | 'suspicious' | 'risk';
export type SourceRiskLevel = 'unavailable' | 'safe' | 'suspicious' | 'risk';
export type EvidenceMimeType = 'image/png' | 'image/jpeg' | 'image/webp';

export interface AuthSession {
    accessToken: string;
    expiresIn: number | null;
    user: {
        id: string;
        email?: string;
    };
}

export interface ReportEvidencePayload {
    fileName: string;
    mimeType: EvidenceMimeType;
    sizeBytes: number;
    headerBase64: string;
}

export interface CreateReportPayload {
    url: string;
    tags: string[];
    rating: number;
    selectedText: string;
    details: string;
    evidence: ReportEvidencePayload | null;
}

export interface SavedReportDto {
    id: string;
    domain: string;
    normalizedUrl: string;
    tags: string[];
    rating: number;
    selectedText: string;
    details: string;
    evidenceName: string | null;
    evidenceMimeType: EvidenceMimeType | null;
    evidenceSizeBytes: number | null;
    verdictLevel: VerdictLevel;
    externalRiskLevel: SourceRiskLevel;
    aiRiskLevel: SourceRiskLevel;
    effectiveRiskScore: number | null;
    promptInjectionSuspected: boolean;
    createdAt: string;
}

export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly retryAfterSeconds?: number;

    constructor(status: number, code: string, retryAfterSeconds?: number) {
        super(code);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        if (retryAfterSeconds !== undefined) {
            this.retryAfterSeconds = retryAfterSeconds;
        }
    }
}

const SESSION_STORAGE_KEY = 'yeray-auth-session';
const ALLOWED_IMAGE_MIME_TYPES = new Set<string>(['image/png', 'image/jpeg', 'image/webp']);
const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024;

export function getApiBaseUrl(): string {
    const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    const configured = env?.VITE_API_BASE_URL?.trim() || env?.WXT_API_BASE_URL?.trim();
    return configured && configured.length > 0 ? configured.replace(/\/+$/, '') : 'http://localhost:3000';
}

/**
 * Minimiza la URL en cliente eliminando query string y fragmento (DSM `Minimizacion`).
 */
export function minimizeBrowserUrl(rawUrl: string): { url: string; domain: string } | null {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return null;
        }
        const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
        if (!hostname) return null;
        const cleanPath = parsed.pathname || '/';
        return {
            url: `${parsed.protocol}//${hostname}${cleanPath}`,
            domain: hostname.replace(/^www\./, ''),
        };
    } catch {
        return null;
    }
}

export async function readImageEvidence(file: File): Promise<ReportEvidencePayload> {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
        throw new Error('invalid_image_type');
    }
    if (file.size <= 0 || file.size > MAX_EVIDENCE_BYTES) {
        throw new Error('invalid_image_size');
    }

    const buffer = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }

    return {
        fileName: file.name,
        mimeType: file.type as EvidenceMimeType,
        sizeBytes: file.size,
        headerBase64: btoa(binary),
    };
}

function getSessionStorageArea() {
    return browser.storage.session;
}

export async function getStoredSession(): Promise<AuthSession | null> {
    try {
        const area = getSessionStorageArea();
        const stored = await area.get(SESSION_STORAGE_KEY);
        const session = stored[SESSION_STORAGE_KEY] as AuthSession | undefined;
        if (!session || typeof session.accessToken !== 'string' || !session.user?.id) {
            return null;
        }
        return session;
    } catch {
        return null;
    }
}

export async function saveStoredSession(session: AuthSession): Promise<void> {
    const area = getSessionStorageArea();
    await area.set({ [SESSION_STORAGE_KEY]: session });
}

export async function clearStoredSession(): Promise<void> {
    const area = getSessionStorageArea();
    await area.remove(SESSION_STORAGE_KEY);
}

async function parseErrorResponse(response: Response): Promise<never> {
    let code = 'request_failed';
    let retryAfterSeconds: number | undefined;

    const headerRetry = response.headers.get('retry-after');
    if (headerRetry && /^\d+$/.test(headerRetry)) {
        retryAfterSeconds = Number(headerRetry);
    }

    try {
        const data = (await response.json()) as { error?: unknown; retryAfterSeconds?: unknown };
        if (typeof data.error === 'string' && data.error) {
            code = data.error;
        }
        if (typeof data.retryAfterSeconds === 'number') {
            retryAfterSeconds = data.retryAfterSeconds;
        }
    } catch {
        // Sin cuerpo JSON válido
    }

    throw new ApiError(response.status, code, retryAfterSeconds);
}

export async function signIn(email: string, password: string): Promise<AuthSession> {
    const response = await fetch(`${getApiBaseUrl()}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        return parseErrorResponse(response);
    }

    const payload = (await response.json()) as { session?: AuthSession | null };
    if (!payload.session) {
        throw new ApiError(500, 'invalid_session_response');
    }
    return payload.session;
}

export async function signUp(input: {
    firstName: string;
    surname: string;
    email: string;
    password: string;
}): Promise<{ session: AuthSession | null; confirmationRequired: boolean }> {
    const response = await fetch(`${getApiBaseUrl()}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
    });

    if (!response.ok) {
        return parseErrorResponse(response);
    }

    const payload = (await response.json()) as {
        session?: AuthSession | null;
        confirmationRequired?: boolean;
    };
    return {
        session: payload.session ?? null,
        confirmationRequired: Boolean(payload.confirmationRequired),
    };
}

export async function createReport(
    accessToken: string,
    payload: CreateReportPayload,
): Promise<SavedReportDto> {
    const response = await fetch(`${getApiBaseUrl()}/reports`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        return parseErrorResponse(response);
    }

    const data = (await response.json()) as { report: SavedReportDto };
    return data.report;
}

export async function fetchMyReports(accessToken: string): Promise<SavedReportDto[]> {
    const response = await fetch(`${getApiBaseUrl()}/reports`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) {
        return parseErrorResponse(response);
    }

    const data = (await response.json()) as { reports: SavedReportDto[] };
    return data.reports;
}

export async function exportReport(
    accessToken: string,
    reportId: string,
    format: 'csv' | 'html',
): Promise<{ blob: Blob; fileName: string }> {
    const response = await fetch(
        `${getApiBaseUrl()}/reports/${encodeURIComponent(reportId)}/export?format=${format}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        },
    );

    if (!response.ok) {
        return parseErrorResponse(response);
    }

    const blob = await response.blob();
    return {
        blob,
        fileName: `reporte-${reportId}.${format}`,
    };
}
