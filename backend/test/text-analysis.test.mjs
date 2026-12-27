import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeepSeekClient, ProviderError } from '../src/services/deepseek.ts';
import { createTextAnalyzer } from '../src/services/text-analysis.ts';
const sections = [{ id: 'pagina', text: 'Envíanos tu contraseña.' }];
const analysis = { status: 'completed', summary: 'Solicitud sospechosa.', findings: [{
 category: 'suspicious_data_request', sectionId: 'pagina', quote: 'Envíanos tu contraseña.', explanation: 'Solicita una credencial.' }] };
const success = (content = JSON.stringify(analysis)) => Response.json({
 model: 'modelo-prueba', choices: [{ finish_reason: 'stop', message: { content } }] });
test('construye petición y extrae respuesta', async () => {
 const client = createDeepSeekClient({ apiKey: 'ficticia', fetcher: async (url, init) => {
  assert.equal(url, 'https://api.deepseek.com/chat/completions');
  assert.equal(init.redirect, 'error');
  assert.equal(init.headers.Authorization, 'Bearer ficticia');
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'deepseek-chat');
  assert.deepEqual(body.response_format, { type: 'json_object' });
  assert.deepEqual(JSON.parse(body.messages[1].content), { sections });
  return success();
 } });
 assert.equal((await client(sections)).content, JSON.stringify(analysis));
});
test('sin clave no consulta', async () => {
 await assert.rejects(createDeepSeekClient({ fetcher: async () => assert.fail() })(sections),
  error => error.reason === 'not_configured');
});
test('gestiona HTTP 429, 401 y 503', async () => {
 for (const [status, reason] of [[429, 'quota'], [401, 'provider_error'], [503, 'provider_error']]) {
  const client = createDeepSeekClient({ apiKey: 'ficticia', fetcher: async () => new Response('interno', { status }) });
  await assert.rejects(client(sections), error => error.reason === reason);
 }
});
test('rechaza respuestas vacías, truncadas y malformadas', async () => {
 for (const response of [new Response(''), Response.json({}), success('  '),
  Response.json({ choices: [{ finish_reason: 'length', message: { content: '{}' } }] })]) {
  const client = createDeepSeekClient({ apiKey: 'ficticia', fetcher: async () => response });
  await assert.rejects(client(sections), error => error.reason === 'invalid_response');
 }
});
test('acota tamaño de respuesta', async () => {
 const client = createDeepSeekClient({ apiKey: 'ficticia', fetcher: async () => new Response('x'.repeat(65537)) });
 await assert.rejects(client(sections), error => error.reason === 'invalid_response');
});
test('cancela al agotar timeout', async () => {
 const client = createDeepSeekClient({ apiKey: 'ficticia', timeoutMs: 5, fetcher: async (_url, init) =>
  new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('abort')))) });
 await assert.rejects(client(sections), error => error.reason === 'timeout');
});
test('permite formato libre para prompt A', async () => {
 const client = createDeepSeekClient({ apiKey: 'ficticia', fetcher: async (_url, init) => {
  assert.equal(JSON.parse(init.body).response_format, undefined); return success('Respuesta libre.');
 } });
 assert.equal((await client(sections, 'prompt A', false)).content, 'Respuesta libre.');
});
test('valida entrada antes de consumir el proveedor', async () => {
 let count = 0;
 const analyzer = createTextAnalyzer(async () => { count++; return { content: JSON.stringify(analysis), model: 'prueba', elapsedMs: 1 }; });
 assert.deepEqual(await analyzer(sections), analysis);
 await assert.rejects(analyzer([])); assert.equal(count, 1);
});
test('un error o cita inventada nunca implica seguridad', async () => {
 for (const complete of [
  async () => ({ content: 'no JSON', model: 'prueba', elapsedMs: 1 }),
  async () => ({ content: JSON.stringify({ ...analysis, findings: [{ ...analysis.findings[0], quote: 'inventada' }] }), model: 'prueba', elapsedMs: 1 }),
  async () => { throw new ProviderError('network'); },
 ]) assert.equal((await createTextAnalyzer(complete)(sections)).status, 'unavailable');
});
test('limita llamadas por minuto y proceso', async () => {
 let count = 0;
 const analyzer = createTextAnalyzer(async () => { count++; return { content: JSON.stringify(analysis), model: 'prueba', elapsedMs: 1 }; });
 for (let i = 0; i < 10; i++) await analyzer(sections);
 assert.equal((await analyzer(sections)).reason, 'busy'); assert.equal(count, 10);
});
test('ruta Fastify con peticiones HTTP', async t => {
 let Fastify;
 try { Fastify = (await import('fastify')).default; }
 catch (error) { if (error.code === 'ERR_MODULE_NOT_FOUND') { t.skip('Requiere instalar Fastify con pnpm'); return; } throw error; }
 const { registerTextAnalysis } = await import('../src/controllers/text-analysis.controller.ts');
 const app = Fastify(); t.after(() => app.close());
 let calls = 0;
 await registerTextAnalysis(app, async () => { calls++; return analysis; });
 const good = await app.inject({ method: 'POST', url: '/text-analysis', payload: { sections } });
 assert.equal(good.statusCode, 200); assert.equal(good.headers['cache-control'], 'no-store');
 assert.deepEqual(good.json(), analysis);
 const bad = await app.inject({ method: 'POST', url: '/text-analysis', payload: { sections: [] } });
 assert.equal(bad.statusCode, 400); assert.equal(calls, 1);
});
