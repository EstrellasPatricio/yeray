import { isIP } from 'node:net';
import {
    ALLOWED_EVIDENCE_MIME_TYPES,
    MAX_DETAILS_LENGTH,
    MAX_EVIDENCE_NAME_LENGTH,
    MAX_EVIDENCE_SIZE_BYTES,
    MAX_SELECTED_TEXT_LENGTH,
    MAX_URL_INPUT_LENGTH,
    REPORT_TAGS,
    type EvidenceMimeType,
    type ReportFilters,
    type ReportTag,
    type ValidatedEvidence,
    type ValidatedReportInput,
} from '../types/reports.js';

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DOMAIN_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const RESERVED_SUFFIX_REGEX = /\.(?:localhost|local|internal|lan|home|corp|intranet|test|invalid|onion|arpa)$/;
const SAFE_FILTER_DOMAIN_REGEX = /^[a-z0-9.-]{1,253}$/;
const SAFE_EVIDENCE_FILENAME_REGEX = /^[a-zA-Z0-9._ -]+$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const BIDI_INVISIBLE_REGEX = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

const ALLOWED_CREATE_KEYS = new Set([
    'url',
    'tags',
    'rating',
    'selectedText',
    'details',
    'evidence',
]);

const ALLOWED_EVIDENCE_KEYS = new Set([
    'fileName',
    'mimeType',
    'sizeBytes',
    'headerBase64',
]);

const MIME_EXTENSIONS: Record<EvidenceMimeType, readonly string[]> = {
    'image/png': ['.png'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/webp': ['.webp'],
};

const REPORT_TAG_SET = new Set<string>(REPORT_TAGS);
const EVIDENCE_MIME_SET = new Set<string>(ALLOWED_EVIDENCE_MIME_TYPES);

export type ValidationResult<T> =
    | { ok: true; value: T }
    | { ok: false; error: string };

export function isUuidV4(value: string): boolean {
    return UUID_V4_REGEX.test(value);
}

/**
 * Valida y minimiza la URL reportada (patrón DSM `Minimizacion` + mitigación SSRF/internos):
 * acepta únicamente HTTP/HTTPS públicos y descarta query string y fragmento antes de persistir.
 */
export function sanitizeAndMinimizeUrl(
    rawUrl: string,
): { domain: string; normalizedUrl: string; origin: string } | null {
    if (typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed.length > MAX_URL_INPUT_LENGTH || /[\t\r\n\0\s]/.test(trimmed)) {
        return null;
    }

    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        return null;
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return null;
    }
    if (parsed.username !== '' || parsed.password !== '') {
        return null;
    }

    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname || hostname.length > 253 || hostname === 'localhost') {
        return null;
    }
    if (isIP(hostname.replace(/^\[|\]$/g, '')) !== 0) {
        return null;
    }

    const labels = hostname.split('.');
    if (
        labels.length < 2 ||
        !labels.every((label) => DOMAIN_LABEL_REGEX.test(label)) ||
        RESERVED_SUFFIX_REGEX.test(hostname)
    ) {
        return null;
    }

    const cleanPath = (parsed.pathname || '/').replace(/\/{2,}/g, '/').slice(0, 512);
    const origin = `${parsed.protocol}//${hostname}/`;
    const normalizedUrl = `${parsed.protocol}//${hostname}${cleanPath}`;
    if (normalizedUrl.length > 1024) {
        return null;
    }

    const domain = hostname.replace(/^www\./, '');
    return { domain, normalizedUrl, origin };
}

/**
 * Elimina caracteres de control, nulos e invisibles/bidi y recorta al límite máximo.
 */
export function sanitizeText(value: string, maxLength: number): string {
    return value
        .replace(CONTROL_CHARS_REGEX, '')
        .replace(BIDI_INVISIBLE_REGEX, '')
        .trim()
        .slice(0, maxLength);
}

