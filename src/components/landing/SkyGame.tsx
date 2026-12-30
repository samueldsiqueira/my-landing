'use client';

import { useEffect, useRef, useState } from 'react';
import { motionOn, onMotionChange } from './motion';
import { pilot, tasks } from './visitors/art';
import { write } from './visitors/glyphs';

/** Onde alguém pode estar lendo: atrás disto o fundo se apaga. */
const READING = 'p, h1, h2, h3, dt, dd, a, button, img, .l-diorama';
/** Onde o clique não é do jogo: links, botões e o que tapa o fundo. */
const SOLID = 'a, button, header, img, .l-diorama, .l-play, .l-hero-side';
/** Quanto cada plano de estrelas acompanha a rolagem: o mais longe quase não anda. */
const DEPTHS = [0.04, 0.1, 0.2];
const TASK_DEPTH = 0.45;
/** Margem fora da tela por onde as tarefas entram e saem. */
const PAD = 60;
const GOAL = 10;

interface Task {
  kind: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  scale: number;
  /** Quanto o cursor está perto (0 a 1), suavizado. */
  near: number;
  /** Está atrás de texto, foto ou cena. */
  behind: boolean;
  /** Instante em que foi resolvida; 0 enquanto flutua. */
  done: number;
}

/** Um disparo do piloto: uma fileira de pontos que corre até a tarefa. */
interface Shot {
  from: { x: number; y: number };
  task: Task;
  born: number;
  /** Pedido por um clique: conta no placar. */
  asked: boolean;
}

const SHOT_SPEED = 620;

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Os segmentos do desenho, para a tarefa se desmontar em traços. */
const segments = (d: string) => {
  const out: [number, number, number, number][] = [];
  let [x, y, sx, sy] = [0, 0, 0, 0];
  for (const [, cmd, body] of d.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
    const n = body.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const to = (nx: number, ny: number) => {
      out.push([x, y, nx, ny]);
      [x, y] = [nx, ny];
    };
    if (cmd === 'M') {
      [x, y] = n;
      [sx, sy] = [x, y];
    } else if (cmd === 'L') to(n[0], n[1]);
    else if (cmd === 'H') to(n[0], y);
    else if (cmd === 'V') to(x, n[0]);
    else to(sx, sy);
  }
  return out;
};

/**
 * O fundo é uma tela de jogo em modo demonstração: estrelas em três planos, tarefas repetitivas
 * (envelopes, planilhas, formulários...) flutuando em linha vetorial e um robozinho que voa entre elas
 * e as resolve sozinho. O cursor acende e empurra as tarefas de leve; clicar numa delas, fora de links
 * e botões, manda o robozinho resolver aquela. Tudo atrás do conteúdo e só decorativo.
 */
