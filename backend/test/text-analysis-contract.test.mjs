import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSections, validateAnalysis } from '../src/services/text-analysis-contract.ts';
const sections = [{ id: 'pago', text: 'Compra ahora o perderás tu cuenta. Envíanos tu contraseña.' }];
const result = { status: 'completed', summary: 'Solicitud sospechosa de datos.',
    findings: [{ category: 'suspicious_data_request', sectionId: 'pago',
        quote: 'Envíanos tu contraseña.', explanation: 'Solicita una credencial personal.' }] };
test('acepta una evidencia literal en su sección', () => {
    assert.deepEqual(validateAnalysis(result, sections), result);
});
test('rechaza citas inventadas y referencias desconocidas', () => {
    for (const change of [{ quote: 'Transferencia bancaria obligatoria.' }, { sectionId: 'inventada' }]) {
        assert.throws(() => validateAnalysis({ ...result, findings: [{ ...result.findings[0], ...change }] }, sections));
    }
});
test('rechaza entradas vacías, duplicadas y excesivas', () => {
    for (const input of [[], null, [{ id: 'pago', text: '' }], [...sections, ...sections],
        [{ id: 'pago', text: 'a'.repeat(12001) }]]) {
        assert.throws(() => validateSections(input));
    }
});
test('rechaza respuestas vacías y estructura incorrecta', () => {
    for (const input of [null, '', {}, { ...result, findings: null }, { ...result, status: 'safe' }]) {
        assert.throws(() => validateAnalysis(input, sections));
    }
});
test('acepta contexto insuficiente sin convertirlo en seguridad', () => {
    const insufficient = { status: 'insufficient_context', summary: 'Falta contenido.', findings: [] };
    assert.deepEqual(validateAnalysis(insufficient, sections), insufficient);
    assert.throws(() => validateAnalysis({ ...result, status: 'insufficient_context' }, sections));
});
test('rechaza categorías desconocidas', () => {
    assert.throws(() => validateAnalysis({ ...result,
        findings: [{ ...result.findings[0], category: 'fraude_confirmado' }] }, sections));
});
