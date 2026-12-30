import type { Ref } from 'react';
import type { Stop } from '@/content/game';
import { REGIONS, type PlaceId } from '@/play/art';
import { SoundIcon } from './Hud';

/** Cada miniatura é o próprio cenário pela metade: o ponto do lugar que fica no centro, e o céu daquela hora. */
const THUMB: Record<PlaceId, [center: number, sky: string]> = {
  origem: [530, '#171c4e, #38508e'], indra: [957, '#7fb2ec, #d8ecff'], faculdade: [490, '#b88ab8, #ffc47a'], tim: [330, '#10143c, #38508e'],
  senai: [510, '#83bdea, #e6f6ee'], educacao: [390, '#4f96ea, #cfe8ff'], 'pedra-negra': [260, '#c98fae, #ffc47a'], contato: [540, '#73398a, #fb8a72'],
};

interface Props {
  stops: Stop[];
  here?: PlaceId;
  solved: PlaceId[];
  titleRef: Ref<HTMLHeadingElement>;
  soundOn: boolean;
  onSound: () => void;
  onGo: (to: PlaceId) => void;
  onClose: () => void;
}

/** O mapa: as oito paradas na ordem do caminho. Escolher uma abre o portal até lá. */
export function StopMap({ stops, here, solved, titleRef, soundOn, onSound, onGo, onClose }: Props) {
  return (
    <section className="p-card p-map" aria-labelledby="p-card-title">
      <h2 id="p-card-title" ref={titleRef} tabIndex={-1}>
        Para onde?
      </h2>
      <ol className="p-stops">
        {stops.map((s) => {
          const { w } = REGIONS.find((r) => r.id === s.id)!;
          const [center, sky] = THUMB[s.id];
          const now = s.id === here;
          return (
            <li key={s.id}>
              <button type="button" aria-current={now ? 'location' : undefined} onClick={() => (now ? onClose() : onGo(s.id))}>
                <span className="p-thumb" aria-hidden="true" style={{ backgroundImage: `url(/play/main-${s.id}.png), linear-gradient(${sky})`, backgroundSize: `${w / 2}px auto, 100% 100%`, backgroundPosition: `left calc(50cqw - ${center / 2}px) bottom -22px, 0 0` }} />
                <span className="p-stop">
                  <b>{s.place}</b>
                  <span>{s.what}</span>
                  {(now || solved.includes(s.id)) && <em>{now ? 'Você está aqui' : 'Fase feita'}</em>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="p-row">
        <button type="button" className="p-btn p-gold" onClick={onClose}>
          Voltar ao jogo
        </button>
        <button type="button" className="p-btn p-mapsound" aria-pressed={soundOn} onClick={onSound}>
          <SoundIcon on={soundOn} /> {soundOn ? 'Som ligado' : 'Som desligado'}
        </button>
        <a className="p-btn" href="/">
          Sair do jogo
        </a>
      </div>
    </section>
  );
}
