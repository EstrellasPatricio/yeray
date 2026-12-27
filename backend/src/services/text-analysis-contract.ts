// Contrato interno provisional; independiente del proveedor de IA.
export type Section = { id: string; text: string };
export const categories = ['artificial_urgency', 'commercial_pressure', 'suspicious_data_request'] as const;
export type Finding = { category: typeof categories[number]; sectionId: string; quote: string; explanation: string };
export type Analysis = { status: 'completed' | 'insufficient_context'; summary: string; findings: Finding[] };

function object(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function bounded(value: unknown, maximum: number): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.length <= maximum;
}
export function validateSections(value: unknown): Section[] {
    if (!Array.isArray(value) || value.length < 1 || value.length > 20) throw new Error('entrada_invalida');
    const ids = new Set<string>();
    let total = 0;
    for (const section of value) {
        if (!object(section) || !bounded(section.id, 80) || !bounded(section.text, 12000) || ids.has(section.id)) {
            throw new Error('entrada_invalida');
        }
        ids.add(section.id);
        total += section.text.length;
    }
    if (total > 12000) throw new Error('entrada_demasiado_larga');
    return value.map(section => ({ id: section.id, text: section.text }));
}
export function validateAnalysis(value: unknown, sections: Section[]): Analysis {
    if (!object(value) || !['completed', 'insufficient_context'].includes(String(value.status)) ||
        !bounded(value.summary, 1200) || !Array.isArray(value.findings) || value.findings.length > 20) {
        throw new Error('respuesta_ia_invalida');
    }
    const findings: Finding[] = value.findings.map(finding => {
        if (!object(finding) || !categories.includes(finding.category as typeof categories[number]) ||
            !bounded(finding.sectionId, 80) || !bounded(finding.quote, 1000) || !bounded(finding.explanation, 1200)) {
            throw new Error('respuesta_ia_invalida');
        }
        const section = sections.find(section => section.id === finding.sectionId);
        if (!section || !section.text.includes(finding.quote)) throw new Error('evidencia_no_fundamentada');
        return { category: finding.category as Finding['category'], sectionId: finding.sectionId,
            quote: finding.quote, explanation: finding.explanation };
    });
    if (value.status === 'insufficient_context' && findings.length) throw new Error('respuesta_ia_incoherente');
    return { status: value.status as Analysis['status'], summary: value.summary, findings };
}
