// Personal profile. Source of truth: the current verified CV (public/documents/Youssef_Mustafa_CV.pdf).
// Edit here; every page reads from this file.

export const profile = {
  name: 'Youssef Mustafa',
  fullName: 'Youssef Mustafa Sayed Ibrahim',
  wordmark: 'YOUSSEF / ENGINEERING',
  headline: 'Cybersecurity & Cloud Engineering',
  // Accurate status line for a final-year student (shown under the headline).
  statusLine: 'Final-year Electrical & Communications Engineering student · Cybersecurity & Cloud Infrastructure',
  brandStatement: 'Building secure, reliable and observable systems.',
  intro:
    'I am a final-year Electrical and Communications Engineering student at MTI in Cairo, graduating in July 2027. ' +
    'I build with AWS, Linux, Terraform, Docker and Kubernetes, and I am now training toward cybersecurity engineering. ' +
    'My background in telecom and networking means I like to know how a system works on the inside before I try to secure it.',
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
    { title: 'Cybersecurity engineering', body: 'Primary direction. Security architecture, SOC and detection, identity and cloud security. Built on top of the infrastructure work, never instead of it.' },
    { title: 'Cloud & infrastructure', body: 'Hands-on today. AWS provisioned with Terraform, containers on Docker and Kubernetes, CI/CD with Trivy scanning and Prometheus/Grafana monitoring.' },
    { title: 'Networks & telecom', body: 'The foundation. CCNA training, 2G–5G RF and drive-test courses, DIAMETER signaling and KPI analysis.' },
  ],
  aboutParagraphs: [
    'I study Electrical and Communications Engineering at MTI University and expect to graduate in July 2027. Over the last two years I trained as a cloud and DevOps trainee at DolfinED and in the Digital Egypt Pioneers Initiative (DEPI), and worked on team projects that run real workloads on AWS with Terraform, Kubernetes and CI/CD.',
    'Security is where I am heading. Pipelines that scan images before they ship, secrets that never reach a repository, honeypots that study attackers: the security work so far grew out of infrastructure I built myself. Anything still in progress is labelled that way on this site.',
    'I use AI assistants (ChatGPT for learning and review, Claude for larger implementation work such as this website) as tools. My part is to define the requirements, understand the architecture, read and change the configurations, validate them and troubleshoot what breaks.',
  ],
};
