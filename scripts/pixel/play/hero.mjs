// O mago do jogo novo. Cada quadro sai de uma pose (quadril, pés, cajado, capa, ponta do chapéu), então
// a corrida tem oito quadros de verdade e a capa e o chapéu chegam sempre um pouco depois do corpo.
// Quadro de 80×64 px, pés em y = 60, corpo centrado em x = 36, virado para a direita.
import { Pix, sheet } from '../lib.mjs';

export const W = 80;
export const H = 64;
export const CX = 36;
export const FLOOR = 60;

const P = {
  line: '#1b0f33',
  v0: '#2c1460', v1: '#4a229c', v2: '#6a3ad2', v3: '#9266f0', v4: '#c4a4ff',
  g0: '#8f5a1e', g1: '#d8952e', g2: '#ffcf55', g3: '#fff3b8',
  n0: '#141a38', n1: '#222c58', n2: '#35437c', n3: '#5063a4',
  s0: '#a35f48', s1: '#d3906c', s2: '#f0bd94', s3: '#ffdcb8',
  h0: '#1d1012', h1: '#3a2119', h2: '#623823', h3: '#8a5434',
  b0: '#2f1a14', b1: '#5a3524', b2: '#84523a',
  w0: '#4a2a18', w1: '#7d4c2a', w2: '#b3774a',
  c0: '#0f7f9c', c1: '#2cc7d6', c2: '#8ffcf0', c3: '#ffffff',
  white: '#ffffff', lens: '#dceeff', mouth: '#7a1f33', blush: '#ee9a80',
};

const seg = (p, x0, y0, x1, y1, r, c) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = y0 + ((y1 - y0) * i) / n;
    for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++)
      for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++)
        if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r + 0.3) p.set(xx, yy, typeof c === 'function' ? c(xx, yy, i / n) : c);
  }
};

/** Joelho por cinemática inversa: dois ossos de mesmo tamanho, dobrando para a frente. */
const knee = (hx, hy, fx, fy, len) => {
  const dx = fx - hx;
  const dy = fy - hy;
  const d = Math.min(Math.hypot(dx, dy), len * 2 - 0.01);
  const k = Math.sqrt(len * len - (d / 2) ** 2);
  const m = Math.hypot(dx, dy) || 1;
  return [hx + dx / 2 + (dy / m) * k, hy + dy / 2 - (dx / m) * k];
};

function leg(p, hx, hy, foot, near) {
  const [fx, fy, toe = 0] = foot;
  const [kx, ky] = knee(hx, hy, fx, fy - 2, 6.4);
  const c = near ? P.n2 : P.n1;
  seg(p, hx, hy, kx, ky, 1.7, c);
  seg(p, kx, ky, fx, fy - 2, 1.4, near ? P.n1 : P.n0);
  // Bota: cano, peito do pé e sola. `toe` levanta a ponta.
  const [a, b, d] = near ? [P.b2, P.b1, P.b0] : [P.b1, P.b0, P.b0];
  const x = Math.round(fx);
  const y = Math.round(fy);
  p.rect(x - 2, y - 4, 4, 2, a);
  for (let i = -2; i <= 4; i++) {
    const up = i > 1 ? Math.round((toe * (i - 1)) / 3) : 0;
    p.set(x + i, y - 2 - up, i > 2 ? a : b).set(x + i, y - 1 - up, b).set(x + i, y - up, d);
  }
  if (near) p.set(x + 2, y - 2 - (toe ? 1 : 0), '#a86f50');
}

/**
 * Capa: uma tira que sai do ombro e cai (`wind` 0) ou voa para trás (`wind` 1 = quase na horizontal).
 * Cada ponto da espinha gira um pouco mais que o anterior, com uma onda que corre até a barra.
 */
