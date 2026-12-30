// Objetos que se mexem em cada lugar: código, chamas, esteiras, robôs, cristais, coração, óculos, campo e fogueira.
import { Pix, mix, rng } from '../lib.mjs';
import { dither } from './nature.mjs';

const LINE = '#241636';
const frames = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

/** Pedaço de código: uma ficha com linhas coloridas que gira (6 quadros, 20×20). */
const code = (f) => {
  const p = new Pix(20, 20);
  const w = [16, 13, 7, 3, 7, 13][f];
  const x = Math.round(10 - w / 2);
  p.rect(x, 2, w, 16, '#23306e').rect(x, 2, w, 2, '#7f9cff').rect(x, 16, w, 2, '#141c48');
  if (w > 4) {
    const rows = [['#ff8fb0', 0.5, 0], ['#8ffcf0', 0.55, 0.2], ['#ffe06a', 0.4, 0.2], ['#b8f08a', 0.6, 0]];
    rows.forEach(([c, l, o], j) => p.rect(x + 1 + Math.round(o * w * 0.6), 5 + j * 3, Math.max(1, Math.round(l * w)), 1, c).rect(x + 1 + Math.round(o * w * 0.6), 6 + j * 3, Math.max(1, Math.round(l * w * 0.7)), 1, mix(c, '#23306e', 0.55)));
  }
  return p.outline(LINE);
};
/** Caneca fumegante da mesa (2 quadros, 14×20). */
const mug = (f) => {
  const p = new Pix(14, 20);
  p.rect(3, 11, 8, 8, '#d8a24a').rect(3, 11, 2, 8, '#ffd98a').rect(3, 10, 8, 2, '#fff6e0').rect(11, 13, 2, 1, '#a8702e').rect(12, 13, 1, 4, '#a8702e').rect(11, 16, 2, 1, '#a8702e');
  for (const [x, y] of f ? [[5, 6], [6, 4], [8, 7], [8, 2]] : [[5, 7], [4, 5], [8, 6], [9, 3]]) p.set(x, y, '#c9d2f0');
  return p;
};

/** Chama do braseiro: 3 tamanhos (fraca, média, forte) × 4 quadros, 22×32, base em y = 31. */
const flame = (n) => {
  const p = new Pix(22, 32);
  const size = Math.floor(n / 4);
  const f = n % 4;
  const h = [10, 19, 28][size];
  const w = [3.4, 5.6, 7.6][size];
  for (let j = 0; j < h; j++) {
    const t = j / h;
    const sway = Math.sin(t * 4 + f * 1.57) * t * [1, 2, 3][size];
    const half = w * Math.sin(Math.min(1, 0.32 + t * 0.9) * Math.PI) ** 0.8 * (1 - t * 0.35) + (t < 0.2 ? w * 0.35 : 0);
    for (let x = -half; x <= half; x++) {
      const d = Math.abs(x) / half + t * 0.55;
      p.set(11 + x + sway, 31 - j, d < 0.42 ? '#fffbe0' : d < 0.72 ? '#ffe06a' : d < 1.05 ? '#ff9a3c' : '#e2503c');
    }
  }
  for (const [x, y] of [[5, 9], [16, 5], [9, 2]]) if (size > 0 && (f + x) % 3 === 0) p.set(x, 31 - h + y - 3, '#ffcf55');
  return p.outline('#7a2038');
};

/** Esteira: 104×16, a lona corre em 4 quadros. */
const belt = (f) => {
  const p = new Pix(104, 18);
  p.rect(2, 1, 100, 12, '#20264a').rect(2, 1, 100, 2, '#8fa2cc').rect(2, 11, 100, 2, '#141834').rect(4, 4, 96, 6, '#39446e');
  for (let x = -8; x < 100; x += 8) for (let j = 0; j < 6; j++) if (x + f * 2 + j >= 4 && x + f * 2 + j < 99) p.rect(x + f * 2 + j, 4 + j, 2, 1, '#5a6aa0');
  for (const x of [8, 95]) p.ellipse(x, 7, 5, 5, '#8fa2cc').ellipse(x, 7, 3, 3, '#4c5a8c').set(x - 1 + (f % 2), 6 + Math.floor(f / 2), '#e8eefc');
  for (const x of [14, 50, 86]) p.rect(x, 13, 4, 5, '#2c3458').rect(x, 13, 1, 5, '#6a7ab0');
  return p.outline(LINE);
};

