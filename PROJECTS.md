# Mapa dos projetos Stremio + SmartTube

Este documento define a separação obrigatória entre os dois produtos.

## Projeto A: StremioSmartTubeTV

- **Repositório:** https://github.com/wendalllaire/StremioSmartTubeTV
- **Tipo:** aplicação Android nativa para Android TV / TV Box.
- **Objetivo:** receber links públicos do YouTube enviados pelo Stremio e abrir esses links na aplicação SmartTube oficial.
- **Reprodução:** usa o player original do SmartTube. Não implementa um player próprio.
- **Tecnologias/artefactos:** Android, Java/Gradle, AndroidManifest, APK, testes Android e workflow Android CI.
- **Palavras-chave:** `ACTION_VIEW`, `UriRouter`, `org.smarttube.stable`, `org.smarttube.beta`, APK.

## Projeto B: StremioSmartTubeAddon (este repositório)

- **Repositório:** https://github.com/wendalllaire/StremioSmartTubeAddon
- **Tipo:** add-on independente do Stremio.
- **Objetivo:** recriar a experiência de navegação e descoberta inspirada no SmartTube dentro do Stremio.
- **Reprodução:** deve usar apenas capacidades autorizadas do protocolo e do cliente Stremio. Não depende nem invoca o player SmartTube oficial.
- **Tecnologias/artefactos previstos:** Stremio Addon SDK, serviço do add-on, catálogo/metadados/recursos suportados pelo protocolo, testes próprios e pipeline próprio.
- **Palavras-chave:** Stremio Addon SDK, manifest, catalog, meta, stream, serviço add-on.

## Regras anti-mistura

1. Nunca implementar os dois produtos no mesmo repositório.
2. Nunca criar branches do Projeto A dentro deste repositório, nem branches do Projeto B no repositório Android.
3. Nunca adicionar código Android encaminhador, Manifest Android, testes Android ou APK a este repositório.
4. Nunca adicionar o serviço/add-on Stremio, catálogo, manifesto ou workflows Node ao repositório Android.
5. Cada projeto tem issues, milestones, branches, workflows, releases e artefactos próprios.
6. Antes de qualquer alteração, confirmar o nome do repositório e ler este mapa. Se a tarefa mencionar "abrir SmartTube oficial", trabalhar no Projeto A. Se mencionar "recriar SmartTube dentro do Stremio" ou "add-on independente", trabalhar exclusivamente no Projeto B.
7. Não copiar código ou configurações entre projetos sem necessidade técnica demonstrada e documentação explícita.
8. Um APK só pertence ao Projeto A. Este add-on deve ser publicado e testado como add-on/serviço Stremio, não como APK Android, salvo se surgir um componente Android separado e aprovado.

## Nota sobre capacidades

Um add-on Stremio não deve ser descrito como se controlasse automaticamente a aplicação SmartTube ou alterasse o player interno do Stremio. O add-on só pode oferecer recursos suportados pelo protocolo e pelos clientes. Qualquer integração com player externo é uma capacidade separada e deve ser validada em dispositivos reais.
