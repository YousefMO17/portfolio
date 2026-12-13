// Experience, training and education timeline. Titles and dates follow the current CV
// and the certificates in /images/credentials. Newest first.
// kind: 'training' | 'internship' | 'programme' | 'course' | 'education'

export const experience = [
  {
    title: 'Cloud & DevOps Trainee', org: 'DolfinED', dates: 'Aug 2025 – Present', kind: 'training', current: true,
    points: [
      'Provisioned AWS infrastructure with Terraform and the AWS CLI as infrastructure as code.',
      'Automated cloud workflows with Python and Boto3.',
      'Practised Linux administration, Docker, Kubernetes, CI/CD, observability and troubleshooting through labs and capstone work.',
    ],
    evidence: ['dolfined-rhcsa-admin-1', 'dolfined-aws-core-services'],
  },
  {
    title: 'Self-directed Cybersecurity Engineering Academy', org: 'Independent study', dates: 'Dec 2026 – Present', kind: 'programme', current: true,
    points: ['Structured 100-session curriculum. Session C001 has started; progress is tracked on the Engineering Journey page.'],
    link: { href: '/journey/', label: 'See the journey' },
  },
  {
    title: 'Electrical Power Summer Intern', org: 'Ezz Steel, Cairo', dates: 'Jul – Aug 2026', kind: 'internship',
    points: ['Trained in industrial power distribution, control systems, condition monitoring and troubleshooting in steel production.'],
    evidence: ['ezz-steel-internship'],
  },
  {
    title: 'Banking & FinTech Trainee', org: 'Commercial International Bank (CIB) · Online', dates: 'Jul – Aug 2026', kind: 'training',
    points: ['Structured summer programme covering digital banking, cybersecurity, data analytics, generative AI and professional communication.'],
    evidence: ['cib-generative-ai'],
  },
  {
    title: 'DevOps Trainee', org: 'Digital Egypt Pioneers Initiative (DEPI) · Ministry of Communications and IT', dates: 'Nov 2025 – Jun 2026', kind: 'programme',
    points: [
      'Completed labs in Docker, Kubernetes, Ansible, Git, Jenkins CI/CD and AWS.',
      'Contributed to the team cloud deployment capstone (Intelligent Traffic Management Dashboard).',
    ],
    evidence: ['depi-devops', 'depi-business-english'],
    link: { href: '/projects/intelligent-traffic-management-dashboard/', label: 'Capstone case study' },
  },
  {
    title: 'Mobile Network Technologies', org: 'Netova · with Eng. Waleed Elsafoury', dates: 'Jul – Sep 2025', kind: 'course',
    points: ['Four courses: 2G drive test and post-processing, 3G drive test and post-processing, 4G RF planning, and 5G SA/NSA RF planning.'],
    evidence: ['netova-2g', 'netova-3g', 'netova-4g', 'netova-5g'],
  },
  {
    title: 'CCNA Training', org: 'CLS Learning Solutions · Cisco Networking Academy', dates: 'Sep – Oct 2024', kind: 'course',
    points: ['CCNAv7 Introduction to Networks; Switching, Routing and Wireless Essentials; Enterprise Networking, Security and Automation.'],
    evidence: ['cisco-ccna-itn', 'cisco-ccna-srwe', 'cisco-ccna-ensa'],
  },
  {
    title: 'B.Sc. Electrical and Communications Engineering', org: 'Modern University for Technology and Information (MTI)', dates: 'Sep 2022 – Jul 2027 (expected)', kind: 'education',
    points: ['GPA 3.6 / 4.0 (Excellent). Graduation project: ATHAR.'],
  },
];

// Shorter items that belong under professional development.
export const development = [
  'AWS Skill Builder (2026–2027): Cloud Practitioner theory (13 modules) and EC2, Lambda and CloudFront Builder Labs.',
  'Microwave, satellite, optical fiber and transmission planning training.',
];