/** Formulário: em branco e feito (18×20). */
const form = (f) => {
  const p = new Pix(18, 20);
  p.rect(2, 2, 14, 16, '#fff6e0').rect(2, 2, 14, 1, '#ffffff').rect(14, 3, 2, 15, '#e0cfae').rect(2, 17, 14, 1, '#c8b48c').rect(4, 4, 7, 2, '#6f8ff0');
  for (let j = 0; j < 3; j++) p.rect(4, 8 + j * 3, 2, 2, f ? '#3fbf7a' : '#c8b48c').rect(7, 8 + j * 3, f ? 6 : 7, 1, f ? '#5a4a78' : '#d8c8a4').rect(7, 9 + j * 3, f ? 4 : 0, 1, '#a89ab8');
  if (f) p.ellipse(12, 14, 4, 4, '#3fbf7a').line(10, 14, 12, 16, '#ffffff').line(12, 16, 15, 12, '#ffffff');
  return p.outline(LINE);
};

/** Robô da esteira: dormindo, aprendendo ×2 e trabalhando ×4 (34×44, pés em y = 42). */
const robot = (n) => {
  const p = new Pix(34, 44);
  const mood = n === 0 ? 'off' : n < 3 ? 'learn' : 'work';
  const k = mood === 'work' ? n - 3 : n - 1;
  const y = mood === 'off' ? 3 : mood === 'work' ? [0, 1, 2, 1][k] : k;
  const M = mood === 'off' ? ['#3a4060', '#565e84', '#747da6', '#9aa4c8'] : ['#4c5a8c', '#7f90be', '#b4c4ea', '#eef4ff'];
  // Corpo sobre rodinha
  p.ellipse(17, 38, 7, 4.4, '#20264a').ellipse(17, 37.5, 4, 2.4, '#5d6c9c').rect(14, 31, 6, 4, M[0]);
  p.rect(8, 18 + y * 0.5, 18, 15, M[2]).rect(8, 18 + y * 0.5, 4, 15, M[3]).rect(22, 18 + y * 0.5, 4, 15, M[1]).rect(8, 31 + y * 0.5, 18, 2, M[0]);
  // Cabeça com tela
  p.rect(16, 0 + y, 2, 4, M[1]).rect(15, 0 + y, 4, 2, mood === 'off' ? '#6a5868' : mood === 'work' ? '#5ff2e2' : k ? '#ffcf55' : '#ff9a3c');
  p.rect(5, 4 + y, 24, 14, M[2]).rect(5, 4 + y, 24, 2, M[3]).rect(26, 6 + y, 3, 12, M[1]).rect(8, 7 + y, 17, 8, '#121838').rect(3, 8 + y, 2, 6, M[1]).rect(29, 8 + y, 2, 6, M[1]);
  if (mood === 'off') p.rect(11, 11 + y, 4, 1, '#4c5a8c').rect(18, 11 + y, 4, 1, '#4c5a8c');
  else if (mood === 'learn') p.ellipse(13, 11 + y, 2.2, 2.4, '#ffcf55').ellipse(20, 11 + y, 2.2, 2.4, '#ffcf55').set(13 + k, 10 + y, '#fffbe0').set(20 + k, 10 + y, '#fffbe0');
  else for (const x of [11, 18]) p.set(x, 11 + y, '#5ff2e2').rect(x + 1, 10 + y, 2, 1, '#5ff2e2').set(x + 3, 11 + y, '#5ff2e2');
  // Braços: trabalhando, um carimba enquanto o outro sobe
  const a = mood === 'work' ? [6, 0, -4, 2][k] : 4;
  const b = mood === 'work' ? [-4, 2, 6, 0][k] : 4;
  p.line(7, 21 + y * 0.5, 3, 23 + a, M[1]).line(7, 22 + y * 0.5, 3, 24 + a, M[0]).rect(1, 24 + a, 4, 4, M[2]);
  p.line(26, 21 + y * 0.5, 30, 23 + b, M[1]).line(26, 22 + y * 0.5, 30, 24 + b, M[0]).rect(29, 24 + b, 4, 4, M[2]);
  return p.outline(LINE);
};

