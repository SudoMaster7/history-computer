# Voltar ao último checkpoint quando os corações acabam, e errar no chefão custar coração

- **Data:** 2026-12-05
- **Autor:** agente (Claude Opus 5.5) a pedido de Leticia
- **Tipo:** regra de jogo

## O que mudou

- `src/core/stage.ts` — `hurt` sem coração chama `checkpointRestart`: volta ao último
  checkpoint com os corações cheios, guarda portões, fragmentos, placas e baterias, recoloca os
  inimigos e garante pelo menos a munição do começo da fase. Antes, criava uma corrida nova do
  zero (`initialRun`).
- `src/data/ui.pt-BR.json` — aviso `stage.restart`: "Os corações acabaram: de volta ao último
  checkpoint."
- `src/core/stage.test.ts` — o teste "sem coração, a fase recomeça do zero" virou dois testes da
  regra nova.
- `DECISIONS.md` — D91, que revoga o trecho da D74.
- `src/core/constants.ts` — `BOSS.BLOCK_MIN_EFFICIENCY` de 0,5 para 1 (D92): no chefão, só
  neutraliza o ataque quem responde o micro-desafio sem erro.
- `src/core/boss.test.ts` — teste novo: um erro custa coração e não dá dano no BUG.
- `tests/contract/api-surface.test.ts` — o contrato `BLOCK_MIN_EFFICIENCY <= MISTAKE_FLOOR`
  virou "resposta perfeita neutraliza" e "resposta com um erro não neutraliza" (motivo abaixo).
- `DECISIONS.md` — D92.

## Por que

Pedidos da Leticia: "o checkpoint não tá funcionando para voltar depois que morre" e "no boss
final mesmo errando tá gerando dano nele e não em mim". O checkpoint
só valia para queda em buraco ou espinho; perder o último coração jogava o jogador de volta à
partida e desfazia os portões já abertos.

## O que isso quebra

A regra da D74 "sem coração, a fase recomeça do início" deixa de valer (revogada pela D91).
`restarts` continua contando as vezes que os corações acabaram, e o contrato de progressão
continua exigindo 0 do robô de referência. O botão de reiniciar da pausa não mudou. O save não
muda.

**Contrato alterado:** `api-surface.test.ts` exigia `BOSS.BLOCK_MIN_EFFICIENCY <=
SCORING.MISTAKE_FLOOR`. Como a eficiência nunca fica abaixo do piso, isso garantia que toda
resposta terminada neutralizasse o ataque, que é o defeito relatado. O contrato agora trava as
duas coisas que importam: resposta perfeita neutraliza (o chefão é vencível; o contrato de
progressão continua vencendo a luta) e resposta com um erro não neutraliza. Errar no chefão
passa a custar coração (D92).

## Decisoes que tomei sozinho

- Inimigos voltam ao lugar na volta ao checkpoint (como no Mario); portões, fragmentos e
  baterias já pegas ficam.
- A munição volta a pelo menos a do começo da fase na dificuldade escolhida.

## Como conferir

```bash
npm run ci
npm run test:e2e
```

No jogo: passe de um checkpoint (bandeira), perca todos os corações e veja o Bit voltar à
bandeira com os corações cheios e o portão de antes ainda aberto. No chefão, erre um toque no
micro-desafio: o Bit perde um coração e a vida do BUG não muda.

## Verificacao

- [x] `npm run ci` passou (lint, tipos, testes com cobertura, build)
- [x] `npm run test:e2e` passou
- [x] Os testes de contrato em `tests/contract/` continuam verdes **sem eu
      ter afrouxado nenhum deles**
- [x] Se mexi em `tests/contract/`, expliquei acima por que o contrato antigo
      estava errado (explicado em "O que isso quebra")
