'use strict';

const PAGE_SIZE = 20;
const VIDEO_ID_PREFIX = 'stsm_';

const manifest = Object.freeze({
  id: 'org.wendalllaire.stremiosmarttubeaddon',
  version: '1.1.0',
  name: 'SmartTube Discovery',
  description: 'Descubra e pesquise vídeos públicos do YouTube dentro do Stremio, com opção de abrir o vídeo no YouTube oficial.',
  resources: [
    'catalog',
    { name: 'meta', types: ['movie'], idPrefixes: [VIDEO_ID_PREFIX] },
    { name: 'stream', types: ['movie'], idPrefixes: [VIDEO_ID_PREFIX] }
  ],
  types: ['movie'],
  catalogs: [
    { id: 'youtube_trending', type: 'movie', name: 'YouTube: populares', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_music', type: 'movie', name: 'YouTube: música', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_gaming', type: 'movie', name: 'YouTube: gaming', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_sports', type: 'movie', name: 'YouTube: desporto', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_education', type: 'movie', name: 'YouTube: educação', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_technology', type: 'movie', name: 'YouTube: tecnologia', extra: [{ name: 'skip', isRequired: false }] },
    { id: 'youtube_search', type: 'movie', name: 'Pesquisar no YouTube', extra: [{ name: 'search', isRequired: true }, { name: 'skip', isRequired: false }] }
  ],
  behaviorHints: { adult: false, p2p: false }
});

module.exports = { manifest, PAGE_SIZE, VIDEO_ID_PREFIX };