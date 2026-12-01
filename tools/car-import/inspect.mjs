#!/usr/bin/env node
/* List every mesh in a car model: node name, material name(s), triangle count and
   its bounding box (centre and size), after the same --scale/--rotx/--roty the
   importer would apply. Use it to decide --map / --drop / --wheel before importing.
     node inspect.mjs <model.fbx|.glb|.gltf|.obj> [--scale n] [--rotx deg] [--roty deg] [--filter regex] [--mats] */
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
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
const IN = argv[0];
if (!IN) { console.error('usage: inspect.mjs <model> [--scale n] [--rotx deg] [--roty deg] [--filter regex]'); process.exit(1); }
const SCALE = parseFloat(arg('scale', '1')), ROTX = parseFloat(arg('rotx', '0')), ROTY = parseFloat(arg('roty', '0'));
const FILTER = arg('filter') ? new RegExp(arg('filter'), 'i') : null;

async function load(file) {
  const ext = path.extname(file).toLowerCase(), buf = fs.readFileSync(file), dir = path.dirname(file) + '/';
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  if (ext === '.obj') return new OBJLoader().parse(buf.toString('utf8'));
  if (ext === '.fbx') return new FBXLoader().parse(ab, dir);
  const mgr = new THREE.LoadingManager();
  mgr.setURLModifier(u => { const p = path.resolve(dir, u.replace(/^.*[\\/]/, ''));
    return /\.bin$/i.test(u) && fs.existsSync(p) ? 'data:application/octet-stream;base64,' + fs.readFileSync(p).toString('base64') : u; });
  const r = await new Promise((res, rej) => ext === '.glb' ? new GLTFLoader(mgr).parse(ab, dir, res, rej) : new GLTFLoader(mgr).parse(buf.toString('utf8'), dir, res, rej));
  return r.scene;
}

let scene = await load(IN);
const wrap = new THREE.Group(); wrap.add(scene);
wrap.rotation.set(ROTX * Math.PI / 180, ROTY * Math.PI / 180, 0); wrap.scale.setScalar(SCALE);
wrap.updateMatrixWorld(true);
const rows = []; let total = 0;
wrap.traverse(o => {
  if (!o.isMesh) return;
  const mats = [].concat(o.material).map(m => m && m.name || '?').join('|');
  if (FILTER && !FILTER.test(o.name) && !FILTER.test(mats)) return;
  const g = o.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
  const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
  total += tris;
  rows.push([Math.round(tris), o.name, mats, c.toArray().map(v => v.toFixed(2)).join(','), s.toArray().map(v => v.toFixed(2)).join(',')]);
});
rows.sort((a, b) => b[0] - a[0]);
console.log('tris\tnode\tmaterial(s)\tcentre x,y,z\tsize x,y,z');
for (const r of rows) console.log(r.join('\t'));
if (argv.includes('--mats')) {   // one line per material: colour and texture, to tell paint from trim
  const seen = new Map();
  wrap.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m && !seen.has(m.name)) seen.set(m.name, m); }); });
  console.log('\nmaterial\tcolour\tmap');
  for (const [n, m] of seen) console.log(`${n}\t#${m.color ? m.color.getHexString() : '------'}\t${m.map ? (m.map.name || 'yes') : ''}`);
}
const all = new THREE.Box3().setFromObject(wrap), sz = all.getSize(new THREE.Vector3());
console.log(`meshes ${rows.length} | tris ${Math.round(total)} | overall size x,y,z ${sz.toArray().map(v => v.toFixed(2)).join(', ')}`);
