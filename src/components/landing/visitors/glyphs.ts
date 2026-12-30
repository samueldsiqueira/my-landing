// Alfabeto de traços: cada letra são linhas numa grade de 4×6 (y para baixo), com os cantos chanfrados.
// As falas dos visitantes e o placar são desenhados com ele, como num monitor vetorial.
const GLYPHS: Record<string, string> = {
  A: '0,6 0,1 1,0 3,0 4,1 4,6|0,3.6 4,3.6',
  B: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|0,0 3,0 4,1 4,2 3,3',
  C: '4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5',
  D: '0,0 0,6 3,6 4,5 4,1 3,0 0,0',
  E: '4,0 0,0 0,6 4,6|0,3 3,3',
  F: '4,0 0,0 0,6|0,3 3,3',
  G: '4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3.4 2.2,3.4',
  H: '0,0 0,6|4,0 4,6|0,3 4,3',
  I: '1,0 3,0|2,0 2,6|1,6 3,6',
  J: '4,0 4,5 3,6 1,6 0,5',
  K: '0,0 0,6|4,0 0,3 4,6',
  L: '0,0 0,6 4,6',
  M: '0,6 0,0 2,2.4 4,0 4,6',
  N: '0,6 0,0 4,6 4,0',
  O: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0',
  P: '0,6 0,0 3,0 4,1 4,2.4 3,3.4 0,3.4',
  Q: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0|2.6,4.4 4.2,6.2',
  R: '0,6 0,0 3,0 4,1 4,2.4 3,3.4 0,3.4|2,3.4 4,6',
  S: '4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,4 4,5 3,6 1,6 0,5',
  T: '0,0 4,0|2,0 2,6',
  U: '0,0 0,5 1,6 3,6 4,5 4,0',
  V: '0,0 2,6 4,0',
  W: '0,0 0.6,6 2,3.4 3.4,6 4,0',
  X: '0,0 4,6|4,0 0,6',
  Y: '0,0 2,3 4,0|2,3 2,6',
  Z: '0,0 4,0 0,6 4,6',
  0: '1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0|2,2.8 2,3.2',
  1: '1,1 2,0 2,6|1,6 3,6',
  2: '0,1 1,0 3,0 4,1 4,2.2 0,6 4,6',
  3: '0,1 1,0 3,0 4,1 4,2 3,3 4,4 4,5 3,6 1,6 0,5|1.8,3 3,3',
  4: '3,6 3,0 0,4 4,4',
  5: '4,0 0,0 0,2.6 3,2.6 4,3.6 4,5 3,6 1,6 0,5',
  6: '4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,4 3,3 0,3',
  7: '0,0 4,0 1.6,6',
  8: '1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3 1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3',
  9: '4,3 1,3 0,2 0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5',
  '?': '0,1 1,0 3,0 4,1 4,2 2,3.4 2,4.2|2,5.7 2,6',
  '!': '2,0 2,4.2|2,5.7 2,6',
  '.': '1,5.7 1,6',
  ',': '1.4,5.4 0.8,6.8',
  ':': '2,1.7 2,2|2,4.7 2,5',
  '+': '2,1.4 2,4.6|0.4,3 3.6,3',
  ' ': '',
};

/** Acentos, por cima da letra (a cedilha, por baixo). */
const MARKS: Record<string, string> = {
  '\u0301': '1.6,-1 2.8,-2.1',
  '\u0302': '1,-1 2,-2 3,-1',
  '\u0303': '0.5,-1 1.4,-1.8 2.6,-1 3.5,-1.8',
  '\u0327': '2,6 2.3,7 1.3,7.4',
};

const ADVANCE = 5.6;
/** Altura de uma linha de texto, com espaço para acento. */
const LINE = 9.6;
const TOP = 2.4;

const toPath = (strokes: string, unit: number, x: number, y: number) =>
  strokes
    .split('|')
    .filter(Boolean)
    .map((stroke) => {
      const points = stroke.split(' ').map((point) => point.split(',').map(Number));
      return `M${points.map(([px, py]) => `${+((px + x) * unit).toFixed(1)} ${+((py + TOP + y) * unit).toFixed(1)}`).join('L')}`;
    })
    .join('');

/** Cada letra vira um caminho SVG. `unit` é o tamanho da grade em pixels (a letra tem 6 de altura); `\n` quebra a linha. */
export const write = (text: string, unit: number): { letters: string[]; width: number; height: number } => {
  const letters: string[] = [];
  const lines = text.toUpperCase().split('\n');
  lines.forEach((line, row) =>
    [...line].forEach((char, column) => {
      const [base, ...marks] = char.normalize('NFD');
      const strokes = [GLYPHS[base] ?? GLYPHS['?'], ...marks.map((mark) => MARKS[mark] ?? '')].join('|');
      letters.push(toPath(strokes, unit, 0.4 + column * ADVANCE, row * LINE));
    }),
  );
  const longest = Math.max(...lines.map((line) => line.length));
  return { letters, width: ((longest - 1) * ADVANCE + 4.8) * unit, height: (lines.length * LINE + 0.6) * unit };
};
