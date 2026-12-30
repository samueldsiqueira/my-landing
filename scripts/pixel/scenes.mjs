// Cenas da landing: os serviços e a startup, dioramas de 104×48 com 12 quadros cada. Cada um mostra o
// serviço acontecendo, com os personagens do jogo. O último quadro é o resultado pronto: é nele que
// a cena descansa entre as repetições e o que aparece com movimento reduzido.
import { Pix } from './lib.mjs';
import { C } from './palette.mjs';
import { aiOrb, robot, slime } from './props.mjs';

export const SCENE_W = 104;
export const SCENE_H = 48;
export const SCENE_FRAMES = 12;

const FLOOR = 42;
const GREEN = '#3ccf7a';
const PAPER = '#f3e3b8';
const PAPER_LINE = '#a8946a';
const EMPTY = '#cfc4ee';

/** Fundo comum: parede roxa com uma faixa mais clara e o piso. */
const stage = () => {
  const p = new Pix(SCENE_W, SCENE_H);
  p.rect(0, 0, SCENE_W, SCENE_H, '#2b1d5a').rect(0, 0, SCENE_W, 14, '#251850');
  p.rect(0, FLOOR, SCENE_W, SCENE_H - FLOOR, '#43318a').rect(0, FLOOR, SCENE_W, 1, '#5b46ad');
  for (let x = 3; x < SCENE_W; x += 13) p.rect(x, FLOOR + 3, 5, 1, '#38297a');
  return p;
};

/** Peça desenhada à parte e contornada, para o contorno não vazar para o fundo. */
const piece = (w, h, draw) => {
  const p = new Pix(w + 2, h + 2);
  draw((x, y, ww, hh, c) => p.rect(x + 1, y + 1, ww, hh, c), p);
  return p.outline(C.outline);
};

const tick = (p, x, y, c = GREEN) => p.set(x, y + 2, c).set(x + 1, y + 3, c).set(x + 2, y + 2, c).set(x + 3, y + 1, c).set(x + 4, y, c);

/** Automação: o robô preenche um formulário linha por linha. */
const automation = (f) => {
  const p = stage();
  const rows = 4;
  const steps = Math.min(f, rows * 2); // meia linha por quadro
  const row = Math.min(rows - 1, Math.floor((f - 1) / 2));
  const form = piece(50, 35, (r) => {
    r(0, 0, 50, 35, '#f4efff');
    r(0, 0, 50, 5, C.purple);
    r(2, 2, 2, 1, C.purpleHi);
    r(5, 2, 2, 1, C.purpleHi);
    for (let i = 0; i < rows; i++) {
      const y = 8 + i * 7;
      const filled = Math.max(0, Math.min(2, steps - i * 2));
      r(3, y + 1, 8, 2, '#9c8fc8');
      r(13, y, 26, 4, EMPTY);
      if (filled) r(14, y + 1, filled === 2 ? 23 : 11, 2, C.purpleDark);
    }
  });
  for (let i = 0; i < rows; i++) if (steps >= (i + 1) * 2) tick(form, 43, 9 + i * 7);
  p.blit(form, 50, 3);
  if (f > 0 && f <= rows * 2) {
    // o braço alcança a linha que está sendo preenchida
    const y = 14 + row * 7;
    const top = Math.min(y, 28) - 1;
    const arm = piece(18, Math.abs(y - 28) + 3, (r) => {
      r(0, 0, 3, Math.abs(y - 28) + 3, '#7d82a6');
      r(0, y - 1 - top, 18, 3, '#7d82a6');
      r(15, y - 1 - top, 3, 3, '#f2a33a');
    });
    p.blit(arm, 36, top - 1);
  }
  return p.blit(robot(f % 2), 7, 5);
};

