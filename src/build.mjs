// Static site generator for the portfolio. No dependencies: `node src/build.mjs` writes ./dist.
// Set INCLUDE_DRAFTS=1 to include videos marked `public: false` or `status: 'draft'` (local review only).
import { mkdirSync, rmSync, writeFileSync, cpSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, PUBLIC, esc, attr, img, link, badge, statusLabel } from './lib.mjs';
import { layout } from './layout.mjs';
import { diagram, art, heroTopology, seriesCover } from './components.mjs';
import { profile } from '../content/profile.mjs';
import { projects, categories } from '../content/projects.mjs';
import { experience, development } from '../content/experience.mjs';
import { credentials, credentialCategories } from '../content/credentials.mjs';
import { achievements } from '../content/achievements.mjs';
import { skillGroups, levels, stages } from '../content/skills.mjs';
import { architectures } from '../content/architectures.mjs';
import { labs, articles } from '../content/journal.mjs';
import { creator } from '../content/creator.mjs';
import { series } from '../content/series.mjs';
import { videos, videoTopics } from '../content/videos.mjs';
import { roadmap } from '../content/roadmap.mjs';
import { inframind } from '../content/inframind.mjs';
import { github } from '../content/github.mjs';
import { mergeVideos } from '../scripts/lib/sync-core.mjs';

const DIST = join(ROOT, 'dist');
const DRAFTS = process.env.INCLUDE_DRAFTS === '1';
rmSync(DIST, { recursive: true, force: true });
cpSync(PUBLIC, DIST, { recursive: true });

const pages = [];
function page(path, opts) {
  const html = layout({ path, ...opts });
  const file = path.endsWith('/') ? join(DIST, path, 'index.html') : join(DIST, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (!opts.noindex) pages.push(path);
}

const pub = projects.filter((p) => p.published);
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const bySlug = Object.fromEntries(pub.map((p) => [p.slug, p]));
const credById = Object.fromEntries(credentials.map((c) => [c.id, c]));
const json = (f) => JSON.parse(readFileSync(join(ROOT, 'content/synced', f), 'utf8'));
const synced = { github: json('github.json'), youtube: json('youtube.json') };
// Curated entries win; the synced feed only fills gaps (date, thumbnail). Feed-only videos are never shown.
const shown = mergeVideos(videos, synced.youtube.videos).filter((v) => DRAFTS || (v.public !== false && v.status !== 'draft'));
const reels = shown.filter((v) => v.kind === 'short').sort((a, b) => String(b.date).localeCompare(String(a.date)));
const longs = shown.filter((v) => v.kind === 'long' && (v.status === 'published' || DRAFTS)).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
const flagship = pub.filter((p) => p.tier === 'flagship').sort((a, b) => a.order - b.order);
const fmtDate = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : d || '');

// ─────────────────────────── Fragments ───────────────────────────
const cover = (p, sizes, eager = false) => p.cover
  ? `<div class="cover">${img(p.cover.src, { widths: p.cover.widths, alt: p.cover.alt, sizes, eager })}</div>`
  : art(p.art || 'grid', p.id, p.title, p.evidence === 'concept');

const tags = (list) => `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

const head = (kicker, title, lead = '', id = '') => `<header class="shead" data-reveal>
  <p class="kicker">${esc(kicker)}</p>
  <h2${id ? ` id="${id}"` : ''}>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}
</header>`;

const pageHero = (kicker, title, lead) => `<section class="page-hero">
  <div class="spot spot--a" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
  <p class="kicker">${esc(kicker)}</p>
  <h1 class="h1" data-split>${esc(title)}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
