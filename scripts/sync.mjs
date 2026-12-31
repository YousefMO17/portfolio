// npm run portfolio:sync
// Refreshes the saved snapshots in content/synced/ from public sources:
//   • YouTube: the official Atom feed of the channel in content/creator.mjs, plus thumbnails of curated videos
//   • GitHub: public repositories selected in content/github.mjs
// It never edits hand-written content, never publishes a video by itself, never commits and never deploys.
// If a source is unreachable the previous snapshot stays as it is, so the build always works offline.
// Options: --dry-run (report only) · --thumbs (download thumbnails again)
// Optional: GITHUB_TOKEN in the environment raises the API rate limit. It is only sent to api.github.com and never saved.
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { creator } from '../content/creator.mjs';
import { videos } from '../content/videos.mjs';
import { github } from '../content/github.mjs';
import { mergeFeed, parseYouTubeFeed, pickRepos, unresolvedVideos, youtubeId } from './lib/sync-core.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry-run'), FORCE = process.argv.includes('--thumbs');
const today = new Date().toISOString().slice(0, 10);
const file = (n) => join(ROOT, 'content/synced', n);
const read = (n) => JSON.parse(readFileSync(file(n), 'utf8'));
const save = (n, d) => { if (!DRY) writeFileSync(file(n), JSON.stringify(d, null, 2) + '\n'); };
const get = async (url, headers = {}) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'portfolio-sync', ...headers }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) {
    const limited = r.status === 429 || (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0');
    throw new Error(limited ? `rate limited (HTTP ${r.status}); try again later` : `HTTP ${r.status}`);
  }
  return r;
};
const problems = [], notes = [];

// ── YouTube ──
const yt = read('youtube.json');
try {
  const fresh = parseYouTubeFeed(await (await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${creator.youtubeChannelId}`)).text(), creator.youtubeChannelId);
  if (!fresh.length) throw new Error('the feed had no videos; snapshot kept');
  yt.videos = mergeFeed(yt.videos, fresh); yt.verifiedAt = today;
  notes.push(`YouTube: ${fresh.length} public videos in the feed.`);
} catch (e) { problems.push(`YouTube feed: ${e.message}. Kept the snapshot from ${yt.verifiedAt || 'never'}.`); }

// Thumbnails: only for videos that are already written into content/videos.mjs.
const has = (id) => ['webp', 'jpg'].map((x) => `/images/videos/${id}.${x}`).find((p) => existsSync(join(ROOT, 'public', p)));
for (const v of videos.filter((x) => youtubeId(x) && x.status === 'published' && !x.poster)) {
  const id = youtubeId(v), long = v.kind === 'long', size = long ? [1280, 720] : [540, 960];
  const entry = yt.videos.find((x) => x.id === id);
  if ((FORCE || !has(id)) && !DRY) {
    try {
      let img;
      for (const n of long ? ['maxresdefault', 'hqdefault'] : ['oardefault', 'hqdefault']) {
        try { img = Buffer.from(await (await get(`https://i.ytimg.com/vi/${id}/${n}.jpg`)).arrayBuffer()); break; } catch (e) { if (n === 'hqdefault') throw e; }
      }
      const out = join(ROOT, 'public/images/videos', id); mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out + '.jpg', img);
      // Smaller WebP when ffmpeg is installed; the JPEG is used otherwise.
      const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', out + '.jpg', '-map_metadata', '-1', '-vf', `scale=${size[0]}:${size[1]}:force_original_aspect_ratio=increase,crop=${size[0]}:${size[1]}`, '-quality', '78', out + '.webp']);
      if (r.status === 0) rmSync(out + '.jpg');
      notes.push(`Thumbnail saved: ${v.id}`);
    } catch (e) { problems.push(`Thumbnail for ${v.id}: ${e.message}`); }
  }
  if (entry && has(id)) Object.assign(entry, { thumb: has(id), thumbW: size[0], thumbH: size[1] });
}
save('youtube.json', yt);

const pending = unresolvedVideos(videos, yt.videos);
if (pending.length) problems.push(`Public on YouTube but not in content/videos.mjs (not shown on the site until you add them):\n${pending.map((v) => `     ${v.published}  ${v.kind}  ${v.url}\n     ${v.title}`).join('\n')}`);
for (const v of videos.filter((x) => youtubeId(x) && x.status === 'published')) if (yt.verifiedAt === today && !yt.videos.some((x) => x.id === youtubeId(v))) problems.push(`${v.id}: not in the feed. Check that ${v.youtube} is still public.`);

// ── GitHub ──
const gh = read('github.json');
try {
  const auth = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  const api = await (await get(`https://api.github.com/users/${github.user}/repos?per_page=100&type=owner`, { Accept: 'application/vnd.github+json', ...auth })).json();
  const { repos, others, missing } = pickRepos(api, github.selected);
  gh.repos = { ...gh.repos, ...repos }; gh.verifiedAt = today; save('github.json', gh);
  notes.push(`GitHub: ${Object.keys(repos).length} selected repositories refreshed.`);
  if (missing.length) problems.push(`GitHub: selected but not public any more: ${missing.join(', ')}. Remove them from content/github.mjs.`);
  if (others.length) notes.push(`Public repositories not selected for the site: ${others.join(', ')}`);
} catch (e) { problems.push(`GitHub: ${e.message}. Kept the snapshot from ${gh.verifiedAt}.`); }

console.log(`\nportfolio:sync${DRY ? ' (dry run, nothing written)' : ''}\n`);
notes.forEach((n) => console.log(`  ok   ${n}`)); problems.forEach((n) => console.log(`  !    ${n}`));
console.log(`\n${problems.length ? `${problems.length} item(s) need a look.` : 'Nothing unresolved.'} Next: npm run portfolio:validate\n`);
