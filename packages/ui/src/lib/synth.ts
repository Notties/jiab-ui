import { press, pressTick, RATE } from "./recordings";
import type { SoundName } from "./sound-names";

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
/** A note of the scale. It starts again after eight. */
const tone = (i: number) => SCALE[((Math.round(i) % 8) + 8) % 8]!;

/** Where a pitch or a filter is at which second. */
type Path = readonly (readonly [at: number, freq: number])[];

/** Presses are short recordings, everything else is synthesized. There are no audio files to load. */
export class JiabSynth {
  private out: GainNode;
  private t = 0;
  private recordings = new Map<string, AudioBuffer>();

  constructor(private context: BaseAudioContext) {
    this.out = context.createGain();
    // takes the sharp edge off everything, so all sounds belong together
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 6500;
    this.out.gain.value = 0.55;
    this.out.connect(filter).connect(context.destination);
  }

  play(name: SoundName, step = 0) {
    this.t = this.context.currentTime + 0.01;
    recipes[name](this, step, 1 + (Math.random() - 0.5) * 0.04);
  }

  /** Goes up quickly and dies away. */
  private envelope(at: number, length: number, volume: number, attack = 0.006) {
    const gain = this.context.createGain();
    const start = this.t + at;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    gain.connect(this.out);
    return gain;
  }

  private follow(param: AudioParam, at: number, path: Path) {
    path.forEach(([when, freq], i) => {
      if (i) param.exponentialRampToValueAtTime(freq, this.t + at + when);
      else param.setValueAtTime(freq, this.t + at + when);
    });
  }

  note(freq: number, at: number, length: number, volume: number, type: OscillatorType = "sine", to?: number, attack?: number) {
    const osc = this.context.createOscillator();
    const start = this.t + at;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
    osc.connect(this.envelope(at, length, volume, attack));
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  /** Plays a recording. A rate above 1 is higher and shorter, like a smaller thing. */
  private ring(data: string, volume: number, rate: number, at = 0) {
    let buffer = this.recordings.get(data);
    if (!buffer) {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const view = new DataView(bytes.buffer);
      buffer = this.context.createBuffer(1, bytes.length / 2, RATE);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
      this.recordings.set(data, buffer);
    }
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(this.out);
    source.start(this.t + at);
  }
  key(volume: number, rate: number, at?: number) { this.ring(press, volume, rate, at); }
  click(volume: number, rate: number, at?: number) { this.ring(pressTick, volume, rate, at); }

  /** A string: the main sound of the family. */
  pluck(freq: number, at: number, length: number, volume: number) {
    this.note(freq, at, length, volume, "triangle");
    this.note(freq * 3.01, at, 0.09, volume * 0.22);
  }

  /** A small wooden bar. */
  wood(freq: number, at: number, volume: number, length = 0.12) {
    this.note(freq * 1.12, at, length, volume, "sine", freq, 0.002);
    this.note(freq * 3.93, at, 0.04, volume * 0.35, "sine", undefined, 0.002);
  }

  /** A glass or metal bell with a long tail. */
  bell(freq: number, at: number, length: number, volume: number) {
    this.note(freq, at, length, volume);
    this.note(freq * 2.76, at, length * 0.45, volume * 0.3);
    this.note(freq * 5.4, at, length * 0.2, volume * 0.12);
  }

  /** Air: paper, cloth, wind and water. */
  puff(at: number, length: number, volume: number, freq: number, to?: number, attack = 0, q = 0.9) {
    const { context } = this;
    const start = this.t + at;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const band = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    band.type = "bandpass";
    band.Q.value = q;
    band.frequency.setValueAtTime(freq, start);
    if (to) band.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(attack ? 0.0001 : volume, start);
    if (attack) gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(band).connect(gain).connect(this.out);
    source.start(start);
  }

  /** A little throat: a pitch that moves through a mouth that opens and closes. */
  voice(at: number, pitch: Path, mouth: Path, volume: number, q = 2.5, type: OscillatorType = "sawtooth", attack = 0.02) {
    const length = pitch.at(-1)![0];
    const osc = this.context.createOscillator();
    const band = this.context.createBiquadFilter();
    osc.type = type;
    band.type = "bandpass";
    band.Q.value = q;
    this.follow(osc.frequency, at, pitch);
    this.follow(band.frequency, at, mouth);
    // a throat holds its sound and lets go at the end, a string only dies away
    const gain = this.context.createGain();
    const start = this.t + at;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.setValueAtTime(volume, start + Math.max(attack, length * 0.55));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length + 0.05);
    osc.connect(band).connect(gain).connect(this.out);
    osc.start(start);
    osc.stop(start + length + 0.07);
  }
}

