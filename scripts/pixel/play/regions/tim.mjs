// Torres de Transmissão (TIM), noite: quatro esteiras de formulários iguais e um robô parado em cada uma.
import { Pix, mix, rng } from '../../lib.mjs';
import { textWidth, write } from '../font.mjs';
import { CITY, LINE, MAIN_H, MID_H, NEAR_H, PAVE, TOP, block, dusk, flags, fog, glass, glow, ground, nearRow, shelf, sign, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, tree } from '../nature.mjs';

const ARENA = [150, 890];
/** Esteiras: centro, altura do piso e o nome do robô. */
const BELTS = [
  { id: 'python', label: 'PYTHON', x: 254, y: 0 },
  { id: 'javascript', label: 'JAVASCRIPT', x: 432, y: 44 },
  { id: 'playwright', label: 'PLAYWRIGHT', x: 608, y: 44 },
  { id: 'selenium', label: 'SELENIUM', x: 786, y: 0 },
];
const LEDGES = [[352, 688, 44]];
const M = PAVE.metal;

export const map = {
  id: 'tim', w: 1040, arena: ARENA, spot: [520, 44], entry: 64, ledges: LEDGES,
  coins: [[96, 24, 3, 44, 8], [930, 24, 3, 44, 8]],
  sky: [[90, 'night'], [900, 'night']],
  midTimes: ['night', 'morning'],
  sprites: ['belt', 'robot', 'form'],
  marks: { belts: BELTS },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('metropole');
  for (let x = -6; x < w; x += 24 + Math.floor(r() * 16)) block(p, x, 22 + Math.floor(r() * 14), 60 + Math.floor(r() * 72), CITY.far, `m${x}`, Math.floor(r() * 3));
  for (let x = 4; x < w; x += 34 + Math.floor(r() * 24)) block(p, x, 26 + Math.floor(r() * 16), 38 + Math.floor(r() * 60), CITY.mid, `n${x}`, Math.floor(r() * 3));
  for (let x = 14; x < w; x += 52 + Math.floor(r() * 40)) block(p, x, 30 + Math.floor(r() * 20), 24 + Math.floor(r() * 34), CITY.near, `o${x}`, Math.floor(r() * 3));
  return fog(p, () => TIMES.day.haze, 0.1);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('cerca-viva'), (x) => (x > w - 100 ? 'morning' : 'night'), () => false);
  return p;
};

