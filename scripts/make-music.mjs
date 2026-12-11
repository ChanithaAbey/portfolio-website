/**
 * The music bed (BRIEF-v2 11.1): a slow original piece for lyre and strings,
 * dedicated to the public domain. Writes public/audio/lyre-bed.m4a (AAC, so
 * every browser can decode it). Regenerates the same performance every time.
 *
 *   node scripts/make-music.mjs
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "audio", "lyre-bed.m4a");
const WAV = path.join(ROOT, "public", "audio", "lyre-bed.tmp.wav");

const SR = 44100;
const SECONDS = 96;
const N = SR * SECONDS;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x1a2b3c4d);
const L = new Float32Array(N);
const R = new Float32Array(N);

/** A plucked string (Karplus-Strong) into one channel, with a short soft attack. */
function pluck(buf, start, freq, amp, seconds) {
  const period = Math.max(2, Math.round(SR / freq));
  const line = new Float32Array(period);
  for (let i = 0; i < period; i++) line[i] = (rand() * 2 - 1) * amp;
  let idx = 0;
  let prev = 0;
  const len = Math.min(buf.length - start, Math.floor(SR * seconds));
  if (len <= 0) return;
  const damp = 0.994 + Math.min(0.004, freq / 80000);
  for (let i = 0; i < len; i++) {
    const a = line[idx];
    const b = line[(idx + 1) % period];
    const avg = (a + b) * 0.5;
    const y = damp * (0.55 * avg + 0.45 * prev);
    prev = avg;
    line[idx] = y;
    const att = Math.min(1, i / 64);
    buf[start + i] += y * att;
    idx = idx + 1 === period ? 0 : idx + 1;
  }
}

/** A quiet string tone, faded at both ends so chords hand over. */
function tone(buf, freq, amp, t0, t1) {
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const s1 = Math.min(buf.length, Math.floor(t1 * SR));
  const fade = Math.floor(1.6 * SR);
  for (let i = s0; i < s1; i++) {
    let e = 1;
    const head = i - s0;
    const tail = s1 - i;
    if (head < fade) e = head / fade;
    if (tail < fade) e = Math.min(e, tail / fade);
    const trem = 0.92 + 0.08 * Math.sin((2 * Math.PI * 0.08 * i) / SR + freq);
    buf[i] += Math.sin((2 * Math.PI * freq * i) / SR) * amp * e * trem;
  }
}

const A = 440;
const hz = (semi) => A * 2 ** (semi / 12);
// Semitones from A4. A minor and its neighbours, low enough for a bed.
const CHORDS = [
  // [root, fifth, third, octave], seconds each. Opens and closes on A minor.
  { n: [hz(-24), hz(-17), hz(-21), hz(-12)], s: 16 }, // A2 E3 C4 A3
  { n: [hz(-19), hz(-12), hz(-16), hz(-7)], s: 16 }, // D3 A3 F4 D4
  { n: [hz(-24), hz(-17), hz(-21), hz(-12)], s: 16 },
  { n: [hz(-17), hz(-10), hz(-14), hz(-5)], s: 16 }, // E3 B3 G4 E4
  { n: [hz(-24), hz(-17), hz(-21), hz(-12)], s: 16 },
  { n: [hz(-24), hz(-17), hz(-21), hz(-12)], s: 16 },
];

let t = 0;
for (const chord of CHORDS) {
  const t1 = t + chord.s;
  // Strings, a little wider on the right (a few cents up).
  tone(L, chord.n[0], 0.055, t, t1);
  tone(R, chord.n[0] * 1.002, 0.05, t, t1);
  tone(L, chord.n[1], 0.03, t, t1);
  tone(R, chord.n[1] * 1.0015, 0.028, t, t1);
  tone(L, chord.n[2] * 0.5, 0.04, t, t1); // the third, an octave down, so it stays warm
  tone(R, chord.n[2] * 0.501, 0.036, t, t1);
  // Lyre: a slow broken chord, never in the first or last crossfade.
  const notes = [chord.n[3], chord.n[1], chord.n[2], chord.n[3] * 1.5, chord.n[1], chord.n[0] * 2];
  notes.forEach((freq, i) => {
    const at = t + 1.2 + i * 2.15;
    if (at < 5.2 || at > SECONDS - 6.4) return;
    const sample = Math.floor(at * SR);
    const pan = i % 2 === 0 ? 0.62 : 0.38;
    const amp = 0.22 - i * 0.012;
    pluck(L, sample, freq, amp * (1 - pan + 0.35), 3.4);
    pluck(R, sample + Math.round(SR * 0.012), freq * 1.001, amp * (pan + 0.35), 3.4);
  });
  t = t1;
}

// Leave the ends as the same A minor pad, so a 5 s crossfade loops cleanly.
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const gain = peak > 0 ? 0.85 / peak : 1;
for (let i = 0; i < N; i++) {
  L[i] *= gain;
  R[i] *= gain;
}

function wav() {
  const header = 44;
  const buf = Buffer.alloc(header + N * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + N * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    const l = Math.max(-1, Math.min(1, L[i]));
    const r = Math.max(-1, Math.min(1, R[i]));
    buf.writeInt16LE((l * 32767) | 0, header + i * 4);
    buf.writeInt16LE((r * 32767) | 0, header + i * 4 + 2);
  }
  return buf;
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(WAV, wav());
execFileSync(
  "ffmpeg",
  ["-y", "-i", WAV, "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2", "-movflags", "+faststart", OUT],
  { stdio: "inherit" },
);
fs.unlinkSync(WAV);
const size = fs.statSync(OUT).size;
console.log(`wrote ${path.relative(ROOT, OUT)} (${(size / 1024).toFixed(0)} KB, ${SECONDS}s)`);
