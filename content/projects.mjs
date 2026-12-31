// Project registry. The four flagship projects and ATHAR have their own file in content/projects/;
// everything else is listed below. The field reference is in docs/PORTFOLIO_CONTENT_GUIDE.md.
//
// tier:     'flagship' | 'graduation' | 'team' | 'small'  — decides where a project appears
// status:   'planned' | 'learning' | 'in-development' | 'prototype' | 'tested' | 'completed' | 'archived'
//           Changed by hand, from evidence. Nothing advances because a date passed.
// evidence: 'verified' (public repo, certificate or photos back it) | 'cv' (stated on the current CV)
//           | 'concept' (planned; must have no results, screenshots or repository link) | 'requires-verification'
// published: false keeps an entry out of the public site.
// diagram.mode: 'implemented' | 'simulated' | 'proposed' | 'conceptual' — always printed on the diagram.
//
// Coordinates in diagrams use a 1000 x 460 canvas. `npm run portfolio:validate` enforces these rules.

import vaultora from './projects/vaultora.mjs';
import pulselink from './projects/pulselink.mjs';
import nexatel from './projects/nexatel.mjs';
import stratocore from './projects/stratocore.mjs';
import athar from './projects/athar.mjs';

export const categories = [
  'Cloud Infrastructure', 'Cloud Security', 'Cybersecurity', 'Networking', 'Telecommunications', 'Distributed Systems',
  'Automation', 'IoT & Embedded Systems', 'AI & Machine Learning', 'Academic Engineering',
];

