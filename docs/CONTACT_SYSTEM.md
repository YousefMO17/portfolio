# Contact system

The contact form on `/contact/` posts JSON to **`/api/contact`**, a Vercel Serverless Function
(`api/contact.js`, Node 18+, no dependencies). The function validates the message on the server and
emails it to the owner through **Resend**. No database is used.

```
browser form ──POST JSON──▶ /api/contact ──HTTPS + API key──▶ Resend ──▶ owner's inbox
      │ (503 = not configured, 404/405 = no function)
      └──────────── fallback ──▶ EmailJS REST API ──▶ owner's inbox
```

## Why Resend

| Option | Free tier | Needs a custom domain | Secret stays server-side | Verdict |
|---|---|---|---|---|
| **Resend** | 3,000 emails/month, 100/day | No: `onboarding@resend.dev` can send to the account's own address | Yes (Vercel env var) | **Chosen** |
| Formspree | 50 submissions/month | No | Not needed (form ID is public) | Fine, but the low quota and third-party form endpoint give less control |
| EmailJS (old setup) | 200/month | No | No: runs in the browser with a public key | Kept only as a fallback |

Limits were checked in December 2026; re-check the providers' pricing pages before relying on them.

## Configuration (one-time, by the owner)

1. Create a free account at resend.com with the inbox that should receive messages.
2. Create an API key with **Sending access** only.
3. Vercel → project `youssef_mu` → Settings → Environment Variables, for Production and Preview:
   - `RESEND_API_KEY` = the key
   - `CONTACT_TO` = the receiving inbox (must be the Resend account's own address while using `onboarding@resend.dev`)
   - optional `CONTACT_FROM` (only after verifying a domain in Resend), optional `ALLOWED_ORIGINS`
4. Redeploy. Until these are set the function answers `503` and the page falls back to EmailJS, so the form
   keeps working.

Never commit the key. `.env*` is git-ignored.

## Protections

| Threat | Control |
|---|---|
| Open relay | Recipient is fixed by `CONTACT_TO`; nothing in the request can add recipients, CC or BCC |
| Header injection | CR/LF and control characters stripped from single-line fields; email validated with a strict pattern; the visitor's address only goes into `reply_to` |
| Spam bots | Honeypot field and a 3-second minimum time on page (silently accepted, nothing sent) |
| Flooding | 5 messages per IP per 10 minutes (in memory, per function instance), 8 KB body cap, JSON only |
| Duplicates | The same message is not sent twice within 10 minutes; the button is disabled while sending |
| Cross-site posting | Origin must be the production domain, this project's Vercel previews or localhost in development |
| Oversized input | Name 100, email 200, organization 120, subject 150, message 20–4,000 characters (client and server) |
| Information leaks | Generic error messages; provider status codes and keys are never returned or logged |
| XSS in the email | All fields are HTML-escaped in the HTML part |

The in-memory rate limit is per instance, so a determined attacker spread across many instances is not fully
stopped. If abuse ever appears, add Vercel's firewall rate limiting or a CAPTCHA.

## Tests

`npm test` runs `tests/contact.test.mjs` (Node's built-in test runner, provider mocked): valid message,
invalid email, empty fields, oversized message, header injection, honeypot and timing, duplicates, rate
limit, wrong method / content type / origin, missing configuration and provider failure. Last run: 12/12 pass.

**Real delivery has not been verified yet.** It needs the Resend key in Vercel (above). After that, send one
message from the preview URL and confirm it arrives in the inbox.
