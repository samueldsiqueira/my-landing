// Peças comuns dos lugares do jogo: telhados, tijolos, placas, postes, pisos, chão e as faixas de trás.
import { Pix, mix, rng } from '../lib.mjs';
import { bush, dither, noise, tree } from './nature.mjs';
import { textWidth, write } from './font.mjs';

export const LINE = '#241636';
export const WOOD = ['#3f2416', '#5f3820', '#86532e', '#b57c46', '#dcab6a'];
export const STONE = ['#4f4c66', '#6f6d88', '#918fa9', '#b5b4c8', '#d8d8e4'];
export const PURPLE = ['#2c1460', '#4a229c', '#6a3ad2', '#9266f0', '#c4a4ff'];
export const pick = (r, a) => a[Math.floor(r() * a.length)];

/** Telhado de telhas em triângulo ou trapézio, com fileiras e luz à esquerda. */
export function roof(p, x, y, w, h, inset, ramp) {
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

export function glass(p, x, y, w, h, { lit = true, frame = WOOD[1] } = {}) {
  p.rect(x - 1, y - 1, w + 2, h + 2, frame);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, lit ? (i + j < w * 0.7 ? '#fff0b4' : j > h * 0.6 ? '#ffb84d' : '#ffd471') : i + j < w * 0.7 ? '#d8f4ff' : '#74b7e8');
  if (w > 5) p.rect(x + Math.floor(w / 2), y, 1, h, frame);
  if (h > 6) p.rect(x, y + Math.floor(h / 2), w, 1, frame);
}

