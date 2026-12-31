# Quality report (v5, 31 December 2026)

Measured on the local production build, served by `scripts/serve.mjs` with gzip and the production security headers.
The live site was not changed or measured for this report.

| Check | Result |
|---|---|
| `npm run portfolio:validate` | 0 content errors, 26 pages built, 27 HTML files with 0 broken links, 25 of 25 unit tests |
| Layout at 375, 390, 768, 1001, 1024, 1200, 1440 and 1920 px | 26 pages × 8 widths = 208 views, no horizontal overflow |
| Browser console | No errors or failed requests in those views |
| axe-core, WCAG 2.1 A and AA + best practices | 0 violations on 26 pages at 390 and 1440 px |
| Interaction script (Playwright) | 13 of 13 passed |

Interactions covered: no video loads before a click; series, topic and search filters; empty state; series cards; reel
dialog, correct YouTube link and Escape; project filters; diagram by keyboard; screenshot viewer; skill filter; demo video;
CV download; mobile menu; page without JavaScript; Arabic direction and font.

## Lighthouse 12, local
| Page | Mobile perf | Desktop perf | Accessibility | Best practices | SEO | Mobile LCP |
|---|---|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 | 100 | 1.1 s |
| `/projects/` | 100 | 100 | 100 | 100 | 100 | 1.1 s |
| `/projects/vaultora/` | 100 | 100 | 100 | 100 | 100 | 0.9 s |
| `/projects/athar/` | 100 | 100 | 100 | 100 | 100 | 1.5 s |
| `/roadmap/` | 100 | 100 | 100 | 100 | 100 | 0.9 s |
| `/creator/` | 99 | 100 | 100 | 100 | 100 | 1.2 s |
| `/about/` | 97 | 100 | 100 | 100 | 100 | 2.6 s |

Cumulative layout shift was 0.001 or less on every page. These are lab numbers from one run on one machine. The live site
over a real network will differ.

## Not verified
- Real delivery of the contact form. It needs `RESEND_API_KEY` and `CONTACT_TO` in Vercel. Until then EmailJS is the fallback.
- Physical phones, Safari and Firefox. Tests ran in Chromium.
