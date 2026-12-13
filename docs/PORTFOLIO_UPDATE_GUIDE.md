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

## Add a cybersecurity or Linux lab write-up
Add an entry to `labs` in `content/journal.mjs` using the template in that file, with `published: true`.
Never publish flags, platform answers or credentials. The `/journal/` page renderer is stubbed in
`journal()` in `src/build.mjs`; implement it when the first entry is ready.

## Add a certificate
1. Add the image to `scripts/process-images.sh` under Credentials (mask IDs if needed) and run it.
2. Add an entry to `content/credentials.mjs` with the same `id`, the right `category`, issuer and date.
   A course completion is `course`, not a certification.

## Add a competition
Add an entry to `content/achievements.mjs` with a gallery of real photos; mark photos showing other
people with `people: true`; do not name teammates without their approval.

## Add a 3al Server reel
1. Pick the final export (1080 × 1920 MP4). Never use drafts, raw voice files or scripts.
2. Make a poster frame and a 5-second silent preview (ffmpeg; replace `T` with a good moment in seconds):
   ```bash
   ffmpeg -ss T -i final.mp4 -frames:v 1 -vf scale=540:-2 -c:v libwebp -quality 74 public/images/reels/reel-<id>-540.webp
   ffmpeg -ss T -i final.mp4 -t 5 -an -vf "scale=360:-2,fps=24" -c:v libx264 -crf 30 -preset slow \
     -pix_fmt yuv420p -movflags +faststart -map_metadata -1 public/media/reels/reel-<id>-preview.mp4
   ```
   Look at the poster before using it (no black or mid-transition frames).
3. Add an entry to `reels` in `content/creator.mjs`: `id`, `title`, `titleAr`, `topic`, `duration`,
   `summary`, `related`, and once it is posted, `status: 'published'`, `date`, `instagram` / `youtube` URLs.
   `featured: true` shows it on the home page. `public: false` keeps it out of the build
   (preview it locally with `INCLUDE_DRAFTS=1 node src/build.mjs`).
4. Full episodes stay on Instagram and YouTube; the site only hosts the short silent preview.
5. Never add follower, view or like counts unless they are real and dated.

## Update the channel intro or logo
Replace `public/media/3al-server-intro.mp4` (re-encode with
`ffmpeg -i in.mp4 -map_metadata -1 -c:v libx264 -crf 24 -c:a aac -movflags +faststart out.mp4`)
and the WebPs in `public/images/creator/`.

## Publish an article
Add to `articles` in `content/journal.mjs` with `published: true` (renderer stub as for labs).

## Replace the CV
Overwrite `public/documents/Youssef_Mustafa_CV.pdf` with the new **current** CV (never a target draft)
and update `profile.cv.updated` in `content/profile.mjs`.

## Change contact links
`content/profile.mjs` → `links` (email, GitHub, LinkedIn, YouTube, Instagram). The contact form is described in [CONTACT_SYSTEM.md](CONTACT_SYSTEM.md).

## Redeploy
Push to `main` (Vercel auto-deploys) or run `vercel --prod` from the repo root. See
[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).
