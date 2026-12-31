# CLAUDE.md — rules for working on this portfolio

## Who this is for
Youssef Mustafa (Youssef Mustafa Sayed Ibrahim), final-year Electrical & Communications Engineering
student at MTI, Cairo, graduating July 2027. Primary identity: **Electrical and Communications Engineering
student**. Interests: cybersecurity (main direction), cloud, DevOps, platform engineering, telecom, networks, Linux,
systems integration, distributed systems, automation. Creator of **3AL SERVER** (على السيرفر).
Never present him as a frontend, backend or full-stack developer, or as senior, certified or experienced without evidence.

## Facts and verification (most important)
- The current CV (`public/documents/Youssef_Mustafa_CV.pdf`) is the source of truth.
- Target/future CV drafts are private and must never be published or linked.
- Never invent employment, awards, rankings, metrics, certifications, repos, links, dates or photos.
- Planned and concept work is always labelled (`status`, diagram `mode`, badges). Progress counts are
  edited by hand; nothing advances by date.
- Trainee/intern titles stay exactly as certificates and the CV state them.
- A course completion is not a certification (e.g. DolfinED “RHCSA Admin I” course ≠ Red Hat RHCSA).
- Results in case studies must be measured and sourced; team-reported numbers say so.
- Unverified items stay `published: false`. The private verification checklist lives outside the repo.
- Photos of other people need consent before production; do not name NASA teammates without approval.

## Structure
Content: `content/*.mjs`, larger projects in `content/projects/`, saved public data in `content/synced/` (written only by
the sync). Templates: `src/`. Static: `public/`. Output: `dist/` (git-ignored).
Contact backend: `api/contact.js` (Vercel function, Resend; EmailJS fallback).
Design (v5): dark navy and graphite, cyan accent; emerald = finished, amber = building, violet dashed = planned. No neon
overload, no matrix effects, no fake terminals or stats, no percentages for skills.

## Content decisions by the owner
- Flagship projects, in order: Vaultora, PulseLink, NexaTel, StratoCore. ATHAR (Jaafar R01, Sfaroot R02) runs in parallel.
- InfraMind is a shared capability, never a fifth project. Say what exists and what is design.
- NexaTel is a simulated lab, never a real operator network. ATHAR is simulation until hardware evidence exists.
- The 2027 roadmap is public. The old Engineering Journey (sessions, labs, crash-course lists) stays private.
- Harris SIEM and 5G Core Health Monitor stay hidden.
- The repository is public: never write unpublished episode titles in it, not even as drafts.
- Reel animations are never project evidence. No view or subscriber numbers.

## Commands
- `npm run dev`: build and serve at http://localhost:4321
- `npm run portfolio:sync`: refresh public YouTube and GitHub data. Never publishes
- `npm run portfolio:validate`: content rules, build, links, leaks and tests. Must pass before a commit
- `/portfolio-update <what changed>`: the full update workflow
- `scripts/process-images.sh`, `scripts/import-project-media.sh`, `npm run social`: images and social card

## Security
No third-party scripts; keep the CSP in `vercel.json` strict (don't loosen it for an effect).
No secrets in the repo. No analytics. Strip image metadata. No paid services without approval.

## Deployment
Work on a branch and open a pull request; Vercel builds a preview. **Never deploy to production or
merge to `main` without the owner's explicit approval.** See `docs/DEPLOYMENT_GUIDE.md` and
`docs/ROLLBACK_GUIDE.md`. Update guide: `docs/PORTFOLIO_UPDATE_GUIDE.md`. Content guide: `docs/PORTFOLIO_CONTENT_GUIDE.md`.
