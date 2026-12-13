// Music bed and scene cues (BRIEF-v2 11.1). Loaded only after sound is switched
// on, and only then does it fetch the recording. UI clicks stay in lib/sound.ts.
// The bed loops with a crossfade. One-shot cues duck it. Layers (wind, hum,
// embers) fade as the section changes. Nothing here runs until bindContext.

import { DOORS_OPEN } from "@/lib/labyrinth";

export type Scene = "hero" | "about" | "achievements" | "projects" | "experience" | "skills" | "contact" | "footer" | "other";

type Graph = {
  ctx: AudioContext;
  duck: GainNode;
  bed: GainNode;
  lowpass: BiquadFilterNode;
  warm: BiquadFilterNode;
  wind: GainNode;
  hum: GainNode;
  windSrc: AudioBufferSourceNode;
  humOsc: OscillatorNode[];
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let graph: Graph | null = null;
let buffer: AudioBuffer | null = null;
let loading: Promise<AudioBuffer | null> | null = null;
let noise: AudioBuffer | null = null;

let wanted = false;
let running = false;
let onCv = false;
let route = "/";
let gen = 0;
let current: Scene = "hero";
let prev: Scene | null = null;
const loops: AudioBufferSourceNode[] = [];
let loopTimer = 0;
let crackleTimer = 0;
let lastOneShot = 0;
let lastHorn = 0;

const BED = "/audio/lyre-bed.m4a?v=3";
const CROSS = 5;

/** How the bed sits in each scene: lowpass in Hz, and a quiet level. */
const MIX: Record<Scene, { lp: number; gain: number }> = {
  hero: { lp: 4600, gain: 0.16 },
  about: { lp: 6400, gain: 0.22 },
  achievements: { lp: 7000, gain: 0.2 },
  projects: { lp: 1500, gain: 0.13 },
  experience: { lp: 3000, gain: 0.18 },
  skills: { lp: 5200, gain: 0.14 },
  contact: { lp: 6000, gain: 0.2 },
  footer: { lp: 3800, gain: 0.16 },
  other: { lp: 5200, gain: 0.18 },
};

/** Called from lib/sound.ts once the shared context exists. */
export function bindContext(c: AudioContext, m: GainNode) {
  ctx = c;
  master = m;
}

function noiseBuffer(c: AudioContext) {
  if (noise) return noise;
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

/** Six seconds of soft gusts, looped. The ends fade so the join does not click. */
function windBuffer(c: AudioContext) {
  const sr = c.sampleRate;
  const len = sr * 6;
  const data = new Float32Array(len);
  let low = 0;
  for (let i = 0; i < len; i++) {
    low = low * 0.985 + (Math.random() * 2 - 1) * 0.015;
    const slow = 0.55 + 0.45 * Math.sin((2 * Math.PI * i) / sr / 6);
    const fast = 0.75 + 0.25 * Math.sin((2 * Math.PI * i) / sr / 1.7 + 1.2);
    data[i] = low * slow * fast * 3.2;
  }
  const fade = Math.floor(sr * 0.35);
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    data[i] *= k;
    data[len - 1 - i] *= k;
  }
  const buf = c.createBuffer(1, len, sr);
  buf.copyToChannel(data, 0);
  return buf;
}

function loadBuffer(): Promise<AudioBuffer | null> {
  if (buffer) return Promise.resolve(buffer);
  loading ??= fetch(BED)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.arrayBuffer();
    })
    .then((raw) => {
      if (!ctx) throw new Error("no context");
      return ctx.decodeAudioData(raw);
    })
    .then((decoded) => {
      buffer = decoded;
      return decoded;
    })
    .catch(() => null);
  return loading;
}

