// Gera toda a arte do site em pixel (PNGs com fundo transparente).
//   npm run sprites
// A arte é desenhada em código (scripts/pixel/**/*.mjs): mudou o desenho, rode de novo.
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Pix, sheet } from './lib.mjs';
import { writeDither } from './dither.mjs';
import { SCENES, SCENE_FRAMES, field } from './scenes.mjs';
import { NEBULAS } from './nebula.mjs';
import { buildPlay } from './play/build.mjs';
import { bust, face } from './play/hero.mjs';
import { invite } from './play/invite.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const landing = (name, pix) => pix.save(join(root, `public/landing/${name}.png`));

// Ícones do site (favicon e ícone da tela inicial): o rosto do mago com o chapéu.
const tile = (size, scale) => {
  const p = new Pix(size, size).rect(0, 0, size, size, '#120d26');
  const s = face().scaled(scale);
  return p.blit(s, Math.floor((size - s.w) / 2), Math.floor((size - s.h) / 2));
};
tile(32, 1).save(join(root, 'src/app/icon.png'));
tile(180, 5).save(join(root, 'src/app/apple-icon.png'));

// Landing: cenas dos serviços (uma folha por serviço) e da startup, fundo, o mago do retrato e o convite para o jogo.
for (const [id, draw] of Object.entries(SCENES)) landing(`service-${id}`, sheet(Array.from({ length: SCENE_FRAMES }, (_, f) => draw(f))));
for (const [name, draw] of Object.entries(NEBULAS)) landing(name, draw());
landing('campo', sheet(Array.from({ length: SCENE_FRAMES }, (_, f) => field(f))));
landing('mago', bust());
landing('jogo', invite());

// Máscaras com que a foto se desfaz e vira o mago.
writeDither(join(root, 'src/components/landing/dither.css'));

// Jogo (public/play e src/play/art.json).
buildPlay();

console.log('arte gerada em public/landing e public/play');
