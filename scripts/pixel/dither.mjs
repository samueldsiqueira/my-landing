// Máscaras de pontilhado (matriz de Bayer 4×4): a pixel art da landing se monta e se desfaz
// passando por elas. Saem como CSS com SVG embutido, porque uma máscara que ainda não carregou
// deixaria o elemento invisível no meio da troca.
import { writeFileSync } from 'node:fs';
import { bayer } from './lib.mjs';

const STEPS = 8;

const mask = (step) => {
  let d = '';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (bayer(x, y) < step / STEPS) d += `M${x} ${y}h1v1h-1z`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4' shape-rendering='crispEdges'><path d='${d}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%3A/g, ':')}")`;
};

export const writeDither = (path) => {
  const rules = Array.from({ length: STEPS - 1 }, (_, i) => `[data-dither='${i + 1}'] {\n  mask-image: ${mask(i + 1)};\n}`);
  writeFileSync(
    path,
    `/* Gerado por scripts/pixel/dither.mjs (npm run sprites). data-dither: 0 = nada, ${STEPS} = inteiro. */
[data-dither] {
  mask-repeat: repeat;
  mask-size: calc(var(--cell, 6px) * 4) calc(var(--cell, 6px) * 4);
}
[data-dither='0'] {
  visibility: hidden;
}
${rules.join('\n')}
`,
  );
};
