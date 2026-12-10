export type RateLimitOptions = {
    maxRequests: number;
    windowMs: number;
    maxKeys?: number | undefined;
    now?: (() => number) | undefined;
};

export type RateLimitResult = {
    allowed: boolean;
    limit: number;
    remaining: number;
    resetAtMs: number;
    retryAfterSeconds: number;
};

/**
 * Limitador de envíos en memoria mediante ventana deslizante por clave.
 * Evita timers globales para mantener un ciclo de vida limpio en ejecución y pruebas.
 */
export class InMemoryRateLimiter {
    private readonly maxRequests: number;
    private readonly windowMs: number;
    private readonly maxKeys: number;
    private readonly now: () => number;
    private readonly store = new Map<string, number[]>();

    constructor(options: RateLimitOptions) {
        if (!Number.isInteger(options.maxRequests) || options.maxRequests <= 0) {
            throw new RangeError('maxRequests debe ser un entero positivo.');
        }
        if (!Number.isFinite(options.windowMs) || options.windowMs <= 0) {
            throw new RangeError('windowMs debe ser un número positivo.');
        }
        const maxKeys = options.maxKeys ?? 10_000;
        if (!Number.isInteger(maxKeys) || maxKeys <= 0) {
            throw new RangeError('maxKeys debe ser un entero positivo.');
        }

        this.maxRequests = options.maxRequests;
        this.windowMs = options.windowMs;
        this.maxKeys = maxKeys;
        this.now = options.now ?? (() => Date.now());
    }

    consume(key: string): RateLimitResult {
        const normalizedKey = key.trim() || 'unknown';
        const currentTime = this.now();
        const cutoff = currentTime - this.windowMs;

        const existing = this.store.get(normalizedKey);
        const activeTimestamps = existing ? existing.filter((timestamp) => timestamp > cutoff) : [];

        if (activeTimestamps.length >= this.maxRequests) {
            this.store.delete(normalizedKey);
            this.store.set(normalizedKey, activeTimestamps);
            const oldest = activeTimestamps[0] ?? currentTime;
            const resetAtMs = oldest + this.windowMs;
            const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - currentTime) / 1000));

            return {
                allowed: false,
                limit: this.maxRequests,
                remaining: 0,
                resetAtMs,
                retryAfterSeconds,
            };
        }

        if (!this.store.has(normalizedKey) && this.store.size >= this.maxKeys) {
            this.pruneExpired(cutoff);
            if (this.store.size >= this.maxKeys) {
                const oldestKey = this.store.keys().next().value;
                if (oldestKey !== undefined) {
                    this.store.delete(oldestKey);
                }
            }
        }

        activeTimestamps.push(currentTime);
        this.store.delete(normalizedKey);
        this.store.set(normalizedKey, activeTimestamps);

        const oldest = activeTimestamps[0] ?? currentTime;
        const resetAtMs = oldest + this.windowMs;

        return {
            allowed: true,
            limit: this.maxRequests,
            remaining: this.maxRequests - activeTimestamps.length,
            resetAtMs,
            retryAfterSeconds: 0,
        };
    }

    private pruneExpired(cutoff: number): void {
        for (const [entryKey, timestamps] of this.store.entries()) {
            const active = timestamps.filter((timestamp) => timestamp > cutoff);
            if (active.length === 0) {
                this.store.delete(entryKey);
            } else if (active.length !== timestamps.length) {
                this.store.set(entryKey, active);
            }
        }
    }
}
