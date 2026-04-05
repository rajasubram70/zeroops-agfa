// ─── METRICS & CHART DATA ─────────────────────────────────────────────
export const MTTR_DATA = [
  { month: 'Oct', manual: 142, ai: 142 },
  { month: 'Nov', manual: 138, ai: 95 },
  { month: 'Dec', manual: 145, ai: 72 },
  { month: 'Jan', manual: 140, ai: 58 },
  { month: 'Feb', manual: 136, ai: 41 },
  { month: 'Mar', manual: 134, ai: 28 },
];

export const SLA_DATA = [
  { chain: 'Wafer Fab', P1: 92, P2: 93, P3: 95 },
  { chain: 'Assembly', P1: 88, P2: 91, P3: 99 },
  { chain: 'Supply', P1: 100, P2: 100, P3: 100 },
  { chain: 'Quality', P1: 78, P2: 84, P3: 98 },
  { chain: 'Delivery', P1: 100, P2: 100, P3: 100 },
];

export const INIT_FEED = [
  {
    ts: '03:41:22',
    agent: 'Alert Correlator',
    action: 'Suppressed 34 duplicate OOM alerts → 2 unique signals',
    t: 'info',
  },
  {
    ts: '03:40:18',
    agent: 'Log Analyzer',
    action: 'Ingested 124,891 log entries across 11 applications',
    t: 'info',
  },
  {
    ts: '03:38:55',
    agent: 'RCA Engine',
    action: 'Causal chain analysis complete — INC0001843 conf 88%',
    t: 'success',
  },
  {
    ts: '03:35:02',
    agent: 'Remediation Agent',
    action: 'AWAITING APPROVAL: pod restart qa-lims-prod-02',
    t: 'warn',
  },
  {
    ts: '03:32:44',
    agent: 'Capacity Planner',
    action: 'Wafer Fab memory headroom: 6h to critical at leak rate',
    t: 'warn',
  },
  {
    ts: '03:28:11',
    agent: 'Change Validator',
    action: 'CHG0004429 approved — risk score 12/100 LOW',
    t: 'success',
  },
];

export const AUDIT_DATA = [
  {
    ts: '03:41:22',
    agent: 'Alert Correlator',
    action: 'Suppressed 34 duplicates',
    target: 'INC0001847',
    out: 'SUCCESS',
    dur: '0.6s',
    auth: 'Auto',
  },
  {
    ts: '03:40:44',
    agent: 'Log Analyzer',
    action: 'Anomaly sweep — 3 signals',
    target: 'All infra',
    out: 'SUCCESS',
    dur: '4.1s',
    auth: 'Scheduled',
  },
  {
    ts: '03:38:55',
    agent: 'RCA Engine',
    action: 'Causal chain inference',
    target: 'INC0001843',
    out: 'SUCCESS',
    dur: '11.2s',
    auth: 'Auto',
  },
  {
    ts: '03:35:02',
    agent: 'Remediation Agent',
    action: 'Pod restart (MEDIUM risk)',
    target: 'qa-lims-prod-02',
    out: 'PENDING',
    dur: '—',
    auth: 'HiTL',
  },
  {
    ts: '03:28:11',
    agent: 'Change Validator',
    action: 'Change risk assessment',
    target: 'CHG0004429',
    out: 'APPROVED',
    dur: '5.8s',
    auth: 'Auto',
  },
  {
    ts: '02:14:38',
    agent: 'Remediation Agent',
    action: 'Rolling restart + heap patch',
    target: 'fab-mes-prod-01',
    out: 'SUCCESS',
    dur: '28.4s',
    auth: 'Auto',
  },
  {
    ts: '01:52:10',
    agent: 'Log Analyzer',
    action: 'GC pause pattern detected',
    target: 'qa-lims-prod-02',
    out: 'SUCCESS',
    dur: '3.9s',
    auth: 'Scheduled',
  },
  {
    ts: '00:32:55',
    agent: 'RCA Engine',
    action: 'WAL accumulation root cause',
    target: 'fab-scada-db-01',
    out: 'SUCCESS',
    dur: '14.7s',
    auth: 'Auto',
  },
];

