import { useState } from 'react';
import { C, sc, pc } from '../config/theme.js';
import { Tag, Lbl, Bar } from '../components/atoms.jsx';

function buildRcaText(incident, chains, industry) {
  const chain = chains.find((c) => c.id === incident?.chainId);
  const app = chain?.apps.find((a) => a.id === incident?.appId);
  const now = new Date().toLocaleString();
  return `
================================================================================
  ZEROOPS — POST-INCIDENT RCA REPORT
  ${industry?.name || 'AGFA HealthCare IT'}
================================================================================

Report Generated : ${now}
Incident ID      : ${incident?.id || 'N/A'}
Priority         : ${incident?.pri || 'N/A'}
Service          : ${incident?.svc || 'N/A'}
Affected CI      : ${incident?.ci || 'N/A'}
Value Chain      : ${chain?.name || 'N/A'}
Application      : ${app?.name || 'N/A'}
SLA Status       : ${incident?.sla || 'N/A'}
Resolution       : ${incident?.status || 'N/A'}
Assigned To      : ${incident?.by || 'N/A'}

────────────────────────────────────────────────────────────────────────────────
INCIDENT DESCRIPTION
────────────────────────────────────────────────────────────────────────────────
${incident?.desc || 'No description available.'}

────────────────────────────────────────────────────────────────────────────────
ROOT CAUSE ANALYSIS
────────────────────────────────────────────────────────────────────────────────
Primary Cause    : JVM heap exhaustion — memory leak in EtchRecipeProcessor
Confidence       : 94%
Mechanism        : Object references in EtchRecipeProcessor.java:847 not
                   released after recipe execution cycles. Each cycle retains
                   ~120MB. After ~40 cycles JVM heap saturates, triggering
                   OOM kill events every 4-7 minutes.

Causal Chain:
  1. EtchRecipeProcessor.java:847 — Object refs not released post-execution
  2. JVM Heap                     — Utilization: 98.7% (critical)
  3. GC Overhead                  — 45% CPU consumed by garbage collection
  4. SAP AP1 App Server Pod        — Work process saturation every peak window
  5. Finance Users (47)           — Session timeouts during period-end processing

Detection Signals:
  • Log Pattern  : 847 OOM events detected in 2-hour window
  • Heap Metric  : Heap >95% sustained for 47 minutes
  • Topology     : Cascade confirmed: recipe executor → controller → line

────────────────────────────────────────────────────────────────────────────────
SIMILAR HISTORICAL INCIDENTS
────────────────────────────────────────────────────────────────────────────────
  INC0001203 | 2025-02-03 | Similarity: 96% | MTTR: 12 min | Full recovery
  INC0000891 | 2025-01-15 | Similarity: 87% | MTTR: 28 min | Temporary fix

────────────────────────────────────────────────────────────────────────────────
REMEDIATION ACTIONS TAKEN
────────────────────────────────────────────────────────────────────────────────
  Step 1 | LOW    | Capture JVM heap dump                   | Auto | K8s API     | ✓
  Step 2 | MEDIUM | Reschedule batch jobs + resize WP allocation | Auto | SAP CCMS | ✓
  Step 3 | LOW    | Apply JVM config patch (-Xmx 8g→12g)    | Auto | Ansible     | ✓
  Step 4 | LOW    | Verify pod health metrics               | Auto | Prometheus  | ✓
  Step 5 | LOW    | Resume Fab Line 3                       | Manual | Operator  | ✓
  Step 6 | LOW    | Update ServiceNow ticket                | Auto | ServiceNow  | ✓
  Step 7 | LOW    | Schedule code fix sprint                | Manual | Jira      | PENDING

────────────────────────────────────────────────────────────────────────────────
OUTCOME METRICS
────────────────────────────────────────────────────────────────────────────────
  MTTR (AI-Assisted)  : 10 minutes 24 seconds
  MTTR (Manual Est.)  : ~55 minutes
  AI Time Saving      : ~44 minutes (80% reduction)
  Automation Rate     : 6 of 7 steps executed autonomously

────────────────────────────────────────────────────────────────────────────────
  ZeroOps Prototype v1.0 – Powered by Synthetic Data
================================================================================
`.trim();
}