function ensureGraph() {
  if (graph || !ctx || !master) return;
  const c = ctx;
  const duck = c.createGain();
  duck.gain.value = 1;
  const bed = c.createGain();
  bed.gain.value = 0.0001;
  const lowpass = c.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 5000;
  lowpass.Q.value = 0.5;
  const warm = c.createBiquadFilter();
  warm.type = "peaking";
  warm.frequency.value = 280;
  warm.Q.value = 0.7;
  warm.gain.value = 0;
  bed.connect(lowpass);
  lowpass.connect(warm);
  warm.connect(duck);
  duck.connect(master);

  const wind = c.createGain();
  wind.gain.value = 0.0001;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 520;
  bp.Q.value = 0.4;
  const windSrc = c.createBufferSource();
  windSrc.buffer = windBuffer(c);
  windSrc.loop = true;
  windSrc.connect(bp);
  bp.connect(wind);
  wind.connect(master);
  windSrc.start();

  const hum = c.createGain();
  hum.gain.value = 0.0001;
  const fundamental = c.createOscillator();
  fundamental.type = "sine";
  fundamental.frequency.value = 196;
  const fifth = c.createOscillator();
  fifth.type = "sine";
  fifth.frequency.value = 294;
  const fifthGain = c.createGain();
  fifthGain.gain.value = 0.45;
  fundamental.connect(hum);
  fifth.connect(fifthGain);
  fifthGain.connect(hum);
  hum.connect(master);
  fundamental.start();
  fifth.start();

  graph = { ctx: c, duck, bed, lowpass, warm, wind, hum, windSrc, humOsc: [fundamental, fifth] };
}

function stopLoop() {
  window.clearTimeout(loopTimer);
  loopTimer = 0;
  for (const src of loops) {
    try {
      src.stop();
    } catch {
      /* already stopped */
    }
  }
  loops.length = 0;
}

function scheduleLoop(when: number) {
  if (!running || !graph || !buffer) return;
  const { ctx: c, bed } = graph;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  src.connect(g);
  g.connect(bed);
  const dur = buffer.duration;
  const fade = Math.min(CROSS, dur / 3);
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(1, when + fade);
  g.gain.setValueAtTime(1, when + dur - fade);
  g.gain.linearRampToValueAtTime(0, when + dur);
  src.start(when);
  src.stop(when + dur + 0.05);
  loops.push(src);
  src.onended = () => {
    const i = loops.indexOf(src);
    if (i >= 0) loops.splice(i, 1);
  };
  const next = when + dur - fade;
  const wait = (next - c.currentTime - 0.4) * 1000;
  loopTimer = window.setTimeout(() => {
    if (!running || !graph) return;
    scheduleLoop(Math.max(graph.ctx.currentTime + 0.02, next));
  }, Math.max(0, wait));
}

function duck(seconds: number) {
  if (!graph) return;
  const t = graph.ctx.currentTime;
  const g = graph.duck.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(0.4, t + 0.06);
  g.setValueAtTime(0.4, t + seconds);
  g.linearRampToValueAtTime(1, t + seconds + 0.7);
}

function stopCrackle() {
  window.clearTimeout(crackleTimer);
  crackleTimer = 0;
}

function crackle() {
  if (!running || current !== "skills" || onCv) return;
  burst({ dur: 0.045, gain: 0.035, from: 1800, to: 900, q: 0.8, type: "bandpass" });
  crackleTimer = window.setTimeout(crackle, 260 + Math.random() * 620);
}

