#!/usr/bin/env node
/* Import a car 3D model (.fbx / .gltf / .glb / .obj) into the Sant'Agata GP artifact.
   Bakes geometry into a quantized binary + base64 blob, because the Artifact CSP
   blocks every external asset fetch. Usage:
     node import-car.mjs --in <model> --id <carId> [options]
   Options:
     --out <file>       output .js (default ./model_<id>.js)
     --drop <regex>     node names to skip        (default interior/seats/belts)
     --wheel <regex>    node name -> wheel group, must capture F|B|R and L|R
     --scale <n>        uniform scale to metres   (default 1 = already metres)
     --zstretch <n>     lengthwise stretch to hit real wheelbase (default 1)
     --rotx/--roty <deg> turn the model upright / nose-forward before measuring
     --flip yes|no|auto  force or forbid the 180 degree front/back flip (default auto)
     --budget <n>       target triangles          (default 110000)
     --dedupe           with --weld: drop back-to-front copies of faces (SketchUp exports)
     --nolock           let the simplifier cross open borders (islanded CAD exports); use before --loose
     --maxerr x         with --nolock: error bound, default 0.08 (1 = none)
     --smooth n         Taubin-smooth the paint n passes and rebuild its normals (noisy AI bodies; ~12)
     --tex k=file,...   textures to embed as data URIs (keys: light,lightEm,wheel,coloured)
     --nosimp           keep every triangle (for models that are already low-poly)
     --rimcut re=key,... cut wheel geometry out of shared meshes by material (e.g. Carbon=rim)
     --zsplit re=f/r,... split a part at mid-car by material, front half and rear half classified apart
     --report           print part table and exit without writing
*/
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as BGU from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
import path from 'path';

globalThis.self = globalThis;
globalThis.window = { URL: { createObjectURL: () => 'blob:stub' } };
globalThis.ProgressEvent = class { constructor(t, i) { this.type = t; Object.assign(this, i || {}); } };
THREE.TextureLoader.prototype.load = function (url, onLoad) {
  const t = new THREE.Texture(); t.name = url; if (onLoad) setTimeout(() => onLoad(t), 0); return t;
};

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const has = k => argv.includes('--' + k);
const IN = arg('in'), ID = arg('id');
if (!IN || !ID) { console.error('need --in <model> --id <carId>'); process.exit(1); }
const OUT = arg('out', `./model_${ID}.js`);
const DROP = new RegExp(arg('drop', '^(Seat|Interior|Steering|Pedal|Speedometer|SeatBelt)'), 'i');
const WHEEL = new RegExp(arg('wheel', '^Wheel_(F|B|R)(L|R)$'), 'i');
const SCALE = parseFloat(arg('scale', '1'));
const GROUND = has('ground');
/* --map "regexA=key,regexB=key" forces a classification. Some models carry all the
   meaning in the mesh names and none in the material names. */
const MAP = (arg('map', '') || '').split(',').filter(Boolean).map(pair => {
  const i = pair.lastIndexOf('='); return [new RegExp(pair.slice(0, i), 'i'), pair.slice(i + 1)];
});
/* Real published dimensions: length, width, height, wheelbase in metres. With --car the
   importer measures the model and stretches it to the real wheelbase on its own, which is
   the fiddliest step to get right by hand. */
const REAL = {
  beetle: [4.079, 1.539, 1.50, 2.40], a4b5: [4.479, 1.733, 1.415, 2.617], m3e46: [4.492, 1.78, 1.372, 2.731], m4f82: [4.671, 1.87, 1.383, 2.812],
  quattro: [4.404, 1.723, 1.344, 2.524], m3e30: [4.345, 1.68, 1.37, 2.562], etrongt: [4.989, 1.964, 1.396, 2.90], amggt: [4.546, 1.939, 1.288, 2.63],
  p930: [4.291, 1.775, 1.32, 2.272], r8: [4.426, 1.94, 1.24, 2.65], sl300: [4.52, 1.79, 1.30, 2.40],
  'huracan-evo': [4.52, 1.93, 1.165, 2.62], 'huracan-sto': [4.55, 1.945, 1.22, 2.62],
  temerario: [4.71, 2.0, 1.20, 2.66], 'aventador-svj': [4.94, 2.10, 1.136, 2.70],
  ultimae: [4.87, 2.10, 1.14, 2.70], revuelto: [4.95, 2.03, 1.16, 2.78],
  countach: [4.87, 2.10, 1.14, 2.70], sian: [4.98, 2.10, 1.133, 2.70],
  veneno: [5.02, 2.075, 1.165, 2.70], murcielago: [4.61, 2.06, 1.135, 2.665],
  'murcielago-sv': [4.70, 2.06, 1.135, 2.665], 'gallardo-sl': [4.39, 1.90, 1.165, 2.56],
  urus: [5.14, 2.02, 1.64, 3.00],
  jesko: [4.61, 2.03, 1.21, 2.70],
  'huracan-tecnica': [4.567, 1.933, 1.165, 2.62], 'diablo-vt': [4.47, 2.04, 1.105, 2.65],
  'mclaren-p1': [4.588, 1.946, 1.188, 2.67], laferrari: [4.702, 1.992, 1.116, 2.665],
  'chiron-ss': [4.733, 2.038, 1.212, 2.711], chiron: [4.544, 2.038, 1.212, 2.711],
  'p1-gtr': [4.60, 2.05, 1.15, 2.67], gallardo: [4.30, 1.90, 1.165, 2.56],
  'ford-gt': [4.643, 1.953, 1.125, 2.71], slr: [4.656, 1.908, 1.261, 2.70], gto599: [4.71, 1.962, 1.326, 2.75],
  'carrera-gt': [4.613, 1.921, 1.166, 2.73], f40: [4.358, 1.97, 1.124, 2.45], senna: [4.744, 1.958, 1.229, 2.67],
  huayra: [4.605, 2.036, 1.169, 2.795], p918: [4.643, 1.94, 1.167, 2.73], 'zonda-cinque': [4.435, 2.055, 1.141, 2.73],
  sesto: [4.343, 1.90, 1.135, 2.56], 'apollo-ie': [5.066, 1.995, 1.13, 2.70], 'f1-lm': [4.29, 1.82, 1.12, 2.718],
  cc850: [4.364, 2.03, 1.15, 2.70], gemera: [4.975, 1.998, 1.295, 3.0],
  f550: [4.55, 1.935, 1.277, 2.50], veyron: [4.462, 1.998, 1.204, 2.71], testarossa: [4.485, 1.976, 1.13, 2.55], gt40: [4.18, 1.78, 1.03, 2.42],
  centenario: [4.924, 2.062, 1.143, 2.70], miura: [4.36, 1.78, 1.05, 2.50], reventon: [4.70, 2.058, 1.135, 2.665], 'amg-one': [4.756, 2.01, 1.261, 2.72], nevera: [4.75, 1.986, 1.208, 2.745], lada2107: [4.145, 1.62, 1.446, 2.424], fiat126: [3.054, 1.378, 1.335, 1.84], niva: [3.74, 1.68, 1.64, 2.2], citroen2cv: [3.86, 1.48, 1.6, 2.4], volvo240: [4.79, 1.71, 1.43, 2.64], mx5: [3.97, 1.675, 1.23, 2.265], mini68: [3.054, 1.41, 1.346, 2.036], ae86: [4.205, 1.625, 1.335, 2.4], svj: [4.943, 2.098, 1.136, 2.7], 'civic-type-r': [4.557, 1.877, 1.434, 2.70], defender90: [3.883, 1.79, 1.97, 2.36], defender110: [4.639, 1.79, 2.035, 2.794], 'murcielago-sv': [4.705, 2.058, 1.135, 2.665], gle63: [4.948, 2.014, 1.716, 2.935],
};
const CAR = arg('car', REAL[ID] ? ID : null);
let ZS = parseFloat(arg('zstretch', '1'));
const AUTOFIT = CAR && REAL[CAR] && !argv.includes('--zstretch');
if (CAR && !REAL[CAR]) { console.error('unknown --car', CAR, '\nknown:', Object.keys(REAL).join(', ')); process.exit(1); }
const BUDGET = parseInt(arg('budget', '110000'), 10);
const WELD = parseFloat(arg('weld', '0'));
/* --nosimp keeps every triangle: a low-poly model has nothing to spare, and the simplifier
   would only chew its silhouette and texture seams. */
