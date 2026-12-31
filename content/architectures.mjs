// Engineering visualizations shown in the "Systems" explorer. Every diagram carries a `mode`:
//   implemented — built in a completed project (links to the evidence)
//   simulated   — working software, simulated devices
//   proposed    — designed, not yet built
//   conceptual  — a reference architecture I am studying; NOT a system I have built
// Project diagrams (MENAWAR, DevSecOps, ATHAR) are pulled from content/projects.mjs by id.

export const architectures = [
  { id: 'vaultora', tab: 'Vaultora', project: 'VAULTORA' },
  { id: 'athar', tab: 'ATHAR', project: 'ATHAR' },
  { id: 'cicd', tab: 'Secure CI/CD', project: 'DEVSECOPS' },
  {
    id: 'aws', tab: 'AWS infrastructure', evidence: { href: '/projects/secure-cloud-native-devsecops-platform/', label: 'DevSecOps capstone' },
    diagram: {
      mode: 'implemented', caption: 'AWS network and EKS as provisioned with Terraform in the DevSecOps capstone',
      nodes: [
        { id: 'u', label: 'Users', sub: 'HTTPS', x: 90, y: 230, detail: 'Traffic from the internet.' },
        { id: 'igw', label: 'Internet GW', sub: 'route table', x: 260, y: 230, detail: 'Internet gateway and route table for the public subnets.' },
        { id: 'alb', label: 'ALB', sub: 'from Ingress', x: 430, y: 230, detail: 'Application Load Balancer created by the AWS Load Balancer Controller from a Kubernetes Ingress.' },
        { id: 'a', label: 'Subnet A', sub: 'node group', x: 620, y: 140, detail: 'Public subnet in the first availability zone with EKS managed nodes.' },
        { id: 'b', label: 'Subnet B', sub: 'node group', x: 620, y: 320, detail: 'Public subnet in the second availability zone with EKS managed nodes.' },
        { id: 'eks', label: 'EKS control', sub: 'managed', x: 820, y: 230, detail: 'Amazon EKS control plane, operated by AWS.' },
        { id: 'iam', label: 'IAM roles', sub: 'cluster · nodes', x: 820, y: 400, detail: 'Separate IAM roles for the cluster and the node group, created in Terraform.' },
        { id: 'tf', label: 'Terraform', sub: 'state · plan · apply', x: 820, y: 70, detail: 'Every resource on this diagram is created and changed through Terraform.' },
      ],
      edges: [['u', 'igw'], ['igw', 'alb'], ['alb', 'a'], ['alb', 'b'], ['a', 'eks'], ['b', 'eks'], ['iam', 'eks'], ['tf', 'eks', 'apply']],
    },
  },
  {
    id: 'k8s', tab: 'Kubernetes', evidence: { href: '/projects/secure-cloud-native-devsecops-platform/', label: 'DevSecOps capstone' },
    diagram: {
      mode: 'implemented', caption: 'Kubernetes objects deployed for the capstone web app',
      nodes: [
        { id: 'ing', label: 'Ingress', sub: 'ALB class', x: 100, y: 230, detail: 'Routes external traffic to the Service through the ALB.' },
        { id: 'svc', label: 'Service', sub: 'ClusterIP', x: 300, y: 230, detail: 'Stable virtual IP in front of the pods.' },
        { id: 'dep', label: 'Deployment', sub: 'replicas · rollout', x: 500, y: 110, detail: 'Declares the image, replica count and rolling updates.' },
        { id: 'p1', label: 'Pod', sub: '/healthz probe', x: 500, y: 250, detail: 'App container with a health check on /healthz.' },
        { id: 'p2', label: 'Pod', sub: '/metrics', x: 500, y: 380, detail: 'Each pod exposes Prometheus metrics on /metrics.' },
        { id: 'sm', label: 'ServiceMonitor', sub: 'scrape config', x: 720, y: 330, detail: 'Tells Prometheus which Service to scrape.' },
        { id: 'prom', label: 'Prometheus', sub: 'rules', x: 900, y: 230, detail: 'Collects metrics and evaluates alert rules.' },
        { id: 'sec', label: 'Secret', sub: 'mail credentials', x: 900, y: 400, detail: 'Alertmanager mail credentials stored as a Kubernetes Secret.' },
      ],
      edges: [['ing', 'svc'], ['svc', 'p1'], ['svc', 'p2'], ['dep', 'p1'], ['p2', 'sm'], ['sm', 'prom'], ['sec', 'prom']],
    },
  },
  { id: 'menawar', tab: 'MENAWAR IoT', project: 'MENAWAR' },
  {
    id: 'soc', tab: 'SOC & SIEM',
    diagram: {
      mode: 'conceptual', caption: 'Reference SOC pipeline I am studying. Not a system I have built.',
      nodes: [
        { id: 'ep', label: 'Endpoints', sub: 'Sysmon · agents', x: 90, y: 120, detail: 'Host telemetry: process, network and file events.' },
        { id: 'net', label: 'Network', sub: 'firewall · DNS', x: 90, y: 340, detail: 'Firewall, DNS and proxy logs.' },
        { id: 'col', label: 'Collection', sub: 'forwarders', x: 290, y: 230, detail: 'Log shippers normalise and forward events.' },
        { id: 'siem', label: 'SIEM', sub: 'Wazuh · Splunk', x: 490, y: 230, detail: 'Stores, correlates and searches events.' },
        { id: 'det', label: 'Detections', sub: 'Sigma · ATT&CK', x: 690, y: 110, detail: 'Rules mapped to MITRE ATT&CK techniques raise alerts.' },
        { id: 'tri', label: 'Triage', sub: 'L1 → L2', x: 690, y: 350, detail: 'Analysts confirm or close alerts.' },
        { id: 'ir', label: 'Response', sub: 'contain · recover', x: 900, y: 230, detail: 'Incident response playbooks and lessons learned feed back into detections.' },
      ],
      edges: [['ep', 'col'], ['net', 'col'], ['col', 'siem'], ['siem', 'det'], ['det', 'tri', 'alert'], ['tri', 'ir'], ['ir', 'det', 'tune']],
    },
  },
  {
    id: 'ad', tab: 'Active Directory',
    diagram: {
      mode: 'conceptual', caption: 'Reference Active Directory lab design. Not a system I have built.',
      nodes: [
        { id: 'dc', label: 'Domain controller', sub: 'AD DS · DNS', x: 500, y: 110, detail: 'Holds the directory and issues Kerberos tickets.' },
        { id: 'kdc', label: 'Kerberos', sub: 'TGT · TGS', x: 760, y: 110, detail: 'Ticket-based authentication; the target of attacks such as Kerberoasting.' },
        { id: 'gpo', label: 'Group Policy', sub: 'hardening', x: 240, y: 110, detail: 'Baselines pushed to every joined machine.' },
        { id: 'ou1', label: 'Tier 0', sub: 'admins', x: 240, y: 330, detail: 'Privileged accounts isolated from everyday workstations.' },
        { id: 'ou2', label: 'Workstations', sub: 'users', x: 500, y: 330, detail: 'Standard users with least privilege.' },
        { id: 'log', label: 'Audit logs', sub: '→ SIEM', x: 760, y: 330, detail: 'Security event logs (4624, 4769 …) forwarded for detection.' },
      ],
      edges: [['gpo', 'dc'], ['dc', 'kdc'], ['dc', 'ou1'], ['dc', 'ou2'], ['ou2', 'log'], ['kdc', 'log']],
    },
  },
  {
    id: 'netsec', tab: 'Network security',
    diagram: {
      mode: 'conceptual', caption: 'Reference segmented network. The deception node is backed by my honeypot projects; the rest is conceptual.',
      nodes: [
        { id: 'inet', label: 'Internet', sub: 'untrusted', x: 90, y: 230, detail: 'Untrusted traffic.' },
        { id: 'fw', label: 'Edge firewall', sub: 'deny by default', x: 270, y: 230, detail: 'Only explicitly allowed services pass.' },
        { id: 'dmz', label: 'DMZ', sub: 'web · reverse proxy', x: 480, y: 110, detail: 'Public-facing services, separated from the internal network.' },
        { id: 'hp', label: 'Deception', sub: 'honeypot · tarpit', x: 480, y: 360, detail: 'Decoys that log and slow attackers. I built two: the 5G signaling trap and an SSH tarpit.' },
        { id: 'ifw', label: 'Internal FW', sub: 'VLAN ACLs', x: 680, y: 230, detail: 'Segments internal zones and limits east-west traffic.' },
        { id: 'lan', label: 'Internal', sub: 'users · servers', x: 890, y: 140, detail: 'Separate VLANs for users and servers.' },
        { id: 'ids', label: 'IDS / logs', sub: 'monitoring', x: 890, y: 340, detail: 'Traffic monitoring and logs feed the SOC.' },
      ],
      edges: [['inet', 'fw'], ['fw', 'dmz'], ['fw', 'hp', 'probes'], ['dmz', 'ifw'], ['ifw', 'lan'], ['ifw', 'ids'], ['hp', 'ids', 'alerts']],
    },
  },
];