/** Filtered noise. Used for the grind, the embers, the wings and the splash. */
function burst(o: { dur: number; gain: number; from: number; to: number; q: number; type: BiquadFilterType; delay?: number }) {
  if (!graph || !master) return;
  const { ctx: c } = graph;
  const out = master;
  const t = c.currentTime + (o.delay ?? 0);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = o.type;
  f.Q.value = o.q;
  f.frequency.setValueAtTime(Math.max(40, o.from), t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, o.to), t + o.dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + Math.min(0.04, o.dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(t);
  src.stop(t + o.dur + 0.02);
}

function once(): boolean {
  const now = performance.now();
  if (now - lastOneShot < 3500) return false;
  lastOneShot = now;
  return true;
}

function grind() {
  if (!once()) return;
  burst({ dur: 1.25, gain: 0.055, from: 160, to: 55, q: 0.6, type: "lowpass" });
  duck(1.15);
}

function wings() {
  if (!once()) return;
  burst({ dur: 0.11, gain: 0.04, from: 1400, to: 700, q: 0.9, type: "bandpass" });
  burst({ dur: 0.14, gain: 0.032, from: 1100, to: 520, q: 0.8, type: "bandpass", delay: 0.2 });
  duck(0.45);
}

function splash() {
  if (!once()) return;
  burst({ dur: 0.65, gain: 0.05, from: 900, to: 160, q: 0.5, type: "lowpass" });
  duck(0.6);
}

function horn() {
  const now = performance.now();
  if (now - lastHorn < 4000) return;
  lastHorn = now;
  if (!graph || !master) return;
  const { ctx: c } = graph;
  const out = master;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.036, t + 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);
  g.connect(out);
  for (const [freq, amp] of [
    [110, 1],
    [165, 0.32],
    [220, 0.1],
  ] as const) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.97, t + 2.1);
    const part = c.createGain();
    part.gain.value = amp;
    o.connect(part);
    part.connect(g);
    o.start(t);
    o.stop(t + 2.4);
  }
  duck(2.1);
}

function fadeTo(scene: Scene) {
  current = scene;
  if (!graph || onCv) return;
  const mix = MIX[scene];
  const t = graph.ctx.currentTime;
  graph.bed.gain.setTargetAtTime(mix.gain, t, 0.5);
  graph.lowpass.frequency.setTargetAtTime(mix.lp, t, 0.45);
  graph.warm.gain.setTargetAtTime(scene === "experience" ? 3.5 : 0, t, 0.5);
  graph.wind.gain.setTargetAtTime(scene === "hero" ? 0.05 : 0.0001, t, 0.45);
  graph.hum.gain.setTargetAtTime(scene === "experience" ? 0.028 : 0.0001, t, 0.55);
  if (scene === "skills") {
    if (!crackleTimer) crackle();
  } else stopCrackle();
}

function arrive(next: Scene) {
  const from = prev;
  prev = next;
  fadeTo(next);
  if (from === null || !graph) return;
  // The grind is the doors. Coming back up from Experience is leaving, not entering.
  if (next === "projects" && from !== "experience") grind();
  // Hermes stands still. Two soft beats as the section arrives, not a flapping loop.
  if (next === "contact") wings();
  // The sea is the engraving along the foot of the page. One quiet splash as it arrives.
  if (next === "footer") splash();
}

/**
 * The horn marks the doors finishing their open, the start of the corridor.
 * The first reading only arms it, so turning sound on while already inside
 * does not play the entrance again.
 */
function onProgress(p: number, doorAt: number, state: { seen: boolean; armed: boolean }) {
  if (!state.seen) {
    state.seen = true;
    state.armed = p < doorAt;
    return;
  }
  if (p < doorAt - 0.015) state.armed = true;
  if (p >= doorAt && state.armed) {
    state.armed = false;
    horn();
  }
}

const SCENE_OF: Record<string, Scene> = {
  top: "hero",
  about: "about",
  achievements: "achievements",
  projects: "projects",
  experience: "experience",
  skills: "skills",
  contact: "contact",
  colophon: "footer",
};

/**
 * Follow the home page. The section is whatever is actually on top at the
 * middle of the screen, because Experience is drawn up under the labyrinth
 * and the boxes overlap. Project progress is measured, not read on every
 * frame. Returns a teardown that leaves the bed playing.
 */
