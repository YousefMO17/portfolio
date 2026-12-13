// POST /api/contact — Vercel Serverless Function (Node 18+, no dependencies).
// Validates a contact-form message on the server and emails it to the owner through Resend.
//
// Environment variables (Vercel → Project → Settings → Environment Variables; never commit them):
//   RESEND_API_KEY   required. Resend API key with "sending access" only.
//   CONTACT_TO       required. The inbox that receives messages (the owner's address).
//   CONTACT_FROM     optional. Defaults to "Portfolio contact <onboarding@resend.dev>", which works on
//                    Resend's free plan without a custom domain (it can only deliver to the account's
//                    own address, which is exactly what a contact form needs).
//   ALLOWED_ORIGINS  optional. Comma-separated extra origins allowed to post (the production domain and
//                    *.vercel.app previews of this project are allowed by default).
//
// Abuse protection: same-origin check, JSON only, 8 KB body cap, honeypot field, minimum time on page,
// strict field validation and length limits, CR/LF stripping (no header injection), a fixed recipient
// (no open relay) and a per-IP rate limit. The limiter is in memory, so it is per function instance:
// good against bursts, not a global quota. Errors never echo internals or secrets.

const LIMITS = { name: [2, 100], email: [5, 200], organization: [0, 120], subject: [2, 150], message: [20, 4000] };
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const WINDOW_MS = 10 * 60 * 1000, MAX_PER_WINDOW = 5;
const hits = new Map(); // ip -> [timestamps]
const recent = new Map(); // fingerprint -> time (duplicate suppression)

const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
};

const oneLine = (s) => String(s ?? '').replace(/[\r\n\t\u2028\u2029]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
const multiLine = (s) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
const html = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function originAllowed(origin, host, extra = '') {
  if (!origin) return true; // same-origin form posts from some browsers omit Origin; other checks still apply
  let o;
  try { o = new URL(origin); } catch { return false; }
  if (host && o.host === host) return true;
  if (o.hostname === 'youssefmu.vercel.app') return true;
  if (/^youssefmu-[a-z0-9-]+-menawer\.vercel\.app$/.test(o.hostname)) return true;
  if ((o.hostname === 'localhost' || o.hostname === '127.0.0.1') && !process.env.VERCEL) return true;
  return extra.split(',').map((x) => x.trim()).filter(Boolean).includes(o.origin);
}

export function validate(input) {
  const v = {
    name: oneLine(input.name), email: oneLine(input.email).toLowerCase(), organization: oneLine(input.organization),
    subject: oneLine(input.subject), message: multiLine(input.message),
  };
  const fields = {};
  for (const [k, [min, max]] of Object.entries(LIMITS)) {
    if (typeof input[k] !== 'string' && !(k === 'organization' && input[k] == null)) { fields[k] = 'This field is required.'; continue; }
    if (v[k].length < min) fields[k] = min > 2 ? `Please write at least ${min} characters.` : 'This field is required.';
    else if (v[k].length > max) fields[k] = `Please keep this under ${max} characters.`;
  }
  if (!fields.email && !EMAIL_RE.test(v.email)) fields.email = 'Please enter a valid email address.';
  return { value: v, fields };
}

export function rateLimited(ip, now = Date.now()) {
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, t] of hits) if (now - t[t.length - 1] > WINDOW_MS) hits.delete(k);
  return list.length > MAX_PER_WINDOW;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body; // Vercel parses JSON for us
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 8192) throw Object.assign(new Error('too large'), { code: 413 }); }
  return JSON.parse(raw || '{}');
}

export default async function handler(req, res, deps = {}) {
  const fetchFn = deps.fetch || globalThis.fetch;
  const env = deps.env || process.env;
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'Method not allowed.' }); }
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Send JSON.' });
  if (Number(req.headers['content-length'] || 0) > 8192) return json(res, 413, { error: 'Message is too large.' });
  if (!originAllowed(req.headers.origin, req.headers.host, env.ALLOWED_ORIGINS)) return json(res, 403, { error: 'Not allowed.' });

  if (!env.RESEND_API_KEY || !env.CONTACT_TO) return json(res, 503, { error: 'The contact service is not configured yet.', code: 'not_configured' });

  let body;
  try { body = await readBody(req); } catch (e) { return json(res, e.code === 413 ? 413 : 400, { error: e.code === 413 ? 'Message is too large.' : 'Invalid request.' }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json(res, 400, { error: 'Invalid request.' });

  const ip = oneLine(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'unknown');
  if (rateLimited(ip)) return json(res, 429, { error: 'Too many messages from this connection. Please try again later or email me directly.' });

  // Bots: honeypot filled or submitted faster than a person can type. Pretend success, send nothing.
  if ((typeof body.website === 'string' && body.website.trim()) || (typeof body.elapsed === 'number' && body.elapsed < 3000)) return json(res, 200, { ok: true });

  const { value: v, fields } = validate(body);
  if (Object.keys(fields).length) return json(res, 422, { error: 'Please check the highlighted fields.', fields });

  const fp = `${v.email}|${v.subject}|${v.message.length}|${v.message.slice(0, 64)}`;
  const now = Date.now();
  if (recent.has(fp) && now - recent.get(fp) < 10 * 60 * 1000) return json(res, 200, { ok: true, duplicate: true });

  const text = `Name: ${v.name}\nEmail: ${v.email}\n${v.organization ? `Organization: ${v.organization}\n` : ''}Subject: ${v.subject}\n\n${v.message}\n\n— Sent from the portfolio contact form`;
  const htmlBody = `<p><strong>Name:</strong> ${html(v.name)}<br><strong>Email:</strong> ${html(v.email)}${v.organization ? `<br><strong>Organization:</strong> ${html(v.organization)}` : ''}<br><strong>Subject:</strong> ${html(v.subject)}</p><p style="white-space:pre-wrap">${html(v.message)}</p><p style="color:#666">Sent from the portfolio contact form</p>`;
  try {
    const r = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'Portfolio contact <onboarding@resend.dev>',
        to: [env.CONTACT_TO], // fixed recipient: never taken from the request
        reply_to: v.email,
        subject: `[Portfolio] ${v.subject}`.slice(0, 180),
        text, html: htmlBody,
      }),
    });
    if (!r.ok) { console.error('contact: provider responded', r.status); return json(res, 502, { error: 'The message could not be delivered right now.' }); }
    recent.set(fp, now);
    if (recent.size > 2000) recent.clear();
    return json(res, 200, { ok: true });
  } catch {
    console.error('contact: provider request failed');
    return json(res, 502, { error: 'The message could not be delivered right now.' });
  }
}
