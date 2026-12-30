// Arte do jogo novo, em public/play. Chamado por scripts/pixel/build.mjs (npm run sprites).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { G } from './font.mjs';
import * as Hero from './hero.mjs';
import { cloud, hills, mountains, sky } from './nature.mjs';
import * as Town from './town.mjs';
import { SPRITES } from './cast.mjs';
import { sheet } from '../lib.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '../../../public/play');
const save = (name, pix) => pix.save(join(out, `${name}.png`));
export const TIME_IDS = ['dawn', 'day', 'gold'];

export function buildPlay() {
  save('hero', Hero.heroSheet());
  for (const t of TIME_IDS) {
    save(`sky-${t}`, sky(t));
    save(`rock-${t}`, mountains(t));
    save(`hill-${t}`, hills(t));
    save(`mid-${t}`, Town.midStrip(t));
    [[96, 40], [70, 28], [130, 48]].forEach(([w, h], i) => save(`cloud${i}-${t}`, cloud(t, w, h, i)));
  }
  save('near', Town.nearStrip());
  save('main', Town.mainStrip());
  save('deep', Town.deepTile());
  for (const [name, frames] of Object.entries(SPRITES)) save(name, sheet(frames));

  // O que o jogo precisa saber da arte: índices dos quadros, medidas e o mapa da fase.
  const anims = {};
  let first = 0;
  for (const [k, f] of Object.entries(Hero.HERO)) {
    anims[k] = [first, f.length];
    first += f.length;
  }
  const data = {
    hero: { w: Hero.W, h: Hero.H, cx: Hero.CX, floor: Hero.FLOOR, anims },
    sprites: Object.fromEntries(Object.entries(SPRITES).map(([k, f]) => [k, { w: f[0].w, h: f[0].h, n: f.length }])),
    main: { w: Town.MAIN_W, h: Town.MAIN_H, top: Town.TOP },
    stream: Town.STREAM, plaza: Town.PLAZA, stations: Town.STATIONS, ledges: Town.LEDGES, houseX: Town.HOUSE_X, towerX: Town.TOWER_X,
    glyphs: Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.split(' ')])),
  };
  writeFileSync(join(out, '../../src/play/art.json'), `${JSON.stringify(data)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) buildPlay();