function cape(p, sx, sy, { wind = 0, wave = 0, len = 21 }) {
  let x = sx;
  let y = sy;
  const steps = len * 3;
  const cells = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = wind * (0.55 + 0.75 * t) + Math.sin(t * 5 - wave) * (0.06 + Math.abs(wind) * 0.3) * t;
    x -= (Math.sin(a) * len) / steps;
    y += (Math.cos(a) * len) / steps;
    const half = 4.5 + t * 4.6;
    // Perpendicular à espinha: a borda de trás (u = 0) é a que pega luz.
    for (let k = 0; k <= half * 4; k++) {
      const u = k / (half * 4);
      const d = (u - 0.5) * half * 2;
      const xx = Math.round(x + d * Math.cos(a));
      const yy = Math.round(y + d * Math.sin(a) + Math.sin(u * 9 + wave) * t * 0.9);
      if (yy > FLOOR - 1) continue;
      const fold = Math.sin(u * 10 + t * 2.5 + wave * 0.6);
      cells.push([xx, yy, t > 0.955 ? (u < 0.45 ? P.g2 : P.g1) : u < 0.13 ? P.v3 : fold > 0.5 ? P.v2 : fold < -0.55 ? P.v0 : P.v1]);
    }
  }
  for (const c of cells) p.set(...c);
}

function torso(p, x, y, hx, hy, { flare = 0, sway = 0 }) {
  // Túnica: do ombro à barra, um palmo abaixo do quadril; a barra acompanha o passo.
  const hem = hy + 3;
  for (let yy = Math.round(y); yy <= hem; yy++) {
    if (yy >= FLOOR) continue;
    const t = (yy - y) / (hem - y);
    const cx = x + (hx - x) * Math.min(1, t * 1.3) + sway * t * t;
    const half = 5 + t * 2.2 + flare * t * t;
    for (let xx = Math.round(cx - half); xx <= Math.round(cx + half); xx++) {
      const u = (xx - (cx - half)) / (half * 2);
      let c = u < 0.2 ? P.n3 : u < 0.62 ? P.n2 : u < 0.86 ? P.n1 : P.n0;
      if (yy >= hem - 0.5) c = u < 0.6 ? P.v3 : P.v2;
      p.set(xx, yy, c);
    }
    // Faixa dourada que desce pela frente
    if (t > 0.1) p.set(Math.round(cx + 2), yy, yy >= hem - 0.5 ? P.g2 : P.g1);
  }
  // Cinto com fivela
  const by = Math.round(hy - 1);
  for (let xx = Math.round(hx - 6); xx <= Math.round(hx + 6); xx++) p.set(xx, by, P.b1).set(xx, by + 1, P.b0);
  p.rect(Math.round(hx + 1), by, 3, 2, P.g2).set(Math.round(hx + 3), by + 1, P.g1);
  // Gola
  for (let i = -5; i <= 5; i++) p.set(Math.round(x + i), Math.round(y), i < -1 ? P.v4 : P.v3).set(Math.round(x + i * 0.8), Math.round(y) + 1, P.v2);
  p.set(Math.round(x + 2), Math.round(y) + 1, P.g3).set(Math.round(x + 2), Math.round(y) + 2, P.g2);
}

const HEAD = [
  '....hhhhhhhhhhhh....',
  '..hhHHhhhhHHhhhhh...',
  '.hhHHhhhhHHhhhhhhh..',
  '.hHHhhhhhhhhshhhhh..',
  'hhHhhhhhhsshsshshh..',
  'hhHhhhhsssssssssss..',
  'hhhhhhssssssssssss..',
  'hhhhsssssssssssssS..',
  '.hhSssssssssssssss..',
  '.hhSSssssssssssssss.',
  '..hhSsssssssssssssS.',
  '...hSssssssssssssS..',
  '....rSsssssssssrr...',
  '.....rrSsssssrrr....',
  '.......rrrrrrr......',
];

