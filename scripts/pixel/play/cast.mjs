// Quem divide a tela com o mago: pessoas atendidas, chamados (três tipos), orbes de XP, portal e bichos.
import { Pix, mix, rng } from '../lib.mjs';
import { dither } from './nature.mjs';

const LINE = '#241636';
const frames = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
/** Repete os quadros em branco: o clarão de quando a magia acerta. */
const withFlash = (list) => [...list, ...list.map((f) => f.clone().map(() => '#ffffff'))];

/* Pessoas: 24×28, do peito para cima. Quadros: calma ×2, aflita ×2, feliz ×2. */
const PEOPLE = {
  brasil: { skin: ['#8a5236', '#b06f48', '#cf8f62'], hair: ['#1f1418', '#3a2628'], top: ['#1f7a5a', '#35a878', '#6fd6a0'], curly: true },
  latam: { skin: ['#a8683f', '#cf8f5e', '#ebb584'], hair: ['#2a1a1a', '#4a2e28'], top: ['#a83a52', '#d85a6a', '#f48c8c'], long: true },
  eua: { skin: ['#b8785c', '#e2a880', '#fbd0a8'], hair: ['#8a4a22', '#c07a34'], top: ['#2f5aa8', '#4a82d8', '#86b4f4'], cap: true },
  europa: { skin: ['#bc8068', '#ecb898', '#ffdcc0'], hair: ['#b88a34', '#ecc45c'], top: ['#6a4a9c', '#8f6bca', '#bc9af0'], bun: true },
};

function person(k, f) {
  const q = PEOPLE[k];
  const p = new Pix(24, 28);
  const mood = f < 2 ? 'calm' : f < 4 ? 'sad' : 'glad';
  const o = f % 2 ? 1 : 0;
  const y = mood === 'glad' ? 4 - o * 2 : 5 + o * (mood === 'sad' ? 0 : 1);
  const x = 12 + (mood === 'sad' ? (o ? 1 : -1) : 0);
  // Tronco
  p.poly([[x - 6, 28], [x - 5, y + 14], [x + 5, y + 14], [x + 6, 28]], (xx) => (xx < x - 3 ? q.top[2] : xx > x + 2 ? q.top[0] : q.top[1]));
  p.rect(x - 2, y + 12, 4, 3, q.skin[0]);
  if (q.long) p.rect(x - 7, y + 4, 3, 13, q.hair[0]).rect(x + 5, y + 4, 2, 13, q.hair[0]).rect(x - 7, y + 4, 1, 11, q.hair[1]);
  // Rosto
  p.ellipse(x, y + 7, 5.6, 6, (xx, yy) => (xx > x + 2 || yy > y + 11 ? q.skin[1] : q.skin[2]));
  // Cabelo
  p.ellipse(x, y + 3.4, 6.4, 4.2, (xx, yy) => (yy < y + 2 && xx < x + 1 ? q.hair[1] : q.hair[0]));
  p.rect(x - 4, y + 5, 8, 2, q.skin[2]);
  if (q.curly) for (const [a, b] of [[-6, 3], [-6, 6], [5, 3], [5, 6], [-3, -1], [1, -1], [4, 0]]) p.rect(x + a, y + b, 2, 2, q.hair[1]);
  if (q.bun) p.ellipse(x, y - 1, 3, 2.6, q.hair[1]);
  if (q.cap) p.rect(x - 6, y + 1, 12, 3, '#d8484e').rect(x - 5, y - 1, 10, 2, '#f0686a').rect(x + 3, y + 4, 6, 1, '#a8343c');
  // Olhos e boca
  const e = y + 8;
  if (mood === 'glad') p.set(x - 3, e, LINE).set(x - 2, e - 1, LINE).set(x - 1, e, LINE).set(x + 1, e, LINE).set(x + 2, e - 1, LINE).set(x + 3, e, LINE).rect(x - 1, e + 2, 3, 2, '#7a1f33').rect(x - 1, e + 2, 3, 1, '#ffffff');
  else {
    p.rect(x - 3, e - 1, 1, 2, LINE).rect(x + 2, e - 1, 1, 2, LINE);
    if (mood === 'sad') p.set(x - 4, e - 2, LINE).set(x - 3, e - 3, LINE).set(x + 2, e - 3, LINE).set(x + 3, e - 2, LINE).rect(x - 1, e + 3, 3, 1, LINE).set(x + 5, y + 3 + o, '#8fe4ff').set(x + 5, y + 4 + o, '#5fc4f0');
    else p.rect(x - 1, e + 3, 3, 1, q.skin[0]);
  }
  // Braços
  const arm = (x0, y0, x1, y1) => {
    p.line(x0, y0, x1, y1, q.top[1]).line(x0, y0 + 1, x1, y1 + 1, q.top[0]);
    p.rect(x1 - 1, y1 - 2, 2, 2, q.skin[2]);
  };
  if (mood !== 'calm') for (const d of [-1, 1]) arm(x + d * 5, y + 15, x + d * (mood === 'glad' ? 9 : 7), y + 6);
  return p.outline(LINE);
}