const NOSIMP = has('nosimp');
/* --keep paint,glass: those parts keep every source triangle and their authored normals (flagged kn, so the game
   does not rebuild them). For a light body whose shading lives in its normals: thinning it, or re-deriving
   normals from uneven triangles, wrinkles the panels like shrink-wrap. --weld skips them. */
const KEEP = new Set((arg('keep', '') || '').split(',').filter(Boolean));
/* --ratio paint=0.4,...: keep exactly that share of a part's source triangles, outside the budget split. For a
   dense body where the default share thins the paint until its reflections blotch. */
const RATIO_SET = Object.fromEntries((arg('ratio', '') || '').split(',').filter(Boolean).map(kv => { const [k, v] = kv.split('='); return [k, parseFloat(v)]; }));
/* --loose: a scanned or sculpted body made of thousands of shells stalls under LockBorder; let the borders move and allow more error */
const LOOSE = has('loose');
const DEDUPE = has('dedupe');   // SketchUp-style exports: every face also drawn back-to-front on the same corners
const NOLOCK = has('nolock');
const MAXERR = parseFloat(arg('maxerr', '0.08'));   // with --nolock: the simplifier's error bound (1 = none)   // simplify across open borders (islanded CAD exports) without the sloppy pass's crumpling
const SMOOTH = parseInt(arg('smooth', '0'), 10);
/* --n16: normals stored as 16-bit (header flag n16) instead of 8-bit. 8-bit steps of ~0.45 degrees show as a fine
   ripple in a mirror-like clear coat; 16-bit is exact at any scale. A kept part whose authored normals turn out
   faceted (the same corner carrying slightly different normals, a flat-shaded export) is not flagged kn, so the
   game rebuilds smooth normals for it instead. --key names the MODELS entry (e.g. hd:civic for the HD build). */
const N16 = has('n16');
/* --crease 40: before thinning, normals are rebuilt from the full-detail surface - every corner averages the faces
   round its point within this many degrees of its own face, and a vertex on a sharper edge is split so both sides
   stay crisp. Thinning then keeps those normals (header flag nt; the game uses them as they are). Authored normals
   smoothed across door gaps, and normals re-derived from thinned faces, were what made bodies look shrink-wrapped. */
const CREASE = parseFloat(arg('crease', '0'));
/* --maxdev 0.0015: the most (in metres) thinning may move a visible surface (paint, glass, lights) off the source.
   The old bound was 2% of the part's size - about 9 cm on a body - and those lumps are what reads as shrink-wrap.
   Flat panels still thin out; curves keep what they need. The budget becomes a ceiling, not a target. */
