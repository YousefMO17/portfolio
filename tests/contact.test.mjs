// Tests for api/contact.js. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler, { validate, originAllowed } from '../api/contact.js';

const env = { RESEND_API_KEY: 'test_key', CONTACT_TO: 'owner@example.com' };
let ipN = 0;
function call(body, { headers = {}, method = 'POST', e = env, fetch } = {}) {
  const sent = [];
  const f = fetch || (async (url, opts) => { sent.push({ url, opts: { ...opts, body: JSON.parse(opts.body) } }); return { ok: true, status: 200 }; });
  return new Promise((resolve) => {
    const res = { statusCode: 0, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, body: JSON.parse(b), sent }); } };
    const req = { method, body, headers: { 'content-type': 'application/json', origin: 'https://youssefmu.vercel.app', host: 'youssefmu.vercel.app', 'x-real-ip': `10.0.0.${++ipN}`, ...headers } };
    handler(req, res, { fetch: f, env: e });
  });
}
const good = { name: 'Test Person', email: 'person@example.org', organization: 'ACME', subject: 'Internship', message: 'Hello, this is a real message about a role.', website: '', elapsed: 9000 };

test('valid message is sent to the fixed recipient with reply-to set', async () => {
  const r = await call({ ...good });
  assert.equal(r.status, 200); assert.equal(r.sent.length, 1);
  const b = r.sent[0].opts.body;
  assert.deepEqual(b.to, ['owner@example.com']); assert.equal(b.reply_to, 'person@example.org');
  assert.match(b.subject, /^\[Portfolio\] Internship$/);
  assert.equal(r.sent[0].opts.headers.Authorization, 'Bearer test_key');
});
test('invalid email is rejected with a field error', async () => {
  const r = await call({ ...good, email: 'not-an-email' }); assert.equal(r.status, 422); assert.ok(r.body.fields.email); assert.equal(r.sent.length, 0);
});
test('empty fields are rejected', async () => {
  const r = await call({ ...good, name: '', subject: '', message: '' }); assert.equal(r.status, 422);
  assert.ok(r.body.fields.name && r.body.fields.subject && r.body.fields.message);
});
test('oversized message is rejected', async () => {
  const r = await call({ ...good, message: 'x'.repeat(4001) }); assert.equal(r.status, 422); assert.match(r.body.fields.message, /under 4000/);
  const r2 = await call({ ...good }, { headers: { 'content-length': '9000' } }); assert.equal(r2.status, 413);
});
test('header injection is neutralised (CR/LF stripped, recipient fixed)', async () => {
  const r = await call({ ...good, subject: 'Hi\r\nBcc: victim@example.com', name: 'A\nB', email: 'person@example.org' });
  assert.equal(r.status, 200); const b = r.sent[0].opts.body;
  assert.ok(!/[\r\n]/.test(b.subject)); assert.deepEqual(b.to, ['owner@example.com']); assert.ok(!('bcc' in b));
  const r2 = await call({ ...good, email: 'a@b.com\r\nBcc: x@y.com' }); assert.equal(r2.status, 422);
});
test('honeypot and too-fast submissions are swallowed without sending', async () => {
  const r = await call({ ...good, website: 'http://spam' }); assert.equal(r.status, 200); assert.equal(r.sent.length, 0);
  const r2 = await call({ ...good, elapsed: 500 }); assert.equal(r2.status, 200); assert.equal(r2.sent.length, 0);
});
test('duplicate submission is not sent twice', async () => {
  const m = { ...good, message: 'A unique message for the duplicate test, long enough.' };
  const a = await call(m), b = await call(m);
  assert.equal(a.sent.length, 1); assert.equal(b.sent.length, 0); assert.equal(b.body.duplicate, true);
});
test('rate limit: sixth message from one IP in 10 minutes gets 429', async () => {
  let last;
  for (let i = 0; i < 6; i++) last = await call({ ...good, message: `Rate limit test message number ${i} padding text.` }, { headers: { 'x-real-ip': '192.0.2.77' } });
  assert.equal(last.status, 429);
});
test('wrong method, wrong content type and foreign origin are refused', async () => {
  assert.equal((await call(good, { method: 'GET' })).status, 405);
  assert.equal((await call(good, { headers: { 'content-type': 'text/plain' } })).status, 415);
  assert.equal((await call(good, { headers: { origin: 'https://evil.example' } })).status, 403);
});
test('missing configuration returns 503 so the page can fall back', async () => {
  const r = await call(good, { e: {} }); assert.equal(r.status, 503); assert.equal(r.body.code, 'not_configured');
});
test('provider failure returns 502 without leaking details', async () => {
  const r = await call({ ...good, message: 'Provider failure test message, long enough.' }, { fetch: async () => ({ ok: false, status: 401 }) });
  assert.equal(r.status, 502); assert.doesNotMatch(JSON.stringify(r.body), /401|key|resend/i);
});
test('helpers', () => {
  assert.equal(validate(good).fields.email, undefined);
  assert.ok(originAllowed('https://youssefmu-git-portfolio-v3-engineering-redesign-menawer.vercel.app', 'x'));
  assert.ok(!originAllowed('https://youssefmu.vercel.app.evil.com', 'x'));
});