/* Chamados: 34×30, com o centro em (17, 15) e, no que anda, os pés em y = 28. */
const RED = ['#6a1238', '#a81e4a', '#e23c58', '#ff7a78', '#ffc2a8'];

/** Falha: um besouro de código, com antenas que faíscam. */
function bug(f) {
  const p = new Pix(34, 30);
  const o = [0, 1, 0, -1][f];
  for (let i = 0; i < 3; i++) {
    const s = (f + i) % 2 ? 1 : -1;
    for (const d of [-1, 1]) p.line(17 + d * (4 + i * 2), 22, 17 + d * (8 + i * 2) + s, 26, '#4a1030').line(17 + d * (8 + i * 2) + s, 26, 17 + d * (8 + i * 2) + s, 28, '#4a1030');
  }
  p.ellipse(17, 17 - Math.abs(o), 11, 8.6, (x, y) => {
    const l = (17 - x) * 0.05 + (16 - y) * 0.09;
    return RED[l > 0.55 ? 4 : l > 0.2 ? 3 : l > -0.35 ? 2 : l > -0.7 ? 1 : 0];
  });
  const y = 17 - Math.abs(o);
  p.line(17, y - 8, 17, y - 1, RED[0]);
  for (const [a, b] of [[-6, -3], [5, -4], [-8, 1], [7, 1]]) p.rect(17 + a, y + b, 3, 2, RED[0]);
  // Rosto: olhos grandes zangados
  p.ellipse(17, y + 4, 8, 4.6, '#3a0c2c');
  for (const d of [-4, 4]) p.ellipse(17 + d, y + 3.5, 2.8, 3, '#ffffff').rect(16 + d + (o > 0 ? 1 : 0), y + 3, 2, 3, LINE);
  p.line(11, y - 1, 15, y + 1, RED[1]).line(23, y - 1, 19, y + 1, RED[1]);
  // Antenas
  for (const d of [-1, 1]) p.line(17 + d * 4, y - 8, 17 + d * 7, y - 12 + o, '#4a1030').rect(16 + d * 7, y - 14 + o, 2, 2, f % 2 ? '#fff3b8' : '#5ff2e2');
  return p.outline(LINE);
}

/** Janela de erro que flutua, com barra de título, X e cara de poucos amigos. */
function dialog(f) {
  const p = new Pix(34, 30);
  const y = 4 + [0, 1, 1, 0][f];
  p.rect(3, y, 28, 20, '#ece8f8').rect(3, y, 28, 6, '#4a5fd0').rect(3, y, 28, 1, '#8aa0f8').rect(3, y + 19, 28, 1, '#a8a0c8').rect(30, y + 6, 1, 14, '#a8a0c8');
  p.rect(5, y + 2, 9, 2, '#c8d4ff').rect(25, y + 1, 5, 4, '#e23c58').set(26, y + 2, '#fff').set(28, y + 2, '#fff').set(27, y + 3, '#fff');
  for (const x of [10, 21]) p.ellipse(x + 1, y + 11, 3, 3, '#ffffff').rect(x, y + 10, 2, 3, LINE);
  p.line(7, y + 7, 12, y + 9, '#e23c58').line(7, y + 8, 12, y + 10, '#a81e4a').line(26, y + 7, 21, y + 9, '#e23c58').line(26, y + 8, 21, y + 10, '#a81e4a');
  p.rect(13, y + 15, 8, 3, '#e23c58').rect(14, y + 15, 2, 1, '#fff').rect(18, y + 15, 2, 1, '#fff');
  for (const [x, h] of [[8, 2], [17, 4], [25, 1]]) p.rect(x, y + 20, 2, h + (f % 2), '#8aa0f8');
  return p.outline(LINE);
}