/** Integração: dois sistemas diferentes trocando dados nos dois sentidos. */
const integration = (f) => {
  const p = stage();
  const old = piece(22, 32, (r) => {
    r(0, 0, 22, 32, '#d8d0b8');
    r(0, 0, 22, 1, '#efe8d2');
    r(3, 3, 16, 11, '#0d1f14');
    for (let i = 0; i < 3; i++) r(5, 5 + i * 3, [9, 6, 11][(i + (f >> 2)) % 3], 1, '#4cff7a');
    r(3, 18, 16, 2, '#a8a088');
    r(3, 23, 7, 2, '#a8a088');
    r(16, 27, 2, 2, f % 4 < 2 ? '#ffd84a' : '#8f876e');
  });
  const rack = piece(22, 36, (r) => {
    r(0, 0, 22, 36, C.purpleDark);
    r(0, 0, 22, 1, C.purpleLight);
    for (let i = 0; i < 4; i++) {
      r(2, 3 + i * 8, 18, 6, C.purpleDeep);
      r(4, 5 + i * 8, 7, 1, C.purpleLight);
      r(16, 5 + i * 8, 2, 2, (f + i) % 4 < 2 ? C.crystal : C.crystalDark);
    }
  });
  // cabos: ida em cima, volta embaixo
  for (let x = 28; x < 78; x += 4) p.rect(x, 18, 2, 1, C.purpleLight).rect(x, 30, 2, 1, C.purpleLight);
  const lane = 48;
  for (const start of [0, lane / 2]) {
    const go = (f * 4 + start) % lane;
    p.blit(piece(6, 5, (r) => { r(0, 0, 6, 5, C.crystal); r(0, 0, 6, 1, C.crystalHi); r(2, 2, 2, 1, C.crystalDark); }), 28 + go - 2, 15);
    p.blit(piece(6, 5, (r) => { r(0, 0, 6, 5, C.gold); r(0, 0, 6, 1, C.goldHi); r(2, 2, 2, 1, C.goldDark); }), 28 + lane - 4 - go, 27);
  }
  return p.blit(old, 5, FLOOR - 33).blit(rack, 75, FLOOR - 37);
};

/** Sites e sistemas: a página se monta, bloco por bloco. */
const website = (f) => {
  const p = stage();
  // [quadro em que chega, x, y, largura, altura, cor]: cada bloco cai 3 px até o lugar
  const blocks = [
    [1, 3, 8, 14, 2, C.purple],
    [1, 49, 8, 12, 2, '#9c8fc8'],
    [2, 3, 13, 26, 3, C.purpleDark],
    [3, 3, 18, 20, 2, '#9c8fc8'],
    [4, 3, 22, 13, 4, C.crystalDark],
    [5, 36, 13, 25, 13, '#7a4fa8'],
    [6, 3, 29, 18, 7, EMPTY],
    [7, 23, 29, 18, 7, EMPTY],
    [8, 43, 29, 18, 7, EMPTY],
  ];
  const page = piece(64, 38, (r, pix) => {
    r(0, 0, 64, 38, '#f4efff');
    r(0, 0, 64, 5, C.purple);
    for (const [x, c] of [[2, '#ff7aa8'], [5, '#ffd84a'], [8, GREEN]]) r(x, 2, 2, 1, c);
    r(14, 1, 36, 3, C.purpleDeep);
    for (const [at, x, y, w, h, c] of blocks) {
      if (f < at) continue;
      const drop = f === at ? 3 : 0;
      r(x, y - drop, w, h, c);
      if (c === '#7a4fa8' && !drop) {
        r(x, y + 9, w, 4, C.grass);
        pix.poly([[x + 4, y + 11], [x + 11, y + 4], [x + 18, y + 11]], '#5a3a8f');
        r(x + 18, y + 3, 4, 3, '#ffd77a');
      }
      if (c === EMPTY && !drop) {
        r(x + 2, y + 2, 5, 3, C.purpleLight);
        r(x + 9, y + 2, 7, 1, '#9c8fc8');
        r(x + 9, y + 4, 5, 1, '#9c8fc8');
      }
    }
  });
  p.blit(page, 32, 2);
  const hop = f < 9 && f % 2 ? 4 : 0;
  return p.blit(slime(f < 9 && f % 2 ? 0 : 1), 10, FLOOR - 13 - hop);
};

