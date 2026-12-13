import { esc, attr } from './lib.mjs';
import { profile } from '../content/profile.mjs';
import { lightboxShell } from './components.mjs';

export const nav = [
  { href: '/projects/', label: 'Work' },
  { href: '/about/', label: 'About' },
  { href: '/journey/', label: 'Journey' },
  { href: '/achievements/', label: 'Achievements' },
  { href: '/credentials/', label: 'Credentials' },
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

export function layout({ path, title, description, body, ld = [], bodyClass = '', ogImage = '/images/social/og-default.jpg' }) {
  const fullTitle = path === '/' ? `${profile.name} — ${profile.headline}` : `${title} · ${profile.name}`;
  const canonical = profile.siteUrl + path;
  const navHtml = nav.map((n) => `<li><a href="${n.href}"${path.startsWith(n.href) ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('');
  const jsonld = [path === '/' ? personLd() : null, ...ld].filter(Boolean)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${canonical}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0b0e13">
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
<link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/theme.js"></script>
${jsonld}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" data-progress aria-hidden="true"></div>
<header class="site-header" data-header>
  <a class="wordmark" href="/" aria-label="${attr(profile.name)} — home"><span class="wordmark__a">YOUSSEF</span><span class="wordmark__slash">/</span><span class="wordmark__b">ENGINEERING</span></a>
  <nav aria-label="Main">
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-list" data-nav-toggle><span class="sr-only">Menu</span><i></i><i></i></button>
    <ul id="nav-list" class="nav-list" data-nav-list>${navHtml}</ul>
  </nav>
  <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to light theme"><span aria-hidden="true"></span></button>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer">
  <div class="site-footer__inner">
    <p class="site-footer__brand">${esc(profile.brandStatement)}</p>
    <ul class="site-footer__links">
      <li><a href="mailto:${profile.links.email}">Email</a></li>
      <li><a href="${profile.links.github}" target="_blank" rel="noopener noreferrer">GitHub<span class="sr-only"> (opens in a new tab)</span></a></li>
      <li><a href="${profile.links.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a></li>
      <li><a href="${profile.links.youtube}" target="_blank" rel="noopener noreferrer">YouTube<span class="sr-only"> (opens in a new tab)</span></a></li>
      <li><a href="${profile.links.instagram}" target="_blank" rel="noopener noreferrer">Instagram<span class="sr-only"> (opens in a new tab)</span></a></li>
      <li><a href="${profile.cv.href}" download>CV (PDF)</a></li>
    </ul>
    <p class="site-footer__meta">© ${new Date().getFullYear()} ${esc(profile.fullName)} · Cairo, Egypt · Built with AI assistance and reviewed by hand. Planned work is labelled as planned.</p>
  </div>
</footer>
${lightboxShell()}
<script src="/js/site.js" defer></script>
</body>
</html>
`;
}
