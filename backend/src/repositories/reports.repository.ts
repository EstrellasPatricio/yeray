import { getSupabaseClient } from './supabase.js';
import {
    isReportReason,
    type NewPageReport,
    type PageReport,
    type ReportReason,
} from '../services/reports.js';

const REPORT_COLUMNS = 'id, url, domain, reasons, rating, selected_text, details, evidence_ref, created_at';

export type PageReportRow = {
    id: string;
    url: string | null;
    domain: string;
    reasons: string[] | null;
    rating: number;
    selected_text: string | null;
    details: string | null;
    evidence_ref: string | null;
    created_at: string;
};

export type SupabaseQueryResult<T> = {
    data: T | null;
    error: { message: string; code?: string | undefined } | null;
};

export interface SupabaseListQuery extends PromiseLike<SupabaseQueryResult<PageReportRow[]>> {
    eq(column: 'domain', value: string): SupabaseListQuery;
}

export interface SupabaseReportsTable {
    insert(values: Omit<PageReportRow, 'id' | 'created_at'>): {
        select(columns: string): {
            single(): PromiseLike<SupabaseQueryResult<PageReportRow>>;
        };
    };
    select(columns: string): {
        order(column: 'created_at', options: { ascending: boolean }): {
            limit(count: number): SupabaseListQuery;
        };
    };
}

export interface SupabaseReportsClient {
    from(table: 'page_reports'): SupabaseReportsTable;
}

export class ReportsRepositoryError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ReportsRepositoryError';
    }
}

export interface ReportsRepository {
    create(input: NewPageReport): Promise<PageReport>;
    list(options: { limit: number; domain?: string | undefined }): Promise<PageReport[]>;
}

function mapRowToReport(row: PageReportRow): PageReport {
    const reasons: ReportReason[] = Array.isArray(row.reasons)
        ? row.reasons.filter((reason): reason is ReportReason => typeof reason === 'string' && isReportReason(reason))
        : [];

    return {
        id: row.id,
        url: row.url,
        domain: row.domain,
        reasons,
        rating: row.rating,
        selectedText: row.selected_text,
        details: row.details,
        evidenceRef: row.evidence_ref,
        createdAt: row.created_at,
    };
}

export function createReportsRepository(
    getClient: () => SupabaseReportsClient = () => getSupabaseClient() as unknown as SupabaseReportsClient,
): ReportsRepository {
    return {
        async create(input: NewPageReport): Promise<PageReport> {
            const client = getClient();
            const { data, error } = await client
                .from('page_reports')
                .insert({
                    url: input.url,
                    domain: input.domain,
                    reasons: input.reasons,
                    rating: input.rating,
                    selected_text: input.selectedText,
                    details: input.details,
                    evidence_ref: input.evidenceRef,
                })
                .select(REPORT_COLUMNS)
                .single();

            if (error || !data) {
                throw new ReportsRepositoryError(
                    error?.message ?? 'Supabase no devolvió el reporte creado.',
                );
            }

            return mapRowToReport(data);
        },

        async list(options: { limit: number; domain?: string | undefined }): Promise<PageReport[]> {
            const client = getClient();
            let query = client
                .from('page_reports')
                .select(REPORT_COLUMNS)
                .order('created_at', { ascending: false })
                .limit(options.limit);

            if (options.domain) {
                query = query.eq('domain', options.domain);
            }

            const { data, error } = await query;
            if (error) {
                throw new ReportsRepositoryError(error.message);
            }

            return (data ?? []).map(mapRowToReport);
        },
    };
}
