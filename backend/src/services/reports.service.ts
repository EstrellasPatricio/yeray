import { createHash, randomUUID } from 'node:crypto';
import type { ReportsRepository } from '../repositories/reports.repository.js';
import type {
    AuthenticatedUser,
    ExportFormat,
    PageReport,
    PageReportPublicDto,
    SourceRiskLevel,
} from '../types/reports.js';
import {
    buildIsolatedAiEvaluationInput,
    computeFinalVerdict,
    reputationToExternalRisk,
    type ExternalReputationPayload,
    type IsolatedAiEvaluationInput,
} from './ai-isolation.js';
import { AnalysisCache } from './analysis-cache.js';
import { ConcurrencyLimiter, MultiWindowRateLimiter } from './rate-limit.js';
import { renderReportAsCsv, renderReportAsHtml } from './report-export.js';
import {
    isUuidV4,
    validateCreateReportInput,
    validateReportFilters,
} from './report-security.js';
import { getVirusTotalReputation } from './virustotal.js';

export type ExternalEvaluator = (origin: string) => Promise<ExternalReputationPayload>;
export type AiEvaluator = (
    input: IsolatedAiEvaluationInput,
) => Promise<{ level: SourceRiskLevel; score: number | null }>;

export type CreateReportResult =
    | { ok: true; report: PageReportPublicDto }
    | { ok: false; status: number; error: string; retryAfterSeconds?: number };

export type ListReportsResult =
    | { ok: true; reports: PageReportPublicDto[] }
    | { ok: false; status: number; error: string };

export type GetReportResult =
    | { ok: true; report: PageReportPublicDto }
    | { ok: false; status: number; error: string };

export type ExportReportResult =
    | { ok: true; contentType: string; fileName: string; body: string; isHtml: boolean }
    | { ok: false; status: number; error: string; retryAfterSeconds?: number };

export interface ReportsServiceDeps {
    repository: ReportsRepository;
    submitRateLimiter: MultiWindowRateLimiter;
    exportRateLimiter: MultiWindowRateLimiter;
    concurrencyLimiter: ConcurrencyLimiter;
    reputationCache?: AnalysisCache<ExternalReputationPayload>;
    aiCache?: AnalysisCache<{ level: SourceRiskLevel; score: number | null }>;
    externalEvaluator?: ExternalEvaluator;
    aiEvaluator?: AiEvaluator;
    analysisTimeoutMs?: number;
}

const DEFAULT_ANALYSIS_TIMEOUT_MS = 5_000;

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    try {
        return await Promise.race([
            promise,
            new Promise<T>((resolve) => {
                timer = setTimeout(() => resolve(fallback), timeoutMs);
            }),
        ]);
    } catch {
        return fallback;
    } finally {
        if (timer !== undefined) {
            clearTimeout(timer);
        }
    }
}

export function toPublicDto(report: PageReport): PageReportPublicDto {
    return {
        id: report.id,
        domain: report.domain,
        normalizedUrl: report.normalizedUrl,
        tags: report.tags,
        rating: report.rating,
        selectedText: report.selectedText,
        details: report.details,
        evidenceName: report.evidenceName,
        evidenceMimeType: report.evidenceMimeType,
        evidenceSizeBytes: report.evidenceSizeBytes,
        verdictLevel: report.verdictLevel,
        externalRiskLevel: report.externalRiskLevel,
        aiRiskLevel: report.aiRiskLevel,
        effectiveRiskScore: report.effectiveRiskScore,
        promptInjectionSuspected: report.promptInjectionSuspected,
        createdAt: report.createdAt,
    };
}

export class ReportsService {
    private readonly repository: ReportsRepository;
    private readonly submitRateLimiter: MultiWindowRateLimiter;
    private readonly exportRateLimiter: MultiWindowRateLimiter;
    private readonly concurrencyLimiter: ConcurrencyLimiter;
    private readonly reputationCache: AnalysisCache<ExternalReputationPayload>;
    private readonly aiCache: AnalysisCache<{ level: SourceRiskLevel; score: number | null }>;
    private readonly externalEvaluator: ExternalEvaluator;
    private readonly aiEvaluator?: AiEvaluator;
    private readonly analysisTimeoutMs: number;

    constructor(deps: ReportsServiceDeps) {
        this.repository = deps.repository;
        this.submitRateLimiter = deps.submitRateLimiter;
        this.exportRateLimiter = deps.exportRateLimiter;
        this.concurrencyLimiter = deps.concurrencyLimiter;
        this.reputationCache = deps.reputationCache ?? new AnalysisCache<ExternalReputationPayload>();
        this.aiCache = deps.aiCache ?? new AnalysisCache<{ level: SourceRiskLevel; score: number | null }>();
        this.externalEvaluator = deps.externalEvaluator ?? (
            (origin) => getVirusTotalReputation(origin, process.env.VIRUSTOTAL_API_KEY)
        );
        if (deps.aiEvaluator) {
            this.aiEvaluator = deps.aiEvaluator;
        }
        this.analysisTimeoutMs = deps.analysisTimeoutMs ?? DEFAULT_ANALYSIS_TIMEOUT_MS;
    }

