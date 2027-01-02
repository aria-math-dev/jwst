// NASA model A -> one mesh per material group, simplified and quantised (no Draco/wasm needed in the browser)
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  weld,
  simplify,
  quantize,
  prune,
  dedup,
  flatten,
  join,
  transformMesh,
  clearNodeTransform,
} from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { gzipSync } from 'zlib';
import { writeFileSync } from 'fs';
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const src = await io.read('../nasa/jwst_A.glb');
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const map = {
  blk_mli1: 'black',
  silver_mli1: 'silver',
  corecov_smli1: 'silver',
  blk_mli: 'black',
  pinkmli: 'pink',
  mboom_boom_pinkmli: 'pink',
  silver_mli: 'silver',
  lambert1: 'alu',
  mboom_sml_pinkmli: 'pink',
  'asm_covrcleats_hr_car_v001:mboom_alu': 'alu',
  'asm_covrcleats_hr_car_v001:blkblack_': 'dark',
  carbonfiber: 'carbon',
  paintedblack: 'dark',
  twr_blkmli: 'black',
  iec_pnkmli_sml: 'pink',
  straylgt_blkmli: 'black',
  tower_blkmli_tubes: 'black',
  bipod_post_pmli: 'pink',
  bafl_black0_lambert: 'dark',
  bafl_graphite: 'carbon',
  mirror_blinn: 'mirror',
  omnimirror_blinn: 'optic',
  sc_panels_pmli1: 'bus_pink',
  sc_ring_ssm: 'bus_silver',
  sc_sml_pmli1: 'bus_pink',
  prop_alum: 'bus_alu',
  sc_rad_smli1: 'bus_silver',
  sc_post_pmli1: 'bus_pink',
  sa_edge_gold1: 'gold',
  whitepaint_lambert: 'white',
  black0_lambert: 'dark',
  prop_drkalum_blin: 'nozzle',
  sc_sml_pmli: 'bus_pink',
  sacells_blinn: 'cells',
  sc_rad_smli: 'cellback',
  sa_edge_gold: 'cells',
  sc_post_pmli: 'bus_pink',
  sc_panels_pmli: 'bus_pink',
  blackpaint_lambert1: 'dark',
  mboom_sml_pinkmli1: 'pink',
  mboom_boom_pinkmli1: 'pink',
  mboom_alum: 'alu',
  mboon_silvermli: 'silver',
  mboom_blkmli: 'black',
  shld_silv1: 'film',
  shld_pink1: 'filmpink',
};
const acc = {},
  V = [0, 0, 0];
const up = (n, f) => {
  for (let p = n; p; p = p.getParentNode && p.getParentNode()) {
    const r = f(p.getName().replace('James_Webb_Space_Telescope:', ''));
    if (r) return r;
  }
};
// which moving part a node belongs to
const groupOf = n =>
  up(n, k => {
    let m;
    if ((m = /^slrpnl(\d)$/.exec(k))) return 'sol' + m[1];
    if ((m = /^deprad_side([12])_2$/.exec(k))) return 'dr' + m[1] + 'b';
    if ((m = /^deprad_side([12])_1_rotX$/.exec(k))) return 'dr' + m[1] + 'a';
    if ((m = /^mboom([12])_boom(\d)_trany$/.exec(k))) return 'bm' + m[1] + m[2];
    if (/^aft_flap_assy$/.test(k)) return 'flap';
    if (k === 'aft_shield' || k === 'aft4bar') return 'aft';
    if (k === 'fwd_shield' || k === 'fwd4bar') return 'fwd';
    if (k === 'hga_mtr1_rotX') return 'dish';
    if ((m = /^wing([12])$/.exec(k))) return 'wing' + m[1];
    if (k === 'joint2 (1)') return 'smo';
    if (k === 'joint1') return 'sml';
    if (k === 'joint4') return 'smi';
    if ((m = /^batwing([12])$/.exec(k))) return 'bat' + m[1];
    if (k === 'tower_base') return 'base';
    if (/^bttmrads$/.test(k)) return 'rad';
    if (/^bafl/.test(k)) return 'aos';
    if (k === 'midstructure') return 'isim';
    if (k === 'mirror_asm_tranZ') return 'tel';
    if (k === 'shield') return 'film';
    if (k === 'nu_jwst_sc' || k === 'core_covers' || k === 'mid_booms') return 'bus';
  }) || 'bus';
