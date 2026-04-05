// ─── AGFA HEALTHCARE IT — KNOWLEDGE BASE (IT OPERATIONS) ──────────────
// 6 articles covering the correct scope: SAP ECC on Azure, MQSeries,
// CMDB governance, Jenkins, security, and ZeroOps playbook.

export const KB_DATA_AGFA = [
  {
    id: 'KB001',
    title: 'SAP Work Process Saturation — Diagnosis & Recovery',
    domain: 'SAP Landscape',
    tags: ['SAP', 'ECC', 'Work Process', 'SM50', 'SM37'],
    reads: 312,
    body: 'Standard resolution for SAP dialog work process saturation during peak load or month-end batch runs. Preferred: defer non-critical batch jobs via SM37 + increase dialog WPs via RZ10. Without permanent fix: recurrence at every month-end batch window.',
  },
  {
    id: 'KB002',
    title: 'MQSeries iDoc Queue — Recovery & Auto-Reconnect',
    domain: 'Integration',
    tags: ['MQSeries', 'iDoc', 'IBM MQ', 'OneEngine'],
    reads: 247,
    body: 'IBM MQ consumer disconnect causes iDoc outbound queue backup. Restart consumer via OneEngine runbook MQ-CONSUMER-RESTART. Always apply auto-reconnect config post-incident to prevent recurrence. Messages preserved in queue — no data loss risk.',
  },
  {
    id: 'KB003',
    title: 'Azure VM Right-Sizing — SAP ECC on Azure',
    domain: 'SAP Landscape',
    tags: ['Azure', 'VM', 'SAP', 'Capacity', 'IaaS'],
    reads: 198,
    body: 'SAP ECC instances on Azure IaaS require periodic right-sizing as workloads grow. Standard path: E16s_v5 → E32s_v5 for CPU saturation. Always validate resize in Azure dev subscription first. Dual approval required: Cloud Infrastructure owner + BASIS admin.',
  },
  {
    id: 'KB004',
    title: 'ServiceNow CMDB Drift — Detection & Remediation',
    domain: 'ITSM',
    tags: ['CMDB', 'Drift', 'ServiceNow', 'Compliance'],
    reads: 167,
    body: 'CMDB CI drift corrupts ZeroOps blast radius calculations and RCA topology traversal. Weekly automated scan via Change Validator detects drift early. Corrections must be validated by CMDB owner before application — never auto-correct CMDB without human review.',
  },
  {
    id: 'KB005',
    title: 'Jenkins Build Farm — Agent Failure Runbook',
    domain: 'Developer Tools',
    tags: ['Jenkins', 'Build', 'Agent', 'JVM', 'K8s'],
    reads: 134,
    body: 'Jenkins agent failures most commonly caused by JVM OOM (agent -Xmx too low), Docker daemon crash, or Partner DC network partition. Agent -Xmx should be minimum 2g for builds with large dependencies. If restart bounces within 10 min — escalate to L3, do not retry.',
  },
  {
    id: 'KB006',
    title: 'ZeroOps AIOps Remediation Playbook — AGFA IT Ops',
    domain: 'Platform',
    tags: ['AIOps', 'Runbook', 'Governance', 'OneEngine'],
    reads: 421,
    body: 'Master autonomous remediation playbook for AGFA IT Operations. LOW risk: auto-execute via OneEngine. MEDIUM risk: HiTL — NOC approval window. HIGH risk: senior engineer sign-off. SAP and Azure actions always require BASIS or Cloud Infrastructure owner approval regardless of risk score.',
  },
];

