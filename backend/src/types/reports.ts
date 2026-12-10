export const REPORT_TAGS = [
    'phishing',
    'price',
    'privacy',
    'pressure',
    'payment',
    'fakeDomain',
    'download',
    'other',
] as const;

export type ReportTag = (typeof REPORT_TAGS)[number];

export const ALLOWED_EVIDENCE_MIME_TYPES = [
    'image/png',
    'image/jpeg',
    'image/webp',
] as const;

export type EvidenceMimeType = (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number];

export const MAX_EVIDENCE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_DETAILS_LENGTH = 240;
export const MAX_SELECTED_TEXT_LENGTH = 1000;
export const MAX_URL_INPUT_LENGTH = 2048;
export const MAX_EVIDENCE_NAME_LENGTH = 120;

export type RiskLevel = 'safe' | 'suspicious' | 'risk';
export type SourceRiskLevel = 'unavailable' | RiskLevel;
export type VerdictLevel = 'pending' | RiskLevel;
export type ExportFormat = 'csv' | 'html';

export interface ReportEvidenceInput {
    fileName: string;
    mimeType: EvidenceMimeType;
    sizeBytes: number;
    headerBase64: string;
}

export interface ValidatedEvidence {
    fileName: string;
    mimeType: EvidenceMimeType;
    sizeBytes: number;
}

export interface ValidatedReportInput {
    domain: string;
    normalizedUrl: string;
    origin: string;
    tags: ReportTag[];
    rating: number;
    selectedText: string;
    details: string;
    evidence: ValidatedEvidence | null;
}

export interface ReportFilters {
    limit: number;
    offset: number;
    domain?: string;
    tag?: ReportTag;
}

export interface AuthenticatedUser {
    id: string;
    email?: string;
    accessToken?: string;
}

export interface VerdictResult {
    verdictLevel: VerdictLevel;
    externalRiskLevel: SourceRiskLevel;
    aiRiskLevel: SourceRiskLevel;
    effectiveRiskScore: number | null;
}

export interface PageReport {
    id: string;
    userId: string | null;
    domain: string;
    normalizedUrl: string;
    tags: ReportTag[];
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

export interface PageReportPublicDto {
    id: string;
    domain: string;
    normalizedUrl: string;
    tags: ReportTag[];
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