/** Quatro cristais (losango, triângulo, hexágono, gota): apagado e aceso ×2, 24×32. */
const GEM = [['#0f7f9c', '#2cc7d6', '#8ffcf0'], ['#a8325c', '#f0608c', '#ffb8cc'], ['#b8742a', '#ffb83c', '#fff0a8'], ['#4a7a2a', '#7fcf4a', '#dcff9c']];
const SHAPE = [
  [[12, 2], [21, 14], [12, 28], [3, 14]],
  [[12, 3], [22, 26], [2, 26]],
  [[7, 4], [17, 4], [22, 15], [17, 27], [7, 27], [2, 15]],
  [[12, 1], [19, 13], [20, 20], [16, 27], [8, 27], [4, 20], [5, 13]],
];
const crystal = (n) => {
  const p = new Pix(24, 32);
  const g = GEM[Math.floor(n / 3)];
  const f = n % 3;
  const [lo, md, hi] = f ? g : g.map((c) => mix(c, '#7d98a8', 0.42));
  p.poly(SHAPE[Math.floor(n / 3)], (x, y) => {
    const u = (x - 12) / 10 + (y - 15) / 26;
    return u < -0.42 ? hi : u < 0.12 ? (dither(x, y) < 0.18 ? hi : md) : u < 0.5 ? md : lo;
  });
  p.line(12, 6, 8, 15, f ? '#ffffff' : hi).line(8, 15, 11, 24, hi);
  if (f) p.rect(7, 9 + f, 2, 3, '#ffffff').set(15, 20 - f, '#ffffff');
  return p.outline(LINE);
};

/** Coração do santuário: 0 apagado, 1 a 4 aceso batendo (56×52). */
const heart = (n) => {
  const p = new Pix(56, 52);
  const s = n === 0 ? 0.86 : [1, 1.14, 1.04, 0.96][n - 1];
  const C = n === 0 ? ['#7c96a4', '#9ab4bc', '#b8d0d2', '#d8e8e4'] : ['#a81e4a', '#e23c58', '#ff7a78', '#ffd0c0'];
  for (let y = 0; y < 52; y++)
    for (let x = 0; x < 56; x++) {
      const u = (x + 0.5 - 28) / (19 * s);
      const v = -(y + 0.5 - 27) / (18 * s);
      if ((u * u + v * v - 1) ** 3 - u * u * v ** 3 > 0) continue;
      // Facetas de cristal
      const facet = Math.floor((u + v * 0.6) * 2.2) + Math.floor((v - u * 0.5) * 2);
      const l = v * 0.55 - u * 0.45 + ((facet % 2) + 2) % 2 * 0.22;
      p.set(x, y, l > 0.62 ? C[3] : l > 0.24 ? C[2] : l > -0.3 ? C[1] : C[0]);
    }
  p.rect(17, 16, 4, 2, n ? '#ffffff' : C[3]).rect(16, 18, 2, 4, n ? '#ffffff' : C[3]);
  return p.outline(LINE);
};

/** Óculos de RV flutuando sobre o pedestal (4 quadros, 30×24). */
const headset = (f) => {
  const p = new Pix(30, 24);
  const y = 5 + [0, 1, 2, 1][f];
  p.rect(1, y + 3, 4, 3, '#35437c').rect(25, y + 3, 4, 3, '#222c58').rect(5, y, 20, 11, '#e8eefc').rect(5, y, 20, 2, '#ffffff').rect(5, y + 9, 20, 2, '#a8b8e0').rect(7, y + 3, 16, 5, '#16245c').rect(7, y + 3, 16, 2, '#2cc7d6').rect(9 + f * 3, y + 3, 3, 4, '#d6fffa').rect(13, y + 9, 4, 2, '#7f90be');
  return p.outline(LINE);
};

