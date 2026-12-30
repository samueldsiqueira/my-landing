// O que é construído: vila, cidade e campus ao fundo, a praça da guilda e o chão do caminho.
import { Pix, mix, rng } from '../lib.mjs';
import { LEAF, TIMES, bush, dither, foliage, noise, tree } from './nature.mjs';
import { textWidth, write } from './font.mjs';

const LINE = '#241636';
const WOOD = ['#3f2416', '#5f3820', '#86532e', '#b57c46', '#dcab6a'];
const STONE = ['#4f4c66', '#6f6d88', '#918fa9', '#b5b4c8', '#d8d8e4'];
const PURPLE = ['#2c1460', '#4a229c', '#6a3ad2', '#9266f0', '#c4a4ff'];
const pick = (r, a) => a[Math.floor(r() * a.length)];

/** Telhado de telhas em triângulo ou trapézio, com fileiras e luz à esquerda. */
function roof(p, x, y, w, h, inset, ramp) {
  for (let j = 0; j < h; j++) {
    const k = inset * (1 - j / (h - 1));
    for (let i = Math.round(k); i < w - Math.round(k); i++) {
      const row = Math.floor(j / 4);
      const seam = j % 4 === 3 || (i + (row % 2) * 3) % 6 === 0;
      const u = i / w;
      const base = u < 0.3 ? 3 : u < 0.72 ? 2 : 1;
      p.set(x + i, y + j, ramp[Math.max(0, base - (seam ? 1 : 0))]);
      if (j % 4 === 0 && !seam && u < 0.5) p.set(x + i, y + j, ramp[Math.min(4, base + 1)]);
    }
  }
  p.rect(x - 1, y + h - 1, w + 2, 2, ramp[0]);
}

function glass(p, x, y, w, h, { lit = true, frame = WOOD[1] } = {}) {
  p.rect(x - 1, y - 1, w + 2, h + 2, frame);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, lit ? (i + j < w * 0.7 ? '#fff0b4' : j > h * 0.6 ? '#ffb84d' : '#ffd471') : i + j < w * 0.7 ? '#d8f4ff' : '#74b7e8');
  if (w > 5) p.rect(x + Math.floor(w / 2), y, 1, h, frame);
  if (h > 6) p.rect(x, y + Math.floor(h / 2), w, 1, frame);
}

function bricks(p, x, y, w, h, ramp, seed) {
  const r = rng(seed);
  for (let j = 0; j < h; j += 5) {
    const off = (j / 5) % 2 ? 5 : 0;
    for (let i = -off; i < w; i += 10) {
      const t = r();
      const c = t < 0.18 ? 1 : t > 0.82 ? 3 : 2;
      for (let yy = 0; yy < 5; yy++)
        for (let xx = 0; xx < 10; xx++) {
          const px = i + xx;
          const py = j + yy;
          if (px < 0 || px >= w || py >= h) continue;
          p.set(x + px, y + py, yy === 4 || xx === 9 ? ramp[0] : yy === 0 || xx === 0 ? ramp[Math.min(4, c + 1)] : ramp[c]);
        }
    }
  }
}

function planks(p, x, y, w, h, ramp = WOOD) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const s = j % 6;
      p.set(x + i, y + j, s === 5 ? ramp[1] : s === 0 ? ramp[4] : (i * 7 + Math.floor(j / 6) * 31) % 23 === 0 ? ramp[2] : ramp[3]);
    }
}

export function sign(p, x, y, text, { bg = WOOD[2], hi = WOOD[4], lo = WOOD[1], ink = '#fff1cf', arrow = false } = {}) {
  const w = textWidth(text) + 10;
  p.rect(x, y, w, 13, bg).rect(x, y, w, 1, hi).rect(x, y + 12, w, 1, lo);
  p.rect(x - 1, y, 1, 13, LINE).rect(x + w, y, 1, 13, LINE).rect(x, y - 1, w, 1, LINE).rect(x, y + 13, w, 1, LINE);
  if (arrow) for (let i = 0; i < 7; i++) p.rect(x + w + i, y + i, 1, 13 - i * 2, i === 6 ? LINE : bg).set(x + w + i, y + i, LINE).set(x + w + i, y + 12 - i, LINE);
  write(p, text, x + 5, y + 3, ink, lo);
  return w;
}

/* ---------------------------------------------------------------- Camada média: vila, cidade, campus */

