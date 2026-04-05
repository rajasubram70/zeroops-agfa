// ─── AGFA HEALTHCARE IT — WORKFLOW SCENARIOS (IT OPERATIONS) ──────────
// 5 scenarios covering the correct scope: SAP on Azure, MQSeries,
// ServiceNow CMDB, Azure VM scaling, Jenkins — all within IT Ops remit.

export const SCENARIOS_AGFA = [
  // ── SCENARIO 1: P1 SILENT AUTO — MQSERIES iDOC RECOVERY ──────────
  {
    id: 'mq-idoc-recovery',
    pillar: 1,
    pillarLabel: 'Mostly Silent Auto  ·  1 HiTL gate',
    pillarColor: '#2563EB',
    title: 'MQSeries — iDoc Outbound Queue Recovery',
    subtitle:
      '312 iDoc messages stalled · MQ consumer disconnected · SAP integration halted · OneEngine executes',
    incident: 'INC0002074',
    appId: 'mqseries',
    category: 'Availability',
    riskScore: 18,
    blastRadius:
      'MEDIUM — SAP-to-SAP iDoc flows stalled · downstream systems not receiving updates',
    reversibility:
      'HIGH — MQ consumer restart fully reversible · no data loss · messages preserved in queue',
    slaStatus: 'P2 · 8h SLA · 22 min elapsed',
    whyHitl:
      'MQ consumer restart is low risk and fully reversible — queue messages are never lost. ZeroOps auto-executes via OneEngine after a single NOC acknowledgement. Historical precedent: INC0001980 resolved identically in 8 minutes.',
    agentsInvolved: [
      'Alert Correlator',
      'RCA Engine',
      'Remediation Agent',
      'Log Analyzer',
    ],
    remediationPlan: [
      {
        n: 1,
        act: 'Confirm MQ consumer offline and queue depth: runmqsc — DISPLAY QLOCAL CURDEPTH',
        risk: 'LOW',
        auto: true,
        tool: 'IBM MQ API',
      },
      {
        n: 2,
        act: 'Verify queue message integrity — no corruption · all 312 messages intact',
        risk: 'LOW',
        auto: true,
        tool: 'IBM MQ API',
      },
      {
        n: 3,
        act: 'Restart MQ consumer via OneEngine runbook: MQ-CONSUMER-RESTART',
        risk: 'LOW',
        auto: true,
        tool: 'OneEngine',
      },
      {
        n: 4,
        act: 'Monitor queue drain — target 0 messages within 10 minutes',
        risk: 'LOW',
        auto: true,
        tool: 'Prometheus',
      },
      {
        n: 5,
        act: 'Validate downstream SAP systems received all 312 iDocs via WE05',
        risk: 'LOW',
        auto: true,
        tool: 'SAP Solution Manager',
      },
      {
        n: 6,
        act: 'Apply MQ auto-reconnect config: ReconnectDelay=5000, MaxReconnects=10',
        risk: 'LOW',
        auto: true,
        tool: 'Ansible',
      },
      {
        n: 7,
        act: 'Auto-resolve INC0002074 in ServiceNow · notify SAP BASIS team',
        risk: 'LOW',
        auto: true,
        tool: 'ServiceNow',
      },
    ],
    steps: [
      {
        id: 'detect',
        label: 'Detect',
        icon: '👁',
        type: 'auto',
        agent: 'IBM MQ Monitor / Alert Correlator',
        duration: 1600,
        events: [
          {
            t: 300,
            msg: '[IBM MQ] Alert: SAPHDI.OUTBOUND queue depth 312 — consumer offline',
            kind: 'warn',
          },
          {
            t: 900,
            msg: '[Alert Correlator] 47 MQ alerts → 1 incident · P2 threshold breached',
            kind: 'info',
          },
          {
            t: 1400,
            msg: '[Alert Correlator] INC0002074 created · routing to RCA Engine',
            kind: 'info',
          },
        ],
        summary: 'Queue depth 312 · consumer offline · INC0002074 created',
        metric: { label: 'Queue', value: '312 msgs' },
      },

      {
        id: 'correlate',
        label: 'RCA',
        icon: '🔍',
        type: 'auto',
        agent: 'RCA Engine (Claude Sonnet)',
        duration: 2800,
        events: [
          {
            t: 400,
            msg: '[RCA Engine] Checking MQ consumer thread status — offline since 15:48:22',
            kind: 'warn',
          },
          {
            t: 1100,
            msg: '[RCA Engine] Network blip at 15:48 caused consumer disconnect — no reconnect',
            kind: 'warn',
          },
          {
            t: 2000,
            msg: '[RCA Engine] Vector match: INC0001980 (96% similarity) — resolved in 8 min',
            kind: 'info',
          },
          {
            t: 2600,
            msg: '[RCA Engine] ROOT CAUSE: MQ consumer disconnect · no auto-reconnect config',
            kind: 'warn',
          },
        ],
        summary: 'Consumer disconnect confirmed · 96% match · runbook ready',
        metric: { label: 'Confidence', value: '96%' },
      },

      {
        id: 'approve',
        label: 'Approve',
        icon: '🤔',
        type: 'hitl',
        agent: 'NOC Operator',
        duration: null,
        events: [
          {
            t: 0,
            msg: '[Workflow] ⏸ HiTL checkpoint · risk 18/100 · conservative action',
            kind: 'warn',
          },
          {
            t: 400,
            msg: '[HiTL] Teams #p2-integration alerted · 312 messages intact in queue',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[HiTL] Proposed: consumer restart via OneEngine · reversible · no data loss',
            kind: 'info',
          },
        ],
        summary: 'Awaiting NOC approval · all messages preserved',
        metric: { label: 'Status', value: 'WAITING' },
      },

      {
        id: 'remediate',
        label: 'Remediate',
        icon: '⚡',
        type: 'auto',
        agent: 'Remediation Agent → OneEngine',
        duration: 3600,
        events: [
          {
            t: 200,
            msg: '[Remediation] Approved · triggering OneEngine: MQ-CONSUMER-RESTART',
            kind: 'success',
          },
          {
            t: 900,
            msg: '[OneEngine] MQ consumer SAPHDI.OUTBOUND restarting...',
            kind: 'info',
          },
          {
            t: 1800,
            msg: '[OneEngine] Consumer online · queue draining: 312 → 187 → 44 → 0 msgs',
            kind: 'success',
          },
          {
            t: 2800,
            msg: '[Remediation] Queue empty · all 312 iDocs delivered',
            kind: 'success',
          },
          {
            t: 3400,
            msg: '[Remediation] Applying MQ auto-reconnect config via Ansible',
            kind: 'info',
          },
        ],
        summary:
          'Consumer restarted · 312 iDocs delivered · reconnect config applied',
        metric: { label: 'Queue', value: '0 msgs ✓' },
      },

      {
        id: 'validate',
        label: 'Validate',
        icon: '✅',
        type: 'auto',
        agent: 'SAP Solution Manager',
        duration: 1800,
        events: [
          {
            t: 500,
            msg: '[Validator] WE05: all 312 iDocs status 53 (processed) ✓',
            kind: 'success',
          },
          {
            t: 1100,
            msg: '[Validator] MQ consumer heartbeat: connected · reconnect policy active ✓',
            kind: 'success',
          },
          {
            t: 1700,
            msg: '[Validator] Downstream SAP systems updated · integration healthy ✓',
            kind: 'success',
          },
        ],
        summary: 'All iDocs delivered · MQ healthy · reconnect policy active',
        metric: { label: 'Health', value: '✓ GREEN' },
      },

      {
        id: 'close',
        label: 'Close',
        icon: '🏁',
        type: 'auto',
        agent: 'ServiceNow + Ansible',
        duration: 900,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] INC0002074 → Auto-Resolved · MTTR 8m 14s',
            kind: 'success',
          },
          {
            t: 700,
            msg: '[ServiceNow] SAP BASIS team notified · reconnect config documented in KB',
            kind: 'info',
          },
        ],
        summary: 'INC0002074 closed · MTTR 8m 14s · KB updated',
        metric: { label: 'MTTR', value: '8m 14s' },
      },
    ],
    outcome: {
      mttr: '8m 14s',
      saved: '~52 min (86%)',
      agents: 4,
      autoSteps: 6,
      hitlSteps: 1,
      sla: 'P2 — well within 8h SLA',
      result:
        '312 iDocs delivered · MQ consumer healthy · auto-reconnect prevents recurrence',
    },
  },

  // ── SCENARIO 2: P2 HiTL — SAP AP1 MONTH-END WP SATURATION ────────
  {
    id: 'sap-wp-saturation',
    pillar: 2,
    pillarLabel: 'HiTL-Balanced  ·  2 approval gates',
    pillarColor: '#D97706',
    title: 'SAP AP1 — Month-End Work Process Saturation',
    subtitle:
      'WP saturation 89% · 47 finance users blocked · period-end at risk · BASIS admin approval required',
    incident: 'INC0002068',
    appId: 'sap-ap1',
    category: 'Performance',
    riskScore: 58,
    blastRadius:
      'HIGH — 47 finance users blocked · month-end close deadline today · AP1 on Azure VM',
    reversibility:
      'MEDIUM — WP config change requires SAP work process restart · 5 min downtime window',
    slaStatus: 'P2 · 8h SLA · 5h left · month-end deadline 18:00',
    whyHitl:
      'SAP work process configuration changes affect all active dialog users. Even a 5-minute restart window during month-end could cause in-progress postings to fail. Risk score 58 requires BASIS admin sign-off. ZeroOps prepares the full remediation plan and staging validation — the human only approves the timing.',
    agentsInvolved: [
      'RCA Engine',
      'Change Validator',
      'Remediation Agent',
      'Capacity Planner',
    ],
    remediationPlan: [
      {
        n: 1,
        act: 'Confirm WP saturation via SM50 — identify blocking batch jobs',
        risk: 'LOW',
        auto: true,
        tool: 'SAP CCMS API',
      },
      {
        n: 2,
        act: 'Identify reschedulable batch jobs in SM37 — defer non-critical to 20:00',
        risk: 'LOW',
        auto: true,
        tool: 'SAP CCMS API',
      },
      {
        n: 3,
        act: 'APPROVAL 1: BASIS admin confirms batch jobs safe to defer',
        risk: 'MEDIUM',
        auto: false,
        tool: 'HiTL Gate',
      },
      {
        n: 4,
        act: 'Reschedule identified batch jobs via SM37 · monitor WP utilisation drop',
        risk: 'LOW',
        auto: true,
        tool: 'SAP Solution Manager',
      },
      {
        n: 5,
        act: 'If WP still >70%: increase dialog WP allocation in RZ10 (+5 WPs)',
        risk: 'MEDIUM',
        auto: true,
        tool: 'SAP CCMS API',
      },
      {
        n: 6,
        act: 'APPROVAL 2: BASIS admin approves WP config change and restart window',
        risk: 'HIGH',
        auto: false,
        tool: 'HiTL Gate',
      },
      {
        n: 7,
        act: 'Apply WP config · warm restart SAP · validate 47 users back online',
        risk: 'MEDIUM',
        auto: true,
        tool: 'SAP Solution Manager',
      },
    ],
    steps: [
      {
        id: 'detect',
        label: 'Assess',
        icon: '🔍',
        type: 'auto',
        agent: 'SAP Solution Manager / RCA Engine',
        duration: 2200,
        events: [
          {
            t: 400,
            msg: '[SAP SOLMAN] Alert: rdisp/max_wprun_time exceeded · SM21 ABAP dumps 23',
            kind: 'warn',
          },
          {
            t: 1000,
            msg: '[RCA Engine] SM50: 89/100 dialog WPs occupied · 47 users timing out',
            kind: 'warn',
          },
          {
            t: 1700,
            msg: '[RCA Engine] Month-end batch FI_POST_CLOSE consuming 31 WPs — deferrable',
            kind: 'info',
          },
        ],
        summary:
          '89% WP saturation · 31 WPs held by deferrable batch · 47 users blocked',
        metric: { label: 'WP Util', value: '89%' },
      },

      {
        id: 'correlate',
        label: 'Blast Radius',
        icon: '🗺',
        type: 'auto',
        agent: 'Change Validator',
        duration: 1600,
        events: [
          {
            t: 400,
            msg: '[Change Validator] CMDB: SAP AP1 on Azure VM Standard_E16s_v5',
            kind: 'info',
          },
          {
            t: 900,
            msg: '[Change Validator] Impact: 47 finance users · month-end deadline 18:00',
            kind: 'warn',
          },
          {
            t: 1400,
            msg: '[Change Validator] Deferrable: FI_POST_CLOSE, MM_CLOSE — post-deadline OK',
            kind: 'info',
          },
        ],
        summary:
          '47 users · month-end deadline 18:00 · 2 batch jobs deferrable',
        metric: { label: 'Deadline', value: '18:00' },
      },

      {
        id: 'rca',
        label: 'Stage',
        icon: '🧪',
        type: 'auto',
        agent: 'Remediation Agent',
        duration: 2000,
        events: [
          {
            t: 400,
            msg: '[Remediation] SM37 analysis: FI_POST_CLOSE and MM_CLOSE safe to defer',
            kind: 'info',
          },
          {
            t: 1100,
            msg: '[Remediation] Proposed defer time: 20:00 · post deadline · low user impact',
            kind: 'info',
          },
          {
            t: 1800,
            msg: '[Remediation] Simulation: WP relief to 54% after deferral',
            kind: 'success',
          },
        ],
        summary: 'Deferral plan prepared · WP simulation: 89% → 54%',
        metric: { label: 'Projected', value: '54% WP' },
      },

      {
        id: 'approve',
        label: 'BASIS Approve',
        icon: '🤔',
        type: 'hitl',
        agent: 'SAP BASIS Admin',
        duration: null,
        events: [
          {
            t: 0,
            msg: '[Workflow] ⏸ PAUSE — BASIS admin: confirm batch jobs safe to defer',
            kind: 'warn',
          },
          {
            t: 400,
            msg: '[HiTL] Teams alert: FI_POST_CLOSE + MM_CLOSE · defer to 20:00?',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[HiTL] Impact: 47 users unblocked · month-end posting continues',
            kind: 'info',
          },
        ],
        summary: 'Awaiting BASIS admin batch deferral approval',
        metric: { label: 'Status', value: 'WAITING' },
      },

      {
        id: 'remediate',
        label: 'Remediate',
        icon: '⚡',
        type: 'auto',
        agent: 'Remediation Agent',
        duration: 3800,
        events: [
          {
            t: 200,
            msg: '[Remediation] Approved · deferring FI_POST_CLOSE and MM_CLOSE to 20:00',
            kind: 'success',
          },
          {
            t: 1200,
            msg: '[Remediation] SM37: jobs rescheduled · monitoring WP utilisation',
            kind: 'info',
          },
          {
            t: 2000,
            msg: '[Remediation] WP utilisation: 89% → 61% → 48% — stable at 48%',
            kind: 'success',
          },
          {
            t: 2800,
            msg: '[Remediation] Applying +5 dialog WPs via RZ10 for added headroom',
            kind: 'info',
          },
          {
            t: 3500,
            msg: '[Remediation] SAP warm restart complete · all WPs accepting dialog sessions',
            kind: 'success',
          },
        ],
        summary: 'Batch deferred · WP 89% → 43% · 47 users back online',
        metric: { label: 'WP Util', value: '43% ✓' },
      },

      {
        id: 'validate',
        label: 'Validate',
        icon: '✅',
        type: 'auto',
        agent: 'SAP Solution Manager',
        duration: 1800,
        events: [
          {
            t: 500,
            msg: '[Validator] SM50: 43/100 dialog WPs · all users responding ✓',
            kind: 'success',
          },
          {
            t: 1100,
            msg: '[Validator] SM21: 0 ABAP dumps in 10 min post-restart ✓',
            kind: 'success',
          },
          {
            t: 1700,
            msg: '[Validator] Month-end FI posting: users processing normally ✓',
            kind: 'success',
          },
        ],
        summary: 'WP 43% · 0 ABAP dumps · month-end posting restored',
        metric: { label: 'Health', value: '✓ GREEN' },
      },

      {
        id: 'close',
        label: 'Close',
        icon: '🏁',
        type: 'auto',
        agent: 'ServiceNow',
        duration: 900,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] INC0002068 → Resolved · MTTR 28m · within 8h SLA',
            kind: 'success',
          },
          {
            t: 700,
            msg: '[Capacity] CHG filed: SAP AP1 Azure VM review for E32s_v5 scale-up',
            kind: 'info',
          },
        ],
        summary: 'INC0002068 closed · MTTR 28m · VM resize CHG filed',
        metric: { label: 'MTTR', value: '28 min' },
      },
    ],
    outcome: {
      mttr: '28 min',
      saved: '~2.5h manual',
      agents: 4,
      autoSteps: 5,
      hitlSteps: 2,
      sla: 'P2 — SLA met · deadline met',
      result:
        '47 finance users restored · month-end close on track · Azure VM resize CHG raised',
    },
  },

  // ── SCENARIO 3: P2 HiTL — SAP AZURE VM EMERGENCY SCALE-UP ────────
  {
    id: 'sap-azure-vm-scaleup',
    pillar: 2,
    pillarLabel: 'HiTL-Gated Cloud Action  ·  2 approval gates',
    pillarColor: '#D97706',
    title: 'SAP AP1 — Azure VM Emergency Scale-Up',
    subtitle:
      'Azure VM CPU 94% sustained · E16s_v5 exhausted · scale to E32s_v5 · cloud team approval required',
    incident: 'CHG0007901',
    appId: 'azure-iaas-sap',
    category: 'Capacity',
    riskScore: 64,
    blastRadius:
      'HIGH — SAP AP1 on Azure · all dialog users during 5 min resize window · +$420/month cost',
    reversibility:
      'MEDIUM — resize reversible but requires second downtime window · cost impact ongoing',
    slaStatus:
      'Capacity SLA: act within 4h of sustained >90% CPU · 2h 40min elapsed',
    whyHitl:
      'Azure VM resize requires a brief SAP service interruption and incurs +$420/month cost increase. Risk score 64 requires approval from Cloud Infrastructure owner and BASIS admin. ZeroOps validates the resize in Azure dev subscription, calculates cost delta, and stages the change — humans decide timing and budget authorisation.',
    agentsInvolved: [
      'Capacity Planner',
      'Change Validator',
      'Remediation Agent',
      'RCA Engine',
    ],
    remediationPlan: [
      {
        n: 1,
        act: 'Confirm Azure VM CPU sustained >90% — not a transient spike via Azure Monitor',
        risk: 'LOW',
        auto: true,
        tool: 'Azure Monitor',
      },
      {
        n: 2,
        act: 'Calculate cost delta: E16s_v5 ($1,240/mo) → E32s_v5 ($1,660/mo) = +$420/mo',
        risk: 'LOW',
        auto: true,
        tool: 'Azure Cost API',
      },
      {
        n: 3,
        act: 'Validate resize in Azure dev subscription — confirm SAP starts on E32s_v5',
        risk: 'LOW',
        auto: true,
        tool: 'Azure ARM API',
      },
      {
        n: 4,
        act: 'APPROVAL 1: Cloud Infrastructure owner approves cost + resize',
        risk: 'MEDIUM',
        auto: false,
        tool: 'HiTL Gate',
      },
      {
        n: 5,
        act: 'Schedule 5 min maintenance window · notify 47 affected SAP users via Teams',
        risk: 'LOW',
        auto: true,
        tool: 'ServiceNow',
      },
      {
        n: 6,
        act: 'APPROVAL 2: BASIS admin confirms SAP shutdown sequence and timing',
        risk: 'HIGH',
        auto: false,
        tool: 'HiTL Gate',
      },
      {
        n: 7,
        act: 'Execute Azure VM resize · restart SAP · validate all services healthy',
        risk: 'HIGH',
        auto: true,
        tool: 'Azure ARM + SAP CCMS',
      },
    ],
    steps: [
      {
        id: 'detect',
        label: 'Diagnose',
        icon: '🔍',
        type: 'auto',
        agent: 'Azure Monitor / Capacity Planner',
        duration: 2400,
        events: [
          {
            t: 400,
            msg: '[Azure Monitor] SAP AP1 CPU: 94% sustained 2h 40min — Standard_E16s_v5',
            kind: 'warn',
          },
          {
            t: 1100,
            msg: '[Capacity Planner] CPU trend: 78% avg last 30d — consistent growth',
            kind: 'warn',
          },
          {
            t: 1900,
            msg: '[Capacity Planner] Recommendation: scale to E32s_v5 · 32 vCPU · 256GB RAM',
            kind: 'info',
          },
          {
            t: 2200,
            msg: '[Change Validator] Risk 64 · cost +$420/mo · dual approval required',
            kind: 'warn',
          },
        ],
        summary: 'CPU 94% sustained · E32s_v5 recommended · +$420/mo delta',
        metric: { label: 'CPU', value: '94% sustained' },
      },

      {
        id: 'correlate',
        label: 'Cost & Stage',
        icon: '💰',
        type: 'auto',
        agent: 'Azure Cost API / Remediation Agent',
        duration: 2200,
        events: [
          {
            t: 400,
            msg: '[Azure Cost] E16s_v5: $1,240/mo → E32s_v5: $1,660/mo · delta +$420/mo',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[Remediation] Validating resize in Azure dev subscription...',
            kind: 'info',
          },
          {
            t: 1800,
            msg: '[Remediation] Dev validation passed: SAP started on E32s_v5 in 12 min',
            kind: 'success',
          },
          {
            t: 2100,
            msg: '[Remediation] Resize plan ready · staging validated',
            kind: 'success',
          },
        ],
        summary:
          '+$420/mo cost delta · dev staging validated · 12 min boot confirmed',
        metric: { label: 'Cost Delta', value: '+$420/mo' },
      },

      {
        id: 'rca',
        label: 'Notify Users',
        icon: '📢',
        type: 'auto',
        agent: 'ServiceNow',
        duration: 1200,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] Maintenance window created: 15:30-15:35 · 5 min',
            kind: 'info',
          },
          {
            t: 800,
            msg: '[ServiceNow] 47 SAP users notified: Teams message + email',
            kind: 'info',
          },
          {
            t: 1100,
            msg: '[ServiceNow] CHG0007901 raised · awaiting dual approval',
            kind: 'info',
          },
        ],
        summary: '47 users notified · CHG0007901 raised · window 15:30-15:35',
        metric: { label: 'Window', value: '15:30 UTC' },
      },

      {
        id: 'approve',
        label: 'Cloud Approve',
        icon: '🤔',
        type: 'hitl',
        agent: 'Cloud Infrastructure Owner',
        duration: null,
        events: [
          {
            t: 0,
            msg: '[Workflow] ⏸ PAUSE — Cloud Infrastructure owner approval required',
            kind: 'warn',
          },
          {
            t: 400,
            msg: '[HiTL] Sent: CPU trend, cost delta +$420/mo, staging results, rollback plan',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[HiTL] Rollback: resize to E16s_v5 available if needed (second window)',
            kind: 'info',
          },
        ],
        summary: 'Awaiting Cloud Infrastructure owner budget approval',
        metric: { label: 'Status', value: 'WAITING' },
      },

      {
        id: 'remediate',
        label: 'Resize & Start',
        icon: '⚡',
        type: 'auto',
        agent: 'Azure ARM + SAP CCMS',
        duration: 4800,
        events: [
          {
            t: 200,
            msg: '[Remediation] Dual approval received · initiating Azure VM resize',
            kind: 'success',
          },
          {
            t: 1200,
            msg: '[Azure ARM] Deallocating SAP AP1 VM · resize in progress...',
            kind: 'info',
          },
          {
            t: 2500,
            msg: '[Azure ARM] Resized to Standard_E32s_v5 · 32 vCPU · 256GB RAM',
            kind: 'success',
          },
          {
            t: 3400,
            msg: '[SAP CCMS] SAP AP1 starting · work processes initialising...',
            kind: 'info',
          },
          {
            t: 4500,
            msg: '[SAP CCMS] All WPs healthy · dialog users can reconnect',
            kind: 'success',
          },
        ],
        summary:
          'Azure VM resized to E32s_v5 · SAP restarted · all WPs healthy',
        metric: { label: 'VM Size', value: 'E32s_v5 ✓' },
      },

      {
        id: 'validate',
        label: 'Validate',
        icon: '✅',
        type: 'auto',
        agent: 'Azure Monitor + SAP CCMS',
        duration: 1800,
        events: [
          {
            t: 500,
            msg: '[Azure Monitor] CPU: 94% → 41% · headroom healthy ✓',
            kind: 'success',
          },
          {
            t: 1100,
            msg: '[SAP CCMS] SM50: 44/200 WPs active · dialog response 0.9s ✓',
            kind: 'success',
          },
          {
            t: 1700,
            msg: '[Validator] 47 users reconnected · all SAP functions nominal ✓',
            kind: 'success',
          },
        ],
        summary:
          'CPU 41% · WP healthy · 47 users reconnected · 5 min window met',
        metric: { label: 'CPU', value: '41% ✓' },
      },

      {
        id: 'close',
        label: 'Close',
        icon: '🏁',
        type: 'auto',
        agent: 'ServiceNow',
        duration: 900,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] CHG0007901 → Implemented · 4m 50s maintenance window',
            kind: 'success',
          },
          {
            t: 700,
            msg: '[Capacity] Forecast: E32s_v5 provides 18-month headroom at current growth',
            kind: 'info',
          },
        ],
        summary:
          'CHG0007901 closed · resize complete · 18-month headroom confirmed',
        metric: { label: 'Outcome', value: 'SUCCESS' },
      },
    ],
    outcome: {
      mttr: '~35 min end-to-end',
      saved: '~3h manual cloud ops',
      agents: 4,
      autoSteps: 5,
      hitlSteps: 2,
      sla: 'Within 4h capacity SLA',
      result:
        'SAP AP1 on E32s_v5 · CPU 94%→41% · 18-month headroom · 5 min downtime window',
    },
  },

  // ── SCENARIO 4: P3 HUMAN-LED — SERVICENOW CMDB DRIFT ─────────────
  {
    id: 'cmdb-drift-remediation',
    pillar: 3,
    pillarLabel: 'AI-Assisted Human Decision  ·  Human executes',
    pillarColor: '#16A34A',
    title: 'ServiceNow CMDB — Configuration Drift Remediation',
    subtitle:
      '47 CI records drifted from approved baseline · compliance risk · ZeroOps RCA accuracy at risk',
    incident: 'INC0002088',
    appId: 'servicenow',
    category: 'Config Drift',
    riskScore: 72,
    blastRadius:
      'HIGH — CMDB is source of truth for ZeroOps blast radius analysis · incorrect CIs corrupt all RCA decisions',
    reversibility:
      'LOW — CMDB corrections update source of truth · incorrect rollback introduces more drift',
    slaStatus: 'Config SLA: remediate within 24h of detection · 6h elapsed',
    whyHitl:
      'CMDB is the foundation of every ZeroOps blast radius calculation. Incorrect corrections could cause ZeroOps to misattribute incidents or underestimate blast radius. Risk score 72 — CMDB owner must review every proposed correction. AI provides the full diff and correction scripts; human validates each record before execution.',
    agentsInvolved: [
      'Change Validator',
      'RCA Engine',
      'Log Analyzer',
      'Remediation Agent',
    ],
    remediationPlan: [
      {
        n: 1,
        act: 'AI scans CMDB: compare all CI attributes against discovery data baseline',
        risk: 'LOW',
        auto: true,
        tool: 'ServiceNow API',
      },
      {
        n: 2,
        act: 'AI generates: full drift report — 47 CIs · field-level diff · risk ranking',
        risk: 'LOW',
        auto: true,
        tool: 'Change Validator',
      },
      {
        n: 3,
        act: 'AI prepares: correction script for each CI with before/after values + rollback',
        risk: 'LOW',
        auto: true,
        tool: 'RCA Engine + KB',
      },
      {
        n: 4,
        act: 'HUMAN DECISION: CMDB owner reviews each correction — approve or override',
        risk: 'HIGH',
        auto: false,
        tool: 'Human Review',
      },
      {
        n: 5,
        act: 'Human applies corrections in batches via ServiceNow Update Sets',
        risk: 'HIGH',
        auto: false,
        tool: 'Human + ServiceNow',
      },
      {
        n: 6,
        act: 'AI validates: re-scan confirms all 47 CIs match approved baseline',
        risk: 'LOW',
        auto: true,
        tool: 'ServiceNow API',
      },
      {
        n: 7,
        act: 'AI enables: weekly automated CMDB drift scan going forward',
        risk: 'LOW',
        auto: true,
        tool: 'ServiceNow + ZeroOps',
      },
    ],
    steps: [
      {
        id: 'detect',
        label: 'Scan',
        icon: '🔍',
        type: 'auto',
        agent: 'Change Validator / ServiceNow API',
        duration: 2400,
        events: [
          {
            t: 400,
            msg: '[Change Validator] CMDB drift scan: comparing 2,847 CI records vs baseline',
            kind: 'info',
          },
          {
            t: 1200,
            msg: '[Change Validator] 47 CIs drifted: 23 server CIs · 14 app CIs · 10 network',
            kind: 'warn',
          },
          {
            t: 2000,
            msg: '[Change Validator] Critical: 8 SAP CIs with incorrect Azure hosting tags',
            kind: 'warn',
          },
          {
            t: 2300,
            msg: '[Change Validator] Drift report generated · awaiting human review',
            kind: 'info',
          },
        ],
        summary: '47 CIs drifted · 8 critical SAP CIs · report ready',
        metric: { label: 'Drift', value: '47 CIs' },
      },

      {
        id: 'correlate',
        label: 'Risk Rank',
        icon: '📋',
        type: 'auto',
        agent: 'RCA Engine',
        duration: 1800,
        events: [
          {
            t: 400,
            msg: '[RCA Engine] Ranking drift: which CIs affect RCA blast radius most',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[RCA Engine] Critical: 8 SAP Azure CIs affect 12 blast radius calculations',
            kind: 'warn',
          },
          {
            t: 1600,
            msg: '[RCA Engine] Medium: 14 app CIs affect health drill-down accuracy',
            kind: 'info',
          },
        ],
        summary: '8 critical SAP CIs · 14 medium app CIs · 25 low risk',
        metric: { label: 'Critical', value: '8 CIs' },
      },

      {
        id: 'rca',
        label: 'AI Prepares',
        icon: '🧠',
        type: 'auto',
        agent: 'RCA Engine + Change Validator',
        duration: 2600,
        events: [
          {
            t: 400,
            msg: '[RCA Engine] Generating correction scripts for 47 CIs...',
            kind: 'info',
          },
          {
            t: 1300,
            msg: '[RCA Engine] Scripts include: before/after values + rollback capability',
            kind: 'info',
          },
          {
            t: 2000,
            msg: '[RCA Engine] 3 ServiceNow Update Sets prepared — batched by risk level',
            kind: 'info',
          },
          {
            t: 2500,
            msg: '[RCA Engine] CMDB owner briefing ready — full diff and rationale per CI',
            kind: 'success',
          },
        ],
        summary: 'Correction scripts ready · 3 Update Sets · briefing prepared',
        metric: { label: 'Scripts', value: 'READY' },
      },

      {
        id: 'approve',
        label: 'Owner Reviews',
        icon: '👤',
        type: 'hitl',
        agent: 'CMDB Owner / IT Asset Manager',
        duration: null,
        events: [
          {
            t: 0,
            msg: '[Workflow] ⏸ HUMAN REVIEW — CMDB owner must validate each correction',
            kind: 'warn',
          },
          {
            t: 400,
            msg: '[HiTL] Drift report sent: 47 CIs · field diffs · risk ranking · scripts',
            kind: 'info',
          },
          {
            t: 1000,
            msg: '[HiTL] Critical batch: 8 SAP CIs — Azure hosting tags and owner fields',
            kind: 'warn',
          },
          {
            t: 1600,
            msg: '[HiTL] AI suggestion: apply critical batch first · validate before medium',
            kind: 'info',
          },
        ],
        summary: 'Awaiting CMDB owner validation of 47 CI corrections',
        metric: { label: 'Status', value: 'HUMAN REQ.' },
      },

      {
        id: 'remediate',
        label: 'Human Applies',
        icon: '🧑',
        type: 'hitl',
        agent: 'CMDB Owner (AI-guided)',
        duration: 3600,
        events: [
          {
            t: 300,
            msg: '[CMDB Owner] Reviewing critical SAP CIs — Azure hosting tags confirmed',
            kind: 'info',
          },
          {
            t: 1200,
            msg: '[CMDB Owner] Applying critical Update Set (8 SAP CIs) via ServiceNow',
            kind: 'info',
          },
          {
            t: 2200,
            msg: '[CMDB Owner] Applying medium Update Set (14 app CIs) — all validated',
            kind: 'info',
          },
          {
            t: 3200,
            msg: '[CMDB Owner] All 47 corrections applied · re-scan triggered',
            kind: 'success',
          },
        ],
        summary: '47 CI corrections applied by CMDB owner with AI guidance',
        metric: { label: 'CIs Fixed', value: '47/47' },
      },

      {
        id: 'validate',
        label: 'Validate',
        icon: '✅',
        type: 'auto',
        agent: 'Change Validator / ServiceNow API',
        duration: 1800,
        events: [
          {
            t: 500,
            msg: '[Validator] CMDB re-scan: 0 drift across all 2,847 CIs ✓',
            kind: 'success',
          },
          {
            t: 1100,
            msg: '[Validator] SAP CI blast radius: all using correct Azure hosting data ✓',
            kind: 'success',
          },
          {
            t: 1700,
            msg: '[Validator] Weekly automated drift scan enabled · next: Monday 02:00 ✓',
            kind: 'success',
          },
        ],
        summary: '0 drift · CMDB clean · weekly scan enabled',
        metric: { label: 'Drift', value: '0 ✓' },
      },

      {
        id: 'close',
        label: 'Close',
        icon: '🏁',
        type: 'auto',
        agent: 'ServiceNow',
        duration: 900,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] INC0002088 → Resolved · within 24h config SLA',
            kind: 'success',
          },
          {
            t: 700,
            msg: '[ZeroOps] RCA topology updated · blast radius calculations now accurate',
            kind: 'info',
          },
        ],
        summary: 'INC0002088 closed · CMDB clean · ZeroOps RCA recalibrated',
        metric: { label: 'SLA', value: 'MET ✓' },
      },
    ],
    outcome: {
      mttr: '~2h 20m',
      saved: '~8h manual CMDB audit',
      agents: 4,
      autoSteps: 4,
      hitlSteps: 3,
      sla: 'Within 24h config SLA',
      result:
        '47 CIs corrected · CMDB clean · ZeroOps RCA accuracy restored · weekly scan enabled',
    },
  },

  // ── SCENARIO 5: P2 ESCALATION — JENKINS BUILD FARM FAILURE ───────
  {
    id: 'jenkins-build-farm',
    pillar: 2,
    pillarLabel: 'Controlled Escalation  ·  AI knows its limits',
    pillarColor: '#DC2626',
    title: 'Jenkins — Build Farm Agent Failure',
    subtitle:
      '4 agents offline · build queue 23 · RCA confidence 64% · fix bounced · L3 paged with full context',
    incident: 'INC0002082',
    appId: 'jenkins',
    category: 'Availability',
    riskScore: 67,
    blastRadius:
      'HIGH — Jenkins serves all 6 product teams · 23 builds queued · release pipeline blocked',
    reversibility:
      'MEDIUM — agent restart safe · but root cause unknown · may bounce again',
    slaStatus: 'P2 · 8h SLA · 1h 12min elapsed',
    whyHitl:
      'RCA Engine returned confidence 64% — below the 70% auto-remediation threshold. Three candidate causes identified. An automated restart was attempted but 2 of 4 agents went offline again within 6 minutes. ZeroOps escalated rather than loop — L3 receives the complete diagnostic package to resolve without starting from scratch.',
    agentsInvolved: [
      'Alert Correlator',
      'RCA Engine',
      'Log Analyzer',
      'Remediation Agent',
    ],
    remediationPlan: [
      {
        n: 1,
        act: 'AI attempts: restart 4 offline Jenkins agents via K8s API (safest fix)',
        risk: 'LOW',
        auto: true,
        tool: 'K8s API',
      },
      {
        n: 2,
        act: 'AI monitors: if agents go offline again within 10 min — escalate · do not retry',
        risk: 'LOW',
        auto: true,
        tool: 'Prometheus',
      },
      {
        n: 3,
        act: 'AI packages: agent logs · Docker daemon state · K8s events · 3 candidate RCAs',
        risk: 'LOW',
        auto: true,
        tool: 'Diagnostic Package',
      },
      {
        n: 4,
        act: 'AI pages L3 DevOps Engineer with full diagnostic context via PagerDuty',
        risk: 'LOW',
        auto: true,
        tool: 'PagerDuty',
      },
      {
        n: 5,
        act: 'HUMAN: L3 reviews AI package · identifies root cause · applies targeted fix',
        risk: 'MEDIUM',
        auto: false,
        tool: 'Human Expert',
      },
      {
        n: 6,
        act: 'HUMAN: validates all 4 agents stable · build queue draining',
        risk: 'LOW',
        auto: false,
        tool: 'Human + Jenkins',
      },
      {
        n: 7,
        act: 'AI validates: queue cleared · all agents healthy · pattern added to KB',
        risk: 'LOW',
        auto: true,
        tool: 'Prometheus + KB',
      },
    ],
    steps: [
      {
        id: 'detect',
        label: 'Detect',
        icon: '👁',
        type: 'auto',
        agent: 'Prometheus / Alert Correlator',
        duration: 1600,
        events: [
          {
            t: 300,
            msg: '[Prometheus] Alert: jenkins_agents_offline=4 · build_queue_depth=23',
            kind: 'warn',
          },
          {
            t: 800,
            msg: '[Alert Correlator] 89 Jenkins alerts → 1 incident · P2 raised',
            kind: 'info',
          },
          {
            t: 1400,
            msg: '[Alert Correlator] INC0002082 · 6 product teams · release pipeline blocked',
            kind: 'warn',
          },
        ],
        summary: '4 agents offline · 23 builds queued · INC0002082 created',
        metric: { label: 'Agents', value: '4 offline' },
      },

      {
        id: 'correlate',
        label: 'RCA Attempt',
        icon: '🔍',
        type: 'auto',
        agent: 'RCA Engine (Claude Sonnet)',
        duration: 3400,
        events: [
          {
            t: 400,
            msg: '[RCA Engine] Loading Jenkins topology · Docker daemon logs · K8s events',
            kind: 'info',
          },
          {
            t: 1200,
            msg: '[RCA Engine] 3 candidates: Docker crash (48%) · OOM (31%) · network (21%)',
            kind: 'warn',
          },
          {
            t: 2200,
            msg: '[RCA Engine] No dominant cause — confidence 64% — below 70% threshold',
            kind: 'warn',
          },
          {
            t: 3100,
            msg: '[RCA Engine] Conservative fix queued: agent restart · escalation ready if bounce',
            kind: 'info',
          },
        ],
        summary: '3 candidates · confidence 64% · conservative fix queued',
        metric: { label: 'Confidence', value: '64% ⚠' },
      },

      {
        id: 'rca',
        label: 'Fix Attempt',
        icon: '⚡',
        type: 'auto',
        agent: 'Remediation Agent',
        duration: 2600,
        events: [
          {
            t: 300,
            msg: '[Remediation] Restarting 4 Jenkins agents via K8s API',
            kind: 'info',
          },
          {
            t: 1100,
            msg: '[Remediation] Agents 1, 2, 3, 4: all online ✓',
            kind: 'success',
          },
          {
            t: 1900,
            msg: '[Prometheus] ⚠ Agents 2 and 4 offline again — 6 min after restart',
            kind: 'warn',
          },
          {
            t: 2400,
            msg: '[Remediation] Fix bounced · root cause unresolved · escalating',
            kind: 'warn',
          },
        ],
        summary:
          'Restart attempted · agents 2 & 4 bounced within 6 min · escalating',
        metric: { label: 'Fix', value: '❌ BOUNCED' },
      },

      {
        id: 'approve',
        label: 'L3 Escalation',
        icon: '📟',
        type: 'hitl',
        agent: 'L3 DevOps Engineer',
        duration: null,
        events: [
          {
            t: 0,
            msg: '[ZeroOps] Escalating — confidence 64% · fix bounced · 6 teams blocked',
            kind: 'warn',
          },
          {
            t: 400,
            msg: '[Diag Package] Agent logs · Docker daemon state · K8s events · CPU/mem',
            kind: 'info',
          },
          {
            t: 800,
            msg: '[Diag Package] Hypothesis 1: Docker crash 48%  2: OOM 31%  3: Network 21%',
            kind: 'info',
          },
          {
            t: 1200,
            msg: '[PagerDuty] L3 DevOps Engineer paged · full diagnostic context attached',
            kind: 'warn',
          },
          {
            t: 1700,
            msg: '[ZeroOps] 23 builds queued · release pipeline blocked · awaiting L3',
            kind: 'warn',
          },
        ],
        summary: 'L3 paged with full diagnostic package · 3 ranked hypotheses',
        metric: { label: 'Status', value: 'L3 PAGED' },
      },

      {
        id: 'remediate',
        label: 'L3 Resolves',
        icon: '🧑',
        type: 'hitl',
        agent: 'L3 DevOps Engineer',
        duration: 3800,
        events: [
          {
            t: 400,
            msg: '[L3] Reviewing Docker daemon logs on agents 2 and 4 — hypothesis 2 matches',
            kind: 'info',
          },
          {
            t: 1400,
            msg: '[L3] Root cause: Jenkins agent JVM -Xmx 512m — OOM on large builds',
            kind: 'warn',
          },
          {
            t: 2300,
            msg: '[L3] Fix: increase agent JVM to -Xmx 2g · update K8s ConfigMap',
            kind: 'info',
          },
          {
            t: 3400,
            msg: '[L3] All 4 agents stable · queue draining: 23 → 11 → 4 → 0',
            kind: 'success',
          },
        ],
        summary: 'L3 identified JVM OOM · -Xmx 512m → 2g · all 4 agents stable',
        metric: { label: 'Root Cause', value: 'FOUND' },
      },

      {
        id: 'validate',
        label: 'Validate',
        icon: '✅',
        type: 'auto',
        agent: 'Prometheus + KB Updater',
        duration: 1800,
        events: [
          {
            t: 500,
            msg: '[Validator] All 4 agents online · build queue 0 · executor utilisation 62% ✓',
            kind: 'success',
          },
          {
            t: 1100,
            msg: '[Validator] 23 builds completed · no failures from queue drain ✓',
            kind: 'success',
          },
          {
            t: 1700,
            msg: '[KB] New pattern: Jenkins agent OOM on JVM <1g — next case auto-fixable',
            kind: 'info',
          },
        ],
        summary:
          'All agents healthy · builds cleared · KB updated for future auto-fix',
        metric: { label: 'Agents', value: '4/4 ✓' },
      },

      {
        id: 'close',
        label: 'Close',
        icon: '🏁',
        type: 'auto',
        agent: 'ServiceNow + KB',
        duration: 900,
        events: [
          {
            t: 300,
            msg: '[ServiceNow] INC0002082 → Resolved · 42 min from L3 page',
            kind: 'success',
          },
          {
            t: 700,
            msg: '[KB] Next similar case: RCA confidence >90% · auto-remediable',
            kind: 'info',
          },
        ],
        summary: 'INC0002082 closed · 42 min L3 MTTR · pattern learned',
        metric: { label: 'L3 MTTR', value: '42 min' },
      },
    ],
    outcome: {
      mttr: '42 min from L3 page',
      saved: '~3h without AI context package',
      agents: 4,
      autoSteps: 4,
      hitlSteps: 3,
      sla: 'P2 — within 8h SLA',
      result:
        '4 Jenkins agents healthy · 23 builds cleared · JVM OOM pattern in KB for future auto-resolution',
    },
  },
];