function head(p, x, y, { eyes = 'open', mouth = 'smile' }) {
  const ox = Math.round(x) - 9;
  const oy = Math.round(y);
  p.grid(HEAD, { h: P.h1, H: P.h2, s: P.s2, S: P.s1, r: '#bb7f62' }, ox, oy);
  // Luz de cima: testa e maçã do rosto; mechas com brilho.
  for (const [a, b] of [[9, 6], [10, 6], [11, 6], [14, 6]]) p.set(ox + a, oy + b, P.s3);
  for (const [a, b] of [[3, 1], [4, 1], [9, 1], [2, 3], [9, 2]]) p.set(ox + a, oy + b, P.h3);
  for (const [a, b] of [[0, 7], [1, 8], [1, 9], [2, 10], [5, 0], [15, 0], [17, 3]]) p.set(ox + a, oy + b, P.h0);
  // Franja sob a aba
  for (const [a, b] of [[8, 4], [9, 4], [9, 5], [12, 4], [13, 4], [13, 5], [16, 4], [17, 4], [17, 5]]) p.set(ox + a, oy + b, P.h1);
  // Orelha
  p.set(ox + 3, oy + 8, P.s1).set(ox + 4, oy + 8, P.s2).set(ox + 3, oy + 9, P.s0).set(ox + 4, oy + 9, P.s1);
  // Óculos: armação preta grossa, lente de perto maior que a de longe.
  const lens = (lx, w) => {
    p.rect(ox + lx, oy + 6, w, 1, P.line).rect(ox + lx, oy + 10, w, 1, P.line);
    p.rect(ox + lx, oy + 6, 1, 5, P.line).rect(ox + lx + w - 1, oy + 6, 1, 5, P.line);
    p.rect(ox + lx + 1, oy + 7, w - 2, 3, eyes === 'open' ? P.white : P.s3);
    if (eyes === 'open') {
      p.rect(ox + lx + w - 4, oy + 7, 2, 3, P.h0).set(ox + lx + w - 4, oy + 7, P.white);
      p.set(ox + lx + 1, oy + 9, P.lens);
    } else if (eyes === 'shut') p.rect(ox + lx + 1, oy + 9, w - 2, 1, P.h0);
    else if (eyes === 'happy') p.rect(ox + lx + 2, oy + 7, w - 4, 1, P.h0).set(ox + lx + 1, oy + 8, P.h0).set(ox + lx + w - 2, oy + 8, P.h0);
    else p.set(ox + lx + 1, oy + 7, P.h0).set(ox + lx + 2, oy + 8, P.h0).set(ox + lx + 1, oy + 9, P.h0).set(ox + lx + 3, oy + 8, P.h0);
  };
  lens(6, 6);
  lens(13, 5);
  p.set(ox + 12, oy + 7, P.line).set(ox + 5, oy + 7, P.line).set(ox + 4, oy + 7, P.line);
  if (eyes === 'vr') {
    // Óculos de realidade virtual: caixa escura com visor aceso e a fita na cabeça.
    p.rect(ox + 1, oy + 7, 5, 2, P.n0).rect(ox + 5, oy + 5, 14, 7, P.line).rect(ox + 6, oy + 5, 12, 1, P.n3).rect(ox + 7, oy + 7, 11, 3, P.c1).rect(ox + 7, oy + 7, 11, 1, P.c2).rect(ox + 15, oy + 7, 2, 1, P.white).rect(ox + 6, oy + 11, 12, 1, P.n1);
  }
  // Nariz, bochecha e boca
  p.set(ox + 13, oy + 11, P.s1).set(ox + 12, oy + 11, P.s1);
  p.set(ox + 7, oy + 11, P.blush).set(ox + 8, oy + 11, P.blush).set(ox + 17, oy + 11, P.blush);
  if (mouth === 'smile') {
    p.rect(ox + 9, oy + 12, 6, 1, P.white).set(ox + 8, oy + 12, P.s0).set(ox + 15, oy + 11, P.s0);
    p.rect(ox + 10, oy + 13, 4, 1, P.s0);
  } else if (mouth === 'open') {
    p.rect(ox + 10, oy + 12, 5, 1, P.white).rect(ox + 10, oy + 13, 5, 1, P.mouth).rect(ox + 11, oy + 14, 3, 1, P.mouth).set(ox + 9, oy + 12, P.s0);
  } else p.rect(ox + 11, oy + 12, 4, 2, P.mouth).set(ox + 11, oy + 12, P.white);
}