export const MID_W = 1560;
export const MID_H = 170;
/** A mesma faixa em três luzes: o jogo passa de uma para a outra conforme a pessoa anda. */
const GRADE = { dawn: ['#ff9a9a', 0.42, '#6a3f8c'], day: ['#ffffff', 0, '#ffffff'], gold: ['#ffc27a', 0.42, '#8a5a78'] };
export function midStrip(time) {
  const [light, k, dark] = GRADE[time];
  return midDay().map((c) => {
    if (!k) return null;
    const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    return mix(c, mix(dark, light, Math.min(1, l * 1.05)), k + 0.2);
  });
}

function midDay() {
  const p = new Pix(MID_W, MID_H);
  const r = rng('camada-media');
  const base = MID_H - 14;
  const house = (x, w, h, wall, ramp) => {
    const top = base - h;
    p.rect(x, top, w, h + 14, wall[1]).rect(x, top, 3, h + 14, wall[2]).rect(x + w - 5, top, 5, h + 14, wall[0]);
    roof(p, x - 3, top - Math.round(w * 0.42), w + 6, Math.round(w * 0.42) + 1, w * 0.42, ramp);
    for (let j = top + 6; j < base - 8; j += 14) for (let i = x + 6; i < x + w - 8; i += 11) glass(p, i, j, 5, 7, { lit: r() < 0.7, frame: wall[0] });
    if (r() < 0.6) p.rect(x + w - 11, top - Math.round(w * 0.42) - 1, 5, 12, wall[0]).rect(x + w - 12, top - Math.round(w * 0.42) - 2, 7, 2, wall[2]);
  };
  const WALLS = [['#8a6a86', '#c8a096', '#ecc8ae'], ['#7a6a94', '#b8a0b4', '#dcc6cc'], ['#8a7086', '#d2ab94', '#f4d3ae']];
  const ROOFS = [['#43205c', '#6a2f74', '#93437f', '#c1638a', '#ec94a0'], ['#33245e', '#4d3684', '#6d4ea6', '#9670c4', '#c49ce0']];
  for (let x = 8; x < 330; ) {
    const w = 26 + Math.floor(r() * 16);
    if (r() < 0.24) {
      tree(p, x + 12, base + 6, 15, LEAF.dawn, x);
      x += 26;
      continue;
    }
    house(x, w, 20 + Math.floor(r() * 26), pick(r, WALLS), pick(r, ROOFS));
    x += w + 5;
  }
  // Cidade: três profundidades de prédios, cada uma mais nítida.
  const tower = (x, w, h, ramp, seed, style) => {
    const q = rng(seed);
    const top = base - h;
    for (let y = top; y < MID_H; y++) for (let i = 0; i < w; i++) p.set(x + i, y, i < 2 ? ramp[3] : i > w - Math.max(4, w * 0.28) ? ramp[0] : ramp[1]);
    p.rect(x, top, w, 1, ramp[3]);
    if (style === 0) p.rect(x + 3, top - 4, w - 6, 4, ramp[1]).rect(x + 3, top - 4, w - 6, 1, ramp[3]).rect(x + Math.floor(w / 2), top - 14, 1, 10, ramp[0]).set(x + Math.floor(w / 2), top - 15, '#ff6b6b');
    if (style === 1) for (let k = 0; k < 7; k++) p.rect(x + k * (w / 14), top - k, w - k * (w / 7), 1, k ? ramp[2] : ramp[3]);
    if (style === 2) p.rect(x + 2, top - 7, 8, 7, ramp[0]).rect(x + 1, top - 8, 10, 1, ramp[2]).rect(x + 3, top - 2, 1, 2, ramp[0]);
    for (let y = top + 5; y < base - 6; y += 6)
      for (let i = 4; i < w - 4; i += 5) {
        const t = q();
        p.rect(x + i, y, 3, 3, t < 0.3 ? '#fff3c4' : t < 0.72 ? ramp[4] : ramp[2]);
      }
  };
  const FAR = ['#8fbce4', '#a3cbec', '#b3d5f1', '#c2dff6', '#d3e9fa'];
  const MIDC = ['#5f8fc6', '#7aa8d8', '#8fb9e2', '#a8cdee', '#c6e2f8'];
  const NEAR = ['#47679e', '#5f83b8', '#769ac9', '#93b5dc', '#b6d6f2'];
  for (let x = 316; x < 940; x += 0) {
    const w = 20 + Math.floor(r() * 16);
    tower(x, w, 62 + Math.floor(r() * 56), FAR, `f${x}`, Math.floor(r() * 4));
    x += w - 2;
  }
  for (let x = 330; x < 920; ) {
    const w = 22 + Math.floor(r() * 20);
    tower(x, w, 40 + Math.floor(r() * 46), MIDC, `m${x}`, Math.floor(r() * 4));
    x += w + Math.floor(r() * 8);
  }
  // Torre do relógio
  tower(600, 26, 104, NEAR, 'relogio', 3);
  roof(p, 597, base - 128, 32, 25, 15, ['#2f3f80', '#44589c', '#5f76ba', '#8199d6', '#b0c2ee']);
  p.ellipse(613, base - 88, 9, 9, '#47679e').ellipse(613, base - 88, 7.6, 7.6, '#f6fbff').line(613, base - 88, 613, base - 93, '#2b3f70').line(613, base - 88, 616, base - 87, '#2b3f70');
  for (let x = 340; x < 910; ) {
    const w = 24 + Math.floor(r() * 18);
    if (Math.abs(x - 600) > 30) tower(x, w, 20 + Math.floor(r() * 28), NEAR, `n${x}`, 1 + Math.floor(r() * 3));
    x += w + 3 + Math.floor(r() * 12);
  }
  // Campus: prédios com colunas, arcos e ciprestes, na luz dourada.
  const GOLD = [['#a06a5c', '#cf9670', '#f0c088'], ['#96665e', '#c48c6e', '#e8b884']];
  const GR = [['#6a3040', '#8f4148', '#b85c50', '#dd8560', '#ffb67a'], ['#5a3460', '#7a4678', '#9c5e8a', '#c4809a', '#ecaaa8']];
  for (let x = 925; x < MID_W - 40; ) {
    const t = r();
    if (t < 0.36) {
      for (let k = 0; k < 3; k++) foliage(p, [[x + 5 + k * 10, base - 12 - k * 4, 4.6, 19 + k * 3]], ['#4b4a34', '#6b6638', '#94873e', '#c2aa4c', '#ecd06a'], `cip${x}${k}`);
      x += 34;
    } else if (t < 0.6) {
      house(x, 30, 46 + Math.floor(r() * 24), pick(r, GOLD), pick(r, GR));
      x += 38;
    } else {
      const w = 74;
      const h = 34;
      const W = GOLD[0];
      p.rect(x, base - h, w, h + 14, W[1]).rect(x, base - h, w, 2, W[2]);
      roof(p, x - 3, base - h - 18, w + 6, 18, 38, GR[0]);
      for (let i = 5; i < w - 6; i += 11) {
        p.rect(x + i, base - h + 9, 6, h, '#7c4c4c').ellipse(x + i + 3, base - h + 9, 3, 3, '#7c4c4c').rect(x + i + 1, base - h + 12, 3, 9, '#ffe49a');
        p.rect(x + i - 3, base - h + 3, 2, h, W[2]);
      }
      x += w + 8;
    }
  }
  // Névoa no pé, com a cor da hora de cada região.
  const hazeAt = (x) => (x < 300 ? TIMES.dawn.haze : x < 380 ? mix(TIMES.dawn.haze, TIMES.day.haze, (x - 300) / 80) : x < 880 ? TIMES.day.haze : x < 960 ? mix(TIMES.day.haze, TIMES.gold.haze, (x - 880) / 80) : TIMES.gold.haze);
  return p.map((c, x, y) => {
    const f = 0.16 + Math.max(0, (y - MID_H + 74) / 74) * 0.55;
    return mix(c, hazeAt(x), Math.floor(f * 8 + dither(x, y) * 0.99) / 8);
  });
}

