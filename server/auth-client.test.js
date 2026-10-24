import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

function fixture() {
  const source = readFileSync(new URL('../src/lib/utils.ts', import.meta.url), 'utf8')
    .replaceAll('import.meta.env.VITE_AUTH0_AUDIENCE', 'undefined');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const requests = [];
  vm.runInNewContext(code, {
    exports, require: createRequire(import.meta.url), Headers,
    fetch: async (input, init) => {
      requests.push({ input, init });
      return Response.json({ ok: true });
    },
  });
  return { fetchWithAuth: exports.fetchWithAuth, requests };
}

test('missing Auth0 token never sends an API request', async () => {
  for (const token of [undefined, '']) {
    const { fetchWithAuth, requests } = fixture();
    await assert.rejects(fetchWithAuth('/api/devices', {}, async () => token), /認証トークン/);
    assert.equal(requests.length, 0);
  }
});

test('Auth0 token uses the API audience and preserves request options', async () => {
  const { fetchWithAuth, requests } = fixture();
  const response = await fetchWithAuth('/api/devices', {
    method: 'POST', body: '{}', headers: { 'Content-Type': 'application/json', Authorization: 'stale' },
  }, async options => {
    assert.equal(options.authorizationParams.audience, 'https://batt.ryuya-dev.net/');
    return 'test-only-token';
  });
  assert.equal(response.status, 200);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].init.headers.get('Authorization'), 'Bearer test-only-token');
  assert.equal(requests[0].init.headers.get('Content-Type'), 'application/json');
  assert.equal(requests[0].init.method, 'POST');
  assert.equal(requests[0].init.body, '{}');
});
