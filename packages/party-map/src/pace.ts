/** Frame times, and the automatic quality that keeps them short. No drawing in here. */

/** The last ten seconds or so of frame times, in milliseconds. */
export class FrameTimes {
  private readonly ring = new Float32Array(720);
  private readonly sorted = new Float32Array(720);
  private next = 0;
  private count = 0;

  add(ms: number) {
    this.ring[this.next] = ms;
    this.next = (this.next + 1) % this.ring.length;
    this.count = Math.min(this.count + 1, this.ring.length);
  }
  clear() { this.next = this.count = 0; }
  get size() { return this.count; }
  /** Frames per second, the time 95% of frames stay under, and the slowest one. */
  read() {
    const n = this.count;
    if (!n) return { fps: 0, p95: 0, slowest: 0, frames: 0 };
    let sum = 0;
    for (let i = 0; i < n; i++) sum += this.sorted[i] = this.ring[i]!;
    const list = this.sorted.subarray(0, n).sort();
    return { fps: (n * 1000) / sum, p95: list[Math.min(n - 1, Math.floor(n * 0.95))]!, slowest: list[n - 1]!, frames: n };
  }
}

export interface QualityStep {
  /** Sharpness: device pixels per CSS pixel, at most. */
  dpr: number;
  /** Soft glows, music notes and full confetti. */
  extras: boolean;
}
export const qualitySteps: readonly QualityStep[] = [
  { dpr: 2, extras: true },
  { dpr: 1.5, extras: true },
  { dpr: 1.25, extras: true },
  { dpr: 1.25, extras: false },
];
export type QualityMode = "auto" | "high" | "low";

const WINDOW = 2000;
const SLOW = 22;
const EASY = 19;

/** Steps down after two slow seconds. Steps up only after a long easy stretch, and waits longer each time that fails. */
export class AutoQuality {
  step = 0;
  mode: QualityMode = "auto";
  private readonly times = new FrameTimes();
  private elapsed = 0;
  private easyFor = 0;
  private patience = 10_000;
  private raised = false;

  set(mode: QualityMode) {
    this.mode = mode;
    this.step = mode === "low" ? qualitySteps.length - 1 : 0;
    this.patience = 10_000;
    this.restart();
  }
  /** Forget what was measured, for example after a pause. */
  restart() { this.times.clear(); this.elapsed = this.easyFor = 0; }
  /** Feed one frame. True when the step changed. */
  add(ms: number) {
    if (this.mode !== "auto") return false;
    this.times.add(ms);
    this.elapsed += ms;
    if (this.elapsed < WINDOW) return false;
    const { p95 } = this.times.read();
    this.times.clear();
    this.elapsed = 0;
    if (p95 >= SLOW) {
      this.easyFor = 0;
      if (this.raised) this.patience = Math.min(this.patience * 3, 300_000);
      this.raised = false;
      if (this.step === qualitySteps.length - 1) return false;
      this.step++;
      return true;
    }
    this.easyFor = p95 < EASY ? this.easyFor + WINDOW : 0;
    if (!this.step || this.easyFor < this.patience) return false;
    this.easyFor = 0;
    this.step--;
    this.raised = true;
    return true;
  }
}

/** Cuts real time into fixed steps. Time missed while the page was away is dropped, never replayed. */
export class Stepper {
  /** How far the drawing is between the last two steps, 0 up to 1. */
  between = 0;
  private left = 0;
  constructor(readonly step = 1 / 30, private readonly most = 3) {}
  run(seconds: number, tick: (dt: number) => void) {
    this.left += seconds;
    let n = 0;
    while (this.left >= this.step && n < this.most) { tick(this.step); this.left -= this.step; n++; }
    if (this.left >= this.step) this.left = 0;
    this.between = this.left / this.step;
  }
}
