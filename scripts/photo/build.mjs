// Gera public/landing/samuel.webp: o retrato da landing, em tons de roxo e com fundo transparente.
//   node scripts/photo/build.mjs
// A foto original (assets-src/samuel.jpg) nunca é publicada: só este recorte. A máscara
// (assets-src/samuel-mask.png, branco = pessoa) tira a cadeira e as telas ao fundo.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { mix } from '../pixel/lib.mjs';

const W = 640;
const H = 729;
const file = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

// Rampa: sombras no roxo-noite, meios-tons no roxo do herói, luzes quase brancas.
const RAMP = [
  [0, '#160b31'],
  [0.28, '#3a1c80'],
  [0.55, '#b592f5'],
  [0.8, '#ead9ff'],
  [1, '#ffffff'],
];
const tone = (t) => {
  const i = RAMP.findIndex(([stop]) => t <= stop);
  if (i <= 0) return mix(RAMP[0][1], RAMP[0][1], 0);
  const [a, from] = RAMP[i - 1];
  const [b, to] = RAMP[i];
  return mix(from, to, (t - a) / (b - a));
};
const table = Array.from({ length: 256 }, (_, v) => tone((v / 255) ** 0.62));

const gray = await sharp(file('assets-src/samuel.jpg')).resize(W, H).grayscale().normalise({ lower: 1, upper: 99 }).raw().toBuffer();
const mask = await sharp(file('assets-src/samuel-mask.png')).resize(W, H).grayscale().raw().toBuffer();
const out = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const [r, g, b] = table[gray[i]];
  out.set([r, g, b, mask[i]], i * 4);
}

const info = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 82, alphaQuality: 90 })
  .toFile(file('public/landing/samuel.webp'));
console.log(`public/landing/samuel.webp: ${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB`);
