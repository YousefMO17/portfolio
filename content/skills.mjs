// Evidence-driven skills. No percentages.
// level: 'applied'    — used in a project that exists (see `via`)
//        'trained'    — hands-on in verified training (certificate or CV)
//        'learning'   — currently studying
//        'foundation' — studied at university or in a course, not yet used in a project
// `stage` groups the levels into the two labels visitors see.
// `via` is either text or { label, href } pointing at the evidence.

export const levels = {
  applied: { label: 'Applied in projects', short: 'Applied', stage: 'handson' },
  trained: { label: 'Practised in training', short: 'Trained', stage: 'handson' },
  learning: { label: 'Currently learning', short: 'Learning', stage: 'learning' },
  foundation: { label: 'Studied, not yet applied', short: 'Studied', stage: 'learning' },
};

export const stages = {
  handson: { label: 'Hands-on experience', note: 'Used in a project or practised in verified training' },
  learning: { label: 'Currently learning', note: 'Being studied now, or covered in theory only' },
};

const s = (name, level, via = '', href = '') => ({ name, level, via, href });
const P = (slug) => `/projects/${slug}/`;
const DSO = P('secure-cloud-native-devsecops-platform'), DEPI = P('intelligent-traffic-management-dashboard'), MEN = P('menawar'),
  ATH = P('athar'), RPL = P('red-planet-lab'), TRAP = P('5g-signaling-trap'), KPI = P('telecom-kpi-watchdog');

export const skillGroups = [
  { id: 'cloud', title: 'Cloud & Infrastructure', skills: [
    s('AWS (EC2, VPC, IAM, EKS)', 'applied', 'DevSecOps capstone', DSO), s('Terraform', 'applied', 'Two capstones', DSO), s('Infrastructure as Code', 'applied', 'Two capstones', DEPI),
    s('Linux administration', 'trained', 'DolfinED courses', '/credentials/'),
    s('AWS S3, Lambda, RDS, Route 53, CloudWatch', 'trained', 'DolfinED, AWS labs', '/credentials/'),
  ] },
  { id: 'devops', title: 'DevOps & Automation', skills: [
    s('Docker · Docker Compose', 'applied', 'Both capstones', DSO), s('Kubernetes', 'applied', 'Capstones', DSO), s('Git · GitHub', 'applied', 'All projects', 'https://github.com/YousefMO17'),
    s('GitHub Actions', 'applied', 'DEPI capstone, ATHAR', DEPI), s('GitLab CI/CD', 'applied', 'DevSecOps capstone', DSO), s('Ansible', 'trained', 'DEPI programme', '/credentials/'),
    s('Jenkins', 'trained', 'DEPI programme', '/credentials/'),
  ] },
  { id: 'network', title: 'Networking & Telecommunications', skills: [
    s('Packet analysis (Wireshark)', 'applied', 'MENAWAR, 24 h capture', MEN), s('MQTT', 'applied', 'ATHAR, in simulation', ATH), s('WebSocket', 'applied', 'ATHAR dashboard', ATH),
    s('DIAMETER signaling', 'applied', '5G Signaling Trap', TRAP), s('Telecom KPI analysis', 'applied', 'KPI Watchdog', KPI),
    s('TCP/IP · DNS · subnetting', 'trained', 'CCNA courses', '/credentials/'), s('Routing · switching · VLANs · ACLs', 'trained', 'CCNA courses', '/credentials/'),
    s('Mobile networks, 2G to 5G', 'trained', 'Netova courses', '/credentials/'), s('Optical communications', 'foundation', 'University'),
  ] },
  { id: 'security', title: 'Cybersecurity', skills: [
    s('Container image scanning (Trivy)', 'applied', 'Both capstones', DSO), s('Secrets handling', 'applied', 'MENAWAR key removal', MEN),
    s('Identity and access management', 'applied', 'AWS IAM, MQTT access rules', DSO), s('Honeypots and deception', 'applied', 'Two lab projects', TRAP),
    s('Network security', 'learning', 'CCNA, now going deeper'), s('Defensive security fundamentals', 'learning', 'Self-directed study'),
  ] },
  { id: 'observability', title: 'Observability', skills: [
    s('Prometheus', 'applied', 'Both capstones', DEPI), s('Grafana', 'applied', 'Both capstones', DEPI), s('Alerting (Alertmanager)', 'applied', 'DevSecOps capstone', DSO),
    s('Health checks', 'applied', 'DevSecOps capstone', DSO), s('Network monitoring', 'applied', 'MENAWAR monitor', MEN), s('SLI · SLO · SLA', 'foundation', 'CV'),
  ] },
  { id: 'code', title: 'Programming & Systems', skills: [
    s('Python', 'applied', 'Most projects', ATH), s('SQL (SQLite)', 'applied', 'ATHAR, in simulation', ATH), s('REST APIs (FastAPI, Flask)', 'applied', 'Red Planet Lab, DEPI capstone', RPL),
    s('Embedded systems (ESP32 telemetry)', 'applied', 'MENAWAR, team project', MEN), s('Bash', 'trained', 'DolfinED course', '/credentials/'), s('C / C++ for embedded', 'foundation', 'University'),
  ] },
];
