# StremioSmartTubeAddon

> **Projeto B de 2: add-on independente para Stremio.** A app Android que abre o SmartTube oficial está separada em [wendalllaire/StremioSmartTubeTV](https://github.com/wendalllaire/StremioSmartTubeTV).

O **SmartTube Discovery** disponibiliza catálogos, pesquisa e metadados de vídeos públicos do YouTube dentro do Stremio, usando a YouTube Data API v3 oficial.

## Funcionalidades

- Vídeos populares por região.
- Categorias: música, gaming, desporto, educação e tecnologia.
- Pesquisa e paginação.
- Metadados dos vídeos.
- Três formas de abrir cada vídeo:
  - **YouTube integrado:** entrega o ID ao leitor YouTube integrado do Stremio (ytId).
  - **SmartTube Discovery Player:** abre um leitor web próprio do add-on, baseado no leitor oficial incorporado do YouTube, com controlos adicionais.
  - **YouTube oficial:** abre a página oficial do vídeo.

## SmartTube Discovery Player

O leitor web está disponível em /player/{videoId} e acrescenta os controlos que a YouTube IFrame Player API suporta:

- Reproduzir e pausar.
- Avançar ou retroceder 10 segundos.
- Procurar qualquer posição através da barra de progresso.
- Alterar o volume e silenciar.
- Escolher a velocidade de reprodução entre os valores que o vídeo suporta.
- Aumentar ou diminuir o tamanho das legendas quando o módulo captions expõe essa opção.
- Manter os controlos nativos do YouTube dentro do próprio vídeo, incluindo CC, definições e ecrã inteiro.

O leitor não sobrepõe botões à imagem nem substitui os controlos oficiais do vídeo. A página tem política CSP restritiva, valida o ID YouTube e envia o parâmetro origin para a API incorporada.

## Qualidade, áudio e legendas: limites reais da API

A API IFrame do YouTube já não permite definir programaticamente a qualidade. As chamadas para setPlaybackQuality e getAvailableQualityLevels deixaram de ser suportadas e setPlaybackQuality é uma operação sem efeito. O YouTube ajusta a qualidade segundo as condições de reprodução. A escolha manual, quando disponível, tem de ser feita no menu de definições do leitor.

A API pública também não expõe métodos para consultar ou selecionar faixas de áudio multilingues. Quando um vídeo disponibiliza faixas alternativas, o utilizador tem de as selecionar manualmente no menu nativo do YouTube. A ligação **YouTube oficial** continua disponível para aceder à experiência completa do site.

O leitor web permite ajustar o tamanho das legendas quando a API expõe essa opção. Para ativar legendas ou escolher idioma/faixa, usa o botão CC e as definições nativas do leitor. O método oficial captions.download da YouTube Data API exige autorização para editar as legendas do vídeo, pelo que o add-on não descarrega nem redistribui legendas de vídeos de terceiros.

Não mostramos seletores fictícios de qualidade, faixas de áudio ou legendas. A disponibilidade varia conforme o vídeo, região, conta, browser e dispositivo.

## Limites de reprodução

O add-on não substitui nem altera a interface do leitor interno do Stremio. O leitor web é aberto como uma opção externa (externalUrl), mas reproduz através do leitor incorporado oficial do YouTube. Alguns vídeos podem impedir a incorporação; nesses casos, usa **YouTube oficial**.

Não extrai URLs de reprodução, descarrega vídeos, contorna DRM nem usa endpoints privados. O add-on não abre nem depende da app SmartTube oficial.

## Nome dos catálogos no Stremio

Os catálogos são declarados como tipo movie porque cada cartão representa um vídeo individual. O Stremio acrescenta automaticamente o tipo de conteúdo ao título apresentado, por exemplo **“YouTube: populares - Filmes”**. Esse sufixo é gerado pela interface do Stremio e não faz parte do nome enviado pelo add-on; o manifesto oficial não define um campo para o remover. Onde o cliente disponibilizar a opção de renomear catálogos, podes alterar o título apresentado nas definições de organização de conteúdo.

Não alterámos o tipo para channel apenas para esconder a palavra “Filmes”, porque isso mudaria a semântica e a apresentação dos vídeos.

## Instalação simples

O add-on é um serviço web, não um APK. Precisa de uma URL pública HTTPS.

### 1. Criar uma chave YouTube

1. Abra o [Google Cloud Console](https://console.cloud.google.com/) e crie/seleccione um projeto.
2. Ative **YouTube Data API v3**.
3. Em Credenciais, crie uma API key e restrinja-a à **YouTube Data API v3**.
4. Não publique a chave no GitHub nem a partilhe em mensagens.

### 2. Publicar no Render

1. Abra o botão abaixo e autentique-se no Render com o GitHub.
2. Escolha **Deploy Blueprint** para este repositório.
3. Quando o Render pedir YOUTUBE_API_KEY, cole a sua chave. Mantenha YOUTUBE_REGION=PT e YOUTUBE_LANGUAGE=pt, ou ajuste-os.
4. Aguarde o estado **Live** e abra o endereço HTTPS atribuído pelo Render.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/wendalllaire/StremioSmartTubeAddon)

Em Render, o add-on usa automaticamente RENDER_EXTERNAL_URL para construir links absolutos do leitor web. Noutro alojamento, define PUBLIC_BASE_URL para o endereço HTTPS público do serviço. Em desenvolvimento local, usa http://localhost:7000.

### 3. Adicionar ao Stremio

1. Na página inicial do serviço Render, toque em **Adicionar ao Stremio**.
2. Confirme a instalação no Stremio.
3. Em alternativa, copie https://SEU-SERVICO.onrender.com/manifest.json, abra o Stremio e use **Add-ons → Install via URL**.

Depois de instalado, procure **YouTube: populares**, **música**, **gaming**, **desporto**, **educação** e **tecnologia**. Para procurar, use **Pesquisar no YouTube**.

## Quota da API

A quota padrão documentada inclui 100 chamadas search.list por dia e 10.000 unidades por dia para a quota geral de métodos. Pesquisa é a operação mais limitada. A utilização da chave e a quota ficam na sua conta Google Cloud.

## Executar localmente

Requer Node.js 22 ou superior.

    npm ci
    cp .env.example .env
    # Edite .env e introduza YOUTUBE_API_KEY
    set -a && . ./.env && set +a
    npm start

Abra http://localhost:7000/manifest.json ou a página http://localhost:7000/. A instalação remota requer HTTPS público.

## Testes

Não é necessária chave API para executar a suíte de testes; as respostas externas são simuladas.

    npm run check
    npm test

A CI executa estas verificações em Node.js 22 sem consumir quota. Como salvaguarda adicional, o comando npm start executa primeiro npm run check e npm test através do prestart; o serviço só arranca se ambos passarem.

## Endpoints

| Endpoint | Função |
|---|---|
| / | Página de instalação |
| /manifest.json | Manifesto Stremio |
| /catalog/movie/{catalogId}.json | Catálogo / pesquisa |
| /meta/movie/stsm_{videoId}.json | Metadados |
| /stream/movie/stsm_{videoId}.json | Opções de reprodução Stremio |
| /player/{videoId} | Leitor web com controlos adicionais |
| /health | Estado do serviço sem expor a chave |

## Privacidade

A chave é lida apenas da variável de ambiente YOUTUBE_API_KEY. Não existe chave no código, manifesto, logs ou repositório. O add-on só consulta dados públicos via HTTPS na API oficial do YouTube e não recolhe dados de contas Google.

## Repositórios separados

- **Projeto B:** [StremioSmartTubeAddon](https://github.com/wendalllaire/StremioSmartTubeAddon)
- **Projeto A:** [StremioSmartTubeTV](https://github.com/wendalllaire/StremioSmartTubeTV)

APK, Android/Java/Gradle e integração com os pacotes SmartTube pertencem apenas ao Projeto A. Serviço Node.js, manifesto, catálogos, leitor web e testes Stremio pertencem apenas a este repositório.

## Referências

- [Stremio Add-on SDK](https://github.com/Stremio/stremio-addon-sdk)
- [Manifesto Stremio](https://stremio.github.io/stremio-addon-sdk/api/responses/manifest.html)
- [Catálogos, pesquisa e paginação](https://stremio.github.io/stremio-addon-sdk/advanced.html)
- [Formato de streams Stremio](https://github.com/Stremio/stremio-addon-sdk/blob/master/docs/api/responses/stream.md)
- [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference)
- [YouTube IFrame API revision history](https://developers.google.com/youtube/iframe_api_revision_history)
- [YouTube embedded player parameters](https://developers.google.com/youtube/player_parameters)
- [YouTube Data API captions.list](https://developers.google.com/youtube/data/reference/rest/v3/captions/list)
- [YouTube Data API captions.download](https://developers.google.com/youtube/data/reference/rest/v3/captions/download)
- [Quota da API](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits)