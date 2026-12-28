import assert from 'node:assert/strict';
import test from 'node:test';
import { completeDraftSelection, reportDraftKey, reportDraftKeys } from '../utils/report-draft.ts';

test('el borrador distingue pestañas, páginas, query y fragmento sin guardar la URL', async () => {
  const url = 'https://tienda.example/oferta?dato=privado#detalle';
  const key = await reportDraftKey(17, url);
  assert.match(key, /^yeray-report:17:[a-f0-9]{64}$/);
  assert.equal(await reportDraftKey(17, url), key);
  assert.notEqual(await reportDraftKey(18, url), key);
  assert.notEqual(await reportDraftKey(17, 'https://tienda.example/otra'), key);
  assert.notEqual(await reportDraftKey(17, 'https://tienda.example/oferta?dato=otro#detalle'), key);
  assert.notEqual(await reportDraftKey(17, 'https://tienda.example/oferta?dato=privado#otro'), key);
  assert.equal(key.includes('privado'), false);
  assert.equal(await reportDraftKey(17, 'chrome://settings'), null);
  assert.equal(await reportDraftKey(-1, url), null);
});

test('solo completa una selección pendiente del mismo usuario y conserva el borrador', () => {
  const draft = { ownerId: 'usuario-a', details: 'Motivo', tags: ['phishing'], rating: 80,
    selectedText: '', evidence: null, resume: true, selectionId: 'seleccion-a' };
  assert.equal(completeDraftSelection(draft, 'usuario-b', 'seleccion-a', 'Texto'), null);
  assert.equal(completeDraftSelection(draft, 'usuario-a', 'otra', 'Texto'), null);
  assert.equal(completeDraftSelection(draft, 'usuario-a', 'seleccion-a', ' '), null);
  assert.equal(completeDraftSelection(undefined, null, 'seleccion-a', 'Texto'), null);
  const completed = completeDraftSelection(draft, 'usuario-a', 'seleccion-a', '  ' + 'x'.repeat(1001));
  assert.equal(completed.selectedText.length, 1000);
  assert.deepEqual(completed.tags, draft.tags);
  assert.equal(completed.details, draft.details);
  assert.equal(completed.rating, draft.rating);
  assert.equal(completed.resume, true);
  assert.equal(completed.selectionId, undefined);
  assert.equal(completeDraftSelection(completed, 'usuario-a', 'seleccion-a', 'Texto'), null);
});

test('la limpieza elimina solo los borradores de la pestaña o las claves de reportes', () => {
  const storage = { 'yeray-report:1:aaa': {}, 'yeray-report:10:bbb': {}, 'yeray-auth-session': {} };
  assert.deepEqual(reportDraftKeys(storage, 1), ['yeray-report:1:aaa']);
  assert.deepEqual(reportDraftKeys(storage), ['yeray-report:1:aaa', 'yeray-report:10:bbb']);
});
