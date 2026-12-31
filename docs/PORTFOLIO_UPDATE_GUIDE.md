# Update guide

In Claude Code, run `/portfolio-update <what changed>`. By hand, the loop is the same:

```bash
npm run portfolio:sync       # 1. refresh public data (optional)
                             # 2. edit a file in content/
npm run portfolio:validate   # 3. content rules, build, links, private files, unit tests
npm run dev                  # 4. look at http://localhost:4321
```

Commit on a branch and open a pull request. Vercel builds a preview. Merging to `main` deploys production, so do it only
when the preview is right.

## What the sync does
- Reads the public YouTube feed and the public repositories selected in `content/github.mjs`.
- Writes only `content/synced/*.json` and missing thumbnails in `public/images/videos/`.
- Keeps the last snapshot when a source fails or is rate limited. The site never calls GitHub or YouTube from the browser.
- Lists public videos that have no entry. It never adds them by itself, and values written by hand always win.
- `--dry-run` reports only. `--thumbs` downloads thumbnails again.
- `GITHUB_TOKEN` is optional, stays in your shell and is only sent to GitHub. Behind a proxy, set `NODE_USE_ENV_PROXY=1`.

Instagram has no public feed, so add its links by hand in the `instagram` field.

## Common changes
How to fill each field is in [PORTFOLIO_CONTENT_GUIDE.md](PORTFOLIO_CONTENT_GUIDE.md).

**Screenshots.** Keep originals outside the repository. Convert with metadata stripped, in two widths:
```bash
for w in 640 1280; do convert shot.png -strip -resize "${w}x>" -quality 80 public/images/projects/NAME-$w.webp; done
```
Reference it as `/images/projects/NAME` with real alt text, and add a line to [ASSET_SOURCES.md](ASSET_SOURCES.md).

**Certificate.** Add the image through `scripts/process-images.sh`, then an entry in `content/credentials.mjs`. A course
completion is `course`, not a certification.

**Competition.** Add an entry with photos to `content/achievements.mjs`. Do not name teammates without their approval.

**Reel with a silent preview.** From the final export, where `T` is a good moment in seconds:
```bash
ffmpeg -ss T -i final.mp4 -frames:v 1 -vf scale=540:-2 -c:v libwebp -quality 74 public/images/reels/reel-<id>-540.webp
ffmpeg -ss T -i final.mp4 -t 5 -an -vf "scale=360:-2,fps=24" -c:v libx264 -crf 30 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -map_metadata -1 public/media/reels/reel-<id>-preview.mp4
```

**CV.** Replace `public/documents/Youssef_Mustafa_CV.pdf` with an approved CV and update `cv.updated` in
`content/profile.mjs`. Never use a target draft.

**Contact links.** `links` in `content/profile.mjs`. The form is described in [CONTACT_SYSTEM.md](CONTACT_SYSTEM.md).

**Social card.** `npm run social` after changing the headline or portrait (needs Playwright).