const MAXDEV = parseFloat(arg('maxdev', '0'));
function creaseSplit(g, deg) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, UV = g.attributes.uv ? g.attributes.uv.array : null, I = g.index.array, nT = I.length, n = P.length / 3;
  const canon = new Int32Array(n), seen = new Map();
  for (let i = 0; i < n; i++) { const k = Math.round(P[i*3] * 4e3) + ',' + Math.round(P[i*3+1] * 4e3) + ',' + Math.round(P[i*3+2] * 4e3); let c = seen.get(k); if (c === undefined) { c = seen.size; seen.set(k, c); } canon[i] = c; }
  const C = seen.size, cc = new Int32Array(C + 1); for (let k = 0; k < nT; k++) cc[canon[I[k]] + 1]++; for (let c = 0; c < C; c++) cc[c + 1] += cc[c];
  const ca = cc.slice(0, C), cl = new Int32Array(nT); for (let k = 0; k < nT; k++) cl[ca[canon[I[k]]]++] = k;
  const F = new Float32Array(nT), A = new Float32Array(nT);
  const ang = (ax, ay, az, bx, by, bz) => { const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz); if (!la || !lb) return 0; return Math.acos(Math.max(-1, Math.min(1, (ax*bx + ay*by + az*bz) / (la*lb)))); };
  for (let t = 0; t < nT; t += 3) { const a = I[t]*3, b = I[t+1]*3, c = I[t+2]*3, ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], vx = P[c]-P[a], vy = P[c+1]-P[a+1], vz = P[c+2]-P[a+2];
    let fx = uy*vz - uz*vy, fy = uz*vx - ux*vz, fz = ux*vy - uy*vx; const l = Math.hypot(fx, fy, fz); if (!l) continue;
    if (fx*(N[a]+N[b]+N[c]) + fy*(N[a+1]+N[b+1]+N[c+1]) + fz*(N[a+2]+N[b+2]+N[c+2]) < 0) { fx = -fx; fy = -fy; fz = -fz; }
    F[t] = fx/l; F[t+1] = fy/l; F[t+2] = fz/l;
    A[t] = ang(ux, uy, uz, vx, vy, vz); A[t+1] = ang(P[a]-P[b], P[a+1]-P[b+1], P[a+2]-P[b+2], P[c]-P[b], P[c+1]-P[b+1], P[c+2]-P[b+2]); A[t+2] = Math.max(0, Math.PI - A[t] - A[t+1]); }
  const cs = Math.cos(deg * Math.PI / 180), CN = new Float32Array(nT * 3);
  for (let k = 0; k < nT; k++) { const t = k - k % 3, fx = F[t], fy = F[t+1], fz = F[t+2], c = canon[I[k]]; let sx = 0, sy = 0, sz = 0;
    if (fx || fy || fz) for (let j = cc[c]; j < cc[c+1]; j++) { const q = cl[j], u = q - q % 3, w = A[q]; if (!w) continue; if (F[u]*fx + F[u+1]*fy + F[u+2]*fz >= cs) { sx += F[u]*w; sy += F[u+1]*w; sz += F[u+2]*w; } }
    let l = Math.hypot(sx, sy, sz); if (!l) { const v = I[k]*3; sx = N[v]; sy = N[v+1]; sz = N[v+2]; l = Math.hypot(sx, sy, sz) || 1; } CN[k*3] = sx/l; CN[k*3+1] = sy/l; CN[k*3+2] = sz/l; }
  const vc = new Int32Array(n + 1); for (let k = 0; k < nT; k++) vc[I[k] + 1]++; for (let i = 0; i < n; i++) vc[i + 1] += vc[i]; const va = vc.slice(0, n), vl = new Int32Array(nT); for (let k = 0; k < nT; k++) vl[va[I[k]]++] = k;
  const mc = Math.cos(6 * Math.PI / 180), ni = new Uint32Array(nT), op = [], on = [], ou = [];
  for (let i = 0; i < n; i++) { const gs = [];
    for (let j = vc[i]; j < vc[i+1]; j++) { const k = vl[j], x = CN[k*3], y = CN[k*3+1], z = CN[k*3+2]; let G = null; for (const h of gs) if (h.x*x + h.y*y + h.z*z >= mc) { G = h; break; }
      if (!G) { G = { x, y, z, sx: 0, sy: 0, sz: 0, ks: [] }; gs.push(G); } G.sx += x; G.sy += y; G.sz += z; G.ks.push(k); }
    for (const G of gs) { const l = Math.hypot(G.sx, G.sy, G.sz) || 1, v = op.length / 3; op.push(P[i*3], P[i*3+1], P[i*3+2]); on.push(G.sx/l, G.sy/l, G.sz/l); if (UV) ou.push(UV[i*2], UV[i*2+1]); else ou.push(0, 0); G.ks.forEach(k => ni[k] = v); } }
  /* then two passes of smoothing the normal field, each normal moving halfway to the mean of its neighbours within
     12 degrees: irons out faceting noise in the source mesh without touching creases or panel gaps */
  { const m = op.length / 3, can2 = new Int32Array(m), s2 = new Map(); for (let i = 0; i < m; i++) { const k = Math.round(op[i*3] * 4e3) + ',' + Math.round(op[i*3+1] * 4e3) + ',' + Math.round(op[i*3+2] * 4e3); let c = s2.get(k); if (c === undefined) { c = s2.size; s2.set(k, c); } can2[i] = c; }
    const C2 = s2.size, c2 = new Int32Array(C2 + 1); for (let k = 0; k < nT; k++) c2[can2[ni[k]] + 1]++; for (let c = 0; c < C2; c++) c2[c + 1] += c2[c]; const a2 = c2.slice(0, C2), l2 = new Int32Array(nT); for (let k = 0; k < nT; k++) l2[a2[can2[ni[k]]]++] = k;
    const dc = Math.cos(12 * Math.PI / 180); let cur = Float32Array.from(on);
    for (let it = 0; it < 2; it++) { const nx = new Float32Array(cur.length);
      for (let i = 0; i < m; i++) { const x = cur[i*3], y = cur[i*3+1], z = cur[i*3+2], c = can2[i]; let sx = 0, sy = 0, sz = 0, q = 0;
        for (let j = c2[c]; j < c2[c+1]; j++) { const k = l2[j], t = k - k % 3; for (let r = 0; r < 3; r++) { const v = ni[t + r]; if (v === i) continue; const vx = cur[v*3], vy = cur[v*3+1], vz = cur[v*3+2]; if (vx*x + vy*y + vz*z >= dc) { sx += vx; sy += vy; sz += vz; q++; } } }
        let ox = x, oy = y, oz = z; if (q) { ox += .5 * (sx / q - x); oy += .5 * (sy / q - y); oz += .5 * (sz / q - z); } const l = Math.hypot(ox, oy, oz) || 1; nx[i*3] = ox / l; nx[i*3+1] = oy / l; nx[i*3+2] = oz / l; }
      cur = nx; }
    for (let i = 0; i < on.length; i++) on[i] = cur[i]; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(op, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(on, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(ou, 2)); o.setIndex(new THREE.BufferAttribute(ni, 1));
  return o; }
const MKEY = arg('key', null);   // Taubin passes on the paint, for noisy (AI-generated) bodies
/* --rimcut "regex=key,...": some models fold the wheels into a bigger mesh - the Gemera's carbon rims share one mesh
   with its carbon bodywork, its calipers one with the yellow trim. Triangles of a matching material that sit inside a
   wheel's cylinder are cut out and given to that wheel under the key named. */
/* --zsplit "regex=frontKey/rearKey": one part covering both ends of the car - a single "light glass" over head and
   tail lights - is split at the middle of the car, and each half classified on its own. */
const ZSPLIT = (arg('zsplit', '') || '').split(',').filter(Boolean).map(pair => {
  const i = pair.lastIndexOf('='), [f, r] = pair.slice(i + 1).split('/'); return [new RegExp(pair.slice(0, i), 'i'), f, r];
});
const RIMCUT = (arg('rimcut', '') || '').split(',').filter(Boolean).map(pair => {
  const i = pair.lastIndexOf('='); return [new RegExp(pair.slice(0, i), 'i'), pair.slice(i + 1)];
});

/* material name -> game material key. The game maps these onto real materials:
   paint is the player's chosen colour, everything else is fixed. */
/* Keyword table. Model authors are inconsistent and often not writing in English,
   so this carries the French terms too: pneu = tyre, jante = rim, vitre = window,
   frein = brake, phare = headlight, fer = steel, pot = exhaust. */
const KEYS = [
  [/tire|tyre|pneu/i, 'tire'],
  [/calliper|caliper|etrier|plaquette|frein/i, 'caliper'],
  [/rotor|disc|disk|breakdisc|brakedisc/i, 'disc'],
  [/rim|jante|^fer\b|rims/i, 'rim'],
  [/window|windshield|vitre|pare.?brise|^glass/i, 'glass'],
  [/head.*glass|turning.*glass|daylight.*glass|clear/i, 'clearglass'],
  [/tail.*glass|rear.*glass/i, 'redglass'],
  [/light.?red|tail|brake.?light|rear.?light|feu.?arriere/i, 'red'],
  [/head.*light.*(light|lamp|second)|^light\s*$|daylight|phare/i, 'lamp'],
  [/headlight|^head/i, 'light'],
  [/carbon|carbone|^crb/i, 'carbon'],
  [/body|paint|carpaint|carrosserie/i, 'paint'],
  [/exhaust|chrome|mirror|miroir|^pot\b|echappement/i, 'chrome'],
  [/logo|badge|emblem/i, 'badge'],
  [/plate|plaque/i, 'plate'],
  [/vent|grille|grid|mesh|calandre/i, 'grille'],
  [/engine|moteur|alloy|metal/i, 'engine'],
  [/coloured|colored/i, 'coloured'],
  [/turning|trim|indicator|clignotant/i, 'trim'],
  [/wheel|roue/i, 'rim'],
];
/* Match on the tail of the material name, not the whole string: model names carry the
   car's name on every material and "Aventador" contains "vent", which would bin the
   entire body as grille. Fall back to the full name only if the tail says nothing. */
const tailOf = n => (String(n).split(/[_|]/).filter(Boolean).slice(-2).join('_') || String(n));
const pick = n => { if (!n) return null; const t = tailOf(n);
  const hit = KEYS.find(([re]) => re.test(t)) || KEYS.find(([re]) => re.test(String(n)));
  return hit ? hit[1] : null; };
/* Mesh name first, material name second: when a model names a panel "yellow" and its
   material "Material", only the mesh name carries the intent. --map beats both. */
const mapKey = (matName, meshName) => {
  for (const [re, k] of MAP) if (re.test(String(meshName)) || re.test(String(matName))) return k;
  return null;
};
const classify = (matName, meshName) => mapKey(matName, meshName) || pick(meshName) || pick(matName) || 'base';
/* simplification ratio per key: paint and lights keep their silhouette, hidden bulk does not */
const RATIO = { paint: 1, light: 1, lamp: 1, clearglass: 1, redglass: 1, red: 1, glass: 1, trim: 1, plate: 1,
  carbon: .7, coloured: .45, engine: .5, grille: .8, badge: .5, chrome: .5, base: .7,
  tire: .8, rim: .45, caliper: .5, disc: .5 };

async function loadScene(file) {
  const ext = path.extname(file).toLowerCase();
  const buf = fs.readFileSync(file);
  /* OBJ carries no hierarchy, but its object (o) and material (usemtl) names come through
     on the meshes, and that is all the classifier needs; an .mtl beside it is not required. */
  if (ext === '.obj') return new OBJLoader().parse(buf.toString('utf8'));
  if (ext === '.fbx') {
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return new FBXLoader().parse(ab, path.dirname(file) + '/');
  }
  const dir = path.dirname(file) + '/';
  const mgr = new THREE.LoadingManager();
  mgr.setURLModifier(u => {
    const p = path.resolve(dir, u.replace(/^.*[\\/]/, ''));
    if (/\.bin$/i.test(u) && fs.existsSync(p))
      return 'data:application/octet-stream;base64,' + fs.readFileSync(p).toString('base64');
    return u;
  });
  if (ext === '.glb') {
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return (await new Promise((res, rej) => new GLTFLoader(mgr).parse(ab, dir, res, rej))).scene;
  }
  return (await new Promise((res, rej) => new GLTFLoader(mgr).parse(buf.toString('utf8'), dir, res, rej))).scene;
}

const WHEELISH = new Set(['tire', 'rim', 'caliper', 'disc']);
/* Some exporters leave the car on its side (Z-up) or pointing sideways; turn it
   upright and nose-forward before anything is measured. Degrees. */
const ROTX = parseFloat(arg('rotx', '0')), ROTY = parseFloat(arg('roty', '0'));
let scene = await loadScene(IN);
if (ROTX || ROTY) { const wrap = new THREE.Group(); wrap.add(scene); wrap.rotation.set(ROTX * Math.PI / 180, ROTY * Math.PI / 180, 0); scene = wrap; }
scene.updateMatrixWorld(true);
await MeshoptSimplifier.ready;

/* Which end is the front? Mid-engine cars put the engine behind the cabin, so if the
   engine mesh sits at +z the model faces -z and every vertex needs a 180 flip. */
let engineZ = null;
scene.traverse(o => { if (o.isMesh && /engine/i.test(o.name) && engineZ === null)
  engineZ = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).z; });
