// ─── AI AGENTS DATA ───────────────────────────────────────────────────
export const AGENTS_DATA = [
  {
    id: 'log-analyzer',
    name: 'Log Analyzer',
    icon: '📋',
    status: 'Active',
    model: 'GPT-4-turbo',
    provider: 'OpenAI',
    mem: 'short-term vector',
    tools: [
      'Elasticsearch API',
      'Log Parser',
      'Anomaly Detector',
      'Regex Engine',
      'Token Classifier',
    ],
    integrations: [
      'Elasticsearch',
      'Splunk',
      'Datadog',
      'AWS CloudWatch',
      'Grafana Loki',
    ],
    desc: 'Ingests and analyzes high-volume log streams across all infrastructure tiers. Uses LLM reasoning to identify anomalies and precursor failure signals.',
    caps: [
      'Multi-source log ingestion',
      'Semantic clustering',
      'Anomaly detection',
      'Baseline scoring',
    ],
    runs: 1847,
    ok: 98.3,
    dur: '4.2s',
    tokensMonth: '924K',
    costPerSuccess: '$0.008',
    humanTouchPct: 0,
    drift: { dir: 'up', delta: '+0.4%', label: 'Improving' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'Received alert: heap utilization >95% on fab-mes-prod-01. Starting log ingestion from Elasticsearch for last 2h window.',
        action: 'Query Elasticsearch: index=fab-mes-* level=ERROR last=2h',
        result: '847,293 log entries retrieved',
      },
      {
        step: 2,
        thought:
          'Filtering for OOM-related patterns. Looking for keywords: OutOfMemoryError, GC overhead, heap space, OOM Kill.',
        action: 'Apply semantic filter + regex: /OutOfMemory|GC overhead|heap/',
        result: '23 matching ERROR events clustered',
      },
      {
        step: 3,
        thought:
          'The 23 events share a common stack trace origin: EtchRecipeProcessor.java. Semantic cluster — same root, not duplicates.',
        action: 'Cluster by stack trace similarity (cosine >0.85)',
        result: '1 cluster identified — EtchRecipeProcessor:847',
      },
      {
        step: 4,
        thought:
          'Checking frequency trend. OOM events accelerating: 1 at 01:30, 3 at 02:00, 9 at 02:10, 10 at 02:14. Exponential growth.',
        action: 'Plot event frequency over time window',
        result: 'Exponential growth confirmed — escalating to RCA Engine',
      },
    ],
    conclusion:
      'Identified 23 OOM events from EtchRecipeProcessor.java:847 with exponential frequency growth. Semantic cluster confidence: 94%. Root signal isolated and forwarded to RCA Engine for causal chain analysis.',
    anatomy: {
      role: 'Autonomous log intelligence agent',
      tasks: [
        'Ingest multi-source log streams',
        'Apply semantic clustering',
        'Detect anomaly patterns',
        'Score signal confidence',
        'Forward to RCA Engine',
      ],
      expectedOutput:
        'Structured anomaly report: event cluster, frequency trend, confidence score, source component',
      contextUsed: [
        'Last 2h log window',
        'Rolling 7-day baseline',
        'Component topology map',
        'Known error pattern library',
      ],
      decisionCriteria:
        'Escalate if: frequency >5/hour OR confidence >80% OR known critical pattern matched',
      memoryType: 'Short-term vector store (2h sliding window)',
      llmReasoning:
        'GPT-4-turbo for semantic log clustering and natural language pattern matching',
    },
  },
  {
    id: 'rca',
    name: 'RCA Engine',
    icon: '🔍',
    status: 'Active',
    model: 'Claude-3.5-Sonnet',
    provider: 'Anthropic',
    mem: 'long-term graph',
    tools: [
      'Topology Graph',
      'CMDB API',
      'Metric Correlator',
      'Vector DB',
      'SAP IDOC Monitor',
      'ServiceNow CMDB',
    ],
    integrations: [
      'ServiceNow CMDB',
      'SAP Solution Manager',
      'Dynatrace',
      'Prometheus',
      'Neo4j Graph DB',
    ],
    desc: 'Automated root cause analysis traversing dependency graphs and correlating metrics into human-readable RCA reports.',
    caps: [
      'Dependency traversal',
      'Multi-signal correlation',
      'Causal chain inference',
      'RCA reports',
    ],
    runs: 923,
    ok: 94.7,
    dur: '12.8s',
    tokensMonth: '1.85M',
    costPerSuccess: '$0.019',
    humanTouchPct: 8,
    drift: { dir: 'up', delta: '+1.2%', label: 'Improving' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'Received anomaly signal: EtchRecipeProcessor.java:847 — OOM cluster, 94% confidence. Loading topology graph to understand blast radius.',
        action: 'Query CMDB: get_dependencies(fab-mes-prod-01)',
        result: '3 upstream services, 1 downstream line controller mapped',
      },
      {
        step: 2,
        thought:
          'Correlating heap metric timeline with GC overhead. Hypothesis: object retention causing heap saturation.',
        action: 'Correlate: heap_util vs gc_overhead_pct (last 2h)',
        result: 'Pearson r=0.97 — strong positive correlation confirmed',
      },
      {
        step: 3,
        thought:
          'Searching Vector DB for similar past incidents. Pattern: JVM heap + EtchRecipeProcessor + production halt.',
        action: 'Vector similarity search: embedding(current_signals)',
        result:
          'INC0001203 match: 96% similarity — resolved by heap resize in 12min',
      },
      {
        step: 4,
        thought:
          'Causal chain is clear: object leak → heap saturation → GC overhead → OOM kill → line halt. Confidence 94% confirmed by historical match.',
        action: 'Build causal chain graph + generate RCA narrative',
        result:
          'RCA report generated, runbook attached, forwarded to Remediation Agent',
      },
    ],
    conclusion:
      'Root cause confirmed: JVM heap exhaustion from object reference leak in EtchRecipeProcessor.java:847. Validated against topology graph and INC0001203 (96% similarity). Recommended: heap resize + rolling restart + code fix sprint.',
    anatomy: {
      role: 'Autonomous root cause analysis agent',
      tasks: [
        'Traverse infrastructure dependency graph',
        'Correlate multi-signal metrics',
        'Match against historical incident vector store',
        'Generate structured RCA with confidence score',
        'Produce executable runbook',
      ],
      expectedOutput:
        'RCA report: primary cause, confidence score, causal chain, similar incidents, ranked runbook steps',
      contextUsed: [
        'CMDB topology graph',
        '2h metric window',
        '7-day rolling baseline',
        'Historical incident vector store (2,847 incidents)',
        'SAP IDOC transaction logs',
      ],
      decisionCriteria:
        'Confidence >90%: auto-approve remediation. 70-90%: HiTL approval. <70%: escalate to L3.',
      memoryType:
        'Long-term graph store — persists topology + incident relationships',
      llmReasoning:
        'Claude-3.5-Sonnet for causal reasoning, narrative generation, and nuanced correlation analysis',
    },
  },
  {
    id: 'remediation',
    name: 'Remediation Agent',
    icon: '⚡',
    status: 'Active',
    model: 'GPT-4-turbo',
    provider: 'OpenAI',
    mem: 'short-term vector',
    tools: [
      'Kubernetes API',
      'ServiceNow Resolver',
      'Ansible Runner',
      'Runbook Executor',
      'Heap Dump Analyzer',
      'JVM Config Manager',
    ],
    integrations: [
      'Kubernetes',
      'ServiceNow',
      'Ansible Tower',
      'HashiCorp Vault',
      'PagerDuty',
      'Jira',
    ],
    desc: 'Executes automated remediation: restart, scale-out, config rollback, runbook automation with full audit trail.',
    caps: [
      'Pod restart & scale-out',
      'Config rollback',
      'Runbook execution',
      'Auto ticket resolution',
    ],
    runs: 612,
    ok: 91.2,
    dur: '28.4s',
    tokensMonth: '490K',
    costPerSuccess: '$0.013',
    humanTouchPct: 22,
    drift: { dir: 'stable', delta: '0.0%', label: 'Stable' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'Received approved runbook. Steps 1-4 auto-executable. Steps 5,7 require human. Starting with non-disruptive heap dump for forensic evidence.',
        action: 'Parse runbook, classify risk levels, prepare execution queue',
        result: '4 auto steps queued, 2 human steps flagged',
      },
      {
        step: 2,
        thought:
          'Capturing heap dump before restart preserves evidence. Must not skip even under time pressure — audit requirement.',
        action:
          'kubectl exec fab-mes-prod-01-a -- jmap -dump:format=b,file=/tmp/heap.hprof',
        result: 'Heap dump 2.1GB saved successfully',
      },
      {
        step: 3,
        thought:
          'Rolling restart — zero-downtime strategy. Restarting one pod at a time, validating health before proceeding.',
        action:
          'kubectl rollout restart deployment/mes-controller --strategy=RollingUpdate',
        result:
          'Pod 1/3: heap 11% ✓ | Pod 2/3: heap 13% ✓ | Pod 3/3: heap 12% ✓',
      },
      {
        step: 4,
        thought:
          'All pods healthy. Applying permanent config: increasing -Xmx from 8g to 12g. Prevents immediate recurrence while code fix is scheduled.',
        action:
          "kubectl patch configmap mes-jvm-config --patch '{JVM_OPTS: -Xmx12g}'",
        result:
          'ConfigMap updated, rolling restart triggered, new config applied',
      },
    ],
    conclusion:
      'All 4 automated steps completed in 28.4s. MES Controller recovered: heap 98%→12%, performance 68%→94%. INC0001847 auto-resolved in ServiceNow. Code fix sprint created in Jira (ZO-4421).',
    anatomy: {
      role: 'Autonomous remediation execution agent',
      tasks: [
        'Parse and validate runbook steps',
        'Execute LOW/MEDIUM risk actions',
        'Gate MEDIUM risk behind HiTL',
        'Validate post-remediation health',
        'Update ITSM ticket',
        'Create follow-up engineering tasks',
      ],
      expectedOutput:
        'Execution report: steps completed, health validation, ticket updates, MTTR measurement',
      contextUsed: [
        'Approved runbook from RCA Engine',
        'K8s cluster state',
        'JVM configuration baseline',
        'ServiceNow context',
        'Ansible playbook library',
      ],
      decisionCriteria:
        'Abort if: post-restart heap >80% OR any step returns non-zero exit code OR health check fails',
      memoryType:
        'Short-term vector — retains execution state for current incident only',
      llmReasoning:
        'GPT-4-turbo for dynamic runbook adaptation based on real-time health check responses',
    },
  },
  {
    id: 'alert-correlator',
    name: 'Alert Correlator',
    icon: '🔗',
    status: 'Active',
    model: 'Mistral-Large',
    provider: 'Mistral AI',
    mem: 'sliding window',
    tools: [
      'Prometheus API',
      'PagerDuty',
      'Dedup Engine',
      'Topology Mapper',
      'Alert Router',
    ],
    integrations: [
      'Prometheus',
      'PagerDuty',
      'OpsGenie',
      'Zabbix',
      'Nagios',
      'AWS CloudWatch',
    ],
    desc: 'Suppresses false positives and groups related alerts into incidents, reducing alert fatigue by 73%.',
    caps: [
      'Alert deduplication',
      'Topology-aware grouping',
      'False positive suppression',
      'Incident auto-creation',
    ],
    runs: 4291,
    ok: 99.1,
    dur: '0.8s',
    tokensMonth: '858K',
    costPerSuccess: '$0.001',
    humanTouchPct: 0,
    drift: { dir: 'up', delta: '+0.2%', label: 'Improving' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'Receiving 847 raw alerts from Prometheus in 2h window. Deduplicating by signal fingerprint hash.',
        action:
          'Load alerts into dedup engine, hash by: source+metric+threshold',
        result: '847 raw → 34 unique signals',
      },
      {
        step: 2,
        thought:
          'Grouping by topology proximity. fab-mes-prod-01 alerts cluster with Wafer Fab chain.',
        action: 'Apply topology graph: group by upstream/downstream proximity',
        result: '34 signals → 5 incident groups',
      },
      {
        step: 3,
        thought:
          'Group 1 (29 alerts, JVM/heap) points to single root cause. Creating enriched incident.',
        action: 'Create INC0001847, attach 29 correlated alerts, set P1',
        result: 'INC0001847 created — 97.1% noise reduction',
      },
    ],
    conclusion:
      'Reduced 847 raw alerts to 5 actionable incidents. Noise reduction 97.1%. INC0001847 created with full topology context.',
    anatomy: {
      role: 'Alert noise reduction and incident creation agent',
      tasks: [
        'Ingest raw alerts',
        'Deduplicate by fingerprint',
        'Group by topology',
        'Suppress false positives',
        'Create enriched incidents',
      ],
      expectedOutput:
        'Deduplicated incident list with topology context, priority, correlated signals',
      contextUsed: [
        'Raw alert stream',
        'Topology graph',
        'False positive rules',
        'Historical noise patterns',
        'Priority thresholds',
      ],
      decisionCriteria:
        'P1 if: >3 related alerts AND business-critical component. Suppress if: known noise pattern >95% confidence.',
      memoryType: 'Sliding 30-minute window — stateless beyond current window',
      llmReasoning:
        'Mistral-Large for semantic similarity scoring between alert messages to identify duplicates',
    },
  },
  {
    id: 'change-validator',
    name: 'Change Validator',
    icon: '✅',
    status: 'Idle',
    model: 'Claude-3-Haiku',
    provider: 'Anthropic',
    mem: 'none',
    tools: [
      'GitOps API',
      'CMDB Diff',
      'Risk Scorer',
      'Change Freeze Calendar',
      'Blast Radius Calculator',
    ],
    integrations: [
      'GitHub',
      'GitLab',
      'ServiceNow Change',
      'Jira',
      'Terraform Cloud',
      'ArgoCD',
    ],
    desc: 'Validates changes against risk policies, blast radius analysis, and change freeze windows.',
    caps: [
      'Blast radius analysis',
      'Change freeze enforcement',
      'Policy compliance',
      'Risk scoring',
    ],
    runs: 341,
    ok: 100,
    dur: '6.1s',
    tokensMonth: '102K',
    costPerSuccess: '$0.000',
    humanTouchPct: 18,
    drift: { dir: 'stable', delta: '0.0%', label: 'Stable' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'Received CHG0004429: JVM heap config change for MES Controller. Checking change freeze calendar first.',
        action: 'Query change_freeze_calendar(current_datetime)',
        result: 'No freeze window — proceeding',
      },
      {
        step: 2,
        thought:
          'Blast radius: ConfigMap change affects all MES pods. If it fails, Wafer Fab goes down.',
        action: 'blast_radius_calc(component=mes-controller)',
        result: 'Blast radius: HIGH — affects Wafer Fab Line 3',
      },
      {
        step: 3,
        thought:
          'Risk score: config-only, reversible, staging-tested. Blast radius high but change complexity low.',
        action:
          'risk_score(blast_radius=HIGH, complexity=LOW, reversibility=HIGH)',
        result: 'Risk score: 12/100 — AUTO APPROVE (threshold 25)',
      },
    ],
    conclusion:
      'CHG0004429 approved. Risk score 12/100. No freeze window. Config-only, reversible, staging-validated. Auto-approved in 6.1s.',
    anatomy: {
      role: 'Change risk assessment and governance agent',
      tasks: [
        'Check change freeze windows',
        'Calculate blast radius',
        'Score change risk',
        'Enforce policy',
        'Auto-approve or escalate to CAB',
      ],
      expectedOutput:
        'Approval decision with risk score, blast radius, policy check, audit trail',
      contextUsed: [
        'Change freeze calendar',
        'CMDB topology',
        'Historical change outcomes',
        'Risk scoring matrix',
        'Staging results',
      ],
      decisionCriteria:
        'Auto-approve if risk <25 AND no freeze AND staging validated. Escalate to CAB if risk >75.',
      memoryType: 'Stateless — evaluates each change independently',
      llmReasoning:
        'Claude-3-Haiku for policy language interpretation and blast radius narrative',
    },
  },
  {
    id: 'capacity-planner',
    name: 'Capacity Planner',
    icon: '📊',
    status: 'Active',
    model: 'GPT-4o',
    provider: 'OpenAI',
    mem: 'long-term vector',
    tools: [
      'Prometheus API',
      'Forecast Engine',
      'Cost Optimizer',
      'Trend Analyzer',
      'Resource Recommender',
    ],
    integrations: [
      'Prometheus',
      'Grafana',
      'AWS Cost Explorer',
      'Azure Monitor',
      'Datadog',
      'Kubernetes Metrics',
    ],
    desc: 'Forecasts capacity requirements from production schedules and trends. Generates right-sizing recommendations.',
    caps: [
      'Demand forecasting',
      'Right-sizing',
      'Cost optimization',
      'Headroom analysis',
    ],
    runs: 89,
    ok: 96.6,
    dur: '45.2s',
    tokensMonth: '267K',
    costPerSuccess: '$0.031',
    humanTouchPct: 5,
    drift: { dir: 'up', delta: '+2.1%', label: 'Improving' },
    chainOfThought: [
      {
        step: 1,
        thought:
          'MES heap incident reveals inadequate sizing policy. Analysing all JVM services for similar under-provisioning.',
        action:
          'Query Prometheus: avg(jvm_heap_used_ratio) by(service) last 30d',
        result: '4 services showing >70% avg heap utilisation',
      },
      {
        step: 2,
        thought:
          'Forecasting with seasonal uplift. Peak season in 6 weeks. At current rate, 2 services breach 95% before then.',
        action: 'Forecast heap growth at current rate + 20% seasonal uplift',
        result: 'LIMS and SCADA will breach 95% within 3 weeks',
      },
    ],
    conclusion:
      'Capacity risk in 4 JVM services. LIMS and SCADA require heap increase within 3 weeks. Recommendations filed as CHG0004430-4433.',
    anatomy: {
      role: 'Proactive capacity forecasting agent',
      tasks: [
        'Analyse utilisation trends',
        'Apply seasonal overlays',
        'Forecast headroom at 30/60/90 days',
        'Generate right-sizing recommendations',
        'File pre-emptive change requests',
      ],
      expectedOutput:
        'Capacity forecast with at-risk components, sizing changes, cost impact',
      contextUsed: [
        '30-day Prometheus metrics',
        'Production schedule',
        'Historical seasonal patterns',
        'Cloud pricing APIs',
        'Infrastructure cost baseline',
      ],
      decisionCriteria:
        'File change request if: projected headroom <20% within 30 days OR current utilisation >85%.',
      memoryType:
        'Long-term vector — retains 90-day trend history per component',
      llmReasoning:
        'GPT-4o for multi-variate trend analysis and recommendation generation',
    },
  },
];

