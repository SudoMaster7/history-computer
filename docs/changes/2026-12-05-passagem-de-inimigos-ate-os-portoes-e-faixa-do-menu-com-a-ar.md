# Encher a passagem até os portões e refazer a faixa do menu

- **Data:** 2026-12-05
- **Autor:** agente (Claude Opus 5.5) a pedido de Leticia
- **Tipo:** conteudo

## O que mudou

- `tools/make-stages.py` — elenco de inimigos por fase (`ROSTER`, `CROWD`) e o trecho
  `passage()`, chamado por `gate()` e antes de cada grupo de programas da Era 6. Na `logica-B`, o
  voador depois da parede de dois blocos andou duas colunas.
- `src/data/stages.json` — regenerado (`npm run stages`). As fases ficaram mais longas
  (187 a 327 colunas) e passaram de 7 inimigos na `mecanica-A` a 18 na `ia-B`.
- `src/ui/stageArt.ts` — exporta o que a faixa do menu precisa: `drawSky` (com largura, altura e
  chão opcionais), `drawGroundDetail`, `drawEnemyArt`, `drawClosedGate`, `drawOpenGate`,
  `drawBatteryArt`. A fase desenha igual a antes.
- `src/ui/MenuBanner.tsx` — refeito com a arte da fase: céu da era, chão, bateria, passagem de
  inimigos do elenco da era com o tiro do Bit, fragmento e a porta única com cortina (D88).
- `DECISIONS.md` — D89.

## Por que

Pedido da Leticia: "melhorar o caminho até as portas aumentando quantidade e variedade de
acordo com as fases; em cada fase salvar os antigos e acrescentar outros inimigos para dar vida
a essa passagem", e atualizar a animação da tela principal com essa estética.

## O que isso quebra

Nada de código. As fases estão mais longas; quem tinha tempo ou referência de colunas anotado
para uma fase precisa conferir de novo. O save não muda (os ids das fases são os mesmos).
`worldArt.drawBang` ficou sem uso (a faixa não mostra mais o terminal com "!"); não apaguei.

## Decisoes que tomei sozinho

- A ordem de chegada dos inimigos e a quantidade por fase (D89).
- Posicionar a passagem antes do checkpoint do portão, para que errar no meio dela volte ao
  checkpoint anterior e não para a frente do portão.
- Na faixa do menu, o elenco é o da fase B da era atual.

## Como conferir

```bash
npm run stages     # imprime as colunas de cada fase
npm run ci
npm run test:e2e
```

Abra o jogo: a faixa da tela inicial mostra inimigos do elenco da era caindo com o tiro do Bit
e o portão abrindo quando ele chega.

## Verificacao

- [x] `npm run ci` passou (lint, tipos, testes com cobertura, build)
- [x] `npm run test:e2e` passou
- [x] Os testes de contrato em `tests/contract/` continuam verdes **sem eu
      ter afrouxado nenhum deles**
- [x] Se mexi em `tests/contract/`, expliquei acima por que o contrato antigo
      estava errado (não mexi)