export const KB_DETAIL_AGFA = {
  KB001: {
    summary:
      'Complete procedures for diagnosing and resolving SAP dialog work process saturation on SAP ECC instances (AP1, AP2, AP6, AP7) running on Azure IaaS, including month-end batch deferral, WP allocation increase, and permanent right-sizing.',
    sections: [
      {
        title: 'Overview & Business Context',
        content:
          'SAP ECC dialog work processes handle all interactive user sessions. AP1 is configured with 100 dialog WPs on Standard_E16s_v5 (16 vCPU, 128GB). During month-end financial close and quarter-end batch runs, long-running FI posting jobs (FI_POST_CLOSE, MM_CLOSE) consume large numbers of WPs, blocking interactive users. At 85% WP saturation, new sessions queue. At 95%, active sessions time out. Finance teams experience this as SAP hanging during their most critical processing window. ZeroOps detects via SAP Solution Manager ABAP dump monitoring (SM21) and WP utilisation metrics.',
      },
      {
        title: 'Diagnosis Steps',
        steps: [
          'Check WP utilisation: SAP Solution Manager → CCMS Alert Monitor → rdisp/wp_no_dia',
          'Confirm active WP usage: SM50 — look for dialog WPs with status Running and long elapsed time',
          'Identify batch jobs consuming dialog WPs: SM50 → filter by type B (batch) running in dialog class',
          'Check ABAP dumps: SM21 → filter by SYSTEM_NO_TASK_STORAGE or TIMEOUT in last 2h',
          'Identify deferrable jobs: SM37 → find batch jobs with low priority scheduled during peak window',
          'Check Azure VM CPU: Azure Monitor → SAP AP1 VM → CPU % > 85% confirms underlying resource pressure',
        ],
      },
      {
        title: 'Immediate Relief — Defer Batch Jobs',
        steps: [
          'In SM37: select batch jobs running in dialog class — identify non-critical ones (MM_CLOSE, FI_POST_CLOSE if not deadline-critical)',
          'For each deferrable job: SM37 → Job → Release → change start time to 20:00 or post-deadline',
          'Confirm BASIS admin approval before deferring any FI period-end jobs',
          'Monitor SM50 — WP utilisation should drop below 70% within 5 minutes of deferral',
          'If WP still >70% after deferral: proceed to WP allocation increase below',
        ],
      },
      {
        title: 'Immediate Relief — Increase Dialog WP Allocation',
        steps: [
          'Confirm BASIS admin approval for WP config change and restart window',
          'SAP GUI → RZ10 → select DEFAULT profile → change rdisp/wp_no_dia: 100 → 120',
          'Save profile — changes require SAP service restart to take effect',
          'Schedule warm restart during low-traffic window (coordinate with finance team)',
          'Post-restart: SM50 confirms new WP count · SM21 shows no new ABAP dumps',
          'Monitor for 30 minutes: WP utilisation should stabilise below 60%',
        ],
      },
      {
        title: 'Permanent Fix — Azure VM Right-Sizing',
        content:
          'If month-end WP saturation recurs more than once, the underlying Azure VM is undersized for the workload. Standard path: Standard_E16s_v5 (16 vCPU) → Standard_E32s_v5 (32 vCPU). This requires a Change Request, dual approval (Cloud Infrastructure + BASIS admin), and a 5-minute maintenance window. ZeroOps Capacity Planner will automatically file a CHG when it detects sustained >85% CPU on the Azure VM layer. See KB003 for the Azure VM right-sizing procedure.',
      },
      {
        title: 'Prevention',
        steps: [
          'Set SAP WP alert at 80% (not 95%) in Solution Manager — gives 30 min lead time',
          'Review batch job scheduling before every month-end — defer heavy jobs to post-18:00',
          'Add month-end batch calendar to ZeroOps predictive window — pre-scale WPs at 06:00',
          'Consider background WP class for all FI period-end jobs to avoid dialog WP competition',
          'Review Azure VM size annually — file capacity CHG before hitting 85% sustained CPU',
        ],
      },
    ],
    relatedIncidents: ['INC0002068', 'INC0001844', 'INC0001712'],
    relatedAgents: ['RCA Engine', 'Remediation Agent', 'Capacity Planner'],
    lastUpdated: '2026-03-31',
    author: 'Raj Patel',
  },

  KB002: {
    summary:
      'Diagnosis and recovery procedures for IBM MQ consumer disconnects causing iDoc outbound queue backup in the SAP integration landscape, including OneEngine runbook execution and permanent auto-reconnect configuration.',
    sections: [
      {
        title: 'Overview',
        content:
          'The MQSeries iDoc outbound queue (SAPHDI.OUTBOUND) carries SAP-to-SAP ALE/iDoc messages between production systems. The MQ consumer thread connects from SAP CPI to IBM MQ. When the network experiences a blip or the SAP CPI pod restarts, the consumer disconnects. Without auto-reconnect configured, messages accumulate in the queue indefinitely — the consumer does not reconnect on its own. Messages are never lost (IBM MQ preserves them), but downstream SAP systems stop receiving updates until the consumer is restarted. ZeroOps Alert Correlator detects queue depth >50 messages as an alert threshold.',
      },
      {
        title: 'Diagnosis Steps',
        steps: [
          'Check queue depth: IBM MQ console → DISPLAY QLOCAL(SAPHDI.OUTBOUND) CURDEPTH',
          'Check consumer status: IBM MQ console → DISPLAY CONN(*) TYPE(CONN) — look for SAPHDI consumer',
          'Check SAP CPI integration flow: SAP CPI → Monitor → Integration Content — look for failed channels',
          'Check network events: ManageEngine OpManager → Partner DC fabric events at time of disconnect',
          'Verify message integrity: IBM MQ console → BROWSE messages — confirm no corruption',
          'Check auto-reconnect config: IBM MQ DEFINE CHANNEL — RECONNNECT field should be QMGR or YES',
        ],
      },
      {
        title: 'Resolution — OneEngine Runbook',
        steps: [
          'Trigger OneEngine runbook: MQ-CONSUMER-RESTART — this is the preferred automated path',
          'OneEngine will: stop the stalled consumer thread, clear connection state, restart cleanly',
          'Monitor queue drain: DISPLAY QLOCAL(SAPHDI.OUTBOUND) CURDEPTH — should reach 0 within 10 min',
          'If OneEngine unavailable: manual restart — SAP CPI → Integration Content → restart iDoc channel',
          'Validate downstream: SAP WE05 → check iDoc status 53 (processed) for all queued messages',
          'Confirm no iDocs in status 02 (error) or 04 (waiting) after queue drain',
        ],
      },
      {
        title: 'Apply Auto-Reconnect Config',
        steps: [
          'Via Ansible playbook: ansible-playbook mq-reconnect-config.yml — applies to all SAP MQ channels',
          'Key parameters: RECONNECT(QMGR), RECONNNECTQ(IBMDEFAULTQ), RECONNECTINT(5000), MAXRECONN(10)',
          'Apply without restart: ALTER CHANNEL(SAPHDI.OUTBOUND.CHANNEL) CHLTYPE(SVRCONN) RECONNECT(QMGR)',
          'Test: deliberately disconnect consumer and confirm auto-reconnect within 5 seconds',
          'Document in ServiceNow: note config applied and test result',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Always apply auto-reconnect config after any MQ consumer incident — this is the single most effective prevention',
          'Set MQ queue depth alert at 50 messages (not 500) — earlier warning gives 10+ minutes of lead time',
          'Add MQ consumer heartbeat: HBINT(30) — detects dead connections within 30 seconds',
          'Add dead-letter queue monitoring: alert if DLQ depth > 0 — indicates message processing failures',
          'Review network maintenance windows with Partner DC partner — always pre-drain MQ before maintenance',
        ],
      },
    ],
    relatedIncidents: ['INC0002074', 'INC0001980', 'INC0001712'],
    relatedAgents: ['Alert Correlator', 'RCA Engine', 'Remediation Agent'],
    lastUpdated: '2026-03-31',
    author: 'Liam Jennings',
  },

  KB003: {
    summary:
      'Right-sizing procedures for SAP ECC Azure IaaS VMs — confirming sustained CPU pressure, calculating cost delta, validating in dev, obtaining dual approval, and executing a controlled resize with minimum downtime.',
    sections: [
      {
        title: 'Overview',
        content:
          'AGFA runs SAP ECC (AP1, AP2, AP6, AP7, BP1, BP2, BP5, PP0, PP6, HP0, SP0, Portal, CRM) on Azure public cloud IaaS. The standard VM family is E-series (memory-optimised) appropriate for SAP workloads. As SAP user counts grow and batch workloads increase, VMs require periodic right-sizing. This is a planned change with cost implications and a brief downtime window — it is never an emergency auto-action. ZeroOps Capacity Planner files a CHG automatically when it detects >85% sustained CPU for more than 4 hours.',
      },
      {
        title: 'Confirm Resize is Needed',
        steps: [
          'Azure Monitor: confirm CPU >85% sustained for >4 hours — not a batch peak spike',
          'Check Azure Monitor: memory utilisation >80% — confirms E-series family appropriate, not D-series',
          'Check SAP CCMS: SM50 WP utilisation >80% correlating with Azure VM CPU — confirms SAP is the driver',
          'Review 30-day trend: Azure Monitor → Metrics → CPU — is growth linear or sudden?',
          'If sudden growth: investigate root cause before resizing — may be a runaway batch job or leak',
        ],
      },
      {
        title: 'Calculate Cost Delta',
        steps: [
          'Azure Portal → Cost Management → current VM size monthly cost',
          'Standard sizes: E8s_v5 ($620/mo) → E16s_v5 ($1,240/mo) → E32s_v5 ($1,660/mo) → E64s_v5 ($3,320/mo)',
          'Document delta in CHG request — Cloud Infrastructure owner must approve cost increase',
          'Include 12-month headroom forecast from Capacity Planner output in CHG justification',
        ],
      },
      {
        title: 'Validate in Azure Dev',
        steps: [
          'Raise Azure dev subscription resize request via Azure ARM API or Portal',
          'Deploy SAP test instance on target VM size — confirm SAP starts cleanly',
          'Run smoke test: dialog logon, report execution, batch job — confirm response times normal',
          'Record boot time: typically 10-15 min for SAP restart after resize',
          'Include dev validation evidence in CHG request',
        ],
      },
      {
        title: 'Production Resize Procedure',
        steps: [
          'Obtain dual approval: Cloud Infrastructure owner (cost) + BASIS admin (SAP downtime)',
          'Create ServiceNow maintenance window — notify all active SAP users via Teams minimum 2h in advance',
          'Coordinate with SAP users: confirm no critical batch jobs running at resize time',
          'Azure Portal or ARM: deallocate VM → change size → start VM (takes 5-10 min)',
          'SAP BASIS: start SAP services in correct order — DB, central instance, dialog instances',
          'Validate: SM50 WP count correct, SM21 clean, Azure Monitor CPU within expected range',
          'Update CMDB: change VM size field on SAP CI record in ServiceNow',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Review Azure VM sizing annually — schedule before hitting 85% sustained CPU',
          'ZeroOps Capacity Planner generates quarterly right-sizing report — review and action early',
          'Use Azure Advisor recommendations as a secondary signal — confirms Capacity Planner findings',
          'Plan resizes during quiet periods: avoid month-end, quarter-end, and year-end freeze windows',
        ],
      },
    ],
    relatedIncidents: ['INC0002068', 'INC0001844'],
    relatedAgents: [
      'Capacity Planner',
      'Change Validator',
      'Remediation Agent',
    ],
    lastUpdated: '2026-03-31',
    author: 'Anna Fischer',
  },

  KB004: {
    summary:
      'ServiceNow CMDB drift detection, risk assessment, and remediation procedures — preserving ZeroOps RCA topology accuracy and blast radius calculation integrity.',
    sections: [
      {
        title: 'Why CMDB Accuracy Matters for ZeroOps',
        content:
          'ZeroOps uses ServiceNow CMDB as the primary source of topology data for two critical functions: blast radius calculation (which teams and services are affected when a CI fails) and RCA topology traversal (tracing causal chains through dependency relationships). If a CI record has an incorrect owner, incorrect hosting environment, or incorrect dependency, ZeroOps will either over-notify (blast radius too large) or under-notify (blast radius too small), and RCA may trace the wrong causal path. CMDB accuracy is therefore directly linked to the quality of every automated remediation decision ZeroOps makes.',
      },
      {
        title: 'What Causes Drift',
        steps: [
          'Infrastructure changes applied without updating CMDB: Azure VM resizes, new deployments, decommissions',
          'SAP landscape changes: new instances, system copies, transport system changes',
          'Ownership changes: reorganisations, team changes not reflected in CI owner field',
          'Stale discovery: ServiceNow Discovery not running or failing silently on Partner DC agents',
          'Manual edits: incorrect data entered during incident resolution under time pressure',
        ],
      },
      {
        title: 'Detection — ZeroOps Automated Scan',
        steps: [
          'ZeroOps Change Validator runs weekly CMDB drift scan every Monday 02:00 UTC',
          'Scan compares: all CI attributes against ServiceNow Discovery data + Azure Resource Manager data',
          'Critical drift: hosting environment, CI owner, dependency relationships — flagged as P2',
          'Medium drift: version, IP address, team assignment — flagged as P3',
          'Alert raised in ServiceNow: INC created with full field-level diff attached',
        ],
      },
      {
        title: 'Remediation Procedure',
        steps: [
          'CMDB owner reviews full drift report — do not correct without understanding why drift occurred',
          'For Azure-hosted SAP CIs: verify against Azure Resource Manager — ARM is authoritative for hosting data',
          'For Partner DC CIs: verify against ManageEngine OpManager CMDB — OpManager is authoritative for DC',
          'Apply corrections in ServiceNow Update Sets — batch by risk level, critical first',
          'After applying: trigger ZeroOps re-scan to confirm 0 drift before closing incident',
          'Root cause each drift item: was it a process failure or a tooling failure?',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Make CMDB update a mandatory step in every Change Request — CHG closure requires CMDB sign-off',
          'Configure ServiceNow Discovery to run daily on Partner DC agents — alert if discovery job fails',
          'Connect Azure Resource Manager to ServiceNow Discovery — auto-sync Azure CI attributes',
          'Quarterly CMDB accuracy review: CMDB owner + IT Asset Manager + ZeroOps team',
          'ZeroOps weekly scan is the safety net — but process compliance prevents drift accumulating',
        ],
      },
    ],
    relatedIncidents: ['INC0002088'],
    relatedAgents: ['Change Validator', 'RCA Engine'],
    lastUpdated: '2026-03-31',
    author: 'Sofia Reyes',
  },

  KB005: {
    summary:
      'Jenkins build farm agent failure diagnosis and recovery — covering JVM OOM, Docker daemon crashes, and Partner DC network partition scenarios, with escalation guidance when confidence is below threshold.',
    sections: [
      {
        title: 'Overview',
        content:
          'Jenkins build farm runs on Kubernetes in the Partner DC. Each build agent runs as a K8s pod with a JVM process. The three most common failure modes are: (1) JVM OOM — agent -Xmx too low for large builds, causing OOM kill (48% of cases); (2) Docker daemon crash on the K8s node — affects all agents on that node (31% of cases); (3) Partner DC network partition — agents lose connectivity to Jenkins controller (21% of cases). If agent restart bounces within 10 minutes, the cause is almost certainly JVM OOM or a persistent Docker daemon issue — do not continue restarting. Escalate to L3 with the full diagnostic package.',
      },
      {
        title: 'Diagnosis Steps',
        steps: [
          'Check agent status: Jenkins UI → Manage Jenkins → Nodes and Clouds — identify offline agents',
          'Check K8s pod state: kubectl get pods -n jenkins -l component=agent — look for OOMKilled or CrashLoopBackOff',
          "Check OOM: kubectl describe pod <agent-pod> | grep -i oom or kubectl logs <agent-pod> --previous | grep 'OutOfMemory'",
          'Check Docker daemon: kubectl get events -n jenkins | grep FailedToCreatePodSandBox or DockerDaemon',
          'Check network: ManageEngine OpManager → Partner DC fabric → connectivity to Jenkins controller node',
          'Check build queue: Jenkins UI → Build Queue — note queue depth and job names for L3 context',
        ],
      },
      {
        title: 'Resolution — JVM OOM (Most Common)',
        steps: [
          'Confirm OOM via kubectl logs <pod> --previous | grep OutOfMemory or kubectl describe pod | grep OOMKilled',
          'Increase agent JVM: kubectl edit configmap jenkins-agent-config -n jenkins → set JAVA_OPTS -Xmx 2g (minimum)',
          'For large build agents (Maven, Gradle): set -Xmx 4g',
          'Rolling restart agents: kubectl rollout restart deployment/jenkins-agent -n jenkins',
          'Monitor: agent should stay online — if it bounces again within 10 min, escalate to L3',
        ],
      },
      {
        title: 'Resolution — Docker Daemon Crash',
        steps: [
          'Identify affected K8s node: kubectl get pods -n jenkins -o wide | grep offline agents',
          'On affected node: systemctl status docker — look for failed or inactive',
          'Restart Docker daemon: systemctl restart docker',
          'Drain and re-add node if Docker restart fails: kubectl drain <node> --ignore-daemonsets · fix · kubectl uncordon <node>',
          'Monitor: agents on that node should come online within 3 minutes of Docker daemon recovery',
        ],
      },
      {
        title: 'Escalation — When to Page L3',
        steps: [
          'Escalate immediately if: agent restart bounced within 10 minutes (indicates persistent root cause)',
          'Escalate if: multiple K8s nodes affected simultaneously (indicates infrastructure event)',
          'Escalate if: ZeroOps RCA confidence <70% after log analysis',
          'L3 diagnostic package should include: agent pod logs, Docker daemon state, K8s events last 2h, build queue depth and job names, OOM event timeline',
          'Do not attempt more than 2 restart cycles — escalate rather than loop',
        ],
      },
      {
        title: 'Prevention',
        steps: [
          'Set agent JVM minimum: -Xmx 2g for standard agents, -Xmx 4g for large-build agents',
          'Add K8s resource limits: requests.memory 2Gi, limits.memory 4Gi per agent pod',
          'Add Jenkins agent health alert: alert if offline_agents > 0 for more than 5 minutes',
          'Review build queue depth weekly — growing queue indicates agent capacity needs review',
          'Add Docker daemon health check to ManageEngine OpManager: alert if Docker not responding on any K8s node',
        ],
      },
    ],
    relatedIncidents: ['INC0002082'],
    relatedAgents: ['RCA Engine', 'Log Analyzer', 'Remediation Agent'],
    lastUpdated: '2026-03-31',
    author: 'Raj Patel',
  },

  KB006: {
    summary:
      'Master ZeroOps AIOps autonomous remediation playbook for AGFA HealthCare IT Operations — authority levels, OneEngine integration, SAP and Azure governance policies, and audit trail requirements.',
    sections: [
      {
        title: 'Remediation Authority Levels',
        content:
          'ZeroOps uses a three-tier authority model for AGFA IT Operations. TIER 1 (Silent Auto, Pillar 1): Risk score < 25, reversible in < 5 min, no user impact — execute autonomously via OneEngine, log to audit trail, notify NOC via Teams. Examples: MQ consumer restart, batch job monitoring, disk space alerts, config drift detection. TIER 2 (HiTL, Pillar 2): Risk score 25-70, potential user impact, or cost implications — prepare full remediation plan, present to NOC operator or system owner, explicit approval required before execution. Examples: SAP WP allocation change, Azure VM resize, batch job deferral. TIER 3 (Human-Led, Pillar 3): Risk score > 70, SAP production changes, CMDB corrections, Azure cost changes > $500/month — AI provides diagnostic brief and ranked options, senior engineer or system owner executes manually.',
      },
      {
        title: 'OneEngine Integration',
        steps: [
          'ZeroOps is the reasoning layer — OneEngine is the execution layer. ZeroOps decides what to do; OneEngine does it.',
          'All Tier 1 automated actions are triggered via OneEngine runbooks — never direct API calls without OneEngine logging',
          'OneEngine runbook library covers: MQ-CONSUMER-RESTART, SAP-WP-MONITOR, JENKINS-AGENT-RESTART, AZURE-ALERT-ROUTE',
          'Custom runbooks: submit to OneEngine library via ServiceNow CHG — ZeroOps team validates before activation',
          'OneEngine execution log is part of the ZeroOps audit trail — both systems must show matching action records',
        ],
      },
      {
        title: 'SAP-Specific Governance',
        steps: [
          'Any SAP production parameter change (RZ10) requires BASIS admin approval — regardless of risk score',
          'SAP work process configuration changes require a maintenance window notification to active users',
          'SAP Azure VM resize requires dual approval: Cloud Infrastructure owner (cost) + BASIS admin (downtime)',
          'All SAP CHG records must reference the Azure VM CI in CMDB — ZeroOps validates this automatically',
          'Month-end freeze window (last 3 business days of month): no SAP changes without CIO sign-off',
        ],
      },
      {
        title: 'Azure IaaS Governance',
        steps: [
          'Azure VM resize: always requires Cloud Infrastructure owner approval — no exceptions',
          'Azure cost increase > $200/month: requires budget holder notification minimum 24h before execution',
          'Azure changes must be validated in dev subscription before production — ZeroOps Capacity Planner does this automatically',
          'ExpressRoute changes: require partner DC coordination — minimum 48h notice to network team',
          'All Azure actions logged to Azure Activity Log AND ZeroOps audit trail — both required for compliance',
        ],
      },
      {
        title: 'Audit Trail Requirements',
        steps: [
          'All auto-remediation actions logged: timestamp, agent, action, tool, parameters, outcome, OneEngine runbook ID',
          'All HiTL approvals logged: approver identity, decision timestamp, annotation',
          'All L3 escalations logged: trigger reason, confidence score, diagnostic package sent, resolution time',
          'Audit trail retained minimum 7 years — AGFA corporate compliance requirement',
          'Monthly audit trail review required — ZeroOps generates automated monthly report for CIO briefing',
        ],
      },
    ],
    relatedIncidents: ['INC0002074', 'INC0002068', 'INC0002088', 'INC0002082'],
    relatedAgents: [
      'Alert Correlator',
      'RCA Engine',
      'Remediation Agent',
      'Change Validator',
    ],
    lastUpdated: '2026-03-31',
    author: 'North Star Platform Team',
  },
};
