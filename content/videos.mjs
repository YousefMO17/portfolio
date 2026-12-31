// Every 3AL SERVER episode shown on the site. Add a video by adding one entry; no template change is needed.
//
// id          unique, kebab-case
// kind        'short' (vertical, 9:16) | 'long' (horizontal, 16:9)
// series      an id from content/series.mjs
// topic       a key of `videoTopics`
// status      'published' — needs a youtube or instagram URL and a date
//             'ready'     — finished export; poster and silent preview may be shown (owner approved, Dec 2026).
//                           Shown with a "Preview only" label because no public URL has been verified.
//             'draft'     — never shown. Keep unpublished titles out of this file: the repository is public.
// youtubeId   the 11-character id. `npm run portfolio:sync` then fills the thumbnail and date from the public feed.
// episode     number inside the series, when it has one
// poster      optional; without it the synced YouTube thumbnail is used. Shorts made here: /images/reels/reel-<id>-540.webp
// featured    shorts: shown on the home page. longs: shown first in the documentary gallery.
//
// Never add view counts. Duration and date only when verified.

export const videoTopics = { cloud: 'Cloud & containers', infra: 'Infrastructure & scale', security: 'Cybersecurity', privacy: 'Privacy & tracking', telecom: 'Telecom & IoT' };

const short = (r) => ({
  kind: 'short', series: 'reels', status: 'ready', date: '', instagram: '', youtube: '', youtubeId: '', public: true, featured: false,
  poster: `/images/reels/reel-${r.id}-540.webp`, preview: `/media/reels/reel-${r.id}-preview.mp4`, ...r,
});

// Episode of «هندسة خلف الكواليس»: the synced YouTube thumbnail is the poster and the card opens YouTube.
const behind = (episode, youtubeId, date, r) => short({
  id: `bts-${String(episode).padStart(2, '0')}`, series: 'behind-the-scenes', status: 'published', episode, youtubeId, date,
  youtube: `https://www.youtube.com/shorts/${youtubeId}`, poster: '', preview: '', ...r,
});