// AIOps log stream — played back during healthcheck animation
export const AIOPS_STEPS = [
  { d: 400, msg: '[AIOps] Initializing analysis pipeline...', t: 'info' },
  {
    d: 900,
    msg: '[Log Analyzer] Ingesting 847,293 log entries from last 2 hours...',
    t: 'info',
  },
  {
    d: 1600,
    msg: '[Log Analyzer] 23 ERROR-level events detected. Clustering semantically...',
    t: 'warn',
  },
  {
    d: 2300,
    msg: '[Alert Correlator] Suppressed 18 duplicate alerts. Net: 5 unique signals.',
    t: 'info',
  },
  {
    d: 3100,
    msg: '[RCA Engine] Traversing dependency graph from impacted component...',
    t: 'info',
  },
  {
    d: 3900,
    msg: '[RCA Engine] ⚠ ROOT CAUSE: JVM heap exhaustion — EtchRecipeProcessor.java:847 — 94% confidence',
    t: 'warn',
  },
  {
    d: 4700,
    msg: '[RCA Engine] Object refs not released post recipe execution. ~120MB/cycle.',
    t: 'warn',
  },
  {
    d: 5500,
    msg: '[Remediation Agent] Queuing remediation actions...',
    t: 'info',
  },
  {
    d: 6200,
    msg: '[Remediation Agent] Rolling restart pods (0/3)...',
    t: 'info',
  },
  {
    d: 7000,
    msg: '[Remediation Agent] ✓ Pod restarted. Heap: 12% (healthy)',
    t: 'success',
  },
  {
    d: 7700,
    msg: '[Remediation Agent] Applying JVM config patch (-Xmx8g → 12g)...',
    t: 'info',
  },
  {
    d: 8400,
    msg: '[Remediation Agent] Updating ServiceNow incident...',
    t: 'info',
  },
  {
    d: 9100,
    msg: '[Remediation Agent] ✓ All actions completed.',
    t: 'success',
  },
  {
    d: 9800,
    msg: '[AIOps] Post-remediation: component health → 🟢 GREEN (94%)',
    t: 'success',
  },
  {
    d: 10400,
    msg: '[AIOps] Incident auto-resolved. MTTR: 10.4 seconds via AI automation.',
    t: 'success',
  },
];

