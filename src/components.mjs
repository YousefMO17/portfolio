import { esc, attr, slugify, link } from './lib.mjs';

const NW = 150, NH = 58; // node box size in diagram units

function anchor(a, b) {
  // Point on the edge of box a facing box b.
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) * NH > Math.abs(dy) * NW) return { x: a.x + Math.sign(dx) * NW / 2, y: a.y, h: true };
  return { x: a.x, y: a.y + Math.sign(dy) * NH / 2, h: false };
}

function edgePath(a, b) {
  const p = anchor(a, b), q = anchor(b, a);
  if (p.h && q.h) {
    const mx = (p.x + q.x) / 2;
    return `M${p.x},${p.y} C${mx},${p.y} ${mx},${q.y} ${q.x},${q.y}`;
  }
  const my = (p.y + q.y) / 2;
  return `M${p.x},${p.y} C${p.x},${my} ${q.x},${my} ${q.x},${q.y}`;
}

const modeText = {
  implemented: 'Implemented architecture',
  simulated: 'Working in simulation · no physical hardware',
  proposed: 'Proposed design · not built yet',
  conceptual: 'Reference architecture I am studying · not built by me',
};
export const diagramModes = Object.keys(modeText);

// Interactive architecture diagram. Progressive enhancement: the text list below the SVG
// carries all information without JavaScript.
export function diagram(d, id) {
  const byId = Object.fromEntries(d.nodes.map((n) => [n.id, n]));
  const did = `dg-${slugify(id)}`;
  const edges = d.edges.map(([f, t, label], i) => {
    const a = byId[f], b = byId[t];
    const path = edgePath(a, b);
    const pid = `${did}-e${i}`;
    const lx = (a.x + b.x) / 2, ly = (a.y + b.y) / 2 - 14;
    return `<g class="dg-edge" data-from="${f}" data-to="${t}">
      <path id="${pid}" d="${path}" />
      <circle class="dg-pulse" r="3.5"><animateMotion dur="${(2.6 + (i % 4) * 0.45).toFixed(2)}s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>
      ${label ? `<text class="dg-elabel" x="${lx}" y="${ly}" text-anchor="middle">${esc(label)}</text>` : ''}
    </g>`;
  }).join('');
  const nodes = d.nodes.map((n) => `<g class="dg-node${n.state ? ' dg-node--' + n.state : ''}" tabindex="0" role="button" data-node="${n.id}" aria-label="${attr(`${n.label} ${n.sub || ''}. ${n.detail}`)}" transform="translate(${n.x - NW / 2},${n.y - NH / 2})">
      <rect width="${NW}" height="${NH}" rx="6" />
      <text class="dg-label" x="14" y="25">${esc(n.label)}</text>
      <text class="dg-sub" x="14" y="44">${esc(n.sub || '')}</text>
    </g>`).join('');
  const list = d.nodes.map((n) => `<li data-node="${n.id}"><strong>${esc(n.label)}</strong> <span>${esc(n.sub || '')}</span> — ${esc(n.detail)}</li>`).join('');
  // Small screens get the same information as a readable stack of cards instead of a shrunken drawing.
  const stack = d.nodes.map((n) => {
    const to = d.edges.filter(([f]) => f === n.id).map(([, t, l]) => `${byId[t].label}${l ? ` (${l})` : ''}`);
    return `<li class="${n.state ? 'is-' + n.state : ''}"><p class="dgs__t"><strong>${esc(n.label)}</strong> <span>${esc(n.sub || '')}</span></p><p>${esc(n.detail)}</p>${to.length ? `<p class="dgs__to"><span class="sr-only">Connects to: </span>${to.map(esc).join(' · ')}</p>` : ''}</li>`;
  }).join('');
  return `<figure class="diagram diagram--${d.mode}" id="${did}" data-diagram>
    <div class="diagram__bar">
      <span class="diagram__mode">${esc(modeText[d.mode])}</span>
      <span class="diagram__hint" aria-hidden="true">Select a component</span>
      <button class="diagram__fs" type="button" data-fullscreen aria-label="View diagram full screen">⤢</button>
    </div>
    <div class="diagram__canvas">
      <svg viewBox="0 0 1000 460" role="group" aria-label="${attr(d.caption)}">
        <defs><pattern id="${did}-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" class="dg-grid"/></pattern></defs>
        <rect width="1000" height="460" fill="url(#${did}-grid)" />
        ${edges}${nodes}
      </svg>
    </div>
    <ul class="diagram__stack">${stack}</ul>
    <div class="diagram__detail" aria-live="polite"><p class="diagram__placeholder">Select a component to see what it does and how it connects.</p></div>
    <figcaption>${esc(d.caption)}</figcaption>
    <details class="diagram__text"><summary>What each component does</summary><ul>${list}</ul></details>
  </figure>`;
}