/* ---------------------------------------------------------------- Camada próxima: árvores e muros */

export const NEAR_W = 2140;
export const NEAR_H = 150;
export function nearStrip() {
  const p = new Pix(NEAR_W, NEAR_H);
  const r = rng('camada-proxima');
  const base = NEAR_H - 8;
  const zone = (x) => (x < 470 ? 'dawn' : x < 1060 ? 'day' : 'gold');
  const RAMP = {
    dawn: ['#1c2446', '#27395a', '#37586a', '#577a70', '#8f9a78'],
    day: ['#1b5a5c', '#2a7a60', '#429a66', '#6cbb70', '#a2d884'],
    gold: ['#56402f', '#83602f', '#b38436', '#dcae48', '#ffdc7c'],
  };
  for (let x = -10; x < NEAR_W; x += 15 + Math.floor(r() * 16)) bush(p, x, base + 8, 34 + Math.floor(r() * 26), RAMP[zone(x)], x);
  for (let x = 40; x < NEAR_W; x += 86 + Math.floor(r() * 90)) if (x < 560 || x > 1080 || r() < 0.35) tree(p, x, base + 4, 24 + Math.floor(r() * 12), RAMP[zone(x)], x, zone(x) === 'gold' ? undefined : ['#2a1f36', '#43304a', '#63486a']);
  return p;
}

/* ---------------------------------------------------------------- Camada principal */

export const MAIN_W = 1860;
export const TOP = 200; // linha do chão dentro da faixa
export const MAIN_H = TOP + 66;