</section>`;

const icon = (name) => {
  const p = {
    arrow: 'M5 12h14M13 6l6 6-6 6', download: 'M12 4v11m0 0-4-4m4 4 4-4M5 19h14', mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    shield: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z', cloud: 'M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z',
    signal: 'M12 20v-6M8 20v-3M16 20V10M4 20v-1M20 20V6', cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
    play: 'M8 5v14l11-7z', check: 'M5 12.5l4.5 4.5L19 7', pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  }[name];
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
};

function projectCard(p, variant = '') {
  const sizes = '(min-width: 1000px) 40vw, (min-width: 640px) 50vw, 100vw';
  return `<article class="pcard${variant ? ' pcard--' + variant : ''}" data-reveal data-project data-spot
      data-status="${p.status}" data-cats="${attr(p.tags.join('|'))}" data-tech="${attr(p.tech.join('|').toLowerCase())}" data-title="${attr(p.title.toLowerCase())}">
    <a class="pcard__link" href="/projects/${p.slug}/" aria-label="${attr(`${p.title}: ${p.subtitle}`)}"></a>
    <div class="pcard__media">${cover(p, sizes)}</div>
    <div class="pcard__body">
      <p class="pcard__meta"><span class="mono">${esc(p.id)}</span><span>${esc(p.category)}</span><span>${esc(p.date || '')}</span></p>
      <h3>${esc(p.title)}</h3>
      <p class="pcard__sub">${esc(p.subtitle)}</p>
      <ul class="pcard__tech">${p.tech.slice(0, 5).map((t) => `<li>${esc(t)}</li>`).join('')}${p.tech.length > 5 ? `<li><span class="sr-only">and </span>+${p.tech.length - 5}<span class="sr-only"> more</span></li>` : ''}</ul>
      <div class="pcard__foot">${badge(p.status)}${p.result || p.progress ? `<span class="pcard__result">${esc(p.result || p.progress)}</span>` : ''}<span class="pcard__go" aria-hidden="true">${icon('arrow')}</span></div>
    </div>
  </article>`;
}

function timeline(items) {
  return `<ol class="tl">${items.map((e) => `<li class="tl__item tl__item--${e.kind}${e.current ? ' is-current' : ''}" data-reveal>
    <div class="tl__dot" aria-hidden="true"></div>
    <div class="tl__card" data-spot>
      <p class="tl__date mono">${esc(e.dates)}</p>
      <h3>${esc(e.title)}</h3>
      <p class="tl__org">${esc(e.org)}</p>
      <ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${(e.evidence || []).length ? `<p class="tl__evidence">${e.evidence.map((id) => `<button type="button" class="chip" data-lightbox-open="/images/credentials/${id}-960.webp" data-caption="${attr(credById[id].title + ' — ' + credById[id].issuer)}">${esc(credById[id].title)}</button>`).join(' ')}</p>` : ''}
      ${e.link ? `<p><a class="arrow" href="${e.link.href}">${esc(e.link.label)}</a></p>` : ''}
    </div>
  </li>`).join('')}</ol>`;
}

function skillsExplorer() {
  const stageOf = (x) => levels[x.level].stage;
  const filters = Object.entries(stages).map(([k, v]) => `<button type="button" class="filter" data-skill-filter="${k}" aria-pressed="false"><i class="lvl lvl--${k}"></i>${esc(v.label)}</button>`).join('');
  const via = (x) => (x.href ? (/^https?:/.test(x.href) ? link(x.href, x.via) : `<a href="${x.href}">${esc(x.via)}</a>`) : esc(x.via));
  return `<div class="skills" data-skills>
    <div class="filters" role="group" aria-label="Filter skills by experience"><button type="button" class="filter" data-skill-filter="all" aria-pressed="true">All</button>${filters}</div>
    <div class="skills__grid">${skillGroups.map((g) => `<section class="skills__group" data-reveal data-spot><h3>${esc(g.title)}</h3>${Object.entries(stages).map(([k, st]) => {
      const list = g.skills.filter((x) => stageOf(x) === k);
      return list.length ? `<div class="sk" data-stage="${k}"><p class="sk__h"><i class="lvl lvl--${k}" aria-hidden="true"></i>${esc(st.label)}</p><ul>${list.map((x) => `<li class="skill"><span>${esc(x.name)}</span>${x.via ? `<span class="skill__via">${via(x)}</span>` : ''}</li>`).join('')}</ul></div>` : '';
    }).join('')}</section>`).join('')}</div>
    <p class="note">No percentages. Every hands-on skill names the project or training behind it. Planned items are not claims.</p>
  </div>`;
}

function gallery(a, limit) {
  const items = limit ? a.gallery.slice(0, limit) : a.gallery;
  return `<div class="gallery gallery--${a.id}" data-gallery>${items.map((g) => `<figure class="gallery__item${g.span ? ' gallery__item--' + g.span : ''}" data-reveal>
      <button type="button" class="gallery__btn" data-lightbox-open="${g.src}-${g.w}.webp" data-caption="${attr(g.caption)}" data-group="${a.id}" aria-label="${attr('Open image: ' + g.caption)}">
        ${img(g.src, { widths: g.w === 480 ? [480] : [640, 1280], alt: g.alt, sizes: g.span === 'wide' ? '(min-width: 900px) 66vw, 100vw' : '(min-width: 900px) 33vw, 50vw' })}
      </button>
      <figcaption>${esc(g.caption)}</figcaption>
    </figure>`).join('')}</div>`;
}

function reelCard(r) {
  const watch = r.youtube || r.instagram;
  const poster = r.poster || r.thumb;
  const media = `<img src="${poster}" width="540" height="960" alt="${attr(`Frame from the 3AL SERVER video ${r.title}`)}" loading="lazy" decoding="async">
      ${r.preview ? `<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="${r.preview}"></video>` : ''}
      <span class="reel__play" aria-hidden="true">${icon('play')}</span>
      ${r.duration ? `<span class="reel__dur mono">${esc(r.duration)}</span>` : ''}${r.episode ? `<span class="reel__ep mono">EP ${String(r.episode).padStart(2, '0')}</span>` : ''}`;
  const open = r.preview
    ? `<button type="button" class="reel__btn" data-reel-open data-preview="${r.preview}" data-title="${attr(r.title)}" data-title-ar="${attr(r.titleAr)}" data-summary="${attr(r.summary)}"${watch ? ` data-watch="${attr(watch)}"` : ''} aria-label="${attr(`Play a 5-second silent preview: ${r.title}`)}">${media}</button>`
    : `<a class="reel__btn" href="${attr(watch)}" target="_blank" rel="noopener noreferrer" aria-label="${attr(`Watch on YouTube: ${r.title} (opens in a new tab)`)}">${media}</a>`;
  return `<article class="reel" data-reel data-topic="${r.topic}" data-series="${r.series}" data-title="${attr((r.title + ' ' + r.titleAr + ' ' + (r.related || []).join(' ')).toLowerCase())}" data-reveal>
    ${open}
    <div class="reel__body">
      <h3 class="reel__ar" lang="ar" dir="rtl">${esc(r.titleAr)}</h3>
      <p class="reel__en">${esc(r.title)}</p>
      <p class="reel__topic mono">${esc(videoTopics[r.topic])}${r.date ? ` · <time datetime="${attr(r.date)}">${esc(fmtDate(r.date))}</time>` : ''}</p>
      <p class="reel__sum">${esc(r.summary)}</p>
      <p class="reel__links">${watch ? `${r.youtube ? link(r.youtube, 'Watch on YouTube') : ''} ${r.instagram ? link(r.instagram, 'Instagram') : ''}` : '<span class="reel__pre">Preview only</span>'}</p>
    </div>
  </article>`;
}

// Horizontal card for a published long-form video. Thumbnails are local files, never hotlinked.
function longCard(v, feature = false) {
  return `<article class="vcard${feature ? ' vcard--feature' : ''}" data-reveal data-spot>
    <a class="vcard__media" href="${attr(v.youtube)}" target="_blank" rel="noopener noreferrer" aria-label="${attr(`Watch on YouTube: ${v.title} (opens in a new tab)`)}">
      ${v.thumb ? `<img src="${v.thumb}" width="${v.thumbW || 480}" height="${v.thumbH || 360}" alt="${attr(`Thumbnail of ${v.title}`)}" loading="lazy" decoding="async">` : `<span class="vcard__blank">${seriesCover('film')}</span>`}
      <span class="reel__play" aria-hidden="true">${icon('play')}</span>${v.duration ? `<span class="reel__dur mono">${esc(v.duration)}</span>` : ''}
    </a>
    <div class="vcard__body">
      <p class="reel__topic mono">${esc(videoTopics[v.topic] || 'Documentary')}${v.date ? ` · <time datetime="${attr(v.date)}">${esc(fmtDate(v.date))}</time>` : ''}</p>
      <h3 lang="ar" dir="rtl">${esc(v.titleAr)}</h3>
      <p class="vcard__en">${esc(v.title)}</p>
      <p>${esc(v.summary || '')}</p>
      <p>${link(v.youtube, 'Watch on YouTube', 'btn')}</p>
    </div>
  </article>`;
}

function seriesCards() {
  return `<ul class="series">${series.map((x) => {
    const n = shown.filter((v) => v.series === x.id).length;
    const target = x.format === 'long' ? (longs.length ? '#documentaries' : creator.links[0].href) : (n ? '#reels' : creator.links[0].href);
    const ext = /^https?:/.test(target);
    return `<li class="scard scard--${x.accent}" data-reveal data-spot>
      <a class="scard__link" href="${target}"${n && !ext ? ` data-series-link="${x.id}"` : ''}${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="sr-only">${esc(x.title)}: ${ext ? 'open the channel in a new tab' : 'see the episodes'}</span></a>
      <div class="scard__art">${seriesCover(x.art)}<span class="mono">${x.n}</span></div>
      <h3 lang="ar" dir="rtl">${esc(x.titleAr)}</h3>
      <p class="scard__en">${esc(x.title)}</p>
      <p>${esc(x.summary)}</p>
      <ul class="pcard__tech" aria-label="Topics">${x.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="scard__foot mono">${n ? `${n} ${n === 1 ? 'video' : 'videos'}` : 'Follow on the channel'}<span aria-hidden="true">${ext ? ' ↗' : ' ↓'}</span></p>
    </li>`;
  }).join('')}</ul>`;
}

function githubPanel() {
  const rows = github.selected.map((g) => ({ ...g, ...(synced.github.repos[g.repo] || {}) })).filter((g) => g.url);
  return `<ul class="gh">${rows.map((r) => `<li class="gh__row" data-spot>
      <div><h3>${link(r.url, r.repo)}</h3><p>${esc(r.note || r.description)}</p></div>
      <p class="gh__meta mono"><span>${esc(r.language || '')}</span><span>Updated ${esc(fmtDate(r.pushedAt))}</span>${r.project && bySlug[r.project] ? `<a href="/projects/${r.project}/">Case study</a>` : ''}</p>
    </li>`).join('')}</ul>
    <p class="note">Public repositories only. Checked on ${esc(fmtDate(synced.github.verifiedAt))}; the details are saved with the site, so this list works even when GitHub does not. ${link(profile.links.github, 'Full profile')}</p>`;
}

const flagCard = (p) => `<article class="fcard fcard--${p.slug}${p.order === 1 ? ' fcard--lead' : ''}" data-reveal data-spot>
    <a class="pcard__link" href="/projects/${p.slug}/" aria-label="${attr(`${p.title}: ${p.subtitle}`)}"></a>
    <div class="fcard__media">${cover(p, '50vw')}</div>
    <div class="fcard__body">
      <p class="pcard__meta"><span>${esc(p.category)}</span></p>
      <h3>${esc(p.title)}</h3><p class="pcard__sub">${esc(p.subtitle)}</p>
      ${p.order === 1 ? `<dl class="fcard__facts">${p.results.slice(0, 2).map((r) => `<div><dt class="mono">${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join('')}</dl>` : ''}
      <ul class="pcard__tech">${p.tech.slice(0, p.order === 1 ? 6 : 4).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="pcard__foot">${badge(p.status)}${p.progress ? `<span class="pcard__result">${esc(p.progress)}</span>` : ''}<span class="pcard__go" aria-hidden="true">${icon('arrow')}</span></div>
    </div>
  </article>`;

const infraStrip = () => `<a class="istrip" href="/inframind/" data-reveal data-spot>
    <span class="istrip__lines" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <span><strong>InfraMind</strong> <span class="istrip__sub">The monitoring and automation layer these projects are meant to share. A capability, not a fifth project.</span></span>
    <span class="istrip__caps mono" aria-hidden="true">metrics · logs · health · alerts · automation</span>
  </a>`;

function systemsExplorer(prefix) {
  const items = architectures.map((a) => {
    const p = a.project ? byId[a.project] : null;
    return { ...a, diagram: a.diagram || p.diagram, evidence: a.evidence || (p && p.published ? { href: `/projects/${p.slug}/`, label: p.title } : null) };
  });
  return `<div class="systems" data-tabs>
    <div class="systems__tabs" role="tablist" aria-label="Architectures">${items.map((a, i) => `<button type="button" role="tab" id="${prefix}-tab-${a.id}" aria-controls="${prefix}-panel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="systems__tab systems__tab--${a.diagram.mode}"><span class="dotm" aria-hidden="true"></span>${esc(a.tab)}</button>`).join('')}</div>
    ${items.map((a, i) => `<div role="tabpanel" id="${prefix}-panel-${a.id}" aria-labelledby="${prefix}-tab-${a.id}" class="systems__panel"${i ? ' hidden' : ''}>
      ${diagram(a.diagram, `${prefix}-${a.id}`)}
      ${a.evidence ? `<p class="systems__ev"><a class="arrow" href="${a.evidence.href}">Evidence: ${esc(a.evidence.label)}</a></p>` : ''}
    </div>`).join('')}
    <p class="systems__legend"><span><i class="dotm dotm--implemented"></i>Implemented</span><span><i class="dotm dotm--simulated"></i>Simulated</span><span><i class="dotm dotm--conceptual"></i>Reference design, not built</span></p>
  </div>`;
}

const ctaRow = () => `<div class="cta-row">
  <a class="btn btn--primary" href="/projects/" data-magnetic>Explore my projects ${icon('arrow')}</a>
  <a class="btn" href="/roadmap/">View engineering roadmap</a>
  <a class="btn btn--ghost" href="${profile.cv.href}" download>${icon('download')} Download CV</a>
</div>`;

// ─────────────────────────── Home ───────────────────────────
function home() {
  const team = pub.filter((p) => p.tier === 'team');
  const athar = bySlug['athar'];
  const ieee = achievements.find((a) => a.id === 'ieee');
  const nasa = achievements.find((a) => a.id === 'nasa');
  const portrait = img(profile.portrait.hero.src, { widths: profile.portrait.hero.widths, alt: profile.portrait.hero.alt, sizes: '(min-width: 1000px) 240px, 40vw', eager: true });
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="spot spot--a" aria-hidden="true"></div><div class="spot spot--b" aria-hidden="true"></div>
  <div class="gridbg gridbg--hero" aria-hidden="true"></div>
  <div class="hero__grid">
    <div class="hero__text">
      <p class="hero__who"><strong>${esc(profile.name)}</strong><span>${esc(profile.identity)}</span></p>
      <h1 id="hero-title" class="hero__title">Building <span class="grad">secure, scalable</span> infrastructure.</h1>
      <p class="hero__intro">${esc(profile.intro)}</p>
      ${ctaRow()}
      <ul class="hero__social">
        <li>${link(profile.links.github, 'GitHub')}</li>
        <li>${link(profile.links.linkedin, 'LinkedIn')}</li>
        <li><a href="/contact/">${icon('mail')} Contact me</a></li>
      </ul>
    </div>
    <div class="hero__visual">${heroTopology(portrait)}</div>
  </div>
  <ul class="now" aria-label="Right now">${profile.now.map((n) => `<li><a href="${n.href}"><span class="now__k mono">${esc(n.k)}</span><strong>${esc(n.v)}</strong><span class="now__d">${esc(n.d)}</span></a></li>`).join('')}</ul>
</section>

<section class="section" aria-labelledby="flag-title">
  ${head('Infrastructure projects', 'Four systems, <span class="grad">built in order</span>', 'One is in development and has test evidence. Three are planned, and marked that way until there is something to prove.', 'flag-title')}
  <div class="flag">${flagship.map(flagCard).join('')}</div>
  ${infraStrip()}
</section>

<section class="section" aria-labelledby="athar-title">
  <div class="athar" data-reveal>
    <div class="athar__text">
      <p class="kicker">Graduation project</p>
      <h2 id="athar-title">ATHAR <span lang="ar" dir="rtl">${esc(athar.titleAr)}</span></h2>
      <p class="athar__sub">Two rescue robots that keep working when the network does not</p>
      <p>${esc(athar.summary)}</p>
      <ul class="athar__robots"><li><strong>Jaafar · R01</strong><span>Main rover. Decides, carries and collects.</span></li><li><strong>Sfaroot · R02</strong><span>Scout. Enters gaps Jaafar cannot.</span></li></ul>
      <div class="pcard__foot">${badge(athar.status)}<span class="pcard__result">${esc(athar.progress)}</span></div>
      <p class="athar__cta"><a class="btn" href="/projects/athar/">Read the case study ${icon('arrow')}</a></p>
    </div>
    <figure class="athar__shot">${img('/images/projects/athar-exploration', { widths: [640, 1280], alt: 'ATHAR exploration page: Sfaroot has passed a narrow gap between two rooms while Jaafar waits at the meeting point', sizes: '(min-width: 1000px) 45vw, 100vw' })}<figcaption>Real screenshot of the command center. Both robots are simulated.</figcaption></figure>
  </div>
</section>

<section class="section" aria-labelledby="work-title">
  ${head('Completed work', 'Finished <span class="grad">and documented</span>', 'Each case study says what I did and what my teammates owned.', 'work-title')}
  <div class="pgrid pgrid--2">${team.map((p) => projectCard(p)).join('')}</div>
  <p class="more" data-reveal><a class="btn btn--ghost" href="/projects/">All ${pub.length} projects, with filters ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="focus-title">
  ${head('Focus', 'Security, on infrastructure <span class="grad">I understand</span>', '', 'focus-title')}
  <div class="bento bento--focus">
    ${profile.focus.map((f, i) => `<article class="bento__cell" data-reveal data-spot><span class="focus__ico">${icon(['shield', 'cloud', 'signal'][i])}</span><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></article>`).join('')}
  </div>
  <ol class="xp" aria-label="Experience" data-reveal>${experience.filter((e) => e.kind !== 'course').slice(0, 5).map((e) => `<li><span class="xp__d mono">${esc(e.dates)}</span><span><strong>${esc(e.title)}</strong> <span class="xp__o">${esc(e.org)}</span></span></li>`).join('')}</ol>
  <p class="more"><a class="btn btn--ghost" href="/about/">Experience and skills by evidence ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="rm-title">
  ${head('Roadmap 2027', 'Where this <span class="grad">is going</span>', 'My intended path from January to August 2027. Dates are estimates; statuses change only with evidence.', 'rm-title')}
  <ol class="path" data-reveal>${roadmap.tracks[0].items.map((i) => `<li class="path__i path__i--${i.status}"><a href="${i.href}"><strong>${esc(i.title)}</strong>${badge(i.status)}<span>${esc(i.detail)}</span></a></li>`).join('')}</ol>
  <p class="more"><a class="btn btn--ghost" href="/roadmap/">View the engineering roadmap ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="ach-title">
  ${head('Recognition', 'Competitions <span class="grad">and certificates</span>', '', 'ach-title')}
  <div class="ach-teasers">
    <a class="ach-teaser" href="/achievements/#ieee" data-reveal>
      <div class="mosaic mosaic--one">${img(ieee.gallery[0].src, { widths: [640, 1280], alt: ieee.gallery[0].alt, sizes: '(min-width: 900px) 50vw, 100vw' })}</div>
      <div class="ach-teaser__t"><p class="kicker">${esc(ieee.date)}</p><h3>${esc(ieee.event)}</h3><p>${esc(ieee.result)} · MENAWAR</p></div>
    </a>
    <a class="ach-teaser" href="/achievements/#nasa" data-reveal>
      <div class="mosaic">${nasa.gallery.slice(0, 3).map((g) => img(g.src, { widths: [640], alt: '', sizes: '25vw' })).join('')}</div>
      <div class="ach-teaser__t"><p class="kicker">${esc(nasa.date)}</p><h3>${esc(nasa.event)}</h3><p>${esc(nasa.result)} · Red Planet Lab</p></div>
    </a>
  </div>
  <p class="more"><a class="btn btn--ghost" href="/credentials/">All ${credentials.length} certificates ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="creator-title">
  <div class="brandline" data-reveal>
    ${img(creator.logo.src, { widths: creator.logo.widths, alt: '', sizes: '96px' })}
    <div><p class="kicker">${esc(creator.title)}</p><h2 id="creator-title">${esc(creator.name)} <span lang="ar" dir="rtl">${esc(creator.nameAr)}</span></h2><p class="lead">${esc(creator.tagline)}</p></div>
  </div>
  ${longs[0] ? longCard(longs[0], true) : ''}
  <div class="reels reels--row">${reels.filter((r) => r.featured).slice(0, 4).map(reelCard).join('')}</div>
  <p class="more"><a class="btn btn--ghost" href="/creator/">Series and videos ${icon('arrow')}</a></p>
</section>`;
  page('/', { title: 'Home', description: `${profile.name}, final-year Electrical and Communications Engineering student in Cairo. Cybersecurity, cloud infrastructure and distributed systems, shown through real projects.`, body, bodyClass: 'is-home' });
}

// ─────────────────────────── Projects index ───────────────────────────
function projectsIndex() {
  const usedCats = categories.filter((c) => pub.some((p) => p.tags.includes(c)));
  const usedStatus = ['in-development', 'completed', 'learning', 'prototype', 'tested', 'planned', 'archived'].filter((s) => pub.some((p) => p.status === s));
  // Bigger work first, then smaller projects; the archive goes last.
  const small = pub.filter((p) => p.tier === 'small' && p.status !== 'archived'), archive = pub.filter((p) => p.status === 'archived');
  const sorted = [...flagship.slice(0, 1), bySlug['athar'], ...pub.filter((p) => p.tier === 'team'), ...flagship.slice(1), ...small, ...archive];
  const body = `
${pageHero('Work', 'Projects', 'Infrastructure, security, networking and telecom work. Each project shows its real status, and planned ones say so.')}
<section class="section section--tight" aria-label="Project explorer" data-explorer>
  <div class="explorer__controls">
    <div class="filters" role="group" aria-label="Filter by status"><button type="button" class="filter" data-filter-status="all" aria-pressed="true">All</button>${usedStatus.map((s) => `<button type="button" class="filter" data-filter-status="${s}" aria-pressed="false">${statusLabel[s]}</button>`).join('')}</div>
    <label class="search"><span class="sr-only">Search by technology or name</span><input type="search" placeholder="Search: Terraform, MQTT, Python…" data-filter-search autocomplete="off"></label>
    <div class="filters filters--cats" role="group" aria-label="Filter by area"><button type="button" class="filter" data-filter-cat="all" aria-pressed="true">All areas</button>${usedCats.map((c) => `<button type="button" class="filter" data-filter-cat="${attr(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>
  </div>
  <h2 class="sr-only">All projects</h2>
  <p class="explorer__count mono" aria-live="polite" data-filter-count>${sorted.length} projects</p>
  <div class="pgrid">${sorted.map((p) => projectCard(p)).join('')}</div>
  <p class="explorer__empty" hidden data-filter-empty>No project matches those filters yet.</p>
  ${infraStrip()}
</section>
<section class="section" aria-labelledby="sys2-title">
  ${head('Systems', 'Architectures behind the work', 'Select a component to see its role. Each diagram says whether it is implemented, simulated or only a reference I am studying.', 'sys2-title')}
  ${systemsExplorer('work')}
</section>
<section class="section" aria-labelledby="gh-title">
  ${head('On GitHub', 'Code you can read', '', 'gh-title')}
  ${githubPanel()}
</section>`;
  page('/projects/', { title: 'Projects', description: 'Cloud, DevSecOps, IoT and telecom projects by Youssef Mustafa, with status, team roles and architecture diagrams.', body });
}

// ─────────────────────────── Case studies ───────────────────────────
function caseStudy(p) {
  const ach = achievements.find((a) => a.id === p.gallery);
  const concept = p.evidence === 'concept';
  const sec = (id, title, html) => html ? `<section class="cs-section" id="${id}" data-reveal><h2>${title}</h2>${html}</section>` : '';
  const list = (arr) => arr && arr.length ? `<ul class="bullets">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const related = pub.filter((q) => q.slug !== p.slug && q.status !== 'archived' && q.tags.some((t) => p.tags.includes(t))).slice(0, 3);
  const sl = p.scopeLists;
  const scopeHtml = sl ? `<div class="scope">${[['implemented', sl.implementedLabel || 'Implemented', 'done'], ['developing', 'Currently developing', 'now'], ['planned', 'Planned', 'plan']].map(([k, t, c]) => `<div class="scope__col scope__col--${c}"><h3>${esc(t)}</h3><ul>${sl[k].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : '';
  const flow = p.dataflow ? `<ol class="flow">${p.dataflow.map((f) => `<li><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></li>`).join('')}</ol>` : '';
  const decisions = p.decisions ? `<div class="dec">${p.decisions.map((d) => `<article data-spot><h3>${esc(d.q)}</h3><p>${esc(d.why)}</p><p class="dec__cost"><strong>Trade-off:</strong> ${esc(d.cost)}</p></article>`).join('')}</div>` : '';
  const challenges = p.challenges ? `<div class="chal">${p.challenges.map((c) => `<article><h3>${esc(c.p)}</h3><dl><div><dt>Cause</dt><dd>${esc(c.c)}</dd></div><div><dt>Fix</dt><dd>${esc(c.f)}</dd></div></dl></article>`).join('')}</div>` : '';
  const video = p.video ? `<figure class="cs-video"><video controls preload="none" playsinline poster="${p.video.poster}-1280.webp" width="1280" height="720" aria-label="${attr(p.video.label)}"><source src="${p.video.src}" type="video/mp4"></video><figcaption>${esc(p.video.caption)} ${esc(p.video.duration)}, no sound.</figcaption></figure>` : '';
  const im = p.inframind;
  const imHtml = im ? `${im.now ? `<p><strong>Today:</strong> ${esc(im.now)}</p>` : ''}<p><strong>Planned:</strong> ${esc(im.next)}</p><p><a class="arrow" href="/inframind/">How InfraMind is meant to work</a></p>` : '';
  const diag = p.diagram ? diagram(p.diagram, p.id) : '';
  const body = `
<article class="cs cs--${p.slug}">
  <header class="cs-hero">
    <div class="spot spot--a" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
    <p class="kicker"><a href="/projects/">Projects</a> / ${esc(p.category)}</p>
    <h1 class="h1">${esc(p.title)}${p.titleAr ? ` <span class="h1__ar" lang="ar" dir="rtl">${esc(p.titleAr)}</span>` : ''}</h1>
    <p class="lead">${esc(p.subtitle)}</p>
    <dl class="cs-facts">
      <div><dt>Status</dt><dd>${badge(p.status)}${p.progress ? `<span class="cs-facts__s">${esc(p.progress)}</span>` : ''}</dd></div>
      ${p.result ? `<div><dt>Result</dt><dd>${esc(p.result)}</dd></div>` : ''}
      <div><dt>Role</dt><dd>${esc(p.role || '')}</dd></div>
      <div><dt>Date</dt><dd>${esc(p.date || '')}</dd></div>
    </dl>
    ${p.links && p.links.length ? `<div class="cta-row">${p.links.slice(0, 1).map((l) => link(l.href, l.label.toLowerCase().includes('repository') ? 'View on GitHub' : l.label, 'btn btn--primary')).join('')}${p.video ? '<a class="btn" href="#demo">Watch the demo</a>' : ''}</div>` : ''}
  </header>
  ${concept ? `<p class="cs-banner"><strong>Planned project.</strong> No code, screenshots or results exist yet. This page describes the idea and how I will know it is done.</p>` : ''}
  <div class="cs-cover${p.cover ? '' : ' cs-cover--art'}">${cover(p, '100vw', true)}</div>
  <div class="cs-body">
    <aside class="cs-toc" aria-label="On this page"><p class="mono">On this page</p><ol data-toc></ol></aside>
    <div class="cs-main">
      ${sec('overview', concept ? 'Concept' : 'Overview', `<p class="cs-summary">${esc(p.summary)}</p>${p.statusNote ? `<p class="callout">${esc(p.statusNote)}</p>` : ''}${p.scope ? `<p class="callout">${esc(p.scope)}</p>` : ''}`)}
      ${sec('status', 'Development status', scopeHtml)}
      ${sec('problem', concept ? 'Why this project' : 'The engineering challenge', p.problem ? `<p>${esc(p.problem)}</p>` : '')}
      ${sec('objectives', 'Objectives', list(p.objectives))}
      ${sec('architecture', concept ? 'Proposed architecture' : 'System architecture', (p.architecture ? `<p>${esc(p.architecture)}</p>` : '') + diag)}
      ${sec('stack', concept ? 'Technologies I plan to use' : 'Technology stack', tags(p.tech))}
      ${sec('dataflow', 'How data moves', flow)}
      ${sec('contribution', p.team ? 'My contribution and the team' : 'My contribution', list(p.contribution) + (p.team ? `<p class="note">${esc(p.team)}</p>` : ''))}
      ${sec('decisions', 'Engineering decisions', decisions)}
      ${sec('reliability', 'Reliability', list(p.reliability))}
      ${sec('security', 'Security', list(p.security))}
      ${sec('challenges', 'Problems and fixes', challenges)}
      ${sec('results', p.status === 'completed' ? 'Verified results' : 'Verified test results', p.results ? `<div class="cs-stats">${p.results.map((r) => `<div data-spot><p class="stat mono">${esc(r.k)}</p><p>${esc(r.v)}</p></div>`).join('')}</div>${p.resultsNote ? `<p class="note">${esc(p.resultsNote)}</p>` : ''}` : '')}
      ${sec('demo', 'Demo', video)}
      ${sec('milestones', concept ? 'Planned milestones' : 'Milestones', p.milestones ? `<ol class="milestones">${p.milestones.map((m) => `<li class="ms ms--${m.state}">${badge(m.state)} ${esc(m.label)}</li>`).join('')}</ol>` : '')}
      ${sec('done-when', 'Done means', p.doneWhen ? `<p>${esc(p.doneWhen)}</p>` : '')}
      ${sec('monitoring', 'Monitoring and InfraMind', imHtml)}
      ${sec('next', 'What comes next', p.planned ? `<p>${esc(p.planned)}</p>` : '')}
      ${sec('screens', 'Screenshots', p.screens ? `<div class="shots">${p.screens.map((s) => `<figure class="shots__i"><button type="button" class="gallery__btn" data-lightbox-open="${s.src}-1280.webp" data-caption="${attr(s.caption)}" data-group="${p.slug}" aria-label="${attr('Open image: ' + s.caption)}">${img(s.src, { widths: [640, 1280], alt: s.alt, sizes: '(min-width: 900px) 400px, 100vw' })}</button><figcaption>${esc(s.caption)}</figcaption></figure>`).join('')}</div>` : '')}
      ${ach ? sec('gallery', 'From the competition', gallery(ach) + `<p><a class="arrow" href="/achievements/#${ach.id}">${esc(ach.event)} story</a></p>`) : ''}
      ${sec('lessons', 'Lessons learned', list(p.lessons))}
      ${sec('links', 'Links', p.links && p.links.length ? `<ul class="link-list">${p.links.map((l) => `<li>${link(l.href, l.label)}</li>`).join('')}</ul>` : (p.status === 'completed' ? '<p class="note">The repository for this project is not public.</p>' : ''))}
      ${p.reviewed ? `<p class="note cs-reviewed">Checked against the public repository on ${esc(p.reviewed)}.</p>` : ''}
    </div>
  </div>
  ${related.length ? `<section class="section" aria-labelledby="rel-title"><h2 id="rel-title" class="h2">Related projects</h2><div class="pgrid pgrid--3">${related.map((q) => projectCard(q)).join('')}</div></section>` : ''}
</article>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.summary, creativeWorkStatus: statusLabel[p.status], author: { '@type': 'Person', name: profile.name }, keywords: p.tech.join(', '), url: `${profile.siteUrl}/projects/${p.slug}/` }];
  page(`/projects/${p.slug}/`, { title: p.title, description: `${concept ? 'Planned project. ' : ''}${p.subtitle}. ${p.summary}`.slice(0, 220).replace(/\s+\S*$/, '') + '…', body, ld, bodyClass: 'is-case' });
}

// ─────────────────────────── Roadmap ───────────────────────────
function roadmapPage() {
  const M = roadmap.months;
  const range = ([a, b]) => (a === b ? M[a - 1] : `${M[a - 1]} to ${M[b - 1]}`);
  const row = (i) => `<li class="rm__row rm__row--${i.status}">
      <div class="rm__name">${i.href ? `<a href="${i.href}">${esc(i.title)}</a>` : `<strong>${esc(i.title)}</strong>`}${badge(i.status)}</div>
      <div class="rm__track"><span class="rm__bar" style="--a:${i.window[0]};--b:${i.window[1] + 1}"><span class="rm__when mono">${range(i.window)}</span></span></div>
      <p class="rm__detail">${esc(i.detail)}${i.base ? ` <span class="rm__base">Starting point: ${esc(i.base)}.</span>` : ''}</p>
    </li>`;
  const body = `
${pageHero('Roadmap 2027', 'Engineering roadmap', `What I intend to build and learn from ${esc(roadmap.period)}. This is a plan, not a list of achievements.`)}
<section class="section section--tight" aria-labelledby="rm-plan">
  <h2 id="rm-plan" class="sr-only">The plan</h2>
  <p class="callout rm__note">${esc(roadmap.note)} Last reviewed ${esc(roadmap.updated)}.</p>
  <div class="rm" data-reveal>
    <div class="rm__head" aria-hidden="true"><span></span><ol>${M.map((m) => `<li>${m}</li>`).join('')}</ol></div>
    ${roadmap.tracks.map((t) => `<section class="rm__group" aria-labelledby="rm-${t.id}"><h3 id="rm-${t.id}">${esc(t.title)}</h3><ul>${t.items.map(row).join('')}</ul></section>`).join('')}
    <ul class="rm__marks">${roadmap.milestones.map((m) => `<li style="--a:${m.month}"><span class="mono">${M[m.month - 1]} 2027</span><strong>${esc(m.label)}</strong><small>${esc(m.note)}</small></li>`).join('')}</ul>
  </div>
</section>
<section class="section" aria-labelledby="rm-done">
  ${head('Already finished', 'Completed before 2027', 'Kept apart from the plan on purpose. Each item links to its evidence.', 'rm-done')}
  <ul class="done">${roadmap.done.map((d) => `<li data-reveal><a href="${d.href}">${icon('check')}<span><strong>${esc(d.label)}</strong><small class="mono">${esc(d.date)}</small></span></a></li>`).join('')}</ul>
</section>`;
  page('/roadmap/', { title: 'Engineering roadmap 2027', description: 'Youssef Mustafa’s engineering roadmap for January to August 2027: Vaultora, PulseLink, NexaTel, StratoCore, the ATHAR graduation project and the skills behind them.', body });
}

// ─────────────────────────── InfraMind (shared capability, not a project) ───────────────────────────
function inframindPage() {
  const body = `
${pageHero('Shared capability', inframind.title, esc(inframind.subtitle))}
<section class="section section--tight" aria-labelledby="im-what">
  <h2 id="im-what" class="h2">What it is</h2>
  <p class="lead">${esc(inframind.summary)}</p>
  <p class="callout">${esc(inframind.status)}</p>
  ${diagram(inframind.diagram, 'inframind')}
</section>
<section class="section section--tight" aria-labelledby="im-caps">
  <h2 id="im-caps" class="h2">What it covers</h2>
  <ul class="caps">${inframind.capabilities.map((c) => `<li data-reveal data-spot><strong>${esc(c.t)}</strong><span>${esc(c.d)}</span></li>`).join('')}</ul>
</section>
<section class="section section--tight" aria-labelledby="im-map">
  <h2 id="im-map" class="h2">Project by project</h2>
  <div class="imap">${[...flagship, bySlug['athar']].map((p) => `<article data-reveal><h3><a href="/projects/${p.slug}/">${esc(p.title)}</a> ${badge(p.status)}</h3><dl><div class="imap__now"><dt>Exists today</dt><dd>${esc(p.inframind.now || 'Nothing yet. The project is planned.')}</dd></div><div><dt>Designed for later</dt><dd>${esc(p.inframind.next)}</dd></div></dl></article>`).join('')}</div>
</section>`;
  page('/inframind/', { title: 'InfraMind', description: 'InfraMind is the shared monitoring, observability and automation layer planned across Youssef Mustafa’s infrastructure projects.', body });
}

// ─────────────────────────── About ───────────────────────────
function about() {
  const e = profile.education;
  const body = `
<section class="page-hero page-hero--about">
  <div class="spot spot--a" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
  <div class="about-hero">
    <div>
      <p class="kicker">About</p>
      <h1 class="h1" data-split>Engineer first, then the security.</h1>
      ${profile.aboutParagraphs.map((p) => `<p class="lead-s" data-reveal>${esc(p)}</p>`).join('')}
      ${ctaRow()}
    </div>
    <figure class="about-portrait" data-reveal>${img(profile.portrait.award.src, { widths: profile.portrait.award.widths, alt: profile.portrait.award.alt, sizes: '(min-width: 900px) 35vw, 90vw', eager: true })}<figcaption class="mono">MTI University · MENAWAR, 3rd place IEEE IC-SIT 2026</figcaption></figure>
  </div>
</section>
<section class="section" aria-labelledby="edu-title">
  ${head('Education', esc(e.degree), '', 'edu-title')}
  <div class="bento bento--edu">
    <article class="bento__cell" data-reveal data-spot><span class="focus__ico">${icon('cap')}</span><p class="kicker">University</p><h3>${esc(e.school)}</h3><p class="mono muted">${esc(e.dates)}</p><p>${esc(e.gpa)} · Graduation project: <a href="/projects/athar/">ATHAR</a></p></article>
    <article class="bento__cell" data-reveal data-spot><p class="kicker">Engineering foundations</p>${tags(e.foundations)}</article>
    <article class="bento__cell" data-reveal data-spot><p class="kicker">Languages</p>${tags(profile.languages)}</article>
  </div>
</section>
<section class="section" aria-labelledby="tl-title">
  ${head('Experience & training', 'Timeline', 'Trainee and intern roles are listed exactly as their certificates and the CV describe them.', 'tl-title')}
  ${timeline(experience)}
  <h3 class="h3">Also</h3><ul class="bullets">${development.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
</section>
<section class="section" aria-labelledby="sk-title">
  ${head('Skills', 'Skills by evidence', 'Grouped by what I have used, what I am learning and what is only planned.', 'sk-title')}
  ${skillsExplorer()}
</section>
<section class="section" aria-labelledby="ai-title">
  ${head('How I work', 'Engineering with AI assistants', '', 'ai-title')}
  <div class="two-col" data-reveal>
    <p>I learn with ChatGPT (explanations, mathematics, design reviews) and use Claude and other coding assistants for larger implementation work: configuration, infrastructure code, tests and documentation, including this website.</p>
    <p>My job in that loop is to define the requirements, understand how the components talk to each other, read and change the configuration, validate it, check its security and troubleshoot failures. I do not present AI-generated code as code I wrote line by line, and this site is not evidence that I am a frontend developer.</p>
  </div>
</section>`;
  page('/about/', { title: 'About', description: 'About Youssef Mustafa: education at MTI, cloud and DevOps training, internships, skills by evidence and how I work.', body });
}

// ─────────────────────────── 3AL SERVER ───────────────────────────
function creatorPage() {
  const usedTopics = Object.entries(videoTopics).filter(([k]) => reels.some((r) => r.topic === k));
  const usedSeries = series.filter((x) => reels.some((r) => r.series === x.id));
  const body = `
<section class="page-hero creator-hero">
  <div class="spot spot--a" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
  <div class="creator-hero__grid">
    <div>
      <p class="kicker">${esc(creator.title)}</p>
      <h1 class="h1">${esc(creator.name)} <span class="creator__ar" lang="ar" dir="rtl">${esc(creator.nameAr)}</span></h1>
      <p class="lead">${esc(creator.summary)}</p>
      <div class="cta-row">${creator.links.map((l) => `<a class="btn${l.label === 'YouTube' ? ' btn--primary' : ''}" href="${l.href}" target="_blank" rel="noopener noreferrer">${esc(l.label)} <span class="btn__meta">${esc(l.handle)}</span><span class="sr-only"> (opens in a new tab)</span></a>`).join('')}</div>
    </div>
    <figure class="creator__media">
      <video controls preload="none" playsinline poster="${creator.intro.poster}-1280.webp" aria-label="${attr(creator.intro.label)}" width="1280" height="720"><source src="${creator.intro.src}" type="video/mp4"></video>
      <figcaption>Channel intro · ${esc(creator.intro.duration)} · with sound</figcaption>
      <div class="creator__logo">${img(creator.logo.src, { widths: creator.logo.widths, alt: creator.logo.alt, sizes: '160px' })}</div>
    </figure>
  </div>
</section>
<section class="section section--tight" aria-labelledby="series-title">
  ${head('Series', 'Five ways into technology', '', 'series-title')}
  ${seriesCards()}
</section>
${longs.length ? `<section class="section" id="documentaries" aria-labelledby="long-title">
  ${head('Documentaries', 'Long-form films', 'Published on YouTube. Each card opens the video there.', 'long-title')}
  ${longCard(longs[0], true)}
  ${longs.length > 1 ? `<div class="vgrid">${longs.slice(1).map((v) => longCard(v)).join('')}</div>` : ''}
</section>` : ''}
<section class="section" id="reels" aria-labelledby="reels-title" data-reel-filter>
  ${head('Reels', 'Short videos', 'Episodes open on YouTube. Reels with a preview play five silent seconds on hover or tap.', 'reels-title')}
  ${usedSeries.length > 1 ? `<div class="filters" role="group" aria-label="Filter by series"><button type="button" class="filter" data-series-filter="all" aria-pressed="true">All series</button>${usedSeries.map((x) => `<button type="button" class="filter" data-series-filter="${x.id}" aria-pressed="false">${esc(x.title)}</button>`).join('')}</div>` : ''}
  <div class="filters" role="group" aria-label="Filter by topic"><button type="button" class="filter" data-topic-filter="all" aria-pressed="true">All topics</button>${usedTopics.map(([k, v]) => `<button type="button" class="filter" data-topic-filter="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>
  ${reels.length > 12 ? '<label class="search"><span class="sr-only">Search videos</span><input type="search" placeholder="Search videos" data-reel-search autocomplete="off"></label>' : ''}
  <div class="reels">${reels.map(reelCard).join('')}</div>
  <p class="explorer__empty" hidden data-reel-empty>No video matches yet.</p>
</section>
<section class="section" aria-labelledby="how-title">
  ${head('Why it matters', 'Explaining is engineering work', esc(creator.why), 'how-title')}
  <ul class="caps">${creator.practice.map((x) => `<li data-reveal data-spot><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span></li>`).join('')}</ul>
  <article class="writing" data-reveal data-spot><div><p class="kicker">Also in writing</p><h3>${esc(creator.writing.title)}</h3><p>${esc(creator.writing.summary)} ${creator.writing.count} posts in ${esc(creator.writing.period)}.</p></div>${link(creator.writing.href, 'Read the posts', 'btn')}</article>
</section>`;
  page('/creator/', { title: '3AL SERVER', description: '3AL SERVER (على السيرفر) is Youssef Mustafa’s Arabic technology channel: documentaries and short videos on infrastructure, cybersecurity, networks and everyday devices.', body });
}

// ─────────────────────────── Achievements ───────────────────────────
function achievementsPage() {
  const body = `
${pageHero('Achievements', 'Competitions', 'Two team competitions in 2026. Photos are genuine; results are only what the certificates show.')}
${achievements.map((a) => `
<section class="section ach" id="${a.id}" aria-labelledby="${a.id}-title">
  <div class="ach__head" data-reveal>
    <p class="kicker">${esc(a.date)} · ${esc(a.organizer)}</p>
    <h2 id="${a.id}-title" class="h2">${esc(a.event)}</h2>
    <p class="ach__full">${esc(a.full)}</p>
    <dl class="cs-facts">
      <div><dt>Result</dt><dd>${esc(a.result)}</dd></div>
      <div><dt>Role</dt><dd>${esc(a.role)}</dd></div>
      <div><dt>Project</dt><dd><a href="${a.project.href}">${esc(a.project.title)}</a></dd></div>
    </dl>
    <p>${esc(a.summary)}</p>
    <p><button type="button" class="chip" data-lightbox-open="/images/credentials/${a.credential}-960.webp" data-caption="${attr(credById[a.credential].title)}">View certificate</button></p>
  </div>
  ${gallery(a)}
</section>`).join('')}`;
  page('/achievements/', { title: 'Achievements', description: 'IEEE IC-SIT 2026 third place with MENAWAR and NASA Space Apps Challenge 2026 participation with Red Planet Lab.', body });
}

// ─────────────────────────── Credentials ───────────────────────────
function credentialsPage() {
  const cats = Object.entries(credentialCategories).filter(([k]) => credentials.some((c) => c.category === k));
  const body = `
${pageHero('Credentials', 'Certificates', `${credentials.length} certificates from competitions, national programmes, internships and courses. Course completions are labelled as such; I do not hold a professional certification exam yet.`)}
<section class="section section--tight" data-cred-explorer aria-label="Certificates">
  <div class="filters" role="group" aria-label="Filter certificates"><button type="button" class="filter" data-cred-filter="all" aria-pressed="true">All</button>${cats.map(([k, v]) => `<button type="button" class="filter" data-cred-filter="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>
  <div class="creds">${credentials.map((c) => `<article class="cred" data-cat="${c.category}" data-reveal data-spot>
    <button type="button" class="cred__img" data-lightbox-open="/images/credentials/${c.id}-960.webp" data-caption="${attr(c.title + ' — ' + c.issuer + ', ' + c.date)}" data-group="creds" aria-label="${attr('View certificate: ' + c.title)}">${img('/images/credentials/' + c.id, { widths: [480, 960], alt: `${c.title} certificate from ${c.issuer}`, sizes: '(min-width: 1000px) 25vw, (min-width: 600px) 45vw, 90vw' })}</button>
    <div class="cred__body"><p class="cred__cat mono">${esc(credentialCategories[c.category])}</p><h2>${esc(c.title)}</h2><p class="cred__issuer">${esc(c.issuer)} · ${esc(c.date)}</p>${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}${c.link ? `<a class="arrow" href="${c.link}">Related project</a>` : ''}</div>
  </article>`).join('')}</div>
  <p class="note">Certificate IDs and personal identifiers have been masked on published copies. Most issuers here do not offer public verification links.</p>
</section>`;
  page('/credentials/', { title: 'Credentials', description: 'Certificates held by Youssef Mustafa: IEEE IC-SIT 2026, NASA Space Apps 2026, DEPI DevOps, Cisco CCNAv7 courses, Netova 2G–5G RF courses and DolfinED Linux and AWS courses.', body });
}

// ─────────────────────────── Contact ───────────────────────────
function contact() {
  const body = `
${pageHero('Contact', 'Let’s talk', 'For graduate roles from mid-2027, internships or project collaboration. I read every message.')}
<section class="section section--tight contact" aria-label="Contact options">
  <div class="contact__direct" data-reveal>
    <h2 class="h3">Direct</h2>
    <ul class="link-list link-list--big">
      <li><a href="mailto:${profile.links.email}">${esc(profile.links.email)}</a></li>
      <li>${link(profile.links.linkedin, 'LinkedIn')}</li>
      <li>${link(profile.links.github, 'GitHub')}</li>
      <li>${link(profile.links.youtube, 'YouTube · 3AL SERVER')}</li>
      <li>${link(profile.links.instagram, 'Instagram · 3AL SERVER')}</li>
      <li><a href="${profile.cv.href}" download>Download CV (PDF)</a></li>
    </ul>
    <p class="note">Based in ${esc(profile.location)}.</p>
  </div>
  <form class="form" data-contact-form novalidate data-reveal data-spot>
    <h2 class="h3">Send a message</h2>
    <div class="form__row">
      <div class="field"><label for="f-name">Full name</label><input id="f-name" name="name" autocomplete="name" required maxlength="100"></div>
      <div class="field"><label for="f-email">Email address</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
    </div>
    <div class="field"><label for="f-org">Company or organization <span class="opt">(optional)</span></label><input id="f-org" name="organization" autocomplete="organization" maxlength="120"></div>
    <div class="field"><label for="f-topic">Subject</label><input id="f-topic" name="subject" required maxlength="150" list="f-topics"><datalist id="f-topics"><option value="Job opportunity"><option value="Internship"><option value="Project collaboration"><option value="3AL SERVER"></datalist></div>
    <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="6" required minlength="20" maxlength="4000"></textarea></div>
    <div class="hp" aria-hidden="true"><label for="f-web">Leave this empty</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>
    <button class="btn btn--primary" type="submit">Send message</button>
    <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    <p class="note">Messages go through a small server-side function that validates them and emails my inbox. If the form fails, email me directly.</p>
  </form>
</section>`;
  page('/contact/', { title: 'Contact', description: 'Contact Youssef Mustafa by email, LinkedIn or the contact form.', body });
}

function notFound() {
  page('/404.html', { title: 'Not found', description: 'Page not found.', noindex: true, body: `${pageHero('404', 'This route does not exist.', 'The page may have moved. Try one of these instead.')}<section class="section section--tight">${ctaRow()}</section>` });
}

function journal() {
  const pubLabs = labs.filter((l) => l.published), pubArticles = articles.filter((a) => a.published);
  if (!pubLabs.length && !pubArticles.length) return; // hidden until real content exists
}

// ─────────────────────────── Run ───────────────────────────
home(); projectsIndex(); pub.forEach(caseStudy); roadmapPage(); inframindPage(); about(); creatorPage(); achievementsPage(); credentialsPage(); contact(); notFound(); journal();

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${profile.siteUrl}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${profile.siteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into dist/${DRAFTS ? ' (including draft reels)' : ''}`);
