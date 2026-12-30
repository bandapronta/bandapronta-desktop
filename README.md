# Banda Pronta: programa para Windows

A janela que abre o sistema (`https://app.bandapronta.com.br`) instalado no computador. Não há telas nem regras aqui: tudo vem do sistema, e o que muda lá aparece sozinho. As decisões ficam em `../bandapronta-api/docs/adr` (ADR 0040).

## Rodar

```sh
npm install
node node_modules/electron/install.js
npm start
```

`BANDAPRONTA_ADDRESS=http://localhost:4420/` abre o sistema local. Vale só em desenvolvimento: o programa instalado ignora.

## Testar e gerar o instalador

```sh
npm test
npm run installer
```

O arquivo sai em `release/BandaPronta-Setup.exe`.

## Publicar uma versão

1. Mude `version` em `package.json` e envie para a `main`.
2. Crie a etiqueta `v` com o mesmo número (`v1.0.1`) e envie. O GitHub Actions gera o instalador e publica em Releases.

O site baixa sempre a última versão, e quem já instalou recebe a atualização ao fechar o programa. O instalador ainda não é assinado, então o Windows mostra um aviso na primeira vez.