function matchesMagicBytes(mimeType: EvidenceMimeType, bytes: Buffer): boolean {
    if (mimeType === 'image/png') {
        return (
            bytes.length >= 8 &&
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47 &&
            bytes[4] === 0x0d &&
            bytes[5] === 0x0a &&
            bytes[6] === 0x1a &&
            bytes[7] === 0x0a
        );
    }
    if (mimeType === 'image/jpeg') {
        return (
            bytes.length >= 3 &&
            bytes[0] === 0xff &&
            bytes[1] === 0xd8 &&
            bytes[2] === 0xff
        );
    }
    if (mimeType === 'image/webp') {
        return (
            bytes.length >= 12 &&
            bytes[0] === 0x52 &&
            bytes[1] === 0x49 &&
            bytes[2] === 0x46 &&
            bytes[3] === 0x46 &&
            bytes[8] === 0x57 &&
            bytes[9] === 0x45 &&
            bytes[10] === 0x42 &&
            bytes[11] === 0x50
        );
    }
    return false;
}

export function validateEvidence(raw: unknown): ValidationResult<ValidatedEvidence | null> {
    if (raw === null || raw === undefined) {
        return { ok: true, value: null };
    }
    if (typeof raw !== 'object' || Array.isArray(raw)) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    const record = raw as Record<string, unknown>;
    for (const key of Object.keys(record)) {
        if (!ALLOWED_EVIDENCE_KEYS.has(key)) {
            return { ok: false, error: 'evidencia_invalida' };
        }
    }

    const { fileName, mimeType, sizeBytes, headerBase64 } = record;
    if (
        typeof fileName !== 'string' ||
        typeof mimeType !== 'string' ||
        typeof sizeBytes !== 'number' ||
        typeof headerBase64 !== 'string'
    ) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    if (!EVIDENCE_MIME_SET.has(mimeType)) {
        return { ok: false, error: 'evidencia_invalida' };
    }
    const validMime = mimeType as EvidenceMimeType;

    const cleanName = sanitizeText(fileName, MAX_EVIDENCE_NAME_LENGTH);
    if (
        !cleanName ||
        cleanName.includes('/') ||
        cleanName.includes('\\') ||
        cleanName.includes('..') ||
        !SAFE_EVIDENCE_FILENAME_REGEX.test(cleanName)
    ) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    const lowerName = cleanName.toLowerCase();
    const expectedExtensions = MIME_EXTENSIONS[validMime];
    if (!expectedExtensions.some((ext) => lowerName.endsWith(ext))) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    if (!Number.isSafeInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_EVIDENCE_SIZE_BYTES) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    const cleanBase64 = headerBase64.trim();
    if (!cleanBase64 || cleanBase64.length > 256 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    const headerBytes = Buffer.from(cleanBase64, 'base64');
    if (!matchesMagicBytes(validMime, headerBytes)) {
        return { ok: false, error: 'evidencia_invalida' };
    }

    return {
        ok: true,
        value: {
            fileName: cleanName,
            mimeType: validMime,
            sizeBytes,
        },
    };
}

export function validateCreateReportInput(body: unknown): ValidationResult<ValidatedReportInput> {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return { ok: false, error: 'cuerpo_invalido' };
    }

    const record = body as Record<string, unknown>;
    for (const key of Object.keys(record)) {
        if (!ALLOWED_CREATE_KEYS.has(key)) {
            return { ok: false, error: 'campos_no_permitidos' };
        }
    }

    if (typeof record.url !== 'string') {
        return { ok: false, error: 'url_invalida' };
    }
    const sanitizedUrl = sanitizeAndMinimizeUrl(record.url);
    if (!sanitizedUrl) {
        return { ok: false, error: 'url_invalida' };
    }

    if (!Array.isArray(record.tags) || record.tags.length < 1 || record.tags.length > REPORT_TAGS.length) {
        return { ok: false, error: 'motivos_invalidos' };
    }
    const uniqueTags: ReportTag[] = [];
    const seenTags = new Set<string>();
    for (const item of record.tags) {
        if (typeof item !== 'string' || !REPORT_TAG_SET.has(item) || seenTags.has(item)) {
            return { ok: false, error: 'motivos_invalidos' };
        }
        seenTags.add(item);
        uniqueTags.push(item as ReportTag);
    }

    if (
        typeof record.rating !== 'number' ||
        !Number.isSafeInteger(record.rating) ||
        record.rating < 0 ||
        record.rating > 100
    ) {
        return { ok: false, error: 'puntuacion_invalida' };
    }

    let selectedText = '';
    if (record.selectedText !== undefined) {
        if (typeof record.selectedText !== 'string') {
            return { ok: false, error: 'texto_invalido' };
        }
        selectedText = sanitizeText(record.selectedText, MAX_SELECTED_TEXT_LENGTH);
    }

    let details = '';
    if (record.details !== undefined) {
        if (typeof record.details !== 'string') {
            return { ok: false, error: 'detalles_invalidos' };
        }
        details = sanitizeText(record.details, MAX_DETAILS_LENGTH);
    }

    const evidenceCheck = validateEvidence(record.evidence);
    if (!evidenceCheck.ok) {
        return evidenceCheck;
    }

    return {
        ok: true,
        value: {
            domain: sanitizedUrl.domain,
            normalizedUrl: sanitizedUrl.normalizedUrl,
            origin: sanitizedUrl.origin,
            tags: uniqueTags,
            rating: record.rating,
            selectedText,
            details,
            evidence: evidenceCheck.value,
        },
    };
}

