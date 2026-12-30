// Santuário da Saúde (SENAI), manhã: oito cristais em pares e um coração de cristal que espera as ligações.
import { Pix, rng } from '../../lib.mjs';
import { textWidth, write } from '../font.mjs';
import { CITY, LINE, MAIN_H, MID_H, NEAR_H, PAVE, TOP, block, column, flags, fog, ground, lamp, nearRow, shelf, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, tree } from '../nature.mjs';

const ARENA = [150, 870];
const C = 510;
const LEDGES = [[258, 352, 44], [C - 74, C + 74, 44], [668, 762, 44]];
/** Oito cristais: centro, altura do piso e o tipo (0 a 3). Cada tipo aparece duas vezes. */
const CRYSTALS = [[204, 0, 0], [305, 44, 1], [392, 0, 2], [458, 44, 0], [562, 44, 3], [628, 0, 1], [715, 44, 2], [816, 0, 3]];
const B = PAVE.marble;
const STONE = ['#7f9c9f', B[0], B[1], B[2], B[4]];

export const map = {
  id: 'senai', w: 1000, arena: ARENA, spot: [C, 44], entry: 64, ledges: LEDGES,
  coins: [[92, 24, 3, 44, 8], [912, 24, 3, 44, 8]],
  sky: [[100, 'morning'], [900, 'morning']],
  midTimes: ['morning', 'day'],
  sprites: ['crystal', 'heart'],
  marks: { crystals: CRYSTALS, heart: [C, 128] },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('jardim');
  const base = MID_H - 14;
  for (let x = 0; x < w; x += 44 + Math.floor(r() * 34)) block(p, x, 26 + Math.floor(r() * 18), 30 + Math.floor(r() * 46), CITY.far, `j${x}`, Math.floor(r() * 3));
  for (let x = 6; x < w; x += 24 + Math.floor(r() * 26)) tree(p, x, base + 8, 15 + r() * 8, LEAF.morning, x);
  return fog(p, () => TIMES.morning.haze, 0.2);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('sebe'), (x) => (x > w - 100 ? 'day' : 'morning'), (x) => x < 90 || x > 800);
  return p;
};

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('santuario');
  tree(p, 40, TOP + 2, 30, LEAF.morning, 41);
  tree(p, 116, TOP + 2, 24, LEAF.morning, 43);
  tree(p, 896, TOP + 2, 30, LEAF.morning, 45);
  tree(p, 972, TOP + 2, 26, LEAF.day, 47);
  // Templo: degraus, colunas e um frontão aberto, com o coração no vão central
  const x0 = 356;
  const x1 = 664;
  p.rect(x0 + 8, TOP - 118, x1 - x0 - 16, 118, '#a8cfcf');
  for (let y = 0; y < 118; y++) for (let x = x0 + 8; x < x1 - 8; x++) {
    const d = Math.hypot(x - C, (y - 34) * 1.2);
    p.set(x, TOP - 118 + y, dither(x, y) < 1.15 - d / 120 ? '#eafaf2' : dither(x + 3, y) < 0.5 ? '#bcdcd8' : '#a8cfcf');
  }
  for (const a of [x0 + 10, x0 + 52, x1 - 66, x1 - 24]) column(p, a, TOP, 118, 14, STONE);
  p.rect(x0 - 4, TOP - 134, x1 - x0 + 8, 16, B[2]).rect(x0 - 4, TOP - 134, x1 - x0 + 8, 2, B[4]).rect(x0 - 4, TOP - 120, x1 - x0 + 8, 2, B[0]);
  p.poly([[x0 - 10, TOP - 134], [C, TOP - 192], [x1 + 10, TOP - 134]], (x, y) => (x < C ? (dither(x, y) < 0.3 ? B[4] : B[3]) : dither(x, y) < 0.3 ? B[3] : B[2]));
  p.line(x0 - 10, TOP - 135, C, TOP - 193, '#2f9c8c').line(x0 - 10, TOP - 134, C, TOP - 192, '#4cc4ac').line(C, TOP - 193, x1 + 10, TOP - 135, '#1f7a70').line(C, TOP - 192, x1 + 10, TOP - 134, '#2f9c8c');
  // Cruz de saúde no frontão
  p.rect(C - 4, TOP - 170, 9, 25, '#1f9c8a').rect(C - 12, TOP - 162, 25, 9, '#1f9c8a').rect(C - 3, TOP - 169, 7, 23, '#4fd8bc').rect(C - 11, TOP - 161, 23, 7, '#4fd8bc').rect(C - 3, TOP - 169, 7, 1, '#d6fff0');
  const t = 'SENAI';
  write(p, t, C - Math.round(textWidth(t) / 2), TOP - 130, '#1f6f68', '#ffffff');
  // Hera nas colunas de fora
  for (const a of [x0 + 10, x1 - 24]) for (let j = 0; j < 86; j += 3) p.rect(a + 5 + Math.round(Math.sin(j * 0.16) * 7), TOP - 112 + j, 3, 2, j % 2 ? '#3fa87a' : '#6fd08c');
  // Pisos: dois terraços e o altar
  for (const l of LEDGES) {
    const [a, b, h] = l;
    p.rect(a + 6, TOP - h + 7, b - a - 12, h - 7, B[1]).rect(a + 6, TOP - h + 7, 3, h - 7, B[3]).rect(b - 14, TOP - h + 7, 8, h - 7, B[0]);
    for (let q = a + 20; q < b - 20; q += 22) p.rect(q, TOP - h + 16, 14, h - 16, B[0]).ellipse(q + 7, TOP - h + 16, 7, 5, B[0]).rect(q + 1, TOP - h + 17, 12, h - 17, '#5f8a90').ellipse(q + 7, TOP - h + 17, 6, 4, '#5f8a90');
    shelf(p, l, 'marble');
  }
  // Base de cada cristal
  for (const [x, y] of CRYSTALS) p.rect(x - 10, TOP - y - 7, 20, 7, B[2]).rect(x - 10, TOP - y - 7, 20, 1, B[4]).rect(x + 5, TOP - y - 6, 5, 6, B[0]).rect(x - 12, TOP - y - 2, 24, 2, B[1]).rect(x - 12, TOP - y - 2, 24, 1, B[3]).rect(x - 13, TOP - y - 2, 1, 2, LINE).rect(x + 12, TOP - y - 2, 1, 2, LINE);
  for (const x of [232, 790]) bush(p, x, TOP + 3, 36, LEAF.morning, x);
  flags(p, 158, 226, TOP - 74, 6, ['#4fd8bc', '#ffffff', '#ff8fa8']);
  flags(p, 794, 862, TOP - 74, 6, ['#4fd8bc', '#ffffff', '#ff8fa8']);
  for (const q of [156, 228, 792, 864]) lamp(p, q, TOP);
  signpost(p, 916, 'LABORATÓRIO');
  ground(p, { stops: [[900, 'morning'], [1000, 'day']], plazas: [[...ARENA, 'marble']], shift, r });
  return p;
};
