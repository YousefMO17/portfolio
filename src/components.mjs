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
  conceptual: 'Conceptual · reference architecture, not built by me',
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

// Hero topology: the portrait sits at the centre of an animated infrastructure map. Each orbit node
// is a technology backed by finished work (solid) or currently being learned (dashed).
export const orbitNodes = [
  ['AWS', 0, -162, 'solid'], ['Terraform', 1, -126, 'solid'], ['Prometheus', 0, -90, 'solid'], ['Kubernetes', 1, -54, 'solid'],
  ['Docker', 0, -18, 'solid'], ['Linux', 1, 18, 'solid'], ['Trivy', 0, 54, 'solid'], ['5G · RF', 1, 90, 'solid'],
  ['SIEM', 0, 126, 'learning'], ['IAM', 1, 162, 'learning'],
].map(([label, ring, a, state]) => ({ label, ring, a, state }));

export function heroTopology(portraitHtml) {
  const C = 300, R = [252, 312];
  const pos = (n) => { const r = R[n.ring], t = (n.a * Math.PI) / 180; return { x: +(C + r * Math.cos(t)).toFixed(1), y: +(C + r * Math.sin(t)).toFixed(1) }; };
  const pts = orbitNodes.map(pos);
  const links = pts.map((p, i) => {
    const q = pts[(i + 3) % pts.length];
    return `<path id="ht-l${i}" d="M${p.x},${p.y} Q${C},${C} ${q.x},${q.y}" class="ht-link"/>
      <circle r="2.6" class="ht-packet"><animateMotion dur="${(4 + (i % 4) * 0.8).toFixed(1)}s" begin="${(i * 0.6).toFixed(1)}s" repeatCount="indefinite"><mpath href="#ht-l${i}"/></animateMotion></circle>`;
  }).join('');
  const nodes = orbitNodes.map((n, i) => {
    const p = pts[i], w = n.label.length * 9.6 + 28;
    return `<g class="ht-node ht-node--${n.state}" transform="translate(${p.x},${p.y})"><rect x="${(-w / 2).toFixed(1)}" y="-17" width="${w.toFixed(1)}" height="34" rx="17"/><text y="5.5" text-anchor="middle">${esc(n.label)}</text></g>`;
  }).join('');
  return `<div class="topo">
    <svg class="topo__svg" viewBox="-100 -70 800 740" aria-hidden="true">
      <defs><radialGradient id="ht-glow"><stop offset="0" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${C}" cy="${C}" r="300" fill="url(#ht-glow)"/>
      <circle cx="${C}" cy="${C}" r="${R[0]}" class="ht-ring"/><circle cx="${C}" cy="${C}" r="${R[1]}" class="ht-ring ht-ring--outer"/>
      <g class="ht-spin">${links}</g>${nodes}
    </svg>
    <div class="topo__portrait">${portraitHtml}</div>
    <p class="topo__legend"><span><i class="lg lg--solid"></i>Used in finished work</span><span><i class="lg lg--learning"></i>Learning now</span></p>
  </div>`;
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