// ── Isometric scenes (original artwork) ──
const P = (x, y, z = 0, ox = 500, oy = 250) => [+(ox + (x - y) * 0.866).toFixed(1), +(oy + (x + y) * 0.5 - z).toFixed(1)];
const poly = (pts, cls) => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" class="${cls}"/>`;
function box(x, y, z, w, d, h, tone = '', o = [500, 250]) {
  const q = (a, b, c) => P(a, b, c, ...o);
  return `<g class="iso ${tone}">${poly([q(x, y + d, z), q(x + w, y + d, z), q(x + w, y + d, z + h), q(x, y + d, z + h)], 'iso-l')}${poly([q(x + w, y, z), q(x + w, y + d, z), q(x + w, y + d, z + h), q(x + w, y, z + h)], 'iso-r')}${poly([q(x, y, z + h), q(x + w, y, z + h), q(x + w, y + d, z + h), q(x, y + d, z + h)], 'iso-t')}</g>`;
}
const wire = (pts, cls = '') => `<path d="M${pts.map((p) => p.join(' ')).join(' L')}" class="iso-w ${cls}"/>`;
const floor = (n, step, o) => { let r = ''; for (let i = -n; i <= n; i++) r += wire([P(i * step, -n * step, 0, ...o), P(i * step, n * step, 0, ...o)], 'iso-floor') + wire([P(-n * step, i * step, 0, ...o), P(n * step, i * step, 0, ...o)], 'iso-floor'); return r; };
// A small rack unit: a box with status lights on its left face.
function rack(x, y, units, o, tone = '') {
  let r = '';
  for (let i = 0; i < units; i++) {
    r += box(x, y, i * 26, 74, 74, 22, tone, o);
    const [lx, ly] = P(x + 12, y + 74, i * 26 + 11, ...o), [mx, my] = P(x + 30, y + 74, i * 26 + 11, ...o), [nx, ny] = P(x + 62, y + 74, i * 26 + 11, ...o);
    r += `<circle cx="${lx}" cy="${ly}" r="2.6" class="iso-led" style="--n:${i}"/><path d="M${mx} ${my} L${nx} ${ny}" class="iso-slot"/>`;
  }
  return r;
}
const scenes = {
  // Object storage nodes around the API; blocks of a file travel in from the left.
  vaultora() {
    const o = [520, 205];
    const parts = [0, 1, 2, 3, 4].map((i) => box(-20 + i * 0, 330 - i * 52 + 0, 0, 34, 34, 30, i < 3 ? 'is-on' : 'is-ghost', [600, 170])).join('');
    return floor(5, 60, o) + wire([P(-60, 60, 0, ...o), P(150, 60, 0, ...o)], 'is-flow') + wire([P(60, -120, 0, ...o), P(60, 140, 0, ...o)], 'is-flow')
      + rack(20, -190, 4, o) + rack(150, -60, 3, o) + rack(20, 20, 2, o, 'is-on') + rack(170, 130, 4, o) + `<g transform="translate(-60 0)">${parts}</g>`;
  },
  // Two people, two gateways, one conversation.
  pulselink() {
    const wave = (y, a, k) => { let d = ''; for (let x = 250; x <= 750; x += 6) { const t = (x - 250) / 500; d += `${x === 250 ? 'M' : 'L'}${x} ${(y + Math.sin(t * Math.PI * k) * a * Math.sin(t * Math.PI)).toFixed(1)} `; } return d; };
    const phone = (x) => `<rect x="${x - 52}" y="120" width="104" height="210" rx="20" class="pl-phone"/><path d="M${x - 14} 136h28" class="iso-slot"/>`;
    const bubble = (x, y, w, on) => `<rect x="${x}" y="${y}" width="${w}" height="22" rx="11" class="${on ? 'pl-b pl-b--on' : 'pl-b'}"/>`;
    return `<path d="${wave(225, 74, 7)}" class="pl-wave"/><path d="${wave(225, 46, 11)}" class="pl-wave pl-wave--2"/><path d="${wave(225, 26, 15)}" class="pl-wave pl-wave--3"/>
      ${phone(195)}${phone(805)}${bubble(156, 168, 56, 1)}${bubble(178, 200, 56, 0)}${bubble(156, 232, 40, 1)}${bubble(766, 168, 56, 0)}${bubble(788, 200, 56, 1)}${bubble(766, 232, 44, 0)}
      ${[400, 600].map((x) => `<g class="pl-hub"><circle cx="${x}" cy="225" r="44"/><circle cx="${x}" cy="225" r="30"/><path d="M${x - 14} 219h28M${x - 14} 231h28"/></g>`).join('')}
      <path d="M444 225h112" class="iso-w is-flow"/>`;
  },
  // A radio mast beside a cluster of network functions.
  nexatel() {
    const o = [590, 250], hex = (cx, cy, r, c) => poly([0, 1, 2, 3, 4, 5].map((i) => [+(cx + r * Math.cos((i * 60 - 30) * Math.PI / 180)).toFixed(1), +(cy + r * Math.sin((i * 60 - 30) * Math.PI / 180)).toFixed(1)]), c);
    const mast = `<g class="nx-mast"><path d="M210 385 L250 95 L290 385 M218 330 L276 285 M282 330 L225 285 M227 260 L268 220 M273 260 L233 220 M236 195 L262 160 M264 195 L240 160 M250 95V62"/><path d="M236 118h28M232 140h36"/></g>`;
    const arcs = [1, 2, 3, 4].map((i) => `<path d="M${250 + i * 30} ${78 - i * 16} A${36 * i} ${36 * i} 0 0 1 ${250 + i * 30} ${78 + i * 30}" class="a-ring" style="opacity:${1 - i * 0.18}"/>`).join('');
    const pods = [[560, 150], [642, 150], [724, 150], [601, 220], [683, 220], [765, 220]];
    return floor(5, 56, [560, 210]) + box(-110, -110, 0, 220, 220, 16, '', [650, 300]) + mast + arcs
      + pods.map(([x, y], i) => hex(x, y, 40, i % 3 === 1 ? 'nx-hex nx-hex--on' : 'nx-hex') + `<path d="M${x - 11} ${y - 5}h22M${x - 11} ${y + 5}h14" class="iso-slot"/>`).join('') + `<path d="M340 200 C420 200 440 185 518 165" class="iso-w is-flow"/>`;
  },
  // Four layers: hardware, hypervisor, networks and machines, services.
  stratocore() {
    const o = [500, 262], L = (z, tone) => box(-120, -120, z, 240, 240, 12, tone, o);
    const posts = [[-120, 120], [120, 120], [120, -120]].map(([x, y]) => wire([P(x, y, 0, ...o), P(x, y, 208, ...o)], 'is-dash')).join('');
    const cubes = (z, list, h) => list.map(([x, y, on]) => box(x, y, z, 52, 52, h, on ? 'is-on' : '', o)).join('');
    return floor(6, 60, [500, 250]) + L(0, '') + cubes(12, [[-100, -100], [-26, -100], [48, -100], [-100, 48], [48, 48]], 26) + L(70, 'is-deep') + L(128, '') + cubes(140, [[-100, -100, 1], [48, -100], [-26, -26], [-100, 48], [48, 48, 1]], 34) + posts + L(204, 'is-glass');
  },
};

