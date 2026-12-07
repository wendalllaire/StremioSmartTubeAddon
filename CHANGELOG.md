# Changelog

## 1.2.0 - 2026-12-07

- Novo SmartTube Discovery Player em /player/{videoId}, baseado na YouTube IFrame Player API oficial.
- Controlos adicionais para reproduzir/pausar, saltar 10 segundos, procurar na linha temporal, volume, silêncio e velocidade suportada pelo vídeo.
- Ajuste do tamanho das legendas quando a API o expõe; escolha de faixa continua nos controlos nativos CC do YouTube.
- Terceira opção de reprodução no Stremio para abrir o leitor web do add-on.
- CSP restritiva, validação do ID e testes de integração HTTP do leitor.

## 1.1.0 - 2026-12-07

- Cada vídeo passa a disponibilizar o leitor YouTube integrado do Stremio e uma opção para abrir a página oficial do YouTube.
- A página oficial dá acesso aos controlos de qualidade, áudio e legendas disponibilizados pelo YouTube.
- Documentados os limites do add-on relativamente aos controlos do leitor e ao sufixo de tipo de catálogo gerado pelo Stremio.

## 1.0.0 - 2026-12-06

- Primeira versão funcional do add-on independente.
- Catálogos populares por região/categoria e pesquisa YouTube.
- Handlers de metadados e stream Stremio usando yt_id.
- Servidor HTTP, manifesto, página de instalação, CORS e health check.
- Testes automatizados e CI.
- Configuração Render com chave YouTube fornecida pelo operador.