const sheetOfPaper = (done) => {
  const s = piece(11, 13, (r) => {
    r(0, 0, 11, 13, PAPER);
    for (const [y, w] of [[2, 7], [4, 5], [6, 7]]) r(2, y, w, 1, PAPER_LINE);
  });
  if (done) tick(s, 4, 8, '#1f8f4e');
  return s;
};

/** Sensores: esquenta, o termômetro avisa, a placa liga o ventilador e o slime volta a respirar. */
const HEAT = [0.3, 0.48, 0.68, 0.88, 0.96, 0.9, 0.76, 0.6, 0.46, 0.36, 0.3, 0.28];
const sensors = (f) => {
  const p = stage();
  const heat = HEAT[f];
  const on = f >= 4;
  const warm = heat > 0.8 ? '#ff5a4a' : heat > 0.55 ? '#ffa53c' : GREEN;
  // Gráfico com o histórico e o limite tracejado
  const chart = piece(26, 16, (r) => {
    r(0, 0, 26, 16, '#d8d0f0');
    r(1, 1, 24, 14, '#150f2e');
    for (let x = 2; x < 24; x += 4) r(x, 4, 2, 1, '#a85a9c');
    for (let k = 0; k <= f; k++) r(1 + k * 2, 13 - Math.round(HEAT[k] * 10), 2, 1, HEAT[k] > 0.8 ? '#ff5a4a' : HEAT[k] > 0.55 ? '#ffa53c' : GREEN);
  });
  p.blit(chart, 3, 3);
  // Fios: do termômetro à placa e da placa ao ventilador
  p.rect(38, 14, 8, 1, C.purpleLight).rect(62, 14, 14, 1, C.purpleLight);
  if (f > 0 && f < 4) p.rect(36 + f * 3, 13, 3, 3, warm);
  if (f === 3 || f === 4) p.rect(64 + (f - 3) * 7, 13, 3, 3, GREEN);
  const tube = piece(7, 28, (r) => {
    r(1, 0, 5, 22, '#f4efff');
    r(0, 20, 7, 7, '#f4efff');
    r(2, 2, 3, 19, '#cfc4ee');
    const h = Math.round(heat * 17);
    r(2, 20 - h, 3, h + 2, warm);
    r(1, 21, 5, 5, warm);
    r(2, 22, 1, 1, '#ffffff');
  });
  p.blit(tube, 32, 8);
  const board = piece(17, 12, (r) => {
    r(0, 0, 17, 12, '#1f8f5a');
    r(0, 0, 17, 1, '#6fe0a0');
    r(4, 3, 8, 6, '#14102a');
    r(5, 4, 3, 1, '#7d82a6');
    for (let k = 1; k < 16; k += 2) r(k, 11, 1, 1, C.gold);
    r(14, 3, 2, 2, on ? (f % 2 ? '#8ffcf0' : GREEN) : '#0f5a38');
  });
  p.blit(board, 45, 8);
  // Ventilador
  const fan = piece(26, 36, (r, pix) => {
    r(12, 24, 3, 9, '#7d82a6');
    r(6, 33, 15, 3, '#4e5272');
    pix.ellipse(14, 13.5, 12.5, 12.5, '#a9adc8').ellipse(14, 13.5, 10.8, 10.8, '#251850');
    const a = on ? f * 0.7 : 0.4;
    for (let k = 0; k < 3; k++) {
      const t = a + (k * Math.PI * 2) / 3;
      pix.poly([[14, 13.5], [14 + Math.cos(t) * 10, 13.5 + Math.sin(t) * 10], [14 + Math.cos(t + 0.7) * 9, 13.5 + Math.sin(t + 0.7) * 9]], on ? C.crystal : '#7d82a6');
    }
    pix.ellipse(14, 13.5, 2.4, 2.4, C.gold);
  });
  p.blit(fan, 74, FLOOR - 37);
  // Vento na direção do slime
  if (on) for (const [y, off, w] of [[25, 0, 9], [30, 13, 12], [35, 6, 8]]) for (let k = 0; k < 2; k++) {
    const x = 70 - ((f * 6 + off + k * 24) % 46);
    if (x > 41 && x + w < 74) p.rect(x, y, w, 1, '#d6fffa');
  }
  // O slime sua, derrete e se recupera
  const hot = heat > 0.55;
  const body = slime(hot ? 1 : f % 2);
  if (hot) body.swap('#5ad66a', heat > 0.8 ? '#f08a4a' : '#c8c44a').swap('#b6ff9a', '#ffe6a8').swap('#2f9a4a', heat > 0.8 ? '#b8483a' : '#8a8a2c');
  p.blit(body, 9, FLOOR - 13);
  if (hot) for (const [x, y] of f % 2 ? [[7, 31], [25, 29]] : [[6, 34], [26, 33]]) p.rect(x, y, 1, 2, '#8fd4ff');
  return p;
};

