/** Gerador simples e determinístico: o servidor e o navegador desenham as mesmas montanhas. */
const random = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/** Cordilheira em linha: o contorno e, em cada pico, as arestas que descem até o chão. */
const range = (seed: number, peaks: number, high: number) => {
  const next = random(seed);
  const points = Array.from({ length: peaks * 2 + 1 }, (_, i) => {
    const x = (i / (peaks * 2)) * 1600 + (i % (peaks * 2) ? (next() - 0.5) * 60 : 0);
    const y = i % 2 ? 200 - high * (0.55 + next() * 0.45) : 200 - high * (0.12 + next() * 0.2);
    return [Math.round(x), Math.round(y)];
  });
  const outline = `M${points.map((p) => p.join(' ')).join('L')}`;
  const facets = points
    .map(([x, y], i) => {
      if (i % 2 === 0) return '';
      const mid = [x + Math.round((next() - 0.4) * 50), y + Math.round((200 - y) * (0.4 + next() * 0.2))];
      const [left, right] = [points[i - 1], points[i + 1]];
      return `M${x} ${y}L${mid.join(' ')}L${Math.round((mid[0] + right[0]) / 2)} 200M${mid.join(' ')}L${Math.round((left[0] + x) / 2)} 200M${mid.join(' ')}L${right.join(' ')}`;
    })
    .join('');
  return { outline, facets };
};

const far = range(4711, 9, 120);
const near = range(90210, 6, 190);

/** Montanhas vetoriais no horizonte de uma seção. */
export const Ridge = () => (
  <svg className="l-ridge" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path className="l-ridge-far" d={far.outline} />
    <path className="l-ridge-fill" d={`${near.outline}V200H0Z`} />
    <path className="l-ridge-facets" d={near.facets} />
    <path className="l-ridge-near" d={near.outline} />
  </svg>
);