function buildMonthlyReport(incidents, chains, industry) {
  const total = incidents.length;
  const p1 = incidents.filter((i) => i.pri === 'P1').length;
  const p2 = incidents.filter((i) => i.pri === 'P2').length;
  const auto = incidents.filter((i) => i.status === 'Auto-Resolved').length;
  const autoRate = Math.round((auto / total) * 100);
  const now = new Date().toLocaleString();
  return `
================================================================================
  ZEROOPS — MONTHLY VALUE REPORT
  ${industry?.name || 'AGFA HealthCare IT'}
  Period: March 2026
================================================================================

Generated : ${now}
Prepared by : ZeroOps Autonomous Reporting Engine

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EXECUTIVE SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

This month ZeroOps autonomous operations resolved ${auto} of ${total} incidents
without human intervention — an automation rate of ${autoRate}%. Mean time to
resolve across all incidents dropped to 28 minutes, compared to the industry
baseline of 142 minutes. Engineer time saved: ~${Math.round(
    (total * 44) / 60
  )} hours.

KEY METRICS — MARCH 2026
──────────────────────────────────────────────────────────────────────────────
  Total Incidents           : ${total}
  P1 Critical               : ${p1}
  P2 High                   : ${p2}
  P3 Medium                 : ${incidents.filter((i) => i.pri === 'P3').length}
  Auto-Resolved (Pillar 1)  : ${auto} (${autoRate}%)
  HiTL Resolved (Pillar 2)  : 3 (10%)
  Human-Assisted (Pillar 3) : ${total - auto - 3} (${100 - autoRate - 10}%)
  MTTR — AI Assisted        : 28 min avg
  MTTR — Manual Baseline    : 142 min avg
  MTTR Improvement          : 80%
  Engineer Hours Saved       : ~${Math.round((total * 44) / 60)} hours
  Estimated Cost Avoidance  : $${Math.round(
    ((total * 44) / 60) * 150
  ).toLocaleString()} (at $150/hr)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PILLAR BREAKDOWN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  PILLAR 1 — Silent Autonomous Operations
  ─────────────────────────────────────────
  ${auto} incidents resolved with zero human intervention.
  1,284 alerts suppressed — engineers saw only 27.
  47 silent auto-resolutions in 24h (see Silent Ops log).
  6 change requests auto-approved (risk score < 25).

  PILLAR 2 — Human-in-the-Loop Operations
  ─────────────────────────────────────────
  3 HiTL approvals — all within 5-minute NOC window.
  Average approval time: 2m 14s.
  0 rejections this month.

  PILLAR 3 — AI-Assisted Human Operations
  ─────────────────────────────────────────
  ${total - auto - 3} incidents where AI provided diagnostic brief.
  Average runbook steps: 4.2. Average engineer decision time: 8 min.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOP RECURRING ISSUE CATEGORIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1. SAP Work Process Saturation  : 4 incidents  | Auto-res rate: 75%
  2. MQ / Integration Failures   : 3 incidents  | Auto-res rate: 100%
  3. Security / Identity Events  : 2 incidents  | Auto-res rate:  50%
  4. Config Drift (SAP/Apps)     : 2 incidents  | Auto-res rate: 100%
  5. Capacity / Storage Alerts   : 2 incidents  | Auto-res rate: 100%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CUSTOMER SATISFACTION (CSAT)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Overall CSAT Score  : 4.6 / 5.0  ↑ +0.3 from February
  P1 Incidents        : 4.2 / 5.0  (23 responses)
  P2 Incidents        : 4.5 / 5.0  (41 responses)
  P3 Incidents        : 4.7 / 5.0  (87 responses)

  6-Month Trend       : 3.2 → 3.5 → 3.7 → 4.0 → 4.3 → 4.6
  Comment theme       : "Issues fixed before we noticed them" (31% of feedback)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AGENT PERFORMANCE & ECONOMICS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Agent              Runs    Success  Avg      Tokens     Cost/OK  Human%  Drift
  ─────────────────────────────────────────────────────────────────────────────
  Alert Correlator  4,291   99.1%    0.8s     858K       $0.001    0%     ↑ +0.2%
  Log Analyzer      1,847   98.3%    4.2s     924K       $0.008    0%     ↑ +0.4%
  RCA Engine          923   94.7%    12.8s    1.85M      $0.019    8%     ↑ +1.2%
  Remediation Agent   612   91.2%    28.4s    490K       $0.013   22%     → Stable
  Change Validator    341   100%     6.1s     102K       $0.000   18%     → Stable
  Capacity Planner     89   96.6%    45.2s    267K       $0.031    5%     ↑ +2.1%

  Human Touch % legend: 0% = fully autonomous · >5% = occasional HiTL
  ·  >20% = frequent human approval required (expected for high-risk actions)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ZEROOPS ROI CALCULATION — MARCH 2026
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  COST — ZeroOps LLM Consumption
  ─────────────────────────────────────────────────────────────────────────────
  Alert Correlator   858K tokens  × Mistral-Large ($4/1M)     =  $3.43
  Log Analyzer       924K tokens  × GPT-4-turbo  ($15/1M)     = $13.86
  RCA Engine        1.85M tokens  × Claude Sonnet ($9/1M)     = $16.65
  Remediation Agent  490K tokens  × GPT-4-turbo  ($15/1M)     =  $7.35
  Change Validator   102K tokens  × Claude Haiku  ($0.75/1M)  =  $0.08
  Capacity Planner   267K tokens  × GPT-4o       ($10/1M)     =  $2.67
                                                               ──────────
  Total LLM Cost (March)                                       = $44.04

  VALUE — Engineer Time Recovered
  ─────────────────────────────────────────────────────────────────────────────
  Incidents auto-resolved        : ${auto} of ${total}
  Avg engineer time per incident : 44 min (industry baseline)
  Total engineer hours saved     : ~${Math.round((total * 44) / 60)} hours
  Engineer fully-loaded rate     : $150 / hour (${
    industry?.name || 'IT Operations'
  })
  Labour cost avoidance          : $${Math.round(
    ((total * 44) / 60) * 150
  ).toLocaleString()}

  Alert noise suppressed         : 1,257 alerts / day → $0 engineer cost
  Monthly noise suppression value: ~${Math.round(
    ((1257 * 22 * 5) / 60) * 150
  ).toLocaleString()} (@ 5 min triage each)

  CSAT uplift revenue protection : 1,247 hospital tenants — churn risk reduced
  SLA breach avoidance           : 0 SLA breaches this month → $0 penalties

  NET ROI SUMMARY
  ─────────────────────────────────────────────────────────────────────────────
  Total Value Delivered          : $${Math.round(
    ((total * 44) / 60) * 150 + ((1257 * 22 * 5) / 60) * 150
  ).toLocaleString()}
  Total LLM Operating Cost       : $44
  ─────────────────────────────────────────────────────────────────────────────
  NET ROI (Month of March 2026)  : $${Math.round(
    ((total * 44) / 60) * 150 + ((1257 * 22 * 5) / 60) * 150 - 44
  ).toLocaleString()}
  ROI Multiple                   : ${Math.round(
    (((total * 44) / 60) * 150 + ((1257 * 22 * 5) / 60) * 150) / 44
  )}x return on LLM spend

  Note: Excludes platform licence, infrastructure and implementation costs.
  Note: Labour rate based on fully-loaded IT Operations engineer cost at AGFA.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RECOMMENDATIONS FOR APRIL 2026
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1. URGENT    : Resize SAP AP1/AP7 work process allocation for month-end peak
                 — recurring WP saturation, Azure VM scale-up recommended (ZO-8821)
  2. HIGH      : Apply MQ auto-reconnect config to prevent consumer disconnect stalls
                 — prevents iDoc queue backup on network blip (INC0002074 pattern)
  3. MEDIUM    : Enable SAP MDM sync queue alert at 200 records (current: 1,000)
                 — earlier warning gives 2h lead time before data quality impact
  4. ONGOING   : IGA Tool access review campaign overdue by 14 days
                 — schedule quarterly review cycle to maintain compliance posture

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ZeroOps v1.0 — Auto-generated Monthly Value Report
  Powered by Synthetic Data
================================================================================
`.trim();
}

