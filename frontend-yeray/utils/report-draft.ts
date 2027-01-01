import type { ReportEvidencePayload } from './api';

const PREFIX = 'yeray-report:';

export interface ReportDraft {
  ownerId: string | null;
  details: string;
  tags: string[];
  rating: number;
  selectedText: string;
  evidence: ReportEvidencePayload | null;
  resume: boolean;
  selectionId?: string;
}

// La URL completa distingue páginas, pero nunca se guarda como clave o valor.
// El borrador se conserva únicamente en el almacenamiento de sesión.
export async function reportDraftKey(tabId: number, rawUrl: string): Promise<string | null> {
  if (!Number.isInteger(tabId) || tabId < 0) return null;
  try {
    const url = new URL(rawUrl);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url.href));
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    return `${PREFIX}${tabId}:${hash}`;
  } catch {
    return null;
  }
}

export function reportDraftKeys(storage: Record<string, unknown>, tabId?: number): string[] {
  const prefix = tabId === undefined ? PREFIX : `${PREFIX}${tabId}:`;
  return Object.keys(storage).filter(key => key.startsWith(prefix));
}

export function completeDraftSelection(
  draft: ReportDraft | undefined,
  ownerId: string | null,
  selectionId: unknown,
  text: unknown,
): ReportDraft | null {
  if (!draft || draft.ownerId !== ownerId || typeof selectionId !== 'string' ||
      !selectionId || draft.selectionId !== selectionId || typeof text !== 'string') return null;
  const selectedText = text.trim().slice(0, 1000);
  if (!selectedText) return null;
  const { selectionId: _usedSelectionId, ...rest } = draft;
  return { ...rest, selectedText, resume: true };
}
