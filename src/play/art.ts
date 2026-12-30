import data from './art.json';

// Mapa da arte, gerado por `npm run sprites` (scripts/pixel/play). Medidas em pixels do mundo; o chão é y = 0.
export const HERO = data.hero;
export type Anim = keyof typeof data.hero.anims;
export const SPRITE = data.sprites;
export type SpriteName = keyof typeof data.sprites;
export const MAIN = data.main;
export const STREAM = data.stream as [number, number];
export const PLAZA = data.plaza as [number, number];
export const STATIONS = data.stations;
export type StationId = 'brasil' | 'latam' | 'eua' | 'europa';
/** Pisos: [início, fim, altura]. */
export const LEDGES = data.ledges as [number, number, number][];
export const HOUSE_X = data.houseX;
export const TOWER_X = data.towerX;
const GLYPHS = data.glyphs as Record<string, string[]>;

export const TIMES = ['dawn', 'day', 'gold'] as const;
const NAMES = [
  'hero', 'near', 'main', 'deep', ...Object.keys(data.sprites),
  ...TIMES.flatMap((t) => ['sky', 'rock', 'hill', 'mid', 'cloud0', 'cloud1', 'cloud2'].map((n) => `${n}-${t}`)),
];
export type Images = Record<string, HTMLImageElement>;

export async function loadImages(base = '/play/'): Promise<Images> {
  const list = await Promise.all(
    NAMES.map(async (name) => {
      const img = new Image();
      img.src = base.startsWith('data') ? base : `${base}${name}.png`;
      await img.decode();
      return [name, img] as const;
    }),
  );
  return Object.fromEntries(list);
}

/** Texto curto com as letras de 5×7 das placas. Devolve a largura. */
export function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, shadow?: string) {
  const start = x;
  for (const ch of text) {
    const rows = GLYPHS[ch];
    if (!rows) continue;
    for (const [dx, dy, c] of shadow ? ([[1, 1, shadow], [0, 1, shadow], [0, 0, color]] as const) : ([[0, 0, color]] as const)) {
      ctx.fillStyle = c;
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '1') ctx.fillRect(x + i + dx, y + j + dy, 1, 1);
      });
    }
    x += rows[0].length + 1;
  }
  return x - start - 1;
}
export const pixelTextWidth = (text: string) => [...text].reduce((n, ch) => n + (GLYPHS[ch]?.[0].length ?? -1) + 1, -1);