src
  .getRoot()
  .listScenes()[0]
  .traverse(n => {
    const m = n.getMesh();
    if (!m || /poly_p2_l[12]_bot$/.test(n.getName())) return;
    const layer = /poly_p2_l(\d)$/.exec(n.getName()),
      grp = groupOf(n);
    if (up(n, k => k === 'flap1_rot' || k === 'aft_flap_assy1')) return; // misplaced in the source: mirrored from the other side below
    const mir = up(n, k => k === 'flap2_rot') ? [1, -1] : [1];
    for (const sz of mir) {
      const M = [...n.getWorldMatrix()];
      for (const q of [2, 6, 10, 14]) M[q] *= sz;
      const det =
        M[0] * (M[5] * M[10] - M[6] * M[9]) -
        M[4] * (M[1] * M[10] - M[2] * M[9]) +
        M[8] * (M[1] * M[6] - M[2] * M[5]);
      for (const p of m.listPrimitives()) {
        const mk = layer
          ? 'film' + layer[1]
          : map[p.getMaterial().getName().replace('James_Webb_Space_Telescope:', '')];
        if (!mk) throw p.getMaterial().getName();
        const P = p.getAttribute('POSITION'),
          I = p.getIndices(),
          pos = [];
        for (let i = 0; i < P.getCount(); i++) {
          P.getElement(i, V);
          const [x, y, z] = V;
          pos.push([
            M[0] * x + M[4] * y + M[8] * z + M[12],
            M[1] * x + M[5] * y + M[9] * z + M[13],
            M[2] * x + M[6] * y + M[10] * z + M[14],
          ]);
        }
        const c = I ? I.getCount() : P.getCount();
        for (let i = 0; i < c; i += 3) {
          const t = [0, 1, 2].map(j => (I ? I.getScalar(i + j) : i + j));
          if (det < 0) t.reverse();
          let q = t.map(j => pos[j]),
            k = mk;
          if (k.startsWith('cell')) {
            const u = [0, 1, 2].map(j => q[1][j] - q[0][j]),
              v = [0, 1, 2].map(j => q[2][j] - q[0][j]);
            k = u[2] * v[0] - u[0] * v[2] < 0 ? 'cells' : 'cellback';
          }
          const o = (acc[grp + '|' + k] ??= { p: [], i: [] });
          for (const w of q) {
            o.i.push(o.p.length / 3);
            o.p.push(...w);
          }
        }
      }
    }
  });
const d = new Document(),
  buf = d.createBuffer(),
  sc = d.createScene();
