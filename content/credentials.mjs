// Certificates and credentials. Every entry has a real image in /public/images/credentials.
// category: 'competition' | 'programme' | 'internship' | 'training' | 'course'
// There are no professional certification exams (AWS, Red Hat, Cisco) on this list yet — do not add one
// until the exam credential exists. A "course completion" is not a certification.

export const credentialCategories = {
  competition: 'Competition',
  programme: 'Programme completion',
  internship: 'Internship',
  training: 'Training attendance',
  course: 'Course completion',
};

export const credentials = [
  { id: 'ieee-ic-sit-2026', title: 'Certificate of Achievement — IC-SIT 2026', issuer: 'IEEE Egypt AP-S/MTT-S Joint Chapter', date: 'Jul 2026', category: 'competition',
    note: '3rd place for “AI-Powered Dual-Axis Solar Tracking & Predictive Maintenance System”, MTI team.', link: '/projects/menawar/' },
  { id: 'nasa-space-apps-2026', title: 'Galactic Problem Solver', issuer: 'NASA International Space Apps Challenge', date: 'Nov 14–15, 2026', category: 'competition',
    note: 'Participation certificate for the 2026 challenge (Red Planet Lab team project).', link: '/projects/red-planet-lab/' },
  { id: 'depi-devops', title: 'Software Development — DevOps Engineer', issuer: 'Digital Egypt Pioneers Initiative · MCIT', date: 'Nov 2025 – Jul 2026', category: 'programme',
    note: 'Certificate of achievement for completing the core learning outcomes.' },
  { id: 'depi-business-english', title: 'Business English Track, Round 4', issuer: 'Digital Egypt Pioneers Initiative · OTO Courses', date: 'Nov 2025 – Jul 2026', category: 'programme' },
  { id: 'ezz-steel-internship', title: 'Summer Internship Program', issuer: 'Ezz Steel', date: 'Jul 2026', category: 'internship' },
  { id: 'cib-generative-ai', title: 'Generative AI', issuer: 'Commercial International Bank (CIB) · Summer internship programme', date: 'Jul 2026', category: 'training',
    note: 'Certificate of attendance.' },
  { id: 'dolfined-rhcsa-admin-1', title: 'RHCSA – Admin I (course)', issuer: 'DolfinED', date: 'Nov 2026', category: 'course',
    note: 'Course completion. This is not the Red Hat RHCSA exam certification.' },
  { id: 'dolfined-rhcsa-admin-2', title: 'RHCSA – Admin II (course)', issuer: 'DolfinED', date: 'Nov 2026', category: 'course',
    note: 'Course completion. This is not the Red Hat RHCSA exam certification.' },
  { id: 'dolfined-linux-bootcamp', title: 'Linux Bootcamp for Absolute Beginners', issuer: 'DolfinED', date: 'Nov 2026', category: 'course' },
  { id: 'dolfined-bash-scripting', title: 'Bash Scripting Mastery', issuer: 'DolfinED', date: 'Nov 2026', category: 'course' },
  { id: 'dolfined-aws-core-services', title: 'AWS Core Services Introduction', issuer: 'DolfinED', date: 'Nov 2026', category: 'course' },
  { id: 'dolfined-aws-python-automation', title: 'AWS Cloud Automation Using Python Scripting', issuer: 'DolfinED', date: 'Nov 2026', category: 'course' },
  { id: 'netova-5g', title: '5G SA & NSA and 5G RF Planning', issuer: 'Netova', date: 'Sep 2025', category: 'course' },
  { id: 'netova-4g', title: 'LTE, LTE-A, LTE-A Pro and 4G RF Planning', issuer: 'Netova', date: 'Aug 2025', category: 'course' },
  { id: 'netova-3g', title: 'CDMA, UMTS, HSPA and 3G Drive Test & Post Processing', issuer: 'Netova', date: 'Jul – Aug 2025', category: 'course' },
  { id: 'netova-2g', title: 'GSM, GPRS, EDGE and 2G Drive Test & Post Processing', issuer: 'Netova', date: 'Jul 2025', category: 'course' },
  { id: 'cisco-ccna-ensa', title: 'CCNAv7: Enterprise Networking, Security, and Automation', issuer: 'Cisco Networking Academy · CLS Learning Solutions', date: 'Oct 2024', category: 'course' },
  { id: 'cisco-ccna-srwe', title: 'CCNAv7: Switching, Routing, and Wireless Essentials', issuer: 'Cisco Networking Academy · CLS Learning Solutions', date: 'Oct 2024', category: 'course' },
  { id: 'cisco-ccna-itn', title: 'CCNAv7: Introduction to Networks', issuer: 'Cisco Networking Academy · CLS Learning Solutions', date: 'Sep 2024', category: 'course' },
];