/** Pedido urgente: envelope com asas e lacre vermelho. */
function mail(f) {
  const p = new Pix(34, 30);
  const wing = [-9, -4, 3, -4][f];
  const y = 10 + [1, 0, -1, 0][f];
  for (const d of [-1, 1]) {
    const x = 17 + d * 8;
    p.poly([[x, y + 3], [x + d * 8, y + 3 + wing], [x + d * 7, y + 7 + wing * 0.5], [x, y + 8]], '#ffffff');
    p.line(x, y + 6, x + d * 6, y + 6 + wing * 0.6, '#bcd0f4');
  }
  p.rect(7, y, 20, 14, '#fff0cc').rect(7, y + 12, 20, 2, '#e0b87c').rect(25, y, 2, 14, '#e8c890');
  p.line(7, y, 17, y + 7, '#c89658').line(26, y, 17, y + 7, '#c89658').line(7, y + 1, 17, y + 8, '#ffffff');
  p.ellipse(17, y + 8, 4, 4, '#e23c58').rect(16, y + 5, 2, 4, '#ffffff').rect(16, y + 10, 2, 1, '#ffffff');
  p.rect(11, y + 3, 1, 2, LINE).rect(22, y + 3, 1, 2, LINE);
  return p.outline(LINE);
}

/** Orbe de XP girando (8 quadros, 12×12). */
function orb(f) {
  const p = new Pix(12, 12);
  const w = [4, 3.4, 2.2, 0.9, 2.2, 3.4, 4, 4][f];
  p.ellipse(6, 6, w, 4.4, (x, y) => (x < 6 - w * 0.3 ? '#fff3b8' : x > 6 + w * 0.4 ? '#d8952e' : y < 4 ? '#fff3b8' : '#ffcf55'));
  if (w > 2) p.rect(6, 4, 1, 4, '#b8742a').set(5, 5, '#b8742a').set(7, 6, '#b8742a');
  if (f === 6) p.set(3, 3, '#fff').set(4, 2, '#fff');
  return p.outline(LINE);
}

/** Portal: anel de cristal com redemoinho (6 quadros, 44×68). */
function portal(f) {
  const p = new Pix(44, 68);
  const cx = 22;
  const cy = 34;
  for (let y = 0; y < 68; y++)
    for (let x = 0; x < 44; x++) {
      const dx = (x + 0.5 - cx) / 19;
      const dy = (y + 0.5 - cy) / 31;
      const d = Math.hypot(dx, dy);
      if (d > 1) continue;
      const a = Math.atan2(dy, dx) + (f / 6) * ((Math.PI * 2) / 3) - d * 5;
      const s = Math.sin(a * 3);
      p.set(x, y, d > 0.88 ? (s > 0 ? '#d6fffa' : '#5ff2e2') : d > 0.76 ? '#1ea3b8' : s > 0.45 ? '#c4a4ff' : s > -0.1 ? '#6a3ad2' : d < 0.25 ? '#120826' : '#2c1460');
    }
  return p.outline(LINE);
}

/** Passarinho (4 quadros batendo asa, 12×10) e borboleta (2 quadros). */
const bird = (f) => {
  const p = new Pix(14, 12);
  const w = [-4, -1, 3, -1][f];
  p.rect(4, 5, 6, 3, '#f4f8ff').rect(9, 4, 3, 3, '#f4f8ff').set(12, 5, '#ffb84d').set(10, 5, LINE).rect(2, 6, 2, 1, '#b8c8e8').rect(5, 7, 4, 1, '#b8c8e8');
  p.line(6, 5, 5, 5 + w, '#d8e4fa').line(7, 5, 6, 5 + w, '#d8e4fa').line(8, 5, 6, 5 + w, '#b8c8e8');
  return p.outline(LINE);
};
const butterfly = (f) => {
  const p = new Pix(9, 8);
  if (f) p.rect(3, 1, 1, 5, '#ff9ac0').rect(5, 1, 1, 5, '#ff9ac0');
  else p.rect(1, 1, 3, 3, '#ff9ac0').rect(5, 1, 3, 3, '#ff9ac0').rect(2, 4, 2, 2, '#ffd06a').rect(5, 4, 2, 2, '#ffd06a');
  return p.rect(4, 1, 1, 5, LINE);
};

