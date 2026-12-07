'use strict';

const { PAGE_SIZE } = require('./manifest');
const { toStremioMeta, youtubeIdFromAddonId } = require('./youtube');
const POPULAR_CATALOGS = Object.freeze({ youtube_trending: '0', youtube_music: '10', youtube_sports: '17', youtube_gaming: '20', youtube_education: '27', youtube_technology: '28' });

function normalizeBaseUrl(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new TypeError('PUBLIC_BASE_URL tem de ser um URL HTTP ou HTTPS válido.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new TypeError('PUBLIC_BASE_URL tem de usar HTTP ou HTTPS.');
  }
  return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}

function parseSkip(value) {
  const parsed = Number.parseInt(String(value ?? '0'), 10);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(Math.floor(parsed / PAGE_SIZE) * PAGE_SIZE, 500);
}

function createHandlers(youtubeClient, {
  baseUrl = process.env.PUBLIC_BASE_URL || process.env.RENDER_EXTERNAL_URL || 'https://stremio-smarttube-addon.onrender.com'
} = {}) {
  const playerBaseUrl = normalizeBaseUrl(baseUrl);
  const pageTokens = new Map();
  async function catalog({ type, id, extra = {} } = {}) {
    if (type !== 'movie') return { metas: [] };
    const skip = parseSkip(extra.skip);
    const search = typeof extra.search === 'string' ? extra.search.trim().slice(0, 120) : '';
    const key = id + '|' + search.toLocaleLowerCase();
    const pageToken = skip === 0 ? undefined : pageTokens.get(key + '|' + skip);
    if (skip > 0 && !pageToken) return { metas: [] };
    let result;
    if (id === 'youtube_search') {
      if (!search) return { metas: [] };
      result = await youtubeClient.searchVideos({ query: search, pageToken });
    } else if (Object.hasOwn(POPULAR_CATALOGS, id)) {
      result = await youtubeClient.listPopular({ categoryId: POPULAR_CATALOGS[id], pageToken });
    } else return { metas: [] };
    if (result.nextPageToken) pageTokens.set(key + '|' + (skip + PAGE_SIZE), result.nextPageToken);
    else pageTokens.delete(key + '|' + (skip + PAGE_SIZE));
    return { metas: (result.items || []).map(toStremioMeta).filter(Boolean) };
  }
  async function meta({ type, id } = {}) {
    if (type !== 'movie') return { meta: null };
    const videoId = youtubeIdFromAddonId(id);
    if (!videoId) return { meta: null };
    const video = await youtubeClient.getVideo(videoId);
    return { meta: video ? toStremioMeta(video) : null };
  }
  async function stream({ type, id } = {}) {
    if (type !== 'movie') return { streams: [] };
    const videoId = youtubeIdFromAddonId(id);
    if (!videoId) return { streams: [] };
    const watchUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
    return {
      streams: [
        {
          ytId: videoId,
          name: 'YouTube integrado',
          description: 'Reprodução no leitor YouTube integrado do Stremio.'
        },
        {
          externalUrl: playerBaseUrl + '/player/' + encodeURIComponent(videoId),
          name: 'SmartTube Discovery Player',
          description: 'Leitor web com velocidade, volume, pausa, avanço, retrocesso e ajuste do tamanho das legendas; usa o leitor oficial do YouTube.'
        },
        {
          externalUrl: watchUrl,
          name: 'YouTube oficial',
          description: 'Abre a página oficial para gerir qualidade, faixas de áudio e legendas no próprio YouTube.'
        }
      ]
    };
  }
  return { catalog, meta, stream };
}
module.exports = { POPULAR_CATALOGS, createHandlers, normalizeBaseUrl, parseSkip };