/** Efeitos curtos, sintetizados na hora. Começa desligado: quem quiser liga no botão. */
export class Sound {
  on = false;
  private ctx: AudioContext | null = null;

  toggle() {
    this.on = !this.on;
    if (this.on) {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
      this.play('orb');
    }
    return this.on;
  }

  private tone(type: OscillatorType, from: number, to: number, dur: number, vol = 0.08, at = 0) {
    const c = this.ctx!;
    const t = c.currentTime + at;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  play(name: 'jump' | 'land' | 'cast' | 'hit' | 'pop' | 'hurt' | 'orb' | 'alert' | 'win', step = 0) {
    if (!this.on || !this.ctx) return;
    const up = 2 ** (Math.min(step, 9) / 12);
    if (name === 'jump') this.tone('square', 220, 520, 0.13, 0.05);
    if (name === 'land') this.tone('triangle', 130, 60, 0.07, 0.1);
    if (name === 'cast') this.tone('sawtooth', 900, 300, 0.12, 0.035);
    if (name === 'hit') this.tone('square', 300, 120, 0.08, 0.06);
    if (name === 'pop') [0, 4, 7].forEach((n, i) => this.tone('square', 520 * up * 2 ** (n / 12), 530 * up * 2 ** (n / 12), 0.09, 0.045, i * 0.05));
    if (name === 'hurt') this.tone('sawtooth', 240, 70, 0.22, 0.06);
    if (name === 'orb') [0, 5].forEach((n, i) => this.tone('square', 880 * 2 ** (n / 12), 890 * 2 ** (n / 12), 0.07, 0.035, i * 0.05));
    if (name === 'alert') [0, 0.12].forEach((d) => this.tone('square', 660, 640, 0.08, 0.05, d));
    if (name === 'win') [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => this.tone('square', 440 * 2 ** (n / 12), 442 * 2 ** (n / 12), 0.17, 0.055, i * 0.11));
  }
}