/** Chapéu: aba em elipse e cone que dobra para trás. `tip` puxa a ponta (x para trás, y para baixo). */
function hat(p, x, y, { tip = [0, 0], tilt = 0 }) {
  const by = y + 2;
  const n = 17;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const bend = t > 0.45 ? ((t - 0.45) / 0.55) ** 1.6 : 0;
    const cx = x + 0.5 - bend * (6 + tip[0]) - t * 1.2;
    const cy = by - i + bend * (4.5 + tip[1]);
    const half = 7.4 * (1 - t) ** 0.85 + 0.9;
    for (let xx = Math.round(cx - half); xx <= Math.round(cx + half); xx++) {
      const u = (xx - (cx - half)) / (half * 2);
      const c = u < 0.2 ? P.v4 : u < 0.46 ? P.v3 : u < 0.78 ? P.v2 : P.v1;
      p.set(xx, cy, c).set(xx, cy + 1, c);
    }
  }
  // Dobra do tecido e estrela
  p.set(x - 1, by - 9, P.v1).set(x, by - 9, P.v1).set(x + 1, by - 8, P.v1).set(x - 4, by - 11, P.v1).set(x - 3, by - 11, P.v1);
  p.set(x + 1, by - 7, P.g3).rect(x, by - 6, 3, 1, P.g2).set(x + 1, by - 6, P.g3).set(x + 1, by - 5, P.g1);
  // Faixa
  for (let xx = -8; xx <= 8; xx++) {
    const c = xx < -5 ? P.g3 : xx < 2 ? P.g2 : xx < 6 ? P.g1 : P.g0;
    p.set(x + xx, by - 2, c).set(x + xx, by - 1, xx < 2 ? P.g1 : P.g0);
  }
  p.rect(x + 2, by - 3, 3, 3, P.g3).set(x + 3, by - 2, P.v1);
  // Aba
  for (let xx = -14; xx <= 14; xx++) {
    const k = Math.sqrt(1 - (xx / 14.6) ** 2);
    const yy = by + 0.8 + (xx / 14) * tilt;
    const top = Math.round(yy - k * 1.3);
    const bot = Math.round(yy + k * 2);
    for (let v = top; v <= bot; v++) p.set(x + xx, v, v === bot ? P.v0 : v === top ? (xx < 0 ? P.v4 : P.v3) : xx < -4 ? P.v3 : P.v2);
  }
}

/** Cajado: haste entre a mão e o cristal, em qualquer ângulo. Devolve a posição do cristal. */
function staff(p, hx, hy, { angle = 0, up = 21, down = 15, glow = 0 }) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const top = [hx + s * up, hy - c * up];
  const end = [hx - s * down, hy + c * down];
  p.line(end[0], end[1], top[0], top[1], P.w1);
  p.line(end[0] + (Math.abs(c) > 0.7 ? 1 : 0), end[1] + (Math.abs(c) > 0.7 ? 0 : 1), top[0] + (Math.abs(c) > 0.7 ? 1 : 0), top[1] + (Math.abs(c) > 0.7 ? 0 : 1), P.w0);
  for (const k of [0.25, 0.6, 0.85]) p.set(end[0] + (top[0] - end[0]) * k, end[1] + (top[1] - end[1]) * k, P.w2);
  const gx = Math.round(top[0] + s * 4);
  const gy = Math.round(top[1] - c * 4);
  // Garras e cristal
  p.set(gx - 3, gy + 2, P.g1).set(gx + 4, gy + 2, P.g1).set(gx - 3, gy + 1, P.g2).set(gx + 4, gy + 1, P.g2).rect(gx - 2, gy + 3, 6, 1, P.g1);
  const r = glow > 1 ? 4.6 : 3.8;
  for (let yy = -5; yy <= 5; yy++)
    for (let xx = -4; xx <= 5; xx++) {
      const d = Math.abs(xx - 0.5) / 0.72 + Math.abs(yy);
      if (d > r + 0.9) continue;
      p.set(gx + xx, gy + yy, d < 1.2 && glow ? P.c3 : xx < 0 && yy < 1 ? P.c2 : xx > 1 ? P.c0 : P.c1);
    }
  p.set(gx - 1, gy - 1, P.c3).set(gx - 1, gy - 2, P.c3);
  return [gx, gy];
}

