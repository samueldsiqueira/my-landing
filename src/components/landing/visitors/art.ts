// Os visitantes, em linha: desenhos próprios, no espírito dos monitores vetoriais. Cada peça é um
// caminho SVG; as que se mexem têm nome, para a cena animar só elas. Todos olham para a direita, menos
// o rebocador, que chega pela direita olhando para a esquerda.
export interface Art {
  w: number;
  h: number;
  parts: Record<string, string>;
}

const ring = (cx: number, cy: number, r: number, sides = 8) =>
  `M${Array.from({ length: sides }, (_, i) => {
    const a = ((i + 0.5) / sides) * 2 * Math.PI;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join('L')}Z`;

export const art = {
  tug: {
    w: 118,
    h: 60,
    parts: {
      hull: 'M22 26L36 12H72L88 24V46L72 56H32L22 46ZM72 12V56M78 28H82M78 34H82M78 40H82M48 12V4M43 4H53',
      cabin: 'M32 28L42 18H60V36H32Z',
      eyes: 'M41 26V29M51 26V29M43 32.5H49',
      claw: 'M22 36H12L5 29M12 36L5 43',
      flame: 'M88 29L104 32L98 35L112 36L98 38L104 41L88 43',
    },
  },
  satellite: {
    w: 104,
    h: 62,
    parts: {
      body: 'M34 22H58V44H34ZM34 33H58M40 22V16H52V22',
      panels: 'M34 30H28M2 24H28V42H2ZM10.6 24V42M19.3 24V42M2 33H28M58 33H64',
      dish: 'M64 14L72 19L77 26L78 33L77 40L72 47L64 52ZM78 33H92M92 30V36M66 22L92 33L66 44',
      eyes: 'M42 36V39M50 36V39',
    },
  },
  rover: {
    w: 112,
    h: 60,
    parts: {
      body: 'M12 36L24 22H72L90 36ZM34 22V28H60V22M16 22L8 8H40L46 22M24 8L30 22M12 15H43',
      mast: 'M74 22V10M66 2H86V10H66ZM86 4L92 2V10L86 8M70 6H72M77 6H79',
      wheels: [ring(24, 48, 10), ring(52, 48, 10), ring(80, 48, 10), 'M24 38V36M52 38V36M80 38V36'].join(''),
      spokes: 'M24 41V55M17 48H31M52 41V55M45 48H59M80 41V55M73 48H87',
    },
  },
  flag: { w: 34, h: 46, parts: { pole: 'M4 46V2', cloth: 'M4 3L16 6L30 3V19L16 22L4 19M10 10L14 14L22 8' } },
  drone: {
    w: 124,
    h: 52,
    parts: {
      body: 'M46 20H78L86 28L78 38H46L38 28ZM38 26L16 16M86 26L108 16M16 16V10M108 16V10M48 38L42 48H34M76 38L82 48H90M58 38V44H66V38',
      eyes: 'M55 26V30M69 26V30',
      left: 'M2 10H30',
      right: 'M94 10H122',
    },
  },
  owl: {
    w: 116,
    h: 64,
    parts: {
      body: 'M46 20L50 6L57 12H59L66 6L70 20L72 42L58 58L44 42ZM55 30L58 35L61 30M50 42L54 45L58 42L62 45L66 42M52 49L58 52L64 49M54 58V63M62 58V63',
      eyes: ring(52, 23, 4.6, 6) + ring(64, 23, 4.6, 6) + 'M52 22V24M64 22V24',
      left: 'M45 26L24 12L4 10L10 20L6 24L16 30L14 35L26 38L44 40',
      right: 'M71 26L92 12L112 10L106 20L110 24L100 30L102 35L90 38L72 40',
    },
  },
  plane: { w: 78, h: 44, parts: { body: 'M2 4L76 22L2 40L18 22ZM18 22H76M18 22L26 34M2 4L18 22' } },
} satisfies Record<string, Art>;

export type ArtName = keyof typeof art;

/** Quem pilota o fundo sozinho: um robozinho voador, olhando para a direita, com centro em 0,0. */
export const pilot = {
  body: 'M-10 -8H4L12 -3V3L4 8H-10L-14 4V-4ZM2 -4H7V4H2ZM-3 -8L-7 -14H-14M-3 8L-7 14H-14',
  flame: 'M-14 -3L-22 0L-14 3',
};

/** O que flutua no fundo: tarefas repetitivas do dia a dia. Centro em 0,0. */
export const tasks: { name: string; r: number; d: string }[] = [
  { name: 'envelope', r: 24, d: 'M-22 -14H22V14H-22ZM-22 -14L0 4L22 -14M-22 14L-6 -1M22 14L6 -1' },
  { name: 'planilha', r: 26, d: 'M-22 -18H22V18H-22ZM-22 -9H22M-22 0H22M-22 9H22M-8 -18V18M7 -18V18' },
  { name: 'formulario', r: 27, d: 'M-16 -22H10L18 -14V22H-16ZM10 -22V-14H18M-10 -8H-5V-3H-10ZM0 -5.5H12M-10 4H-5V9H-10ZM0 6.5H12M-10 15H12' },
  {
    name: 'engrenagem',
    r: 25,
    d: `M${Array.from({ length: 32 }, (_, i) => {
      const a = ((i - 0.5) / 32) * 2 * Math.PI;
      const r = i % 4 < 2 ? 23 : 17;
      return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    }).join('L')}Z${ring(0, 0, 7)}`,
  },
  { name: 'pasta', r: 26, d: 'M-23 -15H-7L-2 -9H23V16H-23ZM-23 -3H23M-14 -20H8L12 -15' },
  { name: 'relogio', r: 23, d: `${ring(0, 0, 21, 12)}M0 -13V0L9 6M0 -21V-18M21 0H18M0 21V18M-21 0H-18` },
];
