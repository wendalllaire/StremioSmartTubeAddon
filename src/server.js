'use strict';

const http = require('node:http');
const { manifest } = require('./manifest');
const { createYouTubeClient } = require('./youtube');
const { createHandlers } = require('./addon');
const { renderPlayerPage } = require('./player');

const PLAYER_CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com",
  "style-src 'unsafe-inline'",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "connect-src 'self' https://www.youtube.com https://s.ytimg.com",
  "img-src 'self' https: data:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'"
].join('; ');

function decodePathPart(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

function stripJsonSuffix(value) {
  return typeof value === 'string' && value.toLowerCase().endsWith('.json') ? value.slice(0, -5) : value;
}

function parseExtras(pathParts, searchParams) {
  const extra = {};
  for (const part of pathParts) {
    const clean = stripJsonSuffix(decodePathPart(part));
    if (!clean) continue;
    const params = new URLSearchParams(clean.startsWith('?') ? clean.slice(1) : clean);
    for (const [key, value] of params) extra[key] = value;
  }
  for (const [key, value] of searchParams) extra[key] = value;
  return extra;
}

function sendJson(res, status, body, cacheSeconds = 0) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cacheSeconds ? 'public, max-age=' + cacheSeconds : 'no-store',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
    'x-content-type-options': 'nosniff'
  });
  res.end(JSON.stringify(body));
}

function sendHtml(res, html, options = {}) {
  res.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'content-security-policy': options.contentSecurityPolicy || "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'referrer-policy': options.referrerPolicy || 'no-referrer',
    'x-content-type-options': 'nosniff'
  });
  res.end(html);
}

function createServer({ handlers, apiKeyConfigured = Boolean(process.env.YOUTUBE_API_KEY) } = {}) {
  const activeHandlers = handlers || createHandlers(createYouTubeClient());

  return http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, OPTIONS',
        'access-control-allow-headers': 'Content-Type',
        'access-control-max-age': '86400'
      });
      return res.end();
    }
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });

    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    const parts = url.pathname.split('/').filter(Boolean);

    if (url.pathname === '/health' || url.pathname === '/healthz') {
      return sendJson(res, 200, {
        status: apiKeyConfigured ? 'ok' : 'degraded',
        service: 'stremio-smarttube-addon',
        youtubeApiKeyConfigured: apiKeyConfigured
      }, 30);
    }
    if (url.pathname === '/manifest.json') return sendJson(res, 200, manifest, 300);

    if (parts[0] === 'player' && parts.length === 2) {
      const videoId = decodePathPart(parts[1]);
      const html = renderPlayerPage(videoId);
      if (!html) return sendJson(res, 404, { error: 'Invalid YouTube video ID' });
      return sendHtml(res, html, {
        contentSecurityPolicy: PLAYER_CONTENT_SECURITY_POLICY,
        referrerPolicy: 'strict-origin-when-cross-origin'
      });
    }

    if (url.pathname === '/' || url.pathname === '/index.html') {
      const host = req.headers.host || 'localhost:7000';
      const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted;
      const scheme = isHttps ? 'https' : 'http';
      const manifestUrl = scheme + '://' + host + '/manifest.json';
      const installUrl = 'stremio://' + host + '/manifest.json';
      const keyStatus = apiKeyConfigured ? 'configurada' : 'não configurada';
      const keyHint = apiKeyConfigured ? '' : 'O serviço precisa da variável YOUTUBE_API_KEY para preencher os catálogos.';
      const html = '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>SmartTube Discovery para Stremio</title>' +
        '<style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:8vh auto;padding:0 22px;background:#10131a;color:#edf1f7}' +
        'h1{line-height:1.15}p{color:#c3ccda}.btn{display:inline-block;background:#e53935;color:white;text-decoration:none;padding:13px 20px;border-radius:9px;font-weight:700;margin:10px 0}' +
        '.muted{font-size:.92rem;color:#9eabba}code{overflow-wrap:anywhere;color:#f5c2c2}</style></head><body>' +
        '<h1>SmartTube Discovery</h1><p>Catálogos, pesquisa e metadados de vídeos públicos do YouTube dentro do Stremio.</p>' +
        '<p><a class="btn" href="' + installUrl + '">Adicionar ao Stremio</a></p>' +
        '<p>Manifesto: <code>' + manifestUrl + '</code></p>' +
        '<p class="muted">Estado da API YouTube: ' + keyStatus + '. ' + keyHint + '</p>' +
        '<p class="muted">Cada vídeo oferece o leitor YouTube integrado do Stremio, o SmartTube Discovery Player (com controlos adicionais) e a página oficial do YouTube.</p>' +
        '<p class="muted">Qualidade e faixas de áudio continuam sob controlo do menu nativo do YouTube. O add-on não extrai URLs de reprodução nem altera o leitor interno do Stremio.</p>' +
        '</body></html>';
      return sendHtml(res, html);
    }

    try {
      const resource = parts[0];
      const type = parts[1];
      const id = stripJsonSuffix(decodePathPart(parts[2] || ''));
      if (resource === 'catalog' && type && id) {
        const extra = parseExtras(parts.slice(3), url.searchParams);
        const result = await activeHandlers.catalog({ type, id, extra });
        return sendJson(res, 200, result, 300);
      }
      if ((resource === 'meta' || resource === 'stream') && type && id && parts.length === 3) {
        const result = await activeHandlers[resource]({ type, id });
        return sendJson(res, 200, result, resource === 'meta' ? 600 : 300);
      }
      return sendJson(res, 404, { error: 'Endpoint not found' });
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 502;
      return sendJson(res, status, { error: error?.message || 'Internal server error' });
    }
  });
}

if (require.main === module) {
  const port = Number.parseInt(process.env.PORT || '7000', 10);
  const server = createServer();
  server.listen(port, '0.0.0.0', () => {
    const address = server.address();
    console.log('StremioSmartTubeAddon listening on port ' + address.port);
    console.log('Manifest: http://127.0.0.1:' + address.port + '/manifest.json');
    console.log('YouTube API key configured: ' + Boolean(process.env.YOUTUBE_API_KEY));
  });
}

module.exports = { createServer, parseExtras, stripJsonSuffix, PLAYER_CONTENT_SECURITY_POLICY };