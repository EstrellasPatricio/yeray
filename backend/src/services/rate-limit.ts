export type RateLimitWindow = 'minute' | 'hour' | 'day';

export interface MultiWindowRateLimitConfig {
    perMinute: number;
    perHour: number;
    perDay: number;
    maxTrackedKeys?: number;
}

export type RateLimitCheckResult =
    | { allowed: true }
    | { allowed: false; window: RateLimitWindow; retryAfterSeconds: number };

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

function parsePositiveInt(raw: string | undefined, fallback: number): number {
    if (!raw) return fallback;
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return fallback;
    const value = Number(trimmed);
    return Number.isSafeInteger(value) && value >= 1 ? value : fallback;
}

export function loadRateLimitConfigFromEnv(env: NodeJS.ProcessEnv = process.env): {
    submit: MultiWindowRateLimitConfig;
    exportLimits: MultiWindowRateLimitConfig;
    maxConcurrentPerUser: number;
} {
    return {
        submit: {
            perMinute: parsePositiveInt(env.REPORT_RATE_LIMIT_PER_MIN, 1),
            perHour: parsePositiveInt(env.REPORT_RATE_LIMIT_PER_HOUR, 5),
            perDay: parsePositiveInt(env.REPORT_RATE_LIMIT_PER_DAY, 10),
        },
        exportLimits: {
            perMinute: parsePositiveInt(env.REPORT_EXPORT_RATE_LIMIT_PER_MIN, 5),
            perHour: parsePositiveInt(env.REPORT_EXPORT_RATE_LIMIT_PER_HOUR, 20),
            perDay: parsePositiveInt(env.REPORT_EXPORT_RATE_LIMIT_PER_DAY, 50),
        },
        maxConcurrentPerUser: parsePositiveInt(env.REPORT_MAX_CONCURRENT_PER_USER, 2),
    };
}

/**
 * Limitador de ventana deslizante por usuario con tres ventanas configurables
 * (1/min, 5/h, 10/día por defecto según `secure-tropos.puml` y `security-dsm.puml`).
 */
export class MultiWindowRateLimiter {
    private readonly perMinute: number;
    private readonly perHour: number;
    private readonly perDay: number;
    private readonly maxTrackedKeys: number;
    private readonly now: () => number;
    private readonly buckets = new Map<string, number[]>();

    constructor(config: MultiWindowRateLimitConfig, now: () => number = () => Date.now()) {
        this.perMinute = config.perMinute;
        this.perHour = config.perHour;
        this.perDay = config.perDay;
        this.maxTrackedKeys = config.maxTrackedKeys ?? 5000;
        this.now = now;
    }

    consume(key: string): RateLimitCheckResult {
        const currentTime = this.now();
        const dayCutoff = currentTime - DAY_MS;

        const existing = this.buckets.get(key) ?? [];
        const recentDay = existing.filter((ts) => ts > dayCutoff);

        const minuteCutoff = currentTime - MINUTE_MS;
        const recentMinute = recentDay.filter((ts) => ts > minuteCutoff);
        if (recentMinute.length >= this.perMinute) {
            const oldest = recentMinute[0] ?? currentTime;
            this.buckets.set(key, recentDay);
            return {
                allowed: false,
                window: 'minute',
                retryAfterSeconds: Math.max(1, Math.ceil((oldest + MINUTE_MS - currentTime) / 1000)),
            };
        }

        const hourCutoff = currentTime - HOUR_MS;
        const recentHour = recentDay.filter((ts) => ts > hourCutoff);
        if (recentHour.length >= this.perHour) {
            const oldest = recentHour[0] ?? currentTime;
            this.buckets.set(key, recentDay);
            return {
                allowed: false,
                window: 'hour',
                retryAfterSeconds: Math.max(1, Math.ceil((oldest + HOUR_MS - currentTime) / 1000)),
            };
        }

        if (recentDay.length >= this.perDay) {
            const oldest = recentDay[0] ?? currentTime;
            this.buckets.set(key, recentDay);
            return {
                allowed: false,
                window: 'day',
                retryAfterSeconds: Math.max(1, Math.ceil((oldest + DAY_MS - currentTime) / 1000)),
            };
        }

        if (!this.buckets.has(key) && this.buckets.size >= this.maxTrackedKeys) {
            const oldestKey = this.buckets.keys().next().value;
            if (oldestKey !== undefined) {
                this.buckets.delete(oldestKey);
            }
        }

        recentDay.push(currentTime);
        this.buckets.set(key, recentDay);
        return { allowed: true };
    }
}

/**
 * Controla operaciones simultáneas por usuario para mitigar agotamiento de recursos (DSM `Limites`).
 */
export class ConcurrencyLimiter {
    private readonly maxConcurrentPerKey: number;
    private readonly activeCounts = new Map<string, number>();

    constructor(maxConcurrentPerKey = 2) {
        this.maxConcurrentPerKey = maxConcurrentPerKey;
    }

    acquire(key: string): (() => void) | null {
        const current = this.activeCounts.get(key) ?? 0;
        if (current >= this.maxConcurrentPerKey) {
            return null;
        }
        this.activeCounts.set(key, current + 1);
        let released = false;
        return () => {
            if (released) return;
            released = true;
            const next = (this.activeCounts.get(key) ?? 1) - 1;
            if (next <= 0) {
                this.activeCounts.delete(key);
            } else {
                this.activeCounts.set(key, next);
            }
        };
    }
}
