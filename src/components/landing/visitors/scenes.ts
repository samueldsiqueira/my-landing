import type { Stage } from './stage';

export type SceneId = 'reboque' | 'satelites' | 'jipe' | 'drone' | 'coruja' | 'aviao';

export interface Scene {
  id: SceneId;
  /** Onde a cena acontece: ela começa quando este elemento chega ao meio da tela. */
  anchor: string;
  run: (stage: Stage, anchor: Element) => Promise<void>;
}

const swing = (deg: number): Keyframe[] => [{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }];
const spin: Keyframe[] = [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.15)' }, { transform: 'scaleX(1)' }];

/** Topo: o rebocador laça "o trabalho repetitivo" e puxa as palavras de verdade. */
const reboque: Scene = {
  id: 'reboque',
  anchor: '.l-hero h1',
  async run(stage, title) {
    const words = [...title.querySelectorAll('[data-tow]')];
    const line = words.map((word) => stage.rect(word));
    const last = line.at(-1)!;
    const tugOnRight = stage.w;
    const tug = stage.enter('tug', { x: tugOnRight + 30, y: last.y - 60, turn: -8 });
    tug.loop('flame', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.45)' }, { transform: 'scaleX(1)' }], 160);
    const room = stage.w - (last.x + last.w) - tug.w;
    const rope = Math.max(14, Math.min(90, room * 0.4));
    const spot = { x: last.x + last.w + rope, y: last.y + last.h / 2 - tug.h * 0.6 };
    await tug.to(spot, 1500);

    const unit = tug.w / 118;
    const cable = tug.add('rope', `M5 36Q${-rope / unit / 2} ${44} ${-(rope - 3) / unit} 36M${-(rope - 3) / unit} 28V44`);
    cable.setAttribute('pathLength', '1');
    await stage.play(cable.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { duration: 260 }));
    const talk = tug.say('Deixa comigo', 1700);

    const pull = Math.min(26, Math.max(6, room - rope - 8));
    const effort = [0, 0.35, 0.25, 0.7, 0.55, 1, 0.92, 1].map((t) => t * pull);
    words.forEach((word, i) =>
      stage.borrow(
        word,
        effort.map((x, k) => ({ transform: `translate(${x}px, ${k % 2 ? -1.5 : 0}px) rotate(${k % 2 ? (i % 2 ? 0.8 : -0.8) : 0}deg)` })),
        { duration: 1500, easing: 'linear' },
      ),
    );
    await Promise.all([talk, tug.along(effort.map((x, k) => ({ x: spot.x + x, y: spot.y, turn: k % 2 ? 2 : 0 })), 1500)]);

    // Solta o cabo: as palavras voltam ao lugar com o embalo, e ele parte.
    tug.part('rope').remove();
    const back = words.map((word) =>
      stage.borrow(word, [{ transform: `translate(${pull}px, 0)` }, { transform: `translate(${-pull * 0.3}px, 0)`, offset: 0.45 }, { transform: `translate(${pull * 0.12}px, 0)`, offset: 0.75 }, { transform: 'translate(0, 0)' }], {
        duration: 620,
        easing: 'ease-out',
      }),
    );
    await Promise.all([...back.map((animation) => stage.play(animation)), tug.to({ x: stage.w + 40, y: spot.y - 90, turn: -14 }, 1100, 'cubic-bezier(0.6, 0, 0.9, 0.5)')]);
  },
};

/** Serviços: dois sistemas, um de cada lado, passam a conversar por cima da página. */
const satelites: Scene = {
  id: 'satelites',
  anchor: '#servicos .l-head',
  async run(stage, head) {
    const box = stage.rect(head);
    const size = stage.w < 760 ? 0.82 : 1;
    const one = stage.enter('satellite', { x: -160, y: box.y - 90, turn: -14 }, { size });
    const two = stage.enter('satellite', { x: stage.w + 40, y: box.y - 60, turn: 14 }, { size, flip: true });
    const y = box.y - one.h * 1.1;
    const gap = stage.w < 760 ? 10 : 40;
    const left = { x: gap, y };
    const right = { x: stage.w - two.w - gap, y };
    await Promise.all([one.to({ ...left, turn: 4 }, 1500), two.to({ ...right, turn: -4 }, 1700)]);
    const from = { x: left.x + one.w, y: y + one.h / 2 };
    const to = { x: right.x, y: y + two.h / 2 };
    const lift = Math.min(50, stage.w * 0.05);
    await Promise.all([one.say('Oi?', 500), stage.wait(250).then(() => stage.signalTo(from, to, 900, lift))]);
    await Promise.all([
      two.say('Ouvi!', 1500),
      ...[0, 1, 2, 3, 4, 5].map((i) => stage.wait(200 + i * 230).then(() => (i % 2 ? stage.signalTo(from, to, 800, lift) : stage.signalTo(to, from, 800, -lift * 0.6)))),
    ]);
    await Promise.all([one.to({ x: -one.w - 30, y: y - 50, turn: -12 }, 1100, 'ease-in'), two.to({ x: stage.w + 30, y: y - 50, turn: 12 }, 1200, 'ease-in')]);
  },
};

