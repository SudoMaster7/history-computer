import { useEffect, useRef } from 'react';
import type { EraId } from '@/core/types';
import type { EnemyKind } from '@/core/stage';
import { STAGE } from '@/core/constants';
import { ERAS } from '@/core/powers';
import { drawFragment } from './worldArt';
import {
  drawBatteryArt,
  drawClosedGate,
  drawEnemyArt,
  drawGroundDetail,
  drawOpenGate,
  drawSky,
} from './stageArt';

interface Props {
  era: EraId;
}

/** Tamanho da cena, em tiles. */
const COLS = 15;
const ROWS = 5;
/** Linha em que o Bit corre; o chao fica logo abaixo. */
const PATH_ROW = 3;
/** Coluna da tela onde o Bit fica: a cena passa por ele. */
const BIT_COL = 4;
/** Velocidade da paisagem, em pixels do mapa por segundo. */
const SPEED = 26;
const RES = 3;
const TILE_PX = STAGE.TILE;
/** Quadros e ritmo da corrida do Bit. */
const RUN_FRAMES = 3;
const RUN_FRAME_MS = 110;
/** Intervalo minimo entre dois desenhos da faixa. */
const FRAME_MS = 33;

/** Indices no tileset (ver tools/make-sprites.mjs) e no spritesheet do Bit. */
const SPRITE_SURFACE = 1;
const BIT_ROW_RIGHT = 2;

/**
 * A faixa repete um trecho de fase: bateria, a passagem de inimigos e o portao.
 * Colunas do trecho em que cada coisa fica.
 */
const SEGMENT = 21;
const SLOT_AMMO = 1;
const SLOT_FIRST_ENEMY = 3;
const SLOT_ENEMY_GAP = 3;
const SLOT_FRAGMENT = 15;
const SLOT_GATE = 18;

/**
 * Mesma ordem de chegada dos inimigos que as fases usam (D89, tools/make-stages.py):
 * cada era mostra os que o jogador ja conhece ate a fase B dela.
 */
const ROSTER: readonly EnemyKind[] = [
  'walker',
  'flyer',
  'turret',
  'hopper',
  'armored',
  'dropper',
  'charger',
  'bomber',
];
/** Quantos inimigos cabem na passagem da faixa, era por era. */
const CROWD = [2, 3, 3, 4, 4, 4] as const;

/** Tiro de enfeite: sai quando o inimigo chega a SHOT_FROM px do Bit e acerta em SHOT_HIT. */
const SHOT_FROM = 64;
const SHOT_HIT = 42;
const BURST_PX = 10;
/** O portao abre quando o Bit chega a esta distancia dele. */
const GATE_OPEN_PX = 20;
/** O pingo cai quando o Bit chega perto, como na fase. */
const DROP_FROM = 90;
const DROP_SPAN = 30;

const SHOT_INK = '#141a2e';
const SHOT_COLOR = '#9af3e2';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`nao carregou ${src}`));
    image.src = src;
  });
}

/** Os inimigos que aparecem na faixa da era. */
function rosterOf(era: EraId): readonly EnemyKind[] {
  const index = Math.max(0, ERAS.indexOf(era));
  return ROSTER.slice(0, Math.min(ROSTER.length, index * 2 + 2));
}

/**
 * Faixa de abertura do menu: um trecho da fase da era atual passando de lado,
 * com a mesma arte da fase -- ceu em paralaxe, chao da era, a passagem de
 * inimigos que o Bit derruba a tiro, bateria, fragmento e o portao de uma porta
 * so com a cortina de energia (D88), que abre quando ele chega. Quem abre o
 * jogo ja ve o que vai fazer la dentro.
 *
 * Canvas 2D, como a fase; tudo sai de uma conta sobre a coluna e o relogio, sem
 * sorteio.
 */
