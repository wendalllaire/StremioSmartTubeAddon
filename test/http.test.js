'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer, parseExtras, PLAYER_CONTENT_SECURITY_POLICY } = require('../src/server');
const { manifest } = require('../src/manifest');
const VIDEO_ID = 'dQw4w9WgXcQ';
async function withServer(t, options = {}) {
  const server = createServer(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + address.port;
}
function fakeHandlers() {
  return {
    catalog: async args => ({ metas: [{ id: 'stsm_' + VIDEO_ID, type: 'movie', name: args.extra.search || 'Popular' }] }),
    meta: async () => ({ meta: { id: 'stsm_' + VIDEO_ID, type: 'movie', name: 'Mock' } }),
    stream: async () => ({
      streams: [
        { ytId: VIDEO_ID, name: 'YouTube integrado' },
        { externalUrl: 'https://addon.example.test/player/' + VIDEO_ID, name: 'SmartTube Discovery Player' },
        { externalUrl: 'https://www.youtube.com/watch?v=' + VIDEO_ID, name: 'YouTube oficial' }
      ]
    })
  };
}
test('parseExtras entende propriedades no caminho e query string', () => {
  const result = parseExtras(['search=hello%20world&skip=20.json'], new URLSearchParams('genre=Music'));
  assert.equal(result.search, 'hello world');
  assert.equal(result.skip, '20');
  assert.equal(result.genre, 'Music');
});
test('servidor publica manifesto e health check com CORS', async t => {
  const base = await withServer(t, { handlers: fakeHandlers(), apiKeyConfigured: true });
  const manifestResponse = await fetch(base + '/manifest.json');
  assert.equal(manifestResponse.status, 200);
  assert.equal(manifestResponse.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await manifestResponse.json(), manifest);
  const healthResponse = await fetch(base + '/health');
  assert.equal(healthResponse.status, 200);
  assert.deepEqual(await healthResponse.json(), { status: 'ok', service: 'stremio-smarttube-addon', youtubeApiKeyConfigured: true });
});
test('servidor responde a catálogo, metadados e três opções de stream', async t => {
  const base = await withServer(t, { handlers: fakeHandlers(), apiKeyConfigured: true });
  const catalog = await fetch(base + '/catalog/movie/youtube_search/search=hello%20world.json');
  assert.equal((await catalog.json()).metas[0].name, 'hello world');
  const meta = await fetch(base + '/meta/movie/stsm_' + VIDEO_ID + '.json');
  assert.equal((await meta.json()).meta.id, 'stsm_' + VIDEO_ID);
  const streamResponse = await fetch(base + '/stream/movie/stsm_' + VIDEO_ID + '.json');
  const stream = await streamResponse.json();
  assert.equal(stream.streams.length, 3);
  assert.equal(stream.streams[0].ytId, VIDEO_ID);
  assert.equal(stream.streams[1].externalUrl, 'https://addon.example.test/player/' + VIDEO_ID);
  assert.equal(stream.streams[2].externalUrl, 'https://www.youtube.com/watch?v=' + VIDEO_ID);
});
test('servidor serve o leitor web e aplica uma CSP restritiva', async t => {
  const base = await withServer(t, { handlers: fakeHandlers(), apiKeyConfigured: true });
  const response = await fetch(base + '/player/' + VIDEO_ID);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(response.headers.get('content-security-policy'), PLAYER_CONTENT_SECURITY_POLICY);
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.match(html, new RegExp(VIDEO_ID));
  assert.match(html, /youtube\.com\/iframe_api/);
  assert.match(html, /getAvailablePlaybackRates/);
  assert.match(html, /setVolume/);
  assert.match(html, /setOption\('captions','fontSize'/);
});
test('servidor rejeita IDs inválidos no leitor web', async t => {
  const base = await withServer(t, { handlers: fakeHandlers(), apiKeyConfigured: true });
  const response = await fetch(base + '/player/invalid');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Invalid YouTube video ID' });
});
test('servidor tem página de instalação, preflight CORS e rotas de erro', async t => {
  const base = await withServer(t, { handlers: fakeHandlers(), apiKeyConfigured: false });
  const home = await fetch(base);
  const html = await home.text();
  assert.match(html, /Adicionar ao Stremio/);
  assert.equal(html.includes('stremio://'), true);
  assert.match(html, /não configurada/);
  assert.match(html, /SmartTube Discovery Player/);
  const preflight = await fetch(base + '/manifest.json', { method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), '*');
  const missing = await fetch(base + '/invalid');
  assert.equal(missing.status, 404);
  const method = await fetch(base + '/manifest.json', { method: 'POST' });
  assert.equal(method.status, 405);
});
test('servidor transforma erros do handler em resposta HTTP controlada', async t => {
  const handlers = { catalog: async () => { const error = new Error('quotaExceeded'); error.status = 503; throw error; }, meta: async () => ({ meta: null }), stream: async () => ({ streams: [] }) };
  const base = await withServer(t, { handlers, apiKeyConfigured: true });
  const response = await fetch(base + '/catalog/movie/youtube_trending.json');
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /quotaExceeded/);
});