/** Experiência: o jipe percorre a trilha, de 2014 até hoje, e finca uma bandeira. */
const jipe: Scene = {
  id: 'jipe',
  anchor: '.l-path',
  async run(stage, trail) {
    const stops = [...trail.children].map((stop) => stage.rect(stop));
    const wide = stops[1].x > stops[0].x + 10;
    const title = stage.rect(trail.closest('section')!.querySelector('h2')!);
    const from = wide ? -1 : 1;
    const rover = stage.enter('rover', { x: from < 0 ? -150 : stage.w + 20, y: 0 }, { flip: !wide, size: wide ? 0.92 : 1 });
    // As rodas tocam a trilha; no celular, onde ela é vertical, o chão é a linha do título.
    const y = (wide ? stops[0].y + 5 : title.y + title.h) - rover.h * 0.97;
    const goal = wide ? stops[2].x + 26 : stage.w - rover.w - 54;
    rover.loop('spokes', [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], 220);
    const start = { x: from < 0 ? -rover.w - 10 : stage.w + 10, y };
    const bumps = Array.from({ length: 25 }, (_, i) => ({ x: start.x + ((goal - start.x) * i) / 24, y: y - (i % 3 === 1 ? 2.5 : 0), turn: i % 3 === 1 ? -1.4 : 0 }));
    await rover.along([start, ...bumps], wide ? 4200 : 1500, 'cubic-bezier(0.3, 0.2, 0.4, 1)');

    const flag = stage.enter('flag', { x: wide ? goal - 34 : goal + rover.w + 8, y: y + rover.h - 46 * stage.scale }, {});
    await stage.play(flag.el.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: 'steps(5)' }));
    await rover.say('Cheguei', 1500);
    await Promise.all([
      stage.play(flag.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 500, fill: 'forwards', easing: 'steps(3)' })),
      rover.to({ x: stage.w + 20, y }, wide ? 1500 : 900, 'ease-in'),
    ]);
  },
};

/** Startup do campo: o drone cruza o bloco irrigando. */
const drone: Scene = {
  id: 'drone',
  anchor: '.l-startup',
  async run(stage, block) {
    const box = stage.rect(block);
    const fly = stage.enter('drone', { x: stage.w + 20, y: box.y - 70 });
    for (const side of ['left', 'right']) fly.loop(side, spin, 130);
    const y = box.y - fly.h * 0.62;
    const middle = stage.w * (stage.w < 760 ? 0.5 : 0.36) - fly.w / 2;
    await fly.to({ x: stage.w - fly.w * 1.6, y, turn: -7 }, 1300);
    const drop = Math.min(box.h * 0.8, 360) / (fly.h / 52);
    const rain = fly.add('rain', [44, 53, 62, 71, 80].map((x, i) => `M${x} ${50 + (i % 2) * 5}L${x + (x - 62) * 0.5} ${50 + drop}`).join(''));
    rain.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -13 }], { duration: 260, iterations: Infinity });
    await fly.to({ x: middle, y, turn: -4 }, 1900, 'linear');
    await fly.say('Vim regar', 1300);
    await fly.to({ x: fly.w * 0.3, y, turn: -4 }, 1300, 'linear');
    rain.remove();
    await fly.to({ x: -fly.w - 30, y: y - 60, turn: -12 }, 900, 'ease-in');
  },
};

