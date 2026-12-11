import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

// DOM y estilos reales de Chromium; no requiere dependencias ni llamadas a la API.
const browser = process.env.BROWSER_BIN || [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
assert.ok(browser, 'Instala Chrome/Edge/Chromium o configura BROWSER_BIN con su ejecutable.');

const cases = [
    { name: 'excluye un editor anidado y conserva la oferta',
        html: '<main><p>Oferta <span contenteditable="true">SECRETO_EDITOR</span> de primavera.</p></main>',
        expected: 'Oferta de primavera.' },
    { name: 'excluye formularios y campos anidados en una descripción',
        html: '<div itemprop="description"><p>Producto.</p><form>SECRETO_FORM<input value="SECRETO_INPUT"><textarea>SECRETO_AREA</textarea></form><select><option>SECRETO_SELECT</option></select><p>Envío gratuito.</p></div>',
        expected: 'Producto.\n\nEnvío gratuito.' },
    { name: 'excluye descendientes ocultos por atributos y estilos',
        html: '<main><p>Oferta <span hidden>SECRETO_HIDDEN</span><span aria-hidden="true">SECRETO_ARIA</span><span style="display:none">SECRETO_DISPLAY</span><span style="visibility:hidden">SECRETO_VISIBILITY</span> vigente.</p></main>',
        expected: 'Oferta vigente.' },
    { name: 'excluye navegación anidada sin modificar la página',
        html: '<div itemprop="description">Compra aquí.<nav>SECRETO_NAV</nav><footer>SECRETO_FOOTER</footer><p>Devolución gratuita.</p></div>',
        expected: 'Compra aquí.\nDevolución gratuita.' },
    { name: 'conserva texto comercial, formato en línea y saltos',
        html: '<main><h1>Camiseta</h1><p>Precio <strong>24,90 €</strong><br>Envío gratuito.</p></main>',
        expected: 'Camiseta\n\nPrecio 24,90 €\nEnvío gratuito.' },
    { name: 'mantiene el límite de 12.000 caracteres y el aviso',
        html: '<main><p>' + 'a'.repeat(12001) + '</p></main>',
        expected: 'a'.repeat(12000), truncated: true },
];
const directory = mkdtempSync(join(tmpdir(), 'yeray-extraction-'));
try {
    const source = stripTypeScriptTypes(readFileSync(new URL('../utils/extract-analysis-text.ts', import.meta.url), 'utf8'));
    const page = join(directory, 'test.html');
    writeFileSync(page, `<!doctype html><meta charset="utf-8"><div id="fixture"></div><pre id="results"></pre><script type="module">
${source}
const fixture = document.getElementById('fixture');
const results = ${JSON.stringify(cases)}.map(sample => {
    fixture.innerHTML = sample.html;
    const before = fixture.innerHTML;
    try {
        const actual = extractAnalysisText(document);
        return { name: sample.name, passed: actual.text === sample.expected && actual.truncated === Boolean(sample.truncated) && actual.url === location.href && fixture.innerHTML === before,
            length: actual.text.length, preview: actual.text.slice(0, 300) };
    } catch (error) { return { name: sample.name, passed: false, error: String(error) }; }
});
document.getElementById('results').textContent = JSON.stringify(results);
</script>`);
    const run = spawnSync(browser, ['--headless', '--disable-gpu', '--no-first-run',
        '--no-default-browser-check', '--user-data-dir=' + join(directory, 'profile'),
        '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', timeout: 30000, windowsHide: true });
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    const output = run.stdout.match(/<pre id="results">([^<]*)<\/pre>/)?.[1];
    assert.ok(output, 'El navegador no devolvió los resultados.');
    const results = JSON.parse(output.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>'));
    assert.equal(results.length, cases.length);
    for (const result of results) test(result.name, () => assert.equal(result.passed, true, JSON.stringify(result)));
} finally {
    const target = resolve(directory);
    assert.ok(target.startsWith(resolve(tmpdir()) + sep + 'yeray-extraction-'));
    rmSync(target, { recursive: true, force: true, maxRetries: 3 });
}
