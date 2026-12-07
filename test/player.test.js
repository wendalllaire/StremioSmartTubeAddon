'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { renderPlayerPage } = require('../src/player');

const VIDEO_ID = 'dQw4w9WgXcQ';

test('leitor web rejeita IDs inválidos', () => {
  assert.equal(renderPlayerPage('bad'), null);
  assert.equal(renderPlayerPage('../manifest.json'), null);
  assert.equal(renderPlayerPage(null), null);
});

test('leitor web incorpora o vídeo pedido e os controlos suportados', () => {
  const html = renderPlayerPage(VIDEO_ID);
  assert.match(html, new RegExp('videoId:VIDEO_ID'));
  assert.match(html, /youtube\.com\/iframe_api/);
  assert.match(html, /getAvailablePlaybackRates/);
  assert.match(html, /setPlaybackRate/);
  assert.match(html, /setVolume/);
  assert.match(html, /seekTo/);
  assert.match(html, /setOption\('captions','fontSize'/);
  assert.match(html, /controls:1/);
  assert.match(html, /cc_lang_pref:'pt'/);
  assert.match(html, new RegExp('https://www\\.youtube\\.com/watch\\?v=' + VIDEO_ID));
  assert.doesNotMatch(html, /setPlaybackQuality/);
  assert.doesNotMatch(html, /googlevideo\.com|videoplayback/);
});