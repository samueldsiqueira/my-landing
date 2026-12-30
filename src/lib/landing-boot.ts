import { scenes } from '@/content/profile';

const aliasMap = Object.fromEntries(scenes.flatMap(({ id, aliases }) => aliases.map((alias): [string, string] => [alias, id])));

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
 * atributo não existe e nada se mexe. Voltar do jogo pode restaurar a página da memória
 * (pageshow): a escolha é lida de novo.
 */
export const landingBootScript = `(function(){
function motion(){var m=null;try{m=localStorage.getItem('stage:motion');}catch(e){}
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.motion=m==='reduced'||m==='full'?m:(rm?'reduced':'full');}
motion();
addEventListener('pageshow',function(e){if(e.persisted)motion();});
try{
var g=new Map(${JSON.stringify(Object.entries(gameAnchors))}),o=new Map(${JSON.stringify(Object.entries(own))});
var h=decodeURIComponent(location.hash.slice(1));
if(g.has(h))location.replace('/jogo#'+g.get(h));
else if(o.has(h)&&o.get(h)!==h)history.replaceState(null,'','#'+o.get(h));
}catch(e){}})();`;
