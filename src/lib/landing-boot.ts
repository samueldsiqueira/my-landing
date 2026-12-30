import { scenes } from '@/content/profile';
import { aliasMap } from './boot';

/** Âncoras que a landing também tem: estas ficam aqui em vez de seguir para o jogo. */
const own: Record<string, string> = {
  servicos: 'servicos',
  experiencia: 'experiencia',
  experience: 'experiencia',
  projetos: 'projetos',
  projects: 'projetos',
  contato: 'contato',
  contact: 'contato',
};

/** Âncora do site antigo (quando o jogo ficava em "/") → etapa do jogo. */
export const gameAnchors: Record<string, string> = Object.fromEntries(
  [...scenes.map((scene): [string, string] => [scene.id, scene.id]), ...Object.entries(aliasMap)].filter(([anchor]) => !own[anchor]),
);

/**
 * Script síncrono no <head> da landing: leva links antigos (/#senai, /#grimorio) para o jogo e
 * define no <html> data-motion, com a mesma escolha salva do jogo (stage:motion). Sem JavaScript o
 * atributo não existe e nada se mexe.
 */
export const landingBootScript = `(function(){try{
var g=${JSON.stringify(gameAnchors)},o=${JSON.stringify(own)};
var h=decodeURIComponent(location.hash.slice(1));
if(g[h]){location.replace('/jogo#'+g[h]);return;}
if(o[h]&&o[h]!==h)history.replaceState(null,'','#'+o[h]);
var m=null;try{m=localStorage.getItem('stage:motion');}catch(e){}
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.motion=m==='reduced'||m==='full'?m:(rm?'reduced':'full');
}catch(e){}})();`;