/** Torre treliçada com antenas. */
function mast(p, x, h, half) {
  const y0 = TOP;
  const at = (t) => half * (1 - t * 0.78);
  for (let j = 0; j < h; j++) {
    const w = at(j / h);
    for (const d of [-1, 1]) p.rect(Math.round(x + d * w), y0 - j, 2, 1, d < 0 ? '#8fa2cc' : '#52608f');
  }
  for (let t = 0; t < 1; t += 0.115) {
    const a = at(t);
    const b = at(Math.min(1, t + 0.115));
    const ya = y0 - t * h;
    const yb = y0 - Math.min(1, t + 0.115) * h;
    p.line(x - a, ya, x + b, yb, '#5d6c9c').line(x + a, ya, x - b, yb, '#45527e').line(x - b, yb, x + b, yb, '#7f90be');
  }
  p.rect(x, y0 - h - 12, 2, 12, '#8fa2cc').rect(x - 1, y0 - h - 15, 4, 3, '#ff6b6b').rect(x, y0 - h - 15, 2, 1, '#ffd0c0');
  // Painéis e pratos
  for (const [t, d] of [[0.9, -1], [0.9, 1], [0.76, -1]]) p.rect(Math.round(x + d * (at(t) + 4)) - 2, y0 - t * h - 9, 4, 18, '#c8d4f4').rect(Math.round(x + d * (at(t) + 4)) + 1, y0 - t * h - 9, 1, 18, '#7f90be');
  const dx = x + at(0.62) + 8;
  const dy = y0 - 0.62 * h;
  p.ellipse(dx, dy, 8, 9, '#c8d4f4').ellipse(dx + 1.5, dy, 5.5, 7, '#8fa2cc').ellipse(dx + 2.5, dy, 3, 4.4, '#5d6c9c').line(dx, dy, dx + 9, dy - 2, '#e8eefc').set(dx + 9, dy - 2, '#ffcf55');
}

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('torres');
  tree(p, 36, TOP + 2, 28, LEAF.night, 33);
  tree(p, 1006, TOP + 2, 28, ['#173a52', '#23566a', '#3a7a7c', '#66a68c', '#b0d8a8'], 35);
  for (const x of [80, 128, 906, 960]) bush(p, x, TOP + 3, 40, x > 900 ? ['#173a52', '#23566a', '#3a7a7c', '#66a68c', '#b0d8a8'] : LEAF.night, x);
  mast(p, 176, 150, 22);
  mast(p, 864, 150, 22);
  mast(p, 520, 178, 40);
  // Central: galpão de vidro atrás das esteiras
  for (const [x, w, h] of [[214, 132, 92], [694, 132, 92]]) {
    for (let j = 0; j < h; j++) p.rect(x, TOP - h + j, w, 1, j < 3 ? M[4] : j % 23 === 22 ? M[0] : M[1]);
    for (let i = 8; i < w - 14; i += 21) for (let j = 12; j < h - 30; j += 23) glass(p, x + i, TOP - h + j, 14, 14, { lit: r() < 0.62, frame: M[0] });
    p.rect(x + w - 6, TOP - h + 3, 6, h - 3, M[0]).rect(x, TOP - h + 3, 2, h - 3, M[3]).rect(x - 4, TOP - h - 3, w + 8, 4, M[2]).rect(x - 4, TOP - h - 3, w + 8, 1, M[4]);
  }
  dusk(p, 0.3, '#141a48');
  // Painel da central, preso na torre do meio
  const t = 'TIM BRASIL';
  const w = textWidth(t) + 20;
  const x = 521 - Math.round(w / 2);
  p.rect(x - 2, TOP - 132, w + 4, 23, LINE).rect(x, TOP - 130, w, 19, '#17307c').rect(x, TOP - 130, w, 2, '#4f7af0').rect(x, TOP - 113, w, 2, '#0e1c50');
  write(p, t, x + 10, TOP - 124, '#ffffff', '#0e1c50');
  shelf(p, LEDGES[0], 'metal');
  for (const q of [360, 440, 520, 600, 676]) {
    p.rect(q - 2, TOP - 37, 5, 37, M[2]).rect(q - 2, TOP - 37, 1, 37, M[4]).rect(q + 2, TOP - 37, 1, 37, M[0]).rect(q - 5, TOP - 4, 11, 4, M[1]);
  }
  for (let q = 366; q < 676; q += 2) p.set(q, TOP - 30 + Math.round(Math.sin((((q - 360) % 80) / 80) * Math.PI) * 6), '#2cc7d6');
  for (const b of BELTS) sign(p, b.x - Math.round((textWidth(b.label) + 10) / 2) - 4, TOP - b.y - 84, b.label, { bg: '#1d2c66', hi: '#6f8ff0', lo: '#101a44', ink: '#d8f4ff' });
  for (const b of BELTS) for (const d of [-26, 18]) p.rect(b.x + d, TOP - b.y - 70, 2, 70, '#4c5a8c');
  flags(p, 158, 214, TOP - 66, 5, ['#4f7af0', '#ffffff', '#2cc7d6']);
  flags(p, 826, 882, TOP - 66, 5, ['#4f7af0', '#ffffff', '#2cc7d6']);
  signpost(p, 954, 'SENAI');
  for (const b of BELTS) glow(p, b.x, TOP - b.y - 34, 50, '#5fb4f0', 0.24);
  ground(p, { stops: [[910, 'night'], [1040, 'morning']], plazas: [[...ARENA, 'metal']], shift, r });
  // Faixa de segurança na beira do piso
  for (let q = ARENA[0]; q < ARENA[1]; q++) for (let j = 0; j < 4; j++) p.set(q, TOP + 1 + j, (q + j) % 12 < 6 ? '#ffcf55' : mix('#2c3458', '#141c40', dither(q, j)));
  return p;
};
