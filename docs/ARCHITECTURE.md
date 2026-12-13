# Architecture

## Decision: keep it static, add a tiny generator

The v2 site was a single `index.html` + `style.css` + `script.js` with no build step. v3 needed many
pages (case studies, journey, credentials) and a content model that can be edited without touching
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
| `/` | Home: hero, system map, selected work, focus, MENAWAR diagram, ATHAR, skills, timeline, competitions, journey metrics, 3al Server creator section, contact |
| `/projects/` | Project explorer (status, area and technology filters) + planned academy projects |
| `/projects/<slug>/` | Case study for every `published: true` project |
| `/about/` | About, education, full timeline, skills, how I work with AI, 3al Server creator section |
| `/journey/` | Five tracks, 100 sessions, 12 projects + CAP-01 + ATHENA, 300 labs, 240 Linux labs, cloud roadmap, 30 crash courses |
| `/achievements/` | IEEE IC-SIT 2026 and NASA Space Apps 2026 with galleries |
| `/credentials/` | 19 certificates with filters and full-screen viewer |
| `/contact/` | Direct links and EmailJS form |
| `/journal/` | Not generated until a lab or article has `published: true` |

## Front end

- **CSS** (`public/css/site.css`): one stylesheet, custom properties for dark and light themes.
  Palette: charcoal/midnight navy, off-white, restrained teal, brass accent. Type: Instrument Serif
  (display), Geist (text), JetBrains Mono (labels).
- **JS** (`public/js/site.js`, ~10 KB): progressive enhancement only — theme, menu, scroll reveal,
  headline split, diagram selection and full screen, lightbox (`<dialog>`), filters, case-study
  table of contents, reading progress, contact form. Every page works without JS.
- **Motion**: CSS transitions + SVG `animateMotion` for data flowing along diagram edges, cross-document
  View Transitions where supported. All of it is disabled under `prefers-reduced-motion`.
- **Diagrams** are data (`diagram: { mode, nodes, edges }`) rendered to SVG with a text alternative.
  `mode` is printed on every diagram: implemented, planned or conceptual.
- **Illustrations** for projects without photos are procedural SVG, labelled “Illustration”.
