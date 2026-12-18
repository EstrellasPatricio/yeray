const DEFAULT_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 500;

interface CacheEntry<T> {
    value: T;
    expiresAt: number;
}

export interface AnalysisCacheOptions {
    ttlMs?: number;
    maxEntries?: number;
    now?: () => number;
}

function parseCacheInt(raw: string | undefined, fallback: number): number {
    if (!raw) return fallback;
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return fallback;
    const value = Number(trimmed);
    return Number.isSafeInteger(value) && value >= 1 ? value : fallback;
}

export function loadAnalysisCacheOptionsFromEnv(env: NodeJS.ProcessEnv = process.env): {
    ttlMs: number;
    maxEntries: number;
} {
    return {
        ttlMs: parseCacheInt(env.ANALYSIS_CACHE_TTL_MS, DEFAULT_CACHE_TTL_MS),
        maxEntries: parseCacheInt(env.ANALYSIS_CACHE_MAX_ENTRIES, DEFAULT_MAX_ENTRIES),
    };
}

/**
 * Caché con TTL y deduplicación de peticiones en vuelo (single-flight) para
 * evitar agotar cuotas de VirusTotal o del servicio de IA (DSM `Cache`).
 */
export class AnalysisCache<T> {
    private readonly ttlMs: number;
    private readonly maxEntries: number;
    private readonly now: () => number;
    private readonly entries = new Map<string, CacheEntry<T>>();
    private readonly inflight = new Map<string, Promise<T>>();

    constructor(options: AnalysisCacheOptions = {}) {
        this.ttlMs = options.ttlMs ?? DEFAULT_CACHE_TTL_MS;
        this.maxEntries = options.maxEntries ?? DEFAULT_MAX_ENTRIES;
        this.now = options.now ?? (() => Date.now());
    }

    async getOrCompute(key: string, loader: () => Promise<T>): Promise<T> {
        const currentTime = this.now();
        const cached = this.entries.get(key);
        if (cached && cached.expiresAt > currentTime) {
            return cached.value;
        }
        if (cached) {
            this.entries.delete(key);
        }

        const existingPromise = this.inflight.get(key);
        if (existingPromise) {
            return existingPromise;
        }

        const task = (async () => {
            try {
                const value = await loader();
                if (this.entries.size >= this.maxEntries && !this.entries.has(key)) {
                    const oldestKey = this.entries.keys().next().value;
                    if (oldestKey !== undefined) {
                        this.entries.delete(oldestKey);
                    }
                }
                this.entries.set(key, {
                    value,
                    expiresAt: this.now() + this.ttlMs,
                });
                return value;
            } finally {
                this.inflight.delete(key);
            }
        })();

        this.inflight.set(key, task);
        return task;
    }

    size(): number {
        return this.entries.size;
    }
}
