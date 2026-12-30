// Laboratório Virtual (SENAI, educação), dia: o prédio de vidro e os óculos que abrem o simulador.
import { Pix, mix, rng } from '../../lib.mjs';
import { textWidth, write } from '../font.mjs';
import { CITY, LINE, MAIN_H, MID_H, NEAR_H, PAVE, TOP, block, fence, fog, ground, lamp, nearRow, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, tree } from '../nature.mjs';

const ARENA = [170, 610];
const C = 390;
const B = PAVE.lab;

export const map = {
  id: 'educacao', w: 760, arena: ARENA, spot: [C, 0], entry: 64, ledges: [],
  coins: [[88, 24, 3, 44, 8], [650, 24, 3, 44, 8]],
  sky: [[90, 'day'], [620, 'day']],
  midTimes: ['day', 'gold'],
  sprites: ['headset'],
  marks: { headset: C },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('polo');
  for (let x = 0; x < w; x += 40 + Math.floor(r() * 30)) block(p, x, 26 + Math.floor(r() * 18), 40 + Math.floor(r() * 50), CITY.far, `p${x}`, Math.floor(r() * 3));
  for (let x = 6; x < w; x += 50 + Math.floor(r() * 44)) {
    if (r() < 0.5) block(p, x, 34 + Math.floor(r() * 20), 26 + Math.floor(r() * 26), CITY.mid, `q${x}`, 2);
    else tree(p, x + 14, MID_H - 6, 17 + r() * 6, LEAF.day, x);
  }
  return fog(p, () => TIMES.day.haze);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('gramado'), (x) => (x > w - 110 ? 'gold' : 'day'), (x) => x < 80 || x > 560);
  return p;
};

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('laboratorio');
  tree(p, 40, TOP + 2, 28, LEAF.day, 51);
  tree(p, 138, TOP + 2, 24, LEAF.day, 53);
  tree(p, 640, TOP + 2, 30, LEAF.day, 55);
  tree(p, 728, TOP + 2, 28, LEAF.gold, 57);
  // Cúpula de vidro com malha
  const R = 92;
  p.ellipse(C, TOP - 78, R, R, (x, y) => {
    if (y > TOP - 78) return null;
    const u = (x - C) / R;
    const v = (TOP - 78 - y) / R;
    const l = 0.62 - u * 0.42 + v * 0.3;
    const grid = Math.abs(((Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(Math.max(0.02, 1 - v * v))))) * 7) / Math.PI) % 1) < 0.07 || Math.abs((Math.asin(Math.min(1, v)) * 9) / Math.PI % 1) < 0.07;
    return grid ? '#e8f4ff' : l > 0.86 ? '#c8ecff' : l > 0.6 ? (dither(x, y) < 0.5 ? '#9fd8f8' : '#86c4f0') : l > 0.36 ? (dither(x, y) < 0.4 ? '#86c4f0' : '#6aa8e0') : '#5590cc';
  });
  for (let i = 0; i < 26; i++) p.set(C - 62 + i, TOP - 128 - Math.round(Math.sqrt(i) * 5), '#ffffff').set(C - 61 + i, TOP - 128 - Math.round(Math.sqrt(i) * 5), '#ffffff');
  // Corpo branco com telas
  const x0 = C - 130;
  p.rect(x0, TOP - 82, 260, 82, B[3]).rect(x0, TOP - 82, 260, 3, B[4]).rect(x0 + 248, TOP - 79, 12, 79, B[2]).rect(x0 - 5, TOP - 86, 270, 6, B[2]).rect(x0 - 5, TOP - 86, 270, 1, B[4]).rect(x0 - 5, TOP - 81, 270, 1, B[0]).rect(x0, TOP - 10, 260, 10, B[1]);
  const t = 'LAB VIRTUAL';
  const tw = textWidth(t) + 20;
  p.rect(C - tw / 2 - 1, TOP - 104, tw + 2, 19, LINE).rect(C - tw / 2, TOP - 103, tw, 17, '#2456b8').rect(C - tw / 2, TOP - 103, tw, 2, '#6fa0ff');
  write(p, t, C - tw / 2 + 10, TOP - 98, '#ffffff', '#143a88');
  /** Telas com o que se faz ali: curso, objeto 3D e gráfico. */
  const tv = (x, draw) => {
    p.rect(x - 1, TOP - 67, 52, 38, LINE).rect(x, TOP - 66, 50, 36, '#16245c').rect(x, TOP - 66, 50, 1, '#5f8af0');
    draw(x, TOP - 66);
  };
  tv(x0 + 12, (x, y) => {
    // Capelo de formatura
    p.poly([[x + 25, y + 8], [x + 41, y + 15], [x + 25, y + 22], [x + 9, y + 15]], '#ffcf55').rect(x + 17, y + 19, 16, 8, '#d8952e').rect(x + 39, y + 15, 1, 10, '#fff3b8').rect(x + 38, y + 25, 3, 3, '#ff7a78');
  });
  tv(x0 + 198, (x, y) => {
    // Cubo em três faces
    p.poly([[x + 25, y + 5], [x + 38, y + 11], [x + 25, y + 17], [x + 12, y + 11]], '#8ffcf0').poly([[x + 12, y + 12], [x + 25, y + 18], [x + 25, y + 31], [x + 12, y + 25]], '#2cc7d6').poly([[x + 38, y + 12], [x + 25, y + 18], [x + 25, y + 31], [x + 38, y + 25]], '#0f7f9c');
  });
  // Porta de vidro iluminada
  p.rect(C - 36, TOP - 64, 72, 64, LINE).rect(C - 34, TOP - 62, 68, 62, '#bfe8ff');
  for (let y = 0; y < 62; y++) for (let x = -34; x < 34; x++) p.set(C + x, TOP - 62 + y, Math.abs(x) < 1 ? B[1] : (x + y) % 38 < 5 ? '#f4fcff' : mix('#8fd0f4', '#d6f2ff', dither(x + 40, y) < y / 62 ? 1 : 0.35));
  for (const q of [C - 34, C + 32]) p.rect(q, TOP - 62, 2, 62, B[2]);
  // Pedestal dos óculos
  p.rect(C - 12, TOP - 20, 24, 20, B[2]).rect(C - 12, TOP - 20, 3, 20, B[4]).rect(C + 7, TOP - 20, 5, 20, B[1]).rect(C - 15, TOP - 22, 30, 4, B[3]).rect(C - 15, TOP - 22, 30, 1, B[4]).rect(C - 15, TOP - 3, 30, 3, B[1]).rect(C - 9, TOP - 22, 18, 1, '#2cc7d6').rect(C - 16, TOP - 22, 1, 4, LINE).rect(C + 15, TOP - 22, 1, 4, LINE);
  for (const x of [204, 562]) bush(p, x, TOP + 3, 40, LEAF.day, x);
  for (const x of [178, 602]) lamp(p, x, TOP);
  signpost(p, 672, 'CAMPO');
  fence(p, 96, TOP, 5);
  ground(p, { stops: [[640, 'day'], [760, 'gold']], plazas: [[...ARENA, 'lab']], shift, r });
  return p;
};
