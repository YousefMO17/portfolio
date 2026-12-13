// Renders the social preview card and touch icon with Playwright (dev-only, optional).
// Usage: node scripts/make-social.mjs   (requires `playwright` installed globally or locally)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }
const root = new URL('../public/', import.meta.url).pathname;
const font = (f) => `url('file://${root}fonts/${f}')`;
const card = `<!doctype html><html><head><style>
@font-face{font-family:S;src:${font('instrument-serif-latin-400-normal.woff2')}}
@font-face{font-family:SI;src:${font('instrument-serif-latin-400-italic.woff2')}}
@font-face{font-family:M;src:${font('jetbrains-mono.woff2')}}
body{margin:0;width:1200px;height:630px;background:#0b0e13;color:#ece8df;display:grid;grid-template-columns:1fr 400px;overflow:hidden;
background-image:radial-gradient(700px 400px at 90% 0%,rgba(108,207,191,.12),transparent 60%)}
.t{padding:64px 0 56px 72px;display:flex;flex-direction:column}
.m{font:500 18px M;letter-spacing:.18em}.m b{color:#6ccfbf;font-weight:500}.m i{color:#9b9a95;font-style:normal}
h1{font:400 128px/.9 S;margin:56px 0 18px;letter-spacing:-3px}
h2{font:400 44px SI;color:#6ccfbf;margin:0}
p{font:500 17px/1.5 M;color:#9b9a95;margin:auto 0 0}
img{width:400px;height:630px;object-fit:cover;object-position:50% 25%;filter:saturate(.85)}
</style></head><body><div class="t"><div class="m">YOUSSEF <b>/</b> <i>ENGINEERING</i></div><h1>Youssef<br>Mustafa</h1><h2>Cybersecurity &amp; Cloud Engineering</h2>
<p>Building secure, reliable and observable systems.<br>Final-year ECE student · MTI · Cairo</p></div>
<img src="file://${root}images/profile/portrait-award-1024.webp"></body></html>`;
const icon = `<!doctype html><html><body style="margin:0"><img src="file://${root}favicon.svg" width="180" height="180"></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = mkdtempSync(join(tmpdir(), 'social-'));
writeFileSync(join(tmp, 'card.html'), card); writeFileSync(join(tmp, 'icon.html'), icon);
await p.goto('file://' + join(tmp, 'card.html'), { waitUntil: 'load' }); await p.waitForTimeout(400);
await p.screenshot({ path: `${root}images/social/og-default.jpg`, type: 'jpeg', quality: 85 });
await p.setViewportSize({ width: 180, height: 180 });
await p.goto('file://' + join(tmp, 'icon.html'), { waitUntil: 'load' });
await p.screenshot({ path: `${root}apple-touch-icon.png` });
await b.close();
console.log('Wrote images/social/og-default.jpg and apple-touch-icon.png');
