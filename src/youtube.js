'use strict';

const API_BASE = 'https://youtube.googleapis.com/youtube/v3';
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

class YouTubeApiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'YouTubeApiError';
    this.status = status;
  }
}

function formatDuration(isoDuration) {
  if (typeof isoDuration !== 'string') return undefined;
  const match = isoDuration.match(/^PT(?:([0-9]+)H)?(?:([0-9]+)M)?(?:([0-9]+)S)?$/);
  if (!match) return undefined;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  if (hours) return hours + 'h ' + minutes + 'm';
  if (minutes) return seconds ? minutes + 'm ' + seconds + 's' : minutes + 'm';
  return seconds + 's';
}

function youtubeIdFromAddonId(id) {
  if (typeof id !== 'string' || !id.startsWith('stsm_')) return null;
  const videoId = id.slice(5);
  return VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
}

function pickThumbnail(thumbnails = {}) {
  for (const key of ['maxres', 'high', 'medium', 'default']) {
    const url = thumbnails[key]?.url;
    if (typeof url === 'string' && url.startsWith('https://')) return url;
  }
  return undefined;
}

function toStremioMeta(video) {
  const videoId = typeof video?.id === 'string' ? video.id : video?.id?.videoId;
  if (!VIDEO_ID_PATTERN.test(videoId || '')) return null;
  const snippet = video.snippet || {};
  const poster = pickThumbnail(snippet.thumbnails);
  const publishedAt = snippet.publishedAt;
  const releaseInfo = typeof publishedAt === 'string' && /^[0-9]{4}/.test(publishedAt)
    ? publishedAt.slice(0, 4)
    : undefined;
  const meta = {
    id: 'stsm_' + videoId,
    type: 'movie',
    name: String(snippet.title || 'Vídeo do YouTube').trim().replace(/ +/g, ' '),
    posterShape: 'landscape'
  };
  if (poster) {
    meta.poster = poster;
    meta.background = poster;
  }
  if (typeof snippet.description === 'string' && snippet.description.trim()) {
    meta.description = snippet.description.slice(0, 5000);
  }
  if (releaseInfo) meta.releaseInfo = releaseInfo;
  if (typeof video.contentDetails?.duration === 'string') {
    const runtime = formatDuration(video.contentDetails.duration);
    if (runtime) meta.runtime = runtime;
  }
  return meta;
}

function createYouTubeClient({
  apiKey = process.env.YOUTUBE_API_KEY,
  region = process.env.YOUTUBE_REGION || 'PT',
  language = process.env.YOUTUBE_LANGUAGE || 'pt',
  fetchImpl = globalThis.fetch,
  timeoutMs = 10000
} = {}) {
  async function request(resource, params) {
    if (!apiKey) throw new YouTubeApiError('YOUTUBE_API_KEY não está configurada no servidor.', 503);
    if (typeof fetchImpl !== 'function') throw new YouTubeApiError('Este runtime Node.js não disponibiliza fetch.', 500);
    const url = new URL(API_BASE + '/' + resource);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    }
    // A chave só é enviada na chamada HTTPS e nunca é registada nos logs.
    url.searchParams.set('key', apiKey);

    let response;
    try {
      response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
        throw new YouTubeApiError('A API do YouTube demorou demasiado tempo a responder.', 504);
      }
      throw new YouTubeApiError('Não foi possível contactar a API do YouTube.', 502);
    }
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new YouTubeApiError('A API do YouTube devolveu uma resposta inválida.', 502);
    }
    if (!response.ok) {
      const message = payload?.error?.message || 'HTTP ' + response.status;
      throw new YouTubeApiError('YouTube Data API: ' + message, response.status === 403 ? 503 : 502);
    }
    return payload;
  }

  return {
    async listPopular({ categoryId = '0', pageToken } = {}) {
      const payload = await request('videos', {
        part: 'snippet,contentDetails',
        chart: 'mostPopular',
        regionCode: region,
        videoCategoryId: categoryId,
        maxResults: 20,
        pageToken
      });
      return { items: payload.items || [], nextPageToken: payload.nextPageToken || null };
    },
    async searchVideos({ query, pageToken } = {}) {
      const payload = await request('search', {
        part: 'snippet',
        type: 'video',
        q: query,
        regionCode: region,
        relevanceLanguage: language,
        safeSearch: 'moderate',
        maxResults: 20,
        pageToken
      });
      return { items: payload.items || [], nextPageToken: payload.nextPageToken || null };
    },
    async getVideo(videoId) {
      const payload = await request('videos', {
        part: 'snippet,contentDetails,statistics',
        id: videoId
      });
      return payload.items?.[0] || null;
    }
  };
}

module.exports = {
  API_BASE,
  VIDEO_ID_PATTERN,
  YouTubeApiError,
  createYouTubeClient,
  formatDuration,
  pickThumbnail,
  toStremioMeta,
  youtubeIdFromAddonId
};