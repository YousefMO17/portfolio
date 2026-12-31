---
name: portfolio-update
description: Update this portfolio with evidence. Use when a project, video, certificate, skill, roadmap item, screenshot or CV changes, or when the owner runs /portfolio-update.
---

# Portfolio update

The owner describes what changed, for example `/portfolio-update Vaultora milestone 03 is finished` or
`/portfolio-update new documentary on YouTube`. With no description, run steps 1 and 3 and report what is out of date.

## Rules that never bend
- Read `CLAUDE.md` first. No invented results, dates, links, views, certifications or screenshots.
- A status moves up only with evidence you opened yourself: a repository, a test report, a public URL, a certificate.
- Planned projects have no screenshots, results or repository links. `portfolio:validate` enforces this.
- The repository is public. Never write unpublished video titles, private project details, tokens or personal data in it.
- Do not push, open a pull request, deploy or publish unless the owner asks for that in this conversation.

## Steps
1. **Inspect.** `git status`, current branch, last commits. Keep uncommitted work. Work on a branch, never on `main`.
2. **Review the change.** Name the content files it touches (table below) and what is already there.
3. **Discover evidence.** Run `npm run portfolio:sync`. Read the project's public repository: README, test evidence, releases.
   Videos listed as unresolved are public on YouTube but missing from the site. If a source is blocked, keep the snapshot and say so.
4. **Locate or create assets.** Prefer real screenshots from the owner's repositories. Check each one for names, tokens, IP
   addresses and private data, and cover what you find. Otherwise draw an original SVG and label it. Record it in `docs/ASSET_SOURCES.md`.
5. **Update the content files.** Edit data, not templates. Manual values always win over synced ones.
6. **Update components** only when the data cannot express the change.
7. **Validate.** `npm run portfolio:validate` must pass. Then open each new external link once.
8. **Look at it.** `npm run dev`, then check the changed pages at 390 px and 1440 px, with Arabic text and the keyboard.
9. **Build and commit locally.** Update `docs/PROJECT_STATUS.md` or `docs/CONTENT_INVENTORY.md` when a status changed.
10. **Report** in the owner's language: what changed, the evidence for it, test results, what is unresolved, and the one
    next action. Ask before pushing.

## Where things live
| Change | File |
|---|---|
| Project status, results, case study | `content/projects/<slug>.mjs` (flagships, ATHAR) or `content/projects.mjs` |
| Roadmap | `content/roadmap.mjs` (its status must equal the project's status) |
| Video or series | `content/videos.mjs`, `content/series.mjs` |
| Skill | `content/skills.mjs` (`via` + `href` are the evidence) |
| Certificate, competition, experience | `content/credentials.mjs`, `content/achievements.mjs`, `content/experience.mjs` |
| Home page strip "right now" | `now` in `content/profile.mjs` |
| GitHub list | `content/github.mjs` |
| CV | `public/documents/Youssef_Mustafa_CV.pdf` + `cv.updated` in `content/profile.mjs`. Only a CV the owner approved. |

Details and examples: `docs/PORTFOLIO_CONTENT_GUIDE.md`.
