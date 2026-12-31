import { esc, attr } from './lib.mjs';
import { profile } from '../content/profile.mjs';
import { lightboxShell } from './components.mjs';

export const nav = [
  { href: '/projects/', label: 'Projects' },
  { href: '/roadmap/', label: 'Roadmap' },
  { href: '/creator/', label: '3AL SERVER' },
  { href: '/about/', label: 'About' },
  { href: '/achievements/', label: 'Achievements' },
  { href: '/credentials/', label: 'Certificates' },
  { href: '/contact/', label: 'Contact' },
];

const personLd = () => ({
  '@context': 'https://schema.org', '@type': 'Person',
  name: profile.name, alternateName: profile.fullName,
  jobTitle: 'Electrical and Communications Engineering student',
  description: profile.statusLine,
  url: profile.siteUrl, image: `${profile.siteUrl}/images/social/og-default.jpg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Modern University for Technology and Information (MTI)' },
  knowsAbout: ['Cloud infrastructure', 'AWS', 'Terraform', 'Kubernetes', 'Linux', 'Networking', 'Telecommunications', 'Cybersecurity'],
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.youtube, profile.links.instagram],
});

const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (opens in a new tab)</span></a>`;

export function layout({ path, title, description, body, ld = [], bodyClass = '', ogImage = '/images/social/og-default.jpg' }) {
  const fullTitle = path === '/' ? `${profile.name} | ${profile.specialization}` : `${title} · ${profile.name}`;
  const canonical = profile.siteUrl + path;
  const navHtml = nav.map((n) => `<li><a href="${n.href}"${path.startsWith(n.href) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('');
  const jsonld = [path === '/' ? personLd() : null, ...ld].filter(Boolean)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${canonical}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#030616">
<meta property="og:type" content="${path.startsWith('/projects/') && path !== '/projects/' ? 'article' : 'website'}">
<meta property="og:site_name" content="${attr(profile.name)}">
<meta property="og:title" content="${attr(fullTitle)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${profile.siteUrl}${ogImage}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/theme.js"></script>
${jsonld}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" data-progress aria-hidden="true"></div>
<header class="site-header" data-header>
  <div class="navpill">
    <a class="brand" href="/" aria-label="${attr(profile.name)} — home"><span class="brand__mark" aria-hidden="true">YM</span><span class="brand__name">Youssef Mustafa</span></a>
    <nav aria-label="Main">
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-list" data-nav-toggle><span class="sr-only">Menu</span><i></i><i></i></button>
      <ul id="nav-list" class="nav-list" data-nav-list>${navHtml}</ul>
    </nav>
    <a class="navpill__cv" href="${profile.cv.href}" download>CV</a>
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer">
  <div class="site-footer__glow" aria-hidden="true"></div>
  <div class="site-footer__inner">
    <p class="kicker">Open to internships now and graduate roles from mid-2027</p>
    <p class="site-footer__cta">Let’s build something <span class="grad">that stays up.</span></p>
    <div class="cta-row cta-row--center">
      <a class="btn btn--primary" href="/contact/">Get in touch</a>
      <a class="btn" href="${profile.cv.href}" download>Download CV <span class="btn__meta">PDF</span></a>
    </div>
    <div class="site-footer__bar">
      <p>© ${new Date().getFullYear()} ${esc(profile.fullName)} · Cairo, Egypt · Built with AI assistance and reviewed by hand.</p>
      <ul class="socials">
        <li><a href="mailto:${profile.links.email}">Email</a></li>
        <li>${ext(profile.links.github, 'GitHub')}</li>
        <li>${ext(profile.links.linkedin, 'LinkedIn')}</li>
        <li>${ext(profile.links.youtube, 'YouTube')}</li>
        <li>${ext(profile.links.instagram, 'Instagram')}</li>
      </ul>
    </div>
  </div>
</footer>
${lightboxShell()}
<dialog class="reelbox" data-reelbox aria-label="Reel preview">
  <button class="lightbox__close" type="button" data-rb-close aria-label="Close preview">×</button>
  <div class="reelbox__inner"><video data-rb-video playsinline muted loop controls preload="none"></video><div class="reelbox__text" data-rb-text></div></div>
</dialog>
<script src="/js/site.js" defer></script>
</body>
</html>
`;
}
