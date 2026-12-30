/** Datas que o jogo precisa mostrar durante a missão. Vêm de `src/content/profile.ts`, passadas pela página. */
export interface Facts {
  course: { start: string; end: string };
  /** Último mês de um emprego e primeiro do outro, durante o curso. */
  indraEnd: string;
  timStart: string;
}
