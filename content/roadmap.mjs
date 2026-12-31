// Engineering Roadmap 2027. Forward-looking by design: every entry is an intention, not an achievement.
//
// status: 'planned' | 'learning' | 'in-development' | 'prototype' | 'tested' | 'completed'
//         Changed by hand, from evidence. The build never changes a status because a month passed.
// window: [first month, last month], 1 = January 2027 … 8 = August 2027. Indicative only.
// `base` says what already exists, so a "planned" deep dive is not mistaken for zero experience.
// This page stays at topic level. Session lists, course names and personal study notes are private.

export const roadmap = {
  period: 'January to August 2027', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  updated: '31 December 2026',
  note: 'The order matters more than the dates. Windows are estimates and will move. A status changes only when there is evidence behind it, never because a month has passed.',
  tracks: [
    { id: 'projects', title: 'Projects', items: [
      { title: 'ATHAR', href: '/projects/athar/', status: 'in-development', window: [1, 5], detail: 'Graduation project, running in parallel. Next: hardware, mapping and system integration.' },
      { title: 'Vaultora', href: '/projects/vaultora/', status: 'in-development', window: [1, 3], detail: 'Milestone 2 of 10 is released. Next: folders and consistency checks.' },
      { title: 'PulseLink', href: '/projects/pulselink/', status: 'planned', window: [3, 4], detail: 'Real-time messaging and connection management.' },
      { title: 'NexaTel', href: '/projects/nexatel/', status: 'planned', window: [4, 6], detail: 'A simulated mobile core on Kubernetes.' },
      { title: 'StratoCore', href: '/projects/stratocore/', status: 'planned', window: [6, 8], detail: 'Private cloud capstone.' },
    ] },
    { id: 'skills', title: 'Engineering skills', items: [
      { title: 'Linux and networking', status: 'learning', window: [1, 2], detail: 'Server administration, troubleshooting and packet-level networking.', base: 'CCNA and Linux courses completed' },
      { title: 'Cybersecurity engineering', status: 'learning', window: [1, 8], detail: 'The primary direction, running through the whole period: defence, detection, identity and cloud security.', base: 'Honeypot labs, image scanning, secrets clean-up' },
      { title: 'AWS cloud infrastructure', status: 'learning', window: [1, 3], detail: 'Networking, identity and managed services in more depth.', base: 'Used in two capstones' },
      { title: 'Terraform', status: 'planned', window: [2, 3], detail: 'Modules, remote state and safe changes.', base: 'Used in two capstones' },
      { title: 'Docker', status: 'planned', window: [3, 4], detail: 'Image hardening and container internals.', base: 'Used in Vaultora and both capstones' },
      { title: 'Kubernetes and Helm', status: 'planned', window: [4, 5], detail: 'Cluster operations, packaging and security policies.', base: 'Kubernetes used in two capstones; Helm is new' },
      { title: 'GitLab CI/CD', status: 'planned', window: [5, 6], detail: 'Multi-stage pipelines with tested rollbacks.', base: 'Used in the DevSecOps capstone' },
      { title: 'Ansible', status: 'planned', window: [5, 6], detail: 'Configuration and hardening of whole environments.', base: 'Practised in the DEPI programme' },
      { title: 'Observability', status: 'planned', window: [6, 7], detail: 'Metrics, logs and alerts across every project, as the InfraMind layer.', base: 'Prometheus and Grafana used in two capstones' },
      { title: 'Systems integration', status: 'planned', window: [6, 8], detail: 'Joining the projects into one operated environment.' },
    ] },
  ],
  milestones: [
    { month: 5, label: 'Graduation project delivery', note: 'Target in the ATHAR project plan' },
    { month: 7, label: 'Expected graduation', note: 'B.Sc., MTI University' },
  ],
  // Finished work, kept visually apart from the plan above.
  done: [
    { label: 'DEPI DevOps programme and capstone', date: '2026', href: '/projects/intelligent-traffic-management-dashboard/' },
    { label: 'DevSecOps platform capstone', date: '2026', href: '/projects/secure-cloud-native-devsecops-platform/' },
    { label: 'MENAWAR, 3rd place at IEEE IC-SIT', date: 'Jul 2026', href: '/projects/menawar/' },
    { label: 'NASA Space Apps, Red Planet Lab', date: 'Nov 2026', href: '/projects/red-planet-lab/' },
    { label: 'Linux, Bash and AWS courses', date: 'Nov 2026', href: '/credentials/' },
  ],
};
