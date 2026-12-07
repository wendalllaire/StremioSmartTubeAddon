# StremioSmartTubeAddon

> **Projeto B de 2: add-on independente para Stremio.** A app Android que abre o SmartTube oficial está separada em [wendalllaire/StremioSmartTubeTV](https://github.com/wendalllaire/StremioSmartTubeTV).

O **SmartTube Discovery** disponibiliza catálogos, pesquisa e metadados de vídeos públicos do YouTube dentro do Stremio, usando a YouTube Data API v3 oficial.

## Funcionalidades

- Vídeos populares por região.
- Categorias: música, gaming, desporto, educação e tecnologia.
- Pesquisa e paginação.
- Metadados dos vídeos.
- Duas formas de abrir cada vídeo:
  - **YouTube integrado:** entrega o ID ao leitor YouTube integrado do Stremio (ytId).
  - **YouTube oficial:** abre a página oficial do vídeo (externalUrl), onde se podem escolher as opções disponibilizadas pelo YouTube.

## Controlos de reprodução: o que é possível

O add-on não implementa nem controla a interface do leitor do Stremio. O protocolo oficial permite entregar um ID YouTube (ytId) para o leitor integrado, ou um externalUrl para abrir uma página web externa.

Assim, a escolha manual de qualidade, faixa de áudio e legendas depende do leitor ou serviço que está efetivamente a reproduzir o vídeo. Para obter os controlos apresentados pelo próprio YouTube, escolha **YouTube oficial** na lista de streams. A disponibilidade de faixas de áudio e legendas varia por vídeo, região, conta e dispositivo.

O add-on não anuncia resoluções falsas nem cria faixas de áudio ou legendas fictícias. Embora o protocolo Stremio aceite objetos de legendas, a YouTube Data API não permite descarregar indiscriminadamente as legendas de vídeos de terceiros: o método oficial captions.download exige permissão para editar as legendas do vídeo. Por isso, o leitor integrado continua a gerir os recursos que o YouTube disponibiliza.

## Limites de reprodução

O add-on não é o SmartTube, não abre nem depende da app SmartTube oficial e não controla o leitor interno do Stremio. Devolve um ID YouTube para o cliente Stremio tratar da reprodução, além da opção de abrir a página oficial do YouTube. O resultado depende da versão e das capacidades do cliente e do dispositivo.

Não extrai URLs de reprodução, descarrega vídeos, contorna DRM nem usa endpoints privados.

## Nome dos catálogos no Stremio

Os catálogos são declarados como tipo movie porque cada cartão representa um vídeo individual. O Stremio acrescenta automaticamente o tipo de conteúdo ao título apresentado, por exemplo **“YouTube: populares - Filmes”**. Esse sufixo é gerado pela interface do Stremio e não faz parte do nome enviado pelo add-on; não existe um campo oficial no manifesto para o ocultar. Renomear a linha nas definições de conteúdo do próprio Stremio pode substituir o título gerado, quando essa opção estiver disponível no cliente utilizado.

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

O Render cria o serviço na sua conta. O endereço final só é atribuído durante o deployment, pelo que ainda não existe uma URL pública de manifesto fixa neste repositório.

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

A CI executa estas verificações em Node.js 22 sem consumir quota.

## Endpoints

| Endpoint | Função |
|---|---|
| / | Página de instalação |
| /manifest.json | Manifesto Stremio |
| /catalog/movie/{catalogId}.json | Catálogo / pesquisa |
| /meta/movie/stsm_{videoId}.json | Metadados |
| /stream/movie/stsm_{videoId}.json | Opções de reprodução Stremio e YouTube oficial |
| /health | Estado do serviço sem expor a chave |

## Privacidade

A chave é lida apenas da variável de ambiente YOUTUBE_API_KEY. Não existe chave no código, manifesto, logs ou repositório. O add-on só consulta dados públicos via HTTPS na API oficial do YouTube e não recolhe dados de contas Google.

## Repositórios separados

- **Projeto B:** [StremioSmartTubeAddon](https://github.com/wendalllaire/StremioSmartTubeAddon)
- **Projeto A:** [StremioSmartTubeTV](https://github.com/wendalllaire/StremioSmartTubeTV)

APK, Android/Java/Gradle e integração com os pacotes SmartTube pertencem apenas ao Projeto A. Serviço Node.js, manifesto, catálogos e testes Stremio pertencem apenas a este repositório.

## Referências

- [Stremio Add-on SDK](https://github.com/Stremio/stremio-addon-sdk)
- [Manifesto Stremio](https://stremio.github.io/stremio-addon-sdk/api/responses/manifest.html)
- [Catálogos, pesquisa e paginação](https://stremio.github.io/stremio-addon-sdk/advanced.html)
- [Formato de streams Stremio](https://github.com/Stremio/stremio-addon-sdk/blob/master/docs/api/responses/stream.md)
- [YouTube Data API search.list](https://developers.google.com/youtube/v3/docs/search/list)
- [YouTube Data API videos.list](https://developers.google.com/youtube/v3/docs/videos/list)
- [YouTube Data API captions.list](https://developers.google.com/youtube/data/reference/rest/v3/captions/list)
- [YouTube Data API captions.download](https://developers.google.com/youtube/data/reference/rest/v3/captions/download)
- [Quota da API](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits)