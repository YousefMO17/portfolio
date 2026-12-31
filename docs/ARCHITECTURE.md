# Architecture

## Decision: keep it static, add a tiny generator

The v2 site was a single `index.html` + `style.css` + `script.js` with no build step. v3 needed many
pages (case studies, credentials, the 3al Server channel) and a content model that can be edited without touching
markup. Options considered:

| Option | Why not / why |
|---|---|
| Next.js / Astro | Great tools, but add hundreds of dependencies, a supply-chain surface and upgrade work for a site that is mostly text, images and SVG. |
| Client-side rendering from JSON | Hurts SEO and first paint. |
| **Zero-dependency Node generator (chosen)** | Template literals in `src/`, content in `content/`. Output is plain HTML, so it is fast, crawlable, easy to audit, and builds on Vercel with no install step. |

## Build

`node src/build.mjs`:
1. Deletes and recreates `dist/`, copying `public/` into it.
2. Imports every `content/*.mjs` file.
3. Renders each page through `layout()` and writes `dist/<route>/index.html`.
4. Reads WebP headers to put real `width`/`height` on every image (no layout shift) and fails the
   build if an image or its alt text is missing.
5. Writes `sitemap.xml` and `robots.txt`.

## Routes

| Route | Source |
|---|---|
| `/` | Hero map, "right now" strip, flagship projects, ATHAR, completed work, focus and experience, roadmap teaser, recognition, 3AL SERVER |
| `/projects/` | Project explorer with filters, InfraMind strip, architectures explorer, GitHub list |
| `/projects/<slug>/` | Case study for every project that is not `published: false`. Sections appear only when their data exists |
| `/roadmap/` | January to August 2027, with finished work kept in its own section |
| `/inframind/` | The shared monitoring capability, and what each project has today |
| `/about/` | About, education, timeline, skills by evidence, how I work with AI |
| `/creator/` | 3AL SERVER: series, documentaries, short videos with filters, writing |
| `/achievements/` | IEEE IC-SIT 2026 and NASA Space Apps 2026 with galleries |
| `/credentials/` | 19 certificates with filters and full-screen viewer |
| `/contact/` | Direct links and the contact form (`POST /api/contact`) |
| `/api/contact` | Vercel Serverless Function, see [CONTACT_SYSTEM.md](CONTACT_SYSTEM.md) |
| `/journal/` | Not generated until a lab or article has `published: true` |

The Engineering Journey page (`/journey/`) was removed in v4 because it exposed private sessions and labs. The 2027 roadmap
is a separate, forward-looking page that the owner asked for. It must not bring the private material back.

## Synced data
`npm run portfolio:sync` saves public YouTube and GitHub data in `content/synced/`. The build merges it under the
hand-written content: a manual value always wins, and a video that exists only in the feed is never shown. The browser
makes no third-party requests, which keeps the CSP strict and removes rate limits for visitors.
`scripts/lib/` holds the pure functions, with tests in `tests/`.

## Front end (v5, cyber infrastructure)
- **Design**: evolved from v4. Deep navy and graphite, one cyan accent, and status colours that carry meaning: emerald for
  finished, amber for building, violet and dashed for planned. Gradient text only in the hero and the footer.
- **CSS** (`public/css/site.css`): one stylesheet, dark only. Geist, JetBrains Mono and IBM Plex Sans Arabic, self-hosted.
  The Arabic font loads only when a page contains Arabic.
- **JS** (`public/js/site.js`): progressive enhancement only. Every page works without it.
- **Motion**: SVG packets in the hero map and diagrams. Off on small screens (hero) and with `prefers-reduced-motion`.
- **Diagrams** are data rendered to interactive SVG, with a card list on phones and a text list for everyone. The mode is
  printed on each one: implemented, simulated, proposed or conceptual.
- **Illustrations** are original SVG with a visible label. Animations from videos are never project evidence.
