// Taverna dos Jogadores (o começo): noite, uma praça de madeira e a tela onde o jogo é montado.
import { Pix, rng } from '../../lib.mjs';
import { textWidth } from '../font.mjs';
import { LINE, MAIN_H, MID_H, NEAR_H, ROOFS, TOP, WALLS, WOOD, barrel, bricks, crate, dusk, fence, flags, fog, glass, glow, ground, house, lamp, nearRow, pick, planks, roof, shelf, sign, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, tree } from '../nature.mjs';

const ARENA = [250, 810];
/** Tela do jogo: [x, topo, largura, altura], com a altura contada do chão. */
const SCREEN = [476, 104, 108, 64];
const LEDGES = [[318, 402, 44], [396, 466, 86], [594, 664, 86], [658, 742, 44]];

export const map = {
  id: 'origem', w: 940, arena: ARENA, spot: [530, 0], entry: 112, ledges: LEDGES,
  coins: [[178, 26, 3, 40, 6], [858, 24, 3, 44, 8]],
  sky: [[820, 'night']],
  midTimes: ['night', 'dawn'],
  sprites: ['code', 'mug'],
  marks: { screen: SCREEN, pieces: [[292, 26], [358, 72], [431, 114], [768, 26], [700, 72], [629, 114]] },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('vila-noite');
  const base = MID_H - 14;
  for (let x = 4; x < w; ) {
    const s = 24 + Math.floor(r() * 18);
    if (r() < 0.45) {
      tree(p, x + 14, base + 6, 16 + r() * 5, LEAF.night, x);
      x += 28;
      continue;
    }
    house(p, r, x, s, 18 + Math.floor(r() * 22), pick(r, WALLS), pick(r, ROOFS));
    x += s + 6;
  }
  return fog(p, () => TIMES.night.haze, 0.2);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('mata-noite'), (x) => (x > w - 60 ? 'dawn' : 'night'), (x) => x < 200 || x > 640);
  return p;
};

function tavern(p, y) {
  const x = 372;
  const w = 316;
  const h = 132;
  bricks(p, x, y - 26, w, 26, ['#2c2a44', '#4a4866', '#656484', '#85849f'], 5);
  planks(p, x, y - h, w, h - 26, ['#2e1a16', '#4a2c22', '#6a3f2a', '#8f5a38', '#b57c4c']);
  // Vigas
  for (const i of [0, 96, 214, w - 6]) p.rect(x + i, y - h, 6, h - 26, WOOD[1]).rect(x + i, y - h, 1, h - 26, WOOD[3]);
  p.rect(x, y - h, w, 5, WOOD[1]).rect(x, y - h + 4, w, 1, WOOD[0]).rect(x, y - 29, w, 4, WOOD[1]).rect(x, y - 29, w, 1, WOOD[3]);
  roof(p, x - 12, y - h - 50, w + 24, 54, 44, ['#221546', '#3a2270', '#55329a', '#7a52c4', '#a884ea']);
  // Chaminé e janelas do sótão
  bricks(p, x + 244, y - h - 62, 20, 34, ['#3a3856', '#5a5878', '#74728f', '#9694ae'], 9);
  p.rect(x + 241, y - h - 65, 26, 4, '#85849f');
  for (const a of [92, 206]) {
    planks(p, x + a, y - h - 34, 24, 24, ['#2e1a16', '#4a2c22', '#6a3f2a', '#8f5a38', '#b57c4c']);
    roof(p, x + a - 5, y - h - 46, 34, 13, 13, ['#221546', '#3a2270', '#55329a', '#7a52c4', '#a884ea']);
    glass(p, x + a + 6, y - h - 29, 12, 13, {});
  }
  // Janelas: sob os balcões e ao lado da porta
  for (const a of [12, 40, 254, 282]) glass(p, x + a, y - h + 14, 20, 20, {});
  for (const a of [14, 44]) glass(p, x + a, y - 66, 18, 24, {});
  // Porta aberta, com luz lá dentro
  p.rect(x + 258, y - 44, 34, 44, WOOD[0]).rect(x + 261, y - 41, 28, 41, '#ffce6a').rect(x + 261, y - 41, 28, 6, '#ffe9a6').rect(x + 263, y - 16, 10, 16, '#c8782e').rect(x + 279, y - 22, 8, 22, '#d88c3a').rect(x + 275, y - 41, 1, 41, '#f0a848');
  p.rect(x + 256, y - 46, 38, 3, WOOD[3]);
  // Letreiro
  const t = 'TAVERNA';
  const sw = textWidth(t) + 22;
  sign(p, x + w / 2 - sw / 2, y - h - 14, t, { bg: '#3a1d5e', hi: '#9266f0', lo: '#22103c', ink: '#ffe06a' });
}