// Procedural, deterministic cover art for projects without photographs. Always labelled.
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

export function art(kind, seed, label, concept = false) {
  const r = rng(seed + kind);
  let body = '';
  if (kind === 'pipeline') {
    const xs = [80, 230, 380, 530, 680, 830];
    body = xs.map((x, i) => `<rect x="${x - 50}" y="${190 - (i % 2) * 40}" width="100" height="60" rx="4" class="a-box"/>`).join('') +
      xs.slice(1).map((x, i) => `<path d="M${xs[i] + 50},${220 - (i % 2) * 40} C${xs[i] + 75},${220 - (i % 2) * 40} ${x - 75},${220 - ((i + 1) % 2) * 40} ${x - 50},${220 - ((i + 1) % 2) * 40}" class="a-line"/>`).join('') +
      `<circle cx="380" cy="220" r="92" class="a-ring"/><path d="M370 222l10 10 18-22" class="a-tick"/>`;
  } else if (kind === 'signal') {
    const cx = Math.round(300 + r() * 400);
    for (let i = 0; i < 9; i++) body += `<circle cx="${cx}" cy="380" r="${40 + i * 38}" class="a-ring" style="opacity:${(1 - i / 10).toFixed(2)}"/>`;
    for (let i = 0; i < 40; i++) { const a = Math.PI * (1 + r()), d = 80 + r() * 300; body += `<circle cx="${(cx + Math.cos(a) * d).toFixed(1)}" cy="${(380 + Math.sin(a) * d).toFixed(1)}" r="${(1 + r() * 2.5).toFixed(1)}" class="a-dot"/>`; }
    body += `<path d="M${cx} 380 L${cx} 120 M${cx - 30} 150 L${cx} 120 L${cx + 30} 150" class="a-line"/>`;
  } else if (kind === 'rover') {
    body = `<g class="a-line"><rect x="330" y="200" width="340" height="90" rx="10"/><circle cx="380" cy="310" r="38"/><circle cx="500" cy="310" r="38"/><circle cx="620" cy="310" r="38"/>
      <path d="M560 200 L590 150 L650 150"/><rect x="640" y="132" width="44" height="34" rx="4"/><path d="M420 200 L420 160 M400 160 L440 160"/></g>
      ${[1, 2, 3].map((i) => `<path d="M690 130 a${30 * i} ${30 * i} 0 0 1 ${22 * i} ${-22 * i}" class="a-ring"/>`).join('')}
      <path d="M120 360 Q300 330 500 360 T880 350" class="a-line" style="opacity:.5"/>`;
    for (let i = 0; i < 30; i++) body += `<circle cx="${(100 + r() * 800).toFixed(0)}" cy="${(370 + r() * 60).toFixed(0)}" r="${(1 + r() * 2).toFixed(1)}" class="a-dot"/>`;
  } else if (kind === 'room') {
    body = `<g class="a-line"><path d="M250 130 L500 60 L750 130 L750 360 L500 430 L250 360 Z"/><path d="M500 60 L500 290 M250 130 L500 200 L750 130 M500 200 L500 430"/></g>
      <circle cx="500" cy="245" r="70" class="a-ring"/><circle cx="500" cy="245" r="120" class="a-ring" style="opacity:.5"/><circle cx="500" cy="245" r="6" class="a-dot"/>`;
  } else if (scenes[kind]) {
    body = kind === 'stratocore' ? `<g transform="translate(110 62) scale(.78)">${scenes[kind]()}</g>` : kind === 'vaultora' ? `<g transform="translate(70 52) scale(.86)">${scenes[kind]()}</g>` : scenes[kind]();
  } else {
    for (let x = 0; x < 12; x++) for (let y = 0; y < 6; y++) {
      const v = r();
      body += `<rect x="${70 + x * 72}" y="${50 + y * 62}" width="56" height="46" rx="3" class="${v > 0.78 ? 'a-box a-box--on' : 'a-box'}" style="opacity:${(0.25 + v * 0.75).toFixed(2)}"/>`;
    }
  }
  return `<div class="art art--${kind}" role="img" aria-label="${attr(`${concept ? 'Concept illustration' : 'Illustration'} for ${label} (not a photograph or a screenshot)`)}">
    <svg viewBox="0 0 1000 460" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>
    <span class="art__tag">${concept ? 'Concept illustration' : 'Illustration'}</span>
  </div>`;
}