export function bricks(p, x, y, w, h, ramp, seed) {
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

export function planks(p, x, y, w, h, ramp = WOOD) {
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

export function fence(p, x, y, n) {
  for (let i = 0; i < n; i++) {
    p.rect(x + i * 9, y - 15, 4, 15, WOOD[3]).rect(x + i * 9, y - 15, 1, 15, WOOD[4]).rect(x + i * 9 + 3, y - 15, 1, 15, WOOD[1]).set(x + i * 9 + 1, y - 16, WOOD[4]).set(x + i * 9 + 2, y - 16, WOOD[3]);
  }
  for (const h of [11, 5]) p.rect(x - 2, y - h, n * 9, 2, WOOD[2]).rect(x - 2, y - h, n * 9, 1, WOOD[3]);
}


export function lamp(p, x, y) {
  p.rect(x - 1, y - 58, 3, 58, '#33304e').rect(x - 1, y - 58, 1, 58, '#5a5880').rect(x - 4, y - 4, 9, 4, '#33304e').rect(x - 3, y - 8, 7, 4, '#45436a').rect(x - 6, y - 60, 13, 2, '#33304e');
  p.poly([[x - 5, y - 60], [x - 6, y - 71], [x + 7, y - 71], [x + 6, y - 60]], '#fff0b0').rect(x - 1, y - 71, 1, 11, '#ffcf55').rect(x - 7, y - 73, 15, 2, '#33304e').rect(x - 4, y - 76, 9, 3, '#45436a').rect(x, y - 78, 1, 2, '#33304e');
}


export function ledge(p, [x0, x1, h], stone) {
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

/** Bandeirinhas entre dois postes. */
export function flags(p, x0, x1, y0, sag, colors = ['#ffcf55', '#ff7d9c', '#6fe0e4', '#9266f0']) {
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const y = Math.round(y0 + Math.sin(u * Math.PI) * sag);
    p.set(x, y, LINE);
    if ((x - x0) % 9 === 4) for (let j = 0; j < 6; j++) p.rect(x - 3 + Math.ceil(j / 2), y + 1 + j, 7 - Math.ceil(j / 2) * 2, 1, colors[Math.floor((x - x0) / 9) % colors.length]);
  }
}

/** Placa em um poste, com a seta para onde o caminho segue. */
export function signpost(p, x, text, post = 6) {
  p.rect(x + post, TOP - 34, 4, 34, WOOD[1]).rect(x + post, TOP - 34, 1, 34, WOOD[3]);
  sign(p, x, TOP - 46, text, { arrow: true });
}

/* ---------------------------------------------------------------- Faixa principal: o chão */

export const TOP = 200; // linha do chão dentro da faixa
export const MAIN_H = TOP + 66;

/** Grama (brilho, claro, médio, escuro) e barro (claro, médio, escuro) por hora do dia. */
const LAND = {
  night: [['#5f86a0', '#33607a', '#234860', '#173048'], ['#4c4668', '#393354', '#262040']],
  dawn: [['#c7c27a', '#6b9a62', '#456f58', '#2e4f50'], ['#9a6464', '#774a58', '#54344a']],
  day: [['#a9dc62', '#5fb452', '#35964b', '#1f7146'], ['#b47c4c', '#8d5c3c', '#64402e']],
  gold: [['#ffe07a', '#d2ab48', '#a5803a', '#75582e'], ['#c08a50', '#97683e', '#6c4830']],
  morning: [['#d6f3a0', '#7ccf86', '#43a978', '#268068'], ['#b99a84', '#93766c', '#6a5458']],
  sunset: [['#ffb27a', '#b9825c', '#80604e', '#5a4448'], ['#a86a58', '#7f4c4c', '#573444']],
};
/** Pisos calçados: junta, sombra, base, luz e brilho. */
export const PAVE = {
  stone: ['#5b5b7c', '#77789a', '#9597b6', '#b4b6d0', '#dcdeee'],
  wood: ['#3a2130', '#5a3438', '#744640', '#8e5a48', '#b57c58'],
  nightwood: ['#1f1730', '#33263f', '#46344c', '#5c4658', '#84677a'],
  metal: ['#1d2340', '#2c3458', '#3b4672', '#52608f', '#8fa2cc'],
  marble: ['#8fa9a8', '#b4cdc8', '#d2e6de', '#eaf7f0', '#ffffff'],
  lab: ['#5a72a8', '#8aa4d4', '#b4c9ec', '#d8e6fb', '#ffffff'],
};

/** Cor de uma paleta por hora ao longo do trecho: `stops` = [[x, hora], ...]. */
export const along = (stops) => (pick, x) => {
  let i = 0;
  while (i < stops.length - 1 && x >= stops[i + 1][0]) i++;
  const [x0, a] = stops[i];
  const [x1, b] = stops[Math.min(stops.length - 1, i + 1)];
  if (a === b || x <= x0 || x1 === x0) return pick(LAND[a]);
  return mix(pick(LAND[a]), pick(LAND[b]), (x - x0) / (x1 - x0));
};

/**
 * Chão do trecho: grama e barro na cor da hora, calçada em `plazas` ([x0, x1, piso]) e buracos em `streams`.
 * `shift` alinha o desenho com o trecho anterior, para a emenda não aparecer.
 */
export function ground(p, { stops, plazas = [], streams = [], shift = 0, r }) {
  const W = p.w;
  const nz = noise('chao', 1860);
  const land = along(stops);
  const g = (i, x) => land((l) => l[0][i], x);
  const d = (i, x) => land((l) => l[1][i], x);
  const at = (list, x, m = 0, n = 0) => list.find(([a, b]) => x >= a - m && x < b + n);
  for (let x = 0; x < W; x++) {
    const wet = at(streams, x);
    const plaza = at(plazas, x);
    const nx = x + shift;
    const lip = 6 + Math.round((nz(nx, 3, 9) - 0.4) * 7);
    for (let y = 0; y < MAIN_H - TOP; y++) {
      if (wet) {
        // Barranco do riacho: a água em si é animada pelo jogo.
        const edge = Math.min(x - wet[0], wet[1] - 1 - x);
        if (edge < 7 - y * 0.06 + nz(nx, y, 6) * 4 || y > 40) p.set(x, TOP + y, y > 40 ? d(2, x) : dither(x, y) < 0.4 ? d(1, x) : d(2, x));
        continue;
      }
      const n = nz(nx, y, 14);
      let c;
      if (plaza) {
        const F = PAVE[plaza[2] ?? 'stone'];
        const board = plaza[2]?.endsWith('wood');
        const row = Math.floor(y / 8);
        const off = row % 2 ? (board ? 23 : 9) : 0;
        const len = board ? 46 : 18;
        const k = (x + off) % len;
        const tone = (((Math.floor((x + off) / len) * 37 + row * 91) % 7) + 7) % 7;
        if (y < 24) c = y === 0 ? F[4] : y % 8 === 7 || k === len - 1 ? F[0] : y % 8 === 0 || k === 0 ? F[3] : F[tone < 2 ? 1 : tone > 5 ? 3 : 2];
        else c = dither(x, y) < (y - 24) / 34 ? d(2, x) : d(1, x);
      } else if (y < lip) c = y === 0 ? g(0, x) : y < 2 + n * 3 ? g(1, x) : dither(x, y) < 0.35 ? g(3, x) : g(2, x);
      else if (y === lip) c = g(3, x);
      else if (y === lip + 1) c = d(2, x);
      else c = dither(x, y) < (y - 6) / 58 ? (nz(nx, y, 10) > 0.6 ? d(1, x) : d(2, x)) : dither(x + 3, y) < 0.25 + (n - 0.5) * 1.4 ? d(0, x) : d(1, x);
      // As últimas linhas se desfazem no subsolo, que o jogo repete para baixo em telas altas.
      p.set(x, TOP + y, dither(x, y) < (y - (MAIN_H - TOP - 15)) / 14 ? '#3a2436' : c);
    }
  }
  // Pedras no barro, tufos e flores
  for (let i = 0; i < Math.round((W * 150) / 1860); i++) {
    const x = Math.floor(r() * W);
    const y = TOP + 18 + Math.floor(r() * 40);
    if (at(streams, x, 7, 8) || (at(plazas, x, 5) && y < TOP + 30)) continue;
    const s = 1.6 + r() * 2.6;
    const tone = d(0, x);
    p.ellipse(x, y, s * 1.4, s, (xx, yy) => mix(yy < y - s * 0.2 ? '#b79a9c' : yy > y + s * 0.4 ? '#59424e' : '#8a6e78', tone, stops.some(([, t]) => t === 'night') ? 0.45 : 0));
  }
  for (let x = 2; x < W; x += 2 + Math.floor(r() * 7)) {
    if (at(streams, x, 3, 3) || at(plazas, x, 2, 2)) continue;
    const h = 2 + Math.floor(r() * 4);
    for (let j = 0; j < h; j++) p.set(x + (j > 2 ? 1 : 0), TOP - 1 - j, j === h - 1 ? g(0, x) : g(1, x));
    if (r() < 0.16) {
      const c = pick(r, ['#ff8fb0', '#ffe06a', '#ffffff', '#c4a4ff', '#ff9a62']);
      p.rect(x, TOP - 2, 1, 2, g(3, x)).set(x, TOP - 5, c).set(x - 1, TOP - 4, c).set(x + 1, TOP - 4, c).set(x, TOP - 3, c).set(x, TOP - 4, '#ffcf55');
    }
  }
}

/* ---------------------------------------------------------------- Faixas de trás */

export const MID_H = 170;
export const NEAR_H = 150;

/** Luz de cada hora sobre as construções do meio: cor clara, força e cor escura. */
const GRADE = {
  night: ['#6f8fd0', 0.6, '#141a44'], dawn: ['#ff9a9a', 0.42, '#6a3f8c'], day: ['#ffffff', 0, '#ffffff'], gold: ['#ffc27a', 0.42, '#8a5a78'],
  morning: ['#e8fff4', 0.18, '#5c86a8'], sunset: ['#ff9c78', 0.48, '#5c3a6e'],
};
/** A mesma faixa em outra luz: o jogo passa de uma para a outra conforme a pessoa anda. */
export function grade(p, time) {
  const [light, k, dark] = GRADE[time];
  if (!k) return p;
  return p.map((c) => {
    // À noite as janelas acesas continuam acesas.
    if (time === 'night' && c[0] > 230 && c[1] > 170 && c[2] < 215) return mix(c, '#ffb84d', 0.25);
    const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    return mix(c, mix(dark, light, Math.min(1, l * 1.05)), k + 0.2);
  });
}
/** Névoa no pé da faixa. `at(x)` devolve a cor. */
export const fog = (p, at, base = 0.16) =>
  p.map((c, x, y) => {
    const f = base + Math.max(0, (y - MID_H + 74) / 74) * 0.55;
    return mix(c, at(x), Math.floor(f * 8 + dither(x, y) * 0.99) / 8);
  });

/** Casa pequena vista de longe. */
export function house(p, r, x, w, h, wall, ramp, base = MID_H - 14) {
  const top = base - h;
  p.rect(x, top, w, h + 14, wall[1]).rect(x, top, 3, h + 14, wall[2]).rect(x + w - 5, top, 5, h + 14, wall[0]);
  roof(p, x - 3, top - Math.round(w * 0.42), w + 6, Math.round(w * 0.42) + 1, w * 0.42, ramp);
  for (let j = top + 6; j < base - 8; j += 14) for (let i = x + 6; i < x + w - 8; i += 11) glass(p, i, j, 5, 7, { lit: r() < 0.7, frame: wall[0] });
  if (r() < 0.6) p.rect(x + w - 11, top - Math.round(w * 0.42) - 1, 5, 12, wall[0]).rect(x + w - 12, top - Math.round(w * 0.42) - 2, 7, 2, wall[2]);
}

/** Prédio visto de longe: sombra à direita, janelas sorteadas e três tipos de topo. */
export function block(p, x, w, h, ramp, seed, style, base = MID_H - 14) {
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
}
export const CITY = {
  far: ['#8fbce4', '#a3cbec', '#b3d5f1', '#c2dff6', '#d3e9fa'],
  mid: ['#5f8fc6', '#7aa8d8', '#8fb9e2', '#a8cdee', '#c6e2f8'],
  near: ['#47679e', '#5f83b8', '#769ac9', '#93b5dc', '#b6d6f2'],
};
export const WALLS = [['#8a6a86', '#c8a096', '#ecc8ae'], ['#7a6a94', '#b8a0b4', '#dcc6cc'], ['#8a7086', '#d2ab94', '#f4d3ae']];
export const ROOFS = [['#43205c', '#6a2f74', '#93437f', '#c1638a', '#ec94a0'], ['#33245e', '#4d3684', '#6d4ea6', '#9670c4', '#c49ce0']];

/** Mata da camada próxima, na cor de cada hora. */
export const NEAR_LEAF = {
  night: ['#0f1734', '#16244a', '#1f355e', '#2f4e74', '#5478a0'],
  dawn: ['#1c2446', '#27395a', '#37586a', '#577a70', '#8f9a78'],
  day: ['#1b5a5c', '#2a7a60', '#429a66', '#6cbb70', '#a2d884'],
  gold: ['#56402f', '#83602f', '#b38436', '#dcae48', '#ffdc7c'],
  morning: ['#2c7a78', '#3f9a86', '#66ba94', '#98d8a8', '#d6f4c0'],
  sunset: ['#3c2a48', '#5c3c54', '#85545a', '#b87460', '#f0a474'],
};
export const NIGHT_TRUNK = ['#2a1f36', '#43304a', '#63486a'];
/** Moitas em fila e árvores de vez em quando. `zone(x)` diz a hora; `trees(x, r)` diz onde cabe árvore. */
export function nearRow(p, r, zone, trees = () => true, x0 = 0) {
  const base = NEAR_H - 8;
  for (let x = x0 - 10; x < p.w; x += 15 + Math.floor(r() * 16)) bush(p, x, base + 8, 34 + Math.floor(r() * 26), NEAR_LEAF[zone(x)], x);
  for (let x = x0 + 40; x < p.w; x += 86 + Math.floor(r() * 90))
    if (trees(x, r)) tree(p, x, base + 4, 24 + Math.floor(r() * 12), NEAR_LEAF[zone(x)], x, zone(x) === 'gold' ? undefined : NIGHT_TRUNK);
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

/** Escurece e esfria uma construção para a noite; o que é luz continua aceso. */
export const dusk = (p, k = 0.42, tone = '#1c2258') =>
  p.map((c) => (c[0] > 225 && c[1] > 150 && c[2] < 190 ? null : c[1] > 200 && c[2] > 190 && c[0] < 200 ? null : mix(c, tone, k)));

/** Claridade pontilhada em volta de uma luz, só sobre o que já está desenhado. */
export function glow(p, x, y, radius, color = '#ffb84d', k = 0.5) {
  for (let yy = Math.floor(y - radius); yy <= y + radius; yy++)
    for (let xx = Math.floor(x - radius); xx <= x + radius; xx++) {
      const d = Math.hypot(xx - x, yy - y) / radius;
      if (d < 1 && p.alpha(xx, yy) && dither(xx, yy) < (1 - d) * 1.3) p.set(xx, yy, mix(p.get(xx, yy), color, k * (1 - d * 0.6)));
    }
}

/** Barril e caixote para subir na altura do olhar. */
export function barrel(p, x, y) {
  for (let j = 0; j < 16; j++) {
    const w = 11 + Math.round(Math.sin((j / 15) * Math.PI) * 3);
    for (let i = 0; i < w; i++) p.set(x + 7 - Math.floor(w / 2) + i, y - 16 + j, j === 3 || j === 12 ? (i < 3 ? '#8a8fae' : '#4f5470') : i < 3 ? WOOD[4] : i > w - 4 ? WOOD[1] : i % 4 === 0 ? WOOD[1] : WOOD[2]);
  }
  p.rect(x + 2, y - 16, 10, 1, WOOD[4]);
}
export function crate(p, x, y, s = 18) {
  p.rect(x, y - s, s, s, WOOD[2]).rect(x, y - s, s, 2, WOOD[4]).rect(x, y - 2, s, 2, WOOD[0]).rect(x, y - s, 2, s, WOOD[3]).rect(x + s - 2, y - s, 2, s, WOOD[1]);
  p.line(x + 3, y - 4, x + s - 4, y - s + 3, WOOD[1]).line(x + 3, y - 5, x + s - 5, y - s + 3, WOOD[3]);
}

/** Piso de subir, no material do lugar: tábua, metal ou pedra clara. `legs` vão até o chão. */
export function shelf(p, [x0, x1, h], kind = 'wood', { legs = false } = {}) {
  const y = TOP - h;
  const F = { wood: [LINE, WOOD[1], WOOD[2], WOOD[3], WOOD[4]], metal: PAVE.metal, marble: PAVE.marble, gold: ['#5a3d34', '#8f6648', '#b98a5c', '#dfb47c', '#ffe3ac'] }[kind];
  if (legs)
    for (const x of [x0 + 5, x1 - 9]) {
      p.rect(x, y + 6, 4, h - 6, F[1]).rect(x, y + 6, 1, h - 6, F[3]);
      p.line(x + (x < (x0 + x1) / 2 ? 4 : -1), y + 15, x + (x < (x0 + x1) / 2 ? 11 : -8), y + 7, F[1]);
    }
  else for (const x of [x0 + 7, x1 - 8]) for (let j = 0; j < 8; j++) p.rect(x - (x < (x0 + x1) / 2 ? 0 : 7 - j), y + 6 + j, 8 - j, 1, j ? F[1] : F[0]);
  p.rect(x0, y, x1 - x0, 7, F[2]).rect(x0, y, x1 - x0, 1, F[4]).rect(x0, y + 1, x1 - x0, 1, F[3]).rect(x0, y + 5, x1 - x0, 1, F[1]).rect(x0, y + 6, x1 - x0, 1, F[0]);
  for (let x = x0 + 15; x < x1 - 3; x += 16) p.rect(x, y + 1, 1, 5, F[1]);
  p.rect(x0 - 1, y, 1, 7, LINE).rect(x1, y, 1, 7, LINE).rect(x0, y + 7, x1 - x0, 1, LINE);
}

/** Coluna com base e capitel. `ramp` = [sombra, escuro, médio, claro, brilho]. */
export function column(p, x, y, h, w, ramp) {
  for (let i = 0; i < w; i++) {
    const u = i / (w - 1);
    p.rect(x + i, y - h, 1, h, u < 0.18 ? ramp[4] : u < 0.42 ? ramp[3] : u < 0.72 ? ramp[2] : ramp[1]);
  }
  for (let i = 2; i < w - 1; i += 3) p.rect(x + i, y - h + 6, 1, h - 12, ramp[2]);
  for (const [a, b] of [[y - h, 5], [y - 5, 5]]) p.rect(x - 2, a, w + 4, b, ramp[3]).rect(x - 2, a, w + 4, 1, ramp[4]).rect(x - 2, a + b - 1, w + 4, 1, ramp[1]);
}

/** Pedestal com uma placa curta. */
export function plinth(p, x, y, text, ramp, h = 22) {
  const w = Math.max(30, textWidth(text) + 10);
  const x0 = Math.round(x - w / 2);
  p.rect(x0, y - h, w, h, ramp[2]).rect(x0, y - h, w, 3, ramp[4]).rect(x0 - 2, y - h, w + 4, 2, ramp[3]).rect(x0 - 2, y - 3, w + 4, 3, ramp[1]).rect(x0 + w - 4, y - h + 3, 4, h - 6, ramp[1]);
  p.rect(x0 - 3, y - h, 1, 3, LINE).rect(x0 + w + 2, y - h, 1, 3, LINE);
  write(p, text, x0 + Math.round((w - textWidth(text)) / 2), y - h + 8, ramp[0]);
}
