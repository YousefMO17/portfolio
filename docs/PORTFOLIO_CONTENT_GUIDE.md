# Content guide

Every page is generated from `content/`. Edit data there, then run `npm run portfolio:validate`.

## Status words
| Status | Use it when |
|---|---|
| `planned` | Nothing exists yet. Shown dashed, with "Concept illustration" and no evidence sections. |
| `learning` | A subject being studied, or a notebook of small labs. |
| `in-development` | Real code exists and work continues. |
| `prototype` | It runs end to end once. |
| `tested` | It has repeatable tests with saved results. |
| `completed` | The agreed scope is finished and documented. |
| `archived` | Old work, kept for reference. |

Dates never change a status. Diagrams have their own label: `implemented`, `simulated`, `proposed`, `conceptual`.

## Projects
Larger projects have their own file in `content/projects/`; the rest are in `content/projects.mjs`.
`tier` decides where a project appears: `flagship`, `graduation`, `team` (home page) or `small` (projects page only).

A section appears only when its field exists, so a planned project stays short:

| Section | Field |
|---|---|
| Overview, challenge, objectives | `summary`, `statusNote`, `scope`, `problem`, `objectives` |
| Implemented / developing / planned | `scopeLists: { implementedLabel, implemented, developing, planned }` |
| Architecture and component roles | `architecture`, `diagram: { mode, caption, nodes, edges }` |
| Stack, data flow | `tech`, `dataflow: [{ t, d }]` |
| Contribution, team | `contribution`, `team` |
| Decisions | `decisions: [{ q, why, cost }]` |
| Reliability, security | `reliability`, `security` |
| Problems and fixes | `challenges: [{ p, c, f }]` |
| Test results | `results: [{ k, v }]` and `resultsNote` (the source) |
| Demo, screenshots | `video`, `screens: [{ src, alt, caption }]` |
| Milestones, future | `milestones: [{ label, state }]`, `doneWhen`, `planned` |
| Monitoring | `inframind: { now, next }` |
| Buttons | `links` (the first one is the main button) |

Diagram nodes sit on a 1000 × 460 canvas and are 150 × 58. On phones the same data becomes a list of cards.

## Finishing a planned project's first milestone
1. Change `status` to `in-development` and remove `evidence: 'concept'`.
2. Add `scopeLists`, `links` and only the evidence that exists.
3. Set the diagram to `implemented`, with `state: 'planned'` on nodes that are not built.
4. Give the matching item in `content/roadmap.mjs` the same status. The validator compares them.

## Videos
1. Publish on YouTube first, then run `npm run portfolio:sync`. New public videos are listed as unresolved.
2. Add an entry to `content/videos.mjs`. For an episode of «هندسة خلف الكواليس»:
   ```js
   behind(7, 'VIDEO_ID_11', '2027-01-04', { title: '…', titleAr: '…', topic: 'infra', summary: '…', related: ['…'] }),
   ```
   For a documentary, copy the `internet-24h` entry. Set `featured: true` on the one that should lead.
3. Run the sync again. It saves the thumbnail in `public/images/videos/` and fills an empty date.

A new series is one entry in `content/series.mjs`. Its filter appears when it has a video.

## Skills
`skills` entries are `s(name, level, via, href)`. `applied` and `trained` need evidence in `via`. No percentages.
