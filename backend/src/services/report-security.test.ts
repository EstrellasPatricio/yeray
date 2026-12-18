import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escapeHtml, neutralizeCsvFormula, renderReportAsCsv, renderReportAsHtml } from './report-export.js';
import {
    isUuidV4,
    sanitizeAndMinimizeUrl,
    sanitizeText,
    validateCreateReportInput,
    validateEvidence,
    validateReportFilters,
} from './report-security.js';
import type { PageReportPublicDto } from '../types/reports.js';

const VALID_PNG_BASE64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]).toString('base64');
const VALID_JPEG_BASE64 = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]).toString('base64');
const VALID_WEBP_BASE64 = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]).toString('base64');

test('Minimizacion: elimina query string y fragmento, y rechaza esquemas o destinos privados', () => {
    const minimized = sanitizeAndMinimizeUrl('https://www.Tienda-Sospechosa.example.com/checkout/pago?token=secreto&email=a@b.es#paso2');
    assert.deepEqual(minimized, {
        domain: 'tienda-sospechosa.example.com',
        normalizedUrl: 'https://www.tienda-sospechosa.example.com/checkout/pago',
        origin: 'https://www.tienda-sospechosa.example.com/',
    });

    for (const invalidUrl of [
        'javascript:alert(1)',
        'file:///etc/passwd',
        'ftp://tienda.example.com/',
        'https://usuario:clave@tienda.example.com/login',
        'http://localhost:3000/admin',
        'http://127.0.0.1/panel',
        'http://169.254.169.254/latest/meta-data/',
        'http://[::1]/',
        'https://servicio.internal/api',
        'https://impresora.local/',
        'https://tienda.example.com/ con espacios',
    ]) {
        assert.equal(sanitizeAndMinimizeUrl(invalidUrl), null, invalidUrl);
    }
});

test('MM_Validacion: valida motivos, puntuacion, longitudes y sanea caracteres de control/bidi', () => {
    const valid = validateCreateReportInput({
        url: 'https://tienda.example.com/oferta?utm=123',
        tags: ['phishing', 'payment'],
        rating: 85,
        selectedText: '  Oferta\u202E urgente\u0000 solo hoy  ',
        details: 'Piden tarjeta antes de ver el envio',
        evidence: null,
    });

    assert.equal(valid.ok, true);
    if (valid.ok) {
        assert.equal(valid.value.normalizedUrl, 'https://tienda.example.com/oferta');
        assert.equal(valid.value.selectedText, 'Oferta urgente solo hoy');
        assert.equal(valid.value.rating, 85);
    }

    assert.equal(sanitizeText('abc\u0000\u200Bdef', 10), 'abcdef');

    for (const [badBody, expectedError] of [
        [{ url: 'https://tienda.example.com/', tags: [], rating: 50 }, 'motivos_invalidos'],
        [{ url: 'https://tienda.example.com/', tags: ['phishing', 'phishing'], rating: 50 }, 'motivos_invalidos'],
        [{ url: 'https://tienda.example.com/', tags: ['desconocido'], rating: 50 }, 'motivos_invalidos'],
        [{ url: 'https://tienda.example.com/', tags: ['phishing'], rating: 101 }, 'puntuacion_invalida'],
        [{ url: 'https://tienda.example.com/', tags: ['phishing'], rating: -1 }, 'puntuacion_invalida'],
        [{ url: 'https://tienda.example.com/', tags: ['phishing'], rating: 12.5 }, 'puntuacion_invalida'],
        [{ url: 'https://tienda.example.com/', tags: ['phishing'], rating: 50, userId: 'otro' }, 'campos_no_permitidos'],
    ] as const) {
        const res = validateCreateReportInput(badBody);
        assert.equal(res.ok, false);
        if (!res.ok) {
            assert.equal(res.error, expectedError);
        }
    }
});

