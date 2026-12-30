// Nebulosas da landing: manchas de cor em pontilhado (matriz de Bayer), como a pixel art, com
// algumas estrelas apagadas (as que brilham são do canvas). Fundo transparente, para somar ao roxo-noite.
// Nenhum tom passa de #251a57: acima disso o texto de apoio perde contraste.
import { Pix, bayer, mix, rng } from './lib.mjs';

const W = 480;
const H = 330;

/** Ruído de valor suave, somado em oitavas. */
const field = (seed) => {
  const grid = Array.from({ length: 64 * 64 }, rng(seed));
  const at = (x, y) => grid[(y & 63) * 64 + (x & 63)];
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [smooth(x - i), smooth(y - j)];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u;
    const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u;
    return top + (low - top) * v;
  };
  return (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5) * 0.17;
};

export function nebula(seed, tones) {
  const p = new Pix(W, H);
  const cloud = field(seed);
  const warp = field(`${seed}-w`);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const bend = warp(x / 90, y / 90) * 2.2;
      // Some nas bordas: a mancha nunca termina em linha reta.
      const edge = Math.min(1, Math.sin((Math.PI * (x + 0.5)) / W) * 1.6) * Math.min(1, Math.sin((Math.PI * (y + 0.5)) / H) * 1.5);
      const level = Math.max(0, (cloud(x / 74 + bend, y / 58 - bend) - 0.36) * 2.5 * edge) * tones.length;
      const base = Math.floor(level);
      const step = Math.min(tones.length, base + (level - base > bayer(x, y) ? 1 : 0));
      if (step > 0) p.set(x, y, tones[step - 1]);
    }
  const r = rng(`${seed}-estrelas`);
  for (let i = 0; i < 60; i++) {
    const [x, y, k] = [Math.floor(r() * W), Math.floor(r() * H), r()];
    p.set(x, y, mix('#2c2160', '#43347f', k));
  }
  return p;
}

export const NEBULAS = {
  'nebula-roxa': () => nebula('roxa', ['#1a1239', '#1f1545', '#251a57']),
  'nebula-azul': () => nebula('azul', ['#141338', '#161a47', '#1b2355']),
};
