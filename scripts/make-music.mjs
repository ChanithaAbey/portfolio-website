/**
 * The music bed (BRIEF-v2 11.1). The melody is the Seikilos epitaph, the
 * oldest complete song (a 1st-century tombstone at Tralleis). The notes follow
 * the public-domain transcription at
 * https://commons.wikimedia.org/wiki/File:Seikilos.mid
 * Set a fourth lower, for a lyre over a quiet drone, so it can sit under the
 * page. This setting is dedicated to the public domain.
 *
 * The lyre is a few decaying harmonics. There is no noise in the string: a
 * noise burst was what made the earlier bed sound like a record scratch.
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

const L = new Float32Array(N);
const R = new Float32Array(N);

/** A lyre string: harmonics that die, the higher ones first. No noise. */
function lyre(buf, start, freq, amp, seconds) {
  const len = Math.min(buf.length - start, Math.floor(SR * seconds));
  if (start < 0 || len <= 0) return;
  const partials = [1, 0.42, 0.18, 0.07, 0.025];
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = 1 - Math.exp(-t / 0.004);
    let s = 0;
    for (let k = 0; k < partials.length; k++) {
      const n = k + 1;
      const f = freq * n * (1 + 0.00008 * n * n);
      s += Math.sin(2 * Math.PI * f * t) * partials[k] * Math.exp(-t * (1.1 + n * 1.7));
    }
    buf[start + i] += s * amp * att;
  }
}

/**
 * A bowed string: a few harmonics and a slow vibrato. Phrases fade at both
 * ends. The drone is flat, so the loop crossfade joins the same chord.
 */
function bow(buf, freq, amp, t0, t1, flat = false) {
  const s0 = Math.max(0, Math.floor(t0 * SR));
  const s1 = Math.min(buf.length, Math.floor(t1 * SR));
  const attack = Math.floor((flat ? 0.02 : 1.3) * SR);
  const release = Math.floor((flat ? 0.02 : 1.8) * SR);
  const partials = [1, 0.5, 0.26, 0.12, 0.05];
  for (let i = s0; i < s1; i++) {
    const head = i - s0;
    const tail = s1 - i;
    let e = 1;
    if (head < attack) e = head / attack;
    if (tail < release) e = Math.min(e, tail / release);
    const time = i / SR;
    const vib = flat ? 1 : 1 + 0.0014 * Math.sin(2 * Math.PI * 3.4 * time);
    let s = 0;
    for (let k = 0; k < partials.length; k++) s += Math.sin(2 * Math.PI * freq * (k + 1) * vib * time) * partials[k];
    buf[i] += s * amp * e;
  }
}

const A4 = 440;
const hz = (semi) => A4 * 2 ** (semi / 12);

// The song ends on B in this setting, so the drone holds B and its fifth.
// It is flat, and it is all that plays across the loop join.
bow(L, hz(-22), 0.026, 0, SECONDS, true);
bow(R, hz(-22) * 1.0008, 0.022, 0, SECONDS, true);
bow(L, hz(-15), 0.012, 0, SECONDS, true);
bow(R, hz(-15) * 1.0006, 0.01, 0, SECONDS, true);

/**
 * The epitaph, in eighths. Semitones are from A4, before the downward shift.
 * Eight bars of 6/8, as in the public-domain transcription.
 */
const SONG = [
  [0, 1], [7, 2], [7, 3],
  [4, 1], [5, 1], [7, 1], [5, 3],
  [4, 2], [5, 1], [7, 1], [5, 1], [4, 1],
  [2, 1], [0, 2], [2, 1], [-2, 2],
  [0, 1], [4, 1], [7, 1], [5, 1], [4, 1], [5, 1],
  [4, 1], [0, 2], [2, 1], [-2, 2],
  [0, 1], [4, 1], [2, 1], [5, 1], [7, 1], [4, 1],
  [0, 1], [0, 2], [0, 1], [-3, 1], [-5, 1],
];
const EIGHTH = 0.42;
const DOWN = -5;

function playSong(start) {
  let t = start;
  for (const [semi, eighths] of SONG) {
    const freq = hz(semi + DOWN);
    const at = Math.floor(t * SR);
    lyre(L, at, freq, 0.22, 2.6);
    lyre(R, at + Math.round(SR * 0.011), freq * 1.0005, 0.19, 2.6);
    t += eighths * EIGHTH;
  }
}

// Three times, with a rest between. The first six seconds and the last fifteen
// are drone only, so the five-second loop crossfade never cuts a note.
playSong(7);
playSong(34);
playSong(61);

/** A small stone room. Short, and quiet, so the notes stay clear. */
function room(buf, other, delay, gain) {
  const d = Math.floor(delay * SR);
  for (let i = d; i < buf.length; i++) buf[i] += buf[i - d] * gain * 0.82 + other[i - d] * gain * 0.18;
}
room(L, R, 0.029, 0.08);
room(R, L, 0.047, 0.05);

const eighths = SONG.reduce((n, [, d]) => n + d, 0);
if (eighths !== 48) throw new Error(`epitaph should be 48 eighths, got ${eighths}`);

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
