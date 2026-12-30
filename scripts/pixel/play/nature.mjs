// Céu, nuvens, montanhas e árvores do jogo novo. A luz vem sempre de cima e da esquerda.
import { Pix, hex, mix, rng } from '../lib.mjs';

/** Bayer 8×8: degradê pontilhado mais fino que o 4×4 da arte antiga. */
const B8 = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    m = Array.from({ length: n * 2 }, (_, y) =>
      Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [[0, 2], [3, 1]][y < n ? 0 : 1][x < n ? 0 : 1]),
    );
  }
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();
export const dither = (x, y) => B8[y & 7][x & 7];

/** Ruído suave de valor, periódico em `w` na horizontal. */
export function noise(seed, w) {
  const r = rng(seed);
  const t = Array.from({ length: 4096 }, r);
  const at = (i, j, n) => t[((((i % n) + n) % n) * 57 + j * 131 + n * 7) & 4095];
  return (x, y, cell) => {
    const n = Math.max(1, Math.round(w / cell));
    const fx = (x / w) * n;
    const fy = y / cell;
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const s = (v) => v * v * (3 - 2 * v);
    const u = s(fx - i);
    const v = s(fy - j);
    return (at(i, j, n) * (1 - u) + at(i + 1, j, n) * u) * (1 - v) + (at(i, j + 1, n) * (1 - u) + at(i + 1, j + 1, n) * u) * v;
  };
}

/** Horas do dia: paradas do céu (topo → horizonte), névoa e rampas das camadas distantes. */
export const TIMES = {
  night: {
    sky: ['#0b0d2e', '#10143c', '#171c4e', '#1f2862', '#2a3878', '#38508e', '#4b6ca2', '#6188b0'],
    haze: '#34508a',
    rock: ['#1a2050', '#232c62', '#2e3b76', '#40528c'], snow: ['#5a72a8', '#86a0cc'],
    hill: ['#141c42', '#1b2650', '#24345f'],
    cloud: ['#1a2150', '#252f64', '#33417a', '#465890', '#5f74a8'],
  },
  dawn: {
    sky: ['#2b2468', '#4a3288', '#7d459c', '#bd5f9d', '#ee8590', '#ffb183', '#ffd59a', '#ffeabf'],
    haze: '#f7a694',
    rock: ['#4b3a86', '#65499a', '#8c62ae', '#b985bd'], snow: ['#d5a6d2', '#ffd9d0'],
    hill: ['#3f3a78', '#54498a', '#6d5b9b'],
    cloud: ['#9c5a9c', '#d47d9f', '#ffab9e', '#ffd6b4', '#fff1d6'],
  },
  day: {
    sky: ['#1f5cc4', '#2f78dc', '#4b97ee', '#70b5f8', '#98d0fd', '#c0e6ff', '#dff5ff', '#f2fcff'],
    haze: '#bfe3fb',
    rock: ['#5b86c4', '#739dd4', '#92b8e4', '#b5d3f1'], snow: ['#bcd9f3', '#dcedfb'],
    hill: ['#4d93a0', '#61a8a2', '#7fbfa6'],
    cloud: ['#8db8e6', '#b4d5f5', '#d9ecfc', '#f4fbff', '#ffffff'],
  },
  gold: {
    sky: ['#3f55a8', '#6a6dbb', '#a183bd', '#dc9ba6', '#fbb887', '#ffd37c', '#ffe89a', '#fff6c8'],
    haze: '#ffcf8f',
    rock: ['#6d5a9a', '#8b6fa6', '#b58bac', '#e0aca8'], snow: ['#f0c4b0', '#fff0cc'],
    hill: ['#6b7a62', '#87905f', '#aaa766'],
    cloud: ['#a97a9e', '#d99a94', '#ffbf8a', '#ffe0a0', '#fff7d4'],
  },
  morning: {
    sky: ['#3a7fc8', '#5a9fdc', '#83bdea', '#aad6f2', '#cdeaf4', '#e6f6ee', '#fbf6da', '#ffefc4'],
    haze: '#d8f0e4',
    rock: ['#7fa6c8', '#98bcd6', '#b6d2e2', '#d4e6ea'], snow: ['#dcebf0', '#ffffff'],
    hill: ['#6fb0a4', '#8cc6b0', '#aedcbe'],
    cloud: ['#a8cde0', '#cfe6ee', '#eef8f4', '#fffdf2', '#ffffff'],
  },
  sunset: {
    sky: ['#231a55', '#432a74', '#73398a', '#ac4c8c', '#de6684', '#fb8a72', '#ffb468', '#ffdc84'],
    haze: '#e8808a',
    rock: ['#3c2c68', '#54397c', '#76488a', '#a85f92'], snow: ['#c882a0', '#ffc0a4'],
    hill: ['#35285e', '#493468', '#624070'],
    cloud: ['#6a3a80', '#a44c88', '#e06c84', '#ff9f7c', '#ffd292'],
  },
};

