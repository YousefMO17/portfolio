// Pure functions behind `npm run portfolio:sync` (tested in tests/sync.test.mjs) and the build.

const unescapeXml = (t) => t.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[\da-f]+);/gi, (_, e) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[e.toLowerCase()]
  ?? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))));

// Official YouTube channel feed (Atom). Returns the videos of `channelId` only, newest first, no duplicates.
export function parseYouTubeFeed(xml, channelId) {
  const seen = new Set();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const g = (re) => (e.match(re) || [])[1] || '';
    const link = g(/<link rel="alternate" href="([^"]+)"/);
    return { id: g(/<yt:videoId>([\w-]{11})<\/yt:videoId>/), channel: g(/<yt:channelId>([\w-]+)<\/yt:channelId>/), title: unescapeXml(g(/<title>([\s\S]*?)<\/title>/)).trim(),
      published: g(/<published>(\d{4}-\d{2}-\d{2})/), url: unescapeXml(link), kind: link.includes('/shorts/') ? 'short' : 'long' };
  }).filter((v) => v.id && (!channelId || v.channel === channelId || v.channel === channelId.replace(/^UC/, '')) && !seen.has(v.id) && seen.add(v.id))
    .map(({ channel, ...v }) => v).sort((a, b) => b.published.localeCompare(a.published));
}

export const youtubeId = (v) => v.youtubeId || (String(v.youtube || '').match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1] || '';

// Fill gaps in hand-written entries from the feed. A value written by hand always wins, and a video that
// exists only in the feed is never added here: it has to be written into content/videos.mjs first.
export function mergeVideos(curated, feed) {
  const byId = new Map(feed.map((f) => [f.id, f]));
  return curated.map((v) => {
    const f = byId.get(youtubeId(v));
    return f ? { ...v, youtube: v.youtube || f.url, date: v.date || f.published, titleAr: v.titleAr || f.title, thumb: v.thumb || f.thumb || '', thumbW: v.thumbW || f.thumbW, thumbH: v.thumbH || f.thumbH } : v;
  });
}

// Merge a fresh feed into the saved snapshot. The feed lists only the newest 15 videos, so older ones are kept.
export function mergeFeed(saved, fresh) {
  const out = new Map(saved.map((v) => [v.id, v]));
  for (const v of fresh) out.set(v.id, { ...(out.get(v.id) || {}), ...v });
  return [...out.values()].sort((a, b) => String(b.published).localeCompare(String(a.published)));
}

export const unresolvedVideos = (curated, feed) => { const known = new Set(curated.map(youtubeId).filter(Boolean)); return feed.filter((f) => !known.has(f.id)); };

// Keep only public, non-fork repositories that were selected by hand. Never stores anything else.
export function pickRepos(apiRepos, selected) {
  const want = new Set(selected.map((s) => s.repo)), repos = {}, others = [];
  for (const r of apiRepos) {
    if (r.private || r.visibility === 'private') continue;
    if (want.has(r.name)) repos[r.name] = { url: r.html_url, language: r.language || '', description: r.description || '', pushedAt: String(r.pushed_at || '').slice(0, 10) };
    else if (!r.fork && !r.archived) others.push(r.name);
  }
  return { repos, others, missing: [...want].filter((n) => !repos[n]) };
}
