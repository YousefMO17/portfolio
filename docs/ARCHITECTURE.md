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
| `/` | Home: hero with portrait topology, tool marquee, bento "at a glance", selected work, interactive architectures explorer, ATHAR, experience timeline, competitions and certificate marquee, 3al Server reels |
| `/projects/` | Project explorer (status, area and technology filters) + architectures explorer |
| `/projects/<slug>/` | Case study for every `published: true` project |
| `/about/` | About, education bento, full timeline, skills by evidence, how I work with AI |
| `/creator/` | 3al Server: channel intro, reel gallery (topic filter, silent hover previews, preview dialog), process |
| `/achievements/` | IEEE IC-SIT 2026 and NASA Space Apps 2026 with galleries |
| `/credentials/` | 19 certificates with filters and full-screen viewer |
| `/contact/` | Direct links and the contact form (`POST /api/contact`) |
| `/api/contact` | Vercel Serverless Function, see [CONTACT_SYSTEM.md](CONTACT_SYSTEM.md) |
| `/journal/` | Not generated until a lab or article has `published: true` |

The Engineering Journey page (`/journey/`) was removed in v4 at the owner's request: the roadmap is private.

## Front end (v4, dark engineering design)

- **Design reference**: the owner chose the dark developer-portfolio style of
  `adrianhajdin/portfolio` (JS Mastery). That repository has no licence file, so **no code was copied**.
  Every component here is original vanilla CSS/JS: floating pill navbar, spotlight glows, masked
  technical grid, text-generate headline, bento grid, pointer-following spotlight cards, marquees.
  React Bits, Magic UI, Aceternity UI and Motion were considered and not installed: they need React,
  and this site has no framework or runtime dependencies.
- **CSS** (`public/css/site.css`): one stylesheet, dark only. Midnight navy, blue/cyan/indigo accents,
  Geist (text and display) and JetBrains Mono (labels).
- **JS** (`public/js/site.js`): progressive enhancement only: menu, hide-on-scroll navbar, reveal,
  headline effects, spotlight cards, ARIA tabs, diagram selection and full screen, lightbox, reel previews
  and dialog, filters, case-study TOC, contact form. Every page works without JS.
- **Motion**: CSS transitions and keyframes plus SVG `animateMotion` packets. All of it is disabled under
  `prefers-reduced-motion`. Reel previews never autoplay; only one plays at a time and they are muted.
- **Diagrams** are data (`diagram: { mode, nodes, edges }`) rendered to SVG with a text alternative.
  `mode` is printed on every diagram: implemented, planned or conceptual. `content/architectures.mjs`
  lists the explorer tabs.
- **Illustrations** for projects without photos are procedural SVG, labelled “Illustration”. Reel frames
  are never used as project evidence.