/** Trechos da fase, em pixels do mundo. */
export const STREAM = [548, 640];
export const PLAZA = [700, 1330];
/** Balcões: centro x, altura do piso, rótulo. */
export const STATIONS = [
  { id: 'brasil', label: 'BRASIL', x: 762, y: 0 },
  { id: 'latam', label: 'AM. LATINA', x: 882, y: 62 },
  { id: 'eua', label: 'EUA', x: 1136, y: 62 },
  { id: 'europa', label: 'EUROPA', x: 1262, y: 0 },
];
/** Pisos em que dá para subir por baixo: [x0, x1, altura]. */
export const LEDGES = [
  [300, 352, 30], [372, 424, 56], [840, 926, 62], [1094, 1180, 62], [956, 1062, 31],
];
export const HOUSE_X = 92;
export const TOWER_X = 1662;

function cottage(p, x, y) {
  const w = 86;
  const wall = ['#8c5a4c', '#c4886a', '#efc096', '#ffdfb4'];
  const top = y - 46;
  p.rect(x, top, w, 46, wall[2]).rect(x, top, 5, 46, wall[3]).rect(x + w - 12, top, 12, 46, wall[1]);
  bricks(p, x, y - 9, w, 9, STONE, 'base');
  // Enxaimel
  for (const i of [0, 27, 56, w - 4]) p.rect(x + i, top, 4, 38, WOOD[2]).rect(x + i, top, 1, 38, WOOD[3]).rect(x + i + 3, top, 1, 38, WOOD[1]);
  p.rect(x, top + 17, w, 3, WOOD[2]).rect(x, top + 17, w, 1, WOOD[3]);
  p.line(x + 4, top + 16, x + 14, top + 1, WOOD[2]).line(x + 5, top + 16, x + 15, top + 1, WOOD[1]);
  p.line(x + 80, top + 16, x + 70, top + 1, WOOD[2]).line(x + 81, top + 16, x + 71, top + 1, WOOD[1]);
  roof(p, x - 9, top - 40, w + 18, 42, 34, PURPLE);
  p.rect(x + 24, top - 41, 57, 2, PURPLE[4]);
  // Chaminé
  bricks(p, x + 66, top - 54, 12, 24, STONE, 'cham');
  p.rect(x + 64, top - 56, 16, 3, STONE[3]).rect(x + 64, top - 53, 16, 1, STONE[0]);
  // Água-furtada
  p.rect(x + 34, top - 24, 20, 20, wall[2]);
  roof(p, x + 30, top - 36, 28, 14, 13, PURPLE);
  glass(p, x + 39, top - 18, 10, 9);
  // Porta e janelas
  p.rect(x + 35, y - 34, 18, 34, WOOD[1]).rect(x + 37, y - 32, 14, 32, WOOD[2]).rect(x + 37, y - 32, 3, 32, WOOD[3]).rect(x + 43, y - 32, 1, 32, WOOD[1]).rect(x + 48, y - 18, 2, 2, '#ffcf55');
  p.rect(x + 33, y - 3, 22, 3, STONE[3]).rect(x + 33, y - 1, 22, 1, STONE[1]);
  glass(p, x + 10, y - 26, 13, 12);
  glass(p, x + 64, y - 26, 13, 12);
  for (const i of [8, 62]) {
    p.rect(x + i, y - 13, 17, 4, WOOD[1]);
    foliage(p, [[x + i + 4, y - 14, 4], [x + i + 9, y - 15, 4], [x + i + 14, y - 14, 4]], LEAF.day, `floreira${i}`);
    for (const k of [2, 6, 11, 15]) p.set(x + i + k, y - 16 + (k % 3), k % 2 ? '#ff7d9c' : '#ffe06a').set(x + i + k + 1, y - 16 + (k % 3), '#ff7d9c');
  }
}

function fence(p, x, y, n) {
  for (let i = 0; i < n; i++) {
    p.rect(x + i * 9, y - 15, 4, 15, WOOD[3]).rect(x + i * 9, y - 15, 1, 15, WOOD[4]).rect(x + i * 9 + 3, y - 15, 1, 15, WOOD[1]).set(x + i * 9 + 1, y - 16, WOOD[4]).set(x + i * 9 + 2, y - 16, WOOD[3]);
  }
  for (const h of [11, 5]) p.rect(x - 2, y - h, n * 9, 2, WOOD[2]).rect(x - 2, y - h, n * 9, 1, WOOD[3]);
}