/** Moldura da tela e o fliperama que a liga. A imagem é desenhada pelo jogo. */
function screen(p) {
  const [x, top, w, h] = SCREEN;
  const y = TOP - top;
  p.rect(x - 8, y - 8, w + 16, h + 16, LINE).rect(x - 7, y - 7, w + 14, h + 14, '#3a3f68').rect(x - 7, y - 7, w + 14, 2, '#7f88c0').rect(x - 7, y - 7, 2, h + 14, '#5d669c').rect(x - 7, y + h + 5, w + 14, 2, '#20244a');
  p.rect(x - 2, y - 2, w + 4, h + 4, LINE).rect(x, y, w, h, '#0c1030');
  for (const a of [x - 5, x + w + 3]) for (const b of [y - 5, y + h + 3]) p.rect(a, b, 2, 2, '#c8d0f4');
  // Cabos até o console
  const cx = x + w / 2;
  for (const d of [-20, 20]) p.line(cx + d, y + h + 8, cx + d * 0.5, TOP - 22, LINE).line(cx + d + 1, y + h + 8, cx + d * 0.5 + 1, TOP - 22, '#5d669c');
  p.rect(cx - 24, TOP - 24, 48, 24, LINE).rect(cx - 23, TOP - 23, 46, 23, '#5a2fb4').rect(cx - 23, TOP - 23, 46, 3, '#9266f0').rect(cx + 14, TOP - 20, 9, 20, '#3d1c85').rect(cx - 23, TOP - 3, 46, 3, '#2c1460');
  p.rect(cx - 17, TOP - 17, 9, 3, '#c4a4ff').rect(cx - 14, TOP - 20, 3, 9, '#c4a4ff').rect(cx + 2, TOP - 18, 4, 4, '#ff7a78').rect(cx + 8, TOP - 14, 4, 4, '#ffcf55').rect(cx - 6, TOP - 8, 12, 2, '#2c1460');
}

/** Mesa de fora, com banco. */
function table(p, x) {
  p.rect(x, TOP - 15, 34, 4, WOOD[3]).rect(x, TOP - 15, 34, 1, WOOD[4]).rect(x, TOP - 12, 34, 1, WOOD[1]).rect(x + 5, TOP - 11, 3, 11, WOOD[2]).rect(x + 26, TOP - 11, 3, 11, WOOD[1]);
}

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('taverna');
  tree(p, 46, TOP + 4, 40, LEAF.night, 21);
  tree(p, 208, TOP + 4, 30, LEAF.night, 23);
  tree(p, 868, TOP + 4, 34, LEAF.night, 29);
  for (const x of [0, 236, 826, 900]) bush(p, x, TOP + 4, 46, LEAF.night, x);
  tavern(p, TOP);
  dusk(p);
  screen(p);
  // Varandas: os mesmos pisos em que se sobe
  for (const l of LEDGES) shelf(p, l, 'wood', { legs: l[2] < 60 });
  flags(p, 262, 318, TOP - 60, 6);
  flags(p, 742, 800, TOP - 60, 6);
  table(p, 268);
  table(p, 758);
  barrel(p, 408, TOP);
  barrel(p, 424, TOP);
  crate(p, 640, TOP);
  signpost(p, 150, 'JORNADA');
  signpost(p, 846, 'SUPORTE');
  for (const x of [244, 804]) lamp(p, x, TOP);
  fence(p, 0, TOP, 4);
  // Luz das janelas e da tela no que está em volta
  for (const [x, y, q] of [[647, TOP - 20, 46], [394, TOP - 108, 40], [422, TOP - 108, 40], [636, TOP - 108, 40], [664, TOP - 108, 40], [247, TOP - 60, 34], [807, TOP - 60, 34]]) glow(p, x, y, q);
  ground(p, { stops: [[830, 'night'], [940, 'dawn']], plazas: [[...ARENA, 'nightwood']], shift, r });
  return p;
};