// Hero map: the portrait sits inside a small infrastructure environment. Every node is a link to the
// work behind it. The lines are decorative; packets stop on small screens and with reduced motion.
const heroNodes = [
  { id: 'cloud', label: 'Cloud', sub: 'AWS · Terraform', x: 14, y: 13, href: '/projects/secure-cloud-native-devsecops-platform/', ico: 'M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z' },
  { id: 'cont', label: 'Containers', sub: 'Docker · Kubernetes', x: 86, y: 13, href: '/projects/intelligent-traffic-management-dashboard/', ico: 'M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9' },
  { id: 'sec', label: 'Security', sub: 'scans, traps', x: 12, y: 50, href: '/projects/5g-signaling-trap/', ico: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z' },
  { id: 'net', label: 'Networks', sub: 'telecom, IoT', x: 88, y: 50, href: '/projects/menawar/', ico: 'M12 20v-6M8 20v-3M16 20V10M4 20v-1M20 20V6' },
  { id: 'store', label: 'Storage', sub: 'Vaultora', x: 14, y: 87, href: '/projects/vaultora/', building: true, ico: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3' },
  { id: 'robot', label: 'Robotics', sub: 'ATHAR', x: 86, y: 87, href: '/projects/athar/', building: true, ico: 'M5 9h14v7H5zM8 16v3M16 16v3M12 9V5M9 12h.01M15 12h.01' },
];
export function heroTopology(portraitHtml) {
  const W = 1000, H = 940, pt = (n) => [n.x / 100 * W, n.y / 100 * H];
  const cx = W / 2, cy = H / 2;
  const links = heroNodes.map((n, i) => {
    const [x, y] = pt(n), d = `M${x},${y} C${(x + cx) / 2},${y} ${(x + cx) / 2},${cy} ${cx},${cy}`;
    return `<path id="hm-${i}" d="${d}" class="hm-link${n.building ? ' hm-link--building' : ''}" data-hm="${n.id}"/><circle r="5" class="hm-packet"><animateMotion dur="${(3.6 + i * 0.5).toFixed(1)}s" begin="${(i * 0.7).toFixed(1)}s" repeatCount="indefinite" keyPoints="${i % 2 ? '1;0' : '0;1'}" keyTimes="0;1" calcMode="linear"><mpath href="#hm-${i}"/></animateMotion></circle>`;
  }).join('');
  const outer = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]].map(([a, b]) => `<path d="M${pt(heroNodes[a]).join(',')} L${pt(heroNodes[b]).join(',')}" class="hm-ring"/>`).join('');
  return `<div class="hm" data-hero-map>
    <svg class="hm__svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="none">${outer}${links}</svg>
    <div class="hm__portrait">${portraitHtml}</div>
    <ul class="hm__nodes" aria-label="Areas I work in, each linked to a project">${heroNodes.map((n) => `<li style="left:${n.x}%;top:${n.y}%"><a href="${n.href}" class="hm__node${n.building ? ' is-building' : ''}" data-hm-node="${n.id}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${n.ico}"/></svg><span><strong>${esc(n.label)}</strong><small>${esc(n.sub)}</small></span></a></li>`).join('')}</ul>
    <p class="hm__legend"><span><i class="lg lg--solid"></i>Finished work</span><span><i class="lg lg--building"></i>Building now</span></p>
  </div>`;
}

