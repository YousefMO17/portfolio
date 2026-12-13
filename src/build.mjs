// Static site generator for the portfolio. No dependencies: `node src/build.mjs` writes ./dist.
import { mkdirSync, rmSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, PUBLIC, esc, attr, img, link, badge, statusLabel, slugify } from './lib.mjs';
import { layout } from './layout.mjs';
import { diagram, art, heroMap } from './components.mjs';
import { profile } from '../content/profile.mjs';
import { projects, categories } from '../content/projects.mjs';
import { experience, development } from '../content/experience.mjs';
import { credentials, credentialCategories } from '../content/credentials.mjs';
import { achievements } from '../content/achievements.mjs';
import { skillGroups, levels } from '../content/skills.mjs';
import * as J from '../content/journey.mjs';
import { labs, articles } from '../content/journal.mjs';
import { creator } from '../content/creator.mjs';

const DIST = join(ROOT, 'dist');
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
const bySlug = Object.fromEntries(pub.map((p) => [p.slug, p]));
const credById = Object.fromEntries(credentials.map((c) => [c.id, c]));

const cover = (p, sizes, eager = false) => p.cover
  ? `<div class="cover">${img(p.cover.src, { widths: p.cover.widths, alt: p.cover.alt, sizes, eager })}</div>`
  : art(p.art || 'grid', p.id, p.title);

const tags = (list) => `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

const sectionHead = (num, kicker, title, lead = '') => `<header class="section-head" data-reveal>
  <p class="kicker"><span class="kicker__n">${num}</span>${esc(kicker)}</p>
  <h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}
</header>`;

const ctaRow = (extra = '') => `<div class="cta-row">
  <a class="btn btn--primary" href="/projects/" data-magnetic>Explore my work</a>
  <a class="btn" href="${profile.cv.href}" download>Download CV <span class="btn__meta">PDF</span></a>
  <a class="btn btn--ghost" href="/contact/">Get in touch</a>${extra}
