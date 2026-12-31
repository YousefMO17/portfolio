import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeFeed, mergeVideos, parseYouTubeFeed, pickRepos, unresolvedVideos, youtubeId } from '../scripts/lib/sync-core.mjs';

const entry = (id, ch, title, kind = 'watch?v=') => `<entry><yt:videoId>${id}</yt:videoId><yt:channelId>${ch}</yt:channelId><title>${title}</title><link rel="alternate" href="https://www.youtube.com/${kind}${id}"/><published>2026-12-2${id.length % 9}T10:00:00+00:00</published></entry>`;
const A = 'aaaaaaaaaaa', B = 'bbbbbbbbbbb';

test('feed: reads ids, decodes titles, tells shorts from long videos, drops duplicates and other channels', () => {
  const v = parseYouTubeFeed(entry(A, 'UCme', 'Tom &amp; &#1605;') + entry(A, 'UCme', 'again') + entry(B, 'me', 'short', 'shorts/') + entry('ccccccccccc', 'UCother', 'x'), 'UCme');
  assert.equal(v.length, 2);
  assert.equal(v.find((x) => x.id === A).title, 'Tom & م');
  assert.equal(v.find((x) => x.id === B).kind, 'short');
  assert.ok(!('channel' in v[0]));
});
test('feed: an error page gives no videos', () => assert.deepEqual(parseYouTubeFeed('<html>blocked</html>', 'UCme'), []));
test('youtubeId reads every URL form', () => { for (const u of [`https://www.youtube.com/watch?v=${A}`, `https://youtu.be/${A}`, `https://www.youtube.com/shorts/${A}`]) assert.equal(youtubeId({ youtube: u }), A); });
test('manual values win and feed-only videos are never added', () => {
  const out = mergeVideos([{ id: 'x', youtubeId: A, titleAr: 'يدوي', date: '' }], [{ id: A, title: 'feed', published: '2026-12-20', url: 'u' }, { id: B, title: 'new' }]);
  assert.equal(out.length, 1); assert.equal(out[0].titleAr, 'يدوي'); assert.equal(out[0].date, '2026-12-20');
});
test('older videos stay in the snapshot when they leave the feed', () => assert.deepEqual(mergeFeed([{ id: A, published: '1', thumb: 't' }], [{ id: B, published: '2' }, { id: A, published: '1' }]), [{ id: B, published: '2' }, { id: A, published: '1', thumb: 't' }]));
test('unresolved lists public videos without an entry', () => assert.deepEqual(unresolvedVideos([{ youtubeId: A }], [{ id: A }, { id: B }]), [{ id: B }]));
test('private repositories never reach the snapshot', () => {
  const r = pickRepos([{ name: 'a', private: true, html_url: 'secret' }, { name: 'b', private: false, html_url: 'u', pushed_at: '2026-12-01T00:00:00Z' }, { name: 'c', visibility: 'private' }, { name: 'd' }], [{ repo: 'a' }, { repo: 'b' }]);
  assert.deepEqual(Object.keys(r.repos), ['b']); assert.deepEqual(r.missing, ['a']); assert.deepEqual(r.others, ['d']); assert.ok(!JSON.stringify(r).includes('secret'));
});