/* The engine guess is only a guess: a detail mesh called "Engine" at the nose has
   flipped cars backwards before. --flip yes|no overrides it. */
const FLIPARG = arg('flip', 'auto');
const flip = FLIPARG === 'yes' ? true : FLIPARG === 'no' ? false : (engineZ !== null && engineZ > 0);
const pre = new THREE.Matrix4().makeScale(SCALE, SCALE, SCALE)
  .multiply(new THREE.Matrix4().makeRotationY(flip ? Math.PI : 0));

const parts = [];
scene.traverse(o => {
  if (!o.isMesh || DROP.test(o.name)) return;
  { const mm = Array.isArray(o.material) ? o.material : [o.material];
    if (mm.some(x => x && DROP.test(x.name || ''))) return; }
  let named = null;
  for (let p = o; p; p = p.parent) { const m = WHEEL.exec(p.name || '');
    if (m) { named = (/^f/i.test(m[1]) ? 'F' : 'R') + (/^l/i.test(m[2]) ? 'L' : 'R'); break; } }
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  /* Treat a node called "wheel..." as a wheel - unless --map has explicitly called its
     material something else. Some models name a mesh wheel_lr and fill it with the whole
     car's bodywork, and letting that seed a wheel pivot puts the axle in the cabin. */
  const mk0 = mapKey(mats[0]?.name || '', o.name);
  const wheelNode = /wheel|jante|roue|tire|pneu|rim|hub/i.test(o.name) && !(mk0 && !WHEELISH.has(mk0));
  const base = o.geometry.clone();
  base.applyMatrix4(o.matrixWorld); base.applyMatrix4(pre);
  for (const k of Object.keys(base.attributes)) if (!['position', 'normal', 'uv'].includes(k)) base.deleteAttribute(k);
  if (!base.attributes.normal) base.computeVertexNormals();
  if (!base.attributes.uv) base.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(base.attributes.position.count * 2), 2));
  const flat = base.index ? base.toNonIndexed() : base;
  if (base.groups.length > 1 && mats.length > 1) {
    base.groups.forEach(gr => {
      const sub = new THREE.BufferGeometry();
      void 0;
      ['position', 'normal', 'uv'].forEach(a => { const at = flat.attributes[a];
        sub.setAttribute(a, new THREE.BufferAttribute(at.array.slice(gr.start * at.itemSize, (gr.start + gr.count) * at.itemSize), at.itemSize)); });
      parts.push({ key: classify(mats[gr.materialIndex]?.name || '', o.name), mat: mats[gr.materialIndex]?.name || '', group: 'body', geo: sub, named, wheelNode });
    });
  } else parts.push({ key: classify(mats[0]?.name || '', o.name), mat: mats[0]?.name || '', group: 'body', geo: flat, named, wheelNode });
  parts.slice(-Math.max(1, base.groups.length)).forEach(p => { if (p.named === undefined) p.named = named; });
});
if (!parts.length) { console.error('no meshes survived --drop; check node names'); process.exit(1); }
if (ZSPLIT.length) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i];
    const rule = ZSPLIT.find(([re]) => re.test(p.mat || '')); if (!rule) continue;
    const pos = p.geo.attributes.position, nor = p.geo.attributes.normal, uv = p.geo.attributes.uv, F = { p: [], n: [], u: [] }, B = { p: [], n: [], u: [] };
    for (let t = 0; t + 2 < pos.count; t += 3) { const d = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3 > 0 ? F : B;
      for (let k = 0; k < 3; k++) { const v = t + k; d.p.push(pos.getX(v), pos.getY(v), pos.getZ(v)); d.n.push(nor.getX(v), nor.getY(v), nor.getZ(v)); d.u.push(uv.getX(v), uv.getY(v)); } }
    const mk = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); return g; };
    const out = []; if (F.p.length) out.push({ ...p, key: rule[1], geo: mk(F) }); if (B.p.length) out.push({ ...p, key: rule[2], geo: mk(B) });
    parts.splice(i, 1, ...out); }
}

