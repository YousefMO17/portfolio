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
@font-face{font-family:G;src:${font('geist.woff2')};font-weight:100 900}
@font-face{font-family:M;src:${font('jetbrains-mono.woff2')}}
body{margin:0;width:1200px;height:630px;background:#070a14;color:#eef2fb;font-family:G;position:relative;overflow:hidden;
background-image:linear-gradient(rgba(150,172,222,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(150,172,222,.07) 1px,transparent 1px);background-size:60px 60px}
.t{position:absolute;left:68px;top:64px;width:690px;height:502px;display:flex;flex-direction:column}
.n{font-size:31px;font-weight:650}.r{font-size:23px;color:#b7c0d6;margin-top:6px}
h1{font-size:84px;line-height:.99;letter-spacing:-.045em;font-weight:720;margin:52px 0 0}h1 span{color:#5ee0f4}
.l{margin-top:auto;display:flex;gap:12px;font:500 19px M}.l b{font-weight:500;padding:11px 17px;border-radius:11px;border:1.5px solid rgba(94,224,244,.5);background:#0e1424}.l b.w{border:1.5px dashed #f5c26b}
.p{position:absolute;right:68px;top:64px;width:364px;height:502px;border-radius:26px;overflow:hidden;border:1.5px solid rgba(94,224,244,.5);box-sizing:border-box}.p img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
</style></head><body><div class="t"><div class="n">Youssef Mustafa</div><div class="r">Electrical &amp; Communications Engineering student</div><h1>Building <span>secure, scalable</span> infrastructure.</h1>
<div class="l"><b>Cybersecurity</b><b>Cloud</b><b>Networks</b></div></div>
<div class="p"><img src="file://${root}images/profile/portrait-night-680.webp"></div></body></html>`;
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