/** Vassoura de voo, sob o quadril: `a` é a inclinação (negativo = subindo). */
function broom(p, a, flap) {
  const at = (d, n = 0) => [CX + 1 + Math.cos(a) * d - Math.sin(a) * n, FLOOR - 9 + Math.sin(a) * d + Math.cos(a) * n];
  for (let i = 0; i <= 15; i++) {
    const spread = 1.6 + Math.sin((i / 15) * 2.4) * 4.6;
    for (let k = -spread; k <= spread; k += 0.5) {
      const [x, y] = at(-15 - i, k + Math.sin(i * 0.5 + flap * Math.PI) * (i / 15) * 1.4);
      p.set(x, y, k < -spread * 0.4 ? P.g3 : Math.round(k + i * 0.4) % 3 === 0 ? P.g0 : k > spread * 0.5 ? P.g0 : i > 12 ? P.g2 : P.g1);
    }
  }
  const [x0, y0] = at(-16);
  const [x1, y1] = at(22);
  seg(p, x0, y0, x1, y1, 1, P.w1);
  seg(p, x0, y0 - 1, x1, y1 - 1, 0.4, P.w2);
  for (const d of [-15, -14]) for (const k of [-2, -1, 0, 1, 2]) p.set(...at(d, k), P.v3);
}

function arm(p, sx, sy, hx, hy, near) {
  const mx = (sx + hx) / 2 - (hy - sy) * 0.12;
  const my = (sy + hy) / 2 + 1.4;
  const c = near ? P.v2 : P.v0;
  seg(p, sx, sy, mx, my, 1.7, near ? P.v3 : P.v1);
  seg(p, mx, my, hx, hy, 1.9, c);
  // Punho dourado e mão
  p.set(hx, hy - 1, P.g2).set(hx - 1, hy, P.g1);
  p.rect(Math.round(hx), Math.round(hy), 2, 2, near ? P.s2 : P.s1).set(Math.round(hx), Math.round(hy), near ? P.s3 : P.s2);
}

/**
 * Pose → quadro. `y` sobe o corpo (negativo = para cima), `lean` inclina o tronco para a frente,
 * `feet` são as posições [x, y, ponta] de cada pé em relação ao chão sob o corpo.
 */
function draw({
  y = 0, lean = 0, squash = 0, feet = [[-3, 0], [3, 0]], hand = [8, 0], back = [-6, 4],
  angle = 0, up, down, glow = 0, wind = 0, wave = 0, flare = 0, sway = 0, tip = [0, 0], tilt = 0, eyes = 'open', mouth = 'smile', nod = 0, fly = null, crossed = false,
} = {}) {
  const p = new Pix(W, H);
  const hipX = CX;
  const hipY = FLOOR - 13 + y + squash;
  const shX = CX + lean;
  const shY = hipY - 9 + squash * 0.4;
  const headX = Math.round(shX + lean * 0.35);
  const headY = Math.round(shY - 14 + nod);
  const hx = Math.round(shX + hand[0]);
  const hy = Math.round(shY + 6 + hand[1]);
  cape(p, shX - 2, shY + 1, { wind, wave });
  if (crossed) staff(p, shX - 13, shY + 9, { angle: -0.08, up: 17, down: 14, glow });
  else arm(p, shX - 4, shY + 3, Math.round(shX + back[0]), Math.round(shY + 6 + back[1]), false);
  leg(p, hipX - 2, hipY + 1, [CX + feet[0][0], FLOOR + feet[0][1], feet[0][2]], false);
  leg(p, hipX + 2, hipY + 1, [CX + feet[1][0], FLOOR + feet[1][1], feet[1][2]], true);
  if (fly) broom(p, ...fly);
  torso(p, shX, shY, hipX, hipY, { flare, sway });
  if (!fly && !crossed) staff(p, hx, hy, { angle, up, down, glow });
  head(p, headX, headY, { eyes, mouth });
  hat(p, headX, headY - 1, { tip, tilt });
  if (crossed) {
    // Braços cruzados: um antebraço por cima do outro, com as mãos aparecendo.
    seg(p, shX - 5, shY + 4, shX - 4, shY + 8, 1.7, P.v3);
    seg(p, shX + 5, shY + 4, shX + 5, shY + 8, 1.7, P.v2);
    seg(p, shX + 5, shY + 9, shX - 3, shY + 7, 1.6, P.v1);
    seg(p, shX - 4, shY + 9, shX + 4, shY + 7, 1.6, P.v2);
    p.rect(Math.round(shX + 5), Math.round(shY + 6), 2, 2, P.s3).set(Math.round(shX + 4), Math.round(shY + 6), P.g2).rect(Math.round(shX - 6), Math.round(shY + 6), 2, 2, P.s2).set(Math.round(shX - 4), Math.round(shY + 7), P.g1);
  } else arm(p, shX + 4, shY + 3, hx, hy, true);
  p.outline(P.line);
  return p;
}

