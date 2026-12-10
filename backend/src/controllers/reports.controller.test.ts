import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp } from '../app.js';
import {
    createReportsRepository,
    type PageReportRow,
    type SupabaseListQuery,
    type SupabaseQueryResult,
    type SupabaseReportsClient,
} from '../repositories/reports.repository.js';
import { SupabaseConfigError } from '../repositories/supabase.js';
import { InMemoryRateLimiter } from '../services/rate-limiter.js';

function createMockSupabaseClient() {
    const rows: PageReportRow[] = [];
    let sequence = 0;
    let forcedError: string | null = null;
    const baseTime = Date.UTC(2026, 11, 10, 12, 0, 0);

    const client: SupabaseReportsClient = {
        from(table) {
            assert.equal(table, 'page_reports');
            return {
                insert(values) {
                    return {
                        select() {
                            return {
                                single() {
                                    if (forcedError) {
                                        return Promise.resolve({
                                            data: null,
                                            error: { message: forcedError },
                                        });
                                    }
                                    sequence += 1;
                                    const created: PageReportRow = {
                                        id: `00000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
                                        url: values.url,
                                        domain: values.domain,
                                        reasons: [...(values.reasons ?? [])],
                                        rating: values.rating,
                                        selected_text: values.selected_text,
                                        details: values.details,
                                        evidence_ref: values.evidence_ref,
                                        created_at: new Date(baseTime + sequence * 1_000).toISOString(),
                                    };
                                    rows.push(created);
                                    return Promise.resolve({ data: created, error: null });
                                },
                            };
                        },
                    };
                },
                select() {
                    return {
                        order(_column, options) {
                            return {
                                limit(count) {
                                    let domainFilter: string | undefined;

                                    const execute = (): Promise<SupabaseQueryResult<PageReportRow[]>> => {
                                        if (forcedError) {
                                            return Promise.resolve({
                                                data: null,
                                                error: { message: forcedError },
                                            });
                                        }
                                        const filtered = domainFilter
                                            ? rows.filter((row) => row.domain === domainFilter)
                                            : [...rows];
                                        filtered.sort((a, b) =>
                                            options.ascending
                                                ? a.created_at.localeCompare(b.created_at)
                                                : b.created_at.localeCompare(a.created_at),
                                        );
                                        return Promise.resolve({
                                            data: filtered.slice(0, count),
                                            error: null,
                                        });
                                    };

                                    const query: SupabaseListQuery = {
                                        eq(column, value) {
                                            assert.equal(column, 'domain');
                                            domainFilter = value;
                                            return query;
                                        },
                                        then(onfulfilled, onrejected) {
                                            return execute().then(onfulfilled, onrejected);
                                        },
                                    };

                                    return query;
                                },
                            };
                        },
                    };
                },
            };
        },
    };

    return {
        client,
        rows,
        setForcedError(message: string | null) {
            forcedError = message;
        },
    };
}

test('POST /reports guarda en Supabase mockeado, normaliza campos y se consulta en GET /reports', async (t) => {
    const mock = createMockSupabaseClient();
    const repository = createReportsRepository(() => mock.client);
    const rateLimiter = new InMemoryRateLimiter({ maxRequests: 5, windowMs: 60_000 });
    const app = await buildApp({ logger: false, reports: { repository, rateLimiter } });
    t.after(() => app.close());

    const postRes = await app.inject({
        method: 'POST',
        url: '/reports',
        payload: {
            url: 'https://usuario:clave@WWW.Tienda-Sospechosa.COM./oferta?ref=1',
            domain: 'www.tienda-sospechosa.com.',
            reasons: ['phishing', 'payment', 'phishing'],
            rating: 85,
            selectedText: '  Últimas unidades solo hoy  ',
            details: '  Pide transferencia inmediata  ',
            evidenceRef: 'C:\\fakepath\\captura-fraude.png',
        },
    });

    assert.equal(postRes.statusCode, 201);
    assert.equal(postRes.headers['cache-control'], 'no-store');
    assert.equal(postRes.headers['x-ratelimit-limit'], '5');
    assert.equal(postRes.headers['x-ratelimit-remaining'], '4');

    const createdBody = postRes.json<{ report: Record<string, unknown> }>();
    assert.equal(createdBody.report.domain, 'tienda-sospechosa.com');
    assert.equal(createdBody.report.url, 'https://www.tienda-sospechosa.com./oferta?ref=1'.replace('WWW.Tienda-Sospechosa.COM.', 'www.tienda-sospechosa.com.'));
    assert.deepEqual(createdBody.report.reasons, ['phishing', 'payment']);
    assert.equal(createdBody.report.rating, 85);
    assert.equal(createdBody.report.selectedText, 'Últimas unidades solo hoy');
    assert.equal(createdBody.report.details, 'Pide transferencia inmediata');
    assert.equal(createdBody.report.evidenceRef, 'captura-fraude.png');
    assert.equal(typeof createdBody.report.id, 'string');
    assert.equal(typeof createdBody.report.createdAt, 'string');
    assert.equal(mock.rows.length, 1);

    const getRes = await app.inject({ method: 'GET', url: '/reports' });
    assert.equal(getRes.statusCode, 200);
    assert.equal(getRes.headers['cache-control'], 'no-store');
    const listBody = getRes.json<{ reports: Array<Record<string, unknown>> }>();
    assert.equal(listBody.reports.length, 1);
    assert.deepEqual(listBody.reports[0], createdBody.report);
});

test('POST /reports acepta solo url o solo domain', async (t) => {
    const mock = createMockSupabaseClient();
    const app = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 10, windowMs: 60_000 }),
        },
    });
    t.after(() => app.close());

    const onlyUrl = await app.inject({
        method: 'POST',
        url: '/reports',
        payload: { url: 'https://www.ejemplo.org/pago', rating: 70 },
    });
    assert.equal(onlyUrl.statusCode, 201);
    assert.equal(onlyUrl.json().report.domain, 'ejemplo.org');
    assert.equal(onlyUrl.json().report.url, 'https://www.ejemplo.org/pago');

    const onlyDomain = await app.inject({
        method: 'POST',
        url: '/reports',
        payload: { domain: 'example.com', rating: 40 },
    });
    assert.equal(onlyDomain.statusCode, 201);
    assert.equal(onlyDomain.json().report.domain, 'example.com');
    assert.equal(onlyDomain.json().report.url, null);
});

test('POST /reports rechaza payloads inválidos con 400', async (t) => {
    const mock = createMockSupabaseClient();
    const app = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 20, windowMs: 60_000 }),
        },
    });
    t.after(() => app.close());

    const invalidPayloads = [
        { rating: 50 },
        { url: 'ftp://tienda.example.com/archivo', rating: 50 },
        { url: 'https://tienda-a.example.com/', domain: 'tienda-b.example.com', rating: 50 },
        { domain: 'localhost', rating: 50 },
        { domain: 'example.com', rating: 101 },
        { domain: 'example.com', rating: -1 },
        { domain: 'example.com', rating: 50.5 },
        { domain: 'example.com', rating: 50, reasons: ['motivo_inventado'] },
        { domain: 'example.com', rating: 50, selectedText: 'a'.repeat(1001) },
        { domain: 'example.com', rating: 50, details: 'a'.repeat(501) },
    ];

    for (const payload of invalidPayloads) {
        const res = await app.inject({
            method: 'POST',
            url: '/reports',
            payload,
        });
        assert.equal(res.statusCode, 400, JSON.stringify(payload));
    }

    assert.equal(mock.rows.length, 0);
});

test('GET /reports ordena del más reciente al más antiguo y soporta limit y domain', async (t) => {
    const mock = createMockSupabaseClient();
    const app = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 10, windowMs: 60_000 }),
        },
    });
    t.after(() => app.close());

    await app.inject({ method: 'POST', url: '/reports', payload: { domain: 'uno.example.com', rating: 20 } });
    await app.inject({ method: 'POST', url: '/reports', payload: { domain: 'dos.example.com', rating: 60 } });
    await app.inject({ method: 'POST', url: '/reports', payload: { domain: 'uno.example.com', rating: 90 } });

    const allRes = await app.inject({ method: 'GET', url: '/reports' });
    assert.equal(allRes.statusCode, 200);
    const allReports = allRes.json().reports as Array<{ domain: string; rating: number }>;
    assert.deepEqual(
        allReports.map((r) => [r.domain, r.rating]),
        [
            ['uno.example.com', 90],
            ['dos.example.com', 60],
            ['uno.example.com', 20],
        ],
    );

    const limitedRes = await app.inject({ method: 'GET', url: '/reports?limit=2' });
    assert.equal(limitedRes.statusCode, 200);
    assert.equal(limitedRes.json().reports.length, 2);

    const filteredRes = await app.inject({ method: 'GET', url: '/reports?domain=www.uno.example.com' });
    assert.equal(filteredRes.statusCode, 200);
    assert.equal(filteredRes.json().reports.length, 2);

    const invalidLimit = await app.inject({ method: 'GET', url: '/reports?limit=0' });
    assert.equal(invalidLimit.statusCode, 400);

    const invalidDomain = await app.inject({ method: 'GET', url: '/reports?domain=localhost' });
    assert.equal(invalidDomain.statusCode, 400);
});

test('POST /reports aplica rate-limit por IP y se recupera al expirar la ventana', async (t) => {
    let currentMs = 100_000;
    const mock = createMockSupabaseClient();
    const rateLimiter = new InMemoryRateLimiter({
        maxRequests: 2,
        windowMs: 60_000,
        now: () => currentMs,
    });
    const app = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter,
        },
    });
    t.after(() => app.close());

    const first = await app.inject({
        method: 'POST',
        url: '/reports',
        remoteAddress: '198.51.100.1',
        payload: { domain: 'tienda.example.com', rating: 75 },
    });
    assert.equal(first.statusCode, 201);

    const second = await app.inject({
        method: 'POST',
        url: '/reports',
        remoteAddress: '198.51.100.1',
        payload: { domain: 'tienda.example.com', rating: 80 },
    });
    assert.equal(second.statusCode, 201);

    const thirdBlocked = await app.inject({
        method: 'POST',
        url: '/reports',
        remoteAddress: '198.51.100.1',
        payload: { domain: 'tienda.example.com', rating: 90 },
    });
    assert.equal(thirdBlocked.statusCode, 429);
    assert.equal(thirdBlocked.headers['retry-after'], '60');
    assert.equal(thirdBlocked.json().error, 'rate_limit_exceeded');
    assert.equal(mock.rows.length, 2);

    const otherIp = await app.inject({
        method: 'POST',
        url: '/reports',
        remoteAddress: '198.51.100.2',
        payload: { domain: 'otra.example.com', rating: 55 },
    });
    assert.equal(otherIp.statusCode, 201);

    const historyRes = await app.inject({ method: 'GET', url: '/reports' });
    assert.equal(historyRes.statusCode, 200);

    currentMs += 60_000;
    const afterWindow = await app.inject({
        method: 'POST',
        url: '/reports',
        remoteAddress: '198.51.100.1',
        payload: { domain: 'tienda.example.com', rating: 65 },
    });
    assert.equal(afterWindow.statusCode, 201);
});

test('maneja fallos de Supabase (500) y falta de configuración (503)', async (t) => {
    const mock = createMockSupabaseClient();
    mock.setForcedError('connection refused');

    const failingApp = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 10, windowMs: 60_000 }),
        },
    });
    t.after(() => failingApp.close());

    const postError = await failingApp.inject({
        method: 'POST',
        url: '/reports',
        payload: { domain: 'example.com', rating: 50 },
    });
    assert.equal(postError.statusCode, 500);
    assert.equal(postError.json().error, 'database_error');

    const getError = await failingApp.inject({ method: 'GET', url: '/reports' });
    assert.equal(getError.statusCode, 500);
    assert.equal(getError.json().error, 'database_error');

    const unconfiguredApp = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => {
                throw new SupabaseConfigError();
            }),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 10, windowMs: 60_000 }),
        },
    });
    t.after(() => unconfiguredApp.close());

    const postUnconfigured = await unconfiguredApp.inject({
        method: 'POST',
        url: '/reports',
        payload: { domain: 'example.com', rating: 50 },
    });
    assert.equal(postUnconfigured.statusCode, 503);
    assert.equal(postUnconfigured.json().error, 'database_unavailable');

    const getUnconfigured = await unconfiguredApp.inject({ method: 'GET', url: '/reports' });
    assert.equal(getUnconfigured.statusCode, 503);
    assert.equal(getUnconfigured.json().error, 'database_unavailable');
});

test('permite CORS para orígenes de extensión del navegador', async (t) => {
    const mock = createMockSupabaseClient();
    const app = await buildApp({
        logger: false,
        reports: {
            repository: createReportsRepository(() => mock.client),
            rateLimiter: new InMemoryRateLimiter({ maxRequests: 10, windowMs: 60_000 }),
        },
    });
    t.after(() => app.close());

    const preflight = await app.inject({
        method: 'OPTIONS',
        url: '/reports',
        headers: {
            origin: 'chrome-extension://abcdefghijklmnop',
            'access-control-request-method': 'POST',
        },
    });

    assert.equal(preflight.statusCode, 204);
    assert.equal(
        preflight.headers['access-control-allow-origin'],
        'chrome-extension://abcdefghijklmnop',
    );
});
