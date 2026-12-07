'use strict';

const { VIDEO_ID_PATTERN } = require('./youtube');

function renderPlayerPage(videoId) {
  if (typeof videoId !== 'string' || !VIDEO_ID_PATTERN.test(videoId)) return null;

  const watchUrl = 'https://www.youtube.com/watch?v=' + videoId;
  return String.raw\`<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#10131a">
  <title>SmartTube Discovery Player</title>
  <style>
    :root{color-scheme:dark;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#10131a;color:#eef2f8}
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% -20%,#26364b 0,#10131a 55%);padding:clamp(12px,3vw,32px)}
    main{width:min(1100px,100%);margin:0 auto}
    header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 18px}
    .brand{font-size:clamp(18px,4vw,25px);font-weight:750;letter-spacing:-.4px}
    .brand span{color:#ff6666}
    .subtitle{color:#9eabba;font-size:13px;margin-top:3px}
    .link{color:#ffb5b5;text-decoration:none;font-size:14px;font-weight:650}
    .player-shell{background:#05070a;border:1px solid #293443;border-radius:16px;overflow:hidden;box-shadow:0 18px 55px #0006}
    .video-frame{width:100%;aspect-ratio:16/9;min-height:200px;background:#000}
    .video-frame iframe{display:block;width:100%;height:100%;border:0}
    .status{padding:10px 14px;background:#151e29;color:#aebdce;font-size:13px;min-height:38px}
    .control-panel{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-top:14px}
    .control{background:#182230;border:1px solid #2b3a4b;border-radius:13px;padding:13px;min-width:0}
    .control h2{font-size:13px;color:#c5d0dc;margin:0 0 11px;font-weight:700}
    .transport{grid-column:span 5}
    .speed{grid-column:span 3}
    .volume{grid-column:span 4}
    .seek{grid-column:1/-1}
    .captions{grid-column:span 6}
    .quality{grid-column:span 6}
    .buttons{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    button,select{font:inherit;color:#f4f6fa;background:#263548;border:1px solid #40536a;border-radius:9px;padding:9px 12px;min-height:40px}
    button{cursor:pointer}
    button:disabled,select:disabled,input:disabled{opacity:.45;cursor:not-allowed}
    button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid #ff7777;outline-offset:2px}
    select{width:100%}
    input[type=range]{width:100%;accent-color:#ff6262}
    .range-label{display:flex;justify-content:space-between;gap:10px;color:#aebdce;font-size:12px;margin-top:8px}
    .seek-row{display:flex;align-items:center;gap:12px}
    .seek-row input{min-width:0;flex:1}
    .help{margin:10px 0 0;color:#9eabba;font-size:12px;line-height:1.55}
    .small-link{display:inline-block;margin-top:8px;color:#ffb5b5;font-size:13px;font-weight:650;text-decoration:none}
    footer{margin:16px 2px 0;color:#8593a4;font-size:12px;line-height:1.55}
    @media(max-width:720px){.transport{grid-column:span 7}.speed{grid-column:span 5}.volume{grid-column:1/-1}.captions,.quality{grid-column:1/-1}}
    @media(max-width:420px){body{padding:10px}.control-panel{gap:8px}.control{padding:11px}.transport{grid-column:1/-1}.speed{grid-column:span 5}.volume{grid-column:span 7}.seek-row{gap:7px}.seek-row output{font-size:11px}}
  </style>
</head>
<body>
<main>
  <header>
    <div>
      <div class="brand">SmartTube <span>Discovery</span></div>
      <div class="subtitle">Leitor web com controlos adicionais</div>
    </div>
    <a class="link" href="\${watchUrl}" target="_blank" rel="noopener noreferrer">Abrir no YouTube ↗</a>
  </header>

  <section class="player-shell" aria-label="Leitor YouTube">
    <div class="video-frame"><iframe id="yt-player"
      src="https://www.youtube.com/embed/\${videoId}?enablejsapi=1&amp;controls=1&amp;fs=1&amp;playsinline=1&amp;rel=0&amp;hl=pt&amp;cc_lang_pref=pt&amp;origin="
      title="Vídeo do YouTube"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen></iframe></div>
    <div class="status" id="status" role="status" aria-live="polite">A iniciar o leitor YouTube…</div>
  </section>

  <section class="control-panel" aria-label="Controlos adicionais">
    <div class="control transport">
      <h2>Reprodução</h2>
      <div class="buttons">
        <button id="back" type="button" disabled aria-label="Retroceder 10 segundos">−10 s</button>
        <button id="play" type="button" disabled>Reproduzir</button>
        <button id="forward" type="button" disabled aria-label="Avançar 10 segundos">+10 s</button>
      </div>
      <p class="help">O vídeo mantém também os controlos originais do YouTube dentro do leitor.</p>
    </div>

    <div class="control speed">
      <h2>Velocidade</h2>
      <select id="rate" disabled aria-label="Velocidade de reprodução"><option>1×</option></select>
      <p class="help">Só aparecem velocidades suportadas pelo vídeo.</p>
    </div>

    <div class="control volume">
      <h2>Volume</h2>
      <div class="buttons"><button id="mute" type="button" disabled>Silenciar</button><span id="volume-value" class="help">100%</span></div>
      <input id="volume" type="range" min="0" max="100" step="1" value="100" disabled aria-label="Volume">
    </div>

    <div class="control seek">
      <h2>Posição no vídeo</h2>
      <div class="seek-row">
        <output id="current">0:00</output>
        <input id="progress" type="range" min="0" max="1000" step="1" value="0" disabled aria-label="Posição da reprodução">
        <output id="duration">0:00</output>
      </div>
    </div>

    <div class="control captions">
      <h2>Legendas</h2>
      <div class="buttons">
        <button id="caption-smaller" type="button" disabled>A−</button>
        <button id="caption-larger" type="button" disabled>A+</button>
      </div>
      <p class="help" id="caption-help">Ativa e escolhe a faixa no botão CC do próprio leitor. Os botões A− e A+ ajustam o tamanho quando o YouTube disponibiliza esse controlo.</p>
    </div>

    <div class="control quality">
      <h2>Qualidade e faixa de áudio</h2>
      <p class="help">A qualidade e a faixa de áudio são escolhidas no menu ⚙ do leitor YouTube, quando o vídeo as disponibiliza. A API oficial não permite forçar estas opções externamente.</p>
      <a class="small-link" href="\${watchUrl}" target="_blank" rel="noopener noreferrer">Abrir todos os controlos no YouTube ↗</a>
    </div>
  </section>

  <footer>
    A reprodução é fornecida pelo YouTube. Alguns vídeos podem impedir a incorporação ou não disponibilizar legendas, velocidades ou faixas de áudio alternativas. O SmartTube Discovery não extrai nem descarrega streams.
  </footer>
</main>

<script>
(function(){
  'use strict';
  var VIDEO_ID = '\${videoId}';
  var player = null;
  var ready = false;
  var captionSize = 0;
  var captionSizeAvailable = false;
  var draggingProgress = false;

  var el = function(id){ return document.getElementById(id); };
  var status = function(message){ el('status').textContent = message; };
  var formatTime = function(value){
    var seconds = Math.max(0, Math.floor(Number(value) || 0));
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.floor((seconds % 3600) / 60);
    var rest = seconds % 60;
    if (hours) return hours + ':' + String(minutes).padStart(2,'0') + ':' + String(rest).padStart(2,'0');
    return minutes + ':' + String(rest).padStart(2,'0');
  };
  var enable = function(){
    ready = true;
    ['back','play','forward','rate','mute','volume','progress'].forEach(function(id){el(id).disabled=false;});
    syncRates();
    syncCaptionSize();
    status('Leitor pronto. Usa os controlos do vídeo e os controlos adicionais abaixo.');
    updateProgress();
  };
  var syncRates = function(){
    if(!ready || !player || typeof player.getAvailablePlaybackRates !== 'function') return;
    var current = 1;
    try{ current = player.getPlaybackRate() || 1; }catch(_){}
    var rates = [1];
    try{ rates = player.getAvailablePlaybackRates() || [1]; }catch(_){}
    var select = el('rate');
    select.innerHTML = '';
    rates.forEach(function(rate){
      var option = document.createElement('option');
      option.value = String(rate);
      option.textContent = String(rate).replace(/\\.0$/,'') + '×';
      select.appendChild(option);
    });
    select.value = String(current);
    select.disabled = rates.length <= 1;
  };
  var syncCaptionSize = function(){
    if(!ready || !player || typeof player.getOptions !== 'function') return;
    try{
      var options = player.getOptions('captions') || [];
      captionSizeAvailable = options.indexOf('fontSize') !== -1;
      if(captionSizeAvailable){
        captionSize = Number(player.getOption('captions','fontSize')) || 0;
        el('caption-smaller').disabled = captionSize <= -1;
        el('caption-larger').disabled = captionSize >= 3;
        el('caption-help').textContent = 'Tamanho atual: ' + captionSize + ' (−1 a 3). Usa CC no leitor para ativar ou escolher o idioma.';
      }else{
        el('caption-smaller').disabled = true;
        el('caption-larger').disabled = true;
        el('caption-help').textContent = 'Este vídeo/leitor não expôs o ajuste de tamanho. Usa o botão CC e as definições nativas do YouTube.';
      }
    }catch(_){
      captionSizeAvailable = false;
      el('caption-smaller').disabled = true;
      el('caption-larger').disabled = true;
    }
  };
  var updateProgress = function(){
    if(!ready || !player) return;
    try{
      var current = player.getCurrentTime() || 0;
      var duration = player.getDuration() || 0;
      el('current').textContent = formatTime(current);
      el('duration').textContent = formatTime(duration);
      if(!draggingProgress && duration > 0) el('progress').value = String(Math.round(current / duration * 1000));
      el('progress').disabled = duration <= 0;
      var state = player.getPlayerState();
      if(state === YT.PlayerState.PLAYING) el('play').textContent = 'Pausa';
      else el('play').textContent = 'Reproduzir';
    }catch(_){}
  };
  var seekBy = function(delta){
    if(!ready) return;
    try{ player.seekTo(Math.max(0, player.getCurrentTime() + delta), true); updateProgress(); }catch(_){}
  };
  var setCaptionSize = function(delta){
    if(!captionSizeAvailable || !player) return;
    captionSize = Math.max(-1, Math.min(3, captionSize + delta));
    try{
      player.setOption('captions','fontSize',captionSize);
      syncCaptionSize();
    }catch(_){ status('Não foi possível alterar o tamanho das legendas neste vídeo.'); }
  };

  el('back').addEventListener('click',function(){seekBy(-10);});
  el('forward').addEventListener('click',function(){seekBy(10);});
  el('play').addEventListener('click',function(){
    if(!ready) return;
    if(player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  });
  el('rate').addEventListener('change',function(){
    if(ready) player.setPlaybackRate(Number(el('rate').value));
  });
  el('volume').addEventListener('input',function(){
    if(!ready) return;
    var value = Number(el('volume').value);
    player.setVolume(value);
    if(value > 0 && player.isMuted()) player.unMute();
    el('volume-value').textContent = value + '%';
    el('mute').textContent = value === 0 ? 'Sem som' : 'Silenciar';
  });
  el('mute').addEventListener('click',function(){
    if(!ready) return;
    if(player.isMuted()){ player.unMute(); el('mute').textContent='Silenciar'; }
    else{ player.mute(); el('mute').textContent='Com som'; }
  });
  el('progress').addEventListener('input',function(){draggingProgress=true;});
  el('progress').addEventListener('change',function(){
    if(!ready) return;
    var duration = player.getDuration() || 0;
    if(duration > 0) player.seekTo(duration * Number(el('progress').value) / 1000,true);
    draggingProgress=false;
    updateProgress();
  });
  el('caption-smaller').addEventListener('click',function(){setCaptionSize(-1);});
  el('caption-larger').addEventListener('click',function(){setCaptionSize(1);});

  window.onYouTubeIframeAPIReady = function(){
    var iframe = el('yt-player');
    var url = new URL(iframe.src);
    url.searchParams.set('origin',window.location.origin);
    iframe.src = url.toString();
    player = new YT.Player('yt-player',{
      events:{
        onReady:enable,
        onStateChange:updateProgress,
        onPlaybackRateChange:function(event){el('rate').value=String(event.data);},
        onApiChange:syncCaptionSize,
        onError:function(event){
          var messages = {
            2:'O identificador do vídeo é inválido.',
            5:'O vídeo não pode ser reproduzido neste leitor HTML5.',
            100:'O vídeo foi removido, está privado ou não está disponível.',
            101:'O proprietário não permite a reprodução incorporada.',
            150:'O proprietário não permite a reprodução incorporada.',
            153:'O YouTube não recebeu a identificação necessária do site de origem.'
          };
          status(messages[event.data] || 'O YouTube devolveu um erro de reprodução (' + event.data + ').');
        }
      }
    });
  };

  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.async = true;
  document.head.appendChild(tag);
  window.setInterval(updateProgress,500);
})();
</script>
</body>
</html>\`;
}

module.exports = { renderPlayerPage };