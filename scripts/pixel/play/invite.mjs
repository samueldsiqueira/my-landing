// O convite da landing (public/landing/jogo.png): a taverna do começo do jogo, à noite, com o jogo já rodando
// na tela. O mago fica por cima, animado pelo CSS.
import { Pix, rng } from '../lib.mjs';
import { SPRITES as CAST } from './cast.mjs';
import { TOP, grade } from './kit.mjs';
import { cloud, hills, mountains, sky } from './nature.mjs';
import { REGIONS, shiftOf } from './regions/index.mjs';

const W = 660;
const H = 262;
const GY = 226;
/** Ponto do lugar que fica na borda esquerda. */
const X0 = 58;

export function invite() {
  const p = new Pix(W, H);
  const r = rng('convite');
  const { map, art, midW, nearW } = REGIONS[0];
  const s = sky('night');
  for (let x = 0; x < W; x += s.w) p.blit(s, x, GY - s.h);
  for (let i = 0; i < 60; i++) p.set(Math.floor(r() * W), Math.floor(r() * 130), r() < 0.7 ? '#8fa6e0' : '#ffe9c0');
  p.blit(CAST.sun[0], 170, -8).blit(cloud('night', 130, 48, 2), 40, 40).blit(cloud('night', 96, 40, 0), 250, 24);
  const rock = mountains('night');
  const hill = hills('night');
  for (let x = -40; x < W; x += rock.w) p.blit(rock, x, GY - 26 - rock.h);
  for (let x = -90; x < W; x += hill.w) p.blit(hill, x, GY - 6 - hill.h);
  const mid = grade(art.mid(midW), 'night');
  const near = art.near(nearW);
  p.blit(mid, -Math.round(X0 * 0.45), GY + 4 - mid.h).blit(near, -Math.round(X0 * 0.75), GY + 4 - near.h);
  p.blit(art.main(shiftOf(REGIONS[0])), -X0, GY - TOP);

  // A tela da taverna no fim da missão: céu, castelo, herói e monstro
  const [sx, top, w, h] = map.marks.screen;
  const box = (a, b, c, d, color) => p.rect(sx - X0 + a, GY - top + b, c, d, color);
  ['#3f7fe0', '#5a9cf0', '#7fbcf8', '#a8dcfc'].forEach((c, i) => box(0, i * 11, w, 11 + (i === 3 ? 2 : 0), c));
  for (const [a, b] of [[10, 16], [56, 8], [84, 20]]) box(a, b, 18, 4, '#ffffff');
  box(0, 46, w, 2, '#a8e868').rect(sx - X0, GY - top + 48, w, 6, '#3f9a4c');
  box(0, 54, w, h - 54, '#8a5c3c');
  for (let a = 2; a < w; a += 12) box(a, 56, 5, 2, '#6a442c');
  box(66, 22, 26, 26, '#7a7fa8');
  for (const a of [62, 88]) box(a, 16, 8, 32, '#9aa0c8');
  for (const a of [62, 65, 68, 88, 91, 94]) box(a, 13, 2, 3, '#9aa0c8');
  box(75, 36, 8, 12, '#3a2a50');
  box(78, 8, 1, 14, '#5a4a70');
  box(79, 8, 8, 5, '#ff7a78');
  box(24, 34, 8, 9, '#6a3ad2');
  box(25, 28, 7, 6, '#ffdcb8');
  box(22, 27, 13, 2, '#4a229c');
  box(25, 21, 7, 6, '#6a3ad2');
  for (const a of [26, 30]) box(a, 43, 2, 3, '#22305c');
  box(33, 32, 10, 2, '#8ffcf0');
  box(48, 38, 14, 8, '#e23c58');
  box(50, 36, 10, 2, '#ff7a78');
  for (const a of [51, 57]) box(a, 40, 2, 2, '#ffffff');
  box(4, 4, 34, 5, '#1b0f33');
  box(5, 5, 30, 3, '#3fbf7a');
  return p;
}
