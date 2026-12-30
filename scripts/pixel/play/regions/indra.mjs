// Guilda do Suporte (Indra): vila ao amanhecer, a praça dos quatro guichês e a estrada até a torre.
import { Pix, mix, rng } from '../../lib.mjs';
import { textWidth, write } from '../font.mjs';
import { CITY, LINE, MAIN_H, MID_H, NEAR_H, PURPLE, ROOFS, STONE, TOP, WALLS, WOOD, block, bricks, fence, flags, fog, glass, ground, house, lamp, ledge, nearRow, pick, planks, roof, sign, signpost } from '../kit.mjs';
import { LEAF, TIMES, dither, foliage, tree } from '../nature.mjs';

/* ---------------------------------------------------------------- Camada média: vila, cidade, campus */

export const mid = () => {
  const p = new Pix(1560, MID_H);
  const r = rng('camada-media');
  const base = MID_H - 14;
  for (let x = 8; x < 330; ) {
    const w = 26 + Math.floor(r() * 16);
    if (r() < 0.24) {
      tree(p, x + 12, base + 6, 15, LEAF.dawn, x);
      x += 26;
      continue;
    }
    house(p, r, x, w, 20 + Math.floor(r() * 26), pick(r, WALLS), pick(r, ROOFS));
    x += w + 5;
  }
  // Cidade: três profundidades de prédios, cada uma mais nítida.
  for (let x = 316; x < 940; x += 0) {
    const w = 20 + Math.floor(r() * 16);
    block(p, x, w, 62 + Math.floor(r() * 56), CITY.far, `f${x}`, Math.floor(r() * 4));
    x += w - 2;
  }
  for (let x = 330; x < 920; ) {
    const w = 22 + Math.floor(r() * 20);
    block(p, x, w, 40 + Math.floor(r() * 46), CITY.mid, `m${x}`, Math.floor(r() * 4));
    x += w + Math.floor(r() * 8);
  }
  // Torre do relógio
  block(p, 600, 26, 104, CITY.near, 'relogio', 3);
  roof(p, 597, base - 128, 32, 25, 15, ['#2f3f80', '#44589c', '#5f76ba', '#8199d6', '#b0c2ee']);
  p.ellipse(613, base - 88, 9, 9, '#47679e').ellipse(613, base - 88, 7.6, 7.6, '#f6fbff').line(613, base - 88, 613, base - 93, '#2b3f70').line(613, base - 88, 616, base - 87, '#2b3f70');
  for (let x = 340; x < 910; ) {
    const w = 24 + Math.floor(r() * 18);
    if (Math.abs(x - 600) > 30) block(p, x, w, 20 + Math.floor(r() * 28), CITY.near, `n${x}`, 1 + Math.floor(r() * 3));
    x += w + 3 + Math.floor(r() * 12);
  }
  // Campus: prédios com colunas, arcos e ciprestes, na luz dourada.
  const GOLD = [['#a06a5c', '#cf9670', '#f0c088'], ['#96665e', '#c48c6e', '#e8b884']];
  const GR = [['#6a3040', '#8f4148', '#b85c50', '#dd8560', '#ffb67a'], ['#5a3460', '#7a4678', '#9c5e8a', '#c4809a', '#ecaaa8']];
  for (let x = 925; x < p.w - 40; ) {
    const t = r();
    if (t < 0.36) {
      for (let k = 0; k < 3; k++) foliage(p, [[x + 5 + k * 10, base - 12 - k * 4, 4.6, 19 + k * 3]], ['#4b4a34', '#6b6638', '#94873e', '#c2aa4c', '#ecd06a'], `cip${x}${k}`);
      x += 34;
    } else if (t < 0.6) {
      house(p, r, x, 30, 46 + Math.floor(r() * 24), pick(r, GOLD), pick(r, GR));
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
  const haze = (x) => (x < 300 ? TIMES.dawn.haze : x < 380 ? mix(TIMES.dawn.haze, TIMES.day.haze, (x - 300) / 80) : x < 880 ? TIMES.day.haze : x < 960 ? mix(TIMES.day.haze, TIMES.gold.haze, (x - 880) / 80) : TIMES.gold.haze);
  return fog(p, haze);
};

/* ---------------------------------------------------------------- Camada próxima: árvores e muros */

export const near = () => {
  const p = new Pix(2140, NEAR_H);
  nearRow(p, rng('camada-proxima'), (x) => (x < 470 ? 'dawn' : x < 1060 ? 'day' : 'gold'), (x, r) => x < 560 || x > 1080 || r() < 0.35);
  return p;
};

/* ---------------------------------------------------------------- Camada principal */

/** Trechos da fase, em pixels do mundo. */
const STREAM = [548, 640];
const PLAZA = [700, 1330];
/** Balcões: centro x, altura do piso, rótulo. */
const STATIONS = [
  { id: 'brasil', label: 'BRASIL', x: 762, y: 0 },
  { id: 'latam', label: 'AM. LATINA', x: 882, y: 62 },
  { id: 'eua', label: 'EUA', x: 1136, y: 62 },
  { id: 'europa', label: 'EUROPA', x: 1262, y: 0 },
];
/** Pisos em que dá para subir por baixo: [x0, x1, altura]. */
const LEDGES = [
  [300, 352, 30], [372, 424, 56], [840, 926, 62], [1094, 1180, 62], [956, 1062, 31],
];
const HOUSE_X = 92;

export const map = {
  id: 'indra', w: 1610, arena: PLAZA, spot: [1010, 31], entry: 640, ledges: LEDGES,
  coins: [[304, 42, 3, 44, 5], [376, 68, 3, 44, 5], [560, 22, 5, 72, 20], [1420, 22, 5, 110, 24]],
  sky: [[330, 'dawn'], [700, 'day'], [1240, 'day'], [1560, 'gold']],
  midTimes: ['dawn', 'day', 'gold'],
  sprites: ['bubble', 'people', 'bug', 'dialog', 'mail', 'water'],
  marks: { stations: STATIONS, stream: STREAM, houseX: HOUSE_X },
};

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

export const main = (shift) => {
  const p = new Pix(map.w, MAIN_H);
  const r = rng('detalhes');
  // Árvores atrás de tudo
  tree(p, 52, TOP + 1, 27, ['#24304e', '#35525a', '#4e7a5c', '#86a562', '#e0bd72'], 3);
  tree(p, 246, TOP + 1, 31, ['#24304e', '#35525a', '#4e7a5c', '#86a562', '#e0bd72'], 8);
  tree(p, 500, TOP + 1, 26, ['#1f4a4a', '#2c6a52', '#46905a', '#78b560', '#c8d670'], 5);
  tree(p, 676, TOP + 1, 25, LEAF.day, 11);
  tree(p, 1392, TOP + 1, 30, ['#37532f', '#5a7434', '#8a963c', '#c0b94c', '#f4dc6c'], 14);
  tree(p, 1536, TOP + 1, 33, LEAF.gold, 9);
  tree(p, 1604, TOP + 1, 24, LEAF.gold, 21);
  cottage(p, HOUSE_X, TOP);
  fence(p, 196, TOP, 5);
  fence(p, 440, TOP, 6);
  fence(p, 1440, TOP, 6);
  signpost(p, 208, 'SUPORTE');
  signpost(p, 1492, 'UNIVERSIDADE', 42);
  // Praça
  for (const x of [716, 826, 942, 1076, 1196, 1316]) lamp(p, x, TOP);
  for (const s of STATIONS) station(p, s);
  guild(p, 957, TOP);
  for (const l of LEDGES) if (l[2] !== 31) ledge(p, l, l[0] > 700);
  flags(p, 716, 826, TOP - 77, 6);
  flags(p, 1196, 1316, TOP - 77, 6);
  ground(p, { stops: [[440, 'dawn'], [600, 'day'], [1330, 'day'], [1470, 'gold']], plazas: [PLAZA], streams: [STREAM], shift, r });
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
};
