// Personagens das cenas de serviço da landing (scenes.mjs): o bug, o robô e a esfera de IA.
import { Pix } from './lib.mjs';
import { C } from './palette.mjs';

const OUT = C.outline;

/** Monstrinho de MMO: um slime verde. 2 quadros (amassa e estica). */
export function slime(frame = 0) {
  const p = new Pix(16, 14);
  const h = frame ? 8 : 10;
  const w = frame ? 7.5 : 6.5;
  p.ellipse(8, 13 - h / 2, w, h / 2, (x, y) => (x < 6 && y < 13 - h / 1.6 ? '#b6ff9a' : y > 11 ? '#2f9a4a' : '#5ad66a'));
  p.set(5, 13 - h + 3, OUT).set(10, 13 - h + 3, OUT);
  p.set(5, 13 - h + 4, OUT).set(10, 13 - h + 4, OUT);
  p.set(7, 13 - h + 6, '#2f9a4a').set(8, 13 - h + 6, '#2f9a4a');
  p.outline(OUT);
  return p;
}

/** Golem da automação: robô quadrado com rosto em tela e engrenagem. 2 quadros (pisca a luz). */
export function robot(frame = 0) {
  const p = new Pix(32, 38);
  // antena
  p.rect(15, 0, 2, 5, '#4e5272').set(15, 0, frame ? '#ff3b3b' : '#ffd84a').set(16, 0, frame ? '#ff3b3b' : '#ffd84a');
  // cabeça
  p.rect(6, 5, 20, 14, '#a9adc8').rect(6, 5, 20, 1, '#c9cde4').rect(25, 5, 1, 14, '#7d82a6');
  p.rect(9, 8, 14, 8, '#10202a');
  p.rect(11, 10, 3, 3, C.crystal).rect(18, 10, 3, 3, C.crystal);
  p.line(12, 14, 19, 14, C.crystalDark);
  // corpo
  p.rect(4, 20, 24, 12, '#8b8fa8').rect(4, 20, 24, 1, '#b9bdd2').rect(27, 20, 1, 12, '#5a5d78');
  // engrenagem no peito
  p.ellipse(16, 26, 4, 4, '#f2a33a').ellipse(16, 26, 1.6, 1.6, '#8b8fa8');
  for (const [x, y] of [[16, 21], [16, 31], [11, 26], [21, 26]]) p.set(x, y, '#f2a33a');
  // braços e pernas
  p.rect(0, 21, 4, 9, '#7d82a6').rect(28, 21, 4, 9, '#7d82a6');
  p.rect(0, 30, 4, 3, '#4e5272').rect(28, 30, 4, 3, '#4e5272');
  p.rect(8, 32, 6, 6, '#5a5d78').rect(18, 32, 6, 6, '#5a5d78');
  p.outline(OUT);
  return p;
}

/** Familiar de IA: orbe flutuante com olhos e órbita de faíscas. 2 quadros. */
export function aiOrb(frame = 0) {
  const p = new Pix(20, 20);
  p.ellipse(10, 10, 6.5, 6.5, (x, y) => (x < 9 && y < 9 ? '#e6d4ff' : x > 12 || y > 13 ? '#7a4fd8' : '#b48cff'));
  p.set(8, 10, OUT).set(8, 11, OUT).set(12, 10, OUT).set(12, 11, OUT);
  const orbit = frame
    ? [[2, 6], [17, 13], [10, 1]]
    : [[3, 14], [17, 5], [10, 18]];
  orbit.forEach(([x, y]) => p.set(x, y, C.crystalHi));
  p.outline(OUT);
  // brilho por fora do contorno
  return p;
}
