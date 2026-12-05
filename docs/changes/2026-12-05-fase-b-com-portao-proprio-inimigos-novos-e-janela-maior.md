# Dar portão próprio à fase B, dois inimigos novos e uma janela de jogo maior

- **Data:** 2026-12-05
- **Autor:** agente (Claude Opus 5.5) a pedido de Leticia
- **Tipo:** regra de jogo

## O que mudou

- `src/core/gadgets.ts` — seis portões novos em rodadas (`loop`, `truth`, `decode`, `packets`,
  `password`, `label`) e as funções `logicOutput`, `loopTimes`, `passwordStrength`,
  `strongestPassword`. `isVirus` aceita também o portão de carimbo.
- `src/core/stage.ts` + `src/core/constants.ts` — inimigos `charger` (`c`) e `bomber` (`b`), com
  as constantes `CHARGER_SPEED`, `CHARGE_PX`, `BOMBER_SPEED`, `BOMBER_BOB`, `BOMB_ALIGN_PX`,
  `BOMB_SPEED`, `BOMB_PERIOD`. A bomba é um tiro inimigo que cai (`vx = 0`).
- `tools/make-stages.py` → `src/data/stages.json`, `src/data/stages.pt-BR.json` — fases B com os
  portões novos e placas novas; elenco da D89 com oito inimigos; 6-B sem programas andando.
- `src/ui/GatePanel.tsx`, `src/data/ui.pt-BR.json`, `src/styles/stage.css` — painel e textos
  dos seis portões novos.
- `src/ui/stageArt.ts` — arte da investida, do bombardeiro e da bomba; fundo animado por era;
  janela 10×10 tiles (era 12×8, sem as duas linhas de cima).
- `src/styles/stage.css`, `src/styles/pixel.css` — janela quadrada e botões de controle mais
  baixos.
- `src/ui/MenuBanner.tsx` — os dois inimigos novos na faixa do menu.
- Correções pedidas depois de jogar ("o andar do boneco está estranho e a tela corta os
  botões"): `cameraX` em `stageArt.ts` passou a descontar um deslocamento inteiro do Bit já
  arredondado (com 10 colunas, `VIEW_W / 3` dá 53,33 px, e arredondar câmera e boneco em
  separado fazia o Bit tremer um pixel ao andar); a janela da fase passou a usar só a altura
  que sobra (`flex: 1 1 0`) e os botões ganharam altura garantida (`clamp(64px, 13dvh,
  132px)`), então em tela baixa a fase encolhe em vez de cortar os botões. Conferido em
  390×844, 390×640 e 500×720: nenhum botão fora da tela.
- `tests/contract/content.test.ts` — o portão esperado passa a ser por fase (A e B).
- `tests/contract/api-surface.test.ts` — nomes novos acrescentados (nenhum removido).
- `src/core/gadgets.test.ts`, `src/core/stage.test.ts`, `tests/e2e/smoke.spec.ts` — testes novos.
- `DECISIONS.md` — D90.

## Por que

Pedido da Leticia: "preciso que tenha novos inimigos e fases mais vivas, puzzles diferentes para
não repetir na segunda da era" e "se necessário pode diminuir os botões um pouco para ganhar
tela de jogo".

## O que isso quebra

- **Contrato de conteúdo mudou de propósito:** antes cada era tinha um só tipo de portão; agora
  a fase B tem de usar o portão novo da era. O contrato continua estrito (exige o tipo exato por
  fase); a mudança é o pedido desta iteração.
- A 6-B não tem mais programas andando na fase (o detector de tiro ficou só na 6-A).
- A janela da fase mostra 10 colunas em vez de 12: o jogador vê um pouco menos à frente, com
  pixel maior. Quem tinha `VIEW_W`/`VIEW_H` em conta precisa rever.
- O save não muda.

## Decisoes que tomei sozinho

- Qual portão novo em cada era, e o conteúdo de cada um (D90).
- A conta de força de senha: comprimento até 16 e 4 pontos por tipo de caractere.
- Investida e bombardeiro como os inimigos novos, e onde entram no elenco (4-A e 4-B).
- Janela quadrada 10×10 em vez de só encolher os botões: a janela antiga era limitada pela
  largura do celular, e botão menor sozinho só deixava um vão vazio.

## Como conferir

```bash
npm run stages
npm run ci
npm run test:e2e
```

No jogo (modo desenvolvedor → Piloto automático), cada fase B para num portão diferente do da
fase A da mesma era.

## Verificacao

- [x] `npm run ci` passou (lint, tipos, testes com cobertura, build)
- [x] `npm run test:e2e` passou
- [x] Os testes de contrato em `tests/contract/` continuam verdes **sem eu
      ter afrouxado nenhum deles**
- [x] Se mexi em `tests/contract/`, expliquei acima por que o contrato antigo
      estava errado
