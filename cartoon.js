/* ---------- Focus: cartoon worlds drawn as SVG. Each scene is an 800 × 800 picture that fills the screen; the part that
   matters sits in the middle column (x 200–600) and the upper half, so it shows on phones (above the menu) and on wide
   screens alike. ---------- */
const CARTOON = (() => {
  const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  let uid = 0;
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const t = f < 0 ? 0 : 255, p = Math.abs(f); r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); };
  const ol = (fill, k = 0.38) => `fill="${fill}" stroke="${shade(fill, -k)}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;   // a cartoon outline: a darker shade of the fill
  const SKIES = { dawn: ['#7DA7E0', '#F9C49A', '#FFE3B3'], day: ['#58A8F0', '#9FD3FA', '#D8F1FF'], dusk: ['#4B4C9A', '#C8749B', '#F6A66E'], night: ['#0C1533', '#1E2C5C', '#33487D'] };
  const timeOf = h => (h < 6 || h >= 21 ? 'night' : h < 8 ? 'dawn' : h < 18 ? 'day' : 'dusk');
  const css = `<style>
    .cz-drift{animation:czdrift 60s linear infinite}.cz-drift2{animation:czdrift 90s linear infinite}
    @keyframes czdrift{from{transform:translateX(-900px)}to{transform:translateX(900px)}}
    .cz-sway{transform-box:fill-box;transform-origin:50% 100%;animation:czsway 5s ease-in-out infinite alternate}
    @keyframes czsway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
    .cz-tw{animation:cztw 3s ease-in-out infinite alternate}@keyframes cztw{from{opacity:.25}to{opacity:1}}
    .cz-blink{animation:czblink 1.6s steps(1) infinite}@keyframes czblink{50%{opacity:.15}}
    .cz-flame{transform-box:fill-box;transform-origin:100% 50%;animation:czflame .18s ease-in-out infinite alternate}@keyframes czflame{from{transform:scaleX(.8)}to{transform:scaleX(1.12)}}
    .cz-bob{animation:czbob 4s ease-in-out infinite alternate}@keyframes czbob{from{transform:translateY(-6px)}to{transform:translateY(6px)}}
    .cz-car{animation:czcar 14s linear infinite}.cz-car2{animation:czcar2 19s linear infinite}
    @keyframes czcar{from{transform:translateX(-120px)}to{transform:translateX(920px)}}@keyframes czcar2{from{transform:translateX(920px)}to{transform:translateX(-120px)}}
    .cz-fly{animation:czfly 26s linear infinite}@keyframes czfly{from{transform:translate(-80px,0)}to{transform:translate(880px,-40px)}}
    .cz-ff{animation:czff 4s ease-in-out infinite alternate}@keyframes czff{from{transform:translate(0,0);opacity:.3}to{transform:translate(8px,-10px);opacity:1}}
    @media (prefers-reduced-motion: reduce){[class^=cz-],[class*=" cz-"]{animation:none!important}}
  </style>`;
  // On a tall phone the menu covers the lower half, so the picture zooms in on the middle column and sits higher
  const wrap = (body, opts, defs = '', floor = '#000') => { const vb = opts.thumb ? '170 120 460 380' : opts.portrait ? '200 150 400 860' : '0 0 800 800', ar = opts.portrait && !opts.thumb ? 'xMidYMin slice' : 'xMidYMid slice'; return `<svg viewBox="${vb}" preserveAspectRatio="${ar}" xmlns="http://www.w3.org/2000/svg" role="img">${opts.thumb ? '' : css}<defs>${defs}</defs><rect x="0" y="780" width="800" height="500" fill="${floor}"/>${body}</svg>`; };
  const skyDefs = (id, t) => { const s = SKIES[t]; return `<linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset=".55" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/></linearGradient><radialGradient id="sun${id}"><stop offset="0" stop-color="#FFF6C9"/><stop offset=".45" stop-color="#FFE27A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>`; };
  const cloud = (x, y, s, o = 0.95) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="10" rx="62" ry="20" fill="#fff"/><circle cx="-28" cy="0" r="24" fill="#fff"/><circle cx="6" cy="-12" r="32" fill="#fff"/><circle cx="38" cy="2" r="22" fill="#fff"/><ellipse cx="0" cy="22" rx="58" ry="8" fill="#DCEBFA" opacity=".8"/></g>`;
  function skyLayer(id, t, opts) {
    let out = `<rect width="800" height="800" fill="url(#sk${id})"/>`;
    if (t === 'night') { const r = rng(4); for (let k = 0; k < 70; k++) out += `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 330).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="#fff" class="cz-tw" style="animation-delay:${(r() * 3).toFixed(1)}s"/>`; out += `<circle cx="560" cy="120" r="34" fill="#F4F1DE"/><circle cx="574" cy="110" r="30" fill="${SKIES.night[0]}" opacity=".9"/>`; }
    else { const sy = t === 'day' ? 110 : 230, sx = t === 'dawn' ? 250 : 560; out += `<circle cx="${sx}" cy="${sy}" r="110" fill="url(#sun${id})"/><circle cx="${sx}" cy="${sy}" r="38" fill="#FFE58A" stroke="#F7C948" stroke-width="3"/>`; if (!opts.thumb) out += `<g class="cz-drift">${cloud(260, 120, 0.9)}${cloud(620, 70, 0.7)}</g><g class="cz-drift2" style="animation-delay:-40s">${cloud(420, 190, 0.6, 0.85)}</g>`; }
    return out;
  }
  const hills = (cols, yBase) => `<path d="M0 ${yBase + 20} Q120 ${yBase - 60} 260 ${yBase} T520 ${yBase - 10} T800 ${yBase + 10} V800 H0Z" fill="${cols[0]}"/><path d="M0 ${yBase + 60} Q160 ${yBase} 330 ${yBase + 40} T640 ${yBase + 30} T800 ${yBase + 50} V800 H0Z" fill="${cols[1]}"/>`;
  /* ---------------- forest ---------------- */
  const FOREST_SPOTS = (() => {   // 32 spots in rows, smaller towards the back; filled from the middle of the front rows outwards
    const rows = [[300, 6], [338, 6], [378, 5], [420, 5], [462, 5], [505, 5]], out = [];
    rows.forEach(([y, n], ri) => { for (let k = 0; k < n; k++) { const span = 300 + ri * 22, x = 400 - span / 2 + (span * (k + 0.5)) / n + (ri % 2 ? 14 : -14); out.push([x, y]); } });
    return out.sort((a, b) => Math.abs(a[0] - 400) / 60 + (520 - a[1]) / 45 - (Math.abs(b[0] - 400) / 60 + (520 - b[1]) / 45));
  })();
  function plant(kind, seed, autumn, night) {
    const r = rng(seed), leafSet = autumn ? ['#E0892E', '#D4552F', '#E8B23A'] : ['#4FA84F', '#5DB85B', '#3E9A4A'], leaf = pick(r, leafSet), trunk = '#8A5A34';
    const canopy = inner => `<g class="cz-sway" style="animation-delay:-${(r() * 5).toFixed(1)}s">${inner}</g>`;
    const blob = (x, y, rr, c) => `<circle cx="${x}" cy="${y}" r="${rr}" ${ol(c)}/><circle cx="${x - rr * 0.35}" cy="${y - rr * 0.35}" r="${rr * 0.32}" fill="${shade(c, 0.25)}" opacity=".7"/>`;
    const trunkP = (w, h) => `<path d="M${-w / 2} 0 L${-w / 3} ${-h} L${w / 3} ${-h} L${w / 2} 0Z" ${ol(trunk, 0.4)}/>`;
    switch (kind) {
      case 'sapling': return `${trunkP(5, 22)}${canopy(blob(-6, -26, 9, leaf) + blob(6, -30, 10, leaf))}`;
      case 'bush': return canopy(blob(-14, -14, 15, leaf) + blob(12, -14, 14, leaf) + blob(0, -24, 16, shade(leaf, 0.08)));
      case 'oak': return `${trunkP(12, 46)}${canopy(blob(-22, -60, 22, leaf) + blob(22, -62, 22, leaf) + blob(0, -82, 27, shade(leaf, 0.06)) + blob(0, -54, 20, shade(leaf, -0.05)))}`;
      case 'pine': { const d = pick(r, ['#2F7A45', '#2C6E40', '#378A4E']); return `${trunkP(9, 18)}${canopy(`<path d="M-30 -16 L0 -58 L30 -16Z" ${ol(d)}/><path d="M-25 -42 L0 -82 L25 -42Z" ${ol(shade(d, 0.06))}/><path d="M-18 -66 L0 -102 L18 -66Z" ${ol(shade(d, 0.12))}/>`)}`; }
      case 'birch': return `<rect x="-5" y="-62" width="10" height="62" rx="3" ${ol('#F1EEE6', 0.3)}/>${[14, 28, 44].map(y => `<path d="M-5 ${-y} h5" stroke="#3A3A3A" stroke-width="2.4"/>`).join('')}${canopy(blob(-12, -70, 15, '#8CC152') + blob(12, -74, 14, '#7AB648') + blob(0, -88, 16, '#9ACD5A'))}`;
      case 'maple': { const c = autumn ? '#D4552F' : pick(r, ['#E0892E', '#D4552F', '#E8B23A']); return `${trunkP(12, 46)}${canopy(blob(-22, -60, 22, c) + blob(22, -60, 22, c) + blob(0, -82, 26, shade(c, 0.08)))}`; }
      case 'willow': return `${trunkP(13, 50)}${canopy(blob(0, -72, 30, '#7DB14E') + [-30, -18, -6, 6, 18, 30].map(x => `<path d="M${x} -66 q${x / 6} 30 ${x / 3} 52" stroke="#8DBE5B" stroke-width="7" fill="none" stroke-linecap="round"/>`).join(''))}`;
      case 'redwood': return `${trunkP(18, 74)}${canopy(`<path d="M-34 -50 L0 -96 L34 -50Z" ${ol('#2F6B3C')}/><path d="M-28 -80 L0 -124 L28 -80Z" ${ol('#357643')}/><path d="M-20 -108 L0 -146 L20 -108Z" ${ol('#3C824A')}/>`)}`;
      case 'flowers': { let s = `<ellipse cx="0" cy="0" rx="30" ry="9" ${ol('#8A5A34', 0.3)}/>`; for (let k = 0; k < 7; k++) { const x = -22 + k * 7.3, h = 12 + r() * 10, c = pick(r, ['#F28B82', '#F7D046', '#B39DDB', '#FFFFFF', '#F48FB1']); s += `<path d="M${x} -2 v${-h}" stroke="#4E9A52" stroke-width="2"/><circle cx="${x}" cy="${-h - 2}" r="4.2" ${ol(c, 0.3)}/><circle cx="${x}" cy="${-h - 2}" r="1.5" fill="#F7C948"/>`; } return s; }
      case 'mushrooms': return [[-14, 10, '#D93B30'], [4, 14, '#C9733A'], [18, 8, '#D93B30']].map(([x, h, c]) => `<rect x="${x - 3}" y="${-h}" width="6" height="${h}" rx="2" ${ol('#F4EBDD', 0.3)}/><path d="M${x - 10} ${-h} q10 -14 20 0Z" ${ol(c)}/><circle cx="${x - 3}" cy="${-h - 5}" r="1.6" fill="#fff"/><circle cx="${x + 4}" cy="${-h - 4}" r="1.3" fill="#fff"/>`).join('');
      case 'rocks': return `<path d="M-26 0 q-2 -18 14 -22 q14 -4 18 10 q12 -4 16 12Z" ${ol('#9AA3AD')}/><path d="M6 0 q4 -10 14 -8 q8 2 8 8Z" ${ol('#B0B8C0')}/>`;
      case 'pond': return `<ellipse cx="0" cy="-4" rx="46" ry="14" ${ol('#5BB4E5', 0.3)}/><ellipse cx="-12" cy="-7" rx="16" ry="4" fill="#BFE6FA" opacity=".8"/><ellipse cx="18" cy="-3" rx="7" ry="3" fill="#5DB85B"/><circle cx="20" cy="-6" r="2.4" fill="#F48FB1"/>`;
      case 'dead': return `<path d="M-4 0 L-3 -40 L3 -40 L4 0Z" ${ol('#8E7458')}/><path d="M0 -30 L14 -46 M0 -22 L-12 -36" stroke="#8E7458" stroke-width="3.5" stroke-linecap="round"/>`;
      default: return `${trunkP(12, 44)}${canopy(blob(-20, -58, 21, '#F4A9C4') + blob(20, -58, 20, '#F7B9D0') + blob(0, -78, 24, '#F8C8DA'))}`;   // blossom
    }
  }
  function forest(items, opts = {}) {
    const id = ++uid, t = timeOf(opts.hour ?? 12), night = t === 'night', r = rng(7);
    const g = night ? ['#2F5D44', '#3A6B4E', '#4A7D5B'] : t === 'dusk' ? ['#6E9A5A', '#7FAF63', '#8EC26C'] : ['#8CCB6E', '#7DBE5F', '#9AD57A'];
    let body = skyLayer(id, t, opts) + hills([shade(g[0], night ? 0 : 0.18), g[0]], 250);
    body += `<path d="M120 300 Q400 240 680 300 L760 560 Q400 600 40 560Z" ${ol(g[2], 0.25)}/>`;   // the meadow
    body += `<path d="M120 300 Q400 240 680 300 L700 330 Q400 280 100 330Z" fill="${shade(g[2], 0.15)}" opacity=".6"/>`;
    for (let k = 0; k < 90; k++) { const x = 120 + r() * 560, y = 300 + r() * 250; body += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-3 -8 M${x.toFixed(0)} ${y.toFixed(0)} l0 -10 M${x.toFixed(0)} ${y.toFixed(0)} l3 -8" stroke="${shade(g[2], -0.2)}" stroke-width="1.6" stroke-linecap="round"/>`; }
    if (!night) for (let k = 0; k < 24; k++) { const x = 140 + r() * 520, y = 310 + r() * 240; body += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.4" fill="${pick(r, ['#FFFFFF', '#F7D046', '#F28B82', '#B39DDB'])}"/>`; }
    const placed = items.map((it, k) => ({ it, k, p: FOREST_SPOTS[k] })).filter(x => x.p).sort((a, b) => a.p[1] - b.p[1]);
    for (const { it, k, p: [x, y] } of placed) { const s = 0.62 + ((y - 300) / 205) * 0.55; body += `<ellipse cx="${x}" cy="${y + 2}" rx="${24 * s}" ry="${6 * s}" fill="#000" opacity=".12"/><g transform="translate(${x} ${y}) scale(${s.toFixed(3)})" data-index="${k}">${plant(it.kind, it.seed, opts.autumn, night)}</g>`; }
    if (night && !opts.thumb) for (let k = 0; k < 14; k++) body += `<circle cx="${(160 + r() * 480).toFixed(0)}" cy="${(260 + r() * 260).toFixed(0)}" r="2.6" fill="#FFE58A" class="cz-ff" style="animation-delay:-${(r() * 4).toFixed(1)}s"/>`;
    if (!night && !opts.thumb) body += `<g class="cz-fly"><path d="M100 180 q6 -6 12 0 q6 -6 12 0" stroke="#3A3A3A" stroke-width="2" fill="none"/><path d="M130 196 q5 -5 10 0 q5 -5 10 0" stroke="#3A3A3A" stroke-width="2" fill="none"/></g>`;
    return wrap(body, opts, skyDefs(id, t), g[2]);
  }
  /* ---------------- city ---------------- */
  const CITY_SPOTS = (() => { const out = []; [[318, 8, 330], [404, 8, 360], [492, 8, 390]].forEach(([y, n, span]) => { for (let k = 0; k < n; k++) out.push([400 - span / 2 + (span * (k + 0.5)) / n, y]); }); return out.sort((a, b) => Math.abs(a[0] - 400) / 50 + (500 - a[1]) / 60 - (Math.abs(b[0] - 400) / 50 + (500 - b[1]) / 60)); })();
  function building(it, night) {
    const r = rng(it.seed), win = night ? '#FFD46B' : '#BFE0F5', winOff = night ? '#3A4A6A' : '#9CC3DE';
    const windows = (x0, y0, cols, rows, w, h, gx, gy) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${x0 + i * gx}" y="${y0 + j * gy}" width="${w}" height="${h}" rx="1.5" fill="${night && r() < 0.35 ? winOff : win}"/>`; return s; };
    switch (it.kind) {
      case 'lot': return `<rect x="-20" y="-4" width="40" height="4" ${ol('#B8A58E', 0.3)}/><path d="M-10 -4 l6 -10 l6 10Z" ${ol('#F2994A', 0.35)}/>`;
      case 'house': { const c = pick(r, ['#F4C99B', '#E8A57E', '#BFD7EA', '#F2E3B3']), aw = pick(r, ['#E74C3C', '#2E86DE', '#27AE60', '#F39C12']); return `<rect x="-20" y="-34" width="40" height="34" ${ol(c)}/><path d="M-24 -34 L0 -50 L24 -34Z" ${ol('#B5523B')}/><path d="M-22 -18 h44 v6 h-44Z" fill="${aw}"/><path d="M-22 -12 q5.5 6 11 0 q5.5 6 11 0 q5.5 6 11 0 q5.5 6 11 0" fill="${aw}" stroke="${shade(aw, -0.35)}" stroke-width="1.5"/><rect x="-6" y="-10" width="12" height="10" ${ol('#7A5134', 0.3)}/><rect x="-16" y="-30" width="10" height="9" rx="1" fill="${win}"/><rect x="6" y="-30" width="10" height="9" rx="1" fill="${win}"/>`; }
      case 'block': { const c = pick(r, ['#D9C3A5', '#C9B7A0', '#B7C5D3']); return `<rect x="-24" y="-70" width="48" height="70" ${ol(c)}/><rect x="-24" y="-74" width="48" height="6" ${ol(shade(c, -0.12))}/>${windows(-18, -64, 4, 6, 7, 6, 10, 10)}<rect x="-6" y="-12" width="12" height="12" fill="${shade(c, -0.35)}"/>`; }
      case 'tower': { const c = pick(r, ['#6E8FB5', '#5D7FA6', '#7C9CC0']); return `<rect x="-22" y="-120" width="44" height="120" ${ol(c)}/>${windows(-16, -112, 4, 11, 6, 7, 9, 10)}<rect x="-26" y="-124" width="52" height="6" ${ol(shade(c, -0.15))}/>`; }
      case 'sky': { const c = pick(r, ['#5C6F8C', '#4F6585', '#6A7E9C']); return `<path d="M-20 0 V-160 L0 -176 L20 -160 V0Z" ${ol(c)}/>${windows(-14, -152, 4, 15, 5, 6, 8, 10)}<path d="M0 -176 V-200" stroke="#9AA3AD" stroke-width="2.5"/><circle cx="0" cy="-202" r="3" fill="#FF5252" class="cz-blink"/>`; }
      case 'landmark': return `<rect x="-32" y="-46" width="64" height="46" ${ol('#EEE6D2')}/><path d="M-38 -46 h76 l-38 -18Z" ${ol('#DCCFAF')}/>${[-24, -12, 0, 12, 24].map(x => `<rect x="${x - 2.5}" y="-42" width="5" height="38" fill="#CFC1A0"/>`).join('')}<path d="M-14 -64 q14 -30 28 0Z" ${ol('#6FA8DC')}/><path d="M0 -94 v-12" stroke="#9AA3AD" stroke-width="2.5"/><path d="M0 -106 l12 4 -12 4Z" fill="#E74C3C"/>`;
      default: return '';
    }
  }
  function city(items, opts = {}) {
    const id = ++uid, t = timeOf(opts.hour ?? 12), night = t === 'night', r = rng(5);
    let body = skyLayer(id, t, opts);
    const far = night ? '#24305A' : t === 'dusk' ? '#8B7AA8' : '#A9C6E3';   // a hazy skyline behind
    let sk = ''; for (let x = 0; x < 800; x += 34) { const h = 60 + r() * 110; sk += `<rect x="${x}" y="${290 - h}" width="${30}" height="${h + 40}" fill="${far}"/>`; if (night) for (let j = 0; j < 5; j++) if (r() < 0.5) sk += `<rect x="${x + 6 + (j % 2) * 10}" y="${300 - h + 10 + j * 14}" width="5" height="5" fill="#FFD46B" opacity=".7"/>`; }
    body += sk;
    const grass = night ? '#2F5D44' : '#8CCB6E', pave = night ? '#5A6170' : '#C9CFD6', road = night ? '#2E323C' : '#4A4F5A';
    body += `<rect x="0" y="290" width="800" height="510" fill="${grass}"/><rect x="0" y="300" width="800" height="236" fill="${pave}"/>`;
    for (const y of [338, 424, 512]) body += `<rect x="0" y="${y}" width="800" height="22" fill="${road}"/><path d="M0 ${y + 11} H800" stroke="#F7D046" stroke-width="2" stroke-dasharray="14 12"/>`;
    const placed = items.map((it, k) => ({ it, k, p: CITY_SPOTS[k] })).filter(x => x.p).sort((a, b) => a.p[1] - b.p[1]);
    for (const { it, k, p: [x, y] } of placed) { const s = 0.62 + ((y - 318) / 174) * 0.42; body += `<ellipse cx="${x}" cy="${y + 1}" rx="${26 * s}" ry="${5 * s}" fill="#000" opacity=".14"/><g transform="translate(${x} ${y}) scale(${s.toFixed(3)})" data-index="${k}">${building(it, night)}</g>`; }
    if (!opts.thumb) { const car = (c, cls, y, d) => `<g class="${cls}" style="animation-delay:-${d}s"><g transform="translate(0 ${y})"><rect x="-16" y="-10" width="32" height="10" rx="4" ${ol(c)}/><path d="M-9 -10 l4 -7 h10 l4 7Z" ${ol(shade(c, 0.1))}/><circle cx="-9" cy="0" r="4" fill="#2B2B2B"/><circle cx="9" cy="0" r="4" fill="#2B2B2B"/>${night ? '<circle cx="16" cy="-6" r="2.5" fill="#FFF2A8"/>' : ''}</g></g>`; body += car('#E74C3C', 'cz-car', 532, 0) + car('#2E86DE', 'cz-car2', 446, 5) + car('#F39C12', 'cz-car', 360, 8); }
    body += `<rect x="0" y="536" width="800" height="300" fill="${grass}"/>`;
    for (const x of [140, 660]) body += `<g transform="translate(${x} 548)"><rect x="-3" y="-46" width="6" height="46" fill="#6B7380"/><circle cx="0" cy="-48" r="7" fill="${night ? '#FFE58A' : '#E8EDF2'}"/>${night ? '<circle cx="0" cy="-48" r="22" fill="#FFE58A" opacity=".18"/>' : ''}</g>`;
    return wrap(body, opts, skyDefs(id, t), night ? '#2F5D44' : '#8CCB6E');
  }
  /* ---------------- garage: your car, side view, part by part ---------------- */
  const BODIES = [   // side profiles (car faces right), x from -170 to 170, y up is negative
    'M-160 -20 L-150 -62 L-70 -70 L-30 -112 L60 -112 L110 -72 L160 -62 L168 -20Z',   // hatchback
    'M-168 -20 L-160 -60 L-80 -66 L-40 -108 L60 -108 L100 -68 L164 -60 L170 -20Z',    // saloon
    'M-168 -20 L-164 -52 L-60 -60 L-20 -92 L50 -92 L110 -58 L168 -48 L172 -20Z',      // sports car
    'M-170 -20 L-168 -70 L-20 -70 L-10 -116 L70 -116 L100 -74 L168 -66 L170 -20Z',    // pickup
    'M-172 -20 L-168 -44 L-50 -52 L-20 -84 L40 -84 L90 -50 L172 -40 L176 -20Z',       // race car
  ];
  function garage(model, built, opts = {}) {
    const id = ++uid, paint = opts.colour || '#C0392B', prof = BODIES[model % BODIES.length], has = k => built > k;
    let body = `<rect width="800" height="800" fill="#2B2F3A"/><rect x="0" y="0" width="800" height="440" fill="#394050"/>`;
    for (let x = 0; x < 800; x += 22) for (let y = 40; y < 300; y += 22) body += `<circle cx="${x + 11}" cy="${y}" r="2" fill="#2E3442"/>`;   // pegboard
    body += `<rect x="0" y="0" width="800" height="26" fill="#252A35"/>${[200, 400, 600].map(x => `<rect x="${x - 70}" y="30" width="140" height="10" rx="5" fill="#FFF3C9"/><path d="M${x - 70} 40 L${x - 160} 300 H${x + 160} L${x + 70} 40Z" fill="#FFF3C9" opacity=".05"/>`).join('')}`;
    body += `<g transform="translate(140 150)"><path d="M0 0 l12 40" stroke="#B0B8C0" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="0" r="8" fill="none" stroke="#B0B8C0" stroke-width="4"/></g><g transform="translate(190 150)"><rect x="-4" y="0" width="8" height="40" rx="2" fill="#E74C3C"/><rect x="-10" y="-6" width="20" height="10" rx="2" fill="#9AA3AD"/></g><g transform="translate(240 150)"><path d="M0 0 v36" stroke="#B0B8C0" stroke-width="5"/><path d="M-10 36 h20" stroke="#F39C12" stroke-width="8" stroke-linecap="round"/></g>`;
    body += `<rect x="560" y="110" width="170" height="10" fill="#8A6A45"/><rect x="560" y="190" width="170" height="10" fill="#8A6A45"/>${[['#E74C3C', 575, 82], ['#2E86DE', 620, 86], ['#F1C40F', 668, 80], ['#27AE60', 600, 162], ['#8E44AD', 655, 166]].map(([c, x, y]) => `<rect x="${x}" y="${y}" width="38" height="${120 - y + (y > 140 ? 80 : 0)}" rx="4" ${ol(c)}/>`).join('')}`;
    body += `<rect x="0" y="440" width="800" height="360" fill="#4A505E"/><path d="M0 440 H800" stroke="#5E6574" stroke-width="4"/>${[100, 300, 500, 700].map(x => `<path d="M${x} 440 L${x * 1.3 - 120} 800" stroke="#555C6B" stroke-width="2"/>`).join('')}`;
    for (let k = 0; k < 3; k++) body += `<ellipse cx="${640 + k * 6}" cy="${430 - k * 26}" rx="34" ry="13" ${ol('#2B2B2B', -0.3)}/>`;
    body += `<g transform="translate(400 440)"><rect x="-190" y="-8" width="380" height="16" rx="6" ${ol('#F39C12', 0.3)}/><rect x="-150" y="8" width="20" height="40" fill="#C98A00"/><rect x="130" y="8" width="20" height="40" fill="#C98A00"/></g>`;   // the lift
    let car = '';
    const w = (x) => `<g transform="translate(${x} -16)"><circle r="30" ${ol('#2B2B2B', -0.4)}/><circle r="15" ${ol('#BFC6CE', 0.3)}/><circle r="4" fill="#7F8790"/></g>`;
    if (!has(0)) car += `<path d="${prof}" fill="none" stroke="#7FB2FF" stroke-width="3" stroke-dasharray="10 8" opacity=".6"/>`;
    if (has(0)) car += `<rect x="-160" y="-30" width="330" height="12" rx="4" ${ol('#6F7782')}/><rect x="-120" y="-40" width="10" height="16" fill="#6F7782"/><rect x="110" y="-40" width="10" height="16" fill="#6F7782"/>`;
    if (has(2)) car += `<rect x="78" y="-64" width="58" height="34" rx="4" ${ol('#8F98A3')}/><path d="M86 -64 v-8 M98 -64 v-8 M110 -64 v-8 M122 -64 v-8" stroke="#C0392B" stroke-width="4"/>`;
    if (has(3)) car += `<path d="M-60 -32 v-40 h16 v26 h22 v14Z" ${ol('#3A3F48', -0.4)}/><circle cx="40" cy="-60" r="11" fill="none" stroke="#2B2B2B" stroke-width="4"/><path d="M40 -49 l-8 17" stroke="#2B2B2B" stroke-width="4"/>`;
    const painted = has(7), bodyFill = painted ? paint : '#B9BEC5';
    if (has(4)) car += `<path d="${prof}" ${ol(bodyFill, 0.4)}/>`;
    if (has(5)) car += `<path d="M-40 -66 L-20 -100 L50 -100 L80 -70Z" fill="#9FD3F5" stroke="${shade(bodyFill, -0.4)}" stroke-width="2.4" stroke-linejoin="round" opacity=".92"/><path d="M15 -100 V-66" stroke="${shade(bodyFill, -0.4)}" stroke-width="3"/><path d="M-50 -60 V-24 M80 -64 V-24" stroke="${shade(bodyFill, -0.3)}" stroke-width="2"/><rect x="10" y="-50" width="16" height="5" rx="2" fill="${shade(bodyFill, -0.35)}"/>`;
    if (has(6)) car += `<path d="M156 -56 l12 4 v10 l-14 -2Z" fill="#FFF2A8" stroke="#C9A227" stroke-width="2"/><rect x="-166" y="-52" width="10" height="12" rx="2" fill="#E74C3C"/>`;
    if (has(8)) car += `<rect x="150" y="-30" width="28" height="12" rx="5" ${ol('#5E646C')}/><rect x="-178" y="-30" width="26" height="12" rx="5" ${ol('#5E646C')}/>`;
    if (has(9)) car += `<path d="M-150 -62 L-170 -90 L-120 -90 L-110 -70" ${ol('#2B2B2B', -0.3)}/>`;
    if (has(10)) car += `<path d="M-150 -42 L160 -42 L160 -34 L-150 -34Z" fill="#fff" opacity=".85"/><circle cx="-10" cy="-48" r="14" fill="#fff"/><text x="-10" y="-43" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="14" fill="${paint}">${model + 1}</text>`;
    if (has(11)) car += `<path d="M-120 -66 Q0 -76 120 -64" stroke="#fff" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>${[[-90, -80], [60, -84], [130, -50]].map(([x, y]) => `<path d="M${x} ${y - 8} v16 M${x - 8} ${y} h16" stroke="#fff" stroke-width="2.5" class="cz-tw"/>`).join('')}`;
    if (has(1)) car += w(-110) + w(115);
    body += `<g transform="translate(400 412) scale(1.05)">${car}</g>`;
    return wrap(body, opts, '', '#4A505E');
  }
  /* ---------------- space: your spaceship, part by part ---------------- */
  const SHIP_PARTS = ['Frame', 'Hull', 'Cockpit', 'Wings', 'Engines', 'Tail fins', 'Thrusters', 'Solar panels', 'Antenna', 'Lights'];
  const SHIPS = [{ name: 'Shuttle', col: '#ECEFF3', trim: '#2E86DE', len: 1 }, { name: 'Explorer', col: '#F4F1EA', trim: '#E67E22', len: 1.12 }, { name: 'Cruiser', col: '#DDE3EA', trim: '#8E44AD', len: 1.24 }, { name: 'Starliner', col: '#FBFAF7', trim: '#C0392B', len: 1.36 }];
  function space(model, built, opts = {}) {
    const id = ++uid, S = SHIPS[model % SHIPS.length], has = k => built > k, r = rng(9);
    const defs = `<radialGradient id="nb1${id}" cx=".3" cy=".3" r=".5"><stop offset="0" stop-color="#7B4FD6" stop-opacity=".55"/><stop offset="1" stop-color="#7B4FD6" stop-opacity="0"/></radialGradient><radialGradient id="nb2${id}" cx=".75" cy=".55" r=".45"><stop offset="0" stop-color="#2E86DE" stop-opacity=".5"/><stop offset="1" stop-color="#2E86DE" stop-opacity="0"/></radialGradient><radialGradient id="pl${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7FC7F2"/><stop offset=".6" stop-color="#3A7BC8"/><stop offset="1" stop-color="#1E3D7A"/></radialGradient>`;
    let body = `<rect width="800" height="800" fill="#070B1E"/><rect width="800" height="800" fill="url(#nb1${id})"/><rect width="800" height="800" fill="url(#nb2${id})"/>`;
    for (let k = 0; k < 140; k++) body += `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 800).toFixed(0)}" r="${(0.6 + r() * 1.6).toFixed(1)}" fill="#fff" ${opts.thumb ? '' : `class="cz-tw" style="animation-delay:${(r() * 3).toFixed(1)}s"`}/>`;
    body += `<circle cx="170" cy="640" r="190" fill="url(#pl${id})"/><path d="M-40 660 Q170 560 400 640" stroke="#BFD9F5" stroke-width="10" fill="none" opacity=".5"/><ellipse cx="610" cy="150" rx="40" ry="40" fill="#E8B04A"/><ellipse cx="610" cy="150" rx="70" ry="16" fill="none" stroke="#F3D38A" stroke-width="5" transform="rotate(-18 610 150)"/>`;
    const L = 150 * S.len, body1 = S.col, trim = S.trim; let sh = '';
    if (!has(0)) sh += `<ellipse cx="0" cy="0" rx="${L}" ry="40" fill="none" stroke="#7FB2FF" stroke-width="3" stroke-dasharray="10 8" opacity=".6"/>`;
    if (has(7)) for (const y of [-1, 1]) sh += `<rect x="-30" y="${y * 52 - (y < 0 ? 6 : 0)}" width="8" height="${y * 30}" fill="#9AA3AD" transform="${y < 0 ? '' : ''}"/><rect x="-70" y="${y < 0 ? -112 : 82}" width="90" height="30" rx="3" ${ol('#2A4B8D', 0.4)}/>${[0, 1, 2].map(i => `<path d="M${-70 + 30 * (i + 1)} ${y < 0 ? -112 : 82} v30" stroke="#4E7BD0" stroke-width="2"/>`).join('')}`;
    if (has(3)) sh += `<path d="M-20 18 L-90 98 L-120 98 L-70 18Z" ${ol(trim)}/><path d="M-20 -18 L-90 -98 L-120 -98 L-70 -18Z" ${ol(shade(trim, -0.1))}/>`;
    if (has(0)) sh += `<path d="M${-L} -22 H${L * 0.8} M${-L} 22 H${L * 0.8}" stroke="#8A929C" stroke-width="5" stroke-linecap="round"/>${[-0.8, -0.4, 0, 0.4].map(f => `<path d="M${L * f} -22 V22" stroke="#8A929C" stroke-width="4"/>`).join('')}`;
    if (has(4)) for (const y of [-34, 34]) sh += `<rect x="${-L - 20}" y="${y - 13}" width="70" height="26" rx="10" ${ol('#6F7782')}/><rect x="${-L - 26}" y="${y - 10}" width="10" height="20" rx="3" fill="#3A3F48"/>`;
    if (has(6)) for (const y of [-34, 34]) sh += `<path d="M${-L - 26} ${y - 10} L${-L - 100} ${y} L${-L - 26} ${y + 10}Z" fill="#7FD4FF" class="cz-flame" opacity=".9"/><path d="M${-L - 26} ${y - 5} L${-L - 66} ${y} L${-L - 26} ${y + 5}Z" fill="#fff" class="cz-flame"/>`;
    if (has(1)) sh += `<path d="M${-L} -36 Q0 -48 ${L * 0.75} -26 Q${L * 1.1} 0 ${L * 0.75} 26 Q0 48 ${-L} 36Z" ${ol(body1, 0.35)}/><path d="M${-L * 0.4} -40 V40" stroke="${trim}" stroke-width="12"/><path d="M${-L * 0.9} -30 Q0 -40 ${L * 0.6} -20" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`;
    if (has(5)) sh += `<path d="M${-L * 0.85} -34 L${-L * 1.05} -84 L${-L * 0.75} -84 L${-L * 0.55} -36Z" ${ol(trim)}/>`;
    if (has(2)) sh += `<path d="M${L * 0.3} -30 Q${L * 0.55} -58 ${L * 0.8} -22Z" fill="#8FD0FF" stroke="#2E5C8A" stroke-width="2.4" opacity=".95"/><path d="M${L * 0.42} -36 q8 -8 18 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (has(8)) sh += `<path d="M0 -44 V-80" stroke="#C9CED6" stroke-width="3"/><circle cx="0" cy="-84" r="5" fill="#FF5252" class="cz-blink"/>`;
    if (has(9)) sh += [[L * 0.78, 0, '#6BFF8A'], [-60, 96, '#FF6B6B'], [-60, -96, '#FFFFFF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" class="cz-blink"/>`).join('');
    body += `<g class="${opts.thumb ? '' : 'cz-bob'}"><g transform="translate(${opts.portrait ? 430 : 420} ${opts.portrait ? 360 : 330}) rotate(-8) scale(${opts.portrait ? 0.8 : 1})">${sh}</g></g>`;
    return wrap(body, opts, defs, '#070B1E');
  }
  return { forest, city, garage, space, SHIP_PARTS, SHIP_NAMES: SHIPS.map(s => s.name) };
})();
