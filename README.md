# StremioSmartTubeAddon

> **Projeto B de 2: add-on independente para Stremio.**
>
> Este repositório é exclusivamente dedicado a recriar, dentro do Stremio, uma experiência inspirada no SmartTube através de um add-on independente. Não é a aplicação Android que encaminha links para o SmartTube oficial.

## Objetivo

Desenvolver um add-on Stremio autónomo com catálogo, descoberta, pesquisa, metadados e experiência de navegação focada em conteúdos YouTube, procurando aproximar a organização e utilização da experiência SmartTube dentro das capacidades suportadas pelo ecossistema Stremio.

## Limites e distinção importante

- Este projeto **não** abre nem depende da aplicação SmartTube oficial.
- Não reutiliza o player, a interface ou componentes internos proprietários do SmartTube.
- A reprodução será implementada apenas com recursos e formatos autorizados pelo protocolo Stremio e fontes públicas/autorizadas.
- Não promete controlar o player interno do Stremio para se comportar como SmartTube. As capacidades reais de catálogo, metadados e reprodução serão validadas no cliente Stremio.
- Não extrai, descarrega, reempacota nem redistribui conteúdo ou APKs SmartTube.

## Projeto complementar separado

A aplicação Android que recebe URLs YouTube e abre o SmartTube original está noutro repositório:

**[wendalllaire/StremioSmartTubeTV](https://github.com/wendalllaire/StremioSmartTubeTV)**

Esse projeto tem Android/Java/Gradle, `ACTION_VIEW`, `UriRouter` e APK. Esses componentes não pertencem a este add-on.

## Organização prevista

- Serviço add-on compatível com o protocolo Stremio.
- Manifesto do add-on e recursos de catálogo/metadados/streams suportados.
- Adaptadores para fontes públicas e autorizadas.
- Testes unitários, testes de contrato do protocolo e testes de integração.
- CI e releases próprios, independentes do projeto Android.

A stack concreta será escolhida e documentada com base nos requisitos do add-on. Não assumir dependências, APIs privadas ou métodos de extração não autorizados.

## Regras anti-mistura

Consultar [PROJECTS.md](PROJECTS.md) antes de qualquer alteração. Issues, branches, workflows, releases e artefactos deste add-on devem permanecer neste repositório.

## Estado

Repositório criado para receber a implementação do add-on. A documentação de separação está estabelecida; funcionalidades e testes serão adicionados e reportados apenas depois de implementados e executados.

## Referências

- [Stremio Add-on SDK](https://github.com/Stremio/stremio-addon-sdk)
- [Stremio Add-on Protocol](https://stremio.github.io/stremio-addon-sdk/protocol.html)