export const projects = [
  vaultora, pulselink, nexatel, stratocore, athar,
  // ───────────────────────── Completed, verified work ─────────────────────────
  {
    id: 'MENAWAR', tier: 'team', slug: 'menawar', featured: true, published: true,
    title: 'MENAWAR',
    subtitle: 'AI-powered dual-axis solar tracker with IoT telemetry and fault diagnosis',
    category: 'IoT & Embedded Systems', tags: ['IoT & Embedded Systems', 'AI & Machine Learning', 'Telecommunications'],
    status: 'completed', evidence: 'verified',
    date: 'Spring 2026', result: '3rd Place · IEEE IC-SIT 2026',
    role: 'Telemetry pipeline, SCADA dashboard and network monitoring',
    team: 'Five-person MTI team: Sherif Alaaeldin Ahmed, Mohammed Osama Mohammed, Mustafa Emad Refai, Omar Abdallah Noaman, Youssef Mustafa Sayed. Supervised by Dr. Asmaa Gamal Selim.',
    tech: ['ESP32-S3', 'Python', 'Streamlit', 'ThingSpeak', 'Firebase', 'Wireshark', 'Random Forest'],
    cover: { src: '/images/competitions/ieee/menawar-prototype-hardware', widths: [640, 1280], alt: 'The MENAWAR prototype: a small solar panel on a dual-axis servo mount above an acrylic greenhouse box with wiring' },
    summary: 'A dual-axis solar tracker with a small automated greenhouse load, ESP32-S3 telemetry to the cloud and a machine-learning model that classifies panel faults. It placed third at the IEEE International Competition on Smart Innovation Technologies 2026.',
    problem: 'Small PV installations lose output to dust, misalignment and electrical faults, and the owner usually finds out late. The team wanted a low-cost tracker that also reports its own health.',
    contribution: [
      'Built the Python side of the system: a Streamlit SCADA dashboard for PV voltage, current, power, battery state and dust ratio, with local CSV logging and schema validation.',
      'Wrote a standalone network monitor that measures ThingSpeak round-trip time, data freshness and entry-ID gaps, counts each outage once and logs recovery events.',
      'Captured and analysed 24 hours of device traffic in Wireshark, found the firmware sending its write API key over clear-text HTTP, moved the key out of source code and recommended TLS on the device.',
    ],
    architecture: 'The ESP32-S3 node (or a clearly labelled digital twin when hardware is offline) publishes eight fields every ~16 s to ThingSpeak and Firebase. The team AI dashboard and my Streamlit SCADA read from ThingSpeak; the network monitor polls the channel and writes health events to Firebase.',
    security: [
      'Hard-coded ThingSpeak write key moved to an untracked .env file; .gitignore blocks keys and Firebase credentials.',
      'PCAP showed HTTP on port 80 with the key in the query string. Python services use HTTPS; firmware TLS migration and key rotation were recommended.',
      'Firebase security rules listed as an open check rather than assumed safe.',
    ],
    results: [
      { k: '24 h', v: 'Wireshark capture analysed (86,384 s)' },
      { k: '5,400', v: 'Telemetry updates, all answered 200 OK' },
      { k: '~70 ms', v: 'Mean HTTP response time to ThingSpeak' },
      { k: '0', v: 'TCP retransmissions in the capture' },
    ],
    resultsNote: 'Measured from the sanitized PCAP evidence in the menawar-scada repository. The fault-classification model was built by teammates; its accuracy figures are the team’s and are not repeated here.',
    lessons: [
      'Application-level gaps (missing ThingSpeak entry IDs) are not packet loss. The PCAP showed zero retransmissions while the monitor still saw gaps, so the two have to be reported separately.',
      'A competition demo needs a pre-flight check. I wrote one that validates dependencies, CSV schemas and configuration offline before the device goes on stage.',
    ],
    links: [
      { label: 'menawar-scada repository', href: 'https://github.com/YousefMO17/menawar-scada' },
      { label: 'Sanitized PCAP evidence', href: 'https://github.com/YousefMO17/menawar-scada/blob/main/PCAP_EVIDENCE.md' },
      { label: 'Team model training code', href: 'https://github.com/mustafaemad2065-code/Solar-PV-AI-Diagnostic' },
    ],
    gallery: 'ieee',
    diagram: {
      mode: 'implemented', caption: 'MENAWAR data flow, as built',
      nodes: [
        { id: 's', label: 'Sensors', sub: 'V · I · dust · UV', x: 90, y: 230, detail: 'INA219 power sensing, a Sharp dust sensor and light/UV readings on the tracker.' },
        { id: 'e', label: 'ESP32-S3', sub: 'firmware · servos', x: 270, y: 230, detail: 'Edge controller that drives the two tracking servos and publishes eight telemetry fields every ~16 seconds.' },
        { id: 't', label: 'ThingSpeak', sub: 'IoT channel', x: 480, y: 130, detail: 'Cloud channel receiving the telemetry. The 24 h PCAP measured 5,400 updates, all 200 OK.' },
        { id: 'f', label: 'Firebase', sub: 'readings · network logs', x: 480, y: 330, detail: 'Stores sensor readings and the network monitor’s outage and recovery events.' },
        { id: 'a', label: 'AI dashboard', sub: 'team · Random Forest', x: 720, y: 70, detail: 'Fault-classification model and dashboard owned by teammates.' },
        { id: 'd', label: 'SCADA dashboard', sub: 'Streamlit · mine', x: 720, y: 200, detail: 'My Streamlit panel: live PV values, battery state, dust ratio, CSV logging with schema checks.' },
        { id: 'm', label: 'Network monitor', sub: 'Python · mine', x: 720, y: 340, detail: 'Polls ThingSpeak, measures RTT and data freshness, detects entry-ID gaps and logs recovery.' },
        { id: 'w', label: 'Wireshark', sub: '24 h PCAP', x: 910, y: 340, detail: 'Packet capture used to validate the link and to find the clear-text API key.' },
      ],
      edges: [['s', 'e'], ['e', 't', 'HTTP · 16 s'], ['e', 'f'], ['t', 'a'], ['t', 'd'], ['m', 't', 'poll'], ['m', 'f'], ['w', 'm']],
    },
  },
  {
    id: 'DEVSECOPS', tier: 'team', slug: 'secure-cloud-native-devsecops-platform', featured: true, published: true,
    title: 'Secure Cloud-Native DevSecOps Platform',
    subtitle: 'End-to-end GitLab pipeline to Amazon EKS with SonarQube and Trivy security gates',
    category: 'Cloud Security', tags: ['Cloud Security', 'Cloud Infrastructure'],
    status: 'completed', evidence: 'cv',
    date: '2026', role: 'Guided capstone, DolfinED Cloud & DevOps training',
    tech: ['AWS', 'Amazon EKS', 'Terraform', 'GitLab CI/CD', 'SonarQube', 'Docker', 'Docker Hub', 'Trivy', 'Kubernetes', 'AWS Load Balancer Controller', 'Prometheus', 'Grafana', 'Alertmanager', 'Node.js'],
    art: 'pipeline',
    summary: 'A complete DevSecOps path for a small Node.js web app: unit tests, a SonarQube quality gate, a Docker image pushed to Docker Hub, a Trivy gate that stops HIGH and CRITICAL vulnerabilities, Terraform-built Amazon EKS, and Prometheus, Grafana and Alertmanager watching the result.',
    problem: 'A pipeline that ships fast but checks nothing moves vulnerabilities to production just as fast. The point of this capstone was to make security part of the path itself: code quality, image scanning and health checks all sit between a commit and the cluster.',
    contribution: [
      'Built the Node.js app with /healthz and /metrics endpoints, and unit tests for routing, path-traversal protection and the metrics endpoint.',
      'Wrote the .gitlab-ci.yml: tests, SonarQube analysis, Docker build tagged with the pipeline IID, push to Docker Hub, Trivy scan, deploy to EKS.',
      'Provisioned the AWS side with Terraform: VPC, public subnets, internet gateway, route table, IAM roles, the EKS cluster and a managed node group.',
      'Wrote the Kubernetes manifests (Deployment, Service, Ingress, ServiceMonitor) and installed the AWS Load Balancer Controller.',
      'Installed Prometheus, Grafana and Alertmanager; alert rules send email when traffic rises, using a Kubernetes Secret for the mail credentials.',
    ],
    security: [
      'SonarQube quality gate for bugs, code smells and security hotspots.',
      'Trivy gate: the pipeline fails on any HIGH or CRITICAL image vulnerability, so the image never reaches the cluster.',
      'Unit test for path-traversal protection on the web server.',
      'Kubernetes health checks against /healthz; mail credentials kept in a Kubernetes Secret, not in the repository.',
    ],
    architecture: 'A push to GitLab runs the pipeline: unit tests, then SonarQube, then a Docker build pushed to Docker Hub. Trivy scans that image and blocks the deploy on HIGH or CRITICAL findings. Terraform owns the AWS network and the EKS cluster; the app runs there behind an ALB created by the AWS Load Balancer Controller. Prometheus scrapes /metrics through a ServiceMonitor, Grafana draws the dashboards and Alertmanager sends email alerts.',
    scope: 'Scope follows the DolfinED end-to-end DevSecOps project brief that I completed as part of the training. The repository and screenshots are not public, so this case study has no links.',
    links: [],
    diagram: {
      mode: 'implemented', caption: 'Pipeline and platform as built in the capstone (diagram drawn for this site)',
      nodes: [
        { id: 'r', label: 'GitLab', sub: '.gitlab-ci.yml', x: 90, y: 110, detail: 'Source control and CI/CD. Every push runs the pipeline.' },
        { id: 't', label: 'Unit tests', sub: 'routes · traversal', x: 270, y: 110, detail: 'First quality gate: routing, path-traversal protection and the metrics endpoint.' },
        { id: 'q', label: 'SonarQube', sub: 'quality gate', x: 450, y: 110, detail: 'Static analysis for bugs, code smells and security hotspots.' },
        { id: 'b', label: 'Docker build', sub: '→ Docker Hub', x: 630, y: 110, detail: 'Image built in CI and tagged with CI_PIPELINE_IID, then pushed to Docker Hub.' },
        { id: 's', label: 'Trivy', sub: 'blocks HIGH · CRIT', x: 830, y: 110, detail: 'Image vulnerability scan. Any HIGH or CRITICAL finding fails the pipeline before deployment.' },
        { id: 'tf', label: 'Terraform', sub: 'VPC · IAM · EKS', x: 150, y: 330, detail: 'Infrastructure as code: VPC, public subnets, internet gateway, route table, IAM roles, EKS cluster and managed node group.' },
        { id: 'k', label: 'Amazon EKS', sub: 'Deployment · Service', x: 450, y: 330, detail: 'The app runs as a Kubernetes Deployment with health checks on /healthz.' },
        { id: 'alb', label: 'ALB Ingress', sub: 'LB Controller', x: 450, y: 420, detail: 'The AWS Load Balancer Controller turns the Ingress into an Application Load Balancer.' },
        { id: 'p', label: 'Prometheus', sub: 'ServiceMonitor', x: 680, y: 290, detail: 'Scrapes the app’s /metrics endpoint through a ServiceMonitor.' },
        { id: 'g', label: 'Grafana', sub: 'dashboards', x: 880, y: 250, detail: 'Dashboards for traffic and health.' },
        { id: 'a', label: 'Alertmanager', sub: 'email alerts', x: 880, y: 380, detail: 'Sends email when traffic rises above the alert rule threshold.' },
      ],
      edges: [['r', 't'], ['t', 'q'], ['q', 'b'], ['b', 's'], ['s', 'k', 'deploy if clean'], ['tf', 'k', 'provisions'], ['k', 'alb'], ['k', 'p'], ['p', 'g'], ['p', 'a']],
    },
  },
  {
    id: 'TRAFFIC', tier: 'team', slug: 'intelligent-traffic-management-dashboard', featured: true, published: true,
    title: 'Intelligent Traffic Management Dashboard',
    subtitle: 'DEPI DevOps capstone: a containerized IoT traffic platform on AWS',
    category: 'Cloud Infrastructure', tags: ['Cloud Infrastructure', 'Cloud Security', 'IoT & Embedded Systems'],
    status: 'completed', evidence: 'verified',
    date: '2026', role: 'Team member, DEPI DevOps track capstone',
    team: 'Five-person DEPI team: Lama Ossama, Mariam Yasser, Nouran Atef, Mohamed Ossama, Youssef Mustafa.',
    tech: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'Trivy', 'Flask', 'Nginx', 'Prometheus', 'Grafana'],
    cover: { src: '/images/projects/traffic-app', widths: [640, 1280], alt: 'Traffic dashboard web page showing total records, vehicle counts and four congestion levels' },
    summary: 'A traffic-monitoring platform that collects simulated IoT sensor data and shows congestion, peak times and incidents in Grafana. The team deployed it on AWS with Terraform, Docker and Kubernetes behind Nginx, with a GitHub Actions pipeline that runs Trivy scans.',
    problem: 'Turn a simple Flask data app into something deployable and observable: infrastructure as code, containers, an automated pipeline with a security scan, and monitoring.',
    contribution: [
      'Worked on the infrastructure and delivery side: Terraform on AWS, containerization and the GitHub Actions pipeline with Trivy scanning.',
      'Monitored the Flask and Nginx stack with Prometheus and Grafana.',
    ],
    architecture: 'Simulated sensors feed a Flask application behind an Nginx reverse proxy. Services run in Docker and Kubernetes on AWS resources created by Terraform. GitHub Actions builds, scans with Trivy and deploys; Prometheus and Grafana monitor the stack.',
    links: [
      { label: 'Team repository', href: 'https://github.com/Lama-Ossama/-Intelligent-Traffic-Management-Dashboard' },
    ],
    screens: [
      { src: '/images/projects/traffic-architecture', alt: 'Architecture diagram of the traffic platform drawn by the team', caption: 'Team architecture diagram' },
      { src: '/images/projects/traffic-app', alt: 'Traffic dashboard web page showing total records, vehicle counts, congestion levels and recent records', caption: 'Application dashboard' },
      { src: '/images/projects/traffic-pipeline', alt: 'GitHub Actions list of successful CI/CD runs for the team repository', caption: 'GitHub Actions pipeline runs' },
      { src: '/images/projects/traffic-docker', alt: 'Docker Desktop listing the dashboard, collector, Jenkins, Grafana and Prometheus containers', caption: 'Containers in Docker Desktop' },
      { src: '/images/projects/traffic-pods', alt: 'Terminal output of kubectl get pods: the dashboard and Nginx pods run, the collector pod is restarting', caption: 'Pods in a local cluster, taken while the collector was still failing' },
    ],
    diagram: {
      mode: 'implemented', caption: 'Platform flow (simplified from the team diagram)',
      nodes: [
        { id: 'i', label: 'IoT sensors', sub: 'simulated', x: 90, y: 230, detail: 'Simulated traffic sensors generate readings.' },
        { id: 'n', label: 'Nginx', sub: 'reverse proxy', x: 270, y: 230, detail: 'Fronts the Flask application.' },
        { id: 'f', label: 'Flask app', sub: 'Docker · Kubernetes', x: 460, y: 230, detail: 'Containerized application running on Kubernetes.' },
        { id: 'a', label: 'AWS', sub: 'Terraform', x: 460, y: 390, detail: 'Infrastructure provisioned with Terraform.' },
        { id: 'c', label: 'GitHub Actions', sub: 'build · Trivy · deploy', x: 460, y: 70, detail: 'CI/CD pipeline with a Trivy vulnerability scan.' },
        { id: 'p', label: 'Prometheus', sub: 'metrics', x: 700, y: 230, detail: 'Scrapes Flask and Nginx metrics.' },
        { id: 'g', label: 'Grafana', sub: 'dashboards', x: 900, y: 230, detail: 'Congestion, peak times, incidents and service health.' },
      ],
      edges: [['i', 'n'], ['n', 'f'], ['c', 'f', 'deploy'], ['a', 'f'], ['f', 'p'], ['p', 'g']],
    },
  },
  {
    id: 'REDPLANET', tier: 'team', slug: 'red-planet-lab', featured: true, published: true,
    title: 'Red Planet Lab',
    subtitle: 'NASA Space Apps Challenge 2026: Mars exploration route planning',
    category: 'Cloud Infrastructure', tags: ['Cloud Infrastructure', 'AI & Machine Learning'],
    status: 'completed', evidence: 'verified',
    date: 'Nov 14–15, 2026', result: 'Galactic Problem Solver participation certificate',
    role: 'Team member: backend architecture, deployment and integration',
    team: 'Five-person team. Teammates are not named here until they approve it.',
    tech: ['Python', 'FastAPI', 'REST APIs', 'A* search', 'React', 'Vercel', 'PythonAnywhere'],
    cover: { src: '/images/competitions/nasa/red-planet-lab-interface', widths: [640, 1280], alt: 'Red Planet Lab web interface showing a Mars globe and a Jezero Crater sector panel' },
    summary: 'A decision-support tool that fuses NASA orbital data for a chosen Mars region and compares explainable exploration routes by terrain risk and scientific interest. The backend plans routes with A* search over MOLA elevation data.',
    problem: 'Mission planners need to compare routes across terrain they can only see from orbit. The challenge was to retrieve, validate and fuse public datasets and turn them into routes a person can reason about.',
    contribution: [
      'Contributed to the architecture of the Python/FastAPI backend that serves A* route planning over NASA MOLA elevation data.',
      'Contributed to deployment and integration (Vercel frontend, PythonAnywhere backend).',
    ],
    results: [
      { k: '71', v: 'Passing backend tests (team-reported)' },
      { k: '~338 ms', v: 'Average warm response, local dev benchmark (team-reported)' },
    ],
    resultsNote: 'Both numbers were reported by the team for a local development setup, as stated on the CV.',
    links: [
      { label: 'Team repository', href: 'https://github.com/M07ammed2004/red-planet-lab' },
    ],
    gallery: 'nasa',
    diagram: {
      mode: 'implemented', caption: 'Request flow',
      nodes: [
        { id: 'u', label: 'Browser', sub: 'React UI · Vercel', x: 100, y: 230, detail: 'User selects a Mars region and compares routes.' },
        { id: 'api', label: 'FastAPI', sub: 'REST · PythonAnywhere', x: 330, y: 230, detail: 'Backend API with validation and health endpoints.' },
        { id: 'd', label: 'Data layer', sub: 'raw · processed · cache', x: 560, y: 110, detail: 'Partitioned local cache of retrieved orbital datasets.' },
        { id: 'm', label: 'MOLA elevation', sub: 'NASA dataset', x: 800, y: 110, detail: 'Mars Orbiter Laser Altimeter terrain data.' },
        { id: 'a', label: 'A* planner', sub: 'risk · interest', x: 560, y: 350, detail: 'Computes routes weighted by terrain risk and scientific interest.' },
      ],
      edges: [['u', 'api'], ['api', 'd'], ['d', 'm', 'fetch'], ['api', 'a'], ['a', 'd']],
    },
  },
  {
    id: 'SIGTRAP', tier: 'small', slug: '5g-signaling-trap', featured: false, published: true,
    title: '5G Signaling Trap',
    subtitle: 'DIAMETER honeypot that fingerprints signaling probes in a lab',
    category: 'Telecommunications', tags: ['Telecommunications', 'Cybersecurity'],
    status: 'completed', evidence: 'verified', date: '2026', role: 'Solo project',
    tech: ['Python', 'Sockets', 'Threads', 'DIAMETER', 'Docker Compose'],
    art: 'signal',
    summary: 'A lab honeypot that listens on the standard DIAMETER port (3868), answers with a crafted Capabilities-Exchange-Answer header so a probe keeps talking, and logs a fingerprint of each attempt as JSON. A second container analyses the collected intelligence.',
    contribution: [
      'Wrote the threaded trap server, the fake DIAMETER response and the JSON intelligence log.',
      'Packaged the trap and the analyser as two services on an isolated Docker network.',
    ],
    scope: 'Built and tested only in my own lab environment. It does not connect to any operator network.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/5g-signaling-trap' }],
  },
  {
    id: 'TARPIT', tier: 'small', slug: '5g-honeypot-tarpit', featured: false, published: true,
    title: '5G Core Honeypot & TCP Tarpit',
    subtitle: 'Deception lab that slows automated scanners',
    category: 'Cybersecurity', tags: ['Cybersecurity', 'Telecommunications'],
    status: 'completed', evidence: 'verified', date: '2026', role: 'Solo project',
    tech: ['Python', 'TCP sockets', 'Docker'],
    art: 'signal',
    summary: 'Listens on TCP 2222, shows a fake 5G core router banner, logs the password an intruder tries, then holds the session open and drips data every ten seconds to tie up automated tools.',
    lessons: [
      'Any connection to a fake service is suspicious by definition, which makes deception a cheap detection signal.',
      'The current loop handles one intruder at a time; an asyncio version and JSON logs shipped to a SIEM are the documented next steps.',
    ],
    scope: 'For authorized lab environments only.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/5G-Honeypot-Tarpit' }],
  },
  {
    id: 'CLOUDLABS', tier: 'small', slug: 'cloud-devops-learning-labs', featured: false, published: true,
    title: 'Cloud & DevOps Learning Labs',
    subtitle: 'Public engineering notebook: Python automation, Linux and AWS',
    category: 'Cloud Infrastructure', tags: ['Cloud Infrastructure'],
    status: 'learning', evidence: 'verified', date: 'Oct 2026 – present', role: 'Solo',
    tech: ['Python', 'Linux', 'Git', 'AWS'],
    art: 'grid',
    summary: 'Small reproducible labs, each on its own branch and pull request. Python labs 10–31 cover monitoring thresholds, multi-server checks, per-environment configuration and inventory validation; the Linux track starts with server investigation.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/Cloud_DevOps_Learning' }],
  },

  // ───────────────────────── University work in development ─────────────────────────
  {
    id: 'SMARTROOM', tier: 'small', slug: 'smart-room', featured: false, published: true,
    title: 'Smart Room Automation & Energy Management',
    subtitle: 'Occupancy-aware lighting and climate monitoring · university project',
    category: 'IoT & Embedded Systems', tags: ['IoT & Embedded Systems', 'Academic Engineering'],
    status: 'in-development', evidence: 'requires-verification', date: '2026–2027',
    role: 'University project',
    tech: ['Microcontroller', 'PIR', 'LD2410', 'LDR', 'DHT', 'KiCad', 'Wokwi'],
    art: 'room',
    summary: 'A small room model that switches lighting based on motion and human presence, measures ambient light, temperature and humidity, and supports a configurable timeout and manual control.',
    contribution: [
      'Sensor integration and control logic, simulated in Wokwi.',
      'Circuit board design in KiCad, still in progress.',
    ],
    statusNote: 'Only the Wokwi simulation is public. The circuit board, the assembly and any hardware test are not shown as done until there are photos and results.',
    links: [{ label: 'Wokwi simulation', href: 'https://wokwi.com/projects/480886383428948993' }],
    diagram: {
      mode: 'simulated', caption: 'Control logic as simulated in Wokwi',
      nodes: [
        { id: 'p', label: 'PIR', sub: 'motion', x: 100, y: 90, detail: 'Detects movement entering the room.' },
        { id: 'l', label: 'LD2410', sub: 'presence', x: 100, y: 200, detail: 'mmWave sensor that detects a still person, so lights stay on.' },
        { id: 'r', label: 'LDR', sub: 'ambient light', x: 100, y: 310, detail: 'Skips switching on when daylight is enough.' },
        { id: 'h', label: 'DHT', sub: 'temp · humidity', x: 100, y: 410, detail: 'Environmental monitoring.' },
        { id: 'c', label: 'Controller', sub: 'occupancy logic · timeout', x: 450, y: 250, detail: 'Combines motion, presence and light with a configurable timeout and a manual override.' },
        { id: 'o', label: 'LED lighting', sub: 'output', x: 800, y: 170, detail: 'Room lighting.' },
        { id: 'b', label: 'Buzzer', sub: 'alerts', x: 800, y: 330, detail: 'Audible alerts.' },
      ],
      edges: [['p', 'c'], ['l', 'c'], ['r', 'c'], ['h', 'c'], ['c', 'o'], ['c', 'b']],
    },
  },

  // ───────────────────────── Academic archive ─────────────────────────
  {
    id: 'WEATHER', tier: 'small', slug: 'cairo-weather-prediction', featured: false, published: true,
    title: 'Cairo Weather Prediction',
    subtitle: 'Regression model with time-series validation and a Streamlit viewer',
    category: 'AI & Machine Learning', tags: ['AI & Machine Learning', 'Academic Engineering'],
    status: 'archived', evidence: 'verified', date: '2026', role: 'Academic project',
    tech: ['Python', 'pandas', 'scikit-learn', 'Streamlit', 'Docker'],
    art: 'grid',
    summary: 'Gradient-boosting regression on Cairo weather history with engineered date features, time-series cross-validation and grid search, wrapped in a small Streamlit app.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/NEURO-PROJECT' }],
  },
  {
    id: 'KPIWATCH', tier: 'small', slug: 'telecom-kpi-watchdog', featured: false, published: true,
    title: 'Telecom KPI Watchdog',
    subtitle: 'Threshold alerts for call-drop and handover KPIs',
    category: 'Telecommunications', tags: ['Telecommunications'],
    status: 'archived', evidence: 'verified', date: '2026', role: 'Solo',
    tech: ['Python', 'CSV', 'Docker'],
    art: 'signal',
    summary: 'Reads per-cell KPI data and logs alerts when call-drop rate rises above 2% or handover success drops below 95%.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/telecom-kpi-watchdog' }],
  },
  {
    id: 'OHLFAULT', tier: 'small', slug: 'overhead-line-fault', featured: false, published: true,
    title: 'Overhead Line Fault Simulation',
    subtitle: 'Transmission-line fault detection in Proteus',
    category: 'Academic Engineering', tags: ['Academic Engineering'],
    status: 'archived', evidence: 'verified', date: '2026', role: 'Academic project',
    tech: ['Proteus'], art: 'grid',
    summary: 'A Proteus simulation of fault detection on an overhead transmission line.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/Overhead-Line-Fault' }],
  },
  {
    id: 'ELEVATOR', tier: 'small', slug: 'elevator-control-system', featured: false, published: true,
    title: 'Elevator Control System',
    subtitle: 'Digital control design simulated in Proteus',
    category: 'Academic Engineering', tags: ['Academic Engineering'],
    status: 'archived', evidence: 'verified', date: '2026', role: 'Academic project',
    tech: ['Proteus', 'Embedded C'], art: 'grid',
    summary: 'An elevator controller with its firmware and a Proteus simulation of the cabin logic.',
    links: [{ label: 'Repository', href: 'https://github.com/YousefMO17/Elevator-Control-System' }],
  },

  // ───────────────────────── Hidden until verified ─────────────────────────
  {
    id: 'HARRIS', tier: 'small', slug: 'harris-fraud-detection-siem', featured: false, published: false,
    title: 'Harris — Real-Time Banking Fraud Detection SIEM',
    status: 'archived', evidence: 'requires-verification', category: 'SOC & Detection', tags: ['SOC & Detection'],
    tech: ['Python', 'Flask', 'Docker', 'Splunk'],
    summary: 'On the previous site but not on the current CV and no public repository was found. Hidden until a repository or write-up confirms the scope.',
  },
  {
    id: '5GCORE', tier: 'small', slug: '5g-core-health-monitor', featured: false, published: false,
    title: '5G Core Health Monitor',
    status: 'archived', evidence: 'requires-verification', category: 'Telecommunications', tags: ['Telecommunications'],
    tech: ['Prometheus', 'Grafana'],
    summary: 'On the previous site, but the linked repository is empty. Hidden until code or screenshots are published.',
  },
  {
    id: 'ANIMALS', tier: 'small', slug: 'animal-image-classification', featured: false, published: false,
    title: 'Multi-Class Animal Image Classification',
    status: 'in-development', evidence: 'requires-verification', category: 'AI & Machine Learning', tags: ['AI & Machine Learning'],
    tech: ['Python', 'Transfer learning'],
    summary: 'Four classes (Canidae, Felidae, Aves, Equidae). Hidden until the implementation and measured results are available.',
  },
];
