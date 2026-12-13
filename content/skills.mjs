// Evidence-driven skills taxonomy. No percentages.
// level: 'applied'    — used in a completed project
//        'trained'    — hands-on in verified training (certificate or CV)
//        'learning'   — currently studying
//        'foundation' — foundational understanding
//        'planned'    — on the roadmap, not started
// `via` names the evidence (shown on hover/focus).

export const levels = {
  applied: { label: 'Applied in projects', short: 'Applied' },
  trained: { label: 'Verified hands-on training', short: 'Trained' },
  learning: { label: 'Currently learning', short: 'Learning' },
  foundation: { label: 'Foundational understanding', short: 'Foundation' },
  planned: { label: 'Planned', short: 'Planned' },
};

const s = (name, level, via = '') => ({ name, level, via });

export const skillGroups = [
  { title: 'Cloud', skills: [
    s('AWS EC2', 'applied', 'DEPI capstone, DevSecOps capstone'), s('AWS VPC', 'applied', 'Terraform on AWS'), s('AWS IAM (least privilege)', 'applied', 'DevSecOps capstone'),
    s('AWS S3', 'trained', 'DolfinED'), s('AWS Lambda', 'trained', 'AWS Builder Lab'), s('AWS CloudFront', 'trained', 'AWS Builder Lab'),
    s('RDS · ELB · Auto Scaling · Route 53', 'trained', 'DolfinED'), s('SQS · SNS', 'trained', 'DolfinED'), s('CloudWatch', 'trained', 'DolfinED'),
    s('AWS CLI · Boto3', 'applied', 'DolfinED automation'), s('CloudTrail · GuardDuty · Security Hub · KMS', 'planned', 'P10'),
  ] },
  { title: 'Infrastructure & delivery', skills: [
    s('Terraform', 'applied', 'Two capstones'), s('Docker · Compose', 'applied', 'Several projects'), s('Kubernetes', 'applied', 'Capstones'),
    s('GitHub Actions', 'applied', 'DEPI capstone'), s('GitLab CI/CD', 'applied', 'DevSecOps capstone'), s('Trivy', 'applied', 'Both capstones'),
    s('Nginx', 'applied', 'DEPI capstone'), s('Ansible', 'trained', 'DEPI'), s('Jenkins', 'trained', 'DEPI'), s('Linux administration', 'trained', 'DolfinED, Linux labs'),
    s('Helm · Argo CD', 'planned'),
  ] },
  { title: 'Monitoring & reliability', skills: [
    s('Prometheus', 'applied', 'Capstones'), s('Grafana', 'applied', 'Capstones'), s('Root cause analysis', 'applied', 'MENAWAR monitor'),
    s('SLI · SLO · SLA', 'foundation'), s('Loki · OpenTelemetry', 'planned'),
  ] },
  { title: 'Networking & telecom', skills: [
    s('TCP/IP · DNS · HTTP/S', 'trained', 'CCNA'), s('Routing & switching · VLANs · ACLs', 'trained', 'CCNA labs'), s('Subnetting · IPv4/IPv6', 'trained', 'CCNA'),
    s('Packet analysis (Wireshark)', 'applied', 'MENAWAR 24 h PCAP'), s('2G–5G RF planning & drive test', 'trained', 'Netova'),
    s('5G Core · DIAMETER signaling', 'applied', '5G Signaling Trap'), s('KPI analysis', 'applied', 'Telecom KPI Watchdog'), s('IoT telemetry (ESP32 · ThingSpeak)', 'applied', 'MENAWAR'), s('MQTT', 'learning', 'ATHAR'),
  ] },
  { title: 'Security', skills: [
    s('Secrets handling', 'applied', 'MENAWAR key remediation'), s('Container vulnerability scanning', 'applied', 'Trivy in CI'),
    s('Honeypots & deception', 'applied', 'Signaling trap, tarpit'), s('Security foundations · CIA · controls', 'learning', 'C001'),
    s('Cryptography · PKI', 'planned', 'C003–C005'), s('SIEM · Wazuh · Splunk · Sentinel', 'planned', 'P03'), s('Active Directory · Kerberos', 'planned', 'P02'),
    s('Detection: Sigma · KQL · SPL · YARA', 'planned', 'P06'), s('DFIR: Autopsy · Volatility', 'planned', 'P07'), s('MITRE ATT&CK · NIST CSF', 'planned'),
  ] },
  { title: 'Automation & code', skills: [
    s('Python', 'applied', 'Most projects'), s('Bash', 'trained', 'DolfinED Bash course'), s('SQL (PostgreSQL)', 'trained', 'CV'),
    s('REST APIs · JSON · YAML', 'applied', 'Red Planet Lab, pipelines'), s('FastAPI · Flask · Streamlit', 'applied', 'Projects'), s('Git · GitHub', 'applied', 'All projects'),
    s('PowerShell · Regex', 'planned', 'Crash courses'),
  ] },
];
