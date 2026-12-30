import { REGIONS, type PlaceId, type Region } from './art';
import type { Game } from './game';
import { Contato } from './missions/contato';
import { Educacao } from './missions/educacao';
import { Faculdade } from './missions/faculdade';
import { Indra } from './missions/indra';
import { Origem } from './missions/origem';
import { PedraNegra } from './missions/pedra-negra';
import type { Place } from './missions/place';
import { Senai } from './missions/senai';
import { Tim } from './missions/tim';

const MAKE: Record<PlaceId, new (g: Game, r: Region) => Place> = {
  origem: Origem,
  indra: Indra,
  faculdade: Faculdade,
  tim: Tim,
  senai: Senai,
  educacao: Educacao,
  'pedra-negra': PedraNegra,
  contato: Contato,
};

/** Os lugares do caminho, na ordem do mapa gerado. */
export const createPlaces = (g: Game): Place[] => REGIONS.map((r) => new MAKE[r.id](g, r));
