/* ---------- Art: every world is drawn as SVG from your sessions, so it never needs downloading ---------- */
const ART = (() => {
  const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const f1 = n => Math.round(n * 10) / 10;
  let uid = 0;   // every drawing gets its own ids, so several on one page don't clash
  // sky by time of day: dawn, day, dusk, night
  function sky(id, hour) {
    const s = hour < 6 || hour >= 21 ? ['#0B1530', '#23305A'] : hour < 8 ? ['#F7B58A', '#9EC5E8'] : hour < 18 ? ['#8EC9F2', '#DDF0FB'] : ['#F49B6B', '#6B6FB5'];
    return { night: hour < 6 || hour >= 21, defs: `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient>` };
  }
  const stars = (r, n, h) => Array.from({ length: n }, () => `<circle cx="${f1(r() * 360)}" cy="${f1(r() * h)}" r="${f1(0.4 + r() * 0.9)}" fill="#fff" opacity="${f1(0.4 + r() * 0.6)}"/>`).join('');
  /* ---------- Forest ---------- */
  const TREES = [
    { id: 'sapling', name: 'Sapling', min: 0 }, { id: 'bush', name: 'Bush', min: 20 }, { id: 'oak', name: 'Oak', min: 40 },
    { id: 'pine', name: 'Pine', min: 60 }, { id: 'birch', name: 'Birch', min: 75, level: 2 }, { id: 'blossom', name: 'Blossom tree', min: 90, level: 3 },
  ];
  function treeKind(minutes, level, seed) {
    const r = rng(seed); let opts = TREES.filter(t => minutes >= t.min && (t.level || 0) <= level);
    const top = opts[opts.length - 1];
    if (top.id === 'blossom' && r() < 0.5) return 'pine';
    if (top.id === 'birch' && r() < 0.5) return 'oak';
    return top.id;
  }
  function tree(kind, x, y, s, seed, autumn) {
    const r = rng(seed), g = (a, b) => f1(a + (b - a) * r());
    const leaf = autumn ? pick(r, ['#D9822B', '#C4532E', '#E3B23C', '#B8452E']) : pick(r, ['#3E8E41', '#4A9B4E', '#2F7D44', '#5AA65C']);
    const T = (inner) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})">${inner}</g>`;
    if (kind === 'dead') return T(`<path d="M0 0 L0 -26 M0 -16 L-8 -24 M0 -20 L7 -29 M0 -10 L6 -15" stroke="#7A5A3A" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
    if (kind === 'sapling') return T(`<path d="M0 0 V-12" stroke="#6B4A2B" stroke-width="2"/><ellipse cx="-4" cy="-12" rx="4.5" ry="2.6" fill="${leaf}" transform="rotate(-25 -4 -12)"/><ellipse cx="4" cy="-14" rx="4.5" ry="2.6" fill="${leaf}" transform="rotate(25 4 -14)"/>`);
    if (kind === 'bush') return T(`<circle cx="-7" cy="-8" r="8" fill="${leaf}"/><circle cx="6" cy="-8" r="8.5" fill="${leaf}"/><circle cx="0" cy="-14" r="9" fill="${leaf}"/><circle cx="-3" cy="-15" r="3" fill="#fff" opacity=".12"/>`);
    if (kind === 'oak') return T(`<path d="M-3 0 L-2 -22 L2 -22 L3 0 Z" fill="#6B4A2B"/><circle cx="-10" cy="-26" r="${g(10, 12)}" fill="${leaf}"/><circle cx="10" cy="-27" r="${g(10, 12)}" fill="${leaf}"/><circle cx="0" cy="-37" r="${g(12, 14)}" fill="${leaf}"/><circle cx="-4" cy="-40" r="4" fill="#fff" opacity=".12"/>`);
    if (kind === 'pine') { const dk = autumn ? '#2E6B3A' : pick(r, ['#2E6B3A', '#285F35', '#356F3F']); return T(`<rect x="-2.5" y="-10" width="5" height="10" fill="#6B4A2B"/><path d="M-16 -8 L0 -30 L16 -8 Z M-13 -22 L0 -42 L13 -22 Z M-10 -35 L0 -54 L10 -35 Z" fill="${dk}"/>`); }
    if (kind === 'birch') return T(`<rect x="-2.5" y="-34" width="5" height="34" fill="#EEE9DF"/><path d="M-2.5 -10 h3 M0 -18 h2.5 M-2.5 -26 h2" stroke="#333" stroke-width="1.2"/><ellipse cx="0" cy="-40" rx="12" ry="16" fill="${autumn ? '#E3B23C' : '#7DBA55'}"/><ellipse cx="-4" cy="-45" rx="4" ry="5" fill="#fff" opacity=".14"/>`);
    // blossom
    return T(`<path d="M-3.5 0 C-3 -14 -6 -20 -12 -26 M3.5 0 C3 -14 6 -22 12 -28 M0 -2 V-30" stroke="#6B4A2B" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-30" r="11" fill="#F4A9C4"/><circle cx="12" cy="-32" r="11" fill="#F7B9D0"/><circle cx="0" cy="-42" r="13" fill="#F29BBB"/>${Array.from({ length: 7 }, () => `<circle cx="${g(-18, 18)}" cy="${g(-50, -22)}" r="1.6" fill="#fff" opacity=".8"/>`).join('')}`);
  }
  const FOREST_SLOTS = 32;
  function forest(items, { hour = 12, autumn = false, highlight = -1, growing = null } = {}) {
    const id = 'f' + (++uid), sk = sky(id, hour), r = rng(99);
    // four rows from back to front; each slot gets a fixed spot so the forest never reshuffles
    const spots = []; const rows = [[112, 0.55, 9], [134, 0.7, 8], [160, 0.85, 8], [190, 1, 7]];
    for (const [y, s, n] of rows) for (let k = 0; k < n; k++) spots.push({ x: 360 * (k + 0.5) / n + (rng(spots.length + 7)() - 0.5) * 22, y, s });
    // plant front rows first, from the middle outwards, so new trees are always easy to see
    const order = [...spots.keys()].sort((a, b) => (spots[b].y - spots[a].y) || (Math.abs(spots[a].x - 180) - Math.abs(spots[b].x - 180)));
    const placed = items.map((it, k) => ({ it, k, spot: spots[order[k]] })).sort((a, b) => a.spot.y - b.spot.y);
    let body = placed.map(({ it, k, spot }) => (k === highlight ? `<g class="new">${tree(it.kind, spot.x, spot.y, spot.s, it.seed, autumn)}</g>` : tree(it.kind, spot.x, spot.y, spot.s, it.seed, autumn))).join('');
    if (growing) { const spot = spots[order[items.length]] || spots[0]; body += `<g opacity="${f1(0.35 + 0.65 * growing.p)}">${tree(growing.kind, spot.x, spot.y, spot.s * (0.35 + 0.65 * growing.p), growing.seed, autumn)}</g>`; }
    return `<svg viewBox="0 0 360 220" role="img" aria-label="Your forest: ${items.length} trees"><defs>${sk.defs}</defs><rect width="360" height="220" fill="url(#${id})"/>${sk.night ? stars(r, 40, 90) + '<circle cx="300" cy="34" r="12" fill="#F4F1DE"/>' : '<circle cx="300" cy="38" r="16" fill="#FFE9A8" opacity=".9"/>'}
      <path d="M0 108 C60 86 110 96 170 90 S290 80 360 100 V220 H0 Z" fill="${sk.night ? '#22402F' : '#8FC79A'}"/><path d="M0 120 C70 108 150 118 220 110 S320 112 360 118 V220 H0 Z" fill="${sk.night ? '#1E3A29' : '#6FB27C'}"/>
      <rect y="122" width="360" height="98" fill="${sk.night ? '#1B3324' : '#5FA36C'}"/>${body}</svg>`;
  }
  /* ---------- City ---------- */
  const CITY_SLOTS = 24;
  function building(it, x, base, w, night, faded) {
    const r = rng(it.seed), m = it.minutes, kind = it.kind;
    if (kind === 'lot') return `<g transform="translate(${f1(x)} ${base})"><rect x="0" y="-4" width="${w}" height="4" fill="#8C7B6B"/><path d="M4 -4 l6 -6 l5 6 M16 -4 l4 -3 l4 3" fill="#A69582"/></g>`;
    const h = kind === 'house' ? 26 + r() * 8 : Math.min(150, 34 + m * 1.15 + r() * 18);
    const pal = kind === 'house' ? pick(r, ['#E7C9A9', '#D9A98C', '#C9D6E3', '#E8DFC9']) : kind === 'tower' ? pick(r, ['#6C8EAD', '#5D7C99', '#7FA3C0']) : kind === 'sky' ? pick(r, ['#8FA9C2', '#6F8BA8', '#A9BED1']) : pick(r, ['#C9B8A6', '#B7A99A', '#D8C3A5', '#A9A3B8']);
    const col = faded ? '#9AA7B8' : pal, lit = night ? '#FFD86B' : '#DDEBF5', dark = night ? '#2B3346' : '#93A9BD';
    let win = '';
    const cols = Math.max(2, Math.floor(w / 7)), rows = Math.max(1, Math.floor((h - 10) / 9));
    if (kind !== 'house') for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) win += `<rect x="${f1(3 + j * (w - 6) / cols)}" y="${f1(-h + 6 + i * 9)}" width="${f1((w - 6) / cols - 2)}" height="5" fill="${r() < (night ? 0.45 : 0.85) ? lit : dark}" opacity="${night ? 1 : 0.8}"/>`;
    let roof = '';
    if (kind === 'house') roof = `<path d="M-3 ${f1(-h)} L${w / 2} ${f1(-h - 14)} L${w + 3} ${f1(-h)} Z" fill="#9A4B3C"/><rect x="${w / 2 - 4}" y="-11" width="8" height="11" fill="#6B4A2B"/><rect x="4" y="${f1(-h + 6)}" width="7" height="7" fill="${lit}"/><rect x="${w - 11}" y="${f1(-h + 6)}" width="7" height="7" fill="${lit}"/>`;
    if (kind === 'sky') roof = `<rect x="${w / 2 - 1}" y="${f1(-h - 22)}" width="2" height="22" fill="#5A6B7D"/><circle cx="${w / 2}" cy="${f1(-h - 22)}" r="1.8" fill="${night ? '#FF5A5A' : '#5A6B7D'}"/>`;
    if (kind === 'tower') roof = `<rect x="2" y="${f1(-h - 5)}" width="${w - 4}" height="5" fill="${col}" opacity=".8"/>`;
    if (kind === 'landmark') {
      const lm = it.lm || 0;
      if (lm % 3 === 0) return `<g transform="translate(${f1(x)} ${base})"><rect x="${w / 2 - 6}" y="-92" width="12" height="92" fill="#B9A27E"/><rect x="${w / 2 - 9}" y="-104" width="18" height="14" fill="#C9B28E"/><circle cx="${w / 2}" cy="-97" r="5" fill="#FFF8E7" stroke="#5A4A33"/><path d="M${w / 2 - 9} -104 L${w / 2} -120 L${w / 2 + 9} -104 Z" fill="#5A6B7D"/></g>`;
      if (lm % 3 === 1) return `<g transform="translate(${f1(x)} ${base})"><rect x="0" y="-38" width="${w}" height="38" fill="#E6DCCB"/><path d="M2 -38 A${w / 2 - 2} ${w / 2 - 2} 0 0 1 ${w - 2} -38 Z" fill="#7FA9B8"/><rect x="${w / 2 - 1}" y="${f1(-38 - w / 2 - 6)}" width="2" height="8" fill="#5A6B7D"/>${[0.15, 0.4, 0.65, 0.9].map(p => `<rect x="${f1(w * p - 2)}" y="-30" width="4" height="30" fill="#CDBFA8"/>`).join('')}</g>`;
      return `<g transform="translate(${f1(x + w / 2)} ${base})"><circle cx="0" cy="-52" r="40" fill="none" stroke="#C45B5B" stroke-width="3"/>${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<line x1="0" y1="-52" x2="${f1(40 * Math.cos(a))}" y2="${f1(-52 + 40 * Math.sin(a))}" stroke="#C45B5B" stroke-width="1"/><rect x="${f1(40 * Math.cos(a) - 3)}" y="${f1(-52 + 40 * Math.sin(a) - 3)}" width="6" height="6" rx="1.5" fill="${['#F2C14E', '#5DA9E9', '#E26D5C'][k % 3]}"/>`; }).join('')}<path d="M-12 0 L0 -52 L12 0" stroke="#8A4A4A" stroke-width="3" fill="none"/></g>`;
    }
    return `<g transform="translate(${f1(x)} ${base})"><rect x="0" y="${f1(-h)}" width="${w}" height="${f1(h)}" fill="${col}"/>${win}${roof}</g>`;
  }
  function buildingKind(minutes, level, index, seed) {
    if (index > 0 && index % 8 === 7 && minutes >= 25) return 'landmark';
    if (minutes < 20) return 'house';
    if (minutes < 45) return 'block';
    if (minutes < 90 || level < 2) return 'tower';
    return 'sky';
  }
  function city(items, { hour = 12, highlight = -1, growing = null } = {}) {
    const id = 'c' + (++uid), sk = sky(id, hour), r = rng(7);
    const slots = []; for (let k = 0; k < CITY_SLOTS; k++) { const back = k % 2 === 1; slots.push({ x: (k >> 1) * 30 + (back ? 15 : 0) + 2, base: back ? 176 : 196, back }); }
    const ordered = items.map((it, k) => ({ it, k, s: slots[k] })).sort((a, b) => (a.s.back === b.s.back ? 0 : a.s.back ? -1 : 1));
    let body = ordered.map(({ it, k, s }) => `<g${k === highlight ? ' class="new"' : ''}${s.back ? ' opacity=".82"' : ''}>${building(it, s.x, s.base, s.back ? 24 : 26, sk.night, false)}</g>`).join('');
    if (growing) { const s = slots[items.length] || slots[0], gh = Math.max(0.05, growing.p); body += `<g opacity=".9"><clipPath id="${id}g"><rect x="${s.x - 40}" y="${f1(s.base - 190 * gh)}" width="110" height="${f1(190 * gh)}"/></clipPath><g clip-path="url(#${id}g)">${building(growing, s.x, s.base, 26, sk.night, false)}</g><path d="M${s.x + 30} ${s.base} V${f1(s.base - 120)} H${s.x - 8}" stroke="#E0A030" stroke-width="2" fill="none"/></g>`; }
    return `<svg viewBox="0 0 360 220" role="img" aria-label="Your city: ${items.length} buildings"><defs>${sk.defs}</defs><rect width="360" height="220" fill="url(#${id})"/>${sk.night ? stars(r, 50, 110) : ''}
      <path d="M0 170 L30 150 L60 160 L95 140 L130 158 L170 145 L210 160 L250 142 L290 158 L330 148 L360 160 V220 H0Z" fill="${sk.night ? '#1C2540' : '#B7C7D9'}" opacity=".7"/>${body}
      <rect y="196" width="360" height="24" fill="${sk.night ? '#2A2F3A' : '#6E7583'}"/><path d="M0 208 H360" stroke="#F2D06B" stroke-width="1.5" stroke-dasharray="10 8"/></svg>`;
  }
  /* ---------- Garage: cars built part by part ---------- */
  const CARS = [
    { name: 'Hatchback', parts: 8, body: 'M40 128 L60 104 L150 98 L178 100 L222 116 L250 120 L254 138 L40 138 Z', roof: 'M78 104 L94 82 L168 80 L188 100 Z' },
    { name: 'Saloon', parts: 9, body: 'M34 128 L56 112 L128 104 L196 106 L244 116 L262 122 L264 138 L34 138 Z', roof: 'M84 106 L110 84 L172 84 L198 106 Z' },
    { name: 'Sports car', parts: 10, body: 'M30 130 L52 118 L120 110 L200 108 L250 116 L272 124 L272 138 L30 138 Z', roof: 'M100 110 L130 92 L178 92 L206 110 Z', spoiler: true },
    { name: 'Pickup', parts: 10, body: 'M30 128 L36 100 L116 98 L126 108 L270 110 L272 138 L30 138 Z', roof: 'M44 100 L52 76 L110 76 L118 100 Z', bed: true },
    { name: 'Race car', parts: 12, body: 'M24 132 L60 120 L150 116 L240 116 L280 124 L282 138 L24 138 Z', roof: 'M128 116 L146 102 L170 102 L184 116 Z', spoiler: true, race: true },
  ];
  const CAR_PARTS = ['Chassis', 'Wheels', 'Engine', 'Seats and steering wheel', 'Body panels', 'Doors and windows', 'Lights', 'Paint', 'Bumpers', 'Spoiler', 'Decals', 'Polish'];
  const PAINTS = ['#C0392B', '#2E6DB4', '#F1C40F', '#27AE60', '#8E44AD', '#E67E22', '#1ABC9C', '#2C3E50', '#ECF0F1', '#D35400'];
  function car(model, built, { colour = '#C0392B', progress = 0 } = {}) {
    const c = CARS[model % CARS.length], has = k => built > k, part = (k, svg) => (has(k) ? svg : built === k && progress > 0 ? `<g opacity="${f1(0.25 + 0.6 * progress)}" class="ghost">${svg}</g>` : '');
    const paint = has(7) ? colour : '#B9BEC5', glass = '#A9D3EA';
    const wheel = x => `<g><circle cx="${x}" cy="138" r="17" fill="#1F2329"/><circle cx="${x}" cy="138" r="8" fill="${has(10) || c.race ? '#D7DBE0' : '#8A9099'}"/><circle cx="${x}" cy="138" r="2.5" fill="#1F2329"/></g>`;
    let s = '';
    s += part(0, `<rect x="44" y="128" width="216" height="8" rx="3" fill="#5E646C"/><rect x="70" y="122" width="10" height="16" fill="#5E646C"/><rect x="214" y="122" width="10" height="16" fill="#5E646C"/>`);
    s += part(2, `<g><rect x="196" y="108" width="40" height="22" rx="3" fill="#7F8790"/><rect x="202" y="102" width="28" height="8" rx="2" fill="#9BA3AC"/><circle cx="210" cy="119" r="4" fill="#C0392B"/></g>`);
    s += part(3, `<g fill="#3B3F46"><path d="M120 128 V108 Q120 102 126 102 H132 V128 Z"/><path d="M150 128 V112 H160 V128 Z"/><circle cx="168" cy="104" r="7" fill="none" stroke="#3B3F46" stroke-width="3"/></g>`);
    s += part(4, `<path d="${c.body}" fill="${paint}"/>${c.bed ? '<rect x="128" y="104" width="140" height="8" fill="' + paint + '" opacity=".85"/>' : ''}`);
    s += part(5, `<path d="${c.roof}" fill="${paint}"/><path d="${c.roof}" fill="${glass}" transform="translate(4 3) scale(.97)" opacity=".9"/><path d="M138 106 V134" stroke="#1F2329" stroke-width="1.5" opacity=".5"/>`);
    s += part(6, `<path d="M244 118 h12 v6 h-12 Z" fill="#FFF3B0"/><rect x="36" y="118" width="8" height="6" fill="#E74C3C"/>`);
    s += part(8, `<rect x="252" y="128" width="20" height="8" rx="3" fill="#2B2F35"/><rect x="28" y="128" width="16" height="8" rx="3" fill="#2B2F35"/>`);
    if (c.spoiler) s += part(9, `<path d="M30 112 h26 l4 -10 h-34 Z" fill="${has(7) ? colour : '#8A9099'}"/><rect x="40" y="112" width="4" height="10" fill="#2B2F35"/>`);
    if (c.race) s += part(10, `<circle cx="150" cy="124" r="10" fill="#fff"/><text x="150" y="128" font-size="11" font-weight="800" text-anchor="middle" fill="#1F2329" font-family="sans-serif">7</text><path d="M60 132 H260" stroke="#fff" stroke-width="3" opacity=".8"/>`);
    else s += part(10, `<path d="M70 126 H240" stroke="#fff" stroke-width="2" opacity=".6"/>`);
    s += part(1, wheel(86) + wheel(218));
    if (built >= c.parts) s += `<path d="M90 96 L118 88" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
    return `<svg viewBox="0 0 300 180" role="img" aria-label="${c.name}: ${Math.min(built, c.parts)} of ${c.parts} parts"><rect width="300" height="180" fill="#E8ECF1"/><path d="M0 156 H300" stroke="#C9D1DA" stroke-width="2"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${k * 36} 156 L${k * 36 - 20} 180" stroke="#D3DAE2"/>`).join('')}${s}<ellipse cx="152" cy="157" rx="120" ry="4" fill="#000" opacity=".08"/></svg>`;
  }
  /* ---------- Space station ---------- */
  const STATIONS = [{ name: 'Outpost', parts: 8 }, { name: 'Research station', parts: 10 }, { name: 'Orbital city', parts: 12 }];
  const STATION_PARTS = ['Core module', 'Solar arrays', 'Habitat module', 'Docking port', 'Radiators', 'Communications dish', 'Lab module', 'Robotic arm', 'Second solar wing', 'Habitat ring', 'Observation cupola', 'Lights'];
  function station(model, built, { progress = 0 } = {}) {
    const st = STATIONS[model % STATIONS.length], has = k => built > k, part = (k, svg) => (has(k) ? svg : built === k && progress > 0 ? `<g opacity="${f1(0.25 + 0.6 * progress)}">${svg}</g>` : '');
    const r = rng(42 + model);
    const panel = (x, y, w) => `<g><rect x="${x}" y="${y}" width="${w}" height="20" fill="#26477A" stroke="#9EB7D8" stroke-width=".8"/>${Array.from({ length: Math.floor(w / 8) }, (_, k) => `<path d="M${x + k * 8} ${y} V${y + 20}" stroke="#9EB7D8" stroke-width=".4"/>`).join('')}</g>`;
    let s = '';
    s += part(0, `<rect x="128" y="80" width="44" height="22" rx="8" fill="#D9DEE5"/><rect x="134" y="86" width="6" height="4" fill="#7FA3C0"/><rect x="146" y="86" width="6" height="4" fill="#7FA3C0"/>`);
    s += part(1, `<rect x="40" y="89" width="88" height="4" fill="#AEB6C0"/>${panel(48, 72, 36)}${panel(48, 94, 36)}`);
    s += part(2, `<rect x="172" y="82" width="42" height="18" rx="7" fill="#E3E7EC"/><circle cx="184" cy="91" r="2.5" fill="#FFD86B"/><circle cx="196" cy="91" r="2.5" fill="#FFD86B"/>`);
    s += part(3, `<rect x="214" y="86" width="14" height="10" rx="2" fill="#B8C0CA"/><rect x="228" y="88" width="6" height="6" fill="#8D96A1"/>`);
    s += part(4, `<path d="M150 102 V124 M140 124 h20" stroke="#AEB6C0" stroke-width="3"/><rect x="134" y="124" width="32" height="10" fill="#EEF1F4"/>`);
    s += part(5, `<path d="M150 80 V62" stroke="#AEB6C0" stroke-width="2"/><path d="M138 54 Q150 70 162 54" fill="#E3E7EC" stroke="#AEB6C0"/>`);
    s += part(6, `<rect x="110" y="102" width="20" height="26" rx="6" fill="#D2D8DF"/>`);
    s += part(7, `<path d="M200 82 L214 62 L232 58" stroke="#E8A33D" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="214" cy="62" r="2.5" fill="#8D96A1"/>`);
    s += part(8, `<rect x="234" y="89" width="34" height="4" fill="#AEB6C0"/>${panel(240, 72, 28)}${panel(240, 94, 28)}`);
    s += part(9, `<ellipse cx="150" cy="91" rx="70" ry="18" fill="none" stroke="#C9D1DA" stroke-width="5" opacity=".85"/>`);
    s += part(10, `<circle cx="193" cy="80" r="7" fill="#A9D3EA" stroke="#D9DEE5" stroke-width="2"/>`);
    s += part(11, Array.from({ length: 8 }, () => `<circle cx="${f1(120 + r() * 100)}" cy="${f1(80 + r() * 25)}" r="1.4" fill="#FFD86B"/>`).join(''));
    return `<svg viewBox="0 0 300 180" role="img" aria-label="${st.name}: ${Math.min(built, st.parts)} of ${st.parts} modules"><rect width="300" height="180" fill="#0A1026"/>${stars(rng(5), 60, 180)}<path d="M-20 180 Q150 120 320 180 Z" fill="#2E5B8C"/><path d="M-20 180 Q150 128 320 180" fill="none" stroke="#7FB3E6" stroke-width="2" opacity=".6"/>${s}</svg>`;
  }
  return { forest, city, car, station, treeKind, buildingKind, TREES, CARS, CAR_PARTS, PAINTS, STATIONS, STATION_PARTS, FOREST_SLOTS, CITY_SLOTS };
})();