/* Wheels spin and steer, so each corner becomes its own pivot and its vertices move to be
   relative to that pivot. Node names cannot be trusted for this - one shipping FBX labels
   all four wheels "Front_L" - so pivots come from where the tire geometry actually sits,
   and any part sitting near a pivot (rim, caliper, disc, rim badge) joins that corner. */
/* Sit the car on y=0. Models are exported with the origin anywhere - this one hangs
   0.76 m above its own wheels - and everything downstream assumes ground level. */
if (GROUND) {
  const bb = new THREE.Box3();
  parts.forEach(p => bb.union(new THREE.Box3().setFromBufferAttribute(p.geo.attributes.position)));
  const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, my = bb.min.y;
  if (Math.abs(cx) > 1e-4 || Math.abs(cz) > 1e-4 || Math.abs(my) > 1e-4) {
    parts.forEach(p => p.geo.translate(-cx, -my, -cz));
    console.log('placed: moved', (-cx).toFixed(2), (-my).toFixed(2), (-cz).toFixed(2), 'm to sit on the origin');
  }
}

/* Split a mesh holding both wheels of an axle into a left and a right half. Several
   models ship the front pair as one object, which would otherwise be pinned to one
   corner and spin about the car's centreline. */
function splitByAxis(geo,axis,at){
  const pos=geo.attributes.position,nor=geo.attributes.normal,uv=geo.attributes.uv;
  const get=i=>axis===0?pos.getX(i):pos.getZ(i);
  const A={p:[],n:[],u:[]},B={p:[],n:[],u:[]};
  for(let t=0;t<pos.count;t+=3){
    const c=(get(t)+get(t+1)+get(t+2))/3, d=c>at?A:B;
    for(let k=0;k<3;k++){const i=t+k;
      d.p.push(pos.getX(i),pos.getY(i),pos.getZ(i));
      d.n.push(nor.getX(i),nor.getY(i),nor.getZ(i));
      d.u.push(uv.getX(i),uv.getY(i));}}
  const mk=o=>{if(!o.p.length)return null;const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));return g;};
  return [mk(A),mk(B)];
}
/* Wheels arrive merged in every combination: both sides of an axle in one mesh, or
   occasionally all four in one. Split across the centreline first, then across the
   axles - a part whose length dwarfs a wheel's diameter is holding front and rear. */
{ let sx=0,sz=0;
  const wheelish=p=>p.wheelNode||WHEELISH.has(p.key);
  for(let pass=0;pass<2;pass++){
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(!wheelish(p))continue;
      const bb=new THREE.Box3().setFromBufferAttribute(p.geo.attributes.position);
      const sz3=bb.getSize(new THREE.Vector3());
      if(pass===0){
        const eps=0.15*Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x));
        if(!(bb.min.x<-eps&&bb.max.x>eps&&eps>1e-6))continue;
        const [a,b]=splitByAxis(p.geo,0,0);if(!a||!b)continue;
        parts.splice(i,1,{...p,geo:a,named:null},{...p,geo:b,named:null});sx++;
      } else {
        if(sz3.z<2.2*Math.max(sz3.y,1e-6))continue;           // one axle only
        const mid=(bb.min.z+bb.max.z)/2;
        const [a,b]=splitByAxis(p.geo,2,mid);if(!a||!b)continue;
        parts.splice(i,1,{...p,geo:a,named:null},{...p,geo:b,named:null});sz++;
      }}}
  if(sx)console.log('split',sx,'meshes left/right');
  if(sz)console.log('split',sz,'meshes front/rear');}

const centre = geo => new THREE.Box3().setFromBufferAttribute(geo.attributes.position).getCenter(new THREE.Vector3());
const corner = c => (c.z > 0 ? 'F' : 'R') + (c.x > 0 ? 'L' : 'R');
const WHEEL_KEYS = new Set(['tire', 'rim', 'caliper', 'disc']);
/* Seed each corner from every wheel-ish part that sits on that side, then take the
   bounding box centre of the lot - that lands on the axle even when a model ships the
   wheel as hundreds of unnamed fragments. */
/* Seed each corner from its single largest wheel part. A union of every wheel-ish
   part would work until a model ships a stray prop - a loose hub cap parked a metre
   ahead of the car - and one outlier drags the bounding box centre off the axle. */
const biggest = {};
parts.forEach(p => { if (!WHEEL_KEYS.has(p.key) && !p.wheelNode) return;
  const c = centre(p.geo); const g = p.named || corner(c); p.group = g;
  const n = p.geo.attributes.position.count;
  if (!biggest[g] || n > biggest[g].n) biggest[g] = { n, geo: p.geo }; });