export const KB_DATA = [
  {
    id: 'KB001',
    title: 'MES Controller JVM Memory Management',
    domain: 'Wafer Fab',
    tags: ['JVM', 'Memory', 'MES'],
    reads: 234,
    body: 'Standard procedure for JVM heap exhaustion. Preferred: increase -Xmx to 12g + rolling restart. Code fix needed in EtchRecipeProcessor object lifecycle. Recurrence without code fix: 85% within 7 days.',
  },
  {
    id: 'KB002',
    title: 'PostgreSQL Replication Lag Resolution',
    domain: 'Infrastructure',
    tags: ['PostgreSQL', 'Replication'],
    reads: 189,
    body: 'WAL accumulation from inactive replication slots is the most common cause of replica lag. Always check pg_replication_slots for inactive consumers first. Drop slot, trigger CHECKPOINT, monitor recovery.',
  },
  {
    id: 'KB003',
    title: 'LIMS Batch Processing GC Tuning',
    domain: 'Quality',
    tags: ['LIMS', 'GC', 'Java'],
    reads: 156,
    body: 'LIMS nightly batch at 01:30 causes GC pressure. Recommended: switch from G1GC to ZGC. Increase heap to 16g. Implement batch time-slicing to prevent large object burst allocation.',
  },
  {
    id: 'KB004',
    title: 'Disk I/O for WIP Tracker',
    domain: 'Assembly',
    tags: ['Disk', 'Logging', 'I/O'],
    reads: 98,
    body: 'WIP Tracker log rotation must have compression enabled. Config: compress, delaycompress, rotate 14, maxsize 100M. Archive to S3 after 7 days.',
  },
  {
    id: 'KB005',
    title: 'SAP Transport Parameter Baseline',
    domain: 'Supply Chain',
    tags: ['SAP', 'Config', 'Drift'],
    reads: 67,
    body: 'Approved SAP transport baseline. Key params: rdisp/max_wprun_time=300, rdisp/max_arq_number=300. All changes via CHG process only.',
  },
  {
    id: 'KB006',
    title: 'ZeroOps AIOps Remediation Playbook',
    domain: 'Platform',
    tags: ['AIOps', 'Runbook'],
    reads: 312,
    body: 'Master autonomous remediation playbook. LOW risk: auto-execute. MEDIUM risk: HiTL — 5 min NOC window. HIGH risk: manual approval. All actions logged to audit trail.',
  },
];