const TAU = Math.PI * 2;

const idle = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * TAU;
  const b = Math.sin(a);
  return draw({ y: b > 0.5 ? -1 : 0, wave: a, wind: 0.1 + Math.sin(a - 1) * 0.07, tip: [Math.sin(a - 1.2) * 0.8, Math.cos(a) * 0.6], eyes: i === 6 ? 'shut' : 'open', hand: [13, b > 0.2 ? -1 : 0], up: 19, down: 17, back: [-6, 4 + (b > 0 ? 0 : 1)] });
});

/** Corrida: contato, apoio, passagem, impulso, e o mesmo com a outra perna. */
const RUN = [
  // [x, y, ponta] do pé de um lado, ao longo do ciclo de 8 quadros
  [9, -1, 2], [5, 0, 0], [0, 0, 0], [-6, 0, 0], [-10, -4, 0], [-7, -8, 0], [0, -7, 0], [7, -5, 1],
];
const runBob = [1, 2, 0, -2, 1, 2, 0, -2];
const runPose = (i, extra = {}) => {
  const a = (i / 8) * TAU;
  return {
    y: runBob[i] * 0.8, lean: 3, feet: [RUN[(i + 4) % 8], RUN[i]], wind: 0.92 + Math.sin(a * 2) * 0.1, wave: a * 2, flare: 1.4, sway: -1.6,
    tip: [2.4 + Math.sin(a * 2 - 0.8) * 1.2, -runBob[i] * 0.7], hand: [8 - Math.sin(a) * 1.6, Math.cos(a * 2) * 0.8], back: [-5 + Math.sin(a) * 6, 2 + Math.abs(Math.cos(a)) * 2],
    angle: 0.42 + Math.sin(a) * 0.06, down: 13, nod: runBob[i] > 1 ? 1 : 0, ...extra,
  };
};
const run = Array.from({ length: 8 }, (_, i) => draw(runPose(i)));
const CAST = { hand: [12, -3], angle: 1.25, up: 15, down: 12, glow: 2, mouth: 'open' };
const runCast = Array.from({ length: 8 }, (_, i) => draw(runPose(i, CAST)));

