# Portfolio update guide

Every change follows the same loop:

```bash
# 1. edit a file in content/ (or add an image to public/images/)
node src/build.mjs && node scripts/check.mjs   # 2. build and check
node scripts/serve.mjs                          # 3. look at http://localhost:4321
git checkout -b update/<what> && git commit -am "…" && git push   # 4. Vercel builds a preview
```

Merge to `main` only after the preview looks right; that deploys production.

## Add a new project
1. Open `content/projects.mjs` and copy an existing entry.
2. Set a unique `id`, a kebab-case `slug`, `status`, `evidence` and `published: true`.
3. Fill `summary`, `contribution` (what *you* did), `team` (who owned what), `tech`, `links`.
4. Optional: `results` (only measured, sourced numbers), `diagram`, `milestones`, `screens`.
5. Set `featured: true` to show it on the home page (completed work only).

## Update a project's status
Change `status` (`completed` · `in-progress` · `planned` · `concept` · `archived`). For a hidden
entry that has been verified, set `published: true`.

## Add screenshots or photos
1. Put the originals in your private data folder (never in the repo).
2. Add a `webp` line to `scripts/process-images.sh`, e.g.
   `webp "$DATA/athar/rover-v1.jpg" "$OUT/projects/athar-rover-v1"`
3. Run `scripts/process-images.sh /path/to/data` (needs ImageMagick). It strips EXIF/GPS.
4. Reference it as `/images/projects/athar-rover-v1` with `widths: [640, 1280]` and real alt text.

## Update engineering progress
`content/journey.mjs`:
- Finished a session: add its id to `sessionsCompleted` (e.g. `'C001'`), move `sessionsInProgress` to the next.
- Labs, projects, questions: edit `done` in `metrics`.
- Linux labs: change `linuxLabsDone`.
- Cloud milestone: change `state` in `cloudRoadmap`.
- Change `progressUpdated`.

## Add a cybersecurity or Linux lab write-up
Add an entry to `labs` in `content/journal.mjs` using the template in that file, with `published: true`.
Never publish flags, platform answers or credentials. The `/journal/` page renderer is stubbed in
`journal()` in `src/build.mjs`; implement it when the first entry is ready.

## Complete a crash course
Add the course number to `crashCompleted` in `content/journey.mjs`.

## Add a certificate
1. Add the image to `scripts/process-images.sh` under Credentials (mask IDs if needed) and run it.
2. Add an entry to `content/credentials.mjs` with the same `id`, the right `category`, issuer and date.
   A course completion is `course`, not a certification.

## Add a competition
Add an entry to `content/achievements.mjs` with a gallery of real photos; mark photos showing other
people with `people: true` and get their consent before production.

## Update the 3al Server creator section
Edit `content/creator.mjs` (summary, note, links). Replace the intro at `public/media/3al-server-intro.mp4`
(re-encode with `ffmpeg -i in.mp4 -map_metadata -1 -c:v libx264 -crf 24 -c:a aac -movflags +faststart out.mp4`)
and the poster and logo WebPs in `public/images/creator/`. Add episodes only once they are published;
no follower or view counts unless they are real and dated.

## Publish an article
Add to `articles` in `content/journal.mjs` with `published: true` (renderer stub as for labs).

## Replace the CV
Overwrite `public/documents/Youssef_Mustafa_CV.pdf` with the new **current** CV (never a target draft)
and update `profile.cv.updated` in `content/profile.mjs`.

## Change contact links
`content/profile.mjs` → `links` (email, GitHub, LinkedIn, YouTube, Instagram). The contact form's EmailJS IDs are in `public/js/site.js`.

## Redeploy
Push to `main` (Vercel auto-deploys) or run `vercel --prod` from the repo root. See
[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).