/** Estação do tempo: mastro, conchas girando e painel solar (4 quadros, 44×82). */
const vane = (f) => {
  const p = new Pix(44, 82);
  p.rect(20, 14, 3, 68, '#c8d4e8').rect(20, 14, 1, 68, '#ffffff').rect(22, 14, 1, 68, '#7f8cb0').line(21, 66, 12, 81, '#8a96b8').line(21, 66, 31, 81, '#7f8cb0');
  // Conchas do anemômetro
  const r = [[-14, 0], [-9, 2], [2, 3], [10, 1]][f];
  const q = [[13, 1], [8, -1], [-3, -2], [-11, 0]][f];
  for (const [d, e] of [r, q]) p.line(21, 13, 21 + d, 12 + e, '#5a688c').ellipse(21 + d, 12 + e, 4, 3.4, '#ff7a5c').rect(19 + d, 10 + e, 2, 1, '#ffd0b0');
  p.ellipse(21.5, 12.5, 2.6, 2.6, '#33304e');
  // Biruta, painel solar e caixa com a tela
  p.rect(23, 26, 4, 1, '#5a688c').poly([[27, 22], [41, 24 + (f % 2)], [41, 28 + (f % 2)], [27, 31]], (x) => (Math.floor((x - 27) / 4) % 2 ? '#ffffff' : '#ff7a5c'));
  p.poly([[2, 36], [18, 31], [18, 41], [2, 46]], (x, y) => ((x + 1) % 5 === 0 || (y + Math.round(x / 3)) % 5 === 0 ? '#8fc4ff' : '#23408c'));
  p.rect(13, 48, 18, 15, '#e8eefc').rect(13, 48, 18, 2, '#ffffff').rect(27, 50, 4, 13, '#a8b8e0').rect(15, 52, 11, 7, '#143a34').rect(16, 57 - [1, 3, 2, 4][f], 2, [1, 3, 2, 4][f] + 1, '#8ffcb0').rect(19, 57 - [3, 1, 4, 2][f], 2, [3, 1, 4, 2][f] + 1, '#8ffcb0').rect(22, 57 - [2, 4, 1, 3][f], 2, [2, 4, 1, 3][f] + 1, '#8ffcb0');
  return p.outline(LINE);
};

/** Irrigador: parado e girando ×2 (16×24). A água é feita de gotas pelo jogo. */
const sprinkler = (f) => {
  const p = new Pix(16, 24);
  p.rect(7, 8, 3, 16, '#5a7fb0').rect(7, 8, 1, 16, '#a8d0f4').rect(4, 20, 9, 4, '#3f5a8c').rect(4, 20, 9, 1, '#7fa8d8');
  p.rect(f === 1 ? 2 : f === 2 ? 5 : 3, 4, f === 2 ? 7 : 11, 3, '#ffcf55').rect(f === 2 ? 5 : 3, 4, 7, 1, '#fff3b8').rect(7, 2, 3, 6, '#d8952e');
  return p.outline(LINE);
};

/** Composteira: fechada, abrindo e aberta com brotos ×2 (48×46). */
const compost = (f) => {
  const p = new Pix(48, 46);
  const lid = [0, 6, 13, 13][f];
  if (f > 1) {
    p.ellipse(24, 21, 15, 5, '#4a3020');
    for (const [x, h] of [[14, 9], [22, 13], [30, 10], [36, 7]]) {
      const s = f === 3 ? 1 : 0;
      p.line(x, 21, x + s, 21 - h, '#4f9c3c').ellipse(x - 2 + s, 20 - h, 3, 2, '#8fdc5a').ellipse(x + 3 + s, 22 - h, 3, 2, '#6abf48');
    }
  }
  for (let j = 0; j < 23; j++) p.rect(5, 22 + j, 38, 1, j % 6 === 5 ? '#2c5c34' : j % 6 === 0 ? '#8fd07a' : '#4f9c50').rect(36, 22 + j, 7, 1, j % 6 === 5 ? '#234a2c' : '#3a7c42');
  p.rect(5, 22, 3, 23, '#7ac46c');
  // Símbolo de folha
  p.poly([[17, 38], [18, 30], [28, 27], [30, 35], [24, 40]], '#e8ffc0').line(18, 39, 28, 29, '#4f9c50');
  if (f < 2) p.rect(3, 17 - lid, 42, 5, '#3a7c42').rect(3, 17 - lid, 42, 2, '#a8e08c').rect(20, 14 - lid, 8, 3, '#2c5c34');
  else p.poly([[43, 22], [47, 5], [44, 4], [39, 20]], '#3a7c42').line(44, 4, 40, 20, '#a8e08c');
  return p.outline(LINE);
};

