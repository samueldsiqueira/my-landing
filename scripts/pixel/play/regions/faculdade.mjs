// Universidade, à tarde: a torre com uma janela por mês de curso e três braseiros para manter acesos.
import { Pix, rng } from '../../lib.mjs';
import { CITY, LINE, MAIN_H, MID_H, NEAR_H, PURPLE, ROOFS, TOP, WALLS, WOOD, block, bricks, column, fence, flags, fog, ground, house, lamp, nearRow, pick, plinth, roof, shelf, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, tree } from '../nature.mjs';

const ARENA = [160, 820];
const C = 490;
const LEDGES = [[222, 312, 42], [C - 66, C + 66, 42], [668, 758, 42]];
const S = ['#7a5a68', '#a07a7c', '#c89c8c', '#ecc6a0', '#ffe6bc'];
/** Janelas da torre: 6 por andar (um semestre), 5 andares. */
const WINDOWS = { x: C - 62, top: 166, dx: 22, dy: 17, w: 14, h: 11 };

export const map = {
  id: 'faculdade', w: 960, arena: ARENA, spot: [C, 42], entry: 60, ledges: LEDGES,
  coins: [[104, 26, 3, 40, 8], [862, 26, 3, 44, 10]],
  sky: [[860, 'gold']],
  midTimes: ['gold', 'night'],
  sprites: ['flame'],
  marks: { flames: { estudos: [C, 42], indra: [267, 42], tim: [713, 42] }, windows: WINDOWS },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('campus');
  const base = MID_H - 14;
  // Campus: prédios baixos de telhado roxo, com a cidade atrás
  for (let x = 0; x < w; x += 30 + Math.floor(r() * 22)) block(p, x, 20 + Math.floor(r() * 12), 34 + Math.floor(r() * 44), CITY.far, `campus${x}`, Math.floor(r() * 3));
  for (let x = 10; x < w; ) {
    const s = 34 + Math.floor(r() * 22);
    if (r() < 0.36) {
      tree(p, x + 14, base + 6, 16 + r() * 5, LEAF.day, x);
      x += 30;
      continue;
    }
    house(p, r, x, s, 22 + Math.floor(r() * 16), pick(r, WALLS), ROOFS[1]);
    x += s + 8;
  }
  return fog(p, () => TIMES.day.haze);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('alameda'), (x) => (x > w - 90 ? 'night' : 'gold'), (x) => x < 260 || x > 760);
  return p;
};

