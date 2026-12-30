// Arte do jogo, em public/play. Chamado por scripts/pixel/build.mjs (npm run sprites).
// `node scripts/pixel/play/build.mjs tim` refaz só um lugar.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { G } from './font.mjs';
import * as Hero from './hero.mjs';
import { TIMES, cloud, hills, mountains, sky } from './nature.mjs';
import { MAIN_H, TOP, deepTile, grade } from './kit.mjs';
import { REGIONS, shiftOf } from './regions/index.mjs';
import { SPRITES as CAST } from './cast.mjs';
import { PROPS } from './props.mjs';
import { sheet } from '../lib.mjs';

const SPRITES = { ...CAST, ...PROPS };
const out = join(dirname(fileURLToPath(import.meta.url)), '../../../public/play');
const save = (name, pix) => pix.save(join(out, `${name}.png`));

/** Corta a faixa no ponto em que começa a do lugar seguinte. */
const fit = (p, w) => (p.w > w ? p.crop(0, 0, w, p.h) : p);

export function buildPlay(only) {
  if (!only) {
    save('hero', Hero.heroSheet());
    save('face', Hero.face());
    save('deep', deepTile());
    for (const t of Object.keys(TIMES)) {
      save(`sky-${t}`, sky(t));
      save(`rock-${t}`, mountains(t));
      save(`hill-${t}`, hills(t));
      [[96, 40], [70, 28], [130, 48]].forEach(([w, h], i) => save(`cloud${i}-${t}`, cloud(t, w, h, i)));
    }
  }
  for (const [name, frames] of Object.entries(SPRITES)) save(name, sheet(frames));
  for (const r of REGIONS) {
    if (only && only !== r.map.id) continue;
    save(`main-${r.map.id}`, r.art.main(shiftOf(r)));
    save(`near-${r.map.id}`, fit(r.art.near(r.nearW), r.nearW));
    for (const t of r.map.midTimes) save(`mid-${r.map.id}-${t}`, grade(fit(r.art.mid(r.midW), r.midW), t));
  }

  // O que o jogo precisa saber da arte: índices dos quadros, medidas e o mapa de cada lugar.
  const anims = {};
  let first = 0;
  for (const [k, f] of Object.entries(Hero.HERO)) {
    anims[k] = [first, f.length];
    first += f.length;
  }
  const data = {
    hero: { w: Hero.W, h: Hero.H, cx: Hero.CX, floor: Hero.FLOOR, anims },
    sprites: Object.fromEntries(Object.entries(SPRITES).map(([k, f]) => [k, { w: f[0].w, h: f[0].h, n: f.length }])),
    times: Object.keys(TIMES),
    main: { h: MAIN_H, top: TOP },
    regions: REGIONS.map(({ map, x, midX, nearX }) => ({ ...map, x, midX, nearX })),
    glyphs: Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.split(' ')])),
  };
  writeFileSync(join(out, '../../src/play/art.json'), `${JSON.stringify(data)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) buildPlay(process.argv[2]);