function lamp(p, x, y) {
  p.rect(x - 1, y - 58, 3, 58, '#33304e').rect(x - 1, y - 58, 1, 58, '#5a5880').rect(x - 4, y - 4, 9, 4, '#33304e').rect(x - 3, y - 8, 7, 4, '#45436a').rect(x - 6, y - 60, 13, 2, '#33304e');
  p.poly([[x - 5, y - 60], [x - 6, y - 71], [x + 7, y - 71], [x + 6, y - 60]], '#fff0b0').rect(x - 1, y - 71, 1, 11, '#ffcf55').rect(x - 7, y - 73, 15, 2, '#33304e').rect(x - 4, y - 76, 9, 3, '#45436a').rect(x, y - 78, 1, 2, '#33304e');
}

/** Balcão da guilda: toldo listrado, placa com fone, prateleiras e campainha. */
function guild(p, x, y) {
  const w = 104;
  bricks(p, x + 4, y - 72, w - 8, 72, ['#5c4a70', '#7c6690', '#a48cb0', '#cbb4cc', '#ecdce4'], 'guilda');
  p.rect(x + 10, y - 58, w - 20, 30, '#33224e');
  for (const j of [y - 48, y - 38]) p.rect(x + 12, j, w - 24, 2, WOOD[3]);
  const r = rng('prateleira');
  for (const j of [y - 49, y - 39]) for (let i = x + 14; i < x + w - 16; i += 6) p.rect(i, j - 5 - Math.floor(r() * 3), 4, 8, pick(r, ['#e0607c', '#f4b64c', '#58b8d8', '#8f6bea', '#67c48a'])).rect(i, j - 2, 4, 2, '#ffffff88'.slice(0, 7));
  p.rect(x + 10, y - 29, w - 20, 1, '#33224e');
  planks(p, x, y - 28, w, 28);
  p.rect(x - 3, y - 31, w + 6, 4, WOOD[4]).rect(x - 3, y - 28, w + 6, 1, WOOD[1]);
  for (const i of [10, 42, 74]) p.rect(x + i, y - 20, 20, 14, WOOD[2]).rect(x + i + 1, y - 19, 18, 12, WOOD[3]).rect(x + i + 1, y - 19, 18, 1, WOOD[4]);
  // Toldo com barra em bico
  for (let j = 0; j < 17; j++)
    for (let i = -6 - j / 3; i < w + 6 + j / 3; i++) {
      const s = Math.floor((i + 60) / 9) % 2;
      const ramp = s ? ['#e6dcff', '#ffffff'] : [PURPLE[2], PURPLE[3]];
      p.set(x + i, y - 82 + j, j < 3 ? ramp[1] : j > 13 ? mix(ramp[0], LINE, 0.22) : ramp[0]);
    }
  for (let i = -11; i < w + 11; i++) {
    const s = Math.floor((i + 60) / 9) % 2;
    const d = 5 - Math.abs(((i + 60) % 9) - 4);
    for (let j = 0; j < d; j++) p.set(x + i, y - 65 + j, s ? '#e6dcff' : PURPLE[2]);
  }
  // Placa com fone de ouvido
  const cx = x + w / 2;
  p.rect(cx - 38, y - 108, 76, 25, WOOD[1]).rect(cx - 36, y - 106, 72, 21, '#fbe9c4').rect(cx - 36, y - 106, 72, 1, '#ffffff');
  for (const i of [-28, 27]) p.rect(cx + i, y - 84, 2, 5, WOOD[0]);
  const hx = cx - 23;
  p.ellipse(hx, y - 95, 7.5, 7.5, PURPLE[1]).ellipse(hx, y - 94, 5.5, 6, '#fbe9c4').rect(hx - 8, y - 94, 17, 9, '#fbe9c4');
  for (const i of [-8, 5]) p.rect(hx + i, y - 96, 4, 7, PURPLE[2]).rect(hx + i, y - 96, 4, 1, PURPLE[4]);
  p.rect(hx + 7, y - 89, 1, 2, PURPLE[1]).rect(hx + 3, y - 87, 4, 1, PURPLE[1]);
  write(p, 'SUPORTE', cx - 9, y - 99, PURPLE[0]);
}

/** Guichê de uma região: arco de pedra, monitor aceso e placa com o nome. */
function station(p, s) {
  const y = TOP - s.y;
  const x = s.x - 24;
  bricks(p, x, y - 54, 48, 54, ['#4b5a86', '#6a7cab', '#8c9ecb', '#b0c0e4', '#d8e2f8'], s.id);
  roof(p, x - 5, y - 63, 58, 10, 8, PURPLE);
  // Vão onde a pessoa atendida aparece
  p.rect(x + 5, y - 41, 38, 41, '#26304f');
  for (let j = 0; j < 26; j++) for (let i = 0; i < 38; i++) if (dither(i, j) < 0.55 - Math.hypot(i - 19, j - 8) / 34) p.set(x + 5 + i, y - 41 + j, '#4a5c94');
  planks(p, x + 3, y - 13, 42, 13);
  p.rect(x + 1, y - 15, 46, 3, WOOD[4]).rect(x + 1, y - 13, 46, 1, WOOD[1]);
  const w = textWidth(s.label) + 10;
  sign(p, Math.round(s.x - w / 2), y - 55, s.label, { bg: PURPLE[2], hi: PURPLE[4], lo: PURPLE[0], ink: '#ffffff' });
}

