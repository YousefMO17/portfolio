// Static site generator for the portfolio. No dependencies: `node src/build.mjs` writes ./dist.
// Set INCLUDE_DRAFTS=1 to include creator reels marked `public: false` (local review only).
import { mkdirSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, PUBLIC, esc, attr, img, link, badge, statusLabel } from './lib.mjs';
import { layout } from './layout.mjs';
import { diagram, art, heroTopology } from './components.mjs';
import { profile } from '../content/profile.mjs';
import { projects, categories } from '../content/projects.mjs';
import { experience, development } from '../content/experience.mjs';
import { credentials, credentialCategories } from '../content/credentials.mjs';
import { achievements } from '../content/achievements.mjs';
import { skillGroups, levels } from '../content/skills.mjs';
import { architectures } from '../content/architectures.mjs';
import { labs, articles } from '../content/journal.mjs';
import { creator } from '../content/creator.mjs';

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
const reels = creator.reels.filter((r) => r.public || DRAFTS);

// ─────────────────────────── Fragments ───────────────────────────
const cover = (p, sizes, eager = false) => p.cover
  ? `<div class="cover">${img(p.cover.src, { widths: p.cover.widths, alt: p.cover.alt, sizes, eager })}</div>`
  : art(p.art || 'grid', p.id, p.title);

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
    play: 'M8 5v14l11-7z', pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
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
      <ul class="pcard__tech">${p.tech.slice(0, 5).map((t) => `<li>${esc(t)}</li>`).join('')}${p.tech.length > 5 ? `<li>+${p.tech.length - 5}</li>` : ''}</ul>
      <div class="pcard__foot">${badge(p.status)}${p.result ? `<span class="pcard__result">${esc(p.result)}</span>` : ''}<span class="pcard__go" aria-hidden="true">${icon('arrow')}</span></div>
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
  const filters = Object.entries(levels).map(([k, v]) => `<button type="button" class="filter" data-skill-filter="${k}" aria-pressed="false"><i class="lvl lvl--${k}"></i>${esc(v.label)}</button>`).join('');
  return `<div class="skills" data-skills>
    <div class="filters" role="group" aria-label="Filter skills by evidence level"><button type="button" class="filter" data-skill-filter="all" aria-pressed="true">All</button>${filters}</div>
    <div class="skills__grid">${skillGroups.map((g) => `<section class="skills__group" data-reveal data-spot><h3>${esc(g.title)}</h3><ul>${g.skills.map((s) => `<li class="skill" data-level="${s.level}"><i class="lvl lvl--${s.level}" aria-hidden="true"></i><span>${esc(s.name)}</span><span class="skill__via">${esc(levels[s.level].short)}${s.via ? ' · ' + esc(s.via) : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>
    <p class="note">No percentages. Each skill shows the evidence behind it; planned items are not claims.</p>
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
  return `<article class="reel" data-reel data-topic="${r.topic}" data-reveal>
    <button type="button" class="reel__btn" data-reel-open data-preview="${r.preview}" data-title="${attr(r.title)}" data-summary="${attr(r.summary)}" aria-label="${attr(`Play a 5-second silent preview of the reel: ${r.title}`)}">
      <img src="${r.poster}" width="540" height="960" alt="${attr(`Frame from the 3al Server reel ${r.title}`)}" loading="lazy" decoding="async">
      <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="${r.preview}"></video>
      <span class="reel__play" aria-hidden="true">${icon('play')}</span>
      <span class="reel__dur mono">${esc(r.duration)}</span>
    </button>
    <div class="reel__body">
      <p class="reel__topic mono">${esc(creator.topics[r.topic])}</p>
      <h3>${esc(r.title)}</h3>
      <p class="reel__ar" lang="ar" dir="rtl">${esc(r.titleAr)}</p>
      <p class="reel__sum">${esc(r.summary)}</p>
      <ul class="reel__rel">${r.related.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${r.instagram || r.youtube ? `<p class="reel__links">${r.instagram ? link(r.instagram, 'Instagram') : ''} ${r.youtube ? link(r.youtube, 'YouTube') : ''}</p>` : ''}
    </div>
  </article>`;
}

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
    <p class="systems__legend"><span><i class="dotm dotm--implemented"></i>Implemented</span><span><i class="dotm dotm--planned"></i>Planned</span><span><i class="dotm dotm--conceptual"></i>Conceptual (studying, not built)</span></p>
  </div>`;
}

const ctaRow = () => `<div class="cta-row">
  <a class="btn btn--primary" href="/projects/" data-magnetic>Explore projects ${icon('arrow')}</a>
  <a class="btn" href="${profile.cv.href}" download>${icon('download')} Download CV</a>
  <a class="btn btn--ghost" href="/contact/">Contact</a>
</div>`;

// ─────────────────────────── Home ───────────────────────────
function home() {
  const featured = pub.filter((p) => p.featured && p.status === 'completed');
  const athar = bySlug['athar'];
  const ieee = achievements.find((a) => a.id === 'ieee');
  const nasa = achievements.find((a) => a.id === 'nasa');
  const menawar = bySlug['menawar'];
  const certPreview = ['ieee-ic-sit-2026', 'nasa-space-apps-2026', 'depi-devops', 'cisco-ccna-ensa', 'netova-5g', 'dolfined-aws-core-services', 'cisco-ccna-srwe', 'ezz-steel-internship'].filter((id) => credById[id]);
  const stack = ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitLab CI/CD', 'GitHub Actions', 'Trivy', 'SonarQube', 'Prometheus', 'Grafana', 'Linux', 'Bash', 'Python', 'MQTT', 'Wireshark', 'Cisco IOS', '5G · DIAMETER'];
  const portrait = img(profile.portrait.hero.src, { widths: profile.portrait.hero.widths, alt: profile.portrait.hero.alt, sizes: '(min-width: 1000px) 300px, 60vw', eager: true });
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="spot spot--a" aria-hidden="true"></div><div class="spot spot--b" aria-hidden="true"></div><div class="spot spot--c" aria-hidden="true"></div>
  <div class="gridbg gridbg--hero" aria-hidden="true"></div>
  <div class="hero__grid">
    <div class="hero__text">
      <p class="pill" data-reveal><span class="pill__dot" aria-hidden="true"></span>Final-year ECE student · MTI Cairo · graduating July 2027</p>
      <h1 id="hero-title" class="hero__name">${esc(profile.name)}</h1>
      <p class="hero__headline" data-generate>${esc(profile.headline)}</p>
      <p class="hero__intro" data-reveal>${esc(profile.intro)}</p>
      <div data-reveal>${ctaRow()}</div>
      <ul class="hero__social" data-reveal>
        <li>${link(profile.links.github, 'GitHub')}</li>
        <li>${link(profile.links.linkedin, 'LinkedIn')}</li>
        <li><a href="mailto:${profile.links.email}">${icon('mail')} Email</a></li>
      </ul>
    </div>
    <div class="hero__visual" data-reveal>${heroTopology(portrait)}</div>
  </div>
  <div class="marquee" aria-label="Tools I have used"><div class="marquee__track">${[...stack, ...stack].map((t, i) => `<span${i >= stack.length ? ' aria-hidden="true"' : ''}>${esc(t)}</span>`).join('')}</div></div>
</section>

<section class="section" aria-labelledby="bento-title">
  ${head('At a glance', 'Security, built on infrastructure <span class="grad">I understand</span>', '', 'bento-title')}
  <div class="bento">
    <article class="bento__cell bento__cell--focus" data-reveal data-spot>
      <p class="kicker">Professional focus</p>
      <ol class="focus">${profile.focus.map((f, i) => `<li><span class="focus__ico">${icon(['shield', 'cloud', 'signal'][i])}</span><div><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></div></li>`).join('')}</ol>
    </article>
    <a class="bento__cell bento__cell--award" href="/achievements/#ieee" data-reveal>
      ${img(ieee.gallery[0].src, { widths: [640, 1280], alt: ieee.gallery[0].alt, sizes: '(min-width: 1000px) 40vw, 100vw' })}
      <div class="bento__over"><p class="kicker">IEEE IC-SIT 2026</p><h3>${esc(ieee.result)} with MENAWAR</h3></div>
    </a>
    <article class="bento__cell bento__cell--edu" data-reveal data-spot>
      <span class="focus__ico">${icon('cap')}</span>
      <p class="kicker">Education</p>
      <h3>${esc(profile.education.degree)}</h3>
      <p>MTI University, Cairo · ${esc(profile.education.gpa)}</p>
      <p class="mono muted">${esc(profile.education.dates)}</p>
    </article>
    <article class="bento__cell bento__cell--stack" data-reveal data-spot>
      <p class="kicker">Hands-on stack</p>
      <div class="stackcols" aria-hidden="true">${[0, 1].map((c) => `<ul class="stackcol stackcol--${c}">${[...stack.filter((_, i) => i % 2 === c), ...stack.filter((_, i) => i % 2 === c)].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</div>
      <p class="sr-only">Tools used in finished work: ${esc(stack.join(', '))}.</p>
    </article>
    <a class="bento__cell bento__cell--creator" href="/creator/" data-reveal>
      <div class="bento__reels" aria-hidden="true">${reels.slice(0, 3).map((r) => `<img src="${r.poster}" width="540" height="960" alt="" loading="lazy" decoding="async">`).join('')}</div>
      <div><p class="kicker">On the side</p><h3>3al Server <span lang="ar" dir="rtl">على السيرفر</span></h3><p>Arabic reels that explain infrastructure and security.</p></div>
    </a>
    <article class="bento__cell bento__cell--pcap" data-reveal data-spot>
      <p class="kicker">Measured, not claimed</p>
      <p class="bignum mono">${esc(menawar.results[1].k)}</p>
      <p>${esc(menawar.results[1].v)}, in MENAWAR’s 24-hour packet capture.</p>
      <a class="arrow" href="/projects/menawar/">See the evidence</a>
    </article>
  </div>
</section>

<section class="section" aria-labelledby="work-title">
  ${head('Selected work', 'Systems I have built <span class="grad">with teams</span>', 'Completed projects first. Each case study says what I did and what teammates owned.', 'work-title')}
  <div class="pgrid pgrid--feature">${featured.map((p, i) => projectCard(p, i === 0 ? 'wide' : '')).join('')}</div>
  <p class="more" data-reveal><a class="btn btn--ghost" href="/projects/">All ${pub.length} projects ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="sys-title">
  ${head('Systems', 'Architectures, <span class="grad">interactive</span>', 'Select a component to see its role. Each diagram is marked: implemented systems link to their evidence; conceptual ones are reference designs I am studying.', 'sys-title')}
  ${systemsExplorer('home')}
</section>

<section class="section section--split" aria-labelledby="athar-title">
  <div class="split__media" data-reveal>${art('rover', 'ATHAR', 'ATHAR rover')}</div>
  <div class="split__text" data-reveal>
    <p class="kicker">Graduation project · ${statusLabel[athar.status]}</p>
    <h2 id="athar-title">ATHAR: a rescue rover that keeps working when the network does not</h2>
    <p>${esc(athar.summary)}</p>
    <p class="note">${esc(athar.statusNote)}</p>
    <a class="arrow" href="/projects/athar/">See the planned architecture</a>
  </div>
</section>

<section class="section" aria-labelledby="exp-title">
  ${head('Experience', 'Training, internships <span class="grad">and the degree</span>', 'Trainee and intern titles are exactly as the certificates and the CV state them.', 'exp-title')}
  ${timeline(experience.slice(0, 5))}
  <p class="more"><a class="btn btn--ghost" href="/about/">Full timeline ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="ach-title">
  ${head('Competitions', 'On stage <span class="grad">with a team</span>', '', 'ach-title')}
  <div class="ach-teasers">
    <a class="ach-teaser" href="/achievements/#nasa" data-reveal>
      <div class="mosaic">${nasa.gallery.slice(0, 4).map((g) => img(g.src, { widths: g.w === 480 ? [480] : [640], alt: '', sizes: '25vw' })).join('')}</div>
      <div class="ach-teaser__t"><p class="kicker">${esc(nasa.date)}</p><h3>${esc(nasa.event)}</h3><p>${esc(nasa.result)} · Red Planet Lab</p></div>
    </a>
    <a class="ach-teaser" href="/achievements/#ieee" data-reveal>
      <div class="mosaic mosaic--one">${img(ieee.gallery[1] ? ieee.gallery[1].src : ieee.gallery[0].src, { widths: [640], alt: '', sizes: '50vw' })}</div>
      <div class="ach-teaser__t"><p class="kicker">${esc(ieee.date)}</p><h3>${esc(ieee.event)}</h3><p>${esc(ieee.result)} · MENAWAR</p></div>
    </a>
  </div>
  <div class="certs-marquee" data-reveal>
    <div class="certs-marquee__track">${[...certPreview, ...certPreview].map((id, i) => { const c = credById[id]; const hidden = i >= certPreview.length; return `<button type="button" class="cert-mini"${hidden ? ' tabindex="-1" aria-hidden="true"' : ''} data-lightbox-open="/images/credentials/${id}-960.webp" data-caption="${attr(c.title + ' — ' + c.issuer)}" ${hidden ? '' : 'data-group="home-certs"'}>${img('/images/credentials/' + id, { widths: [480], alt: hidden ? '' : `${c.title} certificate from ${c.issuer}`, sizes: '260px' })}<span>${esc(c.title)}</span><span class="cert-mini__by">${esc(c.issuer)}</span></button>`; }).join('')}</div>
  </div>
  <p class="more"><a class="btn btn--ghost" href="/credentials/">All ${credentials.length} credentials ${icon('arrow')}</a></p>
</section>

<section class="section" aria-labelledby="creator-title">
  ${head('3al Server · على السيرفر', 'Explaining systems <span class="grad">in Arabic</span>', esc(creator.tagline), 'creator-title')}
  <div class="reels reels--row">${reels.filter((r) => r.featured).slice(0, 4).map(reelCard).join('')}</div>
  <p class="more"><a class="btn btn--ghost" href="/creator/">All reels and the channel ${icon('arrow')}</a></p>
</section>`;
  page('/', { title: 'Home', description: `${profile.name}: final-year Electrical & Communications Engineering student building toward cybersecurity engineering, with hands-on AWS, Terraform, Kubernetes and telecom experience.`, body, bodyClass: 'is-home' });
}

// ─────────────────────────── Projects index ───────────────────────────
function projectsIndex() {
  const usedCats = categories.filter((c) => pub.some((p) => p.tags.includes(c)));
  const usedStatus = ['completed', 'in-progress', 'archived'].filter((s) => pub.some((p) => p.status === s));
  const order = ['completed', 'in-progress', 'archived'];
  const sorted = [...pub].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || (b.featured - a.featured));
  const body = `
${pageHero('Work', 'Projects', 'Team projects, solo builds and academic work across cloud security, infrastructure, IoT and telecom. Filter by status, area or technology.')}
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
</section>
<section class="section" aria-labelledby="sys2-title">
  ${head('Systems', 'Architectures behind the work', 'Implemented, planned and conceptual designs, each labelled.', 'sys2-title')}
  ${systemsExplorer('work')}
</section>`;
  page('/projects/', { title: 'Projects', description: 'Cloud, DevSecOps, IoT and telecom projects by Youssef Mustafa, with status, team roles and architecture diagrams.', body });
}

// ─────────────────────────── Case studies ───────────────────────────
function caseStudy(p) {
  const ach = achievements.find((a) => a.id === p.gallery);
  const sec = (id, title, html) => html ? `<section class="cs-section" id="${id}" data-reveal><h2>${title}</h2>${html}</section>` : '';
  const list = (arr) => arr && arr.length ? `<ul class="bullets">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const related = pub.filter((q) => q.slug !== p.slug && q.tags.some((t) => p.tags.includes(t))).slice(0, 3);
  const body = `
<article class="cs cs--${p.slug}">
  <header class="cs-hero">
    <div class="spot spot--a" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
    <p class="kicker"><a href="/projects/">Work</a> / <span class="mono">${esc(p.id)}</span></p>
    <h1 class="h1" data-split>${esc(p.title)}</h1>
    <p class="lead">${esc(p.subtitle)}</p>
    <dl class="cs-facts">
      <div><dt>Status</dt><dd>${badge(p.status)}</dd></div>
      ${p.result ? `<div><dt>Result</dt><dd>${esc(p.result)}</dd></div>` : ''}
      <div><dt>Role</dt><dd>${esc(p.role || '')}</dd></div>
      <div><dt>Date</dt><dd>${esc(p.date || '')}</dd></div>
    </dl>
    ${tags(p.tech)}
  </header>
  <div class="cs-cover">${cover(p, '100vw', true)}</div>
  <div class="cs-body">
    <aside class="cs-toc" aria-label="On this page"><p class="mono">On this page</p><ol data-toc></ol></aside>
    <div class="cs-main">
      ${sec('overview', 'Overview', `<p class="cs-summary">${esc(p.summary)}</p>${p.statusNote ? `<p class="callout">${esc(p.statusNote)}</p>` : ''}${p.scope ? `<p class="callout">${esc(p.scope)}</p>` : ''}`)}
      ${sec('problem', 'The problem', p.problem ? `<p>${esc(p.problem)}</p>` : '')}
      ${sec('contribution', 'My contribution', list(p.contribution) + (p.team ? `<p class="note">${esc(p.team)}</p>` : ''))}
      ${p.diagram ? sec('architecture', 'Architecture', (p.architecture ? `<p>${esc(p.architecture)}</p>` : '') + diagram(p.diagram, p.id)) : sec('architecture', 'Architecture', p.architecture ? `<p>${esc(p.architecture)}</p>` : '')}
      ${sec('security', 'Security work', list(p.security))}
      ${sec('results', p.status === 'completed' ? 'Verified results' : 'Results', p.results ? `<div class="cs-stats">${p.results.map((r) => `<div data-spot><p class="stat mono">${esc(r.k)}</p><p>${esc(r.v)}</p></div>`).join('')}</div>${p.resultsNote ? `<p class="note">${esc(p.resultsNote)}</p>` : ''}` : '')}
      ${sec('milestones', 'Milestones', p.milestones ? `<ol class="milestones">${p.milestones.map((m) => `<li class="ms ms--${m.state}">${badge(m.state)} ${esc(m.label)}</li>`).join('')}</ol>` : '')}
      ${sec('next', 'What comes next', p.planned ? `<p>${esc(p.planned)}</p>` : '')}
      ${sec('screens', 'Screenshots', p.screens ? `<div class="gallery gallery--screens">${p.screens.map((s) => `<figure class="gallery__item" data-reveal><button type="button" class="gallery__btn" data-lightbox-open="${s.src}-1280.webp" data-caption="${attr(s.caption)}" data-group="${p.slug}" aria-label="${attr('Open image: ' + s.caption)}">${img(s.src, { widths: [640, 1280], alt: s.alt, sizes: '(min-width: 900px) 33vw, 100vw' })}</button><figcaption>${esc(s.caption)}</figcaption></figure>`).join('')}</div>` : '')}
      ${ach ? sec('gallery', 'From the competition', gallery(ach) + `<p><a class="arrow" href="/achievements/#${ach.id}">${esc(ach.event)} story</a></p>`) : ''}
      ${sec('lessons', 'Lessons learned', list(p.lessons))}
      ${sec('links', 'Links', p.links && p.links.length ? `<ul class="link-list">${p.links.map((l) => `<li>${link(l.href, l.label)}</li>`).join('')}</ul>` : (p.status === 'completed' ? '<p class="note">The repository for this project is not public yet.</p>' : ''))}
    </div>
  </div>
  ${related.length ? `<section class="section" aria-labelledby="rel-title"><h2 id="rel-title" class="h2">Related projects</h2><div class="pgrid pgrid--3">${related.map((q) => projectCard(q)).join('')}</div></section>` : ''}
</article>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.summary, author: { '@type': 'Person', name: profile.name }, keywords: p.tech.join(', '), url: `${profile.siteUrl}/projects/${p.slug}/` }];
  page(`/projects/${p.slug}/`, { title: p.title, description: `${p.title}: ${p.subtitle}. ${p.summary}`.slice(0, 300), body, ld, bodyClass: 'is-case' });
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
  ${head('Skills', 'Skills by evidence', '', 'sk-title')}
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

// ─────────────────────────── 3al Server ───────────────────────────
function creatorPage() {
  const usedTopics = Object.entries(creator.topics).filter(([k]) => reels.some((r) => r.topic === k));
  const body = `
<section class="page-hero creator-hero">
  <div class="spot spot--a" aria-hidden="true"></div><div class="spot spot--b" aria-hidden="true"></div><div class="gridbg" aria-hidden="true"></div>
  <div class="creator-hero__grid">
    <div>
      <p class="kicker">3al Server ☕ — ${esc(creator.title)}</p>
      <h1 class="h1"><span data-split>${esc(creator.name)}</span> <span class="creator__ar" lang="ar" dir="rtl">${esc(creator.nameAr)}</span></h1>
      <p class="lead">${esc(creator.tagline)}</p>
      <p>${esc(creator.summary)}</p>
      <div class="cta-row">${creator.links.map((l) => `<a class="btn${l.label === 'YouTube' ? ' btn--primary' : ''}" href="${l.href}" target="_blank" rel="noopener noreferrer">${esc(l.label)} <span class="btn__meta">${esc(l.handle)}</span><span class="sr-only"> (opens in a new tab)</span></a>`).join('')}</div>
      <p class="note">${esc(creator.note)}</p>
    </div>
    <figure class="creator__media" data-reveal>
      <video controls preload="none" playsinline poster="${creator.intro.poster}-1280.webp" aria-label="${attr(creator.intro.label)}" width="1280" height="720"><source src="${creator.intro.src}" type="video/mp4"></video>
      <figcaption>Channel intro · ${esc(creator.intro.duration)} · with sound</figcaption>
      <div class="creator__logo">${img(creator.logo.src, { widths: creator.logo.widths, alt: creator.logo.alt, sizes: '160px' })}</div>
    </figure>
  </div>
</section>
<section class="section section--tight" aria-labelledby="reels-title" data-reel-filter>
  ${head('Reels', 'Featured technical reels', 'Hover or tap a reel for a 5-second silent preview. Full episodes with Arabic voice-over are on Instagram and YouTube.', 'reels-title')}
  <div class="filters" role="group" aria-label="Filter reels by topic"><button type="button" class="filter" data-topic-filter="all" aria-pressed="true">All topics</button>${usedTopics.map(([k, v]) => `<button type="button" class="filter" data-topic-filter="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>
  <div class="reels">${reels.map(reelCard).join('')}</div>
</section>
<section class="section" aria-labelledby="how-title">
  ${head('Process', 'How an episode is made', '', 'how-title')}
  <div class="bento bento--edu">
    <article class="bento__cell" data-reveal data-spot><p class="kicker">01 · Script & voice</p><p>I research the topic, write an Arabic script and record the voice-over myself.</p></article>
    <article class="bento__cell" data-reveal data-spot><p class="kicker">02 · Visuals</p><p>${esc(creator.process)}</p></article>
    <article class="bento__cell" data-reveal data-spot><p class="kicker">03 · Honest labels</p><p>Reel animations are educational illustrations. Nowhere on this site are they shown as screenshots of systems I have built.</p></article>
  </div>
</section>`;
  page('/creator/', { title: '3al Server', description: '3al Server (على السيرفر): Youssef Mustafa’s Arabic tech channel. Short reels on Docker and Kubernetes, CDNs, session hijacking, connected cars and privacy.', body });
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
      <li>${link(profile.links.youtube, 'YouTube · 3al Server')}</li>
      <li>${link(profile.links.instagram, 'Instagram · 3al Server')}</li>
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
    <div class="field"><label for="f-topic">Subject</label><input id="f-topic" name="subject" required maxlength="150" list="f-topics"><datalist id="f-topics"><option value="Job opportunity"><option value="Internship"><option value="Project collaboration"><option value="3al Server"></datalist></div>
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
  page('/404.html', { title: 'Not found', description: 'Page not found.', noindex: true, body: `${pageHero('404', 'This route does not exist.', 'The page may have moved in the redesign.')}<section class="section section--tight">${ctaRow()}</section>` });
}

function journal() {
  const pubLabs = labs.filter((l) => l.published), pubArticles = articles.filter((a) => a.published);
  if (!pubLabs.length && !pubArticles.length) return; // hidden until real content exists
}

// ─────────────────────────── Run ───────────────────────────
home(); projectsIndex(); pub.forEach(caseStudy); about(); creatorPage(); achievementsPage(); credentialsPage(); contact(); notFound(); journal();

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${profile.siteUrl}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${profile.siteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into dist/${DRAFTS ? ' (including draft reels)' : ''}`);
