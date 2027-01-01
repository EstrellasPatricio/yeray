import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp } from './app.js';

test('La aplicación integrada conserva la ruta de análisis de texto de P11', async (t) => {
    const app = await buildApp({ logger: false });
    t.after(() => app.close());

    const response = await app.inject({
        method: 'POST',
        url: '/text-analysis',
        payload: { sections: [] },
    });

    assert.equal(response.statusCode, 400);
});