const pivots = {};
for (const [g, b] of Object.entries(biggest)) { const c = centre(b.geo); pivots[g] = [c.x, c.y, c.z]; }
if (RIMCUT.length) {
  const cyl = {};
  /* measure each wheel by its tire, which bounds the rim; the biggest part can be a brake disc */
  for (const [g, b] of Object.entries(biggest)) { const bx = new THREE.Box3();
    parts.forEach(p => { if (p.group === g && p.key === 'tire') bx.union(new THREE.Box3().setFromBufferAttribute(p.geo.attributes.position)); });
    if (bx.isEmpty()) bx.setFromBufferAttribute(b.geo.attributes.position);
    const s3 = bx.getSize(new THREE.Vector3()), cx = bx.getCenter(new THREE.Vector3()).x;
    cyl[g] = { r: Math.max(s3.y, s3.z) / 2 * 0.93, hw: s3.x / 2 + 0.03, cx }; }
  const add = []; let moved = 0;
  parts.forEach(p => { if (p.group !== 'body') return; const rule = RIMCUT.find(([re]) => re.test(p.mat || '')); if (!rule) return;
    const pos = p.geo.attributes.position, nor = p.geo.attributes.normal, uv = p.geo.attributes.uv;
    const keep = { p: [], n: [], u: [] }, take = {};
    for (let t = 0; t + 2 < pos.count; t += 3) {
      const cx = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3, cy = (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3, cz = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3;
      let dest = keep;
      for (const [g, pv] of Object.entries(pivots)) { const c = cyl[g];
        if (Math.abs(cx - c.cx) < c.hw && Math.hypot(cy - pv[1], cz - pv[2]) < c.r) { dest = take[g] = take[g] || { p: [], n: [], u: [] }; break; } }
      for (let k = 0; k < 3; k++) { const i = t + k; dest.p.push(pos.getX(i), pos.getY(i), pos.getZ(i)); dest.n.push(nor.getX(i), nor.getY(i), nor.getZ(i)); dest.u.push(uv.getX(i), uv.getY(i)); }
    }
    const mk = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); return g; };
    for (const [g, o] of Object.entries(take)) { moved += o.p.length / 9; add.push({ key: rule[1], mat: p.mat, group: g, geo: mk(o), named: g }); }
    if (Object.keys(take).length) p.geo = mk(keep);
  });
  parts.push(...add.filter(a => a.geo.attributes.position.count));
  for (let i = parts.length - 1; i >= 0; i--) if (!parts[i].geo.attributes.position.count) parts.splice(i, 1);
  console.log('rimcut: moved', moved, 'triangles onto the wheels');
}
/* Anything sitting well away from its axle is not part of that wheel; give it back. */
parts.forEach(p => { if (p.group === 'body') return; const pv = pivots[p.group]; if (!pv) { p.group = 'body'; return; }
  const c = centre(p.geo); if (Math.hypot(c.x - pv[0], c.y - pv[1], c.z - pv[2]) > 0.85) p.group = 'body'; });
if (Object.keys(pivots).length !== 4)
  console.log('note: found', Object.keys(pivots).length, 'wheel corners - wheels may not spin; check material names for tire/rim/caliper');
/* Sweep up the leftovers that belong to a corner, such as a badge on the rim face.
   Only small, non-structural parts qualify: a rear quarter panel passes close to the
   rear axle and must never end up spinning with the wheel. */
const WHEEL_R = 0.55;
const STRUCTURAL = new Set(['paint', 'carbon', 'glass', 'coloured', 'light', 'lamp', 'red', 'redglass', 'orangeglass', 'clearglass', 'grille', 'engine', 'plate', 'trim']);
parts.forEach(p => { if (p.group !== 'body' || STRUCTURAL.has(p.key)) return;
  const bx = new THREE.Box3().setFromBufferAttribute(p.geo.attributes.position);
  const sz = bx.getSize(new THREE.Vector3()); if (Math.max(sz.x, sz.y, sz.z) > 0.8) return;
  const c = bx.getCenter(new THREE.Vector3()); let best = null, bd = WHEEL_R;
  /* Must sit inside the wheel's own width as well as near its centre: lamp trim and
     exhaust pieces just behind a rear wheel are close in 3D but belong to the body. */
  for (const [g, pv] of Object.entries(pivots)) { if (Math.abs(c.x - pv[0]) > 0.3) continue;
    const d = Math.hypot(c.x - pv[0], c.y - pv[1], c.z - pv[2]); if (d < bd) { bd = d; best = g; } }
  if (best && (p.named == null || p.named === best)) p.group = best; });
/* Fit to the real wheelbase before anything is stretched or re-centred. */
{ const f = pivots.FL || pivots.FR, r = pivots.RL || pivots.RR;
  const measured = f && r ? Math.abs(f[2] - r[2]) : null;
  if (AUTOFIT && measured > 0.5 && measured < 6 && Object.keys(pivots).length === 4) { ZS = REAL[CAR][3] / measured;
    console.log(`autofit: wheelbase ${measured.toFixed(2)} m -> ${REAL[CAR][3]} m (--zstretch ${ZS.toFixed(4)})`); }
  else if (AUTOFIT) console.log('autofit skipped: measured wheelbase', measured ? measured.toFixed(2) : '?', 'm is not credible - fix --scale first, or pass --zstretch'); }
Object.keys(pivots).forEach(g => { pivots[g][2] *= ZS; });
parts.forEach(p => { const pos = p.geo.attributes.position;
  if (p.group === 'body') { for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * ZS); }
  else { const pv = pivots[p.group], c = [pv[0], pv[1], pv[2] / ZS];
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) - c[0], pos.getY(i) - c[1], pos.getZ(i) - c[2]); } });

/* Anything left on a wheel that is not tire, caliper or disc is rim, whatever the
   source called it - some models name the rim material just "material". */
parts.forEach(p => { if (p.group !== 'body' && p.key === 'base') p.key = 'rim'; });

const buckets = {};
parts.forEach(p => { const k = p.group + '|' + p.key; (buckets[k] = buckets[k] || []).push(p.geo); });
/* Budget split. A model can carry a million triangles of wheel and twenty thousand of
   body; squeezing everything by the same factor would shred the silhouette to protect
   spokes nobody looks at. Paint, glass and lights keep detail, the rest absorbs it. */
const PROTECT = new Set(['paint','light','lamp','glass','clearglass','redglass','red','trim','plate','badge','coloured']);
let protTris = 0, otherTris = 0;
for (const [k, geos] of Object.entries(buckets)) { const key = k.split('|')[1];
  let t = 0; geos.forEach(g => t += g.attributes.position.count / 3);
  if (PROTECT.has(key)) protTris += t * (RATIO[key] ?? 0.7); else otherTris += t * (RATIO[key] ?? 0.7); }
const protTarget = Math.min(protTris, BUDGET * 0.55);
const protSqueeze = Math.min(1, protTarget / Math.max(1, protTris));
/* Not capped at 1: when the budget has room, parts climb back toward full source detail
   instead of being trimmed by their default ratio for no reason. */
const otherSqueeze = Math.max(0, BUDGET - protTarget) / Math.max(1, otherTris);
const squeezeFor = key => PROTECT.has(key) ? protSqueeze : otherSqueeze;

/* A lumpy scanned or generated body: Taubin smoothing (a shrink pass then an inflate pass, so the
   car keeps its size) over the surface with UV-seam copies of a vertex moved together, open edges
   held still. Normals are then rebuilt from the smoothed faces, averaging only across creases
   under 89 degrees so only folded edges stay sharp. Past about 15 passes texture edges start to drag. */
