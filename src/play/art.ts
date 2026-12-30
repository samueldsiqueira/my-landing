import data from './art.json';

// Mapa da arte, gerado por `npm run sprites` (scripts/pixel/play). Medidas em pixels do mundo; o chão é y = 0.
export const HERO = data.hero;
export type Anim = keyof typeof data.hero.anims;
export const SPRITE = data.sprites as unknown as Record<string, { w: number; h: number; n: number }>;
export const MAIN = data.main;
const GLYPHS = data.glyphs as Record<string, string[]>;

export type TimeId = 'night' | 'dawn' | 'day' | 'gold' | 'morning' | 'sunset';
export type PlaceId = 'origem' | 'indra' | 'faculdade' | 'tim' | 'senai' | 'educacao' | 'pedra-negra' | 'contato';
/** Piso em que dá para subir por baixo: [início, fim, y]. */
export type Ledge = [number, number, number];

/** Um lugar do caminho, já em coordenadas do mundo (só `marks` é relativo a `x`). */
export interface Region {
  id: PlaceId;
  x: number;
  w: number;
  end: number;
  midX: number;
  nearX: number;
  arena: [number, number] | null;
  /** Onde o mago fica quando pula a fase. */
  spot: [number, number];
  /** Onde o portal do mapa se abre. */
  entry: number;
  ledges: Ledge[];
  coins: number[][];
  sky: [number, TimeId][];
  midTimes: TimeId[];
  sprites: string[];
  marks: unknown;
}

interface Raw {
  id: string; w: number; x: number; midX: number; nearX: number; arena: number[] | null; spot: number[]; entry: number;
  ledges: number[][]; coins: number[][]; sky: (number | string)[][]; midTimes: string[]; sprites: string[]; marks: unknown;
}
export const REGIONS: Region[] = (data.regions as unknown as Raw[]).map((r) => ({
  ...r,
  id: r.id as PlaceId,
  end: r.x + r.w,
  arena: r.arena && [r.arena[0] + r.x, r.arena[1] + r.x],
  spot: [r.spot[0] + r.x, -r.spot[1]],
  entry: r.entry + r.x,
  ledges: r.ledges.map(([a, b, h]) => [a + r.x, b + r.x, -h]),
  coins: r.coins.map(([x, y, ...rest]) => [x + r.x, -y, ...rest]),
  sky: r.sky.map(([x, t]) => [(x as number) + r.x, t as TimeId]),
  midTimes: r.midTimes as TimeId[],
}));
export const WORLD_W = REGIONS[REGIONS.length - 1].end;
export const LEDGES = REGIONS.flatMap((r) => r.ledges);
export const regionAt = (x: number) => Math.max(0, REGIONS.findIndex((r) => x < r.end));

/** Paradas do céu ao longo do mundo, em ordem. */
export const SKY = REGIONS.flatMap((r) => r.sky);

export type Images = Record<string, HTMLImageElement>;
const COMMON = ['hero', 'deep', 'orb', 'portal', 'bird', 'sun'];
export const LAYERS = ['sky', 'rock', 'hill', 'cloud0', 'cloud1', 'cloud2'];

/** Carrega a arte aos poucos: o começo primeiro, e cada lugar enquanto a pessoa ainda está no anterior. */
export class Assets {
  img: Images = {};
  private jobs = new Map<string, Promise<void>>();
  private done = new Set<number>();
  private pending = new Set<number>();

  private one(name: string) {
    let job = this.jobs.get(name);
    if (!job) {
      const img = new Image();
      img.src = `/play/${name}.png`;
      job = img.decode().then(() => void (this.img[name] = img));
      // Uma queda de rede não pode travar o caminho: a próxima tentativa começa do zero.
      job.catch(() => this.jobs.delete(name));
      this.jobs.set(name, job);
    }
    return job;
  }

  ready(i: number) {
    return this.done.has(i);
  }

  /** Pede um lugar sem esperar por ele. Se a rede falhar, tenta de novo no próximo pedido. */
  want(i: number) {
    if (!REGIONS[i] || this.done.has(i) || this.pending.has(i)) return;
    this.pending.add(i);
    const free = () => void this.pending.delete(i);
    this.region(i).then(free, () => setTimeout(free, 1500));
  }

  async region(i: number) {
    const r = REGIONS[i];
    if (!r || this.done.has(i)) return;
    const times = new Set<TimeId>([...r.midTimes, ...r.sky.map(([, t]) => t)]);
    await Promise.all(
      [...COMMON, `main-${r.id}`, `near-${r.id}`, ...r.midTimes.map((t) => `mid-${r.id}-${t}`), ...r.sprites, ...[...times].flatMap((t) => LAYERS.map((l) => `${l}-${t}`))].map((n) => this.one(n)),
    );
    this.done.add(i);
  }
}

/** Texto curto com as letras de 5×7 das placas, com contorno opcional. */
export function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, shadow?: string) {
  // Primeiro o contorno inteiro, depois as letras: um contorno não pode apagar a letra vizinha.
  for (const [c, m] of shadow ? ([[shadow, 1], [color, 0]] as const) : ([[color, 0]] as const)) {
    ctx.fillStyle = c;
    let at = x;
    for (const ch of text) {
      const rows = GLYPHS[ch];
      if (!rows) continue;
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '1') ctx.fillRect(at + i - m, y + j - m, 1 + m * 2, 1 + m * 2);
      });
      at += rows[0].length + 1;
    }
  }
}
export const pixelTextWidth = (text: string) => [...text].reduce((n, ch) => n + (GLYPHS[ch]?.[0].length ?? -1) + 1, -1);