export const SKY_H = 420;
export function sky(time) {
  const p = new Pix(32, SKY_H);
  const { sky: s } = TIMES[time];
  const steps = (s.length - 1) * 4;
  for (let y = 0; y < SKY_H; y++) {
    // O horizonte fica embaixo; telas mais altas repetem a cor do topo.
    const t = Math.min(1, Math.max(0, (y - 120) / (SKY_H - 121))) * steps;
    for (let x = 0; x < 32; x++) {
      const i = Math.min(steps, Math.floor(t) + (t % 1 > dither(x, y) ? 1 : 0)) / 4;
      const k = Math.min(s.length - 2, Math.floor(i));
      p.set(x, y, mix(s[k], s[k + 1], i - k));
    }
  }
  return p;
}

/** Nuvem de verão: bolhas com base reta; a sombra segue a forma de cada bolha. */
export function cloud(time, w, h, seed) {
  const p = new Pix(w, h);
  const r = rng(`nuvem${seed}`);
  const { cloud: c } = TIMES[time];
  const blobs = [];
  const n = Math.round(w / 7);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const top = Math.sin(u * Math.PI) ** 0.8;
    const rad = 3 + top * h * (0.2 + r() * 0.13);
    blobs.push([w * (0.1 + 0.8 * u) + (r() - 0.5) * 5, Math.max(rad + 1, h - 3 - rad * (0.5 + top * r())), rad]);
  }
  blobs.sort((a, b) => a[1] - b[1]);
  for (const [bx, by, rad] of blobs)
    for (let y = Math.floor(by - rad); y <= by + rad; y++)
      for (let x = Math.floor(bx - rad); x <= bx + rad; x++) {
        const dx = (x + 0.5 - bx) / rad;
        const dy = (y + 0.5 - by) / rad;
        if (dx * dx + dy * dy > 1 || y > h - 3) continue;
        const l = -dx * 0.45 - dy * 0.8 + 0.35 - (y / h) * 0.55 + (dither(x, y) - 0.5) * 0.16;
        p.set(x, y, c[Math.max(0, Math.min(4, Math.floor(2.2 + l * 2.4)))]);
      }
  for (let x = 0; x < w; x++) if (p.alpha(x, h - 3)) p.set(x, h - 3, c[0]);
  return p;
}

export const ROCK_W = 720;
export const ROCK_H = 130;
/** Montanhas com cumeeira: lado do sol claro, lado oposto escuro, neve no alto, névoa no pé. */
export function mountains(time) {
  const p = new Pix(ROCK_W, ROCK_H);
  const T = TIMES[time];
  const nz = noise('rocha', ROCK_W);
  const list = [
    [60, 78, 96], [170, 104, 120], [262, 70, 84], [360, 92, 118], [470, 118, 130], [560, 76, 90], [660, 96, 112],
    [110, 52, 70], [316, 50, 66], [420, 58, 70], [610, 54, 66], [10, 58, 80],
  ].sort((a, b) => b[1] - a[1]);
  for (const [px, h, half] of list)
    for (let dx = -half; dx <= half; dx++) {
      const x = (((px + dx) % ROCK_W) + ROCK_W) % ROCK_W;
      const rough = (nz(x, h, 22) - 0.5) * 16 + (nz(x, h + 40, 8) - 0.5) * 6;
      const top = Math.round(ROCK_H - h * (1 - (Math.abs(dx) / half) ** 0.92) - rough * (Math.abs(dx) / half < 0.96 ? Math.min(1, Math.abs(dx) / 12) : 0));
      for (let y = Math.max(0, top); y < ROCK_H; y++) {
        const depth = y - (ROCK_H - h);
        const ridge = (nz(px, y, 13) - 0.5) * 22 + depth * 0.16;
        const spur = Math.sin(dx * 0.16 + (nz(x, y, 18) - 0.5) * 7 + depth * 0.05);
        const lit = dx < ridge;
        let i = lit ? (spur > 0.15 ? 3 : 2) : spur > 0.5 ? 1 : 0;
        const snowLine = h * 0.3 + (nz(x, y, 9) - 0.5) * 20;
        let c = depth < snowLine && h > 66 ? (lit ? T.snow[1] : T.snow[0]) : T.rock[i];
        const fog = Math.max(0, (y - ROCK_H + 62) / 62) * 0.85;
        c = mix(c, T.haze, Math.floor(fog * 6 + dither(x, y) * 0.99) / 6);
        p.set(x, y, c);
      }
    }
  return p;
}

