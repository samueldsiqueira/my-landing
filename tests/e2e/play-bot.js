// Robô que joga o jogo inteiro dentro da página, só com o que uma pessoa tem: andar, pular e magia.
// Usa window.__play (?qa=1). `__bot.stop()` solta os botões; `__bot.log` guarda tempos, batidas e quadros.
window.__bot = (() => {
  const { game: g, input: i } = window.__play;
  const log = { t0: performance.now(), mission: {}, hurts: 0, frames: [], places: [] };
  let on = true;
  let last = performance.now();
  let inv = 0;
  let began = 0;
  const keys = { left: false, right: false, jump: false, cast: false };
  const send = () => {
    for (const a of Object.keys(keys)) {
      if (keys[a] === i.held.has(a)) continue;
      if (keys[a]) i.press(a);
      else i.release(a);
    }
  };
  const floors = () => [[g.place.r.x - 200, g.place.r.end + 200, 0], ...g.place.r.ledges];
  const under = (x, y) => floors().filter(([a, b, l]) => x > a - 5 && x < b + 5 && l >= y - 1).sort((p, q) => p[2] - q[2])[0];
  /** Próximo piso no caminho de um piso a outro (busca em largura). */
  const route = (from, to) => {
    const all = floors();
    const id = (f) => all.findIndex((o) => o[0] === f[0] && o[2] === f[2]);
    const seen = new Map([[id(from), -1]]);
    const queue = [id(from)];
    while (queue.length) {
      const k = queue.shift();
      if (k === id(to)) {
        let n = k;
        while (seen.get(n) !== id(from) && seen.get(n) !== -1) n = seen.get(n);
        return all[n];
      }
      all.forEach((f, j) => {
        const gap = Math.max(f[0] - all[k][1], all[k][0] - f[1], 0);
        if (!seen.has(j) && all[k][2] - f[2] < 52 && gap < 44) {
          seen.set(j, k);
          queue.push(j);
        }
      });
    }
    return to;
  };
  /** Anda (e sobe) até perto de um ponto. Devolve a distância na horizontal. */
  const go = (x, y, close = 8) => {
    const h = g.hero;
    const here = under(h.x, h.y);
    const goal = under(x, y);
    let tx = x;
    if (goal && here && goal[2] !== here[2] && h.grounded) {
      const next = route(here, goal);
      if (next[2] < here[2]) {
        tx = Math.max(next[0] + 14, Math.min(next[1] - 14, h.x));
        if (h.x > next[0] - 26 && h.x < next[1] + 26) keys.jump = !i.held.has('jump');
      } else if (next[2] > here[2]) tx = Math.abs(here[0] - x) < Math.abs(here[1] - x) ? here[0] - 14 : here[1] + 14;
    }
    if (h.vy < -60) keys.jump = true;
    const d = tx - h.x;
    const slack = tx === x ? close : 4;
    keys.right = d > slack;
    keys.left = d < -slack;
    return Math.abs(x - h.x);
  };
  const tap = (every = 190) => Math.floor(performance.now() / every) % 2 === 0;

  const missions = {
    origem: (p) => {
      const h = g.hero;
      const next = p.pieces.filter((c) => c.got < 0).sort((a, b) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(b.x - h.x) - Math.abs(b.y - h.y))[0];
      if (next) go(next.x, next.y);
    },
    indra: (p) => {
      const h = g.hero;
      const t = p.tickets.filter((v) => v.ready).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0];
      const mid = (p.r.arena[0] + p.r.arena[1]) / 2;
      const d = t ? t.x - h.x : mid - h.x;
      const dir = t ? (Math.abs(d) < 42 ? -Math.sign(d) : Math.abs(d) > 150 ? Math.sign(d) : 0) : Math.abs(d) > 30 ? Math.sign(d) : 0;
      keys.right = dir > 0;
      keys.left = dir < 0;
      keys.cast = !!t && tap();
    },
    faculdade: (p) => {
      const f = p.flames.filter((v) => !v.dead).sort((a, b) => a.life - b.life)[0];
      if (f && go(f.x, 0, 60) < 80) keys.cast = f.life < 0.8 && tap();
    },
    tim: (p) => {
      const h = g.hero;
      const b = p.belts.filter((v) => v.learned < 0).sort((a, c) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(c.x - h.x) - Math.abs(c.y - h.y))[0];
      if (b && go(b.x, b.y - 4, 30) < 60) keys.cast = tap();
    },
    senai: (p) => {
      const h = g.hero;
      const far = (c) => Math.abs(c.x - h.x) + Math.abs(c.y - h.y) * 2;
      const c = p.carry ? p.pair(p.carry) : p.crystals.filter((v) => !v.on).sort((a, b) => far(a) - far(b))[0];
      if (c && go(c.x, c.y - 4) < 20 && !p.carry) keys.cast = tap();
    },
    educacao: (p) => {
      const h = g.hero;
      const ring = p.rings.find((r) => r.state === 'next');
      if (ring) keys.jump = h.y - 24 + h.vy * 0.28 > ring.y;
    },
  };

  const loop = (now) => {
    if (!on) return;
    log.frames.push(now - last);
    last = now;
    const { stage, place } = g.state;
    if (log.places.at(-1) !== place) log.places.push(place);
    if (g.hero.inv > inv + 0.5) log.hurts++;
    inv = g.hero.inv;
    Object.keys(keys).forEach((k) => (keys[k] = false));
    if (stage === 'walk') {
      began = 0;
      keys.right = true;
    } else if (stage === 'mission') {
      began ||= now;
      missions[place]?.(g.place);
    } else if (stage === 'won' && began) {
      log.mission[place] = +((now - began) / 1000).toFixed(1);
      began = 0;
    }
    send();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return {
    log,
    stop() {
      on = false;
      i.clear();
    },
  };
})();