export function validateReportFilters(query: unknown): ValidationResult<ReportFilters> {
    if (query === undefined || query === null) {
        return { ok: true, value: { limit: 20, offset: 0 } };
    }
    if (typeof query !== 'object' || Array.isArray(query)) {
        return { ok: false, error: 'filtro_invalido' };
    }

    const record = query as Record<string, unknown>;
    const allowedKeys = new Set(['limit', 'offset', 'domain', 'tag']);
    for (const key of Object.keys(record)) {
        if (!allowedKeys.has(key)) {
            return { ok: false, error: 'filtro_invalido' };
        }
    }

    let limit = 20;
    if (record.limit !== undefined && record.limit !== '') {
        const parsedLimit = typeof record.limit === 'number'
            ? record.limit
            : typeof record.limit === 'string' && /^\d+$/.test(record.limit)
                ? Number(record.limit)
                : NaN;
        if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
            return { ok: false, error: 'filtro_invalido' };
        }
        limit = parsedLimit;
    }

    let offset = 0;
    if (record.offset !== undefined && record.offset !== '') {
        const parsedOffset = typeof record.offset === 'number'
            ? record.offset
            : typeof record.offset === 'string' && /^\d+$/.test(record.offset)
                ? Number(record.offset)
                : NaN;
        if (!Number.isSafeInteger(parsedOffset) || parsedOffset < 0 || parsedOffset > 1000) {
            return { ok: false, error: 'filtro_invalido' };
        }
        offset = parsedOffset;
    }

    const filters: ReportFilters = { limit, offset };

    if (record.domain !== undefined && record.domain !== '') {
        if (typeof record.domain !== 'string') {
            return { ok: false, error: 'filtro_invalido' };
        }
        const normalizedDomain = record.domain.trim().toLowerCase().replace(/^www\./, '');
        if (!SAFE_FILTER_DOMAIN_REGEX.test(normalizedDomain) || normalizedDomain.includes('..')) {
            return { ok: false, error: 'filtro_invalido' };
        }
        filters.domain = normalizedDomain;
    }

    if (record.tag !== undefined && record.tag !== '') {
        if (typeof record.tag !== 'string' || !REPORT_TAG_SET.has(record.tag)) {
            return { ok: false, error: 'filtro_invalido' };
        }
        filters.tag = record.tag as ReportTag;
    }

    return { ok: true, value: filters };
}