function ledge(p, [x0, x1, h], stone) {
  const y = TOP - h;
  if (stone) {
    p.rect(x0, y, x1 - x0, 7, STONE[2]).rect(x0, y, x1 - x0, 2, STONE[4]).rect(x0, y + 6, x1 - x0, 1, STONE[0]);
    for (let x = x0 + 11; x < x1; x += 12) p.rect(x, y + 2, 1, 5, STONE[1]);
    for (const x of [x0 + 6, x1 - 11]) {
      p.rect(x, y + 7, 5, h - 7, WOOD[2]).rect(x, y + 7, 1, h - 7, WOOD[3]).rect(x + 4, y + 7, 1, h - 7, WOOD[1]);
      p.line(x + (x === x0 + 6 ? 5 : -1), y + 18, x + (x === x0 + 6 ? 14 : -10), y + 8, WOOD[2]).line(x + (x === x0 + 6 ? 5 : -1), y + 19, x + (x === x0 + 6 ? 15 : -11), y + 8, WOOD[1]);
    }
  } else {
    // Ilhota de terra com grama
    for (let i = 0; i < x1 - x0; i++) {
      const u = i / (x1 - x0 - 1);
      const d = Math.round(5 + Math.sin(u * Math.PI) * 11 + ((i * 7) % 3));
      for (let j = 0; j < d; j++) p.set(x0 + i, y + 3 + j, dither(i, j) < j / 20 ? '#6a4a56' : j < 3 ? '#a8705c' : '#875a58');
      p.rect(x0 + i, y, 1, 3, i % 5 === 0 ? '#5fa060' : '#74b85f').set(x0 + i, y, '#b9d873');
      if (i % 3 === 0) p.set(x0 + i, y + 3, '#4f8a58').set(x0 + i, y + 4, i % 2 ? '#4f8a58' : null);
    }
  }
}

function tower(p, x, y) {
  const w = 74;
  const S = ['#7a5a68', '#a07a7c', '#c89c8c', '#ecc6a0', '#ffe6bc'];
  bricks(p, x, y - 128, w, 128, S, 'torre');
  for (let j = 0; j < 128; j++) for (let i = w - 18; i < w; i++) if (dither(i, j) < (i - w + 18) / 40) p.set(x + i, y - 128 + j, S[0]);
  p.rect(x - 5, y - 132, w + 10, 6, S[3]).rect(x - 5, y - 132, w + 10, 1, S[4]).rect(x - 5, y - 127, w + 10, 1, S[0]);
  roof(p, x - 9, y - 188, w + 18, 57, 44, PURPLE);
  p.rect(x + w / 2 - 1, y - 199, 2, 12, '#ffcf55');
  for (const [i, j] of [[12, 112], [46, 112], [29, 84], [12, 58], [46, 58]]) {
    p.rect(x + i - 1, y - j - 4, 18, 26, S[0]).ellipse(x + i + 8, y - j - 3, 8, 7, S[0]);
    p.rect(x + i + 1, y - j - 2, 14, 22, '#ffd471').ellipse(x + i + 8, y - j - 2, 7, 6, '#fff0b4').rect(x + i + 7, y - j - 8, 2, 28, S[0]).rect(x + i + 1, y - j + 8, 14, 1, S[0]);
  }
  p.rect(x + 24, y - 40, 28, 40, WOOD[0]).ellipse(x + 38, y - 40, 14, 9, WOOD[0]).rect(x + 26, y - 38, 24, 38, WOOD[2]).ellipse(x + 38, y - 39, 12, 7, WOOD[2]).rect(x + 37, y - 45, 1, 45, WOOD[0]).rect(x + 33, y - 20, 2, 3, '#ffcf55').rect(x + 41, y - 20, 2, 3, '#ffcf55');
}

