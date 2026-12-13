# CLAUDE.md — rules for working on this portfolio

## Who this is for
Youssef Mustafa (Youssef Mustafa Sayed Ibrahim), final-year Electrical & Communications Engineering
student at MTI, Cairo, graduating July 2027. Identity: **Cybersecurity & Cloud Engineering** — primary
direction cybersecurity, complementary cloud/infrastructure, foundation in networks and telecom.
Not a frontend, backend, full-stack or dedicated DevOps engineer. Never present him as senior.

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
Content: `content/*.mjs`. Templates: `src/`. Static: `public/`. Output: `dist/` (git-ignored).
Design: charcoal/navy, off-white, restrained teal, brass; Instrument Serif / Geist / JetBrains Mono;
no neon, no matrix effects, no fake stats, no percentages for skills.

## Commands
- Build: `node src/build.mjs`
- Check (links, alt text, leaks): `node scripts/check.mjs`
- Serve: `node scripts/serve.mjs` → http://localhost:4321
- Images: `scripts/process-images.sh /path/to/private/data`
- Social card: `node scripts/make-social.mjs` (needs Playwright)

## Security
No third-party scripts; keep the CSP in `vercel.json` strict (don't loosen it for an effect).
No secrets in the repo. No analytics. Strip image metadata. No paid services without approval.

## Deployment
Work on a branch and open a pull request; Vercel builds a preview. **Never deploy to production or
merge to `main` without the owner's explicit approval.** See `docs/DEPLOYMENT_GUIDE.md` and
`docs/ROLLBACK_GUIDE.md`. Update guide: `docs/PORTFOLIO_UPDATE_GUIDE.md`.
