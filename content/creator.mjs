// 3AL SERVER (على السيرفر): the owner's Arabic technology channel. Brand facts only.
// Series live in content/series.mjs and episodes in content/videos.mjs.
// No view, follower or subscriber numbers unless they are real and dated.

export const creator = {
  name: '3AL SERVER', nameAr: 'على السيرفر', started: 'December 2026',
  title: 'Technical Content Creator & Engineering Storyteller',
  tagline: 'Arabic technology documentaries and short educational videos that make complex engineering accessible to everyone.',
  summary: 'I create Arabic technology documentaries and short-form educational content that make complex engineering, cybersecurity, networking and technology concepts accessible to everyone.',
  why: 'Explaining a system to someone with no technical background is a strict test: if I cannot make it clear, I have not understood it yet. The same habit shows up in my engineering work, in case studies, decision records and evidence files.',
  practice: [
    { t: 'Research', d: 'Each topic starts with how the system really works, before any script exists.' },
    { t: 'Storytelling', d: 'I write the Arabic script and record the voice-over myself.' },
    { t: 'Visualization', d: 'Visuals are built for each episode, with AI-assisted generation and code-driven 3D scenes.' },
    { t: 'Honest labels', d: 'Animations are illustrations. They are never shown on this site as systems I built.' },
  ],
  logo: { src: '/images/creator/3al-server-logo', widths: [320, 640], alt: '3AL SERVER logo: a coffee cup with a Wi-Fi signal sitting on a server, above the Arabic name على السيرفر' },
  intro: { src: '/media/3al-server-intro.mp4', poster: '/images/creator/intro-poster', duration: '10 s', label: '3AL SERVER channel intro: an animated server, coffee cup and Wi-Fi signal resolve into the channel name' },
  // Verified by the owner. Do not add an account that the owner has not confirmed.
  links: [
    { label: 'YouTube', handle: '@3alserver', href: 'https://www.youtube.com/@3alserver' },
    { label: 'Instagram', handle: '@3al_server', href: 'https://www.instagram.com/3al_server/' },
  ],
  youtubeChannelId: 'UCZjc0g3KnHqhrQOmrAytIQg', // read from the public channel page on 31 Dec 2026; used by the sync
  // Written work by the same author, published on LinkedIn and archived on GitHub.
  writing: { title: 'Security News Explained', summary: 'One real cloud or security story at a time, explained in plain Egyptian Arabic, with a link to the original source.', count: 5, period: 'December 2026', href: 'https://github.com/YousefMO17/Security-News-LinkedIn' },
  // Frames reused elsewhere on the site as illustrations. Always captioned as educational animation.
  frames: {
    'docker-k8s': { src: '/images/reels/frame-docker-k8s-540.webp', alt: 'Animated illustration of the Kubernetes logo from the 3AL SERVER Docker vs Kubernetes reel', reel: 'docker' },
    'football-cdn': { src: '/images/reels/frame-football-cdn-540.webp', alt: 'Animated illustration of an origin server feeding a CDN edge and a live match on screen', reel: 'football' },
    'football-abr': { src: '/images/reels/frame-football-abr-540.webp', alt: 'Animated illustration of a phone stream switching between 1080p, 720p and 480p', reel: 'football' },
    'cars-segmentation': { src: '/images/reels/frame-cars-segmentation-540.webp', alt: 'Animated illustration of a secure firmware update reaching a circuit board', reel: 'cars' },
  },
};
