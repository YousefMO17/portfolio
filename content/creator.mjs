// 3al Server (على السيرفر): the owner's Arabic tech channel. Data-driven: add a reel by adding an
// entry to `reels`. Posters and 5-second silent previews are cut from the owner's final exports
// (see docs/PORTFOLIO_UPDATE_GUIDE.md). No view, follower or engagement numbers unless real and dated.
//
// Reel fields: id, title, titleAr, topic (one of `topics`), summary, related (engineering topics),
// poster (/images/reels/<id>-540.webp), preview (/media/reels/<id>-preview.mp4), duration,
// status: 'published' | 'ready' | 'draft', date, instagram, youtube (post URLs, '' until known),
// featured, public (false keeps it out of the production build).

export const creator = {
  name: '3al Server', nameAr: 'على السيرفر', started: 'December 2026',
  title: 'Technical content & knowledge sharing',
  tagline: 'Making complex technology simple through visual engineering storytelling.',
  summary: 'My Arabic tech channel on Instagram and YouTube. Short vertical reels that explain how infrastructure and security really work: containers and orchestration, how a live match reaches millions of phones, how sessions get hijacked and how a phone is located without GPS.',
  process: 'I write the script and record the Arabic voice-over. The visuals are built per episode, with AI-assisted generation and code-driven 3D scenes, on a fixed channel template: 1080 × 1920, 30 fps, same intro, logo corner and outro.',
  note: 'Brand new channel. No audience numbers here until there is something real to show.',
  logo: { src: '/images/creator/3al-server-logo', widths: [320, 640], alt: '3al Server logo: a coffee cup with a Wi-Fi signal sitting on a server, above the Arabic name على السيرفر' },
  intro: { src: '/media/3al-server-intro.mp4', poster: '/images/creator/intro-poster', duration: '10 s', label: '3al Server channel intro: an animated server, coffee cup and Wi-Fi signal resolve into the channel name' },
  links: [
    { label: 'YouTube', handle: '@3alserver', href: 'https://www.youtube.com/@3alserver' },
    { label: 'Instagram', handle: '@3al_server', href: 'https://www.instagram.com/3al_server/' },
  ],
  topics: { cloud: 'Cloud & containers', infra: 'Infrastructure & scale', security: 'Cybersecurity', privacy: 'Privacy & tracking', telecom: 'Telecom & IoT' },
  reels: [
    { id: 'docker', title: 'Docker vs Kubernetes', titleAr: 'دوكر ولا كوبرنيتيس؟', topic: 'cloud', duration: '2:13', featured: true,
      summary: 'What a container image is, why one server is not enough, and how Kubernetes schedules pods across nodes and heals them when one fails.',
      related: ['Docker', 'Kubernetes', 'Control plane', 'Pods & services'] },
    { id: 'football', title: 'Millions, one live match', titleAr: 'ازاي ملايين بيتفرجوا على نفس الماتش؟', topic: 'infra', duration: '1:16', featured: true,
      summary: 'Why the origin server does not melt: CDN edges close to viewers, autoscaling and adaptive bitrate streaming that drops to 480p instead of buffering.',
      related: ['CDN', 'Autoscaling', 'Adaptive bitrate', 'Load balancing'] },
    { id: 'hijack', title: 'Session hijacking', titleAr: 'سرقة الحسابات من غير الباسورد', topic: 'security', duration: '1:20', featured: true,
      summary: 'Why attackers go after a logged-in session instead of the password, and the steps that shut that door, from secure sessions to logging out properly.',
      related: ['Cookies & tokens', 'MFA', 'Session management'] },
    { id: 'phone', title: 'Finding a phone without GPS', titleAr: 'الشرطة بتتبع الموبايل ازاي؟', topic: 'telecom', duration: '1:17', featured: true,
      summary: 'Cell towers, triangulation, Wi-Fi and satellites: how a handset’s location is worked out from the network side, and what a location trail reveals.',
      related: ['Cellular networks', 'Triangulation', 'Location privacy'] },
    { id: 'cars', title: 'Hacking a connected car', titleAr: 'العربيات المتوصلة بتتسرق ازاي؟', topic: 'security', duration: '1:18',
      summary: 'From the 2015 car-hacking research to the ECUs inside every modern car: why connected cars can be attacked, and how network segmentation and secure updates defend them.',
      related: ['ECU & CAN bus', 'Network segmentation', 'Secure updates'] },
    { id: 'warfare', title: 'Cyber warfare', titleAr: 'تهكير الدول', topic: 'security', duration: '1:14',
      summary: 'When the target is a power grid, not a password: critical infrastructure attacks such as the December 2015 Ukraine blackout, and why they matter.',
      related: ['Critical infrastructure', 'ICS / SCADA', 'Threat actors'] },
    { id: 'tracking', title: 'Your digital profile', titleAr: 'الداتا بتاعتك بتتجمع ازاي؟', topic: 'privacy', duration: '1:15',
      summary: 'Apps, microphone access, searches and location: how scattered data points become one digital profile, and the permission settings that cut it down.',
      related: ['Data collection', 'App permissions', 'Privacy'] },
    { id: 'incognito', title: 'What incognito does not hide', titleAr: 'التصفح الخفي مش خفي', topic: 'privacy', duration: '1:14',
      summary: 'Private browsing clears local history and cookies, but your ISP, network admin and the sites you visit still see the traffic.',
      related: ['ISP visibility', 'Cookies', 'Browser privacy'] },
  ].map((r) => ({
    status: 'ready', date: 'December 2026', instagram: '', youtube: '', public: true, featured: false,
    poster: `/images/reels/reel-${r.id}-540.webp`, preview: `/media/reels/reel-${r.id}-preview.mp4`, ...r,
  })),
  // Frames reused elsewhere on the site as illustrations. Always captioned as educational animation.
  frames: {
    'docker-k8s': { src: '/images/reels/frame-docker-k8s-540.webp', alt: 'Animated illustration of the Kubernetes logo from the 3al Server Docker vs Kubernetes reel', reel: 'docker' },
    'football-cdn': { src: '/images/reels/frame-football-cdn-540.webp', alt: 'Animated illustration of an origin server feeding a CDN edge and a live match on screen', reel: 'football' },
    'football-abr': { src: '/images/reels/frame-football-abr-540.webp', alt: 'Animated illustration of a phone stream switching between 1080p, 720p and 480p', reel: 'football' },
    'cars-segmentation': { src: '/images/reels/frame-cars-segmentation-540.webp', alt: 'Animated illustration of a secure firmware update reaching a circuit board', reel: 'cars' },
  },
};
