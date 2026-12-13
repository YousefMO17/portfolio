// Post-build checks: every internal link and asset in dist/ resolves, every <img> has alt,
// no private source files leaked into the build. External links are listed for manual review.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
let errors = 0; const external = new Set();
const resolve = (u) => {
  const path = u.split('#')[0].split('?')[0];
  if (!path) return true;
  const f = join(DIST, path);
  return existsSync(f) && (statSync(f).isFile() || existsSync(join(f, 'index.html')));
};
for (const f of html) {
  const s = readFileSync(f, 'utf8');
  const rel = f.replace(DIST, '/');
  for (const m of s.matchAll(/\s(?:href|src|data-lightbox-open)="([^"]+)"/g)) {
    const u = m[1];
    if (u.startsWith('https://youssefmu.vercel.app')) continue;
    if (/^(https?:)?\/\//.test(u)) { external.add(u); continue; }
    if (/^(mailto:|tel:|#)/.test(u)) continue;
    if (!resolve(u)) { console.error(`✗ ${rel}: broken ${u}`); errors++; }
  }
  for (const m of s.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(',')) {
    const u = part.trim().split(' ')[0]; if (!resolve(u)) { console.error(`✗ ${rel}: broken srcset ${u}`); errors++; }
  }
  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) { console.error(`✗ ${rel}: img without alt`); errors++; }
  for (const m of s.matchAll(/\sid="([^"]+)"/g)) if (s.split(`id="${m[1]}"`).length > 2) { console.error(`✗ ${rel}: duplicate id ${m[1]}`); errors++; break; }
}
const leaked = files.filter((f) => /TARGET-DRAFT|_Current_Verified|\.jpe?g$|photos for me|certificates\//i.test(f) && !f.includes('/images/'));
leaked.forEach((f) => { console.error(`✗ private-looking file in build: ${f}`); errors++; });
console.log(`${html.length} HTML files checked, ${errors} problem(s).`);
console.log(`External links (${external.size}):\n  ` + [...external].sort().join('\n  '));
process.exit(errors ? 1 : 0);
