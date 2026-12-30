import type { PlaceId } from './art';

/**
 * Trilha 8-bit tocada na hora: melodia, acordes, baixo e bateria feitos de ondas simples, sem
 * arquivo de áudio. Cada compasso tem oito tempos: nota, `-` (segura a nota) ou `.` (silêncio).
 */
interface Song {
  bpm: number;
  /** Um acorde por compasso; dois, separados por espaço, dividem o compasso ao meio. */
  chords: string[];
  lead: string[];
  /** 1 tônica, 5 quinta, 8 oitava. */
  bass: string;
  /** k bumbo, s caixa, h chimbal. */
  drums: string;
  /** Notas do acorde por tempo. */
  arp: 1 | 2;
}

export const SONGS = {
  noite: {
    bpm: 92,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'E', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'G', 'E', 'E'],
    lead: [
      'A4 - C5 - E5 - D5 C5', 'F5 - - E5 C5 - A4 -', 'G4 - C5 - E5 - D5 C5', 'D5 - - - B4 - G4 -',
      'A4 - C5 - E5 - G5 E5', 'F5 - A5 - G5 - F5 -', 'E5 - - D5 B4 - G#4 -', 'A4 - - - . . . .',
      'C5 - A4 - C5 - F5 -', 'D5 - B4 - D5 - G5 -', 'E5 - - D5 C5 - E5 -', 'A5 - - - G5 - E5 -',
      'F5 - C5 - F5 - A5 -', 'G5 - D5 - G5 - B5 -', 'G#5 - - - B5 - G#5 -', 'E5 - - - . . . .',
    ],
    bass: '1--.5--.',
    drums: '..h...h.',
    arp: 1,
  },
  dia: {
    bpm: 126,
    chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F G', 'C', 'Am', 'Em', 'F', 'C', 'Am', 'Em', 'F', 'G'],
    lead: [
      'E5 - G5 - C6 - B5 G5', 'D5 - G5 - B5 - A5 G5', 'C5 - E5 - A5 - G5 E5', 'F5 - - E5 D5 - C5 -',
      'E5 - G5 - C6 - D6 E6', 'D6 - B5 - G5 - A5 B5', 'A5 - C6 - B5 - D6 -', 'C6 - - - . . G5 -',
      'A5 - - C6 B5 - A5 -', 'G5 - - B5 A5 - G5 -', 'F5 - A5 - C6 - A5 -', 'G5 - - - E5 - G5 -',
      'A5 - - C6 B5 - A5 -', 'G5 - E5 - G5 - B5 -', 'C6 - A5 - F5 - A5 -', 'B5 - - - D6 - - -',
    ],
    bass: '1.1.5.1.',
    drums: 'khshkhsh',
    arp: 2,
  },
  tarde: {
    bpm: 100,
    chords: ['G', 'D', 'Em', 'C', 'G', 'D', 'C D', 'G', 'C', 'G', 'Am', 'D', 'C', 'G', 'Am D', 'G'],
    lead: [
      'B4 - D5 - G5 - - D5', 'A4 - D5 - F#5 - - D5', 'G4 - B4 - E5 - - B4', 'C5 - E5 - D5 - C5 -',
      'B4 - D5 - G5 - A5 B5', 'A5 - - F#5 D5 - F#5 -', 'E5 - G5 - F#5 - A5 -', 'G5 - - - . . D5 -',
      'E5 - - G5 E5 - C5 -', 'D5 - - G5 D5 - B4 -', 'C5 - E5 - A5 - G5 E5', 'F#5 - - - A5 - F#5 -',
      'G5 - - E5 C5 - E5 -', 'D5 - B4 - D5 - G5 -', 'E5 - C5 - F#5 - D5 -', 'G5 - - - . . . .',
    ],
    bass: '1--.5--.',
    drums: 'k.h.k.hh',
    arp: 1,
  },
  rede: {
    bpm: 132,
    chords: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'Dm', 'Gm', 'Dm', 'Bb', 'C', 'Gm', 'Dm', 'A', 'A'],
    lead: [
      'D5 . D5 F5 . A5 - F5', 'D5 . D5 F5 . Bb5 - F5', 'C5 . C5 F5 . A5 - F5', 'C5 . E5 G5 . C6 - G5',
      'A5 - F5 - D5 - F5 A5', 'Bb5 - - A5 F5 - D5 -', 'G5 - E5 - C5 - E5 G5', 'A5 - - - D5 - - -',
      'G5 - Bb5 - D6 - Bb5 -', 'A5 - F5 - D5 - F5 -', 'Bb5 - - D6 Bb5 - F5 -', 'G5 - - - E5 - G5 -',
      'Bb5 - G5 - Bb5 - D6 -', 'D6 - A5 - F5 - A5 -', 'C#6 - A5 - E5 - A5 -', 'A5 - - - . . . .',
    ],
    bass: '1.8.1.8.',
    drums: 'khshkksh',
    arp: 2,
  },
} satisfies Record<string, Song>;

