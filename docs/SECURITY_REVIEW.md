# Security review — portfolio v4 (December 2026)

Scope: this repository, its build output and the Vercel configuration. Reviewed by Claude (AI) at the
owner's request; findings below were checked with commands, not assumed.

## Summary
| Area | Result |
|---|---|
| Dependencies | **None at runtime or build time.** No `node_modules`, no lockfile, nothing to patch. |
| Third-party scripts | **None.** v2 loaded the EmailJS SDK from jsDelivr and Google Fonts; v3/v4 self-host fonts and use no SDKs. No React or animation libraries are installed. |
| Content Security Policy | `default-src 'self'`; scripts only from self (no inline scripts, no `eval`); `media-src 'self'` for the self-hosted channel intro; `connect-src` adds only `https://api.emailjs.com`; `frame-ancestors 'none'`; `object-src 'none'`. `style-src-attr 'unsafe-inline'` is allowed for CSS custom properties in `style=""` attributes (no script risk). Verified locally with zero CSP violations across all pages. |
| Other headers | HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, mic, geolocation, payment, USB off), `COOP: same-origin`, `X-Frame-Options: DENY`. |
| XSS | All content is escaped at build time by `esc()`. The only runtime `innerHTML` writes use build-time content (diagram descriptions, headline words, a fixed error message), never user input. |
| Secrets | `git grep` over the full history found no API keys, tokens or private keys. `RESEND_API_KEY` and `CONTACT_TO` live only in Vercel environment variables, read by `api/contact.js` on the server and never logged or returned. The EmailJS *public* key is designed to be exposed in the browser. |
| Contact API (`/api/contact`) | Vercel function. POST + JSON only (405/415), 8 KB body cap (413), origin allow-list (403), server-side validation and length limits, CR/LF stripped from every header-bound field (no header injection), fixed recipient from `CONTACT_TO` (no open relay; visitor address only in `reply_to`), honeypot + 3-second timing check, rate limit 5 requests per IP per 10 minutes, duplicate suppression, HTML-escaped mail body, generic error messages. 12 unit tests (`npm test`). The rate limit is in-memory per function instance, so it is best-effort, not a hard guarantee. |
| Contact form (browser) | Client validation, honest errors with a direct email fallback, no fake success. Uses the API; falls back to the EmailJS REST API only while the API is not configured (503/404/405). **Recommended:** in the EmailJS dashboard, restrict the service to the `youssefmu.vercel.app` origin. |
| External links | All use `target="_blank" rel="noopener noreferrer"` and announce “opens in a new tab”. |
| Source maps / build output | No source maps; `dist/` is git-ignored; `scripts/check.mjs` fails the build check if a raw photo, PDF draft or other private-looking file reaches `dist/`. |
| Private materials | Target CV drafts, original photos and certificate scans are **not** in the repository. Only processed, metadata-stripped WebP copies are published. `.gitignore` blocks `data/`, `private/`, `.env*`, `*.pcap`. |
| Image metadata | All published images are re-encoded with `-strip` (no EXIF, no GPS). |
| Personal data | Phone number and street-level address (present on v2) removed from the site. Email kept (it is on the public CV). Student ID numbers on the MENAWAR plaque are blurred; DolfinED certificate IDs masked. |
| Analytics / tracking | None. |

## Residual risks and follow-ups
1. **Git history** still contains the v2 site with the phone number. It was already public; rewriting
   history would need a force-push, which was not done. Decide whether that matters.
2. **Team photos** (IEEE award photo, NASA team selfie) show other people. Resolved: the owner
   confirmed the teammates agreed (December 2026). Teammates are still not named without approval.
3. **Downloadable CV** contains the phone number by the owner's choice.
4. EmailJS abuse protection (fallback path) depends on dashboard settings outside this repo.
5. **Real email delivery is not verified yet.** It needs the owner's Resend key and `CONTACT_TO` set
   in Vercel, then one real test message (see `docs/CONTACT_SYSTEM.md`).
6. The Engineering Journey (roadmap, sessions, labs) was removed from the site and repository at the
   owner's request; it still exists in git history before v4.
