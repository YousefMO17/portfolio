// Small helpers shared by the templates. No dependencies.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = new URL('..', import.meta.url).pathname;
export const PUBLIC = join(ROOT, 'public');

export const esc = (v = '') =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const attr = esc;
export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const join_ = (arr, sep = '') => arr.filter(Boolean).join(sep);
export const isExternal = (href) => /^https?:\/\//.test(href);

// Read width/height from a WebP file header (VP8, VP8L, VP8X).
const dimCache = new Map();
export function webpSize(file) {
  if (dimCache.has(file)) return dimCache.get(file);
  if (!existsSync(file)) throw new Error(`Missing image: ${file}`);
  const b = readFileSync(file);
  const chunk = b.toString('ascii', 12, 16);
  let w, h;
  if (chunk === 'VP8X') { w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3); }
  else if (chunk === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  else if (chunk === 'VP8L') { const bits = b.readUInt32LE(21); w = 1 + (bits & 0x3fff); h = 1 + ((bits >> 14) & 0x3fff); }
  else throw new Error(`Unknown WebP chunk in ${file}`);
  const r = { w, h };
  dimCache.set(file, r);
  return r;
}

// Responsive <img>. `base` is '/images/…/name' without the -<width>.webp suffix.
export function img(base, { widths = [640, 1280], alt, sizes = '100vw', cls = '', eager = false, extra = '' } = {}) {
  if (alt === undefined) throw new Error(`Image ${base} needs alt text`);
  const files = widths.map((w) => {
    const href = `${base}-${w}.webp`;
    return { href, ...webpSize(join(PUBLIC, href)) };
  });
  const largest = files[files.length - 1];
  const srcset = files.map((f) => `${f.href} ${f.w}w`).join(', ');
  return `<img src="${largest.href}" srcset="${srcset}" sizes="${attr(sizes)}" width="${largest.w}" height="${largest.h}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${extra ? ' ' + extra : ''}>`;
}

export function link(href, label, cls = '') {
  const ext = isExternal(href);
  return `<a href="${attr(href)}"${cls ? ` class="${cls}"` : ''}${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}${ext ? '<span class="ext" aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
}

export const statusLabel = {
  completed: 'Completed', 'in-progress': 'In progress', planned: 'Planned', concept: 'Concept', archived: 'Archive',
  verified: 'Verified', 'requires-verification': 'Requires verification', done: 'Done',
};
export const badge = (status) => `<span class="badge badge--${attr(status)}">${esc(statusLabel[status] || status)}</span>`;
