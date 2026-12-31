# Implementation report: 2027 professional upgrade (v5)

31 December 2026. Local branch only. Nothing was pushed or deployed. The production version is tagged
`v4-production-baseline`.

## Audit
The live home page matched a local build of `main` (`7384b34`), the working tree was clean and all checks passed. The
static generator, the CSP, the contact function and the content model were sound, so they were kept and extended.

## What changed
- **Home**: new headline, identity line, five actions, an interactive hero map linked to real projects, a "right now" strip.
- **Projects**: Vaultora, PulseLink, NexaTel and StratoCore as flagships; ATHAR as its own feature; InfraMind as a shared
  layer; smaller projects only on the projects page.
- **Case studies**: one data-driven template. Planned projects show only the sections they have earned.
- **New pages**: `/roadmap/`, `/inframind/` and four project pages.
- **3AL SERVER**: five series, two documentaries, six Behind the Scenes episodes and eight reels, with filters.
- **GitHub list** on `/projects/`, from a saved snapshot with a "checked on" date.
- **Commands**: `portfolio:sync`, `portfolio:validate`, `/portfolio-update`.
- **Look**: graphite and navy surfaces, less glow, meaningful status colours, a bundled Arabic font.

## Corrected on the way
- Two screenshots of the traffic project had wrong captions (the application page was called Grafana), and one showed a
  server address. Both are fixed.
- The reel dialog sent every visitor to the channel page. It now opens the exact video.
- An obsolete `interest-cohort` directive logged a browser warning on every page.
- Navigation switches to the menu button at 1000 px, so eight links always fit.

## Removed, with the reason
- Tool marquees and rotating columns: decoration that repeated the skills section.
- The full timeline on the home page: it is on `/about/`; the home page keeps five short rows.
- The logo over the channel intro: the intro already shows it.

## Integrations
| Integration | State |
|---|---|
| YouTube feed and thumbnails | Works. Run on 31 Dec 2026: 12 videos |
| GitHub API | Written and unit tested. The build machine was refused by GitHub (403), so the saved data came from public clones. Run the sync once on your computer |
| Instagram | No public feed. Links are added by hand |
| Contact form | Unchanged. Real delivery is still unverified |

## Open items for the owner
See the end of `docs/CONTENT_INVENTORY.md` and the "Not done" column in `docs/PROJECT_STATUS.md`. Test results are in
`docs/QUALITY_REPORT.md`.