export function mainStrip() {
  const p = new Pix(MAIN_W, MAIN_H);
  const nz = noise('chao', MAIN_W);
  const r = rng('detalhes');
  const zone = (x) => Math.min(1, Math.max(0, (x - 440) / 160)) + Math.min(1, Math.max(0, (x - 1330) / 140));
  const blend = (a, x) => {
    const z = zone(x);
    return z <= 1 ? mix(a[0], a[1], z) : mix(a[1], a[2], z - 1);
  };
  // Árvores atrás de tudo
  tree(p, 52, TOP + 1, 27, ['#24304e', '#35525a', '#4e7a5c', '#86a562', '#e0bd72'], 3);
  tree(p, 246, TOP + 1, 31, ['#24304e', '#35525a', '#4e7a5c', '#86a562', '#e0bd72'], 8);
  tree(p, 500, TOP + 1, 26, ['#1f4a4a', '#2c6a52', '#46905a', '#78b560', '#c8d670'], 5);
  tree(p, 676, TOP + 1, 25, LEAF.day, 11);
  tree(p, 1392, TOP + 1, 30, ['#37532f', '#5a7434', '#8a963c', '#c0b94c', '#f4dc6c'], 14);
  tree(p, 1520, TOP + 1, 33, LEAF.gold, 9);
  tree(p, 1604, TOP + 1, 24, LEAF.gold, 21);
  tree(p, 1800, TOP + 1, 30, LEAF.gold, 27);
  cottage(p, HOUSE_X, TOP);
  tower(p, TOWER_X, TOP);
  fence(p, 196, TOP, 5);
  fence(p, 440, TOP, 6);
  fence(p, 1440, TOP, 6);
  // Placas
  p.rect(214, TOP - 34, 4, 34, WOOD[1]).rect(214, TOP - 34, 1, 34, WOOD[3]);
  sign(p, 208, TOP - 46, 'JORNADA', { arrow: true });
  p.rect(1584, TOP - 34, 4, 34, WOOD[1]).rect(1584, TOP - 34, 1, 34, WOOD[3]);
  sign(p, 1542, TOP - 46, 'UNIVERSIDADE', { arrow: true });
  // Praça
  for (const x of [716, 826, 942, 1076, 1196, 1316]) lamp(p, x, TOP);
  for (const s of STATIONS) station(p, s);
  guild(p, 957, TOP);
  for (const l of LEDGES) if (l[2] !== 31) ledge(p, l, l[0] > 700);
  // Bandeirinhas entre os postes
  const flags = (x0, x1, y0, sag) => {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const y = Math.round(y0 + Math.sin(u * Math.PI) * sag);
      p.set(x, y, LINE);
      if ((x - x0) % 9 === 4) for (let j = 0; j < 6; j++) p.rect(x - 3 + Math.ceil(j / 2), y + 1 + j, 7 - Math.ceil(j / 2) * 2, 1, ['#ffcf55', '#ff7d9c', '#6fe0e4', '#9266f0'][Math.floor((x - x0) / 9) % 4]);
    }
  };
  flags(716, 826, TOP - 77, 6);
  flags(1196, 1316, TOP - 77, 6);

  // Chão
  const G = { hi: ['#c7c27a', '#a9dc62', '#ffe07a'], a: ['#6b9a62', '#5fb452', '#d2ab48'], b: ['#456f58', '#35964b', '#a5803a'], c: ['#2e4f50', '#1f7146', '#75582e'] };
  const D = { hi: ['#c58c74', '#d6a066', '#e2ad6a'], a: ['#9a6464', '#b47c4c', '#c08a50'], b: ['#774a58', '#8d5c3c', '#97683e'], c: ['#54344a', '#64402e', '#6c4830'] };
  for (let x = 0; x < MAIN_W; x++) {
    const wet = x >= STREAM[0] && x < STREAM[1];
    const plaza = x >= PLAZA[0] && x < PLAZA[1];
    const lip = 6 + Math.round((nz(x, 3, 9) - 0.4) * 7);
    for (let y = 0; y < MAIN_H - TOP; y++) {
      if (wet) {
        // Barranco do riacho: a água em si é animada pelo jogo.
        const edge = Math.min(x - STREAM[0], STREAM[1] - 1 - x);
        if (edge < 7 - y * 0.06 + nz(x, y, 6) * 4 || y > 40) p.set(x, TOP + y, y > 40 ? blend(D.c, x) : dither(x, y) < 0.4 ? blend(D.b, x) : blend(D.c, x));
        continue;
      }
      const n = nz(x, y, 14);
      let c;
      if (plaza) {
        const row = Math.floor(y / 8);
        const off = row % 2 ? 9 : 0;
        const k = (x + off) % 18;
        const tone = (((Math.floor((x + off) / 18) * 37 + row * 91) % 7) + 7) % 7;
        const F = ['#5b5b7c', '#77789a', '#9597b6', '#b4b6d0', '#dcdeee'];
        if (y < 24) c = y === 0 ? F[4] : y % 8 === 7 || k === 17 ? F[0] : y % 8 === 0 || k === 0 ? F[3] : F[tone < 2 ? 1 : tone > 5 ? 3 : 2];
        else c = dither(x, y) < (y - 24) / 34 ? blend(D.c, x) : blend(D.b, x);
      } else if (y < lip) c = y === 0 ? blend(G.hi, x) : y < 2 + n * 3 ? blend(G.a, x) : dither(x, y) < 0.35 ? blend(G.c, x) : blend(G.b, x);
      else if (y === lip) c = blend(G.c, x);
      else if (y === lip + 1) c = blend(D.c, x);
      else c = dither(x, y) < (y - 6) / 58 ? (nz(x, y, 10) > 0.6 ? blend(D.b, x) : blend(D.c, x)) : dither(x + 3, y) < 0.25 + (n - 0.5) * 1.4 ? blend(D.a, x) : blend(D.b, x);
      p.set(x, TOP + y, c);
    }
  }
  // Pedras no barro, tufos e flores
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(r() * MAIN_W);
    const y = TOP + 18 + Math.floor(r() * 40);
    if ((x > STREAM[0] - 8 && x < STREAM[1] + 8) || (x > PLAZA[0] - 6 && x < PLAZA[1] && y < TOP + 30)) continue;
    const s = 1.6 + r() * 2.6;
    p.ellipse(x, y, s * 1.4, s, (xx, yy) => (yy < y - s * 0.2 ? '#b79a9c' : yy > y + s * 0.4 ? '#59424e' : '#8a6e78'));
  }
  for (let x = 2; x < MAIN_W; x += 2 + Math.floor(r() * 7)) {
    if ((x > STREAM[0] - 4 && x < STREAM[1] + 3) || (x > PLAZA[0] - 3 && x < PLAZA[1] + 2)) continue;
    const h = 2 + Math.floor(r() * 4);
    for (let j = 0; j < h; j++) p.set(x + (j > 2 ? 1 : 0), TOP - 1 - j, j === h - 1 ? blend(G.hi, x) : blend(G.a, x));
    if (r() < 0.16) {
      const c = pick(r, ['#ff8fb0', '#ffe06a', '#ffffff', '#c4a4ff', '#ff9a62']);
      p.rect(x, TOP - 2, 1, 2, blend(G.c, x)).set(x, TOP - 5, c).set(x - 1, TOP - 4, c).set(x + 1, TOP - 4, c).set(x, TOP - 3, c).set(x, TOP - 4, '#ffcf55');
    }
  }
  // Ponte
  for (let x = STREAM[0] - 8; x < STREAM[1] + 8; x++) {
    const k = (x - STREAM[0] + 8) % 9;
    p.rect(x, TOP, 1, 5, k === 8 ? WOOD[0] : k === 0 ? WOOD[4] : WOOD[3]).set(x, TOP, k === 8 ? WOOD[1] : WOOD[4]).rect(x, TOP + 5, 1, 3, WOOD[1]).set(x, TOP + 5, WOOD[2]);
  }
  for (let x = STREAM[0] - 6; x <= STREAM[1] + 4; x += 25) p.rect(x, TOP - 18, 4, 19, WOOD[2]).rect(x, TOP - 18, 1, 19, WOOD[4]).rect(x + 3, TOP - 18, 1, 19, WOOD[0]).rect(x - 1, TOP - 20, 6, 3, WOOD[3]).rect(x + 1, TOP + 8, 3, 30, WOOD[1]);
  for (let x = STREAM[0] - 4; x < STREAM[1] + 6; x++) {
    const d = Math.round(Math.sin((((x - STREAM[0] + 6) % 25) / 25) * Math.PI) * 4);
    p.set(x, TOP - 15 + d, WOOD[4]).set(x, TOP - 14 + d, WOOD[1]);
  }
  return p;
}

/** Terra abaixo da faixa principal: telas altas (celular em pé) mostram o subsolo. */
export function deepTile() {
  const p = new Pix(128, 96);
  const nz = noise('fundo', 128);
  const r = rng('fosseis');
  for (let y = 0; y < 96; y++) for (let x = 0; x < 128; x++) p.set(x, y, nz(x, y % 96, 16) + (dither(x, y) - 0.5) * 0.3 > 0.55 ? '#4a3040' : '#3a2436');
  for (let i = 0; i < 16; i++) {
    const x = 8 + Math.floor(r() * 112);
    const y = 8 + Math.floor(r() * 80);
    const s = 2 + r() * 3;
    p.ellipse(x, y, s * 1.5, s, (xx, yy) => (yy < y - s * 0.2 ? '#7a5a68' : '#5a3e4e'));
  }
  return p;
}