const jump = [
  draw({ y: 3, squash: 1, lean: 1, feet: [[-4, 0], [4, 0]], flare: 1, wind: 0.15, tip: [0, 2], hand: [11, 1], angle: 0.2 }),
  draw({ y: -3, lean: 2, feet: [[-5, -1], [5, -7, 1]], wind: 0.1, wave: 1, tip: [1, 4], hand: [11, -3], back: [-8, -1], angle: 0.25, mouth: 'open' }),
  draw({ y: -4, lean: 1, feet: [[-6, -6], [4, -9, 1]], wind: 0.3, wave: 2, tip: [1, 1], flare: 1, hand: [12, -4], back: [-9, -2], angle: 0.2, mouth: 'open' }),
  draw({ y: -3, lean: 0, feet: [[-5, -5], [5, -5, -1]], wind: 1.05, wave: 3.4, tip: [-2, -4], flare: 2.4, hand: [13, -5], back: [-10, -4], angle: 0.1 }),
  draw({ y: -2, lean: 0, feet: [[-4, -2], [5, -3, -1]], wind: 1.45, wave: 4.6, tip: [-3, -5], flare: 2.8, hand: [13, -6], back: [-10, -5], angle: 0.05 }),
];
const land = [
  draw({ y: 4, squash: 1.4, lean: 1, feet: [[-7, 0], [7, 0]], wind: 0.8, flare: 3, tip: [1, 4], hand: [13, 2], back: [-8, 2], angle: 0.1, nod: 1 }),
  draw({ y: 2, squash: 0.5, feet: [[-5, 0], [5, 0]], wind: 0.35, flare: 1.6, tip: [0, 2], hand: [13, 1], angle: 0.05 }),
];
const cast = [
  draw({ lean: -2, y: 1, feet: [[-6, 0], [5, 0]], hand: [4, -4], angle: -0.5, glow: 1, wind: 0.05, tip: [-1, 0], back: [-7, 2] }),
  draw({ lean: 4, y: 1, feet: [[-8, 0], [7, 0]], ...CAST, wind: 0.95, wave: 1, tip: [4, -1], flare: 1.5, back: [-9, 0] }),
  draw({ lean: 3, y: 1, feet: [[-8, 0], [7, 0]], ...CAST, glow: 1, wind: 0.7, wave: 2, tip: [2, 1], flare: 1, back: [-8, 1] }),
  draw({ lean: 1, feet: [[-5, 0], [5, 0]], hand: [10, -1], angle: 0.6, wind: 0.35, wave: 3, tip: [0, 1] }),
];
const airCast = [draw({ y: -4, lean: 2, feet: [[-7, -6], [3, -9, 1]], ...CAST, wind: 0.9, wave: 2, tip: [2, -1], flare: 1.5, back: [-9, -2] })];
const hurt = [draw({ y: -2, lean: -4, feet: [[-3, -3], [7, -5, 2]], hand: [7, -5], back: [-9, -4], angle: -0.5, wind: -0.2, tip: [-5, -3], eyes: 'ouch', mouth: 'oh', flare: 1.5 })];
const win = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * TAU;
  const h = Math.max(0, Math.sin(a)) * 5;
  return draw({ y: -h, feet: [[-4, h ? -h * 1.3 : 0], [4, h ? -h * 1.1 : 0, h ? 1 : 0]], hand: [13, -10], angle: 0.12, up: 12, down: 20, glow: 2, back: [-9, -6], wind: 0.3 + Math.sin(a - 1) * 0.25, wave: a, flare: h ? 1.6 : 0.4, tip: [Math.sin(a) * 1.5, h ? -2 : 2], eyes: 'happy', mouth: 'open' });
});

const proud = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * TAU;
  return draw({ crossed: true, y: Math.sin(a) > 0.5 ? -1 : 0, feet: [[-5, 0], [5, 0]], glow: 1, wind: 0.28 + Math.sin(a) * 0.12, wave: a, tip: [Math.sin(a - 1) * 1.2, Math.cos(a) * 0.6], eyes: 'happy', nod: i === 2 ? 1 : 0 });
});
/** Voo: subindo, reto e descendo, dois quadros cada. */
const fly = [-0.18, 0, 0.18].flatMap((a) =>
  [0, 1].map((k) => draw({ fly: [a, k], y: -2, lean: 3 - a * 4, feet: [[-9, -4 - a * 10], [-5, -3 - a * 10]], hand: [12, 5 + a * 6], back: [8, 6 + a * 6], wind: 1.15 - a, wave: k * 2.4, flare: 1.6, sway: -2.4, tip: [3 + k, a * 8], eyes: 'vr', mouth: 'open' })),
);

/** Nome da animação → quadros. A ordem define os índices em src/play/art.ts (gerado). */
export const HERO = { idle, run, runCast, jump, land, cast, airCast, hurt, win, proud, fly };
export const heroSheet = () => sheet(Object.values(HERO).flat());
/** Rosto para o placar: chapéu e óculos do quadro parado. */
export const face = () => idle[0].crop(CX - 15, 12, 32, 32);
/** Mago de corpo quase inteiro, para o retrato da landing. */
export const bust = () => idle[0].crop(CX - 20, 5, 48, 55);
