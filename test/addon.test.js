'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { manifest, PAGE_SIZE } = require('../src/manifest');
const { createHandlers, normalizeBaseUrl, parseSkip, POPULAR_CATALOGS } = require('../src/addon');
const VIDEO_ID = 'dQw4w9WgXcQ';
const video = { id: VIDEO_ID, snippet: { title: 'Vídeo mock', publishedAt: '2025-01-01T00:00:00Z', channelTitle: 'Canal mock', thumbnails: { high: { url: 'https://i.ytimg.com/vi/mock/hqdefault.jpg' } } }, contentDetails: { duration: 'PT5M' } };
test('manifest tem identidade, recursos e catálogos válidos', () => {
  assert.equal(manifest.id.split('.').length >= 3, true);
  assert.equal(manifest.resources.includes('catalog'), true);
  assert.equal(manifest.resources.some(r => typeof r === 'object' && r.name === 'meta' && r.idPrefixes.includes('stsm_')), true);
  assert.equal(manifest.resources.some(r => typeof r === 'object' && r.name === 'stream' && r.idPrefixes.includes('stsm_')), true);
  assert.ok(manifest.catalogs.length >= 6);
  assert.equal(manifest.version, '1.2.0');
  const search = manifest.catalogs.find(c => c.id === 'youtube_search');
  assert.equal(search.extra.find(x => x.name === 'search').isRequired, true);
  assert.equal(search.extra.find(x => x.name === 'skip').isRequired, false);
});
test('normaliza skip e limita paginação', () => {
  assert.equal(parseSkip(undefined), 0);
  assert.equal(parseSkip('20'), 20);
  assert.equal(parseSkip('39'), 20);
  assert.equal(parseSkip('-1'), 0);
  assert.equal(parseSkip('9000'), 500);
  assert.equal(PAGE_SIZE, 20);
});
test('normaliza a origem pública do leitor e rejeita protocolos inseguros', () => {
  assert.equal(normalizeBaseUrl('https://addon.example.test/'), 'https://addon.example.test');
  assert.throws(() => normalizeBaseUrl('javascript:alert(1)'), /HTTP ou HTTPS/);
  assert.throws(() => normalizeBaseUrl('not-a-url'), /URL HTTP ou HTTPS válido/);
});
test('catálogo popular chama categoria e converte itens', async () => {
  let received;
  const handlers = createHandlers({ listPopular: async args => { received = args; return { items: [video], nextPageToken: null }; }, searchVideos: async () => ({ items: [] }), getVideo: async () => video });
  const result = await handlers.catalog({ type: 'movie', id: 'youtube_gaming', extra: {} });
  assert.equal(received.categoryId, POPULAR_CATALOGS.youtube_gaming);
  assert.equal(result.metas.length, 1);
  assert.equal(result.metas[0].id, 'stsm_' + VIDEO_ID);
});
test('pesquisa exige termo e envia a consulta à API', async () => {
  let received;
  const handlers = createHandlers({ listPopular: async () => ({ items: [] }), searchVideos: async args => { received = args; return { items: [{ id: { videoId: VIDEO_ID }, snippet: video.snippet }] }; }, getVideo: async () => video });
  assert.deepEqual(await handlers.catalog({ type: 'movie', id: 'youtube_search', extra: {} }), { metas: [] });
  const result = await handlers.catalog({ type: 'movie', id: 'youtube_search', extra: { search: '  gatos  ' } });
  assert.equal(received.query, 'gatos');
  assert.equal(result.metas[0].id, 'stsm_' + VIDEO_ID);
});
test('página seguinte usa o token opaco devolvido pela API', async () => {
  const calls = [];
  const handlers = createHandlers({ listPopular: async args => { calls.push(args); return args.pageToken ? { items: [video], nextPageToken: null } : { items: [video], nextPageToken: 'OPAQUE_PAGE_TOKEN' }; }, searchVideos: async () => ({ items: [] }), getVideo: async () => video });
  await handlers.catalog({ type: 'movie', id: 'youtube_trending', extra: { skip: '0' } });
  await handlers.catalog({ type: 'movie', id: 'youtube_trending', extra: { skip: String(PAGE_SIZE) } });
  assert.equal(calls[0].pageToken, undefined);
  assert.equal(calls[1].pageToken, 'OPAQUE_PAGE_TOKEN');
});
test('meta e stream validam o ID e oferecem leitor integrado, leitor web e YouTube oficial', async () => {
  const handlers = createHandlers({ listPopular: async () => ({ items: [] }), searchVideos: async () => ({ items: [] }), getVideo: async id => id === VIDEO_ID ? video : null }, { baseUrl: 'https://addon.example.test/' });
  const meta = await handlers.meta({ type: 'movie', id: 'stsm_' + VIDEO_ID });
  assert.equal(meta.meta.id, 'stsm_' + VIDEO_ID);
  assert.deepEqual(await handlers.meta({ type: 'movie', id: 'stsm_invalid' }), { meta: null });

  const stream = await handlers.stream({ type: 'movie', id: 'stsm_' + VIDEO_ID });
  assert.equal(stream.streams.length, 3);
  assert.equal(stream.streams[0].ytId, VIDEO_ID);
  assert.equal(stream.streams[0].name, 'YouTube integrado');
  assert.equal(Object.hasOwn(stream.streams[0], 'url'), false);
  assert.equal(stream.streams[1].externalUrl, 'https://addon.example.test/player/' + VIDEO_ID);
  assert.equal(stream.streams[1].name, 'SmartTube Discovery Player');
  assert.equal(stream.streams[2].externalUrl, 'https://www.youtube.com/watch?v=' + VIDEO_ID);
  assert.equal(stream.streams[2].name, 'YouTube oficial');
});