# Quality report (v4, 13 December 2026)

All results below were measured on the local production build (`node src/build.mjs`, served by
`scripts/serve.mjs` with gzip and the production security headers). The Vercel preview is behind Vercel
login, so it could not be measured from the build machine.

## Build and link checks
`node scripts/check.mjs`: 20 pages, 21 HTML files, **0 problems** (internal links, `src`/`srcset`, lightbox
targets, alt text, duplicate ids, private-file leaks).

## Accessibility (axe-core 4, WCAG 2.0/2.1/2.2 A+AA + best practices)
**0 violations** on 15 pages (home, projects, 7 case studies, about, 3al Server, achievements, credentials,
contact, 404), with reduced motion. One issue found during the redesign (`aria-label` on a paragraph) was fixed.

## Responsive
No horizontal overflow at 360, 390, 430, 768, 1024, 1440 and 1920 px on any of those pages. The floating
navbar never overlaps content (tested).

## Interaction tests (Playwright) — 30/30 passed
Mobile menu and Escape, no links to the removed journey page, `/journey/` returns 404, CV is a real PDF,
navbar does not overlap the hero, architecture tabs (click and arrow keys), project filters and search, empty
state, diagram keyboard selection, case-study TOC, lightbox (open, arrows, Escape), no reel video loaded on
page load, hover plays one muted preview, reel dialog opens and closes, only one video plays at a time, reel
topic filter, credential filter, form validation and focus, `/api/contact` 503 when unconfigured, honeypot
blocks sending, valid message goes through (provider mocked), no page errors.

## Contact function — 12/12 unit tests passed (`npm test`)
See [CONTACT_SYSTEM.md](CONTACT_SYSTEM.md). Real email delivery is **not yet verified** (needs the Resend key).

## Lighthouse 12 (local, gzip on)
| Page | Mobile perf | Desktop perf | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 | 100 |
| `/creator/` | 99 | 100 | 100 | 100 | 100 |
| DevSecOps case study | 100 | 100 | 100 | 100 | 100 |

CLS 0.000–0.002. Mobile LCP 1.5–2.2 s (simulated slow 4G).

## Weight
CSS ~13 KB gzip · JS ~7 KB gzip · fonts 2 WOFF2 files · images WebP. Reel previews are 74–162 KB each,
5 s, silent, `preload="none"`, loaded only on hover or tap. Channel intro 1.5 MB, `preload="none"`.
