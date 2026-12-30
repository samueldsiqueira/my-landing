// A ordem dos lugares no caminho e onde cada um começa. As faixas de trás andam mais devagar que a câmera
// (0,45 e 0,75), por isso têm a própria régua.
import * as contato from './contato.mjs';
import * as educacao from './educacao.mjs';
import * as faculdade from './faculdade.mjs';
import * as indra from './indra.mjs';
import * as origem from './origem.mjs';
import * as pedraNegra from './pedra-negra.mjs';
import * as senai from './senai.mjs';
import * as tim from './tim.mjs';

const ORDER = [origem, indra, faculdade, tim, senai, educacao, pedraNegra, contato];
export const MID_K = 0.45;
export const NEAR_K = 0.75;

const start = ORDER.indexOf(indra);
/** Meia tela, para a troca das faixas de trás passar pelo centro junto com a troca do chão. */
const HALF = 240;
export const REGIONS = (() => {
  let x = 0;
  const list = ORDER.map((art) => {
    const at = { art, map: art.map, x };
    x += art.map.w;
    return at;
  });
  const cut = (at, k, i) => (i <= 0 ? 0 : Math.round(at * k + (i === start ? 0 : HALF * (1 - k))));
  list.forEach((r, i) => {
    const next = list[i + 1]?.x;
    r.midX = cut(r.x, MID_K, i);
    r.nearX = cut(r.x, NEAR_K, i);
    // A última vai até o fim da tela mais larga.
    r.midW = (next ? cut(next, MID_K, i + 1) : Math.round(x * MID_K) + 1100) - r.midX;
    r.nearW = (next ? cut(next, NEAR_K, i + 1) : Math.round(x * NEAR_K) + 700) - r.nearX;
  });
  return list;
})();
const origin = REGIONS[start].x;
/** Desloca o ruído do chão para o desenho continuar de um trecho para o outro. */
export const shiftOf = (r) => r.x - origin;
