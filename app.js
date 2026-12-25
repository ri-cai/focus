
import { createStage } from './world3d.js';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'focus-v1';
const WORLDS = [['forest', 'Forest'], ['city', 'City'], ['car', 'Garage'], ['space', 'Space']];
const PART_MIN = { car: 25, space: 30 };   // focus minutes per car part or station module
const LEVELS = [0, 300, 900, 1800, 3600];   // total minutes for each unlock level
const fresh = () => ({ v: 1, sessions: [], forest: { items: [], seed: 1 }, city: { items: [], seed: 1 }, car: { model: 0, points: 0, colour: 0 }, space: { model: 0, points: 0 },
  done: { forests: [], cities: [], cars: [], stations: [] }, active: null, settings: { world: 'forest', minutes: 25, goal: 120, strict: false, noise: false, chime: true, awake: false } });
let S = (() => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.v === 1) { const f = fresh(); return { ...f, ...d, settings: { ...f.settings, ...d.settings }, done: { ...f.done, ...d.done } }; } } catch (e) { /* start fresh */ } return fresh(); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Couldn’t save on this device'); } };
let toastTimer = 0;
function toast(msg, ms = 2400) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms); }
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtMin = m => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);
const totalMin = () => S.sessions.filter(x => x.ok).reduce((t, x) => t + x.minutes, 0);
const level = () => LEVELS.filter(x => totalMin() >= x).length - 1;
const today = () => S.sessions.filter(x => x.ok && dayKey(x.end) === dayKey(Date.now())).reduce((t, x) => t + x.minutes, 0);
function streak() {
  const days = new Set(S.sessions.filter(x => x.ok).map(x => dayKey(x.end)));
  let n = 0, d = new Date(); if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const autumn = () => [8, 9, 10].includes(new Date().getMonth());
const hour = () => new Date().getHours();
/* ---------- what a session builds ---------- */
function preview(world, minutes) {
  const lv = level();
  if (world === 'forest') { const k = ART.treeKind(minutes, lv, 1); return `${minutes >= 90 && lv >= 3 ? 'a big tree' : ({ sapling: 'a sapling', bush: 'a bush', oak: 'an oak', pine: 'a pine', birch: 'a birch', blossom: 'a blossom tree' })[k]}`; }
  if (world === 'city') { const k = ART.buildingKind(minutes, lv, S.city.items.length, 1); return ({ house: 'a house', block: 'an apartment block', tower: 'an office tower', sky: 'a skyscraper', landmark: 'a landmark' })[k]; }
  const parts = minutes / PART_MIN[world], noun = world === 'car' ? 'car part' : 'station module';
  if (parts < 1) return `${parts >= 0.5 ? 'most' : 'part'} of a ${noun}`;
  const n = Math.round(parts * 10) / 10;
  return `${n} ${noun}${n === 1 ? '' : 's'}`;
}
function sceneHtml(world, opts = {}) {
  if (world === 'forest') return ART.forest(S.forest.items, { hour: hour(), autumn: autumn(), ...opts });
  if (world === 'city') return ART.city(S.city.items, { hour: hour(), ...opts });
  if (world === 'car') { const c = S.car, cm = ART.CARS[c.model % ART.CARS.length], built = Math.floor(c.points / PART_MIN.car); return ART.car(c.model, built, { colour: ART.PAINTS[c.colour % ART.PAINTS.length], progress: opts.progress != null ? opts.progress : (c.points % PART_MIN.car) / PART_MIN.car }); }
  const st = S.space, built = Math.floor(st.points / PART_MIN.space); return ART.station(st.model, built, { progress: opts.progress != null ? opts.progress : (st.points % PART_MIN.space) / PART_MIN.space });
}
function caption(world) {
  if (world === 'forest') return `Forest ${S.done.forests.length + 1} · ${S.forest.items.length} of ${ART.FOREST_SLOTS} trees`;
  if (world === 'city') return `City ${S.done.cities.length + 1} · ${S.city.items.length} of ${ART.CITY_SLOTS} buildings`;
  if (world === 'car') { const c = S.car, cm = ART.CARS[c.model % ART.CARS.length], built = Math.floor(c.points / PART_MIN.car), left = PART_MIN.car - c.points % PART_MIN.car; return `${cm.name} · ${built} of ${cm.parts} parts · next: ${ART.CAR_PARTS[built] || 'done'} (${left} min to go)`; }
  const st = S.space, sm = ART.STATIONS[st.model % ART.STATIONS.length], built = Math.floor(st.points / PART_MIN.space), left = PART_MIN.space - st.points % PART_MIN.space;
  return `${sm.name} · ${built} of ${sm.parts} modules · next: ${ART.STATION_PARTS[built] || 'done'} (${left} min to go)`;
}
// Add a finished (or failed) session to its world; returns what to say about it.
function reward(sess) {
  const w = sess.world, seed = (sess.start % 100000) + 1, lv = level();
  if (w === 'forest') {
    const kind = sess.ok ? ART.treeKind(sess.minutes, lv, seed) : 'dead';
    S.forest.items.push({ kind, seed, minutes: sess.minutes });
    let msg = sess.ok ? `You grew ${({ sapling: 'a sapling', bush: 'a bush', oak: 'an oak', pine: 'a pine', birch: 'a birch', blossom: 'a blossom tree' })[kind]}` : 'Your tree withered';
    if (S.forest.items.length >= ART.FOREST_SLOTS) { S.done.forests.push({ items: S.forest.items, at: Date.now() }); S.forest = { items: [], seed: S.forest.seed + 1 }; msg += '. Forest complete! A new one starts next time.'; }
    return msg;
  }
  if (w === 'city') {
    const kind = sess.ok ? ART.buildingKind(sess.minutes, lv, S.city.items.length, seed) : 'lot';
    const lm = S.city.items.filter(x => x.kind === 'landmark').length;
    S.city.items.push({ kind, seed, minutes: sess.minutes, lm });
    let msg = sess.ok ? `${({ house: 'A house', block: 'An apartment block', tower: 'An office tower', sky: 'A skyscraper', landmark: 'A landmark' })[kind]} went up` : 'Building stopped: an empty lot';
    if (S.city.items.length >= ART.CITY_SLOTS) { S.done.cities.push({ items: S.city.items, at: Date.now() }); S.city = { items: [], seed: S.city.seed + 1 }; msg += '. City complete!'; }
    return msg;
  }
  if (!sess.ok) return w === 'car' ? 'No progress on the car this time' : 'No progress on the station this time';
  const box = w === 'car' ? S.car : S.space, per = PART_MIN[w], list = w === 'car' ? ART.CARS : ART.STATIONS, names = w === 'car' ? ART.CAR_PARTS : ART.STATION_PARTS;
  const before = Math.floor(box.points / per); box.points += sess.minutes;
  const model = list[box.model % list.length], after = Math.min(model.parts, Math.floor(box.points / per));
  const gained = names.slice(before, after);
  let msg = gained.length ? `Added: ${gained.join(', ')}` : `${Math.round((box.points % per) / per * 100)}% of the ${names[before] ? names[before].toLowerCase() : 'next part'}`;
  if (box.points >= model.parts * per) {
    if (w === 'car') { S.done.cars.push({ model: box.model, colour: box.colour, at: Date.now() }); msg = `Your ${model.name.toLowerCase()} is finished! It’s parked in your garage.`; S.car = { model: box.model + 1, points: box.points - model.parts * per, colour: Math.floor(Math.random() * Math.min(ART.PAINTS.length, 4 + 2 * lv)) }; }
    else { S.done.stations.push({ model: box.model, at: Date.now() }); msg = `Your ${model.name.toLowerCase()} is complete!`; S.space = { model: box.model + 1, points: box.points - model.parts * per }; }
  }
  return msg;
}
/* ---------- sound: brown noise while focusing, and a chime at the end ---------- */
const AUDIO = (() => {
  let ctx = null, noise = null;
  const get = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
  function startNoise() {
    const c = get(); if (!c || noise) return;
    const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = buf; src.loop = true; g.gain.value = 0.0001; src.connect(g); g.connect(c.destination); src.start();
    g.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 1.5); noise = { src, g };
  }
  function stopNoise() { if (!noise || !ctx) return; const n = noise; noise = null; n.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8); setTimeout(() => { try { n.src.stop(); } catch (e) { /* stopped */ } }, 900); }
  function chime() {
    const c = get(); if (!c) return;
    [[659.25, 0], [880, 0.18], [1318.5, 0.36]].forEach(([f, t]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, c.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + 1.2); o.connect(g); g.connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + 1.3); });
  }
  return { startNoise, stopNoise, chime, playing: () => !!noise, unlock: get };
})();
/* ---------- keeping the screen on ---------- */
let wake = null;
async function holdScreen(on) {
  try {
    if (on && 'wakeLock' in navigator && !wake && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    if (!on && wake) { await wake.release(); wake = null; }
  } catch (e) { wake = null; }
}
/* ---------- the 3D stage ---------- */
let stage = null, stageKey = '';
try { stage = createStage($('#world')); } catch (e) { stage = null; document.body.classList.add('flat'); }
const paintOf = () => ART.PAINTS[S.car.colour % ART.PAINTS.length];
function stageArgs(world, extra = {}) {
  const per = PART_MIN[world];
  const box = world === 'car' ? S.car : world === 'space' ? S.space : null;
  const pts = box ? box.points + (extra.addMinutes || 0) : 0;
  return {
    items: world === 'forest' ? S.forest.items : world === 'city' ? S.city.items : [],
    opts: { hour: hour(), autumn: autumn(), keepCamera: !!extra.keepCamera, pop: extra.pop, growing: extra.growing || null,
      garage: { model: S.car.model, built: Math.floor((world === 'car' ? pts : S.car.points) / PART_MIN.car), colour: paintOf(), progress: world === 'car' ? (pts % per) / per : 0 },
      space: { model: S.space.model, built: Math.floor((world === 'space' ? pts : S.space.points) / PART_MIN.space), progress: world === 'space' ? (pts % per) / per : 0 } },
  };
}
// Show a world in 3D (or the flat drawing if this device has no 3D); only rebuilds when something changed.
function showWorld(world, extra = {}, key = '') {
  const k = key || `${world}|${hour()}|${S.forest.items.length}|${S.city.items.length}|${S.car.model}:${S.car.points}|${S.space.model}:${S.space.points}|${extra.pop ?? ''}`;
  if (k === stageKey && !extra.force) return;
  stageKey = k;
  if (stage) { const a = stageArgs(world, extra); stage.show(world, a.items, a.opts); }
  else { const f = $('#flat'); if (f) f.innerHTML = sceneHtml(world); }
}
function syncStage() {
  if (view.viewing) return;
  if (S.active) return;   // the focus loop keeps the growing world up to date
  const w = view.result ? view.result.world : S.settings.world;
  showWorld(w, view.result && view.result.pop != null ? { pop: view.result.pop } : {});
  if (stage) stage.spin(!document.hidden);
}
/* ---------- focusing ---------- */
let tick = 0, view = { result: null, brk: null, holding: 0 };
function startSession() {
  const m = S.settings.minutes, now = Date.now();
  S.active = { world: S.settings.world, minutes: m, start: now, end: now + m * 60000, tag: S.settings.tag || '', strict: S.settings.strict, seed: now % 100000 + 1, hiddenAt: 0 };
  save(); AUDIO.unlock(); if (S.settings.noise) AUDIO.startNoise();
  holdScreen(S.active.strict || S.settings.awake); stageKey = ''; growFrame(true); render(); loop();
}
function loop() { clearInterval(tick); tick = setInterval(() => { if (!S.active) { clearInterval(tick); return; } if (Date.now() >= S.active.end) finish(true); else { paintFocus(); growFrame(false); } }, 250); }
// keep the 3D piece growing with the timer: trees and buildings smoothly, car parts and modules in small steps
let lastGrow = -1;
function growFrame(first) {
  const a = S.active; if (!a) return;
  const p = Math.min(1, (Date.now() - a.start) / (a.end - a.start)), lv = level();
  if (a.world === 'forest' || a.world === 'city') {
    if (first || stageKey.indexOf('grow|') !== 0) {
      const growing = a.world === 'forest' ? { kind: ART.treeKind(a.minutes, lv, a.seed), seed: a.seed, p } : { kind: ART.buildingKind(a.minutes, lv, S.city.items.length, a.seed), seed: a.seed, minutes: a.minutes, p, lm: S.city.items.filter(x => x.kind === 'landmark').length };
      showWorld(a.world, { growing }, 'grow|' + a.world + '|' + a.start);
      if (stage) stage.spin(false);
    }
    if (stage && (first || Math.abs(p - lastGrow) >= 0.004)) { lastGrow = p; stage.setGrow(p); }
    return;
  }
  const per = PART_MIN[a.world], box = a.world === 'car' ? S.car : S.space, pts = box.points + a.minutes * p, built = Math.floor(pts / per);
  const key = 'grow|' + a.world + '|' + a.start + '|' + built;
  if (first || stageKey !== key) { showWorld(a.world, { addMinutes: a.minutes * p, keepCamera: !first }, key); if (stage) stage.spin(false); lastGrow = p; return; }
  if (stage && Math.abs(p - lastGrow) >= 0.02) { lastGrow = p; stage.setGrow((pts % per) / per); }
}
function finish(ok, why) {
  const a = S.active; if (!a) return;
  clearInterval(tick); AUDIO.stopNoise(); holdScreen(false);
  const minutes = ok ? a.minutes : Math.max(0, Math.floor((Math.min(Date.now(), a.end) - a.start) / 60000));
  const sess = { world: a.world, minutes: ok ? a.minutes : minutes, planned: a.minutes, start: a.start, end: ok ? a.end : Date.now(), ok, tag: a.tag, why: why || '' };
  S.active = null;
  const msg = reward({ ...sess, minutes: ok ? a.minutes : minutes });
  S.sessions.push(sess); save();
  if (ok && S.settings.chime) AUDIO.chime();
  const pop = sess.world === 'forest' ? S.forest.items.length - 1 : sess.world === 'city' ? S.city.items.length - 1 : null;
  view.result = { ok, msg, world: sess.world, minutes: sess.minutes, why, pop: pop >= 0 ? pop : null };
  stageKey = ''; render();
}
function giveUp() { finish(false, 'You stopped early'); }
document.addEventListener('visibilitychange', () => {
  if (!S.active) return;
  if (document.hidden) { S.active.hiddenAt = Date.now(); save(); return; }
  const away = S.active.hiddenAt ? Date.now() - S.active.hiddenAt : 0; S.active.hiddenAt = 0; save();
  if (S.active.strict && away > 10000 && Date.now() < S.active.end) finish(false, 'You left Focus');
  else { holdScreen(S.active.strict || S.settings.awake); if (Date.now() >= S.active.end) finish(true); }
});
function paintFocus() {
  const a = S.active; if (!a) return;
  const left = Math.max(0, a.end - Date.now()), total = a.end - a.start, p = 1 - left / total;
  const t = $('#f-time'); if (t) t.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  const bar = $('#f-bar'); if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
  if (!stage) { const sc = $('#flat'), step = Math.floor(p * 40); if (sc && +sc.dataset.step !== step) { sc.dataset.step = step; sc.innerHTML = growingScene(a, p); } }
}
function growingScene(a, p) {
  const lv = level();
  if (a.world === 'forest') return ART.forest(S.forest.items, { hour: hour(), autumn: autumn(), growing: { kind: ART.treeKind(a.minutes, lv, a.seed), seed: a.seed, p } });
  if (a.world === 'city') return ART.city(S.city.items, { hour: hour(), growing: { kind: ART.buildingKind(a.minutes, lv, S.city.items.length, a.seed), seed: a.seed, minutes: a.minutes, p, lm: 0 } });
  const per = PART_MIN[a.world], box = a.world === 'car' ? S.car : S.space, pts = box.points + a.minutes * p, built = Math.floor(pts / per);
  return a.world === 'car' ? ART.car(box.model, built, { colour: ART.PAINTS[box.colour % ART.PAINTS.length], progress: (pts % per) / per }) : ART.station(box.model, built, { progress: (pts % per) / per });
}
/* ---------- screens ---------- */
const route = () => (['#stats', '#collection', '#settings'].includes(location.hash) ? location.hash.slice(1) : 'home');
const ICON = {
  stats: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
  collection: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
  settings: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  flame: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>',
};
function topBar(title, back) {
  return `<header class="topbar">${back ? `<a class="round glass" href="${back}" aria-label="Back">${ICON.back}</a>` : ''}<div class="pill glass"><b>${esc(title)}</b></div><span class="grow"></span>${back ? '' : `<a class="round glass" href="#stats" aria-label="Stats">${ICON.stats}</a><a class="round glass" href="#collection" aria-label="Collection">${ICON.collection}</a><a class="round glass" href="#settings" aria-label="Settings">${ICON.settings}</a>`}</header>`;
}
function homeHtml() {
  const st = S.settings, w = st.world, t = today(), goal = st.goal, ring = Math.min(1, t / goal), sk = streak();
  const tags = [...new Set(S.sessions.map(x => x.tag).filter(Boolean).reverse())].slice(0, 6);
  return `${topBar('Focus')}<div class="flat" id="flat" aria-hidden="true"></div>
    <section class="sheet glass" aria-label="Start focusing">
      <div class="seg worlds" role="group" aria-label="What to build">${WORLDS.map(([k, n]) => `<button data-act="world" data-v="${k}" aria-pressed="${w === k}">${n}</button>`).join('')}</div>
      <p class="cap">${esc(caption(w))}</p>
      <div class="today"><svg viewBox="0 0 36 36" class="mini-ring" aria-hidden="true"><circle cx="18" cy="18" r="15" class="track"/><circle cx="18" cy="18" r="15" class="fill" style="stroke-dashoffset:${Math.round(94.25 * (1 - ring) * 10) / 10}"/></svg>
        <span><b>${fmtMin(t)}</b> of ${fmtMin(goal)} today</span>${sk ? `<span class="streak">${ICON.flame}${sk} day${sk === 1 ? '' : 's'}</span>` : ''}</div>
      <div class="seg mins" role="group" aria-label="Minutes">${[15, 25, 45, 60, 90].map(m => `<button data-act="mins" data-v="${m}" aria-pressed="${st.minutes === m}">${m}</button>`).join('')}<button data-act="custom" aria-pressed="${![15, 25, 45, 60, 90].includes(st.minutes)}">${![15, 25, 45, 60, 90].includes(st.minutes) ? st.minutes : 'Other'}</button></div>
      ${view.custom ? `<div class="custom"><input type="range" id="custom" min="5" max="180" step="5" value="${st.minutes}" aria-label="Minutes"><output id="custom-out">${st.minutes} min</output></div>` : ''}
      <p class="will">${st.minutes} minutes builds <b>${esc(preview(w, st.minutes))}</b></p>
      <div class="tags">${['', ...tags].map(tg => `<button class="tag" data-act="tag" data-v="${esc(tg)}" aria-pressed="${(st.tag || '') === tg}">${tg ? esc(tg) : 'No label'}</button>`).join('')}<button class="tag" data-act="newtag">+ Label</button></div>
      <button class="btn primary big" data-act="start">Start focusing</button>
    </section>`;
}
function focusHtml() {
  const a = S.active;
  return `<header class="topbar center"><div class="pill glass"><span>${esc(WORLDS.find(x => x[0] === a.world)[1])}${a.tag ? ' · ' + esc(a.tag) : ''}</span>${a.strict ? '<span class="chip">Strict</span>' : ''}</div></header><div class="flat" id="flat" aria-hidden="true"></div>
    <section class="sheet glass focus-sheet" aria-label="Focusing">
      <div class="f-row"><b class="f-time" id="f-time" role="timer"></b><span class="will">Building <b>${esc(preview(a.world, a.minutes))}</b></span></div>
      <div class="f-bar"><i id="f-bar"></i></div>
      <div class="f-btns"><button class="btn" data-act="noise" aria-pressed="${AUDIO.playing()}">${AUDIO.playing() ? 'Sound on' : 'Sound off'}</button><button class="btn danger" data-act="giveup">${view.holding > Date.now() ? 'Tap again to give up' : 'Give up'}</button></div>
    </section>`;
}
function resultHtml() {
  const r = view.result;
  return `${topBar('Focus')}<div class="flat" id="flat" aria-hidden="true"></div><section class="sheet glass result-card ${r.ok ? 'ok' : 'bad'}"><h2>${r.ok ? `${fmtMin(r.minutes)} of focus` : esc(r.why || 'Stopped')}</h2><p>${esc(r.msg)}.</p>
    <div class="btn-row">${r.ok ? '<button class="btn" data-act="break" data-v="5">5-min break</button><button class="btn" data-act="break" data-v="15">15-min break</button>' : ''}<button class="btn primary" data-act="close">Done</button></div></section>`;
}
function breakHtml() {
  const b = view.brk, left = Math.max(0, b.end - Date.now());
  return `${topBar('Break')}<div class="flat" id="flat" aria-hidden="true"></div><section class="sheet glass"><div class="f-row"><b class="f-time" id="b-time">${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}</b><span class="will">Stretch, drink some water, look out of a window.</span></div><button class="btn primary" data-act="endbreak">Back to it</button></section>`;
}
function viewerHtml() {
  const v = view.viewing;
  return `<header class="topbar"><button class="round glass" data-act="endview" aria-label="Back">${ICON.back}</button><div class="pill glass"><b>${esc(v.name)}</b></div></header><div class="flat" id="flat" aria-hidden="true"></div>`;
}
function statsHtml() {
  const ok = S.sessions.filter(x => x.ok), tot = totalMin(), days = [];
  for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); const key = dayKey(d); days.push({ label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), m: ok.filter(x => dayKey(x.end) === key).reduce((t, x) => t + x.minutes, 0) }); }
  const max = Math.max(S.settings.goal, ...days.map(d => d.m));
  const byTag = {}; for (const x of ok) byTag[x.tag || 'No label'] = (byTag[x.tag || 'No label'] || 0) + x.minutes;
  let best = 0, run = 0, prev = null; for (const key of [...new Set(ok.map(x => dayKey(x.end)))].sort()) { const d = new Date(key); run = prev && (d - prev) / 864e5 === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  const lv = level(), next = LEVELS[lv + 1];
  return `${topBar('Stats', '#')}<div class="page glass">
    <div class="cards"><div class="card"><b>${fmtMin(tot)}</b><span>focused</span></div><div class="card"><b>${ok.length}</b><span>sessions</span></div><div class="card"><b>${streak()}</b><span>day streak</span></div><div class="card"><b>${best}</b><span>best streak</span></div></div>
    <section class="group"><h2>Last 7 days</h2><div class="bars">${days.map(d => `<div class="bar"><i style="height:${Math.round(d.m / max * 100)}%"></i><small>${d.label}</small><em>${d.m ? fmtMin(d.m) : ''}</em></div>`).join('')}<div class="goal-line" style="bottom:${Math.round(S.settings.goal / max * 100)}%"></div></div></section>
    <section class="group"><h2>Level ${lv + 1}</h2><p class="muted">${next ? `${fmtMin(next - tot)} more focus unlocks ${['autumn colours and more paint', 'birch trees and skyscrapers', 'blossom trees', 'every colour'][lv] || 'more'}.` : 'Everything unlocked.'}</p></section>
    ${Object.keys(byTag).length ? `<section class="group"><h2>By label</h2>${Object.entries(byTag).sort((a, b) => b[1] - a[1]).map(([k, m]) => `<div class="row"><span>${esc(k)}</span><b>${fmtMin(m)}</b></div>`).join('')}</section>` : ''}
    <section class="group"><h2>Recent</h2>${S.sessions.slice(-25).reverse().map(x => `<div class="row"><span>${new Date(x.end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${esc(WORLDS.find(w => w[0] === x.world)[1])}${x.tag ? ' · ' + esc(x.tag) : ''}</span><b class="${x.ok ? '' : 'bad'}">${x.ok ? fmtMin(x.minutes) : 'stopped'}</b></div>`).join('') || '<p class="muted">No sessions yet.</p>'}</section></div>`;
}
function collectionHtml() {
  const D = S.done, sec = (title, list) => `<section class="group"><h2>${title}</h2>${list}</section>`;
  const t = (kind, k, svg, name) => `<button class="thumb" data-act="view" data-kind="${kind}" data-k="${k}">${svg}<span>${esc(name)}</span></button>`;
  const cars = D.cars.map((c, k) => t('car', k, ART.car(c.model, 99, { colour: ART.PAINTS[c.colour % ART.PAINTS.length] }), ART.CARS[c.model % ART.CARS.length].name)).join('');
  const stations = D.stations.map((s, k) => t('space', k, ART.station(s.model, 99), ART.STATIONS[s.model % ART.STATIONS.length].name)).join('');
  return `${topBar('Collection', '#')}<div class="page glass"><p class="muted">Tap anything to see it in 3D.</p>
    ${sec('Forests', `<div class="thumbs">${D.forests.map((f, k) => t('forest', k, ART.forest(f.items, { hour: 12 }), `Forest ${k + 1}`)).join('')}${t('forest', -1, ART.forest(S.forest.items, { hour: 12 }), `Growing: ${S.forest.items.length} trees`)}</div>`)}
    ${sec('Cities', `<div class="thumbs">${D.cities.map((c, k) => t('city', k, ART.city(c.items, { hour: 21 }), `City ${k + 1}`)).join('')}${t('city', -1, ART.city(S.city.items, { hour: 12 }), `Building: ${S.city.items.length}`)}</div>`)}
    ${sec('Garage', cars ? `<div class="thumbs">${cars}</div>` : '<p class="muted">Finish a car and it parks here.</p>')}
    ${sec('Space', stations ? `<div class="thumbs">${stations}</div>` : '<p class="muted">Finish a station and it shows here.</p>')}</div>`;
}
function settingsHtml() {
  const st = S.settings, sw = (k, label, note) => `<label class="switch"><span><b>${label}</b>${note ? `<small>${note}</small>` : ''}</span><input type="checkbox" data-set="${k}"${st[k] ? ' checked' : ''}></label>`;
  return `${topBar('Settings', '#')}<div class="page glass">
    <section class="group"><h2>Daily goal</h2><div class="seg">${[60, 120, 180, 240].map(m => `<button data-act="goal" data-v="${m}" aria-pressed="${st.goal === m}">${fmtMin(m)}</button>`).join('')}</div></section>
    <section class="group"><h2>Focusing</h2>${sw('strict', 'Strict mode', 'Leave Focus for more than 10 seconds and the build fails. The screen stays on.')}${sw('awake', 'Keep the screen on', 'Even when not in strict mode.')}${sw('noise', 'Brown noise', 'A soft rumbling sound while you focus.')}${sw('chime', 'Chime at the end', '')}</section>
    <section class="group"><h2>Backup</h2><div class="btn-row"><button class="btn" data-act="export">Save a backup</button><button class="btn" data-act="import">Restore</button></div><input type="file" id="importfile" accept="application/json,.json" hidden></section>
    <section class="group"><h2>Start over</h2><button class="btn danger" data-act="reset">${view.resetArm > Date.now() ? 'Tap again to erase everything' : 'Erase everything'}</button></section>
    <p class="muted small">3D worlds drawn with three.js (MIT licence).</p></div>`;
}
function render() {
  const ui = $('#ui'), r = route();
  document.body.dataset.mode = S.active ? 'focus' : view.viewing ? 'view' : r !== 'home' && !view.result && !view.brk ? 'page' : 'home';
  if (S.active) ui.innerHTML = focusHtml();
  else if (view.viewing) ui.innerHTML = viewerHtml();
  else if (view.brk) ui.innerHTML = breakHtml();
  else if (view.result) ui.innerHTML = resultHtml();
  else ui.innerHTML = r === 'stats' ? statsHtml() : r === 'collection' ? collectionHtml() : r === 'settings' ? settingsHtml() : homeHtml();
  if (S.active) { paintFocus(); growFrame(false); } else syncStage();
  if (!stage) { const f = $('#flat'); if (f) f.innerHTML = S.active ? growingScene(S.active, Math.min(1, (Date.now() - S.active.start) / (S.active.end - S.active.start))) : sceneHtml(view.viewing ? view.viewing.kind : view.result ? view.result.world : S.settings.world); }
}
window.addEventListener('hashchange', () => { view.custom = false; render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.active) { stageKey = ''; syncStage(); } if (stage && document.hidden) stage.spin(false); });
$('#ui').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const act = b.dataset.act, st = S.settings;
  if (act === 'world') { st.world = b.dataset.v; save(); render(); }
  else if (act === 'mins') { st.minutes = +b.dataset.v; view.custom = false; save(); render(); }
  else if (act === 'custom') { view.custom = !view.custom; render(); }
  else if (act === 'tag') { st.tag = b.dataset.v; save(); render(); }
  else if (act === 'newtag') { const t = (prompt('Label for this session (like a module or project)') || '').trim().slice(0, 24); if (t) { st.tag = t; save(); render(); } }
  else if (act === 'start') startSession();
  else if (act === 'giveup') { if (view.holding > Date.now()) { view.holding = 0; giveUp(); } else { view.holding = Date.now() + 3000; render(); setTimeout(() => { if (S.active) render(); }, 3100); } }
  else if (act === 'noise') { if (AUDIO.playing()) { AUDIO.stopNoise(); st.noise = false; } else { AUDIO.startNoise(); st.noise = true; } save(); setTimeout(render, 50); }
  else if (act === 'close') { view.result = null; render(); }
  else if (act === 'break') { view.result = null; view.brk = { end: Date.now() + +b.dataset.v * 60000 }; render(); const bt = setInterval(() => { if (!view.brk) { clearInterval(bt); return; } const left = view.brk.end - Date.now(); if (left <= 0) { clearInterval(bt); view.brk = null; if (S.settings.chime) AUDIO.chime(); toast('Break over'); render(); return; } const el = $('#b-time'); if (el) el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; }, 500); }
  else if (act === 'endbreak') { view.brk = null; render(); }
  else if (act === 'view') {
    const kind = b.dataset.kind, k = +b.dataset.k, D = S.done; let name = '', items = [], opts = { hour: 12, autumn: autumn() };
    if (kind === 'forest') { items = k < 0 ? S.forest.items : D.forests[k].items; name = k < 0 ? 'Your forest' : `Forest ${k + 1}`; }
    else if (kind === 'city') { items = k < 0 ? S.city.items : D.cities[k].items; name = k < 0 ? 'Your city' : `City ${k + 1}`; opts.hour = 21; }
    else if (kind === 'car') { const c = D.cars[k]; opts.garage = { model: c.model, built: 99, colour: ART.PAINTS[c.colour % ART.PAINTS.length], progress: 0 }; name = ART.CARS[c.model % ART.CARS.length].name; }
    else { const s = D.stations[k]; opts.space = { model: s.model, built: 99, progress: 0 }; name = ART.STATIONS[s.model % ART.STATIONS.length].name; }
    view.viewing = { kind, name }; stageKey = 'view|' + kind + '|' + k;
    if (stage) { stage.show(kind, items, opts); stage.spin(true); }
    render();
  }
  else if (act === 'endview') { view.viewing = null; stageKey = ''; render(); }
  else if (act === 'goal') { st.goal = +b.dataset.v; save(); render(); }
  else if (act === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `focus-backup-${dayKey(Date.now())}.json`; document.body.appendChild(a); a.click(); a.remove(); toast('Backup saved'); }
  else if (act === 'import') $('#importfile').click();
  else if (act === 'reset') { if (view.resetArm > Date.now()) { S = fresh(); save(); view.resetArm = 0; toast('Erased'); location.hash = ''; render(); } else { view.resetArm = Date.now() + 3000; render(); } }
});
$('#ui').addEventListener('input', e => { if (e.target.id === 'custom') { S.settings.minutes = +e.target.value; $('#custom-out').textContent = `${S.settings.minutes} min`; const w = $('.will b'); if (w) w.textContent = preview(S.settings.world, S.settings.minutes); } });
$('#ui').addEventListener('change', e => {
  if (e.target.id === 'custom') { save(); render(); }
  if (e.target.dataset.set) { S.settings[e.target.dataset.set] = e.target.checked; save(); }
  if (e.target.id === 'importfile') {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    f.text().then(t => { const d = JSON.parse(t); if (!d || d.v !== 1 || !Array.isArray(d.sessions)) throw new Error('bad'); const fr = fresh(); S = { ...fr, ...d, settings: { ...fr.settings, ...d.settings }, done: { ...fr.done, ...d.done }, active: null }; save(); toast('Restored'); render(); }).catch(() => toast('That isn’t a Focus backup'));
  }
});
// coming back to an unfinished session (after the app was closed)
if (S.active) {
  if (Date.now() >= S.active.end) { const a = S.active; if (a.strict && a.hiddenAt && a.hiddenAt < a.end - 10000 && Date.now() - a.hiddenAt > 10000) finish(false, 'You left Focus'); else finish(true); }
  else if (S.active.strict && S.active.hiddenAt && Date.now() - S.active.hiddenAt > 10000) finish(false, 'You left Focus');
  else { S.active.hiddenAt = 0; save(); holdScreen(S.active.strict || S.settings.awake); render(); loop(); }
} else render();
window.__focus = { get S() { return S; }, reward, level, get stage() { return stage; }, get key() { return stageKey; } };   // lets the tests look inside
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