export const KB_DETAIL_SEMI = {
  KB001: {
    summary:
      'Complete procedures for diagnosing and resolving JVM heap exhaustion on MES Controller in semiconductor manufacturing environments.',
    sections: [
      {
        title: 'Overview & Context',
        content:
          'MES Controller runs on JVM (Java 11) with a default -Xmx 8g heap. In high-throughput fab environments, recipe processing cycles can cause object reference leaks. The primary known leak site is EtchRecipeProcessor.java:847 where recipe result objects are retained in a static cache map indefinitely. Each cycle adds ~120MB to heap. After ~40 cycles (typically 2-3h), heap saturation triggers OOM kills.',
      },
      {
        title: 'Diagnosis Steps',
        steps: [
          "Confirm via Prometheus: jvm_memory_used_bytes{area='heap'} / jvm_memory_max_bytes{area='heap'} > 0.90",
          'Check pod restart count: kubectl get pods -n fab-prod | grep mes-controller',
          'Capture heap histogram: kubectl exec <pod> -- jmap -histo:live 1 | head -20',
          'Look for EtchRecipeProcessor or RecipeResultCache in top allocations',
          "Confirm with GC log: kubectl logs <pod> | grep 'GC overhead' | tail -20",
        ],
      },
      {
        title: 'Resolution Procedure',
        steps: [
          'Capture full heap dump BEFORE restarting: kubectl exec <pod> -- jmap -dump:format=b,file=/tmp/heap.hprof 1',
          'Rolling restart all MES pods (zero-downtime): kubectl rollout restart deployment/mes-controller',
          'Apply heap config patch via Ansible: update JVM_OPTS in ConfigMap to -Xmx12g -XX:+UseZGC',
          'Verify recovery: heap% < 30, CPU% < 60, response < 200ms for 5 minutes',
          'Resume Fab Line 3 from MES operator console',
          'Update ServiceNow ticket with resolution notes',
        ],
      },
      {
        title: 'Permanent Fix',
        content:
          'The leak in EtchRecipeProcessor.java:847 must be fixed in code. The RecipeResultCache.put() call on line 847 adds objects to a static HashMap with no eviction policy. Fix: Replace with Guava Cache with a 500-entry max size and 30-minute expiry. Estimated effort: 2 developer-days. Risk: LOW.',
      },
      {
        title: 'Prevention',
        steps: [
          'Add heap alert at 70% (not 95%) — early warning gives ~2h lead time',
          'Enable JVM GC logging: -Xlog:gc* to /var/log/mes/gc.log',
          'Schedule weekly heap histogram review in Grafana dashboard',
          'Consider switching from G1GC to ZGC for better large-object handling',
        ],
      },
    ],
    relatedIncidents: ['INC0001847', 'INC0001203', 'INC0000891'],
    relatedAgents: ['RCA Engine', 'Remediation Agent', 'Log Analyzer'],
    lastUpdated: '2026-03-01',
    author: 'Arjun Mehta',
  },
  KB002: {
    summary:
      'Resolution procedures for PostgreSQL replica lag caused by inactive replication slots accumulating WAL data.',
    sections: [
      {
        title: 'Overview',
        content:
          'Inactive PostgreSQL logical replication slots prevent WAL cleanup. When a consumer disconnects without dropping its slot, WAL files accumulate in pg_wal directory. The scada_analytics_slot is a known repeat offender — the analytics consumer restarts frequently due to memory issues.',
      },
      {
        title: 'Diagnosis Steps',
        steps: [
          'Check slot status: SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS lag FROM pg_replication_slots;',
          'Confirm WAL size: SELECT pg_size_pretty(sum(size)) FROM pg_ls_waldir();',
          'Check replica lag: SELECT now() - pg_last_xact_replay_timestamp() AS lag;',
          'Identify inactive slots: SELECT slot_name, active FROM pg_replication_slots WHERE NOT active;',
        ],
      },
      {
        title: 'Resolution Procedure',
        steps: [
          "Drop the inactive slot: SELECT pg_drop_replication_slot('scada_analytics_slot');",
          'Force WAL checkpoint: SELECT pg_switch_wal(); CHECKPOINT;',
          'Monitor replica lag — should drop below 2s within 5 minutes',
          'Notify analytics team to investigate their consumer disconnect issue',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Set wal_keep_size = 1GB to limit unbounded WAL accumulation',
          'Alert if any slot shows >1GB WAL or inactive >30min',
          'Configure max_slot_wal_keep_size = 10GB as hard limit',
        ],
      },
    ],
    relatedIncidents: ['INC0001839', 'INC0001102'],
    relatedAgents: ['RCA Engine', 'Remediation Agent'],
    lastUpdated: '2026-02-15',
    author: 'Wei Zhang',
  },
  KB003: {
    summary:
      'GC tuning guide for LIMS batch processor to eliminate OOM kill events during nightly quality batch runs.',
    sections: [
      {
        title: 'Overview',
        content:
          'LIMS nightly batch (01:30 daily) processes 47-200 quality samples with large object allocations. G1GC default settings are poorly tuned — pause times of 8s+ indicate severe heap fragmentation. The batch allocates large arrays for spectroscopy data (20-50MB each) which G1GC handles poorly.',
      },
      {
        title: 'Immediate Resolution',
        steps: [
          'Pause batch processor via LIMS Admin API: POST /api/batch/pause',
          'Restart LIMS pod with new JVM params: -Xmx16g -XX:+UseZGC -XX:ZAllocationSpikeTolerance=5',
          'Resume batch with oldest-first ordering: POST /api/batch/resume?order=oldest',
          'Monitor: ZGC pauses should stay <10ms even with large allocations',
        ],
      },
      {
        title: 'Permanent Configuration',
        steps: [
          'Switch from G1GC to ZGC in LIMS ConfigMap',
          'Increase heap from 8g to 16g',
          'Implement batch time-slicing: max 10 samples per sub-batch with 5s pause between',
          'Schedule batch to 02:30 to avoid overlapping with other maintenance windows',
        ],
      },
    ],
    relatedIncidents: ['INC0001843', 'INC0001401'],
    relatedAgents: ['RCA Engine', 'Remediation Agent', 'Log Analyzer'],
    lastUpdated: '2026-02-28',
    author: 'Priya Nair',
  },
  KB004: {
    summary:
      'Resolving disk I/O saturation on WIP Tracker caused by uncompressed log rotation filling /data partition.',
    sections: [
      {
        title: 'Overview',
        content:
          "WIP Tracker generates ~280GB of application logs per week. Log rotation is configured but compression is disabled, causing /data to fill within 3 weeks. Three disk-full incidents in 6 months all traced to the same missing 'compress' directive in logrotate.conf.",
      },
      {
        title: 'Resolution',
        steps: [
          "Enable compression: add 'compress' and 'delaycompress' to /etc/logrotate.d/wip-tracker",
          'Archive logs older than 7 days to S3: aws s3 sync /data/logs/wip-tracker/ s3://wip-logs-archive/',
          'Force immediate rotation: logrotate -f /etc/logrotate.d/wip-tracker',
          'Verify /data drops below 60% after archival',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Add disk utilisation alert at 70% (currently only 95%)',
          'Add compress to all logrotate configs as organisation standard',
          'Monthly /data capacity review via Capacity Planner agent reports',
        ],
      },
    ],
    relatedIncidents: ['INC0001835', 'INC0000923'],
    relatedAgents: ['Remediation Agent', 'Capacity Planner'],
    lastUpdated: '2026-01-10',
    author: 'Kavya Reddy',
  },
  KB005: {
    summary:
      'Approved SAP parameter baseline and procedures for detecting, logging, and reverting unauthorised configuration changes.',
    sections: [
      {
        title: 'Approved Parameter Baseline',
        steps: [
          'rdisp/max_wprun_time = 300 (dialog work process runtime limit)',
          'rdisp/max_arq_number = 300 (max update work processes)',
          'rdisp/tm_max_no = 200 (max terminal sessions)',
          'icm/max_conn = 500 (ICM max connections)',
          'login/fails_to_user_lock = 5 (security: lockout after 5 failures)',
        ],
      },
      {
        title: 'Detection',
        content:
          "The Change Validator agent runs a daily parameter diff against this baseline using SAP CCMS API. Any deviation triggers an automatic INC with category 'Config Drift'. All SAP BASIS changes must go through CHG process with 24h lead time.",
      },
      {
        title: 'Revert Procedure',
        steps: [
          'Identify drifted parameter via SAP CCMS: RZ11',
          'Note current value and when it was changed (SM21 system log)',
          "Revert via Ansible playbook: ansible-playbook sap-param-revert.yml -e 'param=rdisp/max_wprun_time value=300'",
          'Restart affected SAP work processes if required: SM50',
          'Update ServiceNow INC with revert confirmation',
        ],
      },
    ],
    relatedIncidents: ['INC0001829'],
    relatedAgents: ['Change Validator', 'Remediation Agent'],
    lastUpdated: '2026-01-05',
    author: 'Aisha Patel',
  },
  KB006: {
    summary:
      'Master playbook defining ZeroOps autonomous remediation authority levels, approval workflows, and governance policies.',
    sections: [
      {
        title: 'Authority Levels',
        steps: [
          'LOW RISK (score <25): Agent auto-executes immediately. No approval needed. Examples: heap dump capture, log archival, metric query, ticket update.',
          'MEDIUM RISK (score 25-75): HiTL gate — 5 minute NOC approval window, then auto-proceed if no response.',
          'HIGH RISK (score >75): Manual approval required from Senior SRE or Change Board.',
        ],
      },
      {
        title: 'Audit Requirements',
        steps: [
          'Every agent action must be logged: timestamp, agent, action, target, outcome, duration, authorization level',
          'Audit trail retained for 12 months minimum',
          'Monthly audit review by AIOps team',
          'Any HIGH RISK action requires separate CAB approval record',
        ],
      },
      {
        title: 'Escalation Path',
        steps: [
          'Agent confidence <70%: Escalate to L3 team, do not auto-remediate',
          '3 failed auto-remediation attempts: Page on-call SRE immediately',
          'Business hours P1: Alert NOC duty manager within 5 minutes',
          'Out-of-hours P1: PagerDuty escalation to on-call within 2 minutes',
        ],
      },
    ],
    relatedIncidents: ['INC0001847', 'INC0001843'],
    relatedAgents: ['Remediation Agent', 'Change Validator', 'RCA Engine'],
    lastUpdated: '2026-03-10',
    author: 'ZeroOps Platform Team',
  },
};
