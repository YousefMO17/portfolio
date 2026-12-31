// InfraMind is NOT a project. It is the monitoring, observability and automation capability that the four
// flagship projects are meant to share. What each project has today and what is still design lives in that
// project's own file, under `inframind: { now, next }`.
export const inframind = {
  title: 'InfraMind', subtitle: 'One operations layer for every project',
  summary: 'InfraMind is not a fifth project. It is the name I use for the monitoring, logging, alerting and automation that my projects should share, so that each new system is observable from its first day instead of at the end.',
  status: 'Vaultora already has health checks, structured logs and a worker heartbeat of its own. The shared layer that would connect the projects is still a design.',
  capabilities: [
    { t: 'Metrics', d: 'Numbers over time from every service.' }, { t: 'Logging', d: 'Structured events that can be searched by request.' },
    { t: 'Service health', d: 'Checks that prove a service works, not only that it runs.' }, { t: 'Alerting', d: 'A message when a person needs to act.' },
    { t: 'Infrastructure visibility', d: 'Hosts, containers and networks in one view.' }, { t: 'Automation', d: 'Known problems with a scripted response.' },
    { t: 'Operational reliability', d: 'Written targets, tested failures and lessons learned.' },
  ],
  diagram: {
    mode: 'proposed', caption: 'How the shared layer is meant to connect the projects. The links are design, not running integrations',
    nodes: [
      { id: 'v', label: 'Vaultora', sub: 'health · logs exist', x: 110, y: 80, state: 'implemented', detail: 'Has its own health endpoints, structured logs and worker heartbeat today. It does not export metrics yet.' },
      { id: 'p', label: 'PulseLink', sub: 'planned', x: 110, y: 185, detail: 'Would report connections, delivery latency and queue depth.' },
      { id: 'n', label: 'NexaTel', sub: 'planned', x: 110, y: 290, detail: 'Would report registration success and network function health.' },
      { id: 's', label: 'StratoCore', sub: 'planned', x: 110, y: 395, detail: 'Would report host, guest and storage health.' },
      { id: 'm', label: 'Metrics', sub: 'Prometheus', x: 420, y: 130, detail: 'Would collect metrics from every project.' },
      { id: 'l', label: 'Logs', sub: 'central store', x: 420, y: 340, detail: 'Would gather structured logs in one place. The tool is not chosen yet.' },
      { id: 'g', label: 'Dashboards', sub: 'Grafana', x: 680, y: 130, detail: 'Would show the health of all projects side by side.' },
      { id: 'a', label: 'Alerts', sub: 'Alertmanager', x: 680, y: 340, detail: 'Would notify when a target is missed.' },
      { id: 'r', label: 'Automation', sub: 'scripted response', x: 890, y: 235, detail: 'Would run a known fix and record what it did.' },
    ],
    edges: [['v', 'm'], ['p', 'm'], ['n', 'm'], ['s', 'm'], ['v', 'l'], ['p', 'l'], ['n', 'l'], ['s', 'l'], ['m', 'g'], ['m', 'a'], ['l', 'a'], ['a', 'r']],
  },
};
