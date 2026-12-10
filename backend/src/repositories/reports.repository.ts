import type { SupabaseClient } from '@supabase/supabase-js';
import { createScopedSupabaseClient } from './supabase.js';
import type {
    EvidenceMimeType,
    PageReport,
    ReportFilters,
    ReportTag,
    SourceRiskLevel,
    VerdictLevel,
} from '../types/reports.js';

export interface ReportsRepository {
    create(report: PageReport, accessToken?: string): Promise<PageReport>;
    listByUser(userId: string, filters: ReportFilters, accessToken?: string): Promise<PageReport[]>;
    findById(id: string, userId: string, accessToken?: string): Promise<PageReport | null>;
}

interface PageReportRow {
    id: string;
    user_id: string | null;
    domain: string;
    normalized_url: string;
    tags: ReportTag[];
    rating: number;
    selected_text: string;
    details: string;
    evidence_name: string | null;
    evidence_mime_type: EvidenceMimeType | null;
    evidence_size_bytes: number | null;
    verdict_level: VerdictLevel;
    external_risk_level: SourceRiskLevel;
    ai_risk_level: SourceRiskLevel;
    effective_risk_score: number | null;
    prompt_injection_suspected: boolean;
    created_at: string;
}

const SELECT_COLUMNS = [
    'id',
    'user_id',
    'domain',
    'normalized_url',
    'tags',
    'rating',
    'selected_text',
    'details',
    'evidence_name',
    'evidence_mime_type',
    'evidence_size_bytes',
    'verdict_level',
    'external_risk_level',
    'ai_risk_level',
    'effective_risk_score',
    'prompt_injection_suspected',
    'created_at',
].join(', ');

function mapRowToReport(row: PageReportRow): PageReport {
    return {
        id: row.id,
        userId: row.user_id,
        domain: row.domain,
        normalizedUrl: row.normalized_url,
        tags: row.tags,
        rating: row.rating,
        selectedText: row.selected_text,
        details: row.details,
        evidenceName: row.evidence_name,
        evidenceMimeType: row.evidence_mime_type,
        evidenceSizeBytes: row.evidence_size_bytes,
        verdictLevel: row.verdict_level,
        externalRiskLevel: row.external_risk_level,
        aiRiskLevel: row.ai_risk_level,
        effectiveRiskScore: row.effective_risk_score,
        promptInjectionSuspected: row.prompt_injection_suspected,
        createdAt: row.created_at,
    };
}

function mapReportToInsertRow(report: PageReport): PageReportRow {
    return {
        id: report.id,
        user_id: report.userId,
        domain: report.domain,
        normalized_url: report.normalizedUrl,
        tags: report.tags,
        rating: report.rating,
        selected_text: report.selectedText,
        details: report.details,
        evidence_name: report.evidenceName,
        evidence_mime_type: report.evidenceMimeType,
        evidence_size_bytes: report.evidenceSizeBytes,
        verdict_level: report.verdictLevel,
        external_risk_level: report.externalRiskLevel,
        ai_risk_level: report.aiRiskLevel,
        effective_risk_score: report.effectiveRiskScore,
        prompt_injection_suspected: report.promptInjectionSuspected,
        created_at: report.createdAt,
    };
}

export class SupabaseReportsRepository implements ReportsRepository {
    private readonly clientFactory: (accessToken?: string) => SupabaseClient;

    constructor(clientFactory: (accessToken?: string) => SupabaseClient = createScopedSupabaseClient) {
        this.clientFactory = clientFactory;
    }

    async create(report: PageReport, accessToken?: string): Promise<PageReport> {
        const client = this.clientFactory(accessToken);
        const { data, error } = await client
            .from('page_reports')
            .insert(mapReportToInsertRow(report))
            .select(SELECT_COLUMNS)
            .single();

        if (error || !data) {
            throw new Error(`Error al guardar el reporte en Supabase: ${error?.message ?? 'sin respuesta'}`);
        }

        return mapRowToReport(data as unknown as PageReportRow);
    }

    async listByUser(userId: string, filters: ReportFilters, accessToken?: string): Promise<PageReport[]> {
        const client = this.clientFactory(accessToken);
        let query = client
            .from('page_reports')
            .select(SELECT_COLUMNS)
            .eq('user_id', userId);

        if (filters.domain) {
            query = query.ilike('domain', `%${filters.domain}%`);
        }

        if (filters.tag) {
            query = query.contains('tags', [filters.tag]);
        }

        const from = filters.offset;
        const to = filters.offset + filters.limit - 1;

        const { data, error } = await query
            .order('created_at', { ascending: false })
            .range(from, to);

        if (error) {
            throw new Error(`Error al consultar reportes en Supabase: ${error.message}`);
        }

        const rows = (data ?? []) as unknown as PageReportRow[];
        return rows.map(mapRowToReport);
    }

    async findById(id: string, userId: string, accessToken?: string): Promise<PageReport | null> {
        const client = this.clientFactory(accessToken);
        const { data, error } = await client
            .from('page_reports')
            .select(SELECT_COLUMNS)
            .eq('id', id)
            .eq('user_id', userId)
            .maybeSingle();

        if (error) {
            throw new Error(`Error al obtener el reporte en Supabase: ${error.message}`);
        }

        if (!data) return null;
        return mapRowToReport(data as unknown as PageReportRow);
    }
}