export const videos = [
  // ── Documentaries ── (verified on the public channel, 31 Dec 2026)
  { id: 'haram-technology', kind: 'long', series: 'documentaries', status: 'published', public: true, featured: true, topic: 'telecom',
    title: 'Technology inside Masjid Al-Haram', titleAr: 'أسرار التكنولوجيا داخل الحرم المكي',
    youtubeId: 'aX8pZYtQkys', youtube: 'https://www.youtube.com/watch?v=aX8pZYtQkys', date: '2026-12-27', duration: '10:21',
    summary: 'The engineering behind one of the busiest places on Earth: Zamzam water systems, thousands of synchronized loudspeakers and a mobile network that holds up in the crowd.',
    related: ['5G', 'Audio systems', 'Water systems', 'Crowd scale'] },
  { id: 'internet-24h', kind: 'long', series: 'documentaries', status: 'published', public: true, featured: false, topic: 'infra',
    title: 'What if the internet disappeared for 24 hours?', titleAr: 'إيه اللي هيحصل لو الإنترنت اختفى من العالم لمدة ٢٤ ساعة؟',
    youtubeId: 'Cm34rSPUif8', youtube: 'https://www.youtube.com/watch?v=Cm34rSPUif8', date: '2026-12-23', duration: '4:19',
    summary: 'One fictional day, hour by hour: card payments, airports, clinics and ports without a network, and why turning it back on is a problem of its own.',
    related: ['Dependencies', 'Failure recovery', 'Retry storms', 'Resilience'] },

  // ── Engineering Behind the Scenes ──
  behind(6, 'kyc8zV-vgFI', '2026-12-26', { title: 'How Instagram picks your next video', titleAr: 'إزاي إنستجرام بيعرف ذوقك ويختارلك الفيديو؟', topic: 'infra', featured: true,
    summary: 'Recommendation systems in plain words: the interaction signals that decide what appears next.', related: ['Recommendation', 'Ranking signals'] }),
  behind(5, 'MNr-AgNCpzs', '2026-12-24', { title: 'What happens when you tap your card', titleAr: 'إيه اللي بيحصل لحظة ما الكارت يلمس المكنة؟', topic: 'infra', featured: true,
    summary: 'The few seconds between the terminal and the shop’s account: payment network, issuer, acquirer and settlement.', related: ['Payments', 'Acquirer', 'Settlement'] }),
  behind(4, 'DhBUBmpUEvc', '2026-12-22', { title: 'How Uber finds the right driver', titleAr: 'إزاي أوبر بيحدد مكانك ويختار أنسب سواق في ثواني؟', topic: 'infra',
    summary: 'Location, arrival time and matching: choosing one driver among thousands of cars in seconds.', related: ['GPS', 'ETA', 'Matching'] }),
  behind(3, 'LIF5k3NHm0o', '2026-12-19', { title: 'How WhatsApp keeps messages unreadable', titleAr: 'إزاي واتساب بينقل رسالتك ومحدش يقدر يقراها؟', topic: 'security',
    summary: 'End-to-end encryption explained with a locked box: why not even the service can read the message.', related: ['End-to-end encryption', 'Keys'] }),
  behind(2, 'Q-RaVqV73pA', '2026-12-17', { title: 'Netflix is closer than you think', titleAr: 'الفيلم على نتفليكس مش بيجيلك من آخر العالم!', topic: 'infra',
    summary: 'Why a film starts instantly: servers placed near viewers, inside internet providers’ networks.', related: ['CDN', 'Caching', 'ISP networks'] }),
  behind(1, 'wYxfnVwqdXc', '2026-12-15', { title: 'How Google finds your answer', titleAr: 'إزاي جوجل بيلاقي إجابتك وسط مليارات الصفحات؟', topic: 'infra',
    summary: 'Search as a library catalogue: the index is prepared long before anyone asks the question.', related: ['Indexing', 'Search'] }),

  // ── Standalone reels ──
  short({ id: 'docker', status: 'published', youtubeId: 'yA5uCLDLVhM', youtube: 'https://www.youtube.com/shorts/yA5uCLDLVhM', date: '2026-12-16', title: 'Docker vs Kubernetes', titleAr: 'دوكر ولا كوبرنيتيس؟', topic: 'cloud', duration: '2:13', featured: true,
    summary: 'What a container image is, why one server is not enough, and how Kubernetes schedules pods across nodes and heals them when one fails.',
    related: ['Docker', 'Kubernetes', 'Control plane', 'Pods & services'] }),
  short({ id: 'football', status: 'published', youtubeId: 'ofSgS_XhQc8', youtube: 'https://www.youtube.com/shorts/ofSgS_XhQc8', date: '2026-12-14', title: 'Millions, one live match', titleAr: 'ازاي ملايين بيتفرجوا على نفس الماتش؟', topic: 'infra', duration: '1:16', featured: true,
    summary: 'Why the origin server does not melt: CDN edges close to viewers, autoscaling and adaptive bitrate streaming that drops to 480p instead of buffering.',
    related: ['CDN', 'Autoscaling', 'Adaptive bitrate', 'Load balancing'] }),
  short({ id: 'hijack', status: 'published', youtubeId: 'jEBy41652so', youtube: 'https://www.youtube.com/shorts/jEBy41652so', date: '2026-12-21', title: 'Session hijacking', titleAr: 'سرقة الحسابات من غير الباسورد', topic: 'security', duration: '1:20',
    summary: 'Why attackers go after a logged-in session instead of the password, and the steps that shut that door, from secure sessions to logging out properly.',
    related: ['Cookies & tokens', 'MFA', 'Session management'] }),
  short({ id: 'phone', title: 'Finding a phone without GPS', titleAr: 'الشرطة بتتبع الموبايل ازاي؟', topic: 'telecom', duration: '1:17',
    summary: 'Cell towers, triangulation, Wi-Fi and satellites: how a handset’s location is worked out from the network side, and what a location trail reveals.',
    related: ['Cellular networks', 'Triangulation', 'Location privacy'] }),
  short({ id: 'cars', title: 'Hacking a connected car', titleAr: 'العربيات المتوصلة بتتسرق ازاي؟', topic: 'security', duration: '1:18',
    summary: 'From the 2015 car-hacking research to the ECUs inside every modern car: why connected cars can be attacked, and how network segmentation and secure updates defend them.',
    related: ['ECU & CAN bus', 'Network segmentation', 'Secure updates'] }),
  short({ id: 'warfare', title: 'Cyber warfare', titleAr: 'تهكير الدول', topic: 'security', duration: '1:14',
    summary: 'When the target is a power grid, not a password: critical infrastructure attacks such as the December 2015 Ukraine blackout, and why they matter.',
    related: ['Critical infrastructure', 'ICS / SCADA', 'Threat actors'] }),
  short({ id: 'tracking', status: 'published', youtubeId: '3Ou46cW8TF0', youtube: 'https://www.youtube.com/shorts/3Ou46cW8TF0', date: '2026-12-28', title: 'Your digital profile', titleAr: 'الداتا بتاعتك بتتجمع ازاي؟', topic: 'privacy', duration: '1:15',
    summary: 'Apps, microphone access, searches and location: how scattered data points become one digital profile, and the permission settings that cut it down.',
    related: ['Data collection', 'App permissions', 'Privacy'] }),
  short({ id: 'incognito', title: 'What incognito does not hide', titleAr: 'التصفح الخفي مش خفي', topic: 'privacy', duration: '1:14',
    summary: 'Private browsing clears local history and cookies, but your ISP, network admin and the sites you visit still see the traffic.',
    related: ['ISP visibility', 'Cookies', 'Browser privacy'] }),
];