function wing(p, x, w) {
  const h = 96;
  bricks(p, x, TOP - h, w, h, S, `ala${x}`);
  p.rect(x - 4, TOP - h - 4, w + 8, 6, S[3]).rect(x - 4, TOP - h - 4, w + 8, 1, S[4]).rect(x - 4, TOP - h + 1, w + 8, 1, S[0]);
  roof(p, x - 6, TOP - h - 34, w + 12, 31, 24, PURPLE);
  // Arcada
  for (let i = 10; i < w - 18; i += 27) {
    p.rect(x + i - 1, TOP - 78, 19, 26, S[0]).ellipse(x + i + 8.5, TOP - 78, 9.5, 8, S[0]);
    p.rect(x + i + 1, TOP - 77, 15, 24, '#ffd471').ellipse(x + i + 8.5, TOP - 77, 7.5, 6, '#fff0b4').rect(x + i + 8, TOP - 83, 1, 30, S[0]).rect(x + i + 1, TOP - 66, 15, 1, S[0]);
    p.rect(x + i - 1, TOP - 36, 19, 36, S[0]).ellipse(x + i + 8.5, TOP - 36, 9.5, 8, S[0]).rect(x + i + 1, TOP - 35, 15, 35, '#5a4058').ellipse(x + i + 8.5, TOP - 35, 7.5, 6, '#5a4058');
  }
}

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('torre');
  tree(p, 40, TOP + 1, 30, LEAF.gold, 21);
  tree(p, 178, TOP + 1, 33, LEAF.gold, 9);
  tree(p, 812, TOP + 1, 32, LEAF.gold, 27);
  tree(p, 924, TOP + 1, 26, ['#2a2a44', '#4a4454', '#6a5c58', '#948060', '#c8a870'], 14);
  for (const x of [118, 846]) bush(p, x, TOP + 3, 44, LEAF.gold, x);
  wing(p, 330, 96);
  wing(p, 554, 96);
  // Torre: corpo, cornijas, janelas dos meses e a cúpula com relógio
  const x = C - 76;
  const w = 152;
  bricks(p, x, TOP - 174, w, 174, S, 'torre');
  for (let j = 0; j < 174; j++) for (let i = w - 26; i < w; i++) if (dither(i, j) < (i - w + 26) / 54) p.set(x + i, TOP - 174 + j, S[0]);
  for (const h of [178, 84]) p.rect(x - 5, TOP - h, w + 10, 6, S[3]).rect(x - 5, TOP - h, w + 10, 1, S[4]).rect(x - 5, TOP - h + 5, w + 10, 1, S[0]);
  roof(p, x - 8, TOP - 199, w + 16, 22, 46, PURPLE);
  const W = WINDOWS;
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 6; i++) {
      const a = W.x + i * W.dx;
      const b = TOP - W.top + j * W.dy;
      p.rect(a - 1, b - 1, W.w + 2, W.h + 2, S[0]).rect(a, b, W.w, W.h, '#4a3a66').rect(a, b, W.w, 2, '#5f4c80').rect(a + W.w / 2 - 1, b, 1, W.h, S[0]);
    }
  // Portão
  p.rect(C - 24, TOP - 62, 48, 62, S[0]).ellipse(C, TOP - 62, 24, 15, S[0]).rect(C - 21, TOP - 60, 42, 60, WOOD[1]).ellipse(C, TOP - 61, 21, 12, WOOD[1]);
  for (let i = -20; i < 21; i += 6) p.rect(C + i, TOP - 66, 1, 66, WOOD[0]).rect(C + i + 1, TOP - 66, 1, 66, WOOD[2]);
  for (const a of [x + 6, x + w - 18]) column(p, a, TOP, 78, 12, S);
  for (const a of [330 - 6, 644]) column(p, a, TOP, 92, 12, S);
  // Escadaria e os três braseiros
  shelf(p, LEDGES[0], 'gold', { legs: true });
  shelf(p, LEDGES[2], 'gold', { legs: true });
  const [a, b, h] = LEDGES[1];
  for (let j = 0; j < h; j++) p.rect(a, TOP - h + j, b - a, 1, j % 7 === 0 ? S[4] : j % 7 === 6 ? S[0] : dither(a, j) < 0.4 ? S[2] : S[3]);
  p.rect(a, TOP - h, b - a, 3, S[4]).rect(a - 1, TOP - h, 1, h, LINE).rect(b, TOP - h, 1, h, LINE);
  plinth(p, 267, TOP - 42, 'INDRA', S);
  plinth(p, C, TOP - 42, 'ESTUDOS', S);
  plinth(p, 713, TOP - 42, 'TIM', S);
  for (const [q, c] of [[267, S], [C, S], [713, S]]) p.rect(q - 11, TOP - 71, 22, 5, '#5a5880').rect(q - 11, TOP - 71, 22, 1, '#a8a6cc').rect(q - 8, TOP - 66, 16, 2, '#33304e').rect(q - 13, TOP - 72, 26, 2, '#7a78a0').rect(q - 13, TOP - 72, 1, 2, c[0]);
  flags(p, 168, 222, TOP - 58, 6);
  flags(p, 758, 812, TOP - 58, 6);
  for (const q of [166, 814]) lamp(p, q, TOP);
  signpost(p, 868, 'TIM');
  fence(p, 0, TOP, 5);
  ground(p, { stops: [[840, 'gold'], [960, 'night']], plazas: [ARENA], shift, r });
  return p;
};
