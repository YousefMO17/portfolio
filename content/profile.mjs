// Personal profile. Source of truth: the current verified CV (public/documents/Youssef_Mustafa_CV.pdf).
// Edit here; every page reads from this file.

export const profile = {
  name: 'Youssef Mustafa',
  fullName: 'Youssef Mustafa Sayed Ibrahim',
  wordmark: 'YOUSSEF / ENGINEERING',
  headline: 'Building Secure, Scalable Infrastructure.',
  identity: 'Electrical & Communications Engineering student',
  specialization: 'Cybersecurity & Cloud Engineering',
  // Accurate status line for a final-year student (shown under the headline).
  statusLine: 'Final-year Electrical & Communications Engineering student focused on cybersecurity, cloud infrastructure and DevOps',
  brandStatement: 'Building secure, reliable and observable systems.',
  intro: 'Final-year Electrical and Communications Engineering student at MTI in Cairo, focused on cybersecurity, cloud infrastructure and distributed systems. I learn by building: platforms I can break on purpose, measure and repair.',
  location: 'Cairo, Egypt',
  siteUrl: 'https://youssefmu.vercel.app',
  cv: { href: '/documents/Youssef_Mustafa_CV.pdf', label: 'Download CV (PDF)', updated: 'December 2026' },
  links: {
    email: 'yousefmustafa446@gmail.com',
    github: 'https://github.com/YousefMO17',
    linkedin: 'https://www.linkedin.com/in/youssef-mustafa-031279280/',
    youtube: 'https://www.youtube.com/@3alserver',
    instagram: 'https://www.instagram.com/3al_server/',
  },
  portrait: {
    hero: { src: '/images/profile/portrait-night', widths: [480, 680], w: 680, h: 850,
      alt: 'Youssef Mustafa at night by a lit marina, wearing a beige sweater and a black vest, smiling at the camera' },
    award: { src: '/images/profile/portrait-award', widths: [640, 1024], w: 1024, h: 1280,
      alt: 'Youssef Mustafa in a dark suit, smiling and holding the MENAWAR project plaque at MTI University' },
    about: { src: '/images/profile/portrait-evening', widths: [640, 730], w: 730, h: 800,
      alt: 'Youssef Mustafa outdoors in the evening by the water, wearing a beige sweater and dark vest' },
  },
  languages: ['Arabic (native)', 'English (professional working proficiency)', 'German (basic)'],
  education: {
    degree: 'B.Sc. Electrical and Communications Engineering',
    school: 'Modern University for Technology and Information (MTI), Egypt',
    dates: 'Sep 2022 – Jul 2027 (expected)',
    gpa: 'GPA 3.6 / 4.0 (Excellent)',
    foundations: [
      'Communications engineering and networks', 'Digital systems', 'Computer organization',
      'Assembly language fundamentals', 'Antennas and propagation', 'Optical communications',
      'Engineering mathematics', 'Artificial intelligence fundamentals',
    ],
  },
  focus: [
    { title: 'Cybersecurity', body: 'My main direction. Image scanning, secrets, access rules and deception labs today; detection and response next.' },
    { title: 'Cloud & DevOps', body: 'AWS built with Terraform, containers on Kubernetes, pipelines with security gates, and monitoring.' },
    { title: 'Networks & telecom', body: 'My degree. CCNA and 2G–5G training, packet analysis and resilient messaging.' },
  ],
  // "Right now" strip on the home page. Keep it to facts that a linked page proves.
  now: [
    { k: 'Building', v: 'Vaultora', d: 'milestone 2 of 10', href: '/projects/vaultora/' },
    { k: 'Graduation project', v: 'ATHAR', d: 'verified in simulation', href: '/projects/athar/' },
    { k: 'Recognition', v: '3rd place', d: 'IEEE IC-SIT 2026', href: '/achievements/#ieee' },
    { k: 'Available', v: 'Internships now', d: 'graduate roles from mid-2027', href: '/contact/' },
  ],
  aboutParagraphs: [
    'I study Electrical and Communications Engineering at MTI University and expect to graduate in July 2027. Over the last two years I trained as a cloud and DevOps trainee at DolfinED and in the Digital Egypt Pioneers Initiative (DEPI), and worked on team projects that run real workloads on AWS with Terraform, Kubernetes and CI/CD.',
    'Security is where I am heading, and my security work so far grew out of infrastructure I helped build: pipelines that scan images before they ship, secrets removed from code, and honeypots that study attackers. In 2027 I am building four larger infrastructure projects, starting with Vaultora, next to my graduation project ATHAR. Anything planned or unfinished is labelled that way on this site.',
    'I use AI assistants (ChatGPT for learning and review, Claude for larger implementation work, including Vaultora, ATHAR and this website) as tools. My part is to define the requirements, understand the architecture, read and change the configurations, validate them and troubleshoot what breaks.',
  ],
};
