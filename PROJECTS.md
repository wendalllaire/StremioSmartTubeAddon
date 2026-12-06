# Mapa dos projetos Stremio + SmartTube

Este documento define a separação obrigatória entre os dois produtos.

## Projeto A: StremioSmartTubeTV

- **Repositório:** https://github.com/wendalllaire/StremioSmartTubeTV
- **Tipo:** aplicação Android nativa para Android TV / TV Box.
- **Objetivo:** receber links públicos do YouTube enviados pelo Stremio e abrir esses links na aplicação SmartTube oficial.
- **Reprodução:** usa o player original do SmartTube. Não implementa um player próprio.
- **Tecnologias/artefactos:** Android, Java/Gradle, AndroidManifest, APK, testes Android e workflow Android CI.

## Projeto B: StremioSmartTubeAddon (este repositório)

- **Repositório:** https://github.com/wendalllaire/StremioSmartTubeAddon
- **Tipo:** add-on independente do Stremio, servido por HTTP/HTTPS.
- **Objetivo:** recriar a experiência de navegação e descoberta inspirada no SmartTube dentro do Stremio.
- **Funcionalidades implementadas:** catálogos YouTube por categoria, pesquisa, paginação, metadados, endpoint de stream `yt_id::...`, página de instalação e health check.
- **Tecnologias/artefactos:** Node.js 22+, protocolo Stremio, YouTube Data API v3, Render Blueprint, testes Node.js e CI própria.
- **Configuração:** a instância alojada precisa de uma variável secreta `YOUTUBE_API_KEY`, criada pelo operador no Google Cloud.
- **Reprodução:** entrega o identificador YouTube ao cliente Stremio; não depende nem invoca SmartTube oficial e não controla o player interno.

## Regras anti-mistura

1. Nunca implementar os dois produtos no mesmo repositório.
2. Nunca criar branches do Projeto A dentro deste repositório, nem branches do Projeto B no repositório Android.
3. Nunca adicionar código Android encaminhador, Manifest Android, testes Android ou APK a este repositório.
4. Nunca adicionar o serviço/add-on Stremio, catálogo, manifesto ou workflows Node ao repositório Android.
5. Cada projeto tem issues, branches, workflows, releases e artefactos próprios.
6. Antes de qualquer alteração, confirmar o nome do repositório e ler este mapa. Se a tarefa mencionar abrir SmartTube oficial, trabalhar no Projeto A. Se mencionar add-on independente, trabalhar exclusivamente no Projeto B.
7. Um APK só pertence ao Projeto A. Este add-on deve ser publicado como serviço Stremio, não como APK Android.