function smoothPart(g, idx, iters) {
  const P = g.attributes.position, N = g.attributes.normal, n0 = P.count;
  const canon = new Int32Array(n0), seen = new Map(), rep = [];
  for (let i = 0; i < n0; i++) { const k = Math.round(P.getX(i) * 2e3) + ',' + Math.round(P.getY(i) * 2e3) + ',' + Math.round(P.getZ(i) * 2e3);
    let c = seen.get(k); if (c === undefined) { c = rep.length; seen.set(k, c); rep.push(i); } canon[i] = c; }
  const U = rep.length, nb = Array.from({ length: U }, () => new Set()), edges = new Map();
  for (let t = 0; t < idx.length; t += 3) { const v = [canon[idx[t]], canon[idx[t + 1]], canon[idx[t + 2]]];
    for (let j = 0; j < 3; j++) { const p = v[j], q = v[(j + 1) % 3]; nb[p].add(q); nb[q].add(p); const e = p < q ? p * U + q : q * U + p; edges.set(e, (edges.get(e) || 0) + 1); } }
  const lock = new Uint8Array(U); edges.forEach((n, e) => { if (n !== 2) { lock[Math.floor(e / U)] = 1; lock[e % U] = 1; } });
  let X = new Float64Array(U * 3); rep.forEach((i, c) => { X[c * 3] = P.getX(i); X[c * 3 + 1] = P.getY(i); X[c * 3 + 2] = P.getZ(i); });
  const step = f => { const Y = X.slice(); for (let c = 0; c < U; c++) { if (lock[c] || !nb[c].size) continue; const m = nb[c].size; let sx = 0, sy = 0, sz = 0;
    nb[c].forEach(q => { sx += X[q * 3]; sy += X[q * 3 + 1]; sz += X[q * 3 + 2]; });
    Y[c * 3] += f * (sx / m - X[c * 3]); Y[c * 3 + 1] += f * (sy / m - X[c * 3 + 1]); Y[c * 3 + 2] += f * (sz / m - X[c * 3 + 2]); } X = Y; };
  for (let k = 0; k < iters; k++) { step(0.5); step(-0.53); }
  for (let i = 0; i < n0; i++) { const c = canon[i]; P.setXYZ(i, X[c * 3], X[c * 3 + 1], X[c * 3 + 2]); }
  const fn = [], vf = Array.from({ length: U }, () => []), own = Array.from({ length: n0 }, () => new THREE.Vector3());
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), cs = Math.cos(89 * Math.PI / 180);
  for (let t = 0; t < idx.length; t += 3) { a.fromBufferAttribute(P, idx[t]); b.fromBufferAttribute(P, idx[t + 1]); d.fromBufferAttribute(P, idx[t + 2]);
    const n = b.sub(a).cross(d.sub(a)).clone(); fn.push(n); for (let j = 0; j < 3; j++) { vf[canon[idx[t + j]]].push(t / 3); own[idx[t + j]].add(n); } }
  for (let i = 0; i < n0; i++) { const o = own[i].clone().normalize(), s = new THREE.Vector3();
    vf[canon[i]].forEach(f => { if (fn[f].clone().normalize().dot(o) >= cs) s.add(fn[f]); });
    if (s.lengthSq() > 0) { s.normalize(); N.setXYZ(i, s.x, s.y, s.z); } }
}

const out = []; let total = 0; const rows = [];
for (const [k, geos] of Object.entries(buckets)) {
  const [group, key] = k.split('|');
  let g = BGU.mergeGeometries(geos, false);
  /* glTF and FBX exporters split a vertex at every normal and UV seam, so a body panel
     arrives as thousands of islands the simplifier cannot collapse across. Welding on
     position alone rejoins them; normals are rebuilt afterwards, which softens hard
     creases slightly but is the only way past the floor on some models. */
  if (WELD > 0 && !KEEP.has(key)) {   // kept parts are never welded: welding rebuilds their normals
    const keepUV = g.attributes.uv;
    g.deleteAttribute('normal'); if (keepUV) g.deleteAttribute('uv');
    g = BGU.mergeVertices(g, WELD);
    /* A face and its back-to-front copy share all three corners once welded: every edge then has four
       faces and nothing can collapse, and the two normals cancel. Keep the copy facing away from the
       part's centre (the outside of a body shell). */
    if (DEDUPE) { const I = g.index.array, P = g.attributes.position, c = new THREE.Box3().setFromBufferAttribute(P).getCenter(new THREE.Vector3()), keep = new Map();
      const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
      for (let t = 0; t < I.length; t += 3) { const k = [I[t], I[t+1], I[t+2]].sort((x, y) => x - y).join(',');
        a.fromBufferAttribute(P, I[t]); b.fromBufferAttribute(P, I[t+1]); d.fromBufferAttribute(P, I[t+2]);
        const m = a.clone().add(b).add(d).divideScalar(3), n = b.clone().sub(a).cross(d.clone().sub(a)), out = n.dot(m.sub(c));
        const o = keep.get(k); if (!o || out > o.out) keep.set(k, { t, out }); }
      const ni = []; for (const { t } of keep.values()) ni.push(I[t], I[t+1], I[t+2]);
      console.log(`  dedupe ${k}: ${I.length / 3} -> ${ni.length / 3}`); g.setIndex(ni); }
    g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  } else g = BGU.mergeVertices(g, 1e-4);
  let baked = false; if (CREASE > 0 && (KEEP.has(key) || NOSIMP)) { g = creaseSplit(g, CREASE); baked = true; }   // only parts kept whole: thinned ones get normals from their own faces in the game
  const pos = g.attributes.position; let idx = g.index.array; const before = idx.length / 3;
  const ratio = NOSIMP ? 1 : RATIO_SET[key] != null ? Math.min(1, RATIO_SET[key]) : KEEP.has(key) ? 1 : Math.min(1, (RATIO[key] ?? .7) * squeezeFor(key));
  if (ratio < 1) {
    const target = Math.max(60, Math.floor(idx.length * ratio / 3) * 3);
    /* Dense wheels arrive as thousands of disconnected shells and stall well above the
       target, because a topology-preserving pass cannot collapse across a shell border.
       A looser error budget on the non-silhouette parts buys back what it can; coarser
       welding was tried and made it worse by leaving degenerate triangles behind. */
    /* A malformed part - degenerate triangles, or indices past the vertex array -
       makes the simplifier assert. Keep it at full detail rather than losing the car. */
    try {
      let tgt = target, err = LOOSE ? 0.08 : NOLOCK ? MAXERR : PROTECT.has(key) ? 0.02 : 0.06;
      if (MAXDEV > 0 && PROTECT.has(key)) { tgt = Math.max(60, Math.floor(idx.length * 0.02 / 3) * 3); const bb = new THREE.Box3().setFromBufferAttribute(pos), sz = bb.getSize(new THREE.Vector3()); err = Math.min(err, MAXDEV / Math.max(sz.x, sz.y, sz.z, 1e-3)); }
      idx = MeshoptSimplifier.simplify(new Uint32Array(idx), pos.array, 3, tgt, err, LOOSE || NOLOCK ? [] : ['LockBorder'])[0];
    } catch (e) { console.log('  note: could not simplify', k, '-', e.message); }
  }
  if (SMOOTH > 0 && key === 'paint') smoothPart(g, idx, SMOOTH);
  const remap = new Map(), np = [], nn = [], nu = [], ni = [];
  const nor = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < idx.length; i++) { const v = idx[i]; let r = remap.get(v);
    if (r === undefined) { r = np.length / 3; remap.set(v, r);
      np.push(pos.getX(v), pos.getY(v), pos.getZ(v)); nn.push(nor.getX(v), nor.getY(v), nor.getZ(v)); nu.push(uv.getX(v), uv.getY(v)); }
    ni.push(r); }
  const tris = ni.length / 3; total += tris; rows.push([group, key, before, tris]);
  out.push({ group, key, np, nn, nu, ni, tris, nt: baked });
}
rows.sort((a, b) => b[3] - a[3]).forEach(r => console.log(String(r[3]).padStart(7), r[0].padEnd(5), r[1].padEnd(11), '(from', r[2] + ')'));
console.log('total tris', total, '| pivots', JSON.stringify(pivots));
const bb = new THREE.Box3(); out.filter(p => p.group === 'body').forEach(p => { for (let i = 0; i < p.np.length; i += 3) bb.expandByPoint(new THREE.Vector3(p.np[i], p.np[i + 1], p.np[i + 2])); });
const size = bb.getSize(new THREE.Vector3());
const wbNow = pivots.FL && pivots.RL ? Math.abs(pivots.FL[2] - pivots.RL[2]) : null;
console.log('body size L/W/H', size.z.toFixed(2), size.x.toFixed(2), size.y.toFixed(2),
  '| wheelbase', wbNow ? wbNow.toFixed(2) : '?');
