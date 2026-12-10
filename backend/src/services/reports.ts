import { isIP } from 'node:net';

export const ALLOWED_REPORT_REASONS = [
    'phishing',
    'price',
    'privacy',
    'pressure',
    'payment',
    'fakeDomain',
    'download',
    'other',
] as const;

export type ReportReason = (typeof ALLOWED_REPORT_REASONS)[number];

export type PageReport = {
    id: string;
    url: string | null;
    domain: string;
    reasons: ReportReason[];
    rating: number;
    selectedText: string | null;
    details: string | null;
    evidenceRef: string | null;
    createdAt: string;
};

export type NewPageReport = Omit<PageReport, 'id' | 'createdAt'>;

export type CreateReportInput = {
    url?: string | undefined;
    domain?: string | undefined;
    reasons?: string[] | undefined;
    rating: number;
    selectedText?: string | undefined;
    details?: string | undefined;
    evidenceRef?: string | undefined;
};

export class ReportValidationError extends Error {
    readonly code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = 'ReportValidationError';
        this.code = code;
    }
}

const DOMAIN_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const ALLOWED_REASON_SET: ReadonlySet<string> = new Set(ALLOWED_REPORT_REASONS);
const MAX_URL_LENGTH = 2048;
const MAX_SELECTED_TEXT_LENGTH = 1000;
const MAX_DETAILS_LENGTH = 500;
const MAX_EVIDENCE_REF_LENGTH = 255;

export function isReportReason(value: string): value is ReportReason {
    return ALLOWED_REASON_SET.has(value);
}

export function normalizeDomain(raw: string): string | null {
    const cleaned = raw.trim().toLowerCase().replace(/\.+$/, '').replace(/^www\./, '');
    if (!cleaned || cleaned.length > 253 || isIP(cleaned) !== 0) {
        return null;
    }

    const labels = cleaned.split('.');
    if (labels.length < 2 || !labels.every((label) => DOMAIN_LABEL_REGEX.test(label))) {
        return null;
    }

    return cleaned;
}

export function normalizeReportUrl(raw: string): { url: string; domain: string } | null {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > MAX_URL_LENGTH || /[\u0000-\u001F\u007F]/.test(trimmed)) {
        return null;
    }

    const parsed = URL.parse(trimmed);
    if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
        return null;
    }

    parsed.username = '';
    parsed.password = '';

    const domain = normalizeDomain(parsed.hostname);
    if (!domain || parsed.href.length > MAX_URL_LENGTH) {
        return null;
    }

    return { url: parsed.href, domain };
}

function normalizeEvidenceRef(raw: string | undefined): string | null {
    if (raw === undefined) {
        return null;
    }

    const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!cleaned) {
        return null;
    }

    const segments = cleaned.split(/[\\/]+/).filter(Boolean);
    const basename = (segments[segments.length - 1] ?? '').trim();
    if (!basename) {
        return null;
    }

    if (basename.length > MAX_EVIDENCE_REF_LENGTH) {
        throw new ReportValidationError(
            'evidence_ref_too_long',
            'La referencia de evidencia supera el límite de 255 caracteres.',
        );
    }

    return basename;
}

export function validateCreateReportInput(input: CreateReportInput): NewPageReport {
    let normalizedUrl: { url: string; domain: string } | null = null;
    if (input.url !== undefined && input.url.trim() !== '') {
        normalizedUrl = normalizeReportUrl(input.url);
        if (!normalizedUrl) {
            throw new ReportValidationError(
                'invalid_url',
                'La URL indicada no es una dirección HTTP o HTTPS válida.',
            );
        }
    }

    let normalizedDomain: string | null = null;
    if (input.domain !== undefined && input.domain.trim() !== '') {
        normalizedDomain = normalizeDomain(input.domain);
        if (!normalizedDomain) {
            throw new ReportValidationError(
                'invalid_domain',
                'El dominio indicado no es válido.',
            );
        }
    }

    if (!normalizedUrl && !normalizedDomain) {
        throw new ReportValidationError(
            'missing_target',
            'Debes indicar una URL o un dominio válido para reportar.',
        );
    }

    if (normalizedUrl && normalizedDomain && normalizedUrl.domain !== normalizedDomain) {
        throw new ReportValidationError(
            'domain_url_mismatch',
            'El dominio indicado no coincide con la URL de la página.',
        );
    }

    if (
        typeof input.rating !== 'number' ||
        !Number.isInteger(input.rating) ||
        input.rating < 0 ||
        input.rating > 100
    ) {
        throw new ReportValidationError(
            'invalid_rating',
            'La puntuación debe ser un número entero entre 0 y 100.',
        );
    }

    const rawReasons = input.reasons ?? [];
    if (!Array.isArray(rawReasons)) {
        throw new ReportValidationError(
            'invalid_reasons',
            'Los motivos del reporte deben enviarse como una lista.',
        );
    }

    const uniqueReasons: ReportReason[] = [];
    const seenReasons = new Set<ReportReason>();
    for (const reason of rawReasons) {
        if (typeof reason !== 'string' || !isReportReason(reason)) {
            throw new ReportValidationError(
                'invalid_reasons',
                'Uno o más motivos del reporte no son válidos.',
            );
        }
        if (!seenReasons.has(reason)) {
            seenReasons.add(reason);
            uniqueReasons.push(reason);
        }
    }

    const trimmedSelectedText = input.selectedText?.trim() ?? '';
    if (trimmedSelectedText.length > MAX_SELECTED_TEXT_LENGTH) {
        throw new ReportValidationError(
            'selected_text_too_long',
            'El texto seleccionado supera el límite de 1000 caracteres.',
        );
    }

    const trimmedDetails = input.details?.trim() ?? '';
    if (trimmedDetails.length > MAX_DETAILS_LENGTH) {
        throw new ReportValidationError(
            'details_too_long',
            'Los detalles superan el límite de 500 caracteres.',
        );
    }

    return {
        url: normalizedUrl ? normalizedUrl.url : null,
        domain: normalizedDomain ?? normalizedUrl!.domain,
        reasons: uniqueReasons,
        rating: input.rating,
        selectedText: trimmedSelectedText || null,
        details: trimmedDetails || null,
        evidenceRef: normalizeEvidenceRef(input.evidenceRef),
    };
}
