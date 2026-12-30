// Acampamento, pôr do sol: grimório (tecnologias), mural (projetos) e a fogueira (contato).
import { Pix, rng } from '../../lib.mjs';
import { LINE, MAIN_H, MID_H, NEAR_H, PURPLE, TOP, WOOD, fence, fog, glow, ground, lamp, nearRow } from '../kit.mjs';
import { LEAF, TIMES, bush, dither, tree } from '../nature.mjs';

const SPOTS = { grimorio: 208, projetos: 392, contato: 640 };

export const map = {
  id: 'contato', w: 860, arena: null, spot: [208, 0], entry: 96, ledges: [],
  coins: [[272, 24, 4, 60, 12], [470, 24, 4, 60, 12]],
  sky: [[60, 'sunset']],
  midTimes: ['sunset'],
  sprites: ['book', 'fire'],
  marks: { spots: SPOTS },
};

export const mid = (w) => {
  const p = new Pix(w, MID_H);
  const r = rng('pinheiros');
  const base = MID_H - 12;
  // Pinheiros em três fileiras
  for (const [k, c] of [['#7fae9c', '#5f9088', '#48747a'], ['#4f8a78', '#3a6e6a', '#2c565c'], ['#2f6a5c', '#235250', '#1a4046']].entries())
    for (let x = -8 + k * 7; x < w; x += 15 + Math.floor(r() * 13)) {
      const h = 40 + Math.floor(r() * 26) - k * 8;
      for (let t = 0; t < 4; t++) {
        const y = base - h + (t * h) / 4.6;
        const half = 4 + t * 2.6;
        for (let j = 0; j < h / 3.2; j++) {
          const q = (j / (h / 3.2)) * half;
          for (let i = -q; i <= q; i++) p.set(x + i, y + j, i < -q * 0.3 ? c[0] : i > q * 0.4 ? c[2] : c[1]);
        }
      }
      p.rect(x - 1, base - 6, 3, 20, '#5a4038');
    }
  return fog(p, () => TIMES.day.haze, 0.06);
};

export const near = (w) => {
  const p = new Pix(w, NEAR_H);
  nearRow(p, rng('clareira'), () => 'sunset', (x) => x < 200 || x > 700);
  return p;
};

/** Tenda roxa do mago, com estrelas e a entrada iluminada. */
function tent(p, x, y) {
  const w = 128;
  const h = 86;
  p.poly([[x, y], [x + w / 2 - 6, y - h], [x + w / 2 + 6, y - h], [x + w, y]], (xx, yy) => {
    const u = (xx - x) / w;
    const f = Math.sin(u * 26 + (yy - y) * 0.03);
    return u > 0.68 ? (f > 0.2 ? PURPLE[1] : PURPLE[0]) : f > 0.55 ? PURPLE[4] : f > -0.1 ? PURPLE[3] : PURPLE[2];
  });
  p.line(x, y - 1, x + w / 2 - 6, y - h, LINE).line(x + w, y - 1, x + w / 2 + 6, y - h, LINE).rect(x + w / 2 - 6, y - h - 1, 13, 1, LINE);
  p.poly([[x + 40, y], [x + w / 2, y - 58], [x + 88, y]], '#3a1830').poly([[x + 46, y], [x + w / 2, y - 48], [x + 82, y]], (xx, yy) => (dither(xx, yy) < (yy - y + 50) / 46 ? '#ffd071' : '#e88a44'));
  p.poly([[x + 40, y], [x + w / 2, y - 60], [x + w / 2 - 2, y - 44], [x + 52, y]], PURPLE[4]).poly([[x + 88, y], [x + w / 2, y - 60], [x + w / 2 + 2, y - 44], [x + 76, y]], PURPLE[1]);
  for (const [a, b] of [[30, -18], [46, -52], [98, -26], [108, -10]]) p.rect(x + a - 1, y + b, 3, 1, '#ffe06a').rect(x + a, y + b - 1, 1, 3, '#ffe06a');
  p.rect(x + w / 2, y - h - 22, 2, 22, WOOD[2]).poly([[x + w / 2 + 2, y - h - 22], [x + w / 2 + 18, y - h - 17], [x + w / 2 + 2, y - h - 11]], '#ffcf55');
}

