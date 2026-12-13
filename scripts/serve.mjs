// Minimal local static server for dist/ (no dependencies). Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import contactHandler from '../api/contact.js';

// Apply the same global security headers as production (from vercel.json).
const SEC = Object.fromEntries(JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url))).headers[0].headers
  .filter((h) => h.key !== 'Strict-Transport-Security').map((h) => [h.key, h.key === 'Content-Security-Policy' ? h.value.replace('; upgrade-insecure-requests', '') : h.value]));

const ROOT = new URL('../dist/', import.meta.url).pathname;
const PORT = Number(process.argv[2] || process.env.PORT || 4321);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json', '.mp4': 'video/mp4' };

createServer(async (req, res) => {
  // Local stand-in for the Vercel function (uses RESEND_API_KEY / CONTACT_TO from your shell if set).
  if (req.url.startsWith('/api/contact')) { Object.entries(SEC).forEach(([k, v]) => res.setHeader(k, v)); return contactHandler(req, res); }
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  p = normalize(p).replace(/^(\.\.[/\\])+/, '');
  let file = join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); }
  catch { if (!extname(file)) file += '/index.html'; }
  try {
    let body = await readFile(file);
    const headers = { ...SEC, 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' };
    // Compress text like Vercel does, so local Lighthouse runs are comparable.
    if (/\.(html|css|js|svg|xml|txt|json)$/.test(file) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = gzipSync(body); headers['Content-Encoding'] = 'gzip'; }
    res.writeHead(200, headers).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(await readFile(join(ROOT, '404.html')));
  }
}).listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}`));
