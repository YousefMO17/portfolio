# Security review — portfolio v3 (December 2026)

Scope: this repository, its build output and the Vercel configuration. Reviewed by Claude (AI) at the
owner's request; findings below were checked with commands, not assumed.

## Summary
| Area | Result |
|---|---|
| Dependencies | **None at runtime or build time.** No `node_modules`, no lockfile, nothing to patch. |
| Third-party scripts | **None.** v2 loaded the EmailJS SDK from jsDelivr and Google Fonts; v3 calls the EmailJS REST API with `fetch` and self-hosts fonts. |
| Content Security Policy | `default-src 'self'`; scripts only from self (no inline scripts, no `eval`); `media-src 'self'` for the self-hosted channel intro; `connect-src` adds only `https://api.emailjs.com`; `frame-ancestors 'none'`; `object-src 'none'`. `style-src-attr 'unsafe-inline'` is allowed for CSS custom properties in `style=""` attributes (no script risk). Verified locally with zero CSP violations across all pages. |
| Other headers | HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, mic, geolocation, payment, USB off), `COOP: same-origin`, `X-Frame-Options: DENY`. |
| XSS | All content is escaped at build time by `esc()`. The only runtime `innerHTML` writes use build-time content (diagram descriptions, headline words, a fixed error message), never user input. |
| Secrets | `git grep` over the full history found no API keys, tokens or private keys. The EmailJS *public* key is designed to be exposed in the browser. |
| Contact form | Client validation, length limits, honeypot field, 3-second minimum time on page, honest error message with a direct email fallback, no fake success. **Recommended:** in the EmailJS dashboard, restrict the service to the `youssefmu.vercel.app` origin and enable its rate limit/CAPTCHA option. |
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
4. EmailJS abuse protection depends on dashboard settings outside this repo (see above).