/** Placa ESP32 no poste: apagada, acesa e enviando dados ×2 (26×44). */
const esp = (f) => {
  const p = new Pix(26, 44);
  p.rect(12, 24, 3, 20, '#8a96b8').rect(12, 24, 1, 20, '#d8e2f8').rect(9, 41, 9, 3, '#5a688c');
  p.rect(4, 13, 18, 13, '#1f8f5a').rect(4, 13, 18, 1, '#7ff0b0').rect(4, 25, 18, 1, '#136a40').rect(8, 16, 9, 6, '#1a1430').rect(9, 17, 4, 1, '#8a96b8');
  for (let x = 5; x < 21; x += 2) p.set(x, 24, '#ffcf55');
  p.rect(19, 15, 2, 2, f ? '#d6fffa' : '#0f5a38');
  p.outline(LINE);
  for (const r of f === 2 ? [4] : f === 3 ? [4, 8] : []) for (let a = -0.85; a <= 0.85; a += 0.1) p.set(13 + Math.sin(a) * r, 13 - Math.cos(a) * r, '#5ff2e2');
  return p;
};

/** Bomba da irrigação: parada e girando ×2 (34×28). */
const pump = (f) => {
  const p = new Pix(34, 28);
  p.rect(1, 18, 32, 4, '#7fa8d8').rect(1, 18, 32, 1, '#d6ecff').rect(6, 6, 18, 18, '#3f5a8c').rect(6, 6, 18, 2, '#8fb8f0').rect(24, 9, 6, 10, '#e2503c').rect(24, 9, 6, 2, '#ff9a7c').rect(5, 24, 21, 3, '#33304e');
  p.ellipse(15, 15, 6.4, 6.4, '#1a2448');
  const a = f ? (f - 1) * 0.6 : 0.3;
  for (let k = 0; k < 4; k++) p.line(15, 15, 15 + Math.cos(a + (k * Math.PI) / 2) * 5, 15 + Math.sin(a + (k * Math.PI) / 2) * 5, '#ffcf55');
  p.rect(26, 13, 2, 2, f ? '#8ffcb0' : '#5a1c34');
  return p.outline(LINE);
};

/** Colmeia de caixas com abelhas (4 quadros, 48×56). */
const hive = (f) => {
  const p = new Pix(48, 56);
  p.rect(12, 50, 4, 6, '#7d4c2a').rect(32, 50, 4, 6, '#5f3820');
  for (const [y, c, hi, lo] of [[22, '#ffcf55', '#fff3b8', '#d8952e'], [36, '#f0b440', '#ffe08a', '#c07c24']]) {
    p.rect(8, y, 32, 14, c).rect(8, y, 32, 2, hi).rect(34, y, 6, 14, lo).rect(8, y + 13, 32, 1, lo).rect(19, y + 5, 10, 2, lo);
  }
  p.rect(5, 17, 38, 5, '#c8d4e8').rect(5, 17, 38, 1, '#ffffff').rect(36, 18, 7, 4, '#8a96b8').rect(16, 45, 14, 3, '#3a2018');
  p.outline(LINE);
  for (let k = 0; k < 5; k++) {
    const a = (f / 4) * Math.PI * 2 + k * 1.9;
    const x = Math.round(23 + Math.cos(a * (k % 2 ? 1 : -1) + k) * (13 + k * 2));
    const y = Math.round((k < 3 ? 9 : 42) + Math.sin(a + k * 2) * 5);
    p.rect(x, y, 3, 2, '#ffd84a').rect(x + 1, y, 1, 2, '#241636').rect(x + ((f + k) % 2), y - 1, 2, 1, '#ffffff');
  }
  return p;
};

