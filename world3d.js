/* ---------- Focus in 3D: the forest, city, garage and space station, built from your sessions ---------- */
import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';

const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const MAT = new Map();
function dispose(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms) if (![...MAT.values()].includes(m)) { if (m.map && m.map.userData.copy) m.map.dispose(); if (m.emissiveMap && m.emissiveMap.userData.copy) m.emissiveMap.dispose(); m.dispose(); }
  });
}
function mat(color, o = {}) {   // shared materials, so hundreds of trees stay fast
  const key = color + JSON.stringify(o);
  if (!MAT.has(key)) MAT.set(key, new THREE.MeshStandardMaterial({ color, flatShading: o.flat !== false, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, emissive: o.emissive || 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.opacity, opacity: o.opacity ?? 1 }));
  return MAT.get(key);
}
function mesh(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
// time of day: sky colours, sun and how much light there is
function daylight(hour) {
  if (hour < 6 || hour >= 21) return { top: 0x0b1636, bottom: 0x2b3d70, sun: 0xb4c6ff, sunI: 1.0, amb: 0.6, night: true };
  if (hour < 8) return { top: 0x7fa7d9, bottom: 0xf7b58a, sun: 0xffc48a, sunI: 1.6, amb: 0.6, night: false };
  if (hour < 18) return { top: 0x5fa8e8, bottom: 0xd9eefa, sun: 0xfff3dc, sunI: 2.4, amb: 0.75, night: false };
  return { top: 0x5c5fa8, bottom: 0xf49b6b, sun: 0xffa66b, sunI: 1.5, amb: 0.55, night: false };
}
function skyTexture(top, bottom) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#' + top.toString(16).padStart(6, '0')); gr.addColorStop(1, '#' + bottom.toString(16).padStart(6, '0'));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function stars(n, radius, size = 0.6) {
  const r = rng(5), pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([radius * s * Math.cos(th), radius * Math.abs(u) * 0.9 + radius * 0.05, radius * s * Math.sin(th)], k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: true, transparent: true, opacity: 0.85 }));
}
/* ---------- trees ---------- */
const LEAF = ['#3E8E41', '#4A9B4E', '#2F7D44', '#5AA65C'], AUTUMN = ['#D9822B', '#C4532E', '#E3B23C', '#B8452E'];
function treeModel(kind, seed, autumn) {
  const r = rng(seed), g = new THREE.Group(), leaf = pick(r, autumn ? AUTUMN : LEAF), trunk = mat('#6B4A2B');
  const blob = (rad, x, y, z, col) => { const m = mesh(new THREE.IcosahedronGeometry(rad, 0), mat(col || leaf), x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); return m; };
  if (kind === 'dead') { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.1, 6), mat('#7A5A3A'), 0, 0.55, 0)); const b = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 5), mat('#7A5A3A'), 0.15, 0.8, 0); b.rotation.z = -0.8; g.add(b); const c = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 5), mat('#7A5A3A'), -0.12, 0.65, 0); c.rotation.z = 0.9; g.add(c); }
  else if (kind === 'sapling') { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.45, 5), trunk, 0, 0.22, 0)); g.add(blob(0.16, 0.08, 0.48, 0)); g.add(blob(0.13, -0.08, 0.42, 0.05)); }
  else if (kind === 'bush') { g.add(blob(0.36, 0, 0.3, 0)); g.add(blob(0.28, 0.28, 0.22, 0.1)); g.add(blob(0.26, -0.26, 0.2, -0.08)); }
  else if (kind === 'oak') { g.add(mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.9, 7), trunk, 0, 0.45, 0)); g.add(blob(0.5, 0, 1.15, 0)); g.add(blob(0.38, 0.35, 0.95, 0.1)); g.add(blob(0.36, -0.32, 0.98, -0.12)); g.add(blob(0.32, 0.05, 1.45, 0.05)); }
  else if (kind === 'pine') { const dk = autumn ? '#2E6B3A' : pick(r, ['#2E6B3A', '#285F35', '#356F3F']); g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.5, 6), trunk, 0, 0.25, 0)); [[0.62, 0.7, 0.55], [0.5, 0.62, 1.0], [0.36, 0.55, 1.4]].forEach(([rad, h, y]) => g.add(mesh(new THREE.ConeGeometry(rad, h, 7), mat(dk), 0, y, 0))); }
  else if (kind === 'birch') { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 7), mat('#EEE9DF'), 0, 0.65, 0)); for (let k = 0; k < 4; k++) g.add(mesh(new THREE.CylinderGeometry(0.081, 0.081, 0.04, 7), mat('#2B2B2B'), 0, 0.2 + k * 0.28, 0)); const m = mesh(new THREE.IcosahedronGeometry(0.45, 1), mat(autumn ? '#E3B23C' : '#7DBA55'), 0, 1.45, 0); m.scale.set(0.8, 1.15, 0.8); g.add(m); }
  else { g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.9, 7), trunk, 0, 0.45, 0)); [['#F4A9C4', 0, 1.2, 0, 0.55], ['#F7B9D0', 0.4, 1.0, 0.1, 0.42], ['#F29BBB', -0.38, 1.05, -0.1, 0.4], ['#F8C8DA', 0.05, 1.5, 0, 0.36]].forEach(([c, x, y, z, rad]) => g.add(blob(rad, x, y, z, c))); }
  const s = 0.85 + r() * 0.3; g.scale.setScalar(s); g.rotation.y = r() * Math.PI * 2;
  return g;
}
const FOREST_SPOTS = (() => {   // 32 places on the island, filled from the middle outwards
  const out = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * 1.15, z = j * 1.15; if (Math.hypot(x, z) < 4.3) out.push([x, z]); }
  out.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]) || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  return out.slice(0, 32).map(([x, z], k) => { const r = rng(k + 11); return [x + (r() - 0.5) * 0.35, z + (r() - 0.5) * 0.35]; });
})();
function forestScene(items, opts) {
  const root = new THREE.Group(), r = rng(3);
  const top = mesh(new THREE.CylinderGeometry(5.2, 5.0, 0.5, 14), mat(opts.night ? '#3E6B4A' : '#6FB27C'), 0, -0.25, 0);
  const soil = mesh(new THREE.CylinderGeometry(5.0, 4.4, 0.6, 14), mat('#8B6442'), 0, -0.8, 0);
  const rock = mesh(new THREE.ConeGeometry(4.4, 3.4, 14), mat('#6E5A48'), 0, -2.8, 0); rock.rotation.x = Math.PI;
  root.add(top, soil, rock);
  for (let k = 0; k < 14; k++) { const a = r() * Math.PI * 2, d = 4.2 + r() * 0.7, s = 0.15 + r() * 0.25; const st = mesh(new THREE.DodecahedronGeometry(s, 0), mat(pick(r, ['#9AA0A6', '#8A9096', '#B0B5BA'])), Math.cos(a) * d, s * 0.4, Math.sin(a) * d); st.rotation.set(r() * 3, r() * 3, r() * 3); root.add(st); }
  for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 4.8; const f = mesh(new THREE.ConeGeometry(0.05, 0.16, 4), mat(pick(r, ['#5AA65C', '#4E9A52', '#78B86B'])), Math.cos(a) * d, 0.08, Math.sin(a) * d); root.add(f); }
  for (let k = 0; k < 12; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 4.6; root.add(mesh(new THREE.IcosahedronGeometry(0.05, 0), mat(pick(r, ['#F2C14E', '#F28B82', '#FFFFFF', '#B39DDB'])), Math.cos(a) * d, 0.06, Math.sin(a) * d)); }
  if (opts.night) for (let k = 0; k < 18; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 4.5; root.add(mesh(new THREE.SphereGeometry(0.035, 6, 4), mat('#FFE58A', { emissive: 0xffd65a, ei: 2.5, flat: false }), Math.cos(a) * d, 0.4 + r() * 1.4, Math.sin(a) * d)); }
  items.forEach((it, k) => { const [x, z] = FOREST_SPOTS[k] || [0, 0]; const t = treeModel(it.kind, it.seed, opts.autumn); t.position.set(x, 0, z); t.userData.index = k; root.add(t); });
  let grow = null;
  if (opts.growing) { const [x, z] = FOREST_SPOTS[items.length] || [0, 0]; grow = treeModel(opts.growing.kind, opts.growing.seed, opts.autumn); grow.position.set(x, 0, z); root.add(grow); }
  return { root, grow, setGrow: p => { if (grow) grow.scale.setScalar(0.15 + 0.85 * p); }, radius: 5.8 };
}
/* ---------- city ---------- */
const TEX = new Map();
function windowTex(style, night, seed) {   // a building's windows, drawn once and shared
  const key = style + (night ? 'n' : 'd') + (seed % 4);
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), r = rng(seed % 4 + 7);
  const wall = { block: '#C9B8A6', tower: '#6C8EAD', sky: '#8FA9C2', house: '#E7C9A9' }[style] || '#C9B8A6';
  g.fillStyle = night ? '#000' : wall; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const lit = r() < 0.55; g.fillStyle = night ? (lit ? '#FFD46B' : '#000') : (style === 'tower' || style === 'sky' ? '#BFD6E8' : '#DDEBF5'); if (!night || lit) g.fillRect(4 + x * 15, 5 + y * 15, 10, 9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter;
  TEX.set(key, t); return t;
}
function building(it, night) {
  const g = new THREE.Group(), r = rng(it.seed), m = it.minutes || 25, kind = it.kind;
  if (kind === 'lot') { g.add(mesh(new THREE.BoxGeometry(1.5, 0.05, 1.5), mat('#8C7B6B'), 0, 0.03, 0)); const p = mesh(new THREE.ConeGeometry(0.35, 0.3, 6), mat('#A69582'), 0.3, 0.15, 0.2); g.add(p); return g; }
  if (kind === 'house') {
    const col = pick(r, ['#E7C9A9', '#D9A98C', '#C9D6E3', '#E8DFC9']);
    g.add(mesh(new THREE.BoxGeometry(1.2, 0.8, 1.1), mat(col), 0, 0.4, 0));
    const roof = mesh(new THREE.ConeGeometry(0.95, 0.6, 4), mat('#9A4B3C'), 0, 1.1, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
    g.add(mesh(new THREE.BoxGeometry(0.22, 0.4, 0.02), mat('#6B4A2B'), 0, 0.2, 0.56));
    for (const x of [-0.35, 0.35]) g.add(mesh(new THREE.BoxGeometry(0.22, 0.2, 0.02), mat(night ? '#FFD46B' : '#BFD6E8', night ? { emissive: 0xffc94a, ei: 1.4 } : {}), x, 0.5, 0.56));
    return g;
  }
  if (kind === 'landmark') {
    const lm = (it.lm || 0) % 3;
    if (lm === 0) { g.add(mesh(new THREE.BoxGeometry(0.7, 4.2, 0.7), mat('#B9A27E'), 0, 2.1, 0)); g.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), mat('#C9B28E'), 0, 4.5, 0)); const face = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.92, 16), mat('#FFF8E7', night ? { emissive: 0xfff2c0, ei: 1 } : {}), 0, 4.5, 0); face.rotation.x = Math.PI / 2; g.add(face); const sp = mesh(new THREE.ConeGeometry(0.62, 0.9, 4), mat('#5A6B7D'), 0, 5.3, 0); sp.rotation.y = Math.PI / 4; g.add(sp); }
    else if (lm === 1) { g.add(mesh(new THREE.BoxGeometry(1.7, 1.1, 1.3), mat('#E6DCCB'), 0, 0.55, 0)); const d = mesh(new THREE.SphereGeometry(0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7FA9B8', { flat: false, rough: 0.4, metal: 0.3 }), 0, 1.1, 0); g.add(d); for (const x of [-0.6, -0.2, 0.2, 0.6]) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 8), mat('#F2EADC'), x, 0.5, 0.7)); }
    else { const w = new THREE.Group(); w.add(mesh(new THREE.TorusGeometry(1.3, 0.05, 6, 24), mat('#C45B5B'))); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, sp = mesh(new THREE.BoxGeometry(0.03, 1.3, 0.03), mat('#C45B5B'), Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0); sp.rotation.z = a - Math.PI / 2; w.add(sp); w.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat(['#F2C14E', '#5DA9E9', '#E26D5C'][k % 3]), Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0)); } w.position.y = 1.55; g.add(w); for (const x of [-0.5, 0.5]) { const l = mesh(new THREE.BoxGeometry(0.08, 1.7, 0.08), mat('#8A4A4A'), x * 0.8, 0.8, 0); l.rotation.z = x > 0 ? 0.3 : -0.3; g.add(l); } }
    return g;
  }
  const h = kind === 'block' ? 1.2 + m * 0.035 : kind === 'tower' ? 2.2 + m * 0.04 : 4.2 + m * 0.03, w = kind === 'block' ? 1.4 : 1.2;
  const floors = Math.max(2, Math.round(h / 0.38)), tex = windowTex(kind, false, it.seed), ntex = windowTex(kind, true, it.seed);
  const side = new THREE.MeshStandardMaterial({ map: tex, roughness: kind === 'block' ? 0.9 : 0.35, metalness: kind === 'block' ? 0 : 0.25, emissive: night ? 0xffffff : 0x000000, emissiveMap: night ? ntex : null, emissiveIntensity: night ? 0.9 : 0 });
  side.map = tex.clone(); side.map.userData.copy = true; side.map.needsUpdate = true; side.map.repeat.set(1, floors / 4); if (night) { side.emissiveMap = ntex.clone(); side.emissiveMap.userData.copy = true; side.emissiveMap.needsUpdate = true; side.emissiveMap.repeat.set(1, floors / 4); }
  const roof = mat('#7D8794');
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [side, side, roof, roof, side, side]); box.position.y = h / 2; box.castShadow = box.receiveShadow = true; g.add(box);
  if (kind === 'sky') { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.06, 1.3, 6), mat('#5A6B7D'), 0, h + 0.65, 0)); g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat('#FF5A5A', { emissive: 0xff3030, ei: night ? 3 : 0.5 }), 0, h + 1.3, 0)); }
  if (kind === 'tower') g.add(mesh(new THREE.BoxGeometry(w * 0.7, 0.25, w * 0.7), mat('#8FA3B8'), 0, h + 0.12, 0));
  return g;
}
const CITY_SPOTS = (() => { const out = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i || j) out.push([i * 2.1, j * 2.1]); out.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]) || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); return out; })();
function roadsTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#5E646E'; g.fillRect(0, 0, 512, 512);
  const cell = 512 / 5.24;   // lots every 2.1 units on an 11-unit platform
  g.fillStyle = '#B8BEC6';
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.fillRect(256 + (i - 2) * cell - cell * 0.36, 256 + (j - 2) * cell - cell * 0.36, cell * 0.72, cell * 0.72);
  g.strokeStyle = '#F2D06B'; g.lineWidth = 2; g.setLineDash([10, 8]);
  for (let k = -2; k <= 3; k++) { const p = 256 + (k - 0.5) * cell; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let ROADS = null;
function cityScene(items, opts) {
  const root = new THREE.Group(), r = rng(9);
  ROADS = ROADS || roadsTex();
  root.add(mesh(new THREE.BoxGeometry(11, 0.5, 11), [mat('#8E97A3'), mat('#8E97A3'), new THREE.MeshStandardMaterial({ map: ROADS, roughness: 0.95 }), mat('#8E97A3'), mat('#8E97A3'), mat('#8E97A3')], 0, -0.25, 0));
  const base = mesh(new THREE.BoxGeometry(11, 1.6, 11), mat('#6E7783'), 0, -1.3, 0); root.add(base);
  // the plaza in the middle
  root.add(mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.15, 16), mat('#C9D3DD'), 0, 0.08, 0)); root.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 16), mat('#5DA9E9', { rough: 0.2, flat: false }), 0, 0.17, 0));
  for (const [x, z] of [[-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7]]) { const t = treeModel('oak', Math.round(x * 10 + z * 3 + 40), false); t.scale.setScalar(0.45); t.position.set(x, 0, z); root.add(t); }
  // street lights
  for (let k = -2; k <= 3; k++) for (const s of [-1, 1]) { const p = (k - 0.5) * 2.1; if (Math.abs(p) > 5.2) continue; root.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), mat('#4A5058'), p + 0.15, 0.25, s * 5.1)); root.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#FFF1C2', opts.night ? { emissive: 0xffe08a, ei: 3 } : {}), p + 0.15, 0.52, s * 5.1)); }
  // a few parked cars
  for (let k = 0; k < 7; k++) { const along = (r() - 0.5) * 9, lane = (Math.floor(r() * 5) - 2 + 0.5) * 2.1, horiz = r() < 0.5; const car = mesh(new THREE.BoxGeometry(0.42, 0.16, 0.2), mat(pick(r, ['#C0392B', '#2E6DB4', '#F1C40F', '#ECF0F1', '#27AE60'])), horiz ? along : lane, 0.08, horiz ? lane : along); car.rotation.y = horiz ? 0 : Math.PI / 2; root.add(car); }
  items.forEach((it, k) => { const [x, z] = CITY_SPOTS[k] || [0, 0]; const b = building(it, opts.night); b.position.set(x, 0, z); b.rotation.y = (it.seed % 4) * Math.PI / 2; b.userData.index = k; root.add(b); });
  let grow = null, crane = null;
  if (opts.growing) {
    const [x, z] = CITY_SPOTS[items.length] || [0, 0];
    grow = building({ ...opts.growing }, opts.night); grow.position.set(x, 0, z); root.add(grow);
    crane = new THREE.Group(); crane.add(mesh(new THREE.BoxGeometry(0.08, 4.6, 0.08), mat('#E0A030'), 0, 2.3, 0)); crane.add(mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), mat('#E0A030'), -0.7, 4.6, 0)); crane.add(mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3), mat('#5A6B7D'), 0.35, 4.5, 0)); crane.position.set(x + 0.85, 0, z + 0.85); root.add(crane);
  }
  return { root, setGrow: p => { if (grow) grow.scale.set(1, Math.max(0.04, p), 1); }, radius: 7.6 };
}
/* ---------- garage ---------- */
const CAR3D = [
  { name: 'Hatchback', parts: 8, body: [[40, 128], [60, 104], [150, 98], [178, 100], [222, 116], [250, 120], [254, 138], [40, 138]], roof: [[78, 104], [94, 82], [168, 80], [188, 100]] },
  { name: 'Saloon', parts: 9, body: [[34, 128], [56, 112], [128, 104], [196, 106], [244, 116], [262, 122], [264, 138], [34, 138]], roof: [[84, 106], [110, 84], [172, 84], [198, 106]] },
  { name: 'Sports car', parts: 10, body: [[30, 130], [52, 118], [120, 110], [200, 108], [250, 116], [272, 124], [272, 138], [30, 138]], roof: [[100, 110], [130, 92], [178, 92], [206, 110]], spoiler: true },
  { name: 'Pickup', parts: 10, body: [[30, 128], [36, 100], [116, 98], [126, 108], [270, 110], [272, 138], [30, 138]], roof: [[44, 100], [52, 76], [110, 76], [118, 100]] },
  { name: 'Race car', parts: 12, body: [[24, 132], [60, 120], [150, 116], [240, 116], [280, 124], [282, 138], [24, 138]], roof: [[128, 116], [146, 102], [170, 102], [184, 116]], spoiler: true, race: true },
];
const U = 55, X = p => (150 - p) / U, Y = p => (138 - p) / U;   // drawing units to metres; the car faces +x
function extrude(points, depth, material, bevel = 0.06) {
  const sh = new THREE.Shape(points.map(([px, py]) => new THREE.Vector2(X(px), Y(py))));
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4 });
  geo.translate(0, 0, -depth / 2); const m = new THREE.Mesh(geo, material); m.castShadow = m.receiveShadow = true; return m;
}
function carModel(model, built, colour, progress) {
  const c = CAR3D[model % CAR3D.length], g = new THREE.Group(), lift = 0.32;
  const paint = new THREE.MeshPhysicalMaterial({ color: built > 7 ? colour : '#B9BEC5', roughness: built > 11 ? 0.18 : 0.42, metalness: 0.35, clearcoat: built > 11 ? 1 : 0.3, clearcoatRoughness: 0.1 });
  const parts = [
    () => [mesh(new THREE.BoxGeometry(3.9, 0.12, 1.5), mat('#5E646C', { metal: 0.5, rough: 0.5 }), 0, 0.02, 0)],
    () => [-1.2, 1.15].flatMap(x => [-0.82, 0.82].flatMap(z => { const t = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.24, 20), mat('#1F2329', { flat: false, rough: 0.7 }), x, -0.02, z); t.rotation.x = Math.PI / 2; const rim = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 14), mat(c.race || built > 10 ? '#D7DBE0' : '#8A9099', { flat: false, metal: 0.8, rough: 0.3 }), x, -0.02, z); rim.rotation.x = Math.PI / 2; return [t, rim]; })),
    () => [mesh(new THREE.BoxGeometry(0.7, 0.3, 0.9), mat('#7F8790', { metal: 0.6, rough: 0.4 }), -1.25, 0.2, 0), (() => { const v = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 10), mat('#C0392B', { flat: false }), -1.25, 0.3, 0); v.rotation.x = Math.PI / 2; return v; })()],
    () => { const s1 = mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), mat('#3B3F46'), 0.25, 0.32, -0.35), s2 = s1.clone(); s2.position.z = 0.35; const wheel = mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 16), mat('#2B2F35'), -0.35, 0.62, -0.35); wheel.rotation.y = Math.PI / 2; return [s1, s2, wheel]; },
    () => [extrude(c.body, 1.55, paint)].concat(c.race ? [] : []),
    () => { const glass = new THREE.MeshPhysicalMaterial({ color: '#9fd0ea', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 }); return [extrude(c.roof, 1.35, glass, 0.04)]; },
    () => [mesh(new THREE.BoxGeometry(0.06, 0.12, 0.34), mat('#FFF3B0', { emissive: 0xfff0a0, ei: 2 }), X(258), 0.36, 0.5), mesh(new THREE.BoxGeometry(0.06, 0.12, 0.34), mat('#FFF3B0', { emissive: 0xfff0a0, ei: 2 }), X(258), 0.36, -0.5), mesh(new THREE.BoxGeometry(0.06, 0.1, 0.3), mat('#E74C3C', { emissive: 0xc0392b, ei: 1.5 }), X(30), 0.38, 0.55), mesh(new THREE.BoxGeometry(0.06, 0.1, 0.3), mat('#E74C3C', { emissive: 0xc0392b, ei: 1.5 }), X(30), 0.38, -0.55)],
    () => [],   // paint: the body colour changes
    () => [mesh(new THREE.BoxGeometry(0.22, 0.16, 1.7), mat('#2B2F35'), X(270), 0.1, 0), mesh(new THREE.BoxGeometry(0.22, 0.16, 1.7), mat('#2B2F35'), X(30), 0.1, 0)],
    () => (c.spoiler ? [mesh(new THREE.BoxGeometry(0.5, 0.06, 1.6), paint, X(42), 0.95, 0), mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), mat('#2B2F35'), X(42), 0.78, 0.45), mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), mat('#2B2F35'), X(42), 0.78, -0.45)] : []),
    () => { const t = document.createElement('canvas'); t.width = t.height = 64; const q = t.getContext('2d'); q.fillStyle = '#fff'; q.beginPath(); q.arc(32, 32, 30, 0, 7); q.fill(); q.fillStyle = '#1F2329'; q.font = 'bold 38px sans-serif'; q.textAlign = 'center'; q.fillText('7', 32, 46); const tx = new THREE.CanvasTexture(t); tx.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshStandardMaterial({ map: tx, transparent: true })); d.position.set(0, 0.42, 0.84); return [d]; },
    () => [],   // polish: a deeper shine on the paint
  ];
  for (let k = 0; k < Math.min(c.parts, parts.length); k++) {
    if (k > built) break;
    const objs = parts[k](); if (!objs.length) continue;
    const grp = new THREE.Group(); objs.forEach(o => grp.add(o));
    if (k === built) {   // the next part hovers as a faint ghost, then fades in and slides into place as you focus
      const pr = progress > 0 ? progress : 0;
      grp.position.y = (1 - pr) * 1.2;
      grp.traverse(o => { if (o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.18 + 0.72 * pr; } });
    }
    g.add(grp);
  }
  g.position.y = lift; return g;
}
function garageScene(items, opts) {
  const root = new THREE.Group();
  const floor = mesh(new THREE.CylinderGeometry(3.1, 3.25, 0.25, 48), new THREE.MeshPhysicalMaterial({ color: '#2B2F38', roughness: 0.25, metalness: 0.4, clearcoat: 1 }), 0, -0.13, 0); root.add(floor);
  const ring = mesh(new THREE.TorusGeometry(3.15, 0.035, 6, 64), mat('#E8A33D', { emissive: 0xe8a33d, ei: 0.8, flat: false }), 0, 0.0, 0); ring.rotation.x = Math.PI / 2; root.add(ring);
  root.add(mesh(new THREE.CylinderGeometry(30, 30, 0.1, 32), mat('#1A1D24', { rough: 0.9 }), 0, -0.3, 0));
  const g = opts.garage; let car = carModel(g.model, g.built, g.colour, g.progress); root.add(car);
  return { root, setGrow: p => { root.remove(car); dispose(car); car = carModel(g.model, g.built, g.colour, p); root.add(car); }, radius: 3.6, dark: true };
}
/* ---------- space ---------- */
function planetTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = rng(21);
  g.fillStyle = '#1F5FA8'; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 26; k++) { g.fillStyle = pick(r, ['#3F8F4E', '#6E9A45', '#A88B5A', '#4E8A55']); g.beginPath(); const x = r() * 512, y = 40 + r() * 176; for (let a = 0; a < 7; a++) { const ang = a / 7 * Math.PI * 2, rad = 14 + r() * 30; g.lineTo(x + Math.cos(ang) * rad * 1.6, y + Math.sin(ang) * rad); } g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.ellipse(r() * 512, r() * 256, 10 + r() * 40, 3 + r() * 7, r() * 0.5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function panelTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#21407A'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#9EB7D8'; g.lineWidth = 1; for (let k = 0; k <= 64; k += 8) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 64); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(64, k); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let PLANET = null, PANEL = null;
function stationModel(model, built, progress) {
  PANEL = PANEL || panelTex();
  const g = new THREE.Group(), white = mat('#D9DEE5', { metal: 0.3, rough: 0.5 }), grey = mat('#AEB6C0', { metal: 0.5, rough: 0.4 }), solar = new THREE.MeshStandardMaterial({ map: PANEL, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide });
  const cyl = (r, l, m, x = 0, y = 0, z = 0) => { const o = mesh(new THREE.CylinderGeometry(r, r, l, 20), m, x, y, z); o.rotation.z = Math.PI / 2; return o; };
  const wing = x => [mesh(new THREE.BoxGeometry(0.08, 0.08, 6.4), grey, x, 0, 0), mesh(new THREE.BoxGeometry(1.3, 0.03, 2.6), solar, x, 0, 1.75), mesh(new THREE.BoxGeometry(1.3, 0.03, 2.6), solar, x, 0, -1.75)];
  const parts = [
    () => [cyl(0.55, 2.4, white), mesh(new THREE.SphereGeometry(0.55, 20, 12), white, -1.2, 0, 0), mesh(new THREE.SphereGeometry(0.55, 20, 12), white, 1.2, 0, 0)],
    () => wing(-0.4),
    () => [cyl(0.5, 1.8, mat('#E3E7EC', { metal: 0.2, rough: 0.5 }), 2.4, 0, 0), ...[2.0, 2.4, 2.8].map(x => mesh(new THREE.SphereGeometry(0.06, 8, 6), mat('#FFD86B', { emissive: 0xffc94a, ei: 2 }), x, 0.2, 0.5))],
    () => [cyl(0.25, 0.6, grey, 3.6, 0, 0), (() => { const t = mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20), mat('#8D96A1'), 3.92, 0, 0); t.rotation.y = Math.PI / 2; return t; })()],
    () => [mesh(new THREE.BoxGeometry(0.9, 0.04, 1.6), mat('#EEF1F4'), 0, -1.2, 0), mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), grey, 0, -0.85, 0)],
    () => [mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), grey, 0, 0.95, 0), (() => { const d = mesh(new THREE.SphereGeometry(0.45, 20, 10, 0, Math.PI * 2, 0, Math.PI / 3), mat('#E3E7EC', { flat: false, metal: 0.3, rough: 0.3 }), 0, 1.6, 0); d.rotation.x = Math.PI; return d; })()],
    () => [(() => { const o = mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 20), mat('#D2D8DF', { metal: 0.3, rough: 0.5 }), 0, 0, 1.2); o.rotation.x = Math.PI / 2; return o; })()],
    () => { const a = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), mat('#E8A33D'), 1.4, 0.9, 0.4); a.rotation.z = -0.9; const b = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 8), mat('#E8A33D'), 2.2, 1.3, 0.4); b.rotation.z = 0.6; return [a, b, mesh(new THREE.SphereGeometry(0.09, 8, 6), grey, 1.85, 1.38, 0.4)]; },
    () => wing(4.4),
    () => [(() => { const t = mesh(new THREE.TorusGeometry(2.4, 0.16, 10, 48), mat('#C9D1DA', { flat: false, metal: 0.3, rough: 0.4 }), 1.2, 0, 0); t.rotation.y = Math.PI / 2; return t; })(), ...[0, 1, 2, 3].map(k => { const s = mesh(new THREE.BoxGeometry(0.06, 4.8, 0.06), grey, 1.2, 0, 0); s.rotation.x = k * Math.PI / 4; return s; })],
    () => [mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#A9D3EA', roughness: 0.05, transparent: true, opacity: 0.7 }), 2.4, 0.5, 0)],
    () => [-1.5, 0, 1.5, 3, 4.2].map((x, k) => mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(k % 2 ? '#FF5A5A' : '#7CFF9B', { emissive: k % 2 ? 0xff3030 : 0x50ff80, ei: 3 }), x, 0.62, 0)),
  ];
  const n = [8, 10, 12][model % 3];
  for (let k = 0; k < n; k++) {
    if (k > built) break;
    const grp = new THREE.Group(); parts[k]().forEach(o => grp.add(o));
    if (k === built) { const pr = progress > 0 ? progress : 0; grp.position.y = (1 - pr) * 2.5; grp.traverse(o => { if (o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.18 + 0.72 * pr; } }); }
    g.add(grp);
  }
  g.position.x = -1.2; return g;
}
function spaceScene(items, opts) {
  const root = new THREE.Group(); PLANET = PLANET || planetTex();
  const planet = new THREE.Mesh(new THREE.SphereGeometry(40, 64, 40), new THREE.MeshStandardMaterial({ map: PLANET, roughness: 0.9 })); planet.position.set(4, -52, -26); planet.rotation.z = 0.3; root.add(planet);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(41.2, 64, 40), new THREE.MeshBasicMaterial({ color: 0x6fb3ff, transparent: true, opacity: 0.18, side: THREE.BackSide })); glow.position.copy(planet.position); root.add(glow);
  root.add(stars(1600, 150, 0.9));
  const s = opts.space; let st = stationModel(s.model, s.built, s.progress); root.add(st);
  return { root, setGrow: p => { root.remove(st); dispose(st); st = stationModel(s.model, s.built, p); root.add(st); }, radius: 5.2, space: true };
}
/* ---------- the stage: renderer, camera, lights and controls ---------- */
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x445533, 0.7), sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(8, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(hemi, sun, sun.target);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 6, maxDistance: 34, minPolarAngle: 0.35, maxPolarAngle: 1.35, autoRotate: true, autoRotateSpeed: 0.35 });
  let world = null, extra = [], scheduled = false, last = 0, anim = null, touching = false;
  // draw only when something changes: the slow turn, a finger moving the camera, or the piece growing
  const want = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(frame); } };
  controls.addEventListener('change', want);
  controls.addEventListener('start', () => { touching = true; want(); });
  controls.addEventListener('end', () => { touching = false; want(); });
  function clear() { if (world) { scene.remove(world.root); dispose(world.root); } for (const e of extra) { scene.remove(e); dispose(e); } extra = []; world = null; if (scene.background && scene.background.isTexture) scene.background.dispose(); }
  function show(kind, items, opts = {}) {
    clear();
    const L = daylight(opts.hour ?? new Date().getHours());
    scene.background = skyTexture(L.top, L.bottom); scene.fog = new THREE.Fog(L.bottom, 30, 90);
    sun.color.setHex(L.sun); sun.intensity = L.sunI; hemi.intensity = L.amb;
    if (L.night && kind !== 'space' && kind !== 'car') { const s = stars(700, 120, 0.7); scene.add(s); extra.push(s); }
    const o = { ...opts, night: L.night };
    world = kind === 'city' ? cityScene(items, o) : kind === 'car' ? garageScene(items, o) : kind === 'space' ? spaceScene(items, o) : forestScene(items, o);
    if (world.dark) { scene.background = skyTexture(0x0e1016, 0x2a2e38); scene.fog = null; sun.color.setHex(0xffffff); sun.intensity = 2.6; hemi.intensity = 0.55; }
    if (world.space) { scene.background = new THREE.Color(0x02040c); scene.fog = null; sun.color.setHex(0xfff6e8); sun.intensity = 3; hemi.intensity = 0.25; }
    scene.add(world.root);
    if (opts.growing) world.setGrow(opts.growing.p);
    if (!opts.keepCamera) frame3(world.radius);
    if (opts.pop != null) popIn(world.root.children.find(c => c.userData && c.userData.index === opts.pop));
    want();
  }
  // keep the whole world in view on tall and wide screens, a little above the menu
  function frame3(R) {
    const aspect = camera.aspect || 1, vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const d = Math.max(R / Math.tan(vf / 2) * 1.05, R / Math.tan(hf / 2) * 0.98);
    const el = 0.5, az = 0.75, lift = aspect < 0.8 ? R * 0.42 : R * 0.12;   // on a phone the menu covers the bottom, so the world sits higher
    camera.position.set(Math.cos(el) * Math.sin(az) * d, Math.sin(el) * d - lift, Math.cos(el) * Math.cos(az) * d);
    controls.target.set(0, -lift, 0); controls.maxDistance = d * 1.8; controls.minDistance = d * 0.35; controls.update();
  }
  function popIn(obj) { if (!obj) return; const end = obj.scale.x, t0 = performance.now(); obj.scale.setScalar(0.01); anim = now => { const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3) * Math.cos(k * 6); obj.scale.setScalar(end * Math.max(0.01, e)); if (k >= 1) { obj.scale.setScalar(end); anim = null; } want(); }; }
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.7 ? 48 : 38; camera.updateProjectionMatrix(); want(); }
  function frame(now) {
    scheduled = false;
    if (controls.autoRotate && !touching && !anim && now - last < 1000 / 30 - 2) { want(); return; }   // the idle turn runs at 30 frames a second
    last = now;
    if (anim) anim(now);
    const moved = controls.update();
    renderer.render(scene, camera);
    if (controls.autoRotate || anim || moved || touching) want();
  }
  window.addEventListener('resize', resize); resize(); want();
  return {
    show, resize,
    setGrow(p) { if (world && world.setGrow) { world.setGrow(p); want(); } },
    spin(on) { controls.autoRotate = on; want(); },
    snapshot() { renderer.render(scene, camera); return canvas.toDataURL('image/jpeg', 0.85); },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
  };
}
