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
  planned: 'Planned architecture · not yet built',
  conceptual: 'Conceptual illustration',
};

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
  const nodes = d.nodes.map((n) => `<g class="dg-node" tabindex="0" role="button" data-node="${n.id}" aria-label="${attr(`${n.label}: ${n.detail}`)}" transform="translate(${n.x - NW / 2},${n.y - NH / 2})">
      <rect width="${NW}" height="${NH}" rx="6" />
      <text class="dg-label" x="14" y="25">${esc(n.label)}</text>
      <text class="dg-sub" x="14" y="44">${esc(n.sub || '')}</text>
    </g>`).join('');
  const list = d.nodes.map((n) => `<li data-node="${n.id}"><strong>${esc(n.label)}</strong> <span>${esc(n.sub || '')}</span> — ${esc(n.detail)}</li>`).join('');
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
    <div class="diagram__detail" aria-live="polite"><p class="diagram__placeholder">Select a component to see what it does and how it connects.</p></div>
    <figcaption>${esc(d.caption)}</figcaption>
    <details class="diagram__text"><summary>Text description of the diagram</summary><ul>${list}</ul></details>
  </figure>`;
}

// Procedural, deterministic cover art for projects without photographs. Always labelled.
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

export function art(kind, seed, label) {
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
  } else {
    for (let x = 0; x < 12; x++) for (let y = 0; y < 6; y++) {
      const v = r();
      body += `<rect x="${70 + x * 72}" y="${50 + y * 62}" width="56" height="46" rx="3" class="${v > 0.78 ? 'a-box a-box--on' : 'a-box'}" style="opacity:${(0.25 + v * 0.75).toFixed(2)}"/>`;
    }
  }
  return `<div class="art art--${kind}" role="img" aria-label="${attr(`Illustration for ${label} (not a photograph)`)}">
    <svg viewBox="0 0 1000 460" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>
    <span class="art__tag">Illustration</span>
  </div>`;
}

// Hero centerpiece: the engineering stack as a system map. Solid nodes are backed by completed
// work; dashed nodes are being learned now. Each node links to its evidence.
export const stackMap = [
  { id: 'rf', label: 'Signals', sub: '2G–5G · RF · DIAMETER', x: 120, y: 360, state: 'solid', detail: 'Netova RF planning and drive-test courses (2025); 5G signaling honeypot.', href: '/credentials/' },
  { id: 'net', label: 'Networks', sub: 'CCNA · TCP/IP · VLANs', x: 300, y: 270, state: 'solid', detail: 'Three Cisco CCNAv7 course completions (2024); 24 h packet capture on MENAWAR.', href: '/credentials/' },
  { id: 'sys', label: 'Systems', sub: 'Linux · Bash · Python', x: 160, y: 150, state: 'solid', detail: 'Linux and Bash courses at DolfinED; Linux engineering labs 001–004.', href: '/journey/' },
  { id: 'cloud', label: 'Cloud', sub: 'AWS · Terraform', x: 430, y: 110, state: 'solid', detail: 'AWS provisioned with Terraform in two team capstones and DolfinED labs.', href: '/projects/secure-cloud-native-devsecops-platform/' },
  { id: 'plat', label: 'Platforms', sub: 'Docker · Kubernetes · CI/CD', x: 560, y: 300, state: 'solid', detail: 'Containers on Kubernetes with GitHub Actions and GitLab CI pipelines.', href: '/projects/intelligent-traffic-management-dashboard/' },
  { id: 'obs', label: 'Observability', sub: 'Prometheus · Grafana', x: 720, y: 170, state: 'solid', detail: 'Prometheus and Grafana on both capstones; network monitor on MENAWAR.', href: '/projects/menawar/' },
  { id: 'sec', label: 'Security', sub: 'SOC · IAM · DFIR · cloud', x: 880, y: 330, state: 'learning', detail: 'The destination. Trivy scanning and secrets remediation done; the 100-session academy started December 2026.', href: '/journey/' },
];
const stackEdges = [['rf', 'net'], ['net', 'sys'], ['sys', 'cloud'], ['net', 'plat'], ['cloud', 'plat'], ['cloud', 'obs'], ['plat', 'obs'], ['plat', 'sec'], ['obs', 'sec']];

export function heroMap() {
  const by = Object.fromEntries(stackMap.map((n) => [n.id, n]));
  const edges = stackEdges.map(([a, b], i) => {
    const A = by[a], B = by[b];
    const d = `M${A.x},${A.y} Q${(A.x + B.x) / 2 + (i % 2 ? 40 : -40)},${(A.y + B.y) / 2 - 30} ${B.x},${B.y}`;
    return `<path id="hm-e${i}" d="${d}" class="hm-edge${B.state === 'learning' ? ' hm-edge--learning' : ''}"/>
      <circle r="3" class="hm-packet"><animateMotion dur="${3 + (i % 3)}s" begin="${i * 0.4}s" repeatCount="indefinite"><mpath href="#hm-e${i}"/></animateMotion></circle>`;
  }).join('');
  const nodes = stackMap.map((n) => `<a class="hm-node hm-node--${n.state}" href="${n.href}" data-hm="${n.id}" aria-label="${attr(`${n.label} — ${n.sub}. ${n.detail}`)}">
      <circle cx="${n.x}" cy="${n.y}" r="${n.id === 'sec' ? 34 : 26}" class="hm-dot"/>
      <circle cx="${n.x}" cy="${n.y}" r="${n.id === 'sec' ? 48 : 38}" class="hm-halo"/>
      <text x="${n.x}" y="${n.y + (n.id === 'sec' ? 62 : 52)}" text-anchor="middle" class="hm-label">${esc(n.label)}</text>
      <text x="${n.x}" y="${n.y + (n.id === 'sec' ? 79 : 69)}" text-anchor="middle" class="hm-sub">${esc(n.sub)}</text>
    </a>`).join('');
  const details = stackMap.map((n) => `<p data-hm-detail="${n.id}" hidden><strong>${esc(n.label)}.</strong> ${esc(n.detail)}</p>`).join('');
  return `<figure class="heromap" data-heromap>
    <svg viewBox="0 0 1000 460" role="group" aria-label="Map of my engineering stack, from signals to security">
      ${edges}${nodes}
    </svg>
    <figcaption>
      <span class="heromap__legend"><i class="lg lg--solid"></i>Backed by completed work <i class="lg lg--learning"></i>Learning now</span>
      <span class="heromap__detail" aria-live="polite"><p data-hm-detail="default">From radio signals to cloud platforms, and now toward security. Select a node.</p>${details}</span>
    </figcaption>
  </figure>`;
}

export function lightboxShell() {
  return `<dialog class="lightbox" data-lightbox aria-label="Image viewer">
    <button class="lightbox__close" type="button" data-lb-close aria-label="Close image viewer">×</button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Previous image">‹</button>
    <figure><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
    <button class="lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Next image">›</button>
  </dialog>`;
}

export { link };
