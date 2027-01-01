import type { PageReportPublicDto } from '../types/reports.js';

const CSV_FORMULA_PREFIX_REGEX = /^[\s\u0000]*[=+\-@\t\r]/;

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/\//g, '&#x2F;');
}

/**
 * Neutraliza inyección de fórmulas en CSV/Excel (DSM `Validacion`) anteponiendo `'`
 * cuando el campo comienza por `=`, `+`, `-`, `@`, `\t` o `\r` (incluso tras espacios).
 */
export function neutralizeCsvFormula(value: string): string {
    const clean = value.replace(/[\r\n]+/g, ' ');
    const safe = CSV_FORMULA_PREFIX_REGEX.test(clean) ? `'${clean}` : clean;
    return `"${safe.replace(/"/g, '""')}"`;
}

export function renderReportAsCsv(report: PageReportPublicDto): string {
    const headers = [
        'id',
        'domain',
        'normalized_url',
        'tags',
        'rating',
        'selected_text',
        'details',
        'evidence_name',
        'verdict_level',
        'effective_risk_score',
        'created_at',
    ];

    const row = [
        neutralizeCsvFormula(report.id),
        neutralizeCsvFormula(report.domain),
        neutralizeCsvFormula(report.normalizedUrl),
        neutralizeCsvFormula(report.tags.join(';')),
        neutralizeCsvFormula(String(report.rating)),
        neutralizeCsvFormula(report.selectedText),
        neutralizeCsvFormula(report.details),
        neutralizeCsvFormula(report.evidenceName ?? ''),
        neutralizeCsvFormula(report.verdictLevel),
        neutralizeCsvFormula(report.effectiveRiskScore === null ? '' : String(report.effectiveRiskScore)),
        neutralizeCsvFormula(report.createdAt),
    ];

    return `${headers.join(',')}\n${row.join(',')}\n`;
}

export function renderReportAsHtml(report: PageReportPublicDto): string {
    const safeTags = report.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('');
    const safeScore = report.effectiveRiskScore === null ? 'N/A' : `${escapeHtml(String(report.effectiveRiskScore))}/100`;

    return [
        '<!doctype html>',
        '<html lang="es">',
        '<head>',
        '<meta charset="utf-8">',
        `<title>Reporte Yeray - ${escapeHtml(report.domain)}</title>`,
        '<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem;color:#16343a}dl{display:grid;grid-template-columns:180px 1fr;gap:.5rem 1rem}dt{font-weight:700}dd{margin:0;overflow-wrap:anywhere}</style>',
        '</head>',
        '<body>',
        `<h1>Reporte de página: ${escapeHtml(report.domain)}</h1>`,
        '<dl>',
        `<dt>ID</dt><dd>${escapeHtml(report.id)}</dd>`,
        `<dt>URL normalizada</dt><dd>${escapeHtml(report.normalizedUrl)}</dd>`,
        `<dt>Puntuación de usuario</dt><dd>${escapeHtml(String(report.rating))}/100</dd>`,
        `<dt>Veredicto</dt><dd>${escapeHtml(report.verdictLevel)} (${safeScore})</dd>`,
        `<dt>Motivos</dt><dd><ul>${safeTags}</ul></dd>`,
        `<dt>Texto seleccionado</dt><dd>${escapeHtml(report.selectedText || '—')}</dd>`,
        `<dt>Detalles</dt><dd>${escapeHtml(report.details || '—')}</dd>`,
        `<dt>Evidencia</dt><dd>${escapeHtml(report.evidenceName ?? '—')}</dd>`,
        `<dt>Fecha</dt><dd>${escapeHtml(report.createdAt)}</dd>`,
        '</dl>',
        '</body>',
        '</html>',
    ].join('\n');
}
