export type ReportReason =
  | 'phishing'
  | 'price'
  | 'privacy'
  | 'pressure'
  | 'payment'
  | 'fakeDomain'
  | 'download'
  | 'other';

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

export type CreateReportPayload = {
  url?: string;
  domain?: string;
  reasons: ReportReason[];
  rating: number;
  selectedText?: string;
  details?: string;
  evidenceRef?: string;
};

export class ReportsApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfterSeconds?: number;

  constructor(status: number, code: string, message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'ReportsApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const rawApiUrl = (import.meta.env as Record<string, string | undefined> | undefined)?.VITE_API_URL;
export const API_BASE_URL = (rawApiUrl?.trim() || 'http://localhost:3000').replace(/\/+$/, '');

type ErrorPayload = {
  error?: string;
  message?: string;
  retryAfterSeconds?: number;
};

async function parseErrorResponse(response: Response): Promise<ReportsApiError> {
  const body = (await response.json().catch(() => null)) as ErrorPayload | null;
  const retryHeader = response.headers.get('Retry-After');
  const retryFromHeader = retryHeader ? Number(retryHeader) : undefined;
  const retryAfterSeconds =
    typeof body?.retryAfterSeconds === 'number'
      ? body.retryAfterSeconds
      : Number.isFinite(retryFromHeader)
        ? retryFromHeader
        : undefined;

  return new ReportsApiError(
    response.status,
    body?.error || `http_${response.status}`,
    body?.message || `Error HTTP ${response.status}`,
    retryAfterSeconds,
  );
}

export async function createPageReport(payload: CreateReportPayload): Promise<PageReport> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ReportsApiError(0, 'network_error', 'No se pudo conectar con el servidor de Yeray.');
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const data = (await response.json()) as { report: PageReport };
  return data.report;
}

export async function fetchPageReports(limit = 50): Promise<PageReport[]> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/reports?limit=${encodeURIComponent(String(limit))}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new ReportsApiError(0, 'network_error', 'No se pudo conectar con el servidor de Yeray.');
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const data = (await response.json()) as { reports: PageReport[] };
  return data.reports;
}