export function SkyGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [solved, setSolved] = useState(0);
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    if (!solved) return;
    const timer = window.setTimeout(() => setShowing(false), solved % GOAL ? 3500 : 7000);
    return () => window.clearTimeout(timer);
  }, [solved]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const shapes = tasks.map((task) => ({ ...task, path: new Path2D(task.d), lines: segments(task.d) }));
    const check = new Path2D('M-14 1L-4 11L16 -11');
    const ship = { body: new Path2D(pilot.body), flame: new Path2D(pilot.flame), x: 0, y: 0, a: 0, speed: 40, ready: 0, behind: false };
    let shots: Shot[] = [];
    const pointer = { x: -999, y: -999 };
    let [w, h, frame, last, idle] = [0, 0, 0, 0, 0];
    let stars: { x: number; y: number; r: number; depth: number; twinkle: number }[] = [];
    let floating: Task[] = [];

    const reading = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      return !!el && (!!el.closest(READING) || [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()));
    };
    /** Um ponto da tela sem texto por cima; depois de algumas tentativas, qualquer um. */
    const open = () => {
      let point = { x: 0, y: 0 };
      for (let i = 0; i < 12; i++) {
        point = { x: rand(20, w - 20), y: rand(90, h - 20) };
        if (![-24, 24].some((d) => reading(point.x + d, point.y) || reading(point.x, point.y + d))) break;
      }
      return point;
    };

    /** Uma tarefa nova em lugar livre ou, no meio do jogo, entrando pela borda mais próxima dele. */
    const spawn = (entering: boolean): Task => {
      const { x, y } = open();
      const right = x > w / 2;
      const inward = entering ? (right ? -1 : 1) : Math.random() < 0.5 ? -1 : 1;
      return {
        kind: Math.floor(Math.random() * shapes.length),
        x: (entering ? (right ? w + PAD - 2 : 2 - PAD) : x) + PAD,
        y: y + PAD + window.scrollY * TASK_DEPTH,
        vx: rand(entering ? 14 : 5, entering ? 24 : 14) * inward,
        vy: rand(-5, 5),
        a: rand(-0.5, 0.5),
        va: rand(0.04, 0.16) * (Math.random() < 0.5 ? -1 : 1),
        scale: w < 760 ? rand(0.65, 1.05) : rand(0.95, 1.55),
        near: 0,
        behind: false,
        done: 0,
      };
    };

    const resize = () => {
      const [pw, ph] = [w, h];
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      [w, h] = [el.clientWidth, el.clientHeight];
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // A barra do navegador do celular muda a altura ao rolar: só refaz o céu se a largura mudou.
      if (w !== pw || !ph) {
        stars = Array.from({ length: Math.round((w * h) / 11000) }, (_, i) => ({
          x: rand(0, w),
          y: rand(0, h),
          r: [0.7, 1, 1.5][i % 3],
          depth: DEPTHS[i % 3],
          twinkle: i % 5 ? 0 : rand(0.6, 1.6),
        }));
        floating = Array.from({ length: Math.max(7, Math.min(20, Math.round((w * h) / 72000))) }, () => spawn(false));
        shots = [];
        Object.assign(ship, { x: w * 0.62, y: h * 0.3, a: -0.4 });
      }
    };

    /** Onde a tarefa aparece na tela, com a rolagem e uma margem para sair e entrar pelas bordas. */
    const place = (task: Task) => {
      return { x: wrap(task.x, w + PAD * 2) - PAD, y: wrap(task.y - window.scrollY * TASK_DEPTH, h + PAD * 2) - PAD };
    };

    let looked = 0;
    const look = (now: number) => {
      looked = now;
      ship.behind = reading(ship.x, ship.y);
      for (const task of floating) {
        const { x, y } = place(task);
        task.behind = [-14, 14].some((d) => reading(x + d * 1.4, y - d) || reading(x + d * 1.4, y + d));
      }
    };

    const paint = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const star of stars) {
        ctx.globalAlpha = 0.35 + star.depth * 2 + (star.twinkle ? 0.25 * Math.sin((now / 1000) * star.twinkle * 2) : 0);
        ctx.fillStyle = '#e6dcff';
        const y = wrap(star.y - window.scrollY * star.depth, h);
        ctx.fillRect(star.x, y, star.r, star.r);
      }
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const task of floating) {
        const shape = shapes[task.kind];
        const { x, y } = place(task);
        ctx.save();
        ctx.translate(x, y);
        if (!task.done) {
          ctx.rotate(task.a);
          ctx.scale(task.scale, task.scale);
          const quiet = task.behind ? 0.2 : 0.72;
          ctx.globalAlpha = quiet + task.near * (1 - quiet);
          ctx.strokeStyle = task.near > 0.5 ? '#f6f2ff' : '#a88be8';
          ctx.lineWidth = 1.5 / task.scale;
          ctx.stroke(shape.path);
        } else {
          // Os traços se soltam e a marca de feito aparece no lugar.
          const t = Math.min(1, (now - task.done) / 900);
          ctx.globalAlpha = 1 - t;
          ctx.strokeStyle = '#f6f2ff';
          ctx.lineWidth = 1.4;
          ctx.save();
          ctx.rotate(task.a);
          ctx.scale(task.scale, task.scale);
          shape.lines.forEach(([ax, ay, bx, by], i) => {
            const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
            const push = 1 + t * 1.6;
            const spin = t * (i % 2 ? 1.6 : -1.6);
            const [c, s] = [Math.cos(spin), Math.sin(spin)];
            const turn = (px: number, py: number) => [mx * push + (px - mx) * c - (py - my) * s, my * push + (px - mx) * s + (py - my) * c] as const;
            ctx.beginPath();
            ctx.moveTo(...turn(ax, ay));
            ctx.lineTo(...turn(bx, by));
            ctx.stroke();
          });
          ctx.restore();
          ctx.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
          ctx.strokeStyle = '#5ff2e2';
          ctx.lineWidth = 3;
          ctx.stroke(check);
        }
        ctx.restore();
      }
      ctx.fillStyle = '#f6f2ff';
      for (const shot of shots) {
        const to = place(shot.task);
        const length = Math.hypot(to.x - shot.from.x, to.y - shot.from.y) || 1;
        const head = ((now - shot.born) / 1000) * SHOT_SPEED;
        for (let i = 0; i < 9; i++) {
          const at = (head - i * 13) / length;
          if (at < 0.02 || at > 1) continue;
          ctx.globalAlpha = 0.9 - i * 0.09;
          ctx.fillRect(shot.from.x + (to.x - shot.from.x) * at - 1, shot.from.y + (to.y - shot.from.y) * at - 1, 2, 2);
        }
      }
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.a);
      const size = w < 760 ? 1.05 : 1.6;
      ctx.scale(size, size);
      ctx.lineWidth = 1.7 / size;
      ctx.globalAlpha = ship.behind ? 0.4 : 0.95;
      ctx.strokeStyle = '#cbb8f7';
      ctx.stroke(ship.body);
      if (now && Math.floor(now / 70) % 2) {
        ctx.strokeStyle = '#5ff2e2';
        ctx.stroke(ship.flame);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const fire = (task: Task, asked: boolean) => {
      shots.push({ from: { x: ship.x + Math.cos(ship.a) * 16, y: ship.y + Math.sin(ship.a) * 16 }, task, born: performance.now(), asked });
    };

    /** O piloto procura a tarefa mais próxima, chega perto, mira e atira. */
    const fly = (now: number, dt: number) => {
      const free = floating.filter((task) => !task.done && !shots.some((shot) => shot.task === task));
      let aim: { task: Task; dx: number; dy: number; far: number } | null = null;
      for (const task of free) {
        if (task.behind) continue;
        const { x, y } = place(task);
        if (x < 30 || x > w - 30 || y < 90 || y > h - 30) continue;
        const [dx, dy] = [x - ship.x, y - ship.y];
        const far = Math.hypot(dx, dy);
        if (!aim || far < aim.far) aim = { task, dx, dy, far };
      }
      if (aim) {
        const angle = Math.atan2(aim.dy, aim.dx);
        const off = Math.atan2(Math.sin(angle - ship.a), Math.cos(angle - ship.a));
        ship.a += Math.sign(off) * Math.min(Math.abs(off), 1.5 * dt);
        ship.speed += ((aim.far > 210 ? 80 : 12) - ship.speed) * Math.min(1, dt * 1.5);
        if (now > ship.ready && Math.abs(off) < 0.05 && aim.far < 340) {
          fire(aim.task, false);
          ship.ready = now + rand(3200, 5200);
        }
      }
      ship.x = Math.max(24, Math.min(w - 24, ship.x + Math.cos(ship.a) * ship.speed * dt));
      ship.y = Math.max(96, Math.min(h - 40, ship.y + Math.sin(ship.a) * ship.speed * dt));
      shots = shots.filter((shot) => {
        const to = place(shot.task);
        if (((now - shot.born) / 1000) * SHOT_SPEED < Math.hypot(to.x - shot.from.x, to.y - shot.from.y)) return true;
        shot.task.done = now;
        if (shot.asked) {
          setSolved((n) => n + 1);
          setShowing(true);
        }
        return false;
      });
    };

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      // Sem ninguém mexendo, metade dos quadros basta.
      if (now - idle > 1500 && now - last < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const task of floating) {
        if (task.done) {
          if (now - task.done > 900) Object.assign(task, spawn(true));
          continue;
        }
        const { x, y } = place(task);
        const [dx, dy] = [x - pointer.x, y - pointer.y];
        const distance = Math.hypot(dx, dy);
        task.near += ((distance < 130 ? 1 - distance / 130 : 0) - task.near) * Math.min(1, dt * 8);
        const shove = distance < 130 ? (1 - distance / 130) * 26 : 0;
        // Atrás de texto, passa mais depressa: o jogo fica onde há espaço.
        const hurry = task.behind ? 2.4 : 1;
        task.x += (task.vx * hurry + (dx / (distance || 1)) * shove) * dt;
        task.y += (task.vy + (dy / (distance || 1)) * shove) * dt;
        task.a += (task.va + task.near * 0.5 * Math.sign(task.va)) * dt;
      }
      if (now - looked > 300) look(now);
      fly(now, dt);
      paint(now);
    };

    const still = () => {
      look(0);
      paint(0);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (motionOn() && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      } else still();
    };

    /** A tarefa sob o ponto, se o ponto não é de um link, botão ou texto selecionado. */
    const under = (event: MouseEvent) => {
      if (!motionOn() || (event.target as Element | null)?.closest?.(SOLID)) return undefined;
      return floating.find((task) => {
        const { x, y } = place(task);
        return !task.done && Math.hypot(x - event.clientX, y - event.clientY) < shapes[task.kind].r * task.scale + 12;
      });
    };
    const onMove = (event: PointerEvent) => {
      idle = performance.now();
      if (event.pointerType === 'touch') return;
      Object.assign(pointer, { x: event.clientX, y: event.clientY });
      document.documentElement.toggleAttribute('data-aim', !!under(event));
    };
    const onLeave = () => Object.assign(pointer, { x: -999, y: -999 });
    const onClick = (event: MouseEvent) => {
      if (String(window.getSelection() ?? '')) return;
      const task = under(event);
      if (!task) return;
      const { x, y } = place(task);
      ship.a = Math.atan2(y - ship.y, x - ship.x);
      if (!shots.some((shot) => shot.task === task)) fire(task, true);
    };
    const onScroll = () => {
      idle = performance.now();
      if (!motionOn()) still();
    };

    resize();
    start();
    const unwatch = onMotionChange(start);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', start);
    if (new URLSearchParams(window.location.search).has('qa'))
      Object.assign(window, {
        __sky: { tasks: () => floating.filter((task) => !task.done).map((task) => ({ ...place(task), r: shapes[task.kind].r * task.scale })) },
      });
    return () => {
      cancelAnimationFrame(frame);
      unwatch();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  const text = solved % GOAL || !solved ? `Tarefas resolvidas ${String(solved).padStart(2, '0')}` : `${solved} tarefas! Um robô faria sozinho`;
  const score = write(text, 2.1);

  return (
    <>
      <canvas ref={canvas} className="l-canvas" aria-hidden="true" />
      <svg className="l-score" data-showing={showing ? '' : undefined} data-solved={solved} aria-hidden="true" width={score.width + 24} height={score.height + 12}>
        <path transform="translate(12 6)" d={score.letters.join('')} />
      </svg>
    </>
  );
}