    async createReport(user: AuthenticatedUser, rawBody: unknown): Promise<CreateReportResult> {
        const validation = validateCreateReportInput(rawBody);
        if (!validation.ok) {
            return { ok: false, status: 400, error: validation.error };
        }

        const release = this.concurrencyLimiter.acquire(user.id);
        if (!release) {
            return {
                ok: false,
                status: 429,
                error: 'concurrencia_excedida',
                retryAfterSeconds: 2,
            };
        }

        try {
            const rateCheck = this.submitRateLimiter.consume(user.id);
            if (!rateCheck.allowed) {
                return {
                    ok: false,
                    status: 429,
                    error: 'rate_limit_exceeded',
                    retryAfterSeconds: rateCheck.retryAfterSeconds,
                };
            }

            const input = validation.value;
            const isolatedAiInput = buildIsolatedAiEvaluationInput({
                domain: input.domain,
                normalizedUrl: input.normalizedUrl,
                tags: input.tags,
                rating: input.rating,
                selectedText: input.selectedText,
                details: input.details,
            });

            const externalReputation = await this.reputationCache.getOrCompute(
                input.origin,
                () => withTimeout(
                    this.externalEvaluator(input.origin),
                    this.analysisTimeoutMs,
                    { status: 'unavailable', reason: 'timeout' },
                ),
            );
            const externalRisk = reputationToExternalRisk(externalReputation);

            let aiRisk: { level: SourceRiskLevel; score: number | null } = {
                level: 'unavailable',
                score: null,
            };
            if (this.aiEvaluator) {
                const evaluator = this.aiEvaluator;
                const contentDigest = createHash('sha256')
                    .update(`${input.normalizedUrl}\0${input.selectedText}\0${input.details}`)
                    .digest('hex');
                aiRisk = await this.aiCache.getOrCompute(
                    contentDigest,
                    () => withTimeout(
                        evaluator(isolatedAiInput),
                        this.analysisTimeoutMs,
                        { level: 'unavailable', score: null },
                    ),
                );
            }

            const verdict = computeFinalVerdict({
                externalRiskLevel: externalRisk.level,
                externalRiskScore: externalRisk.score,
                aiRiskLevel: aiRisk.level,
                aiRiskScore: aiRisk.score,
            });

            const newReport: PageReport = {
                id: randomUUID(),
                userId: user.id,
                domain: input.domain,
                normalizedUrl: input.normalizedUrl,
                tags: input.tags,
                rating: input.rating,
                selectedText: input.selectedText,
                details: input.details,
                evidenceName: input.evidence ? input.evidence.fileName : null,
                evidenceMimeType: input.evidence ? input.evidence.mimeType : null,
                evidenceSizeBytes: input.evidence ? input.evidence.sizeBytes : null,
                verdictLevel: verdict.verdictLevel,
                externalRiskLevel: verdict.externalRiskLevel,
                aiRiskLevel: verdict.aiRiskLevel,
                effectiveRiskScore: verdict.effectiveRiskScore,
                promptInjectionSuspected: isolatedAiInput.promptInjectionSuspected,
                createdAt: new Date().toISOString(),
            };

            const persisted = await this.repository.create(newReport, user.accessToken);
            return { ok: true, report: toPublicDto(persisted) };
        } finally {
            release();
        }
    }

    async listReports(user: AuthenticatedUser, rawQuery: unknown): Promise<ListReportsResult> {
        const filtersValidation = validateReportFilters(rawQuery);
        if (!filtersValidation.ok) {
            return { ok: false, status: 400, error: filtersValidation.error };
        }

        const reports = await this.repository.listByUser(
            user.id,
            filtersValidation.value,
            user.accessToken,
        );
        return {
            ok: true,
            reports: reports
                .filter((item) => item.userId !== null && item.userId === user.id)
                .map(toPublicDto),
        };
    }

    async getReportById(user: AuthenticatedUser, reportId: string): Promise<GetReportResult> {
        if (!isUuidV4(reportId)) {
            return { ok: false, status: 400, error: 'id_invalido' };
        }

        const report = await this.repository.findById(reportId, user.id, user.accessToken);
        if (!report || report.userId === null || report.userId !== user.id) {
            return { ok: false, status: 404, error: 'reporte_no_encontrado' };
        }

        return { ok: true, report: toPublicDto(report) };
    }

    async exportReportById(
        user: AuthenticatedUser,
        reportId: string,
        rawFormat: unknown,
    ): Promise<ExportReportResult> {
        if (!isUuidV4(reportId)) {
            return { ok: false, status: 400, error: 'id_invalido' };
        }

        if (rawFormat !== 'csv' && rawFormat !== 'html') {
            return { ok: false, status: 400, error: 'formato_invalido' };
        }
        const format: ExportFormat = rawFormat;

        const release = this.concurrencyLimiter.acquire(`export:${user.id}`);
        if (!release) {
            return {
                ok: false,
                status: 429,
                error: 'concurrencia_excedida',
                retryAfterSeconds: 2,
            };
        }

        try {
            const rateCheck = this.exportRateLimiter.consume(user.id);
            if (!rateCheck.allowed) {
                return {
                    ok: false,
                    status: 429,
                    error: 'rate_limit_exceeded',
                    retryAfterSeconds: rateCheck.retryAfterSeconds,
                };
            }

            const report = await this.repository.findById(reportId, user.id, user.accessToken);
            if (!report || report.userId === null || report.userId !== user.id) {
                return { ok: false, status: 404, error: 'reporte_no_encontrado' };
            }

            const dto = toPublicDto(report);
            if (format === 'csv') {
                return {
                    ok: true,
                    contentType: 'text/csv; charset=utf-8',
                    fileName: `reporte-${dto.id}.csv`,
                    body: renderReportAsCsv(dto),
                    isHtml: false,
                };
            }

            return {
                ok: true,
                contentType: 'text/html; charset=utf-8',
                fileName: `reporte-${dto.id}.html`,
                body: renderReportAsHtml(dto),
                isHtml: true,
            };
        } finally {
            release();
        }
    }
}