export default function MenuBanner({ era }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let alive = true;
    let frame = 0;
    const roster = rosterOf(era);
    const crowd = CROWD[Math.max(0, ERAS.indexOf(era))] ?? CROWD[0];

    Promise.all([loadImage(`/sprites/tiles-${era}.png`), loadImage('/sprites/bit.png')])
      .then(([tiles, bit]) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!alive || !canvas || !ctx) return;
        const size = TILE_PX;
        const width = COLS * size;
        const height = ROWS * size;
        const groundY = (PATH_ROW + 1) * size;
        const pathY = PATH_ROW * size;
        const bitX = BIT_COL * size;
        const bitFront = bitX + size - 3;
        const art = { tiles, bit };

        let last = 0;
        const draw = (now: number): void => {
          // A faixa e enfeite: 30 quadros por segundo bastam e poupam bateria.
          if (now - last < FRAME_MS) {
            frame = requestAnimationFrame(draw);
            return;
          }
          last = now;
          const t = now / 1000;
          const scroll = t * SPEED;
          const first = Math.floor(scroll / size);
          const shift = scroll - first * size;

          ctx.setTransform(RES, 0, 0, RES, 0, 0);
          ctx.imageSmoothingEnabled = false;
          drawSky(ctx, era, scroll, now, width, height, size);

          // Uma coluna a mais que a tela, para a borda direita nunca ficar vazia.
          // Duas passadas: chao e cenario primeiro, inimigos e tiros por cima.
          const actors: Array<() => void> = [];
          for (let i = 0; i <= COLS; i += 1) {
            const column = first + i;
            const x = Math.round(i * size - shift);
            ctx.drawImage(tiles, SPRITE_SURFACE * size, 0, size, size, x, groundY, size, size);
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            ctx.fillRect(x, groundY, size, 1);
            drawGroundDetail(ctx, era, column, x, groundY);

            const segment = Math.floor(column / SEGMENT);
            const slot = column - segment * SEGMENT;

            if (slot === SLOT_GATE) {
              if (x - bitFront > GATE_OPEN_PX) drawClosedGate(ctx, art, x, pathY, now);
              else drawOpenGate(ctx, x, pathY);
            } else if (slot === SLOT_AMMO && x > bitFront) {
              drawBatteryArt(ctx, x + 4, pathY + 3 + Math.round(Math.sin(now / 240) * 1.5));
            } else if (slot === SLOT_FRAGMENT && x > bitFront) {
              const bob = Math.sin(t * 3 + column);
              drawFragment(ctx, x + 4.5, pathY - size + 3 + bob * 1.2, (bob + 1) / 2);
            }

            const k = (slot - SLOT_FIRST_ENEMY) / SLOT_ENEMY_GAP;
            if (Number.isInteger(k) && k >= 0 && k < crowd) {
              // O mais novo da era abre a passagem; os outros giram de trecho em trecho.
              const kind =
                k === 0 ? roster[roster.length - 1]! : roster[(segment + k) % roster.length]!;
              actors.push(() => drawPassage(kind, column, x));
            }
          }

          /** Um inimigo da passagem, o tiro do Bit indo nele e o estouro. */
          function drawPassage(kind: EnemyKind, column: number, x: number): void {
            const d = x - bitFront;
            let y = pathY + (size - STAGE.ENEMY_SIZE);
            const ex = x + (size - STAGE.ENEMY_SIZE) / 2;
            if (kind === 'flyer') y = pathY - 4 + Math.round(Math.sin(now / 300 + column) * 4);
            if (kind === 'bomber')
              y = pathY - size * 2 + Math.round(Math.sin(now / 400 + column) * 2);
            if (kind === 'hopper') y -= Math.round(Math.abs(Math.sin(now / 260 + column)) * 8);
            let hanging = false;
            if (kind === 'dropper') {
              const fall = Math.min(1, Math.max(0, (DROP_FROM - d) / DROP_SPAN));
              hanging = fall === 0;
              y = Math.round(y - size * 2 * (1 - fall));
            }
            if (d > SHOT_HIT) {
              drawEnemyArt(ctx!, kind, era, Math.round(ex), y, now, {
                hanging,
                low: kind === 'hopper' && y >= pathY + (size - STAGE.ENEMY_SIZE) - 1,
              });
            }
            if (d <= SHOT_FROM && d > SHOT_HIT) {
              // O tiro sai do Bit e corrige a altura ate o alvo, como a Mira.
              const p = (SHOT_FROM - d) / (SHOT_FROM - SHOT_HIT);
              const sx = bitFront + (d + (ex - x)) * p;
              const sy = pathY + 6 + (y + 4 - (pathY + 6)) * p;
              ctx!.fillStyle = SHOT_INK;
              ctx!.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 6, 6);
              ctx!.fillStyle = SHOT_COLOR;
              ctx!.fillRect(Math.round(sx), Math.round(sy), 4, 4);
            } else if (d <= SHOT_HIT && d > SHOT_HIT - BURST_PX) {
              const spread = SHOT_HIT - d;
              ctx!.fillStyle = SHOT_COLOR;
              for (let n = 0; n < 4; n += 1) {
                const a = (n / 4) * Math.PI * 2 + Math.PI / 4;
                ctx!.fillRect(
                  Math.round(ex + 5 + Math.cos(a) * spread),
                  Math.round(y + 5 + Math.sin(a) * spread),
                  2,
                  2,
                );
              }
            }
          }

          for (const actor of actors) actor();

          const step = Math.floor(now / RUN_FRAME_MS) % RUN_FRAMES;
          const hop = -Math.abs(Math.sin((now / (RUN_FRAME_MS * 2)) * Math.PI)) * 1.2;
          ctx.drawImage(
            bit,
            step * size,
            BIT_ROW_RIGHT * size,
            size,
            size,
            bitX,
            Math.round(pathY + hop),
            size,
            size,
          );

          frame = requestAnimationFrame(draw);
        };

        frame = requestAnimationFrame(draw);
      })
      .catch(() => {
        /* Sem a arte, a faixa fica so com o fundo: o menu continua usavel. */
      });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [era]);

  return (
    <canvas
      ref={canvasRef}
      className="menu__banner"
      width={COLS * TILE_PX * RES}
      height={ROWS * TILE_PX * RES}
      aria-hidden="true"
    />
  );
}
