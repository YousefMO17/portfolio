// Content series of 3AL SERVER. Add a series by adding an entry; episodes point to it with `series: '<id>'`.
// `topics` describe what the series is about. They are NOT a claim that an episode is published.
// format: 'short' (vertical) | 'long' (horizontal documentary)

export const series = [
  { id: 'behind-the-scenes', n: '01', format: 'short', art: 'gears', accent: 'cyan', title: 'Engineering Behind the Scenes', titleAr: 'هندسة خلف الكواليس',
    summary: 'The hidden infrastructure behind digital services people use every day.', topics: ['Everyday services', 'Hidden infrastructure', 'Scale'] },
  { id: 'microscope', n: '02', format: 'short', art: 'lens', accent: 'green', title: 'Technology Under the Microscope', titleAr: 'تكنولوجيا تحت الميكروسكوب',
    summary: 'One device at a time, opened up layer by layer.', topics: ['Inside the CPU', 'Fiber optic cables', 'Smartphone cameras', 'Smartphone batteries'] },
  { id: 'attack-anatomy', n: '03', format: 'short', art: 'breach', accent: 'pink', title: 'Cyberattack Anatomy', titleAr: 'تشريح اختراق',
    summary: 'Historical security incidents: what failed, what it cost and what defenders learned.', topics: ['Causes', 'Consequences', 'Defensive lessons'] },
  { id: 'reels', n: '04', format: 'short', art: 'reel', accent: 'violet', title: 'Standalone Technology Reels', titleAr: 'ريلز تكنولوجيا',
    summary: 'One question, answered in about a minute.', topics: ['Containers', 'Streaming', 'Privacy', 'Digital identity', 'AI', 'Data recovery'] },
  { id: 'documentaries', n: '05', format: 'long', art: 'film', accent: 'amber', title: 'Technology Documentaries', titleAr: 'وثائقيات تكنولوجيا',
    summary: 'Long-form films that follow one big question from the engineering up.', topics: ['Infrastructure', 'Society', 'Future technology'] },
];
