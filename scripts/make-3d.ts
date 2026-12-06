/**
 * 3D statue scans to small GLBs (BRIEF-v2.1 section 6). Build time only.
 *
 *   pnpm assets:3d            every model below
 *   pnpm assets:3d athena     one model
 *
 * Reads a binary STL from assets-src/3d/ (git-ignored: 35 to 59 MB each), welds
 * it, decimates it with meshoptimizer to the target triangle count, stands it
 * upright (base at y = 0, height 1, centred on x and z), adds smooth normals,
 * and writes public/models/{key}.glb with quantised attributes and meshopt
 * compression. No colour texture: the site gives it a plain marble material.
 *
 * Only add a scan whose licence is CC0 or CC BY (never NC or ND), and only if it
 * shows no genitals (section 7). Record its licence in content/credits.json.
 */
import fs from "node:fs";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { quantize, reorder } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

type Model = {
  key: string;
  file: string;
  /** Target triangle count after decimation (the brief allows 50k to 150k). */
  tris: number;
  /** Which source axis points up, and whether to flip it. */
  up: "x" | "y" | "z" | "-x" | "-y" | "-z";
  /** Turn about the vertical axis after standing up, in degrees, so the statue faces +z. */
  yaw?: number;
};

const MODELS: Model[] = [
  // SMK Royal Cast Collection, KAS255: Athena (Pallas Giustiniani). Released by SMK into the public domain.
  { key: "athena", file: "smk52-kas255-athena-pallas-giustiniani.stl", tris: 110_000, up: "z", yaw: 0 },
  // Scan the World 43450: Minotaur, National Archaeological Museum, Athens (inv. 3867). Licence confirmed by Chanitha.
  { key: "minotaur", file: "3867-athens-archaeological-museum-minotaur-5-repaired.stl", tris: 110_000, up: "z", yaw: 0 },
  // Not used: the Palazzo Massimo Minotaur (inv. 2475, museo-nazionale-romano-palazzo-massimo-2475-ff-10.stl) shows genitals from the front (BRIEF-v2.1 section 7).
];

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "assets-src", "3d");
const OUT = path.join(ROOT, "public", "models");

function readStl(buf: Buffer): Float32Array {
  const n = buf.readUInt32LE(80);
  if (84 + n * 50 !== buf.length) throw new Error("only binary STL is supported");
  const pos = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) {
    const o = 84 + i * 50 + 12; // skip the facet normal
    for (let k = 0; k < 9; k++) pos[i * 9 + k] = buf.readFloatLE(o + k * 4);
  }
  return pos;
}

/** Merge coincident corners so the mesh is indexed (and decimation can collapse edges). */
function weldSoup(soup: Float32Array) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of soup) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  const q = (max - min) / 2 ** 20;
  const map = new Map<string, number>();
  const pos: number[] = [];
  const idx = new Uint32Array(soup.length / 3);
  for (let i = 0; i < soup.length; i += 3) {
    const key = `${Math.round(soup[i] / q)},${Math.round(soup[i + 1] / q)},${Math.round(soup[i + 2] / q)}`;
    let id = map.get(key);
    if (id === undefined) {
      id = pos.length / 3;
      map.set(key, id);
      pos.push(soup[i], soup[i + 1], soup[i + 2]);
    }
    idx[i / 3] = id;
  }
  // Drop triangles that collapsed to a line.
  const tri: number[] = [];
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
    if (a !== b && b !== c && a !== c) tri.push(a, b, c);
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(tri) };
}

/** Keep only vertices the indices use, renumbered in order of first use. */
function compact(pos: Float32Array, idx: Uint32Array) {
  const remap = new Int32Array(pos.length / 3).fill(-1);
  const out: number[] = [];
  const ni = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) {
    let r = remap[idx[i]];
    if (r < 0) {
      r = remap[idx[i]] = out.length / 3;
      out.push(pos[idx[i] * 3], pos[idx[i] * 3 + 1], pos[idx[i] * 3 + 2]);
    }
    ni[i] = r;
  }
  return { pos: new Float32Array(out), idx: ni };
}