/** Projetos: a coruja chega voando, pousa na linha da lista e aponta para ela. */
const coruja: Scene = {
  id: 'coruja',
  anchor: '#projetos .l-head',
  async run(stage, head) {
    const box = stage.rect(head);
    const list = head.nextElementSibling ? stage.rect(head.nextElementSibling) : box;
    const owl = stage.enter('owl', { x: -160, y: box.y - 120 });
    const flap = ['left', 'right'].map((wing) => owl.loop(wing, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.55)' }, { transform: 'scaleY(1)' }], 380, 'ease-in-out'));
    const perch = { x: stage.w < 760 ? stage.w - owl.w - 26 : stage.w * 0.5, y: list.y - owl.h };
    const start = { x: -owl.w - 10, y: perch.y - 130 };
    await owl.along(
      Array.from({ length: 21 }, (_, i) => {
        const t = i / 20;
        return { x: start.x + (perch.x - start.x) * t, y: start.y + (perch.y - start.y) * t * t + Math.sin(t * 9) * 16 * (1 - t), turn: (1 - t) * 6 };
      }),
      2300,
    );
    flap.forEach((animation) => animation.pause());
    // Pousada: as asas se recolhem e uma delas aponta para a lista.
    owl.part('left').style.transform = 'scale(0.55, 0.9)';
    const point = owl.loop('right', swing(9), 700, 'ease-in-out');
    flap[1].cancel();
    owl.part('right').style.transform = 'scaleY(-1)';
    await owl.say('Pode clicar', 1700);
    point.cancel();
    for (const wing of ['left', 'right']) owl.part(wing).style.transform = '';
    flap.forEach((animation) => (animation.cancel(), animation.play()));
    await owl.along(
      Array.from({ length: 13 }, (_, i) => ({ x: perch.x + (stage.w + 30 - perch.x) * (i / 12), y: perch.y - 150 * Math.sin((i / 12) * 1.4) + Math.sin(i) * 6, turn: -8 })),
      1500,
      'ease-in',
    );
  },
};

/** Contato: o avião de papel dá uma volta e para apontando o botão do WhatsApp. */
const aviao: Scene = {
  id: 'aviao',
  anchor: '#contato h2',
  async run(stage, title) {
    const button = stage.rect(title.closest('footer')!.querySelector('.l-whats')!);
    const plane = stage.enter('plane', { x: -120, y: button.y }, {});
    const small = stage.w < 760;
    const rest = { x: button.x + button.w + (small ? 16 : 34), y: button.y + button.h / 2 - plane.h / 2 };
    const radius = small ? 54 : 110;
    const center = { x: Math.min(stage.w * 0.72, rest.x + radius * 2.2), y: rest.y - radius * (small ? 0.4 : 0.7) };
    const start = { x: -plane.w - 10, y: center.y + radius + 30 };
    const path: { x: number; y: number }[] = [];
    for (let i = 0; i <= 14; i++) path.push({ x: start.x + (center.x - start.x) * (i / 14), y: start.y + (center.y + radius - start.y) * (i / 14) });
    // Uma volta inteira e mais meia, para chegar ao botão de frente para ele.
    for (let i = 1; i <= 27; i++) {
      const a = Math.PI / 2 - (i / 18) * 2 * Math.PI;
      path.push({ x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius });
    }
    const end = path.at(-1)!;
    for (let i = 1; i <= 8; i++) path.push({ x: end.x + (rest.x - end.x) * (i / 8), y: end.y + (rest.y - end.y) * Math.sin((i / 16) * Math.PI) });
    let turn = 0;
    const poses = path.map((point, i) => {
      const next = path[i + 1];
      if (next) {
        const angle = (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI;
        // Escolhe a volta mais curta em relação ao ângulo anterior, para não girar ao contrário.
        turn += ((((angle - turn) % 360) + 540) % 360) - 180;
      }
      return { ...point, turn };
    });
    const facing = Math.round((turn - 180) / 360) * 360 + 180;
    poses[poses.length - 1] = { ...rest, turn: facing };
    await plane.along(poses, 3600);
    const nudge = plane.el.animate([{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '0 0' }], { duration: 620, iterations: Infinity, easing: 'ease-in-out' });
    await plane.say('É por aqui', 2200);
    nudge.cancel();
    await plane.along(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return { x: rest.x + (stage.w + 40 - rest.x) * t * t, y: rest.y - 120 * t, turn: facing + 170 * Math.min(1, t * 2) };
      }),
      1400,
      'ease-in',
    );
  },
};

export const scenes: Scene[] = [reboque, satelites, jipe, drone, coruja, aviao];
