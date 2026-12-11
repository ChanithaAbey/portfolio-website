// Procedural UI sounds (BRIEF 4.3) through one master gain. Sound is off until
// the visitor turns it on. These never play on scroll or on autoplay. The music
// bed and the scene cues live in lib/music.ts and share this context.

import { bindContext } from "@/lib/music";

export { setRoute, startBed, stopBed, watchHome } from "@/lib/music";

export type SoundName = "click" | "hover" | "toggleOn" | "toggleOff" | "transition";

// A-minor pentatonic (A3 C4 D4 E4 G4 A4 C5), one note per nav item.
const PENTATONIC = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastHover = 0;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    bindContext(ctx, master);
    // One second of white noise, reused for every burst.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

/** Call from a user gesture (the "On" button) to unlock audio. */
export async function unlockAudio() {
  const c = ensureContext();
  if (c && c.state === "suspended") await c.resume();
}

/** Stop everything immediately (tab hidden, or sound switched off). */
export function silence() {
  if (ctx && ctx.state === "running") void ctx.suspend();
}

export function resume() {
  if (ctx && ctx.state === "suspended") void ctx.resume();
}

function noiseSource(c: AudioContext) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  return src;
}

function click(c: AudioContext, out: AudioNode) {
  // ~10 ms noise burst, bandpass 2.4 kHz, Q 1.2, exponential decay ~70 ms. Stone on marble.
  const t = c.currentTime;
  const src = noiseSource(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400;
  bp.Q.value = 1.2;
  const g = c.createGain();
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  src.connect(bp).connect(g).connect(out);
  src.start(t, Math.random() * 0.5, 0.08);
}

function hover(c: AudioContext, out: AudioNode, index = 0) {
  // Triangle pluck: 3 ms attack, 180 ms exponential decay, gain 0.035. A muted lyre string.
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = PENTATONIC[Math.abs(index) % PENTATONIC.length];
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.183);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.2);
}

function tone(c: AudioContext, out: AudioNode, freq: number) {
  // Sine, 120 ms, gain 0.06.
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.13);
}

function sweep(c: AudioContext, out: AudioNode) {
  // Noise through a bandpass sweeping 400 Hz to 2 kHz over 600 ms, gain 0.04.
  const t = c.currentTime;
  const src = noiseSource(c);
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(2000, t + 0.6);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.04, t + 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  src.connect(bp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.62);
}

const isTouch = () =>
  typeof window !== "undefined" && !window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Play a sound. Callers must already have checked that sound is enabled
 * (useSound() does this for you).
 */
export function playSound(name: SoundName, index = 0) {
  const c = ensureContext();
  if (!c || !master || c.state !== "running") return;
  if (typeof document !== "undefined" && document.hidden) return;

  // Hook for real audio files later:
  // const file = { click: "/sounds/click.mp3" }[name];
  // if (file) { new Audio(file).play(); return; }

  switch (name) {
    case "click":
      return click(c, master);
    case "hover": {
      if (isTouch()) return;
      const now = performance.now();
      if (now - lastHover < 80) return; // throttle: one per 80 ms
      lastHover = now;
      return hover(c, master, index);
    }
    case "toggleOn":
      return tone(c, master, 660);
    case "toggleOff":
      return tone(c, master, 495);
    case "transition":
      return sweep(c, master);
  }
}