/** Armadilha de pragas entre as folhas: um cartão amarelo no arame, com insetos em volta (4 quadros, 44×48). */
const trap = (f) => {
  const p = new Pix(44, 48);
  p.rect(21, 8, 2, 40, '#8a5a34').rect(21, 8, 1, 40, '#c08a50').rect(12, 8, 20, 2, '#8a5a34');
  const s = [0, 1, 0, -1][f];
  p.rect(14 + s, 13, 16, 19, '#ffe14a').rect(14 + s, 13, 16, 2, '#fff8b0').rect(27 + s, 15, 3, 17, '#e0b428').line(22, 10, 22 + s, 13, '#c8d4e8');
  for (const [x, y] of [[17, 18], [23, 21], [18, 26], [25, 28]]) p.rect(x + s, y, 2, 2, '#4a3020').set(x + s - 1, y, '#8a769c').set(x + s + 2, y, '#8a769c');
  for (const [x, w] of [[9, 9], [22, 11], [35, 8]]) p.ellipse(x, 44, w, 6, '#4f9c50').ellipse(x - 2, 42, w * 0.6, 4, '#8fd07a').ellipse(x + 1, 44, w * 0.3, 2.4, '#d8f0a8');
  p.outline(LINE);
  for (const [x, y] of [[[5, 16], [7, 13], [9, 16], [7, 19]][f], [[37, 24], [35, 21], [38, 18], [40, 21]][f]]) p.rect(x, y, 3, 2, '#c03a52').rect(x + (f % 2), y - 1, 2, 1, '#ffd0d8');
  return p;
};

/** Grimório aberto, com páginas que brilham (4 quadros, 44×40). */
const book = (f) => {
  const p = new Pix(44, 40);
  const y = 18 + [0, 1, 2, 1][f];
  p.poly([[3, y + 4], [21, y + 8], [21, y + 17], [3, y + 13]], '#6a3ad2').poly([[40, y + 4], [22, y + 8], [22, y + 17], [40, y + 13]], '#4a229c');
  p.poly([[5, y], [21, y + 5], [21, y + 14], [5, y + 10]], '#fff6e0').poly([[38, y], [22, y + 5], [22, y + 14], [38, y + 10]], '#e8d8b4');
  for (let j = 0; j < 3; j++) p.line(8, y + 3 + j * 3, 18, y + 6 + j * 3, '#9a86b8').line(25, y + 6 + j * 3, 35, y + 3 + j * 3, '#8a769c');
  p.rect(21, y + 5, 2, 12, '#ffcf55');
  const r = rng(`runa${f}`);
  for (let i = 0; i < 7; i++) {
    const x = 8 + r() * 28;
    const q = 2 + r() * 14;
    p.set(x, q, '#8ffcf0');
    if (i % 2) p.set(x + 1, q, '#d6fffa').set(x, q + 1, '#5ff2e2');
  }
  return p.outline(LINE);
};

/** Fogueira (6 quadros, 40×42, base em y = 41). */
const fire = (f) => {
  const p = new Pix(40, 42);
  p.line(8, 40, 30, 34, '#7d4c2a').line(8, 41, 30, 35, '#4a2a18').line(32, 40, 10, 34, '#86532e').line(32, 41, 10, 35, '#5f3820').line(12, 40, 27, 40, '#b57c46');
  for (const [cx, w, h, k] of [[13, 5, 17, 1], [27, 5, 19, 2], [20, 9, 32, 0]])
    for (let j = 0; j < h; j++) {
      const t = j / h;
      const sway = Math.sin(t * 4.4 + (f / 6) * Math.PI * 2 + k * 2) * t * 3.4;
      const half = w * Math.sin(Math.min(1, 0.34 + t * 0.86) * Math.PI) ** 0.8;
      for (let x = -half; x <= half; x++) {
        const d = Math.abs(x) / half + t * 0.6;
        p.set(cx + x + sway, 38 - j, d < 0.4 ? '#fffbe0' : d < 0.76 ? '#ffe06a' : d < 1.12 ? '#ff9a3c' : '#e2503c');
      }
    }
  return p.outline('#5a1c34');
};

export const PROPS = {
  code: frames(6, code),
  mug: frames(2, mug),
  flame: frames(12, flame),
  belt: frames(4, belt),
  form: frames(2, form),
  robot: frames(7, robot),
  crystal: frames(12, crystal),
  heart: frames(5, heart),
  headset: frames(4, headset),
  vane: frames(4, vane),
  sprinkler: frames(3, sprinkler),
  compost: frames(4, compost),
  esp: frames(4, esp),
  pump: frames(3, pump),
  hive: frames(4, hive),
  trap: frames(4, trap),
  book: frames(4, book),
  fire: frames(6, fire),
};
