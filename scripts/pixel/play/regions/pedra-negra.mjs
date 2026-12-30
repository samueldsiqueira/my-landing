// Campo da Pedra Negra, fim de tarde: a rocha preta, lavoura e os projetos da startup, que se mexem de perto.
import { Pix, mix, rng } from '../../lib.mjs';
import { textWidth } from '../font.mjs';
import { MAIN_H, MID_H, NEAR_H, ROOFS, TOP, WALLS, WOOD, fence, fog, ground, house, nearRow, pick, sign, signpost } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, noise, tree } from '../nature.mjs';

/** Onde fica cada projeto. Os nomes são os de `startup.projects`, em src/content/landing.ts. */
const SPOTS = { placa: 150, estacao: 356, irrigacao: 600, colmeia: 868, pragas: 1084, composteira: 1282 };

export const map = {
  id: 'pedra-negra', w: 1440, arena: null, spot: [150, 0], entry: 70, ledges: [],
  coins: [[230, 24, 4, 66, 14], [456, 24, 4, 66, 14], [720, 24, 4, 66, 14], [946, 24, 4, 66, 14], [1160, 24, 4, 66, 14]],
  sky: [[110, 'gold'], [1160, 'gold']],
  midTimes: ['gold', 'sunset'],
  sprites: ['vane', 'sprinkler', 'compost', 'esp', 'pump', 'hive', 'trap'],
  marks: { spots: SPOTS },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('sitio');
  const base = MID_H - 14;
  // Terraços plantados que sobem a encosta
  const nz = noise('lavoura', w);
  for (let k = 0; k < 4; k++) {
    const h = 58 - k * 14;
    for (let x = 0; x < w; x++) {
      const y0 = Math.round(base - h + (nz(x, k * 9, 130) - 0.5) * 22);
      for (let y = y0; y < MID_H; y++) p.set(x, y, y === y0 ? '#d8f08a' : (y - y0) % 7 < 3 ? ['#6fbf5a', '#5aae54', '#4a9c50', '#3d8a4c'][k] : ['#8a6a48', '#7c5e42', '#6e543e', '#624a38'][k]);
    }
  }
  for (let x = 40; x < w; x += 150 + Math.floor(r() * 110)) {
    house(p, r, x, 34, 20, pick(r, WALLS), ROOFS[0]);
    tree(p, x + 56, base + 4, 17, LEAF.day, x);
  }
  return fog(p, () => TIMES.day.haze, 0.08);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('beira'), (x) => (x > w - 130 ? 'sunset' : 'gold'), (x, r) => r() < 0.4);
  return p;
};

/** A Pedra Negra: um maciço escuro, com faces que pegam a luz da tarde. */
function rock(p, cx, w, h) {
  const nz = noise(`rocha${cx}`, 512);
  for (let i = 0; i < w; i++) {
    const u = i / (w - 1);
    const top = h * (Math.sin(Math.min(1, u * 1.28) * Math.PI * 0.62) ** 0.7) * (u > 0.72 ? 1 - ((u - 0.72) / 0.28) ** 1.7 : 1) + (nz(i, 3, 17) - 0.5) * 16;
    for (let j = 0; j < top; j++) {
      const x = cx - w / 2 + i;
      const y = TOP - j;
      const face = nz(i + j * 0.7, j * 0.5, 23) * 0.7 + nz(i * 2 - j, j, 11) * 0.3;
      const l = face * 1.1 - u * 0.5 + (j / h) * 0.34;
      p.set(x, y, j > top - 2 ? '#ffc98a' : l > 0.62 ? (dither(x, y) < 0.4 ? '#7d6a80' : '#5f5070') : l > 0.4 ? (dither(x, y) < (l - 0.4) * 4 ? '#5f5070' : '#41395a') : l > 0.2 ? '#2f2a48' : '#221e38');
    }
  }
}

function crops(p, x0, x1, r) {
  for (let x = x0; x < x1; x += 9) {
    const h = 13 + Math.floor(r() * 7);
    p.rect(x, TOP - h, 2, h, '#4f8a3c').rect(x, TOP - h, 1, h, '#8fc050');
    for (let j = 3; j < h; j += 4) p.line(x, TOP - j, x - 4, TOP - j - 3, '#7ab848').line(x + 1, TOP - j - 1, x + 5, TOP - j - 4, '#5a9c40');
    p.rect(x, TOP - h - 3, 2, 4, '#ffe07a');
  }
}

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('campo');
  tree(p, 30, TOP + 2, 28, LEAF.gold, 61);
  rock(p, 176, 210, 118);
  tree(p, 300, TOP + 2, 24, LEAF.gold, 63);
  tree(p, 768, TOP + 2, 34, LEAF.gold, 65);
  tree(p, 966, TOP + 2, 26, LEAF.gold, 69);
  tree(p, 1204, TOP + 2, 30, LEAF.gold, 71);
  tree(p, 1396, TOP + 2, 28, LEAF.sunset, 67);
  for (const x of [84, 262, 812, 926, 1374]) bush(p, x, TOP + 3, 40, LEAF.gold, x);
  crops(p, 404, 552, r);
  crops(p, 640, 724, r);
  // Canteiro de verduras, entre as armadilhas de pragas
  for (let x = 1006; x < 1160; x += 14) p.ellipse(x, TOP - 3, 7, 5, '#3d8a4c').ellipse(x - 1, TOP - 4, 5, 3.4, '#7ac46c').ellipse(x, TOP - 4, 2.4, 1.8, '#d8f0a8');
  // Placa da startup, larga, presa na rocha
  const t = 'PEDRA NEGRA';
  const x = SPOTS.placa - Math.round((textWidth(t) + 10) / 2);
  p.rect(x + 8, TOP - 46, 4, 46, WOOD[1]).rect(x + 8, TOP - 46, 1, 46, WOOD[3]).rect(x + textWidth(t) - 2, TOP - 46, 4, 46, WOOD[1]).rect(x + textWidth(t) - 2, TOP - 46, 1, 46, WOOD[3]);
  sign(p, x, TOP - 58, t, { bg: '#2a2440', hi: '#7d6a80', lo: '#1a1630', ink: '#ffe9b0' });
  // Canteiro da irrigação: calha e tanque
  p.rect(566, TOP - 30, 4, 30, '#5a7fb0').rect(566, TOP - 30, 1, 30, '#a8d0f4').rect(552, TOP - 50, 32, 22, '#7fa8d8').rect(552, TOP - 50, 32, 2, '#d6ecff').rect(577, TOP - 48, 7, 20, '#5a7fb0').rect(551, TOP - 50, 1, 22, '#241636').rect(584, TOP - 50, 1, 22, '#241636').rect(552, TOP - 28, 32, 1, '#241636').rect(552, TOP - 51, 32, 1, '#241636');
  for (let q = 552; q < 584; q += 1) p.set(q, TOP - 40 + Math.round(Math.sin(q * 0.5)), '#d6ecff');
  fence(p, 330, TOP, 2);
  fence(p, 1230, TOP, 2);
  fence(p, 1310, TOP, 3);
  signpost(p, 1356, 'CONTATO');
  ground(p, { stops: [[1340, 'gold'], [1440, 'sunset']], shift, r });
  // Terra arada sob a lavoura
  for (const [a, b] of [[398, 556], [634, 730], [1000, 1166]]) for (let q = a; q < b; q++) for (let j = 0; j < 7; j++) p.set(q, TOP + j, j === 0 ? '#c08a50' : mix('#8a5c38', '#64402e', dither(q, j) < j / 8 ? 1 : 0));
  return p;
};