/** Several notes of the scale, one after the other. */
const run = (s: JiabSynth, notes: readonly number[], every: number, length: number, volume: number, at = 0) =>
  notes.forEach((n, k) => s.pluck(tone(n), at + k * every, length, volume));

/** How each sound is made. `step` is a place on the scale unless it says something else, `wobble` is a little luck in the pitch. */
const recipes: Record<SoundName, (s: JiabSynth, step: number, wobble: number) => void> = {
  // press and choose
  /** `step` is the size: below 0 for a big key with a low sound, above 0 for a small one. */
  tap: (s, step, w) => s.key(1.6, w * (1 + step * 0.16)),
  link: (s, _, w) => { s.wood(880 * w, 0, 0.2, 0.07); s.wood(1174.66 * w, 0.035, 0.2, 0.09); },
  pick: (s, step, w) => s.pluck(tone(step) * w, 0, 0.3, 0.42),
  tab: (s, step) => { s.puff(0, 0.13, 0.5, 900, 2600); s.pluck(tone(1 + (step % 3)), 0.03, 0.25, 0.3); },
  /** `step` is how far along a slider is, 0 to 1. */
  tick: (s, step, w) => s.click(0.9, (0.86 + step * 0.4) * w),
  check: (s, _, w) => { s.wood(659.25 * w, 0, 0.36, 0.08); s.wood(987.77 * w, 0.055, 0.42, 0.16); },
  uncheck: (s, _, w) => { s.wood(783.99 * w, 0, 0.32, 0.07); s.wood(523.25 * w, 0.055, 0.34, 0.13); },
  on: (s) => { s.click(0.8, 1.05); s.note(440, 0.02, 0.13, 0.32, "triangle", 880); s.bell(1318.5, 0.11, 0.28, 0.16); },
  off: (s) => { s.click(0.8, 0.85); s.note(740, 0.02, 0.15, 0.32, "triangle", 330); },

  // write
  type: (s, _, w) => s.click(0.42, 1.35 * w * (1 + (Math.random() - 0.5) * 0.16)),
  erase: (s, _, w) => { s.click(0.42, 0.92 * w); s.puff(0, 0.05, 0.16, 1500, 700); },
  copy: (s) => { s.puff(0, 0.07, 0.34, 2400, 3400); s.wood(783.99, 0.03, 0.3, 0.09); s.wood(1174.66, 0.11, 0.34, 0.16); },
  send: (s) => { s.puff(0, 0.32, 0.42, 600, 3800, 0.07); s.note(523.25, 0.02, 0.24, 0.2, "triangle", 1318.5); s.bell(1567.98, 0.22, 0.4, 0.15); },
  snap: (s) => { s.click(1.1, 1.25); s.puff(0.01, 0.05, 0.5, 3200); s.click(0.9, 0.95, 0.1); s.puff(0.11, 0.08, 0.38, 2000, 900); },

  // move
  grab: (s, _, w) => { s.note(300 * w, 0, 0.09, 0.42, "sine", 520); s.click(0.4, 1.2); },
  drop: (s, _, w) => { s.note(330 * w, 0, 0.13, 0.55, "sine", 150); s.wood(392 * w, 0.01, 0.3, 0.08); },
  add: (s, step, w) => { s.note(480 * w, 0, 0.07, 0.36, "sine", 860); s.pluck(tone(step) * w, 0.05, 0.28, 0.34); },
  remove: (s, _, w) => { s.puff(0, 0.09, 0.3, 1800, 700); s.note(620 * w, 0.01, 0.15, 0.36, "triangle", 250); },
  page: (s, _, w) => { s.puff(0, 0.16, 0.8, 1300 * w, 3600, 0.05); s.puff(0.11, 0.07, 0.55, 2600, 1500); },
  /** `step` is 1 for the other way round. */
  sort: (s, step) => (step ? [4, 2, 0] : [0, 2, 4]).forEach((n, k) => s.wood(tone(n), k * 0.05, 0.34, 0.1)),

  // open and close
  open: (s) => { s.puff(0, 0.16, 0.3, 700, 2200); s.pluck(523.25, 0.02, 0.3, 0.36); s.pluck(783.99, 0.09, 0.4, 0.36); },
  close: (s) => { s.pluck(659.25, 0, 0.2, 0.32); s.pluck(440, 0.07, 0.28, 0.32); },
  pop: (s, _, w) => { s.note(420 * w, 0, 0.09, 0.48, "sine", 1050); s.wood(1046.5 * w, 0.06, 0.26, 0.1); },
  tuck: (s, _, w) => { s.note(780 * w, 0, 0.1, 0.4, "sine", 340); s.wood(523.25 * w, 0.055, 0.2, 0.07); },
  slide: (s) => { s.puff(0, 0.26, 0.42, 500, 2400, 0.08); s.pluck(587.33, 0.13, 0.34, 0.28); },
  stow: (s) => { s.puff(0, 0.22, 0.4, 2200, 480, 0.03); s.wood(330, 0.16, 0.4, 0.1); },
  unfold: (s, _, w) => { s.puff(0, 0.1, 0.28, 1100, 2600); [0, 1, 3].forEach((n, k) => s.wood(tone(n) * w, 0.01 + k * 0.045, 0.32, 0.12)); },
  fold: (s, _, w) => { s.puff(0, 0.1, 0.26, 2400, 1000); [3, 1, 0].forEach((n, k) => s.wood(tone(n) * 0.75 * w, 0.01 + k * 0.045, 0.32, 0.1)); },

  // news
  toast: (s) => { s.pluck(783.99, 0, 0.3, 0.36); s.pluck(1046.5, 0.1, 0.5, 0.36); },
  bell: (s) => { s.bell(1046.5, 0, 1.1, 0.3); s.bell(1318.5, 0.16, 1.2, 0.26); },
  step: (s, step) => { s.wood(tone(step), 0, 0.38, 0.12); s.bell(tone(step + 2), 0.07, 0.4, 0.2); },
  done: (s) => { run(s, [2, 4], 0.09, 0.3, 0.32); s.bell(1318.5, 0.19, 0.8, 0.26); },
  success: (s) => { run(s, [0, 2, 3], 0.075, 0.35, 0.34); s.bell(1046.5, 0.23, 0.7, 0.24); },
  warning: (s) => { s.pluck(698.46, 0, 0.2, 0.4); s.pluck(698.46, 0.14, 0.2, 0.4); s.pluck(554.37, 0.28, 0.42, 0.4); },
  no: (s) => { s.note(196, 0, 0.11, 0.6, "triangle", 165); s.note(165, 0.13, 0.16, 0.6, "triangle", 130); },

  // party
  coin: (s) => { s.pluck(1568, 0, 0.16, 0.28); s.pluck(2093, 0.05, 0.28, 0.24); },
  shake: (s) => [0, 0.12, 0.24, 0.36, 0.46].forEach((at, k) => s.puff(at, 0.07, 0.8 + k * 0.1, 1500 + k * 260)),
  claim: (s) => run(s, [0, 2, 3, 5], 0.07, 0.4, 0.4),
  reward: (s) => { s.puff(0, 0.2, 0.35, 900, 3600); run(s, [0, 2, 3, 5, 7], 0.075, 0.7, 0.42, 0.04); },
  gift: (s) => { s.puff(0, 0.09, 0.5, 3000, 1800); s.puff(0.1, 0.12, 0.46, 3400, 1500); s.note(330, 0.22, 0.1, 0.45, "sine", 900); run(s, [3, 5, 7], 0.07, 0.5, 0.32, 0.3); },
  confetti: (s) => {
    s.note(210, 0, 0.12, 0.7, "sine", 70); s.puff(0, 0.09, 0.95, 1700, 700);
    // the paper bits come down
    for (let k = 0; k < 9; k++) s.puff(0.12 + k * 0.055 + Math.random() * 0.03, 0.04, 0.2 - k * 0.015, 2600 + Math.random() * 2200);
    s.bell(1567.98, 0.1, 0.5, 0.12); s.bell(2093, 0.2, 0.5, 0.1);
  },
  sparkle: (s) => [5, 7, 4, 6, 7].forEach((n, k) => s.bell(tone(n) * 2, k * 0.055, 0.4, 0.17)),
  star: (s, step) => { s.bell(tone(step + 2), 0, 0.5, 0.26); s.bell(tone(step + 2) * 2, 0.08, 0.6, 0.16); },
  heart: (s) => { s.note(392, 0, 0.16, 0.42, "sine", 523.25, 0.02); s.note(523.25, 0.15, 0.34, 0.42, "sine", 659.25, 0.03); s.bell(1318.5, 0.2, 0.5, 0.12); },
  level: (s) => { [523.25, 659.25, 783.99].forEach((f, k) => s.pluck(f, k * 0.09, 0.22, 0.34)); [659.25, 830.61, 987.77].forEach((f, k) => s.pluck(f, 0.3 + k * 0.09, 0.26, 0.34)); s.bell(1318.5, 0.58, 0.9, 0.26); },
  drum: (s) => { for (let k = 0; k < 22; k++) s.puff(k * 0.045, 0.06, 0.18 + k * 0.016, 420 + k * 10); s.note(130, 1.02, 0.26, 0.55, "sine", 62); s.puff(1.02, 0.32, 0.5, 4200); },
  tada: (s) => { [0, 2, 3].forEach((n) => s.pluck(tone(n), 0, 0.14, 0.24)); [0, 2, 3, 5].forEach((n) => s.pluck(tone(n), 0.16, 0.9, 0.22)); s.puff(0.16, 0.4, 0.26, 4600); },
  count: (s) => { s.wood(659.25, 0, 0.5, 0.16); s.click(0.5, 1); },
  go: (s) => { s.pluck(1046.5, 0, 0.6, 0.36); s.pluck(1318.5, 0.005, 0.6, 0.26); s.puff(0, 0.2, 0.26, 1200, 4000); },
  tear: (s) => { for (let k = 0; k < 7; k++) s.puff(k * 0.028, 0.035, 0.8 + k * 0.06, 2000 + k * 240); s.puff(0.2, 0.1, 0.7, 3600, 1800); },
  /** `step` goes up as the wheel turns. */
  spin: (s, step, w) => { s.click(0.7, 1.1 * w); s.wood(tone(step) * w, 0, 0.26, 0.06); },
  boing: (s) => { s.note(180, 0, 0.12, 0.5, "triangle", 560); s.note(560, 0.1, 0.16, 0.42, "triangle", 240); s.note(240, 0.24, 0.16, 0.3, "triangle", 420); s.note(420, 0.38, 0.14, 0.18, "triangle", 260); },
  whistle: (s) => { s.note(1100, 0, 0.2, 0.28, "sine", 2100, 0.03); s.note(2050, 0.22, 0.34, 0.28, "sine", 1150, 0.03); },
  clap: (s) => [0, 0.011, 0.024, 0.2, 0.212, 0.224].forEach((at, k) => s.puff(at, k % 3 === 2 ? 0.11 : 0.025, 1.5, 1350, 1000, 0, 1.4)),
  /** `step` goes up as you scratch, so no two are the same. */
  scratch: (s, step, w) => s.puff(0, 0.09, 0.42, (2300 + (step % 4) * 420) * w, 3700, 0.02),
  dice: (s, _, w) => [0, 0.075, 0.17, 0.24, 0.37].forEach((at, k) => { s.wood((k % 2 ? 330 : 415) * w, at, 0.42 - k * 0.05, 0.05); s.click(0.6 - k * 0.08, 1.3, at); }),
  flip: (s, step, w) => { s.puff(0, 0.06, 0.6, 1700 * w, 3300, 0.012); s.wood(tone(step) * w, 0.045, 0.2, 0.05); },
  /** A toy hammer: a knock, and the squeak of the air that has to get out. */
  bonk: (s, _, w) => { s.wood(210 * w, 0, 0.6, 0.07); s.note(760 * w, 0.02, 0.09, 0.34, "triangle", 1500); s.note(1350 * w, 0.13, 0.08, 0.22, "triangle", 820); },

  // small animals, water and weather
  chirp: (s, step) => [0, 0.13].forEach((at, k) => {
    const f = 2300 * (1 + (step % 3) * 0.07) * (k ? 1.08 : 1);
    s.note(f, at, 0.05, 0.3, "sine", f * 1.55); s.note(f * 1.55, at + 0.04, 0.07, 0.3, "sine", f * 1.05);
  }),
  cluck: (s) => {
    [0, 0.14].forEach((at) => s.voice(at, [[0, 480], [0.07, 330]], [[0, 1300], [0.07, 900]], 0.7, 2.4));
    s.voice(0.3, [[0, 460], [0.09, 900], [0.3, 520]], [[0, 1000], [0.1, 2000], [0.3, 1100]], 0.6, 2.4);
  },
  quack: (s) => [0, 0.19].forEach((at) => s.voice(at, [[0, 330], [0.04, 300], [0.14, 210]], [[0, 900], [0.04, 1500], [0.14, 950]], 1.3, 3.4)),
  meow: (s) => s.voice(0, [[0, 480], [0.14, 760], [0.32, 700], [0.52, 430]], [[0, 700], [0.16, 1700], [0.34, 1400], [0.52, 650]], 0.5, 2.2, "sawtooth", 0.07),
  woof: (s) => [0, 0.21].forEach((at) => { s.voice(at, [[0, 190], [0.03, 290], [0.12, 120]], [[0, 500], [0.03, 900], [0.12, 380]], 0.8, 1.6); s.puff(at, 0.08, 0.34, 800, 400); }),
  ribbit: (s) => {
    for (let k = 0; k < 5; k++) s.voice(k * 0.026, [[0, 260], [0.012, 230]], [[0, 700], [0.012, 800]], 1.1, 3, "square", 0.004);
    for (let k = 0; k < 6; k++) s.voice(0.19 + k * 0.024, [[0, 330 + k * 12], [0.012, 300 + k * 12]], [[0, 1000 + k * 90], [0.012, 1100 + k * 90]], 1.2, 3, "square", 0.004);
  },
  hoot: (s) => { s.note(392, 0, 0.2, 0.36, "sine", 370, 0.05); s.note(415, 0.27, 0.46, 0.38, "sine", 349, 0.09); },
  buzz: (s) => s.voice(0, [[0, 170], [0.12, 215], [0.24, 190], [0.36, 235], [0.55, 180]], [[0, 700], [0.28, 1500], [0.55, 650]], 0.85, 2, "sawtooth", 0.14),
  crack: (s) => { s.click(1, 1.5); s.puff(0, 0.03, 0.8, 3400); s.puff(0.07, 0.025, 0.55, 2800); s.click(0.8, 1.8, 0.07); s.puff(0.15, 0.07, 0.6, 2300, 3800); },
  bubble: (s, step, w) => { const f = tone(step) * 0.62 * w; s.note(f, 0, 0.09, 0.46, "sine", f * 2.3); s.note(f * 1.5, 0.07, 0.06, 0.2, "sine", f * 3); },
  drip: (s, step, w) => { const f = tone(step) * w; s.note(f * 1.5, 0, 0.03, 0.3, "sine", f * 0.9); s.note(f * 0.9, 0.028, 0.12, 0.46, "sine", f * 2.1); },
  splash: (s) => { s.puff(0, 0.34, 0.7, 2600, 700, 0.012); [0.12, 0.2, 0.27, 0.36].forEach((at, k) => s.note(620 + k * 150, at, 0.07, 0.24, "sine", 1300 + k * 160)); },
  wind: (s) => { s.puff(0, 0.7, 1.4, 420, 1300, 0.28, 1.6); s.puff(0.45, 0.8, 1.1, 1200, 380, 0.25, 1.6); },
};