let T = 0;
// fraction of triangles to keep and the largest shift allowed, in metres
const keep = {
  film1: [0.6, 0.004],
  film2: [0.5, 0.004],
  film3: [0.5, 0.004],
  film4: [0.5, 0.004],
  film5: [0.6, 0.004],
  mirror: [1, 0],
  gold: [1, 0],
  cells: [1, 0],
  cellback: [1, 0],
  alu: [0.12, 0.03],
  black: [0.3, 0.012],
  pink: [0.35, 0.01],
  bus_pink: [0.6, 0.005],
  bus_silver: [0.7, 0.005],
  bus_alu: [0.8, 0.004],
  nozzle: [0.6, 0.003],
  white: [1, 0],
  dark: [0.4, 0.008],
};
const parts = [];
for (const [key, o] of Object.entries(acc)) {
  const [gk, k] = key.split('|'); // weld by position
  const mp = new Map(),
    np = [],
    re = new Uint32Array(o.p.length / 3);
  for (let i = 0; i < re.length; i++) {
    const s = [0, 1, 2].map(j => Math.round(o.p[i * 3 + j] * 2e4)).join();
    let v = mp.get(s);
    if (v === undefined) {
      v = np.length / 3;
      mp.set(s, v);
      np.push(o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]);
    }
    re[i] = v;
  }
  let idx = new Uint32Array(o.i.map(i => re[i])),
    full = idx,
    pos = new Float32Array(np);
  const [r, e] = keep[k] ?? [0.6, 0.01];
  if (r < 1) {
    let n = Math.floor((idx.length * r) / 3) * 3;
    const ext = MeshoptSimplifier.getScale(pos, 3);
    [idx] = MeshoptSimplifier.simplify(
      idx,
      pos,
      3,
      n,
      e / ext,
      k.startsWith('film') ? ['LockBorder'] : ['Prune'],
    );
  }
  // crease-aware normals: split vertices where faces meet at more than 40 degrees
  const nt = idx.length / 3,
    fn = new Float32Array(nt * 3),
    at = new Map();
  for (let t = 0; t < nt; t++) {
    const [a, b, c] = [0, 1, 2].map(j => idx[t * 3 + j] * 3),
      u = [0, 1, 2].map(j => pos[b + j] - pos[a + j]),
      v = [0, 1, 2].map(j => pos[c + j] - pos[a + j]),
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    fn.set(n, t * 3);
    for (let j = 0; j < 3; j++) {
      const q = idx[t * 3 + j];
      (at.get(q) ?? at.set(q, []).get(q)).push(t);
    }
  }
  const L = t => Math.hypot(fn[t * 3], fn[t * 3 + 1], fn[t * 3 + 2]) || 1e-12,
    C = Math.cos(((k.startsWith('film') ? 60 : 40) * Math.PI) / 180),
    out = [],
    on = [],
    oi = [],
    seen = new Map();
  for (let t = 0; t < nt; t++)
    for (let j = 0; j < 3; j++) {
      const q = idx[t * 3 + j],
        s = [0, 0, 0];
      for (const u of at.get(q)) {
        const dd =
          (fn[u * 3] * fn[t * 3] + fn[u * 3 + 1] * fn[t * 3 + 1] + fn[u * 3 + 2] * fn[t * 3 + 2]) /
          (L(u) * L(t));
        if (dd > C) for (let m = 0; m < 3; m++) s[m] += fn[u * 3 + m];
      }
      const l = Math.hypot(...s) || 1,
        n = s.map(x => Math.round((x / l) * 127)),
        key = q + ':' + n;
      let v = seen.get(key);
      if (v === undefined) {
        v = out.length / 3;
        seen.set(key, v);
        out.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]);
        on.push(...n.map(x => x / 127));
      }
      oi.push(v);
    }
  if (k.startsWith('film')) {
    const fnn = new Float64Array(pos.length);
    for (let t = 0; t < full.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map(j => full[t + j] * 3),
        u = [0, 1, 2].map(j => pos[b + j] - pos[a + j]),
        v = [0, 1, 2].map(j => pos[c + j] - pos[a + j]),
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const q of [a, b, c]) for (let j = 0; j < 3; j++) fnn[q + j] += n[j];
    }
    const mp2 = new Map();
    out.length = on.length = oi.length = 0;
    for (const q of idx) {
      let v = mp2.get(q);
      if (v === undefined) {
        v = out.length / 3;
        mp2.set(q, v);
        const l = Math.hypot(fnn[q * 3], fnn[q * 3 + 1], fnn[q * 3 + 2]) || 1;
        out.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]);
        on.push(fnn[q * 3] / l, fnn[q * 3 + 1] / l, fnn[q * 3 + 2] / l);
      }
      oi.push(v);
    }
  }
  T += nt;
  0 && console.log(k, o.i.length / 3, '->', nt, 'verts', out.length / 3);

  {
    const ix = new Uint32Array(oi),
      [rm, cnt] = MeshoptEncoder.reorderMesh(ix, true, true),
      p2 = new Float64Array(cnt * 3),
      n2 = new Float64Array(cnt * 3);
    for (let i = 0; i < rm.length; i++)
      if (rm[i] !== 0xffffffff)
        for (let j = 0; j < 3; j++) {
          p2[rm[i] * 3 + j] = out[i * 3 + j];
          n2[rm[i] * 3 + j] = on[i * 3 + j];
        }
    parts.push({ g: gk, m: k, p: p2, n: n2, i: ix, c: cnt });
  }
}
// pack: 16-bit grid positions, octahedral normals, all stored as differences so gzip works well
const lo = [1e9, 1e9, 1e9];
let span = 0;
for (const q of parts) for (let i = 0; i < q.p.length; i++) lo[i % 3] = Math.min(lo[i % 3], q.p[i]);
for (const q of parts) for (let i = 0; i < q.p.length; i++) span = Math.max(span, q.p[i] - lo[i % 3]);
const S16 = [],
  put = a => {
    let l = 0;
    for (const v of a) {
      const d = ((v - l) << 16) >> 16;
      S16.push((d << 1) ^ (d >> 31));
      l = v;
    }
  },
  Q = 65535 / span / 2;
for (const q of parts) {
  if (q.c > 65535) throw q.g + q.m;
  for (let a = 0; a < 3; a++)
    put(Array.from({ length: q.c }, (_, i) => Math.round((q.p[i * 3 + a] - lo[a]) * Q)));
  const nq = q.m.startsWith('film') ? 2047 : 127,
    oc = [[], []];
  for (let i = 0; i < q.c; i++) {
    let [x, y, z] = [q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]];
    const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
    x /= s;
    y /= s;
    z /= s;
    if (z < 0) {
      const X = x;
      x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(X)) * (y < 0 ? -1 : 1);
    }
    oc[0].push(Math.round(x * nq));
    oc[1].push(Math.round(y * nq));
  }
  put(oc[0]);
  put(oc[1]);
  put(q.i);
}
const B = Buffer.alloc(S16.length * 2);
S16.forEach((v, i) => {
  B[i] = v & 255;
  B[S16.length + i] = (v >> 8) & 255;
});
const head = {
  about:
    'NASA 3D Resources, James Webb Space Telescope (A), regrouped and simplified for the web. data: gzip, base64. See unpack() in the page.',
  lo,
  step: 1 / Q,
  parts: parts.map(q => [q.g, q.m, q.c, q.i.length]),
  data: gzipSync(B, { level: 9 }).toString('base64'),
};
writeFileSync(
  process.env.WEBB_MODEL_OUTPUT ?? new URL('../site/webb.json', import.meta.url),
  JSON.stringify(head),
);
console.log('parts', parts.length, 'tris', T, 'raw', B.length, 'file', JSON.stringify(head).length);