if (CAR && REAL[CAR]) {
  const [L, W, H, WB] = REAL[CAR];
  console.log(`paste on the ${CAR} entry:  model:'${ID}', dims:[${L},${W},${H},${WB}],`);
  const warn = [];
  if (wbNow && Math.abs(wbNow - WB) > 0.06) warn.push(`wheelbase off by ${(wbNow - WB).toFixed(2)} m`);
  if (Math.abs(size.x - W) > 0.25) warn.push(`width off by ${(size.x - W).toFixed(2)} m`);
  if (Math.abs(size.y - H) > 0.25) warn.push(`height off by ${(size.y - H).toFixed(2)} m`);
  if (warn.length) console.log('check:', warn.join('; '), '(mirrors and wings widen the box, some of this is normal)');
}
if (has('report')) process.exit(0);

/* Quantize: position to 16-bit inside a per-part box, normal to 8-bit, uv to 16-bit fixed point.
   Roughly a quarter the size of raw floats with no visible difference at game scale. */
const chunks = []; let off = 0; const header = { parts: [], pivots };
const push = a => { const u8 = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); chunks.push(u8);
  const o = off; off += u8.byteLength; while (off % 4) { chunks.push(new Uint8Array(1)); off++; } return o; };
for (const p of out) {
  const n = p.np.length / 3, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const v = p.np[i * 3 + a]; mn[a] = Math.min(mn[a], v); mx[a] = Math.max(mx[a], v); }
  const P = new Int16Array(n * 3);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) P[i * 3 + a] = Math.round((p.np[i * 3 + a] - mn[a]) / Math.max(1e-6, mx[a] - mn[a]) * 65535 - 32768);
  const N = N16 ? new Int16Array(n * 3) : new Int8Array(n * 3); const NQ = N16 ? 32767 : 127;
  for (let i = 0; i < n; i++) { const x = p.nn[i * 3], y = p.nn[i * 3 + 1], z = p.nn[i * 3 + 2], l = Math.hypot(x, y, z) || 1;
    N[i * 3] = Math.round(x / l * NQ); N[i * 3 + 1] = Math.round(y / l * NQ); N[i * 3 + 2] = Math.round(z / l * NQ); }
  let kn = KEEP.has(p.key) && !(CREASE > 0);
  if (kn && N16) {   // faceted authored normals: let the game rebuild them
    const groups = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(p.np[i * 3] * 4e3) + ',' + Math.round(p.np[i * 3 + 1] * 4e3) + ',' + Math.round(p.np[i * 3 + 2] * 4e3);
      const gq = groups.get(k); if (gq) gq.push(i); else groups.set(k, [i]); }
    let soft = 0; const lo = Math.cos(2 * Math.PI / 180), hi = Math.cos(35 * Math.PI / 180);
    for (const gq of groups.values()) { if (gq.length < 2) continue; let s = false;
      for (let a = 0; a < gq.length && !s; a++) for (let b = a + 1; b < gq.length; b++) { const i = gq[a], j = gq[b];
        const d = (p.nn[i * 3] * p.nn[j * 3] + p.nn[i * 3 + 1] * p.nn[j * 3 + 1] + p.nn[i * 3 + 2] * p.nn[j * 3 + 2]) / ((Math.hypot(p.nn[i * 3], p.nn[i * 3 + 1], p.nn[i * 3 + 2]) || 1) * (Math.hypot(p.nn[j * 3], p.nn[j * 3 + 1], p.nn[j * 3 + 2]) || 1));
        if (d < lo && d > hi) { s = true; break; } }
      if (s) soft += gq.length; }
    if (soft / n > 0.2) { kn = false; console.log(`  ${p.group}|${p.key}: authored normals look faceted (${(soft / n * 100).toFixed(0)}% split), the game will rebuild them`); } }
  const U = new Int16Array(n * 2); for (let i = 0; i < n * 2; i++) U[i] = Math.round(Math.max(-8, Math.min(8, p.nu[i])) * 4096);
  const big = n > 65535, I = big ? new Uint32Array(p.ni) : new Uint16Array(p.ni);
  header.parts.push({ group: p.group, key: p.key, n, tris: p.tris, mn: mn.map(v => +v.toFixed(5)), mx: mx.map(v => +v.toFixed(5)), big, ...(kn ? { kn: 1 } : {}), ...(p.nt ? { nt: 1 } : {}), ...(N16 ? { n16: 1 } : {}),
    po: push(P), no: push(N), uo: push(U), io: push(I) });
}
const hj = Buffer.from(JSON.stringify(header));
const bin = Buffer.concat([Buffer.from(new Uint32Array([hj.length]).buffer), hj,
  ...(hj.length % 4 ? [Buffer.alloc(4 - hj.length % 4)] : []), ...chunks.map(c => Buffer.from(c))]);

const tex = {};
(arg('tex', '') || '').split(',').filter(Boolean).forEach(pair => {
  const [k, f] = pair.split('='); const file = path.resolve(path.dirname(IN), f);
  const mime = /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';
  tex[k] = `data:${mime};base64,` + fs.readFileSync(file).toString('base64');
});
const b64 = bin.toString('base64');
const js = `MODELS[${JSON.stringify(MKEY || ID)}]={tex:${JSON.stringify(tex)},data:"${b64}"};\n`;
fs.writeFileSync(OUT, js);
console.log('wrote', OUT, (js.length / 1e6).toFixed(2), 'MB  (binary', (bin.length / 1e6).toFixed(2), 'MB)');
if (js.length > 6e6 && !N16) console.log('WARNING: over 6 MB — lower --budget, the page must stay under 16 MB total');
