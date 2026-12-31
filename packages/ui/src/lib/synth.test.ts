import { describe, expect, test } from "bun:test";
import { soundNames } from "./sound-names";
import { JiabSynth } from "./synth";

/** Enough of an audio context to write down what a sound asks for. Real browsers refuse a ramp to 0 and a sound that starts in the past. */
function paper() {
  const log = { starts: 0, stopped: 0, end: 0, peak: 0 };
  const at = (time: number) => {
    expect(Number.isFinite(time) && time >= 0).toBe(true);
    log.end = Math.max(log.end, time);
  };
  const param = (loud = false) => ({
    value: 0,
    setValueAtTime(value: number, time: number) { expect(value).toBeGreaterThan(0); at(time); if (loud) log.peak = Math.max(log.peak, value); },
    exponentialRampToValueAtTime(value: number, time: number) { expect(value).toBeGreaterThan(0); at(time); if (loud) log.peak = Math.max(log.peak, value); },
  });
  const node = (more = {}) => ({ connect: <T>(next: T) => next, ...more });
  const source = () => node({ start: (time: number) => { at(time); log.starts++; }, stop: (time: number) => { at(time); log.stopped++; }, frequency: param(), playbackRate: param(), type: "", buffer: null });
  const context = {
    currentTime: 0, sampleRate: 8000, destination: node(),
    createGain: () => node({ gain: param(true) }),
    createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }),
    createOscillator: source, createBufferSource: source,
    createBuffer: (_: number, length: number) => { expect(length).toBeGreaterThan(0); return { getChannelData: () => new Float32Array(length) }; },
  };
  return { log, synth: new JiabSynth(context as unknown as BaseAudioContext) };
}

describe("sounds", () => {
  test.each([...soundNames])("%s can be played, at any step, and ends within two seconds", (name) => {
    for (const step of [0, 0.5, 1, 7, 23, -1]) {
      const { log, synth } = paper();
      synth.play(name, step);
      expect(log.starts).toBeGreaterThan(0);
      expect(log.end).toBeLessThan(2);
      expect(log.peak).toBeLessThanOrEqual(1.6);
    }
  });
});
