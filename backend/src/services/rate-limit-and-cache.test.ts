import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnalysisCache } from './analysis-cache.js';
import { ConcurrencyLimiter, loadRateLimitConfigFromEnv, MultiWindowRateLimiter } from './rate-limit.js';

test('MM_RateLimit: aplica limites configurables 1/min, 5/h, 10/dia y aisla usuarios', () => {
    let clock = 1_000_000_000;
    const limiter = new MultiWindowRateLimiter(
        { perMinute: 1, perHour: 5, perDay: 10 },
        () => clock,
    );

    assert.deepEqual(limiter.consume('user-a'), { allowed: true });
    const minuteBlocked = limiter.consume('user-a');
    assert.equal(minuteBlocked.allowed, false);
    if (!minuteBlocked.allowed) {
        assert.equal(minuteBlocked.window, 'minute');
        assert.ok(minuteBlocked.retryAfterSeconds >= 1);
    }

    // Otro usuario no se ve afectado
    assert.deepEqual(limiter.consume('user-b'), { allowed: true });

    // Avanzar 61s permite 4 envios mas dentro de la misma hora (total 5/hora)
    for (let i = 0; i < 4; i++) {
        clock += 61_000;
        assert.deepEqual(limiter.consume('user-a'), { allowed: true });
    }

    // El 6o envio en la misma hora se bloquea por ventana horaria aunque pase 1 minuto
    clock += 61_000;
    const hourBlocked = limiter.consume('user-a');
    assert.equal(hourBlocked.allowed, false);
    if (!hourBlocked.allowed) {
        assert.equal(hourBlocked.window, 'hour');
    }

    // Avanzar 2 horas libera ventana horaria; 5 envios mas completan los 10/dia
    clock += 2 * 3_600_000;
    for (let i = 0; i < 5; i++) {
        clock += 61_000;
        assert.deepEqual(limiter.consume('user-a'), { allowed: true });
    }

    // El 11o envio del dia queda bloqueado aunque pase otra hora
    clock += 2 * 3_600_000;
    const dayBlocked = limiter.consume('user-a');
    assert.equal(dayBlocked.allowed, false);
    if (!dayBlocked.allowed) {
        assert.equal(dayBlocked.window, 'day');
    }

    const envConfig = loadRateLimitConfigFromEnv({
        REPORT_RATE_LIMIT_PER_MIN: '2',
        REPORT_RATE_LIMIT_PER_HOUR: '8',
        REPORT_RATE_LIMIT_PER_DAY: '20',
    } as NodeJS.ProcessEnv);
    assert.deepEqual(envConfig.submit, { perMinute: 2, perHour: 8, perDay: 20 });
});

test('Limites: controla concurrencia simultanea y libera ranura al finalizar', () => {
    const concurrency = new ConcurrencyLimiter(2);
    const r1 = concurrency.acquire('user-1');
    const r2 = concurrency.acquire('user-1');
    const r3 = concurrency.acquire('user-1');

    assert.ok(r1 !== null);
    assert.ok(r2 !== null);
    assert.equal(r3, null);

    r1();
    const r4 = concurrency.acquire('user-1');
    assert.ok(r4 !== null);
    r2();
    r4();
});

test('Cache: reutiliza resultados vigentes, deduplica en vuelo, expira por TTL y respeta maxEntries', async () => {
    let clock = 10_000;
    let calls = 0;
    const cache = new AnalysisCache<string>({
        ttlMs: 5_000,
        maxEntries: 2,
        now: () => clock,
    });

    // Coalescing concurrente sobre la misma clave
    const [a, b] = await Promise.all([
        cache.getOrCompute('https://a.example/', async () => {
            calls += 1;
            return 'resultado-a';
        }),
        cache.getOrCompute('https://a.example/', async () => {
            calls += 1;
            return 'resultado-a-duplicado';
        }),
    ]);
    assert.equal(a, 'resultado-a');
    assert.equal(b, 'resultado-a');
    assert.equal(calls, 1);

    // Hit dentro del TTL
    clock += 2_000;
    assert.equal(await cache.getOrCompute('https://a.example/', async () => 'nuevo'), 'resultado-a');
    assert.equal(calls, 1);

    // Expiracion tras TTL
    clock += 4_000;
    assert.equal(await cache.getOrCompute('https://a.example/', async () => {
        calls += 1;
        return 'resultado-a-refrescado';
    }), 'resultado-a-refrescado');
    assert.equal(calls, 2);

    // Eviccion al superar maxEntries = 2
    await cache.getOrCompute('https://b.example/', async () => 'b');
    await cache.getOrCompute('https://c.example/', async () => 'c');
    assert.equal(cache.size(), 2);
});