// Workflow simulation steps for WorkflowView
export const SIM_STEPS = [
  {
    id: 'detect',
    label: 'Detect',
    icon: '👁',
    type: 'auto',
    agent: 'Prometheus / Alert Manager',
    duration: 1800,
    events: [
      {
        t: 200,
        msg: '[Prometheus] Alert fired: MES_HighHeapUtilization — heap 97.3%',
        kind: 'warn',
      },
      {
        t: 700,
        msg: '[Prometheus] Alert fired: MES_OOMKillDetected — pod restart count: 3',
        kind: 'warn',
      },
      {
        t: 1200,
        msg: '[Alert Manager] 2 alerts routed to ZeroOps intake',
        kind: 'info',
      },
      {
        t: 1600,
        msg: '[Alert Manager] Severity: CRITICAL — P1 threshold breached',
        kind: 'warn',
      },
    ],
    summary: '2 alerts ingested · P1 threshold breached · Incident created',
    metric: { label: 'Alerts Fired', value: '2 critical' },
  },

  {
    id: 'correlate',
    label: 'Correlate',
    icon: '🔗',
    type: 'auto',
    agent: 'Alert Correlator (Mistral-Large)',
    duration: 2200,
    events: [
      {
        t: 200,
        msg: '[Alert Correlator] Scanning alert stream for related signals...',
        kind: 'info',
      },
      {
        t: 600,
        msg: '[Alert Correlator] Matched 34 duplicate alerts to same root signal',
        kind: 'info',
      },
      {
        t: 1000,
        msg: '[Alert Correlator] Suppressed 33 duplicates — noise reduction: 97.1%',
        kind: 'success',
      },
      {
        t: 1400,
        msg: '[Alert Correlator] Topology context: fab-mes-prod-01 → Wafer Fab → Line 3',
        kind: 'info',
      },
      {
        t: 1900,
        msg: '[Alert Correlator] INC0001847 created and enriched',
        kind: 'success',
      },
    ],
    summary: '34 raw alerts → 1 enriched incident · 97.1% noise suppressed',
    metric: { label: 'Noise Reduced', value: '97.1%' },
  },

  {
    id: 'rca',
    label: 'RCA',
    icon: '🔍',
    type: 'auto',
    agent: 'RCA Engine (Claude-3.5-Sonnet)',
    duration: 3500,
    events: [
      {
        t: 200,
        msg: '[RCA Engine] Loading topology graph: 5 chains, 11 apps, 22 infra nodes',
        kind: 'info',
      },
      {
        t: 600,
        msg: '[RCA Engine] Ingesting 847,293 log entries from last 2h...',
        kind: 'info',
      },
      {
        t: 1100,
        msg: '[RCA Engine] Correlating: heap metrics + GC logs + pod restart events...',
        kind: 'info',
      },
      {
        t: 1600,
        msg: '[RCA Engine] ⚠ Semantic cluster: 23 OOM events in EtchRecipeProcessor',
        kind: 'warn',
      },
      {
        t: 2100,
        msg: '[RCA Engine] Causal chain: EtchRecipeProcessor.java:847 → Heap 98.7% → GC overhead → OOM Kill',
        kind: 'warn',
      },
      {
        t: 2700,
        msg: '[RCA Engine] Similar incident: INC0001203 (96% sim) — heap resize resolved in 12 min',
        kind: 'info',
      },
      {
        t: 3100,
        msg: '[RCA Engine] ROOT CAUSE CONFIRMED: JVM heap exhaustion — object leak',
        kind: 'warn',
      },
      {
        t: 3400,
        msg: '[RCA Engine] Confidence: 94% · Runbook generated',
        kind: 'success',
      },
    ],
    summary:
      'Root cause confirmed: JVM heap exhaustion · 94% confidence · Runbook ready',
    metric: { label: 'RCA Confidence', value: '94%' },
  },

  {
    id: 'approve',
    label: 'Approve',
    icon: '🤔',
    type: 'hitl',
    agent: 'NOC Operator / Auto-timeout',
    duration: null,
    events: [
      {
        t: 0,
        msg: '[Workflow] PAUSE — Human-in-Loop checkpoint reached',
        kind: 'warn',
      },
      {
        t: 200,
        msg: '[HiTL] Notifying NOC: Slack #p1-incidents + PagerDuty',
        kind: 'info',
      },
      {
        t: 500,
        msg: '[HiTL] Remediation plan ready for review:',
        kind: 'info',
      },
      {
        t: 700,
        msg: '  Step 1 (LOW)   — Capture JVM heap dump [Auto]',
        kind: 'info',
      },
      {
        t: 900,
        msg: '  Step 2 (MED)   — Rolling pod restart x3 [Auto, HiTL-gated]',
        kind: 'info',
      },
      {
        t: 1100,
        msg: '  Step 3 (LOW)   — Apply heap config patch -Xmx 8g→12g [Auto]',
        kind: 'info',
      },
      {
        t: 1300,
        msg: '  Step 4 (LOW)   — Validate health metrics [Auto]',
        kind: 'info',
      },
      {
        t: 1500,
        msg: '  Step 5 (LOW)   — Resolve ServiceNow ticket [Auto]',
        kind: 'info',
      },
      {
        t: 1700,
        msg: '[HiTL] Awaiting NOC approval or 10-second demo timeout...',
        kind: 'warn',
      },
    ],
    summary: 'Awaiting operator approval — 10s demo timeout then auto-proceed',
    metric: { label: 'Status', value: 'WAITING' },
  },

  {
    id: 'remediate',
    label: 'Remediate',
    icon: '⚡',
    type: 'auto',
    agent: 'Remediation Agent (GPT-4-turbo)',
    duration: 4200,
    events: [
      {
        t: 100,
        msg: '[Remediation Agent] Approval received — executing runbook',
        kind: 'success',
      },
      {
        t: 400,
        msg: '[Remediation Agent] Step 1: Capturing JVM heap dump...',
        kind: 'info',
      },
      {
        t: 800,
        msg: '[Remediation Agent] Step 1: ✓ Heap dump saved /tmp/heap-INC0001847.hprof (2.1GB)',
        kind: 'success',
      },
      {
        t: 1100,
        msg: '[Remediation Agent] Step 2: Rolling restart pod 1/3 (fab-mes-prod-01-a)...',
        kind: 'info',
      },
      {
        t: 1500,
        msg: '[Remediation Agent] Step 2: ✓ Pod 1/3 healthy — heap 11% · CPU 24%',
        kind: 'success',
      },
      {
        t: 1900,
        msg: '[Remediation Agent] Step 2: Rolling restart pod 2/3...',
        kind: 'info',
      },
      {
        t: 2300,
        msg: '[Remediation Agent] Step 2: ✓ Pod 2/3 healthy — heap 13% · CPU 22%',
        kind: 'success',
      },
      {
        t: 2600,
        msg: '[Remediation Agent] Step 2: Rolling restart pod 3/3...',
        kind: 'info',
      },
      {
        t: 2900,
        msg: '[Remediation Agent] Step 2: ✓ Pod 3/3 healthy — heap 12% · CPU 21%',
        kind: 'success',
      },
      {
        t: 3200,
        msg: '[Remediation Agent] Step 3: Patching ConfigMap — JVM_OPTS -Xmx8g → -Xmx12g',
        kind: 'info',
      },
      {
        t: 3600,
        msg: '[Remediation Agent] Step 3: ✓ ConfigMap applied to all pods',
        kind: 'success',
      },
      {
        t: 4000,
        msg: '[Remediation Agent] All 3 remediation steps completed',
        kind: 'success',
      },
    ],
    summary: '3 pods restarted · Heap patch applied · All actions successful',
    metric: { label: 'Actions', value: '3 / 3 ✓' },
  },

  {
    id: 'validate',
    label: 'Validate',
    icon: '✅',
    type: 'auto',
    agent: 'Prometheus / Health Monitor',
    duration: 2000,
    events: [
      {
        t: 200,
        msg: '[Validator] Running post-remediation health checks...',
        kind: 'info',
      },
      {
        t: 500,
        msg: '[Validator] fab-mes-prod-01: Heap 12% ✓ | CPU 23% ✓ | Response 145ms ✓',
        kind: 'success',
      },
      {
        t: 900,
        msg: '[Validator] fab-mes-prod-01: Zero OOM events in last 60s ✓',
        kind: 'success',
      },
      {
        t: 1200,
        msg: '[Validator] MES Controller performance: 94% (was 68%) ✓',
        kind: 'success',
      },
      {
        t: 1500,
        msg: '[Validator] Wafer Fab uptime: 93% (was 65%) ✓',
        kind: 'success',
      },
      {
        t: 1800,
        msg: '[Validator] ALL HEALTH CHECKS PASSED — status → GREEN',
        kind: 'success',
      },
    ],
    summary: 'All checks passed · MES Controller GREEN · Uptime 65% → 93%',
    metric: { label: 'Health', value: '✓ GREEN' },
  },

  {
    id: 'close',
    label: 'Close',
    icon: '🏁',
    type: 'auto',
    agent: 'ServiceNow Resolver',
    duration: 1400,
    events: [
      {
        t: 200,
        msg: '[ServiceNow] Updating INC0001847 — Status: Auto-Resolved',
        kind: 'info',
      },
      {
        t: 500,
        msg: '[ServiceNow] RCA summary appended to ticket work notes',
        kind: 'info',
      },
      {
        t: 800,
        msg: '[ServiceNow] Notifying stakeholders: Arjun Mehta + Wafer Fab team',
        kind: 'info',
      },
      {
        t: 1100,
        msg: '[ServiceNow] MTTR recorded: 10 minutes 24 seconds (AI-assisted)',
        kind: 'success',
      },
      {
        t: 1300,
        msg: '[ServiceNow] INC0001847 CLOSED ✓ — Fab Line 3 production resumed',
        kind: 'success',
      },
    ],
    summary: 'INC0001847 closed · MTTR 10m 24s · Fab Line 3 resumed',
    metric: { label: 'MTTR', value: '10m 24s' },
  },
];