/** Superfície do riacho: 48×40, 4 quadros, reflexos que correm. */
function water(f) {
  const p = new Pix(48, 40);
  const r = rng('riacho');
  // Cada linha tem a própria corrente: os reflexos são traços na horizontal que correm para a direita.
  for (let y = 0; y < 40; y++) {
    const phase = r() * 48;
    const span = 0.55 + r() * 0.75;
    for (let x = 0; x < 48; x++) {
      const s = Math.sin(((x - f * 12 + phase) / 48) * Math.PI * 2) + Math.sin(((x - f * 12 + phase * 2) / 48) * Math.PI * 4) * 0.6;
      const deep = mix('#3f9ad6', '#1f4680', Math.min(1, y / 34));
      p.set(x, y, y === 0 ? '#e4fbff' : y === 1 ? '#9fe4fa' : y % 3 === 0 && s > span ? mix('#a6e8fb', deep, Math.min(1, y / 26)) : y % 3 === 1 && s > span + 0.3 ? mix('#63bce8', deep, Math.min(1, y / 30)) : deep);
    }
  }
  return p;
}

/** Balão do guichê: pedido aberto e pedido resolvido (17×19). */
const bubble = (f) => {
  const p = new Pix(19, 21);
  const [bg, lo] = f ? ['#3fbf7a', '#23855a'] : ['#e23c58', '#a81e4a'];
  p.ellipse(9.5, 9, 7.5, 7.5, (x, y) => (y > 12 ? lo : y < 4 ? mix(bg, '#ffffff', 0.35) : bg));
  p.poly([[6, 15], [13, 15], [9.5, 20]], lo);
  if (f) p.line(6, 9, 8, 11, '#ffffff').line(6, 10, 8, 12, '#ffffff').line(8, 11, 13, 6, '#ffffff').line(8, 12, 13, 7, '#ffffff');
  else p.rect(8, 4, 3, 6, '#ffffff').rect(8, 11, 3, 2, '#ffffff');
  return p.outline(LINE);
};

/** Lua cheia com crateras e um halo discreto. */
const moon = () => {
  const p = new Pix(120, 120);
  for (let y = 0; y < 120; y++)
    for (let x = 0; x < 120; x++) {
      const d = Math.hypot(x + 0.5 - 60, y + 0.5 - 60);
      const crater = [[54, 55, 4], [66, 62, 5], [58, 68, 3], [67, 51, 2.4]].some(([a, b, q]) => Math.hypot(x - a, y - b) < q);
      if (d < 17) p.set(x, y, Math.hypot(x - 54, y - 54) > 20 ? '#a9b8dc' : crater ? '#c4cfe8' : '#f4f1e0');
      else if (d < 44 && dither(x, y) < 0.34 * (1 - (d - 17) / 27) ** 1.6) p.set(x, y, '#7f9ad0');
    }
  return p;
};

/** Sol com halo pontilhado, um por hora do dia (120×120). */
const SUN = { night: null, dawn: ['#fff3c0', '#ffd98a', '#ffb07a'], day: ['#ffffff', '#fffbe0', '#e4f6ff'], gold: ['#fffbe0', '#ffe28a', '#ffc070'], morning: ['#ffffff', '#fffbe0', '#fff2c4'], sunset: ['#fff3c0', '#ffce7a', '#ff9a72'] };
const sun = (t) => {
  if (t === 'night') return moon();
  const p = new Pix(120, 120);
  const r = t === 'day' ? 15 : t === 'morning' ? 18 : 24;
  // De dia o halo é curto: grande, o pontilhado branco virava ruído no azul.
  const reach = t === 'day' || t === 'morning' ? 36 : 59;
  for (let y = 0; y < 120; y++)
    for (let x = 0; x < 120; x++) {
      const d = Math.hypot(x + 0.5 - 60, y + 0.5 - 60);
      if (d < r) p.set(x, y, d < r - 3 ? SUN[t][0] : SUN[t][1]);
      else if (d < reach && dither(x, y) < 0.62 * (1 - (d - r) / (reach - r)) ** 1.7) p.set(x, y, d < r + 9 ? SUN[t][1] : SUN[t][2]);
    }
  return p;
};

export const SPRITES = {
  bubble: frames(2, bubble),
  sun: Object.keys(SUN).map(sun),
  people: Object.keys(PEOPLE).flatMap((k) => frames(6, (f) => person(k, f))),
  bug: withFlash(frames(4, bug)),
  dialog: withFlash(frames(4, dialog)),
  mail: withFlash(frames(4, mail)),
  orb: frames(8, orb),
  portal: frames(6, portal),
  bird: frames(4, bird),
  butterfly: frames(2, butterfly),
  water: frames(4, water),
};