/** Mural: um quadro com telhadinho e papéis pregados. */
function board(p, x, y) {
  for (const d of [-34, 30]) p.rect(x + d, y - 72, 5, 72, WOOD[1]).rect(x + d, y - 72, 1, 72, WOOD[3]);
  p.rect(x - 38, y - 66, 77, 46, LINE).rect(x - 37, y - 65, 75, 44, WOOD[2]).rect(x - 37, y - 65, 75, 2, WOOD[4]).rect(x - 33, y - 61, 67, 36, '#c08a54').rect(x - 33, y - 61, 67, 1, '#8a5a34');
  for (let j = 0; j < 12; j++) p.rect(x - 44 + j, y - 68 - j, 89 - j * 2, 1, j === 11 ? '#ffe0a8' : j % 4 === 3 ? '#7a2f4c' : '#b0506a');
  p.rect(x - 45, y - 67, 91, 1, LINE);
  for (const [a, b, w, h, c] of [[-29, -57, 16, 13, '#fff6e0'], [-9, -58, 14, 17, '#d6f2ff'], [9, -56, 20, 12, '#ffe9b0'], [-28, -41, 14, 13, '#e6d8ff'], [-10, -38, 17, 11, '#fff6e0'], [12, -41, 16, 14, '#d8f8d8']]) {
    p.rect(x + a, y + b, w, h, c).rect(x + a, y + b + h, w, 1, '#8a5a34').rect(x + a + w / 2, y + b, 2, 2, '#e23c58');
    for (let j = 4; j < h - 2; j += 3) p.rect(x + a + 2, y + b + j, w - 5 - (j % 2) * 3, 1, '#8a7a9c');
  }
}

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('acampamento');
  tree(p, 44, TOP + 2, 34, LEAF.sunset, 71);
  tree(p, 300, TOP + 2, 27, LEAF.sunset, 73);
  tree(p, 770, TOP + 2, 38, LEAF.sunset, 75);
  tree(p, 838, TOP + 2, 30, LEAF.sunset, 77);
  for (const x of [120, 470, 742]) bush(p, x, TOP + 3, 42, LEAF.sunset, x);
  tent(p, 482, TOP);
  board(p, SPOTS.projetos, TOP);
  // Estante de pedra do grimório
  const g = SPOTS.grimorio;
  p.rect(g - 16, TOP - 24, 32, 24, '#6a5478').rect(g - 16, TOP - 24, 4, 24, '#a07f9c').rect(g + 9, TOP - 24, 7, 24, '#46385c').rect(g - 21, TOP - 27, 42, 5, '#a07f9c').rect(g - 21, TOP - 27, 42, 1, '#ffd2b0').rect(g - 20, TOP - 4, 40, 4, '#46385c').rect(g - 22, TOP - 27, 1, 5, LINE).rect(g + 21, TOP - 27, 1, 5, LINE);
  p.rect(g - 5, TOP - 17, 11, 1, '#5ff2e2').rect(g, TOP - 20, 1, 7, '#5ff2e2');
  // Troncos em volta do fogo
  const f = SPOTS.contato;
  for (const x of [f - 58, f + 34]) {
    p.rect(x, TOP - 9, 26, 9, WOOD[2]).rect(x, TOP - 9, 26, 2, WOOD[4]).rect(x, TOP - 2, 26, 2, WOOD[0]).rect(x - 1, TOP - 8, 1, 7, LINE).ellipse(x + 24, TOP - 4.5, 3, 4.5, WOOD[4]).ellipse(x + 24, TOP - 4.5, 1.6, 2.6, WOOD[2]);
  }
  for (let i = -15; i <= 14; i += 6) p.ellipse(f + i, TOP - 2, 4, 3, i < 0 ? '#a08a9c' : '#6a5870');
  for (const x of [150, 452]) lamp(p, x, TOP);
  glow(p, f, TOP - 14, 74, '#ffb04d', 0.45);
  fence(p, 800, TOP, 7);
  ground(p, { stops: [[0, 'sunset']], shift, r });
  return p;
};