export function watchHome(): () => void {
  if (!document.getElementById("about")) return () => {};

  let projectsTop = 0;
  let projectsSpan = 1;
  const door = { seen: false, armed: false };

  const measure = () => {
    const projects = document.getElementById("projects");
    if (projects) {
      const r = projects.getBoundingClientRect();
      projectsTop = window.scrollY + r.top;
      projectsSpan = Math.max(1, projects.offsetHeight - window.innerHeight);
    }
  };

  const sceneAt = (): Scene => {
    const x = window.innerWidth / 2;
    const y = window.innerHeight * 0.46;
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest(".figma-cursor, .patron, .rail, .sound-prompt")) continue;
      const section = el.closest<HTMLElement>("main > section[id], footer.colophon");
      if (!section) continue;
      return SCENE_OF[section.id || "colophon"] ?? "other";
    }
    return "hero";
  };

  const apply = () => {
    const scene = sceneAt();
    if (scene !== prev) arrive(scene);
    if (scene === "projects") onProgress((window.scrollY - projectsTop) / projectsSpan, DOORS_OPEN, door);
  };

  // Lenis moves the page from its own frame. A scroll listener can miss that,
  // so follow scrollY. The hit test is the expensive part, so it runs when the
  // page has moved a little, not on every pixel. The door cue uses the measured
  // progress, which still updates whenever the scroll position changes.
  let raf = 0;
  let lastY = -1;
  let lastSceneY = -1e9;
  // The hit test runs as a task just after the frame has rendered: inside the
  // frame, after the scroll animation's style writes, it forced a full style
  // and layout pass.
  let probe = 0;
  const probeScene = () => {
    probe = 0;
    const scene = sceneAt();
    if (scene !== prev) arrive(scene);
  };
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const y = window.scrollY;
    if (y === lastY) return;
    lastY = y;
    if (Math.abs(y - lastSceneY) >= 32) {
      lastSceneY = y;
      if (!probe) probe = window.setTimeout(probeScene, 0);
    }
    if (prev === "projects") onProgress((y - projectsTop) / projectsSpan, DOORS_OPEN, door);
  };

  measure();
  apply();
  raf = requestAnimationFrame(tick);
  window.addEventListener("resize", measure);
  const observed = new ResizeObserver(measure);
  observed.observe(document.body);
  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(probe);
    window.removeEventListener("resize", measure);
    observed.disconnect();
    stopCrackle();
    if (graph) {
      const t = graph.ctx.currentTime;
      graph.wind.gain.setTargetAtTime(0.0001, t, 0.2);
      graph.hum.gain.setTargetAtTime(0.0001, t, 0.2);
    }
    // The next page decides the bed. Forget the home scene so arriving home again can cue.
    prev = null;
  };
}

/** /cv is silent. Everywhere else the bed may play, plainly, away from the home scenes. */
export function setRoute(path: string) {
  route = path;
  onCv = path === "/cv";
  if (!wanted) return;
  if (onCv) {
    stopCrackle();
    if (graph) {
      const t = graph.ctx.currentTime;
      graph.bed.gain.setTargetAtTime(0.0001, t, 0.15);
      graph.wind.gain.setTargetAtTime(0.0001, t, 0.1);
      graph.hum.gain.setTargetAtTime(0.0001, t, 0.1);
    }
    return;
  }
  if (!running) startBed();
  else if (path !== "/") fadeTo("other");
}

/** Begin the bed. No-op until the context exists, and silent on /cv. */
export function startBed() {
  wanted = true;
  if (!ctx || !master || onCv || running) return;
  running = true;
  const id = ++gen;
  ensureGraph();
  void loadBuffer().then((decoded) => {
    if (id !== gen || !running || !decoded || !graph) return;
    scheduleLoop(graph.ctx.currentTime + 0.08);
    fadeTo(route === "/" ? current : "other");
  });
}

/** Stop at once. The switch off must not leave the bed fading for a second. */
export function stopBed() {
  wanted = false;
  running = false;
  gen++;
  prev = null;
  stopLoop();
  stopCrackle();
  if (!graph) return;
  const t = graph.ctx.currentTime;
  graph.bed.gain.cancelScheduledValues(t);
  graph.bed.gain.setValueAtTime(0.0001, t);
  graph.wind.gain.setValueAtTime(0.0001, t);
  graph.hum.gain.setValueAtTime(0.0001, t);
  try {
    graph.windSrc.stop();
  } catch {
    /* already stopped */
  }
  for (const o of graph.humOsc) {
    try {
      o.stop();
    } catch {
      /* already stopped */
    }
  }
  try {
    graph.duck.disconnect();
    graph.wind.disconnect();
    graph.hum.disconnect();
  } catch {
    /* already gone */
  }
  graph = null;
}