export type SongId = keyof typeof SONGS;

const PLACE_SONG: Record<PlaceId, SongId> = {
  origem: 'noite',
  indra: 'dia',
  faculdade: 'tarde',
  tim: 'rede',
  senai: 'dia',
  educacao: 'rede',
  'pedra-negra': 'tarde',
  contato: 'noite',
};

const STEPS = 8;
/** Quanto a trilha é marcada à frente do relógio: um quadro lento não abre buraco na música. */
const AHEAD = 0.35;
const VOLUME = 1.4;
const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Altura MIDI de "F#5"; sem oitava, a da terceira. */
export const pitch = (name: string) => {
  const [, note, sign, octave] = /^([A-G])([#b]?)(\d?)/.exec(name)!;
  return 12 * (Number(octave || 3) + 1) + SEMITONE[note] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0);
};
export const triad = (name: string) => [0, name.endsWith('m') ? 3 : 4, 7].map((n) => pitch(name) + n);
export const chordAt = (song: Song, bar: number, step: number) => song.chords[bar].split(' ').at(step < STEPS / 2 ? 0 : -1)!;
const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export class Music {
  /** O que está tocando agora; nulo com a trilha parada. */
  song: SongId | null = null;
  private place: PlaceId = 'origem';
  private step = 0;
  private at = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly tone: BiquadFilterNode;
  private readonly out: GainNode;
  private readonly echo: GainNode;
  private readonly noise: AudioBuffer;
  private readonly thin: PeriodicWave;
  private readonly slim: PeriodicWave;

  constructor(private readonly ctx: BaseAudioContext) {
    this.tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 7000 });
    this.out = new GainNode(ctx, { gain: VOLUME });
    this.tone.connect(this.out).connect(ctx.destination);
    // Eco curto só na melodia: tira o som seco de beep.
    this.echo = new GainNode(ctx, { gain: 0.28 });
    const delay = new DelayNode(ctx, { delayTime: 0.23 });
    this.echo.connect(delay).connect(this.tone);
    // Ruído em degraus, como o dos consoles antigos
    this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = i % 3 ? data[i - 1] : Math.random() * 2 - 1;
    this.thin = this.pulse(0.25);
    this.slim = this.pulse(0.125);
  }

  /** Onda de pulso com a largura dada, em vez da quadrada comum. */
  private pulse(duty: number) {
    const n = 32;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let k = 1; k < n; k++) {
      real[k] = Math.sin(2 * Math.PI * k * duty) / (k * Math.PI);
      imag[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI);
    }
    return this.ctx.createPeriodicWave(real, imag);
  }

  start() {
    if (this.timer) return;
    this.step = 0;
    this.at = this.ctx.currentTime + 0.25;
    this.timer = setInterval(() => this.fill(), 80);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = undefined;
    this.song = null;
  }

  /** A troca de música espera o fim do compasso. */
  go(place: PlaceId) {
    this.place = place;
  }

  /** Com mapa ou fala na tela, a trilha fica abafada, ao fundo. */
  soften(on: boolean) {
    this.tone.frequency.setTargetAtTime(on ? 620 : 7000, this.ctx.currentTime, 0.12);
  }

  /** Corte do filtro agora, em Hz. */
  get cutoff() {
    return this.tone.frequency.value;
  }

  /** Abaixa por um instante para a vinheta de vitória aparecer. */
  duck(seconds: number) {
    const t = this.ctx.currentTime;
    this.out.gain.setTargetAtTime(VOLUME * 0.25, t, 0.03);
    this.out.gain.setTargetAtTime(VOLUME, t + seconds, 0.25);
  }

  fill(until = this.ctx.currentTime + AHEAD) {
    // Depois de uma pausa longa, recomeça do agora, sem despejar as notas atrasadas.
    if (this.at < this.ctx.currentTime) this.at = this.ctx.currentTime + 0.05;
    while (this.at < until) {
      if (this.step % STEPS === 0 && this.song !== PLACE_SONG[this.place]) {
        this.song = PLACE_SONG[this.place];
        this.step = 0;
      }
      const song = SONGS[this.song!];
      const beat = 30 / song.bpm;
      this.beat(song, this.step, this.at, beat);
      this.at += beat;
      this.step = (this.step + 1) % (song.chords.length * STEPS);
    }
  }

  private beat(song: Song, step: number, t: number, len: number) {
    const bar = Math.floor(step / STEPS);
    const i = step % STEPS;
    const line = song.lead[bar].split(' ');
    if (line[i] !== '-' && line[i] !== '.') {
      let hold = 1;
      while (line[i + hold] === '-') hold++;
      this.note(this.thin, hertz(pitch(line[i])), t, len * hold * 0.94, 0.05, true);
    }
    const name = chordAt(song, bar, i);
    const chord = triad(name);
    for (let k = 0; k < song.arp; k++) {
      const n = [0, 1, 2, 1][(i * song.arp + k) % 4];
      this.note(this.slim, hertz(chord[n] + 12), t + (k * len) / song.arp, (len / song.arp) * 0.8, 0.014);
    }
    const b = song.bass[i];
    if (b !== '.' && b !== '-') {
      let hold = 1;
      while (song.bass[i + hold] === '-') hold++;
      // O baixo fica entre mi 2 e ré# 3: abaixo disso o alto-falante do celular não toca.
      let root = pitch(name) - 12;
      if (root < 40) root += 12;
      this.note('triangle', hertz(root + (b === '5' ? 7 : b === '8' ? 12 : 0)), t, len * hold * 0.9, 0.1);
    }
    const d = song.drums[i];
    if (d === 'k') this.kick(t);
    if (d === 's') this.hit(t, 1800, 0.11, 0.05);
    if (d === 'h') this.hit(t, 7000, 0.035, 0.03);
  }

  private note(wave: PeriodicWave | OscillatorType, freq: number, t: number, len: number, vol: number, echo = false) {
    const osc = new OscillatorNode(this.ctx, { frequency: freq });
    if (wave instanceof PeriodicWave) osc.setPeriodicWave(wave);
    else osc.type = wave;
    const gain = new GainNode(this.ctx, { gain: 0 });
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.008);
    gain.gain.linearRampToValueAtTime(vol * 0.6, t + Math.min(0.12, len * 0.5));
    gain.gain.linearRampToValueAtTime(0, t + len);
    osc.connect(gain).connect(this.tone);
    if (echo) gain.connect(this.echo);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }

  private kick(t: number) {
    const osc = new OscillatorNode(this.ctx, { type: 'triangle', frequency: 150 });
    const gain = new GainNode(this.ctx, { gain: 0 });
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.1);
    gain.gain.setValueAtTime(0.13, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    osc.connect(gain).connect(this.tone);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  private hit(t: number, from: number, len: number, vol: number) {
    const src = new AudioBufferSourceNode(this.ctx, { buffer: this.noise });
    const high = new BiquadFilterNode(this.ctx, { type: 'highpass', frequency: from });
    const gain = new GainNode(this.ctx, { gain: 0 });
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(high).connect(gain).connect(this.tone);
    src.start(t, Math.random() * 0.3, len + 0.02);
  }
}