/** Agentes de IA: a orbe pega as tarefas de um lado e entrega resolvidas do outro. */
const agent = (f) => {
  const p = stage();
  const float = f % 4 < 2 ? 0 : 1;
  const cx = SCENE_W / 2 - 10;
  p.rect(cx + 3, FLOOR + 1, 14, 1, '#38297a');
  for (let i = 0; i < 3; i++) {
    const at = 1 + i * 3;
    const from = [2 + i * 12, FLOOR - 15];
    const to = [65 + i * 12, FLOOR - 15];
    if (f < at) p.blit(sheetOfPaper(false), ...from);
    else if (f === at) p.blit(sheetOfPaper(false), cx - 14, 14);
    else if (f === at + 2) p.blit(sheetOfPaper(true), cx + 21, 14);
    else if (f > at + 2) p.blit(sheetOfPaper(true), ...to);
  }
  const busy = f >= 1 && f <= 9 && (f - 1) % 3 === 1;
  if (busy) for (const [x, y] of [[-3, 3], [22, 5], [-4, 14], [23, 15], [9, -4], [10, 23]]) p.rect(cx + x, 12 + y, 2, 2, C.crystal);
  return p.blit(aiOrb(f % 2), cx, 12 + float);
};

/** Pedra Negra: o sensor lê a terra seca, a placa liga a bomba, a lavoura se recupera e o dado segue. */
export const field = (f) => {
  const p = stage();
  const on = f >= 4;
  const wet = Math.max(0, Math.min(1, (f - 4) / 5));
  // Terra do canteiro: escurece de cima para baixo conforme a água entra
  for (let y = 0; y < 6; y++) p.rect(33, FLOOR + y, 38, 1, wet * 6 > y ? '#4a3026' : '#b07a4a');
  for (let x = 35; x < 70; x += 5) p.rect(x, FLOOR + 2 + (x % 2), 2, 1, wet > 0.6 ? '#35221c' : '#8f5f38');
  // Plantas: murchas no seco, de pé e com espiga no fim
  for (const x of [36, 43, 60, 67]) {
    const up = wet > 0.5;
    const top = up ? 15 : 9;
    const c = up ? '#5fc45a' : '#a89a4a';
    p.rect(x, FLOOR - top, 2, top, up ? '#3f9a4c' : '#86783a');
    for (let k = 3; k < top - 2; k += 4) p.line(x, FLOOR - k, x - 4, FLOOR - k - (up ? 3 : -1), c).line(x + 1, FLOOR - k - 2, x + 5, FLOOR - k - (up ? 5 : 1), c);
    if (up) p.rect(x, FLOOR - top - 3, 2, 4, '#ffd84a');
  }
  // Tanque e bomba
  const pump = piece(26, 30, (r) => {
    r(0, 0, 18, 13, '#5a8fe0');
    r(0, 0, 18, 2, '#a8d0ff');
    r(2, 4 + Math.round(wet * 4), 14, 8 - Math.round(wet * 4), '#8ffcf0');
    r(7, 13, 4, 6, '#7d82a6');
    r(1, 18, 16, 12, C.purple);
    r(1, 18, 16, 2, C.purpleHi);
    r(4, 21, 7, 7, '#251850');
    if (on && f % 2) { r(7, 21, 1, 7, C.gold); r(4, 24, 7, 1, C.gold); } else for (const q of [0, 2, 4, 6]) { r(4 + q, 21 + q, 1, 1, C.gold); r(10 - q, 21 + q, 1, 1, C.gold); }
    r(13, 22, 2, 2, on ? GREEN : '#ff5a6a');
    r(17, 25, 9, 3, '#7d82a6');
  });
  p.blit(pump, 3, FLOOR - 31);
  // Água: arcos que saem do cano
  if (on && f < 10) for (let k = 0; k < 14; k++) {
    const t = ((k * 5 + f * 3) % 14) / 14;
    p.rect(32 + t * 36, FLOOR - 6 - Math.sin(t * Math.PI) * 17 + (k % 3), 2, 1, k % 2 ? '#8ffcf0' : '#5ab8f0');
  }
  // A placa com o chip, no poste, e o sensor fincado na terra
  p.rect(51, FLOOR - 21, 3, 21, '#7d82a6').rect(51, FLOOR - 21, 1, 21, '#b8bcd8');
  const board = piece(17, 12, (r) => {
    r(0, 0, 17, 12, '#1f8f5a');
    r(0, 0, 17, 1, '#6fe0a0');
    r(4, 3, 8, 6, '#14102a');
    r(5, 4, 3, 1, '#7d82a6');
    for (let k = 1; k < 16; k += 2) r(k, 11, 1, 1, C.gold);
    r(14, 3, 2, 2, f >= 2 ? (f % 2 ? '#8ffcf0' : GREEN) : '#0f5a38');
  });
  p.blit(board, 43, FLOOR - 34);
  if (f > 0 && f < 4) p.rect(52, FLOOR - 2 - f * 4, 2, 3, '#ff9a3c');
  if (f === 3) p.rect(26, FLOOR - 27, 16, 1, GREEN);
  // Colmeia, com as abelhas em volta
  const hive = piece(20, 22, (r) => {
    r(1, 4, 18, 8, '#ffcf55');
    r(1, 4, 18, 1, '#fff3b8');
    r(1, 12, 18, 8, '#e8a83a');
    r(1, 12, 18, 1, '#ffe08a');
    r(0, 1, 20, 3, '#d8d0f0');
    r(7, 16, 6, 2, '#4a2a18');
    r(3, 20, 2, 2, '#7d4c2a');
    r(15, 20, 2, 2, '#7d4c2a');
  });
  p.blit(hive, 79, FLOOR - 23);
  for (let k = 0; k < 3; k++) {
    const a = (f / 12) * Math.PI * 2 + k * 2.1;
    const x = Math.round(88 + Math.cos(a) * 10);
    const y = Math.round(FLOOR - 29 + Math.sin(a * 2 + k) * 3);
    p.rect(x, y, 4, 2, '#ffd84a').rect(x + 1, y, 1, 2, '#b8742a').rect(x + 3, y, 1, 2, '#b8742a').rect(x + (f % 2), y - 1, 2, 1, '#ffffff');
  }
  // Dado enviado: ondas acima da placa
  if (f >= 9) for (const [r, at] of [[3, 9], [6, 10]]) if (f >= at) for (let a = -0.9; a <= 0.9; a += 0.16) p.set(52 + Math.sin(a) * r, FLOOR - 34 - Math.cos(a) * r + 1, '#8ffcf0');
  return p;
};

export const SCENES = { automacao: automation, integracao: integration, web: website, sensores: sensors, ia: agent };
