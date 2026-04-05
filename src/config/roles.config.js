// ─── ROLES CONFIGURATION ─────────────────────────────────────────────
// Add / remove roles, change access permissions here

export const ROLES = [
  {
    id: 'exec',
    label: 'Executive',
    icon: '📊',
    desc: 'Command centre metrics and SLA overview only',
    color: '#22c55e',
    access: ['cmd', 'reports'],
  },
  {
    id: 'aiops',
    label: 'Rapid Response Team (SRE)',
    icon: '⚡',
    desc: 'Full access — agents, topology, workflows, knowledge base, AI chat',
    color: '#8b5cf6',
    access: ['cmd', 'glass', 'inc', 'topo', 'agents', 'wf', 'reports'],
  },
  {
    id: 'noc',
    label: 'L2/L3 Engineer',
    icon: '🖥',
    desc: 'Monitor incidents, trigger healthchecks, view dashboards',
    color: '#3b82f6',
    access: ['cmd', 'glass', 'inc'],
  },
];

export const NAV_ITEMS = [
  { id: 'cmd', icon: '⊡', label: 'Dashboards', acc: 'cmd' },
  { id: 'glass', icon: '⊞', label: 'Single Pane', acc: 'glass' },
  { id: 'topo', icon: '◉', label: 'Topology', acc: 'topo' },
  { id: 'inc', icon: '⚠', label: 'Incidents', acc: 'inc' },
  { id: 'wf', icon: '⟳', label: 'Workflows', acc: 'wf' },
  { id: 'agents', icon: '◈', label: 'Agents & KB', acc: 'agents' },
  { id: 'reports', icon: '↓', label: 'Reports', acc: 'reports' },
];