/** Copa de árvore: bolhas iluminadas de cima, com folhas de 2 px. */
export function foliage(p, blobs, ramp, seed, { rim } = {}) {
  const r = rng(seed);
  const jitter = Array.from({ length: 256 }, r);
  const at = (x, y) => jitter[((x >> 1) * 13 + (y >> 1) * 37) & 255];
  for (const [bx, by, rx, ry = rx] of blobs)
    for (let y = Math.floor(by - ry - 1); y <= by + ry + 1; y++)
      for (let x = Math.floor(bx - rx - 1); x <= bx + rx + 1; x++) {
        const dx = (x + 0.5 - bx) / rx;
        const dy = (y + 0.5 - by) / ry;
        const e = at(x, y);
        if (dx * dx + dy * dy > 0.82 + e * 0.3) continue;
        const l = -dx * 0.5 - dy * 0.75 + (e - 0.5) * 0.75;
        const i = Math.max(0, Math.min(ramp.length - 1, Math.floor(ramp.length * (0.5 + l * 0.52))));
        p.set(x, y, ramp[i]);
      }
  if (rim) p.outline(rim);
  return p;
}

export const LEAF = {
  night: ['#0e1838', '#18294e', '#234064', '#386480', '#6d9aa6'],
  morning: ['#1f6e62', '#2f9470', '#52b980', '#8edd98', '#daf7bc'],
  sunset: ['#3a2342', '#66384e', '#9a4f50', '#d0744e', '#ffb46a'],
  dawn: ['#1f2f4a', '#2c4a58', '#3f6a5e', '#6b8f63', '#b7a96a'],
  day: ['#14503f', '#1f7146', '#35964b', '#66bb52', '#a9dc62'],
  gold: ['#4a3c2c', '#7a5a2c', '#ab7c2e', '#dba63c', '#ffd763'],
};

export function tree(p, x, y, size, ramp, seed, trunk = ['#3a2216', '#5c3821', '#86552f']) {
  const r = rng(`arvore${seed}`);
  const h = Math.round(size * 1.15);
  for (let i = 0; i < h; i++) {
    const w = Math.max(2, Math.round(size * 0.13 + (i < 4 ? (4 - i) * 0.9 : 0)));
    const bend = Math.sin(i / 13 + seed) * 1.6;
    for (let k = -w; k <= w; k++) p.set(x + k + bend, y - i, k < -w * 0.3 ? trunk[2] : k < w * 0.4 ? trunk[1] : trunk[0]);
  }
  const cy = y - h - size * 0.32;
  const blobs = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    blobs.push([x + Math.cos(a) * size * 0.62, cy + Math.sin(a) * size * 0.42 + size * 0.08, size * (0.34 + r() * 0.12)]);
  }
  blobs.push([x, cy, size * 0.62, size * 0.5], [x - size * 0.2, cy - size * 0.24, size * 0.44, size * 0.36]);
  blobs.sort((a, b) => b[1] - a[1]);
  foliage(p, blobs, ramp, `copa${seed}`);
}

export function bush(p, x, y, w, ramp, seed) {
  const r = rng(`moita${seed}`);
  const b = [];
  for (let i = 0; i < 5; i++) b.push([x + (i - 2) * w * 0.2, y - w * 0.12 - Math.sin((i / 4) * Math.PI) * w * 0.14, w * (0.15 + r() * 0.07)]);
  foliage(p, b, ramp, `m${seed}`);
  for (let yy = y; yy < y + w; yy++) for (let xx = x - w; xx <= x + w; xx++) p.clear(xx, yy);
}

export const HILL_W = 640;
export const HILL_H = 70;
/** Colinas com mata: duas ondas, copas pequenas na crista, névoa embaixo. */
export function hills(time) {
  const p = new Pix(HILL_W, HILL_H);
  const T = TIMES[time];
  const r = rng('mata');
  const wave = (x, a) => a.reduce((s, [k, amp, ph]) => s + amp * Math.sin((Math.PI * 2 * k * x) / HILL_W + ph), 0);
  const layers = [[22, [[2, 9, 0], [5, 4, 2]], 0], [40, [[3, 7, 1], [7, 3, 0]], 1]];
  for (const [base, parts, k] of layers) {
    const ramp = [T.hill[0], T.hill[1], T.hill[2]].map((c) => mix(c, T.haze, k ? 0.08 : 0.38));
    for (let x = 0; x < HILL_W; x++) {
      const top = Math.round(base + wave(x, parts));
      for (let y = top; y < HILL_H; y++) p.set(x, y, dither(x, y) < (y - top) / 60 ? ramp[0] : ramp[1]);
    }
    for (let x = 0; x < HILL_W; x += 5) {
      const s = 3 + r() * 4.5;
      const y = base + wave(x, parts) + 2;
      for (const off of [0, -HILL_W]) foliage(p, [[x + off, y, s, s * 0.85]], ramp, `h${x}${k}`);
    }
  }
  return p.map((c, x, y) => {
    const fog = Math.max(0, (y - 34) / 36) * 0.55;
    return mix(c, hex(T.haze), Math.floor(fog * 5 + dither(x, y) * 0.99) / 5);
  });
}