/** Stand the model up (chosen axis to +y), turn it, then base at 0, height 1, centred. */
function orient(pos: Float32Array, up: Model["up"], yaw = 0) {
  const sign = up.startsWith("-") ? -1 : 1;
  const ax = up.replace("-", "");
  const c = Math.cos((yaw * Math.PI) / 180);
  const s = Math.sin((yaw * Math.PI) / 180);
  for (let i = 0; i < pos.length; i += 3) {
    let [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    // Right-handed: z-up to y-up is (x, z, -y); x-up to y-up is (-y, x, z).
    if (ax === "z") [x, y, z] = [x, z * sign, -y * sign];
    else if (ax === "x") [x, y, z] = [-y * sign, x * sign, z];
    else if (sign < 0) [x, y, z] = [x, -y, -z];
    [x, z] = [x * c + z * s, -x * s + z * c];
    [pos[i], pos[i + 1], pos[i + 2]] = [x, y, z];
  }
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3)
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], pos[i + k]);
      hi[k] = Math.max(hi[k], pos[i + k]);
    }
  const h = hi[1] - lo[1];
  const cx = (lo[0] + hi[0]) / 2;
  const cz = (lo[2] + hi[2]) / 2;
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = (pos[i] - cx) / h;
    pos[i + 1] = (pos[i + 1] - lo[1]) / h;
    pos[i + 2] = (pos[i + 2] - cz) / h;
  }
  return { w: (hi[0] - lo[0]) / h, d: (hi[2] - lo[2]) / h };
}

/** Area-weighted vertex normals: smooth shading across the welded mesh. */
function smoothNormals(pos: Float32Array, idx: Uint32Array) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) {
      n[v] += nx;
      n[v + 1] += ny;
      n[v + 2] += nz;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

async function build(m: Model) {
  const t0 = Date.now();
  const soup = readStl(fs.readFileSync(path.join(SRC, m.file)));
  const welded = weldSoup(soup);
  const before = welded.idx.length / 3;
  await MeshoptSimplifier.ready;
  const ratio = Math.min(1, m.tris / before);
  const [dec, err] = MeshoptSimplifier.simplify(welded.idx, welded.pos, 3, Math.floor(before * ratio) * 3, 0.01, ["LockBorder"]);
  const { pos, idx } = compact(welded.pos, dec);
  const size = orient(pos, m.up, m.yaw);

  const doc = new Document();
  const buffer = doc.createBuffer();
  const prim = doc
    .createPrimitive()
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(pos).setBuffer(buffer))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(smoothNormals(pos, idx)).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(idx).setBuffer(buffer))
    .setMaterial(doc.createMaterial(m.key).setBaseColorFactor([0.86, 0.85, 0.82, 1]).setRoughnessFactor(0.75).setMetallicFactor(0));
  doc.createScene().addChild(doc.createNode(m.key).setMesh(doc.createMesh(m.key).addPrimitive(prim)));

  await MeshoptEncoder.ready;
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10 }));

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  fs.mkdirSync(OUT, { recursive: true });
  const glb = await io.writeBinary(doc);
  fs.writeFileSync(path.join(OUT, `${m.key}.glb`), glb);
  console.log(
    `${m.key}: ${before.toLocaleString("en-GB")} -> ${(idx.length / 3).toLocaleString("en-GB")} triangles (error ${err.toFixed(4)}), ` +
      `${(glb.byteLength / 1024 / 1024).toFixed(2)} MB, footprint ${size.w.toFixed(2)} x ${size.d.toFixed(2)} of its height, ${((Date.now() - t0) / 1000).toFixed(1)} s`,
  );
}

async function main() {
  const only = process.argv.slice(2);
  for (const m of MODELS) if (!only.length || only.includes(m.key)) await build(m);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
