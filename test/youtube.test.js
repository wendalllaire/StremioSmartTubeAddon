'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createYouTubeClient, formatDuration, toStremioMeta, youtubeIdFromAddonId, YouTubeApiError } = require('../src/youtube');
const VIDEO_ID = 'dQw4w9WgXcQ';
function fakeVideo(overrides = {}) {
  return { id: VIDEO_ID, snippet: { title: 'Título de teste', description: 'Descrição do vídeo', channelTitle: 'Canal de teste', publishedAt: '2024-06-01T10:00:00Z', thumbnails: { high: { url: 'https://i.ytimg.com/vi/example/hqdefault.jpg' } }, ...overrides.snippet }, contentDetails: { duration: 'PT1H2M3S', ...overrides.contentDetails } };
}
test('converte duração ISO 8601 em formato legível', () => {
  assert.equal(formatDuration('PT1H2M3S'), '1h 2m');
  assert.equal(formatDuration('PT4M9S'), '4m 9s');
  assert.equal(formatDuration('PT45S'), '45s');
  assert.equal(formatDuration('invalid'), undefined);
});
test('valida o prefixo e o identificador YouTube de 11 caracteres', () => {
  assert.equal(youtubeIdFromAddonId('stsm_' + VIDEO_ID), VIDEO_ID);
  assert.equal(youtubeIdFromAddonId('stsm_short'), null);
  assert.equal(youtubeIdFromAddonId('other_' + VIDEO_ID), null);
});
test('converte vídeo YouTube para metadados Stremio', () => {
  const meta = toStremioMeta(fakeVideo());
  assert.equal(meta.id, 'stsm_' + VIDEO_ID);
  assert.equal(meta.type, 'movie');
  assert.equal(meta.name, 'Título de teste');
  assert.equal(meta.posterShape, 'landscape');
  assert.equal(meta.runtime, '1h 2m');
  assert.equal(meta.releaseInfo, '2024');
  assert.equal(Object.hasOwn(meta, 'director'), false);
  assert.equal(meta.poster.startsWith('https://'), true);
});
test('descarta respostas sem um ID válido e não aceita miniaturas HTTP', () => {
  assert.equal(toStremioMeta({ id: 'bad', snippet: { title: 'x' } }), null);
  const meta = toStremioMeta({ id: VIDEO_ID, snippet: { title: 'x', thumbnails: { high: { url: 'http://example.test/a.jpg' } } } });
  assert.equal(meta.poster, undefined);
});
test('cliente YouTube envia parâmetros oficiais e converte pesquisa', async () => {
  let requestedUrl;
  const client = createYouTubeClient({ apiKey: 'TEST_KEY', region: 'PT', language: 'pt', fetchImpl: async url => {
    requestedUrl = new URL(url);
    return { ok: true, json: async () => ({ items: [{ id: { videoId: VIDEO_ID }, snippet: { title: 'Teste' } }], nextPageToken: 'NEXT' }) };
  } });
  const result = await client.searchVideos({ query: 'música portuguesa' });
  assert.equal(requestedUrl.pathname, '/youtube/v3/search');
  assert.equal(requestedUrl.searchParams.get('q'), 'música portuguesa');
  assert.equal(requestedUrl.searchParams.get('type'), 'video');
  assert.equal(requestedUrl.searchParams.get('regionCode'), 'PT');
  assert.equal(requestedUrl.searchParams.get('safeSearch'), 'moderate');
  assert.equal(requestedUrl.searchParams.get('key'), 'TEST_KEY');
  assert.equal(result.nextPageToken, 'NEXT');
});
test('cliente YouTube lista populares por região e categoria', async () => {
  let requestedUrl;
  const client = createYouTubeClient({ apiKey: 'TEST_KEY', region: 'PT', fetchImpl: async url => {
    requestedUrl = new URL(url);
    return { ok: true, json: async () => ({ items: [fakeVideo()] }) };
  } });
  await client.listPopular({ categoryId: '20' });
  assert.equal(requestedUrl.pathname, '/youtube/v3/videos');
  assert.equal(requestedUrl.searchParams.get('chart'), 'mostPopular');
  assert.equal(requestedUrl.searchParams.get('videoCategoryId'), '20');
  assert.equal(requestedUrl.searchParams.get('regionCode'), 'PT');
});
test('cliente YouTube falha claramente sem chave e em erro de API', async () => {
  const noKey = createYouTubeClient({ apiKey: '' });
  await assert.rejects(() => noKey.listPopular(), error => error instanceof YouTubeApiError && error.status === 503);
  const broken = createYouTubeClient({ apiKey: 'TEST_KEY', fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({ error: { message: 'quotaExceeded' } }) }) });
  await assert.rejects(() => broken.listPopular(), /quotaExceeded/);
});