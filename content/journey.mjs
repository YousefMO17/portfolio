// Engineering Journey: curriculum structure and verified progress.
// Progress numbers are edited by hand. Nothing advances automatically with dates.
// Curriculum lists (sessions, crash courses, Linux phases) live in journey-data.json.

import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('./journey-data.json', import.meta.url), 'utf8'));

export const progressUpdated = 'December 2026';

// Session ids that are verified complete, and the one currently in progress.
export const sessionsCompleted = [];
export const sessionsInProgress = ['C001'];
// Crash course numbers verified complete.
export const crashCompleted = [];
// Linux engineering labs verified complete (001–004).
export const linuxLabsDone = 4;

export const metrics = [
  { label: 'Cybersecurity sessions', done: sessionsCompleted.length, total: 100, note: 'C001 started' },
  { label: 'Cybersecurity labs', done: 0, total: 300, note: 'Starting at SL001' },
  { label: 'Linux engineering labs', done: linuxLabsDone, total: 240, note: 'Labs 001–004 done, 005 next' },
  { label: 'Engineering projects', done: 0, total: 12, note: 'P01 at requirements stage' },
  { label: 'Integrated capstone', done: 0, total: 1, note: 'Planned' },
  { label: 'Crash courses', done: crashCompleted.length, total: 30, note: 'Curriculum set' },
  { label: 'Assessment questions verified', done: 0, total: 2000, note: 'Externally sourced' },
];

export const tracks = [
  { n: '01', title: 'Cybersecurity Engineering Academy', version: 'v2.0 Enhanced', size: '100 sessions · 18 phases · 12 projects · 1 capstone',
    body: 'The theory and architecture spine: 60 professional core sessions and 40 advanced ones, each with engineering mathematics, guided exercises, assessment and documentation.' },
  { n: '02', title: 'Cybersecurity Practical Labs & Investigation Academy', version: 'v1.0', size: '300 labs · 5 stages',
    body: 'Hands-on investigations on external training platforms, from foundations to multi-source enterprise and cloud incidents. Guided practice is recorded separately from independently verified competency.' },
  { n: '03', title: 'Linux for Cloud & Cybersecurity Engineering', version: 'v2.0', size: '240 labs · 13 phases',
    body: 'Roughly 40% administration, 35% defensive Linux security and 25% cloud and production infrastructure. This is not RHCSA or RHCE certification.' },
  { n: '04', title: 'Cloud Engineering Academy', version: '', size: 'AWS · Terraform · containers · delivery · observability',
    body: 'AWS and Terraform run in parallel as the foundation; container and delivery tools follow in a fixed order.' },
  { n: '05', title: 'Annual Engineering Crash Courses', version: '', size: '30 courses · 6 groups',
    body: 'Short supplementary courses that fill gaps: scripting, internals, enterprise identity, detection languages and cloud incident response. Watching a course is not treated as expertise.' },
];

export const phases = data.phases;
export const crashGroups = data.crash;
export const linuxPhases = data.linux;

export const labStages = [
  { range: 'SL001–SL040', title: 'Essential Foundations', count: 40, topics: 'CIA triad, authentication, Linux and Windows basics, protocols, DNS/HTTP(S), packet analysis, hashing, phishing awareness, security logs' },
  { range: 'SL041–SL090', title: 'Core Practical Skills', count: 50, topics: 'Security alerts, traffic analysis, Windows event logs, Linux auth logs, endpoint security, SIEM fundamentals' },
  { range: 'SL091–SL150', title: 'Junior Cybersecurity Skills', count: 60, topics: 'SOC investigations, SIEM queries, triage, correlation, threat intel, Active Directory, IAM, basic forensics' },
  { range: 'SL151–SL220', title: 'Intermediate Security Engineering', count: 70, topics: 'Threat hunting, detection engineering, forensic artifacts, memory and network forensics, incident response' },
  { range: 'SL221–SL300', title: 'Advanced Applied Security', count: 80, topics: 'Enterprise investigations, AWS incident response, container and identity security, integrated SIEM, advanced DFIR' },
];

// Cloud roadmap. state: 'done' | 'in-progress' | 'planned'
export const cloudRoadmap = [
  { title: 'AWS Cloud Practitioner curriculum', state: 'done', note: 'Theory studied (13 modules on AWS Skill Builder). Not the certification exam.' },
  { title: 'AWS Builder Labs: EC2, Lambda, CloudFront', state: 'done', note: 'Completed on AWS Skill Builder.' },
  { title: 'Terraform on AWS', state: 'in-progress', note: 'Used in DolfinED labs and two team capstones; modules, remote state and secure provisioning next.' },
  { title: 'Docker', state: 'in-progress', note: 'Foundational sessions studied and used in projects; isolation and image security next.' },
  { title: 'AWS Solutions Architect Associate curriculum', state: 'planned', note: 'VPC design, HA, DR, security services, cost.' },
  { title: 'Kubernetes', state: 'planned', note: 'Deeper study after Docker: RBAC, network policies, workload security.' },
  { title: 'Helm', state: 'planned' },
  { title: 'GitLab CI/CD', state: 'planned', note: 'Security scanning and gates.' },
  { title: 'Prometheus · Grafana · Loki · OpenTelemetry', state: 'planned', note: 'SLI/SLO, alerting, traces.' },
  { title: 'Argo CD and GitOps', state: 'planned' },
  { title: 'Ansible', state: 'planned' },
  { title: 'Jenkins', state: 'planned' },
];