</div>`;

// ─────────────────────────── Shared fragments ───────────────────────────
function projectCard(p, variant = '') {
  const sizes = variant === 'lead' ? '(min-width: 1000px) 60vw, 100vw' : '(min-width: 1000px) 33vw, (min-width: 640px) 50vw, 100vw';
  return `<article class="pcard ${variant ? 'pcard--' + variant : ''}" data-reveal data-project
      data-status="${p.status}" data-cats="${attr(p.tags.join('|'))}" data-tech="${attr(p.tech.join('|').toLowerCase())}" data-title="${attr(p.title.toLowerCase())}">
    <a class="pcard__link" href="/projects/${p.slug}/" aria-label="${attr(`${p.title}: ${p.subtitle}`)}"></a>
    <div class="pcard__media">${cover(p, sizes)}</div>
    <div class="pcard__body">
      <p class="pcard__meta"><span class="mono">${esc(p.id)}</span> · ${esc(p.category)} · ${esc(p.date || '')}</p>
      <h3>${esc(p.title)}</h3>
      <p class="pcard__sub">${esc(p.subtitle)}</p>
      <div class="pcard__foot">${badge(p.status)}${p.result ? `<span class="pcard__result">${esc(p.result)}</span>` : ''}</div>
    </div>
  </article>`;
}

function timeline(items) {
  return `<ol class="timeline">${items.map((e) => `<li class="timeline__item timeline__item--${e.kind}${e.current ? ' is-current' : ''}" data-reveal>
    <p class="timeline__date mono">${esc(e.dates)}</p>
    <div class="timeline__body">
      <h3>${esc(e.title)}</h3>
      <p class="timeline__org">${esc(e.org)}</p>
      <ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${(e.evidence || []).length ? `<p class="timeline__evidence">Evidence: ${e.evidence.map((id) => `<button type="button" class="chip" data-lightbox-open="/images/credentials/${id}-960.webp" data-caption="${attr(credById[id].title + ' — ' + credById[id].issuer)}">${esc(credById[id].title)}</button>`).join(' ')}</p>` : ''}
      ${e.link ? `<p><a class="arrow" href="${e.link.href}">${esc(e.link.label)}</a></p>` : ''}
    </div>
  </li>`).join('')}</ol>`;
}

function skillsExplorer() {
  const filters = Object.entries(levels).map(([k, v]) => `<button type="button" class="filter" data-skill-filter="${k}" aria-pressed="false"><i class="lvl lvl--${k}"></i>${esc(v.label)}</button>`).join('');
  return `<div class="skills" data-skills>
    <div class="filters" role="group" aria-label="Filter skills by evidence level"><button type="button" class="filter" data-skill-filter="all" aria-pressed="true">All</button>${filters}</div>
    <div class="skills__grid">${skillGroups.map((g) => `<section class="skills__group" data-reveal><h3>${esc(g.title)}</h3><ul>${g.skills.map((s) => `<li class="skill" data-level="${s.level}"><i class="lvl lvl--${s.level}" aria-hidden="true"></i><span>${esc(s.name)}</span><span class="skill__via">${esc(levels[s.level].short)}${s.via ? ' · ' + esc(s.via) : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>
    <p class="note">No percentages. Each skill shows the evidence behind it; planned items are the roadmap, not claims.</p>
  </div>`;
}

function gallery(a, limit) {
  const items = limit ? a.gallery.slice(0, limit) : a.gallery;
  return `<div class="gallery gallery--${a.id}" data-gallery>${items.map((g, i) => `<figure class="gallery__item${g.span ? ' gallery__item--' + g.span : ''}" data-reveal>
      <button type="button" class="gallery__btn" data-lightbox-open="${g.src}-${g.w}.webp" data-caption="${attr(g.caption)}" data-group="${a.id}" aria-label="${attr('Open image: ' + g.caption)}">
        ${img(g.src, { widths: g.w === 480 ? [480] : [640, 1280], alt: g.alt, sizes: g.span === 'wide' ? '(min-width: 900px) 66vw, 100vw' : '(min-width: 900px) 33vw, 50vw' })}
      </button>
      <figcaption>${esc(g.caption)}</figcaption>
    </figure>`).join('')}</div>`;
}

function metricsBlock() {
  return `<div class="metrics">${J.metrics.map((m) => {
    const pct = Math.max(m.done > 0 ? 1.5 : 0, (m.done / m.total) * 100);
    return `<div class="metric" data-reveal>
      <p class="metric__label">${esc(m.label)}</p>
      <p class="metric__value"><span class="mono">${m.done.toLocaleString('en-US')}</span><span class="metric__total"> / ${m.total.toLocaleString('en-US')}</span></p>
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="${m.total}" aria-valuenow="${m.done}" aria-label="${attr(m.label)}"><span style="--p:${pct.toFixed(2)}%"></span></div>
      <p class="metric__note">${esc(m.note)}</p>
    </div>`;
  }).join('')}</div>`;
}

function creatorBlock(num, headingId) {
  return `<section class="section creator" aria-labelledby="${headingId}">
  <div class="creator__grid">
    <div class="creator__text" data-reveal>
      <p class="kicker"><span class="kicker__n">${num}</span>Outside the lab · content creator</p>
      <h2 id="${headingId}" class="display-s">${esc(creator.name)} <span class="creator__ar" lang="ar" dir="rtl">${esc(creator.nameAr)}</span></h2>
      <p class="lead-s">${esc(creator.summary)}</p>
      <ul class="link-list creator__links">${creator.links.map((l) => `<li>${link(l.href, l.label)}</li>`).join('')}</ul>
      <p class="note">Started ${esc(creator.started)}. ${esc(creator.note)}</p>
    </div>
    <figure class="creator__media" data-reveal>
      <video controls preload="none" playsinline poster="${creator.intro.poster}-1280.webp" aria-label="${attr(creator.intro.label)}" width="1280" height="720">
        <source src="${creator.intro.src}" type="video/mp4">
      </video>
      <figcaption>Channel intro · ${esc(creator.intro.duration)} · with sound</figcaption>
      <div class="creator__logo">${img(creator.logo.src, { widths: creator.logo.widths, alt: creator.logo.alt, sizes: '160px' })}</div>
    </figure>
  </div>
</section>`;
}

// ─────────────────────────── Home ───────────────────────────
function home() {
  const featured = pub.filter((p) => p.featured && p.status === 'completed');
  const [lead, ...rest] = featured;
  const athar = bySlug['athar'];
  const ieee = achievements.find((a) => a.id === 'ieee');
  const nasa = achievements.find((a) => a.id === 'nasa');
  const certPreview = ['ieee-ic-sit-2026', 'depi-devops', 'cisco-ccna-ensa', 'netova-5g', 'dolfined-aws-core-services', 'nasa-space-apps-2026'];
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__grid">
    <div class="hero__text">
      <p class="eyebrow mono" data-reveal>${esc(profile.location)} · Graduating July 2027</p>
      <h1 id="hero-title" class="hero__name" data-split>${esc(profile.name)}</h1>
      <p class="hero__headline" data-reveal>${esc(profile.headline)}</p>
      <p class="hero__status" data-reveal>${esc(profile.statusLine)}</p>
      <p class="hero__intro" data-reveal>${esc(profile.intro)}</p>
      <div data-reveal>${ctaRow()}</div>
      <ul class="hero__social" data-reveal>
        <li>${link(profile.links.github, 'GitHub')}</li>
        <li>${link(profile.links.linkedin, 'LinkedIn')}</li>
        <li><a href="mailto:${profile.links.email}">${esc(profile.links.email)}</a></li>
      </ul>
    </div>
    <div class="hero__portrait" data-reveal>
      ${img(profile.portrait.hero.src, { widths: profile.portrait.hero.widths, alt: profile.portrait.hero.alt, sizes: '(min-width: 1000px) 30vw, 80vw', eager: true })}
      <p class="hero__portrait-cap mono">MTI University · MENAWAR, 3rd place IEEE IC-SIT 2026</p>
    </div>
  </div>
  <div class="hero__map" data-reveal>${heroMap()}</div>
  <p class="hero__statement" data-reveal><span>${esc(profile.brandStatement)}</span></p>
</section>

<section class="section" aria-labelledby="work-title">
  ${sectionHead('01', 'Selected work', '<span id="work-title">Systems I have built with teams</span>', 'Completed projects first. Each one says what I did and what teammates owned.')}
  <div class="work">
    ${projectCard(lead, 'lead')}
    <div class="work__rest">${rest.map((p) => projectCard(p)).join('')}</div>
  </div>
  <p class="section-more" data-reveal><a class="arrow" href="/projects/">All ${pub.length} projects, including planned work</a></p>
</section>

<section class="section section--band" aria-labelledby="focus-title">
  ${sectionHead('02', 'Professional focus', '<span id="focus-title">Cybersecurity, built on infrastructure I understand</span>')}
  <ol class="focus">${profile.focus.map((f, i) => `<li data-reveal><span class="focus__n mono">0${i + 1}</span><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></li>`).join('')}</ol>
</section>

<section class="section" aria-labelledby="case-title">
  ${sectionHead('03', 'Case study', `<span id="case-title">MENAWAR: proving a solar tracker’s link with a 24-hour capture</span>`, 'Select any component to see its role. Everything on this diagram was built.')}
  <div class="case-feature" data-reveal>
    ${diagram(lead.diagram, 'home-' + lead.id)}
    <div class="case-feature__stats">${lead.results.map((r) => `<div><p class="stat mono">${esc(r.k)}</p><p>${esc(r.v)}</p></div>`).join('')}</div>
    <p><a class="arrow" href="/projects/${lead.slug}/">Read the MENAWAR case study</a></p>
  </div>
</section>

<section class="section section--split" aria-labelledby="athar-title">
  <div class="split__media" data-reveal>${art('rover', 'ATHAR', 'ATHAR rover')}</div>
  <div class="split__text" data-reveal>
    <p class="kicker"><span class="kicker__n">04</span>Graduation project · in progress</p>
    <h2 id="athar-title">ATHAR: a rescue rover that keeps working when the network does not</h2>
    <p>${esc(athar.summary)}</p>
    <p class="note">${esc(athar.statusNote)}</p>
    <a class="arrow" href="/projects/athar/">See the planned architecture</a>
  </div>
</section>

<section class="section" aria-labelledby="skills-title">
  ${sectionHead('05', 'Capabilities', '<span id="skills-title">What I can show evidence for</span>', 'Filter by evidence level. “Applied” means it shipped in a completed project.')}
  ${skillsExplorer()}
</section>

<section class="section section--band" aria-labelledby="exp-title">
  ${sectionHead('06', 'Experience & education', '<span id="exp-title">Training, internships and the degree</span>')}
  ${timeline(experience.slice(0, 5))}
  <p class="section-more"><a class="arrow" href="/about/">Full timeline and education</a></p>
</section>

<section class="section" aria-labelledby="ach-title">
  ${sectionHead('07', 'Competitions', '<span id="ach-title">On stage with a team</span>')}
  <div class="ach-teasers">
    <a class="ach-teaser ach-teaser--mosaic" href="/achievements/#nasa" data-reveal>
      <div class="mosaic">${nasa.gallery.map((g) => img(g.src, { widths: g.w === 480 ? [480] : [640], alt: '', sizes: '25vw' })).join('')}</div>
      <h3>${esc(nasa.event)}</h3><p>${esc(nasa.result)} · Red Planet Lab</p>
    </a>
    <a class="ach-teaser ach-teaser--photo" href="/achievements/#ieee" data-reveal>
      ${img(ieee.gallery[0].src, { widths: [640, 1280], alt: ieee.gallery[0].alt, sizes: '(min-width: 900px) 50vw, 100vw' })}
      <h3>${esc(ieee.event)}</h3><p>${esc(ieee.result)} · MENAWAR</p>
    </a>
  </div>
  <div class="cert-rail" data-reveal>
    <div class="cert-rail__track">${certPreview.map((id) => { const c = credById[id]; return `<button type="button" class="cert-mini" data-lightbox-open="/images/credentials/${id}-960.webp" data-caption="${attr(c.title + ' — ' + c.issuer)}" data-group="home-certs">${img('/images/credentials/' + id, { widths: [480], alt: `${c.title} certificate from ${c.issuer}`, sizes: '240px' })}<span>${esc(c.title)}</span><span class="cert-mini__by">${esc(c.issuer)}</span></button>`; }).join('')}</div>
    <a class="arrow" href="/credentials/">All ${credentials.length} credentials</a>
  </div>
</section>

<section class="section section--band" aria-labelledby="journey-title">
  ${sectionHead('08', 'Engineering journey', '<span id="journey-title">A public log of what is done, and what is next</span>', `Counts are updated by hand when work is verified. Last update: ${esc(J.progressUpdated)}.`)}
  ${metricsBlock()}
  <p class="section-more"><a class="arrow" href="/journey/">Open the full roadmap</a></p>
</section>

${creatorBlock('09', 'creator-title')}

<section class="section contact-cta" aria-labelledby="contact-title">
  <div data-reveal>
    <p class="kicker"><span class="kicker__n">10</span>Contact</p>
    <h2 id="contact-title" class="display">Looking for a junior security or cloud engineer from mid-2027?</h2>
    <p class="lead">I am open to graduate roles, internships and project collaboration. Email is the fastest way to reach me.</p>
    <div class="cta-row">
      <a class="btn btn--primary" href="mailto:${profile.links.email}" data-magnetic>${esc(profile.links.email)}</a>
      <a class="btn" href="${profile.cv.href}" download>Download CV <span class="btn__meta">PDF</span></a>
      <a class="btn btn--ghost" href="/contact/">Contact form</a>
    </div>
  </div>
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
<section class="page-hero">
  <p class="kicker">Work</p>
  <h1 class="display" data-split>Projects</h1>
  <p class="lead">Team projects, solo builds and academic work, plus the planned security projects that make up my roadmap. Filter by area, status or technology.</p>
</section>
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
<section class="section section--band" aria-labelledby="planned-title">
  ${sectionHead('→', 'Planned', '<span id="planned-title">Security projects on the roadmap</span>', 'Twelve projects and a capstone from my Cybersecurity Engineering Academy. These are plans: each becomes a case study only when it is built and documented.')}
  <ol class="roadmap-list">${J.academyProjects.map((p) => `<li data-reveal><span class="mono">${p.id}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.scope)}</p></div>${badge(p.state)}</li>`).join('')}
    <li data-reveal class="is-capstone"><span class="mono">${J.capstone.id}</span><div><h3>${esc(J.capstone.title)}</h3><p>${esc(J.capstone.body)}</p></div>${badge('planned')}</li></ol>
  <p class="section-more"><a class="arrow" href="/journey/#projects">Architecture and session mapping</a></p>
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
    <p class="kicker"><a href="/projects/">Work</a> / <span class="mono">${esc(p.id)}</span></p>
    <h1 class="display" data-split>${esc(p.title)}</h1>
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
      ${sec('results', p.status === 'completed' ? 'Verified results' : 'Results', p.results ? `<div class="cs-stats">${p.results.map((r) => `<div><p class="stat mono">${esc(r.k)}</p><p>${esc(r.v)}</p></div>`).join('')}</div>${p.resultsNote ? `<p class="note">${esc(p.resultsNote)}</p>` : ''}` : '')}
      ${sec('milestones', 'Milestones', p.milestones ? `<ol class="milestones">${p.milestones.map((m) => `<li class="ms ms--${m.state}">${badge(m.state)} ${esc(m.label)}</li>`).join('')}</ol>` : '')}
      ${sec('next', 'What comes next', p.planned ? `<p>${esc(p.planned)}</p>` : '')}
      ${sec('screens', 'Screenshots', p.screens ? `<div class="gallery gallery--screens">${p.screens.map((s) => `<figure class="gallery__item" data-reveal><button type="button" class="gallery__btn" data-lightbox-open="${s.src}-1280.webp" data-caption="${attr(s.caption)}" data-group="${p.slug}" aria-label="${attr('Open image: ' + s.caption)}">${img(s.src, { widths: [640, 1280], alt: s.alt, sizes: '(min-width: 900px) 33vw, 100vw' })}</button><figcaption>${esc(s.caption)}</figcaption></figure>`).join('')}</div>` : '')}
      ${ach ? sec('gallery', 'From the competition', gallery(ach) + `<p><a class="arrow" href="/achievements/#${ach.id}">${esc(ach.event)} story</a></p>`) : ''}
      ${sec('lessons', 'Lessons learned', list(p.lessons))}
      ${sec('links', 'Links', p.links && p.links.length ? `<ul class="link-list">${p.links.map((l) => `<li>${link(l.href, l.label)}</li>`).join('')}</ul>` : (p.status === 'completed' ? '<p class="note">The repository for this project is not public yet.</p>' : ''))}
    </div>
  </div>
  ${related.length ? `<section class="section section--band" aria-labelledby="rel-title"><h2 id="rel-title" class="section-title">Related projects</h2><div class="pgrid pgrid--3">${related.map((q) => projectCard(q)).join('')}</div></section>` : ''}
</article>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.summary, author: { '@type': 'Person', name: profile.name }, keywords: p.tech.join(', '), url: `${profile.siteUrl}/projects/${p.slug}/` }];
  page(`/projects/${p.slug}/`, { title: p.title, description: `${p.title}: ${p.subtitle}. ${p.summary}`.slice(0, 300), body, ld, bodyClass: 'is-case' });
}

// ─────────────────────────── About ───────────────────────────
function about() {
  const e = profile.education;
  const body = `
<section class="page-hero page-hero--about">
  <div class="about-hero">
    <div>
      <p class="kicker">About</p>
      <h1 class="display" data-split>Engineer first, then the security.</h1>
      ${profile.aboutParagraphs.map((p) => `<p class="lead-s" data-reveal>${esc(p)}</p>`).join('')}
      ${ctaRow()}
    </div>
    <figure class="about-portrait" data-reveal>${img(profile.portrait.about.src, { widths: profile.portrait.about.widths, alt: profile.portrait.about.alt, sizes: '(min-width: 900px) 35vw, 90vw', eager: true })}</figure>
  </div>
</section>
<section class="section" aria-labelledby="edu-title">
  ${sectionHead('01', 'Education', `<span id="edu-title">${esc(e.degree)}</span>`)}
  <div class="edu" data-reveal>
    <div><p class="edu__school">${esc(e.school)}</p><p class="mono">${esc(e.dates)} · ${esc(e.gpa)}</p><p>Graduation project: <a href="/projects/athar/">ATHAR</a>.</p></div>
    <div><h3 class="h-small">Engineering foundations</h3>${tags(e.foundations)}</div>
    <div><h3 class="h-small">Languages</h3>${tags(profile.languages)}</div>
  </div>
</section>
<section class="section section--band" aria-labelledby="tl-title">
  ${sectionHead('02', 'Experience & training', '<span id="tl-title">Timeline</span>', 'Trainee and intern roles are listed exactly as their certificates and the CV describe them.')}
  ${timeline(experience)}
  <h3 class="h-small">Also</h3><ul class="bullets">${development.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
</section>
<section class="section" aria-labelledby="sk-title">
  ${sectionHead('03', 'Skills', '<span id="sk-title">Skills by evidence</span>')}
  ${skillsExplorer()}
</section>
<section class="section section--band" aria-labelledby="ai-title">
  ${sectionHead('04', 'How I work', '<span id="ai-title">Engineering with AI assistants</span>')}
  <div class="two-col" data-reveal>
    <p>I learn with ChatGPT (explanations, mathematics, design reviews) and use Claude and other coding assistants for larger implementation work: configuration, infrastructure code, tests and documentation, including this website.</p>
    <p>My job in that loop is to define the requirements, understand how the components talk to each other, read and change the configuration, validate it, check its security and troubleshoot failures. I do not present AI-generated code as code I wrote line by line, and this site is not evidence that I am a frontend developer.</p>
  </div>
</section>
${creatorBlock('05', 'about-creator-title')}`;
  page('/about/', { title: 'About', description: 'About Youssef Mustafa: education at MTI, cloud and DevOps training, internships, skills by evidence and how I work.', body });
}

// ─────────────────────────── Journey ───────────────────────────
function journey() {
  const sessState = (id) => J.sessionsCompleted.includes(id) ? 'done' : J.sessionsInProgress.includes(id) ? 'in-progress' : 'planned';
  const phaseHtml = J.phases.map((ph) => {
    const done = ph.sessions.filter((s) => sessState(s.id) === 'done').length;
    const active = ph.sessions.some((s) => sessState(s.id) === 'in-progress');
    const proj = J.academyProjects.filter((p) => p.sessions.split(/[,\s]+/).some((r) => { const [a, b] = r.split('–'); const n = (x) => +x.replace('C', ''); const first = n(ph.sessions[0].id), last = n(ph.sessions.at(-1).id); return a && n(a) <= last && n(b || a) >= first; }));
    return `<details class="phase${active ? ' is-active' : ''}"${active ? ' open' : ''}>
      <summary><span class="mono phase__n">${String(ph.n).padStart(2, '0')}</span><span class="phase__title">${esc(ph.title)}</span><span class="phase__count mono">${done}/${ph.sessions.length}</span>${ph.n >= 13 ? '<span class="phase__tier">Advanced</span>' : ''}</summary>
      <ol class="sessions">${ph.sessions.map((s) => `<li class="sess sess--${sessState(s.id)}"><span class="mono">${s.id}</span> ${esc(s.title)} ${sessState(s.id) !== 'planned' ? badge(sessState(s.id)) : ''}</li>`).join('')}</ol>
      ${proj.length ? `<p class="phase__proj">Projects: ${proj.map((p) => `<span class="mono">${p.id}</span> ${esc(p.title)}`).join(' · ')}</p>` : ''}
    </details>`;
  }).join('');
  const linuxDone = J.linuxLabsDone;
  const linuxHtml = J.linuxPhases.map((ph) => {
    const [a, b] = ph.labs.split('–').map(Number);
    const done = Math.max(0, Math.min(linuxDone, b) - a + 1);
    const pct = (done / (b - a + 1)) * 100;
    return `<li><span class="mono">${String(ph.n).padStart(2, '0')}</span><span>${esc(ph.title)}</span><span class="mono lp__labs">Labs ${esc(ph.labs)}</span><span class="meter meter--s" role="meter" aria-valuemin="0" aria-valuemax="${b - a + 1}" aria-valuenow="${done}" aria-label="${attr(ph.title)} progress"><span style="--p:${pct}%"></span></span></li>`;
  }).join('');
  const body = `
<section class="page-hero">
  <p class="kicker">Engineering journey</p>
  <h1 class="display" data-split>The roadmap, in the open</h1>
  <p class="lead">Five self-directed tracks that run alongside my degree. They are structured curricula, not accredited degrees or certifications. Progress below changes only when work is verified. Last update: ${esc(J.progressUpdated)}.</p>
  <nav class="jump" aria-label="Jump to"><a href="#progress">Progress</a><a href="#tracks">Tracks</a><a href="#sessions">100 sessions</a><a href="#projects">Projects</a><a href="#labs">Labs</a><a href="#linux">Linux</a><a href="#cloud">Cloud</a><a href="#crash">Crash courses</a></nav>
</section>
<section class="section section--tight" id="progress" aria-labelledby="prog-title">
  <h2 id="prog-title" class="section-title">Verified progress</h2>
  ${metricsBlock()}
</section>
<section class="section section--band" id="tracks" aria-labelledby="tracks-title">
  ${sectionHead('01', 'Tracks', '<span id="tracks-title">How the five tracks fit together</span>', 'The academy supplies the theory and architecture; the labs supply practice; Linux and cloud supply the platforms everything runs on; crash courses fill the gaps.')}
  <ol class="tracks">${J.tracks.map((t) => `<li data-reveal><span class="mono tracks__n">${t.n}</span><h3>${esc(t.title)} ${t.version ? `<span class="mono tracks__v">${esc(t.version)}</span>` : ''}</h3><p class="mono tracks__size">${esc(t.size)}</p><p>${esc(t.body)}</p></li>`).join('')}</ol>
</section>
<section class="section" id="sessions" aria-labelledby="sess-title">
  ${sectionHead('02', 'Cybersecurity Engineering Academy', '<span id="sess-title">100 sessions in 18 phases</span>', 'Phases 01–12 are the professional core (60 sessions); 13–18 are advanced (40 sessions). Open a phase to see its sessions.')}
  <div class="phases">${phaseHtml}</div>
  <div class="math" data-reveal><h3 class="h-small">Mathematics woven through the sessions</h3>${tags(J.mathFoundations)}</div>
</section>
<section class="section section--band" id="projects" aria-labelledby="jp-title">
  ${sectionHead('03', 'Projects', '<span id="jp-title">Twelve projects and one capstone</span>', 'Each project closes a group of sessions. P01 is at the requirements stage; the rest are planned.')}
  <ol class="roadmap-list">${J.academyProjects.map((p) => `<li data-reveal><span class="mono">${p.id}</span><div><h3>${esc(p.title)}</h3><p class="mono roadmap-list__s">Sessions ${esc(p.sessions)}</p><p>${esc(p.scope)}</p>${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}</div>${badge(p.state)}</li>`).join('')}</ol>
  <div class="capstone" data-reveal>
    <p class="kicker"><span class="mono">${J.capstone.id}</span> · Flagship capstone · Planned</p>
    <h3 class="h-large">${esc(J.capstone.title)}</h3>
    <p>${esc(J.capstone.body)}</p>
    ${diagram(J.capstone.diagram, 'cap01')}
    <div class="concept"><p class="kicker">Concept · optional extension</p><h4>${esc(J.athena.title)}</h4><p>${esc(J.athena.body)}</p></div>
  </div>
</section>
<section class="section" id="labs" aria-labelledby="labs-title">
  ${sectionHead('04', 'Practical Labs & Investigation Academy', '<span id="labs-title">300 labs in five stages</span>', 'Platforms such as TryHackMe, Hack The Box Academy, CyberDefenders, LetsDefend and Blue Team Labs Online are candidates; a platform is linked here only once I actually use it. No flags or private solutions are ever published.')}
  <ol class="stages">${J.labStages.map((s) => `<li data-reveal style="--w:${s.count}"><p class="mono">${s.range}</p><h3>${esc(s.title)}</h3><p class="stages__count mono">0 / ${s.count}</p><p>${esc(s.topics)}</p></li>`).join('')}</ol>
</section>
<section class="section section--band" id="linux" aria-labelledby="linux-title">
  ${sectionHead('05', 'Linux for Cloud & Cybersecurity', '<span id="linux-title">240 labs: 200 core, 40 defensive</span>', `Labs 001–004 are complete and lab 005 is next. Evidence lives in my <a href="https://github.com/YousefMO17/Cloud_DevOps_Learning" target="_blank" rel="noopener noreferrer">public lab notebook</a>.`)}
  <ol class="linux-phases">${linuxHtml}</ol>
</section>
<section class="section" id="cloud" aria-labelledby="cloud-title">
  ${sectionHead('06', 'Cloud Engineering Academy', '<span id="cloud-title">AWS first, then the platform tools in order</span>', 'Docker → Kubernetes → Helm → GitLab CI/CD → Prometheus, Grafana, Loki, OpenTelemetry → Argo CD → Ansible → Jenkins, with AWS and Terraform running in parallel. Completing a curriculum is not the same as holding an AWS certification; none is claimed.')}
  <ol class="cloud-road">${J.cloudRoadmap.map((c) => `<li class="cr cr--${c.state}" data-reveal>${badge(c.state)}<div><h3>${esc(c.title)}</h3>${c.note ? `<p>${esc(c.note)}</p>` : ''}</div></li>`).join('')}</ol>
</section>
<section class="section section--band" id="crash" aria-labelledby="crash-title">
  ${sectionHead('07', 'Annual crash courses', '<span id="crash-title">30 short courses that fill the gaps</span>', 'Marked complete only when finished. Watching a course is not treated as expertise.')}
  <div class="crash">${J.crashGroups.map((g) => `<section data-reveal><h3 class="h-small"><span class="mono">G${String(g.n).padStart(2, '0')}</span> ${esc(g.title)}</h3><ol>${g.courses.map((c) => `<li class="${J.crashCompleted.includes(c.n) ? 'is-done' : ''}"><span class="mono">${String(c.n).padStart(2, '0')}</span><div><strong>${esc(c.title)}</strong><p>${esc(c.desc)}</p></div></li>`).join('')}</ol></section>`).join('')}</div>
</section>`;
  page('/journey/', { title: 'Engineering Journey', description: 'Youssef Mustafa’s cybersecurity and cloud engineering roadmap: 100 sessions, 300 security labs, 240 Linux labs, cloud milestones and 30 crash courses, with verified progress.', body });
}

// ─────────────────────────── Achievements ───────────────────────────
function achievementsPage() {
  const body = `
<section class="page-hero">
  <p class="kicker">Achievements</p>
  <h1 class="display" data-split>Competitions</h1>
  <p class="lead">Two team competitions in 2026. Photos are genuine; results are only what the certificates show.</p>
</section>
${achievements.map((a, i) => `
<section class="section ach${i % 2 ? ' section--band' : ''}" id="${a.id}" aria-labelledby="${a.id}-title">
  <div class="ach__head" data-reveal>
    <p class="kicker">${esc(a.date)} · ${esc(a.organizer)}</p>
    <h2 id="${a.id}-title" class="display-s">${esc(a.event)}</h2>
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
<section class="page-hero">
  <p class="kicker">Credentials</p>
  <h1 class="display" data-split>Certificates</h1>
  <p class="lead">${credentials.length} certificates from competitions, national programmes, internships and courses. Course completions are labelled as such; I do not hold a professional certification exam yet.</p>
</section>
<section class="section section--tight" data-cred-explorer aria-label="Certificates">
  <div class="filters" role="group" aria-label="Filter certificates"><button type="button" class="filter" data-cred-filter="all" aria-pressed="true">All</button>${cats.map(([k, v]) => `<button type="button" class="filter" data-cred-filter="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>
  <div class="creds">${credentials.map((c) => `<article class="cred" data-cat="${c.category}" data-reveal>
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
<section class="page-hero">
  <p class="kicker">Contact</p>
  <h1 class="display" data-split>Let’s talk</h1>
  <p class="lead">For graduate roles from mid-2027, internships or project collaboration. I read every message.</p>
</section>
<section class="section section--tight contact" aria-label="Contact options">
  <div class="contact__direct" data-reveal>
    <h2 class="h-small">Direct</h2>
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
  <form class="form" data-contact-form novalidate data-reveal>
    <h2 class="h-small">Or send a message</h2>
    <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required maxlength="100"></div>
    <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
    <div class="field"><label for="f-topic">Topic</label><select id="f-topic" name="subject" required><option value="">Choose a topic</option><option>Job opportunity</option><option>Internship</option><option>Project collaboration</option><option>Other</option></select></div>
    <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="6" required minlength="20" maxlength="4000"></textarea></div>
    <div class="hp" aria-hidden="true"><label for="f-web">Leave this empty</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>
    <button class="btn btn--primary" type="submit">Send message</button>
    <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    <p class="note">Messages are delivered by EmailJS to my inbox. If the form fails, email me directly.</p>
  </form>
</section>`;
  page('/contact/', { title: 'Contact', description: 'Contact Youssef Mustafa by email, LinkedIn or the contact form.', body });
}

function notFound() {
  page('/404.html', { title: 'Not found', description: 'Page not found.', noindex: true, body: `<section class="page-hero"><p class="kicker mono">404</p><h1 class="display">This route does not exist.</h1><p class="lead">The page may have moved in the redesign.</p>${ctaRow()}</section>` });
}

function journal() {
  const pubLabs = labs.filter((l) => l.published), pubArticles = articles.filter((a) => a.published);
  if (!pubLabs.length && !pubArticles.length) return; // hidden until real content exists
  // Rendering for lab entries and articles goes here once the first entry is published.
}

// ─────────────────────────── Run ───────────────────────────
home(); projectsIndex(); pub.forEach(caseStudy); about(); journey(); achievementsPage(); credentialsPage(); contact(); notFound(); journal();

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${profile.siteUrl}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${profile.siteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into dist/`);
