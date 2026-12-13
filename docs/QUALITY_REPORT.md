# Quality report — portfolio v3 (13 December 2026)

All results below were measured on the local build (`scripts/serve.mjs` with gzip, Chromium via
Playwright). Production numbers on Vercel may differ; re-run after the preview deploy.

## Build and link checks
`node src/build.mjs && node scripts/check.mjs` → 20 pages, **0 problems** (internal links, image
`src`/`srcset`, alt text, duplicate ids, private-file leaks). 15 external links listed for review;
all point to GitHub repositories confirmed to exist via the GitHub API on 13 Dec 2026, LinkedIn, and
the Wokwi simulation (could not be fetched from the build environment's network; verify manually).

## Accessibility (axe-core 4, WCAG 2.0/2.1/2.2 A+AA + best practices)
15 pages × dark and light themes: **0 violations** (after fixing heading order and one light-theme
badge contrast issue). Also: skip link, visible focus rings, keyboard-operable diagrams
(`role=button`, Enter/Space), native `<dialog>` lightbox with focus return, labelled form fields with
inline errors and focus on the first invalid field, text alternatives for every diagram,
`prefers-reduced-motion` honoured. Not tested: real screen readers (VoiceOver/NVDA).

## Responsive
No horizontal overflow on any of the 15 pages at 360, 390, 430, 768, 1024, 1440 and 1920 px.
Mobile has its own layouts for navigation, hero, timeline, galleries and journey lists.

## Interaction tests (Playwright) — 18/18 passed
Mobile menu open/Escape close · theme toggle and persistence · CV download returns a PDF · project
status filter · technology search · empty state · diagram keyboard selection · case-study table of
contents · lightbox open, arrow navigation, Escape close · credential filter · form validation and
focus · honeypot blocks submission · no page errors.
Not tested: a real EmailJS send (the build environment cannot reach api.emailjs.com).

## Lighthouse 12 (local, gzip on)
| Page | Mobile perf | Desktop perf | A11y | Best practices | SEO |
|---|---|---|---|---|---|
| `/` | 96 | 100 | 100 | 100 | 100 |
| `/projects/` | 90 | 100 | 100 | 100 | 100 |
| `/projects/menawar/` | 90 | 100 | 100 | 100 | 100 |
| `/journey/` | 100 | 100 | 100 | 100 | 100 |
| `/achievements/` | 100 | 100 | 100 | 100 | 100 |
| `/credentials/` | 98 | 100 | 100 | 100 | 100 |

CLS is 0–0.002 everywhere. Mobile LCP is 1.5–3.7 s under simulated slow 4G; the largest cost on
`/projects/` and case studies is the 1280-px cover image and the headline entrance animation.
Trade-off accepted for now; a 960-px intermediate image size would recover a few points.

## Weight
CSS 10 KB gzip · JS 5 KB gzip · fonts 4 WOFF2 files (120 KB total, two preloaded) · images WebP,
2.9 MB total across 78 files, served by `srcset`. Channel intro video 1.5 MB (H.264, 10 s),
`preload="none"`, so it downloads only when someone presses play.