// The 12 academy projects plus the capstone. All planned unless noted.
export const academyProjects = [
  { id: 'P01', title: 'Secure Enterprise Infrastructure', sessions: 'C001–C016', state: 'in-progress', note: 'Requirements and asset inventory stage.',
    scope: 'Linux servers, Windows endpoints, segmentation, firewalls, hardening baselines, centralized logging. Absorbs the planned containerized network telemetry platform.' },
  { id: 'P02', title: 'Enterprise Identity Security', sessions: 'C017–C023', state: 'planned', scope: 'Windows Server, Active Directory, Kerberos, LDAP, Group Policy, RBAC, privileged accounts, identity monitoring.' },
  { id: 'P03', title: 'Enterprise SOC & SIEM Platform', sessions: 'C024–C029', state: 'planned', scope: 'Wazuh or similar SIEM, Sysmon, Linux and Windows telemetry, parsing, correlation, dashboards, investigation workflows.' },
  { id: 'P04', title: 'Endpoint Security & SOC Operations', sessions: 'C030–C031, C061–C066', state: 'planned', scope: 'EDR/XDR concepts, hardening, triage, tickets, escalation, playbooks.' },
  { id: 'P05', title: 'Ethical Security Assessment', sessions: 'C032–C037, C067–C072', state: 'planned', scope: 'Authorized lab assessment, attack surface, access-control testing, remediation and retesting.' },
  { id: 'P06', title: 'Threat Detection & Hunting Platform', sessions: 'C038–C043, C073–C080', state: 'planned', scope: 'MITRE ATT&CK, Sigma, KQL, SPL, YARA, behavioural detections, hunts, false-positive tuning.' },
  { id: 'P07', title: 'Digital Forensics & Incident Investigation', sessions: 'C044–C049, C081–C086', state: 'planned', scope: 'Evidence integrity, disk and memory forensics, Windows and Linux artifacts, timelines, root cause.' },
  { id: 'P08', title: 'Enterprise Vulnerability Management', sessions: 'C050–C053', state: 'planned', scope: 'Asset inventory, CVE/CWE/CVSS, risk-based prioritization, remediation tracking.' },
  { id: 'P09', title: 'Defensive Malware Investigation', sessions: 'C054–C055, C084', state: 'planned', scope: 'Safe educational samples, static concepts, sandbox reports, IOCs, detection recommendations.' },
  { id: 'P10', title: 'Secure AWS Infrastructure', sessions: 'C056–C057, C087–C090', state: 'planned', scope: 'IAM, VPC isolation, KMS, CloudTrail, GuardDuty, Security Hub, Terraform. Merges the planned “Secure AWS Infrastructure & Terraform Automation” project.' },
  { id: 'P11', title: 'Secure Cloud-Native & DevSecOps Platform', sessions: 'C058, C091–C094', state: 'planned', scope: 'Extends the completed DevSecOps capstone with Helm, SBOM, IaC scanning, secrets protection and Kubernetes RBAC.' },
  { id: 'P12', title: 'Enterprise Security Risk & Resilience', sessions: 'C059, C095–C099', state: 'planned', scope: 'NIST CSF, CIS Controls, ISO 27001 concepts, BC/DR, RTO/RPO, control effectiveness.' },
];

export const capstone = {
  id: 'CAP-01', title: 'Integrated Enterprise Cyber Defense & Cloud Security Platform', state: 'planned',
  body: 'The flagship project: an educational enterprise that brings P01–P12 together — Linux and Windows infrastructure, Active Directory, AWS with Terraform, Kubernetes with GitLab CI/CD, a SIEM, detection engineering, hunting, forensics, vulnerability management and resilience.',
  diagram: {
    mode: 'planned', caption: 'CAP-01 target architecture (planned)',
    nodes: [
      { id: 'id', label: 'Identity', sub: 'AD · Entra ID · IAM', x: 110, y: 90, detail: 'Enterprise identity from P02: domain, policies, privileged access.' },
      { id: 'ep', label: 'Endpoints', sub: 'Linux · Windows · Sysmon', x: 110, y: 230, detail: 'Hardened hosts from P01 and P04 with telemetry agents.' },
      { id: 'cl', label: 'AWS', sub: 'Terraform · CloudTrail', x: 110, y: 370, detail: 'Cloud estate from P10 and P11 with logging enabled.' },
      { id: 'si', label: 'SIEM', sub: 'collect · normalize · correlate', x: 420, y: 230, detail: 'Central telemetry and correlation from P03.' },
      { id: 'de', label: 'Detection', sub: 'Sigma · KQL · SPL · ATT&CK', x: 660, y: 120, detail: 'Rules, hunts and coverage matrix from P06.' },
      { id: 'ir', label: 'Investigation', sub: 'DFIR · triage', x: 660, y: 340, detail: 'Investigation and response from P04 and P07.' },
      { id: 'at', label: 'ATHENA', sub: 'concept · AI-assisted', x: 900, y: 230, detail: 'Optional concept: AI summarization of alerts and evidence with human approval for every action.' },
    ],
    edges: [['id', 'si'], ['ep', 'si'], ['cl', 'si'], ['si', 'de'], ['de', 'ir', 'alerts'], ['si', 'ir'], ['de', 'at'], ['ir', 'at']],
  },
};

export const athena = {
  title: 'ATHENA — Intelligent Cyber Defense Platform', state: 'concept',
  body: 'An optional extension to CAP-01. Security telemetry from Linux, Windows and AWS flows through the SIEM, and an AI layer helps summarise events, add context to alerts and draft incident reports. A human reviews every finding and approves every action; the AI never runs destructive or production changes on its own. No paid AI APIs without approval.',
};

export const mathFoundations = [
  'Binary, hexadecimal and Boolean logic', 'XOR and bitwise operations', 'Modular arithmetic and primes', 'Modular exponentiation',
  'Probability and entropy', 'Collision probability', 'Risk and availability calculations', 'False positive and false negative rates',
  'Precision, recall and F1 score', 'Engineering trade-offs',
];