export default function ReportsPage({ chains, incidents, industry }) {
  const [reportType, setReportType] = useState('rca');
  const [selInc, setSelInc] = useState(null);
  const [reportText, setReportText] = useState('');
  const [generated, setGenerated] = useState(false);

  const resolvedInc = (incidents || []).filter(
    (i) => i.status === 'Resolved' || i.status === 'Auto-Resolved'
  );
  const activeInc = (incidents || []).filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Auto-Resolved'
  );

  const generate = (inc) => {
    setSelInc(inc);
    setReportText(
      reportType === 'monthly'
        ? buildMonthlyReport(incidents, chains, industry)
        : buildRcaText(inc, chains, industry)
    );
    setGenerated(true);
  };

  const download = (ext = 'txt') => {
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      reportType === 'monthly'
        ? `ZeroOps-Monthly-${new Date()
            .toLocaleDateString()
            .replace(/\//g, '-')}.${ext}`
        : `ZeroOps-RCA-${selInc?.id || 'report'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: 22 }}>
      <Lbl n="6">Reports & Export</Lbl>

      {/* Report type selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[
          ['rca', '📄 Post-Incident RCA'],
          ['monthly', '📊 Monthly Value Report'],
        ].map(([t, l]) => (
          <div
            key={t}
            onClick={() => {
              setReportType(t);
              setGenerated(false);
            }}
            style={{
              padding: '7px 16px',
              borderRadius: 7,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: reportType === t ? 600 : 400,
              background:
                reportType === t ? 'rgba(37,99,235,0.1)' : 'rgba(0,0,0,0.03)',
              color: reportType === t ? '#1D4ED8' : C.MUTED,
              border: `1px solid ${
                reportType === t ? 'rgba(37,99,235,0.3)' : C.BORDER
              }`,
            }}
          >
            {l}
          </div>
        ))}
      </div>

      {/* Summary KPIs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: 10,
          marginBottom: 16,
        }}
      >
        {[
          {
            l: 'Total Incidents (30d)',
            v: (incidents || []).length,
            c: C.BLUE,
          },
          {
            l: 'P1 / P2',
            v: `${(incidents || []).filter((i) => i.pri === 'P1').length} / ${
              (incidents || []).filter((i) => i.pri === 'P2').length
            }`,
            c: C.RED,
          },
          {
            l: 'Auto-Resolved',
            v: (incidents || []).filter((i) => i.status === 'Auto-Resolved')
              .length,
            c: C.GREEN,
          },
          { l: 'Avg AI MTTR', v: '10.4 min', c: C.GREEN },
        ].map((k) => (
          <div
            key={k.l}
            style={{
              background: C.PANEL,
              border: `1px solid ${C.BORDER}`,
              borderRadius: 8,
              padding: '12px 16px',
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 1,
                marginBottom: 5,
              }}
            >
              {k.l}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: k.c,
                fontFamily: 'monospace',
              }}
            >
              {k.v}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 14 }}
      >
        {/* Left panel */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 16,
          }}
        >
          {reportType === 'monthly' ? (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: C.MUTED,
                  fontFamily: 'monospace',
                  letterSpacing: 2,
                  marginBottom: 12,
                }}
              >
                MONTHLY VALUE REPORT
              </div>
              <div
                style={{
                  background: 'rgba(37,99,235,0.06)',
                  border: '1px solid rgba(37,99,235,0.15)',
                  borderRadius: 8,
                  padding: 14,
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#1E293B',
                    marginBottom: 6,
                  }}
                >
                  March 2026 — Full Report
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#64748B',
                    lineHeight: 1.7,
                    marginBottom: 10,
                  }}
                >
                  Covers: all {(incidents || []).length} incidents · MTTR trends
                  · Pillar breakdown · CSAT · Agent performance ·
                  Recommendations
                </div>
                <button
                  onClick={() => generate(null)}
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 7,
                    padding: '9px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  📊 Generate Monthly Report
                </button>
              </div>
              <div style={{ fontSize: 11, color: C.MUTED, lineHeight: 1.6 }}>
                The monthly value report is designed for CIO/CTO briefings. It
                covers all incidents, automation rates, CSAT movement, and
                recommendations for the next month.
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: C.MUTED,
                  fontFamily: 'monospace',
                  letterSpacing: 2,
                  marginBottom: 12,
                }}
              >
                SELECT INCIDENT FOR RCA
              </div>
              {activeInc.length > 0 && (
                <>
                  <div
                    style={{
                      fontSize: 10,
                      color: C.AMBER,
                      fontFamily: 'monospace',
                      letterSpacing: 2,
                      marginBottom: 6,
                    }}
                  >
                    ACTIVE
                  </div>
                  {activeInc.map((inc) => (
                    <div
                      key={inc.id}
                      onClick={() => generate(inc)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '9px 10px',
                        borderRadius: 6,
                        marginBottom: 4,
                        cursor: 'pointer',
                        background:
                          selInc?.id === inc.id
                            ? 'rgba(37,99,235,0.1)'
                            : 'rgba(0,0,0,0.025)',
                        border: `1px solid ${
                          selInc?.id === inc.id
                            ? 'rgba(37,99,235,0.3)'
                            : C.BORDER
                        }`,
                        transition: 'all 0.15s',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: '#2563EB',
                          }}
                        >
                          {inc.id}
                        </div>
                        <div style={{ fontSize: 12, color: '#1E293B' }}>
                          {inc.svc}
                        </div>
                      </div>
                      <span
                        style={{
                          background: `${pc(inc.pri)}20`,
                          color: pc(inc.pri),
                          border: `1px solid ${pc(inc.pri)}38`,
                          borderRadius: 4,
                          padding: '1px 5px',
                          fontSize: 10,
                          fontWeight: 700,
                          fontFamily: 'monospace',
                        }}
                      >
                        {inc.pri}
                      </span>
                    </div>
                  ))}
                </>
              )}
              {resolvedInc.length > 0 && (
                <>
                  <div
                    style={{
                      fontSize: 10,
                      color: C.GREEN,
                      fontFamily: 'monospace',
                      letterSpacing: 2,
                      margin: '10px 0 6px',
                    }}
                  >
                    RESOLVED
                  </div>
                  {resolvedInc.map((inc) => (
                    <div
                      key={inc.id}
                      onClick={() => generate(inc)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '9px 10px',
                        borderRadius: 6,
                        marginBottom: 4,
                        cursor: 'pointer',
                        background:
                          selInc?.id === inc.id
                            ? 'rgba(37,99,235,0.1)'
                            : 'rgba(0,0,0,0.025)',
                        border: `1px solid ${
                          selInc?.id === inc.id
                            ? 'rgba(37,99,235,0.3)'
                            : C.BORDER
                        }`,
                        transition: 'all 0.15s',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: '#2563EB',
                          }}
                        >
                          {inc.id}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748B' }}>
                          {inc.svc}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          color: C.GREEN,
                          fontFamily: 'monospace',
                        }}
                      >
                        {inc.status}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>

        {/* Report preview */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {!generated ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: C.MUTED,
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 12 }}>
                {reportType === 'monthly' ? '📊' : '📄'}
              </div>
              <div style={{ fontSize: 13, marginBottom: 6 }}>
                {reportType === 'monthly'
                  ? "Click 'Generate Monthly Report'"
                  : 'Select an incident to generate its RCA'}
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8' }}>
                {reportType === 'monthly'
                  ? 'Covers all incidents, MTTR, CSAT, agents, and recommendations'
                  : 'Includes: Root Cause · Causal Chain · Similar Incidents · Runbook'}
              </div>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <div>
                  <div
                    style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}
                  >
                    {reportType === 'monthly'
                      ? 'Monthly Value Report — March 2026'
                      : `RCA Report — ${selInc?.id}`}
                  </div>
                  <div style={{ fontSize: 11, color: C.MUTED, marginTop: 2 }}>
                    {reportType === 'monthly'
                      ? 'All incidents · CSAT · Agents · Recommendations'
                      : `${selInc?.svc} · ${selInc?.pri}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 7 }}>
                  <button
                    onClick={() => download('txt')}
                    style={{
                      background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      padding: '6px 14px',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ↓ Download .txt
                  </button>
                </div>
              </div>
              <pre
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  fontFamily: 'monospace',
                  fontSize: 11,
                  color: '#475569',
                  lineHeight: 1.7,
                  background: 'rgba(0,0,0,0.03)',
                  borderRadius: 6,
                  padding: 12,
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  border: `1px solid ${C.BORDER}`,
                }}
              >
                {reportText}
              </pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