test('MM_Validacion: acepta evidencias PNG/JPEG/WebP reales y rechaza SVG, falsificados o path traversal', () => {
    assert.equal(
        validateEvidence({
            fileName: 'captura.png',
            mimeType: 'image/png',
            sizeBytes: 1024,
            headerBase64: VALID_PNG_BASE64,
        }).ok,
        true,
    );
    assert.equal(
        validateEvidence({
            fileName: 'foto.jpg',
            mimeType: 'image/jpeg',
            sizeBytes: 2048,
            headerBase64: VALID_JPEG_BASE64,
        }).ok,
        true,
    );
    assert.equal(
        validateEvidence({
            fileName: 'prueba.webp',
            mimeType: 'image/webp',
            sizeBytes: 2048,
            headerBase64: VALID_WEBP_BASE64,
        }).ok,
        true,
    );

    const htmlPayload = Buffer.from('<script>alert(1)</script>').toString('base64');
    for (const badEvidence of [
        { fileName: 'evil.svg', mimeType: 'image/svg+xml', sizeBytes: 500, headerBase64: htmlPayload },
        { fileName: 'falsa.png', mimeType: 'image/png', sizeBytes: 500, headerBase64: htmlPayload },
        { fileName: '../secreto.png', mimeType: 'image/png', sizeBytes: 500, headerBase64: VALID_PNG_BASE64 },
        { fileName: 'ext-inconsistente.jpg', mimeType: 'image/png', sizeBytes: 500, headerBase64: VALID_PNG_BASE64 },
        { fileName: 'gigante.png', mimeType: 'image/png', sizeBytes: 6 * 1024 * 1024, headerBase64: VALID_PNG_BASE64 },
    ]) {
        const res = validateEvidence(badEvidence);
        assert.equal(res.ok, false);
    }
});

test('IdsNoPredecibles y filtros: distingue UUID v4 y rechaza inyecciones en filtros', () => {
    assert.equal(isUuidV4('550e8400-e29b-41d4-a716-446655440000'), true);
    assert.equal(isUuidV4('1'), false);
    assert.equal(isUuidV4('00000000-0000-1000-8000-000000000000'), false);

    const okFilters = validateReportFilters({ limit: '10', offset: '0', domain: 'tienda.example.com', tag: 'phishing' });
    assert.equal(okFilters.ok, true);

    for (const badQuery of [
        { domain: 'tienda.com,user_id.eq.1' },
        { domain: 'tienda.com;DROP TABLE page_reports;' },
        { tag: 'inexistente' },
        { limit: '999' },
        { offset: '-1' },
        { user_id: 'otro' },
    ]) {
        const res = validateReportFilters(badQuery);
        assert.equal(res.ok, false);
    }
});

test('Validacion en exportacion: escapa HTML y neutraliza formulas CSV/Excel', () => {
    assert.equal(escapeHtml('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;');
    assert.equal(neutralizeCsvFormula('=CMD("calc")'), '"\'=CMD(""calc"")"');
    assert.equal(neutralizeCsvFormula('  +SUM(A1:A2)'), '"\'  +SUM(A1:A2)"');
    assert.equal(neutralizeCsvFormula('-1+1'), '"\'-1+1"');
    assert.equal(neutralizeCsvFormula('@malicioso'), '"\'@malicioso"');
    assert.equal(neutralizeCsvFormula('\t=HYPERLINK("http://evil")'), '"\'\t=HYPERLINK(""http://evil"")"');

    const maliciousReport: PageReportPublicDto = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        domain: 'tienda.example.com',
        normalizedUrl: 'https://tienda.example.com/',
        tags: ['phishing'],
        rating: 90,
        selectedText: '=cmd|"/C calc"!A0 <script>alert(1)</script>',
        details: '+IMPORTXML("https://atacante.test")',
        evidenceName: 'captura.png',
        evidenceMimeType: 'image/png',
        evidenceSizeBytes: 1024,
        verdictLevel: 'risk',
        externalRiskLevel: 'risk',
        aiRiskLevel: 'safe',
        effectiveRiskScore: 85,
        promptInjectionSuspected: true,
        createdAt: '2026-12-10T10:00:00.000Z',
    };

    const html = renderReportAsHtml(maliciousReport);
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;&#x2F;script&gt;'));

    const csv = renderReportAsCsv(maliciousReport);
    assert.ok(csv.includes('"\'=cmd|""/C calc""!A0 <script>alert(1)</script>"'));
    assert.ok(csv.includes('"\'+IMPORTXML(""https://atacante.test"")"'));
});