// Series covers for the 3AL SERVER section. Original line drawings, one idea each.
const seriesArt = {
  gears: '<circle cx="118" cy="100" r="44"/><circle cx="118" cy="100" r="16"/><path d="M118 44v12M118 144v12M62 100h12M162 100h12M79 61l8 8M149 131l8 8M79 139l8-8M149 69l8-8"/><circle cx="206" cy="66" r="26"/><circle cx="206" cy="66" r="9"/><path d="M206 32v8M206 92v8M172 66h8M232 66h8"/><path d="M40 170h240" stroke-dasharray="4 6"/>',
  lens: '<rect x="84" y="56" width="92" height="92" rx="8"/><rect x="106" y="78" width="48" height="48" rx="4"/><path d="M100 56V40M130 56V40M160 56V40M100 164v-16M130 164v-16M160 164v-16M84 72H68M84 102H68M84 132H68M192 72h-16M192 132h-16"/><circle cx="214" cy="112" r="40"/><path d="m242 142 34 34"/>',
  breach: '<path d="M160 30 90 56v52c0 36 28 58 70 74 42-16 70-38 70-74V56z"/><path d="M160 30l-14 44 26 20-22 34 10 54"/><circle cx="60" cy="150" r="5"/><circle cx="262" cy="44" r="5"/><path d="M65 147l28-18M257 47l-28 14"/>',
  reel: '<rect x="112" y="26" width="96" height="160" rx="16"/><path d="M146 82v48l40-24z"/><path d="M88 52v108M232 52v108" stroke-dasharray="4 6"/><path d="M130 160h60"/>',
  film: '<rect x="52" y="48" width="216" height="116" rx="8"/><path d="M52 72h216M52 140h216M82 48v24M118 48v24M154 48v24M190 48v24M226 48v24M82 140v24M118 140v24M154 140v24M190 140v24M226 140v24"/><path d="M146 90v32l30-16z"/>',
};
export const seriesCover = (kind) => `<svg class="scover" viewBox="0 0 320 210" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${seriesArt[kind] || ''}</g></svg>`;

export function lightboxShell() {
  return `<dialog class="lightbox" data-lightbox aria-label="Image viewer">
    <button class="lightbox__close" type="button" data-lb-close aria-label="Close image viewer">×</button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Previous image">‹</button>
    <figure><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
    <button class="lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Next image">›</button>
  </dialog>`;
}

export { link };
