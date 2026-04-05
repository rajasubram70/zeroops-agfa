import { useState } from 'react';
import { C, sc, pc } from '../config/theme.js';
import { Tag, Lbl } from '../components/atoms.jsx';

// ── TIMELINE DATA per incident ────────────────────────────────
const TIMELINES = {
  INC0001847: [
    {
      t: '02:01',
      actor: 'Prometheus',
      type: 'detect',
      label: 'Heap 95% threshold breached',
      pillar: 1,
      dur: 'auto',
    },
    {
      t: '02:02',
      actor: 'Alert Correlator',
      type: 'correlate',
      label: '847 alerts → 1 incident (97% dedup)',
      pillar: 1,
      dur: '0.8s',
    },
    {
      t: '02:03',
      actor: 'RCA Engine',
      type: 'rca',
      label: 'Root cause confirmed — 94% confidence',
      pillar: 1,
      dur: '12.8s',
    },
    {
      t: '02:04',
      actor: 'NOC Operator',
      type: 'hitl',
      label: 'Remediation plan reviewed & approved',
      pillar: 2,
      dur: 'HiTL',
    },
    {
      t: '02:06',
      actor: 'Remediation Agent',
      type: 'fix',
      label: 'Pod restart + heap patch applied',
      pillar: 1,
      dur: '28.4s',
    },
    {
      t: '02:12',
      actor: 'Health Monitor',
      type: 'validate',
      label: 'All health checks passed — GREEN',
      pillar: 1,
      dur: '1.6s',
    },
    {
      t: '02:14',
      actor: 'ServiceNow',
      type: 'close',
      label: 'INC0001847 Auto-Resolved · MTTR 10m',
      pillar: 1,
      dur: 'auto',
    },
  ],
  INC0001843: [
    {
      t: '01:30',
      actor: 'Log Analyzer',
      type: 'detect',
      label: 'GC pause storm detected — 8.2s pauses',
      pillar: 1,
      dur: '4.2s',
    },
    {
      t: '01:31',
      actor: 'Alert Correlator',
      type: 'correlate',
      label: '34 alerts → 1 incident (LIMS batch)',
      pillar: 1,
      dur: '0.7s',
    },
    {
      t: '01:32',
      actor: 'RCA Engine',
      type: 'rca',
      label: 'G1GC heap fragmentation confirmed 88%',
      pillar: 1,
      dur: '11.2s',
    },
    {
      t: '01:35',
      actor: 'Remediation Agent',
      type: 'fix',
      label: 'LIMS restarted — ZGC + heap 16g',
      pillar: 1,
      dur: '35s',
    },
    {
      t: '01:48',
      actor: 'NOC Operator',
      type: 'hitl',
      label: '47 batch jobs rescheduled — approved',
      pillar: 2,
      dur: 'HiTL',
    },
  ],
  INC0001830: [
    {
      t: '21:15',
      actor: 'Prometheus',
      type: 'detect',
      label: 'CVD monitor heartbeat timeout',
      pillar: 1,
      dur: 'auto',
    },
    {
      t: '21:15',
      actor: 'RCA Engine',
      type: 'rca',
      label: 'Deadlock pattern confirmed — 98%',
      pillar: 1,
      dur: '3.2s',
    },
    {
      t: '21:16',
      actor: 'Remediation Agent',
      type: 'fix',
      label: 'Auto-restart executed — no human',
      pillar: 1,
      dur: '4.2s',
    },
    {
      t: '21:19',
      actor: 'Health Monitor',
      type: 'validate',
      label: 'CVD service nominal — MTTR 4m 12s',
      pillar: 1,
      dur: 'auto',
    },
    {
      t: '21:19',
      actor: 'ServiceNow',
      type: 'close',
      label: 'Auto-Resolved · Zero human intervention',
      pillar: 1,
      dur: 'auto',
    },
  ],
};
const DEFAULT_TIMELINE = (inc) => [
  {
    t: inc?.at || '—',
    actor: 'Prometheus',
    type: 'detect',
    label: `${inc?.svc || 'Service'} degradation detected`,
    pillar: 1,
    dur: 'auto',
  },
  {
    t: '—',
    actor: 'Alert Correlator',
    type: 'correlate',
    label: 'Alerts correlated — incident created',
    pillar: 1,
    dur: 'auto',
  },
  {
    t: '—',
    actor: 'RCA Engine',
    type: 'rca',
    label: 'Root cause analysis in progress',
    pillar: 1,
    dur: '—',
  },
  {
    t: '—',
    actor: 'NOC Operator',
    type: 'pending',
    label: 'Awaiting engineer assignment',
    pillar: 3,
    dur: '—',
  },
];

const TIMELINE_COLORS = {
  detect: '#2563EB',
  correlate: '#7C3AED',
  rca: '#D97706',
  hitl: '#16A34A',
  fix: '#DC2626',
  validate: '#16A34A',
  close: '#64748B',
  pending: '#94A3B8',
};
const PILLAR_BADGE = {
  1: ['🤖 Auto', '#2563EB'],
  2: ['🤝 HiTL', '#D97706'],
  3: ['👤 Human', '#16A34A'],
};

// ── DECISION CONSOLE ──────────────────────────────────────────
function DecisionConsole({ sel, intel, runHC }) {
  const [choice, setChoice] = useState(null);
  const [annotation, setAnnotation] = useState('');
  const [executed, setExecuted] = useState(false);

  if (!intel)
    return (
      <div
        style={{
          textAlign: 'center',
          padding: 32,
          color: C.MUTED,
          fontSize: 13,
        }}
      >
        No AI decision data for this incident.
      </div>
    );

  const OPTIONS = [
    {
      id: 'auto',
      label: 'Option A — Fastest',
      icon: '⚡',
      desc: 'AI executes full runbook autonomously. Estimated MTTR: 10-15 min.',
      risk: 'MEDIUM',
      tradeoff:
        'Fastest resolution. Pods restart during business hours — brief impact possible.',
      color: C.BLUE,
    },
    {
      id: 'staged',
      label: 'Option B — Safest',
      icon: '🛡',
      desc: 'Stage in QA environment first, then apply to production. Estimated MTTR: 25-35 min.',
      risk: 'LOW',
      tradeoff:
        '20 minutes longer but validates fix before touching production.',
      color: C.GREEN,
    },
    {
      id: 'manual',
      label: 'Option C — Full Control',
      icon: '👤',
      desc: 'AI provides step-by-step guidance. Engineer executes each step manually.',
      risk: 'LOW',
      tradeoff:
        'Longest MTTR but engineer maintains full control. Best for novel issues.',
      color: '#7C3AED',
    },
  ];

  if (executed)
    return (
      <div style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: C.GREEN,
            marginBottom: 6,
          }}
        >
          Remediation Initiated
        </div>
        <div style={{ fontSize: 12, color: C.MUTED, lineHeight: 1.7 }}>
          {OPTIONS.find((o) => o.id === choice)?.label} selected.
          <br />
          {annotation && `Note: "${annotation}"`}
          <br />
          Decision recorded in audit trail.
        </div>
      </div>
    );

  return (
    <div>
      {/* AI brief */}
      <div
        style={{
          background: 'rgba(37,99,235,0.06)',
          border: '1px solid rgba(37,99,235,0.15)',
          borderRadius: 8,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 10,
            color: C.BLUE,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          AI DIAGNOSIS BRIEF
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: '#1E293B',
            marginBottom: 4,
          }}
        >
          {intel.cause.primary}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 6,
          }}
        >
          <div
            style={{
              flex: 1,
              background: 'rgba(0,0,0,0.07)',
              borderRadius: 4,
              height: 5,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${intel.cause.conf}%`,
                height: '100%',
                background: intel.cause.conf > 89 ? C.GREEN : C.AMBER,
              }}
            />
          </div>
          <span
            style={{
              fontSize: 11,
              fontFamily: 'monospace',
              fontWeight: 700,
              color: intel.cause.conf > 89 ? C.GREEN : C.AMBER,
            }}
          >
            {intel.cause.conf}% confidence
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.6 }}>
          {intel.cause.mech.substring(0, 180)}...
        </div>
      </div>

      {/* Options */}
      <div
        style={{
          fontSize: 10,
          color: C.MUTED,
          fontFamily: 'monospace',
          letterSpacing: 2,
          marginBottom: 8,
        }}
      >
        CHOOSE REMEDIATION APPROACH
      </div>
      {OPTIONS.map((opt) => (
        <div
          key={opt.id}
          onClick={() => setChoice(opt.id)}
          style={{
            border: `2px solid ${choice === opt.id ? opt.color : C.BORDER}`,
            background: choice === opt.id ? `${opt.color}09` : 'transparent',
            borderRadius: 8,
            padding: '11px 12px',
            marginBottom: 8,
            cursor: 'pointer',
            transition: 'all 0.18s',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ fontSize: 18 }}>{opt.icon}</span>
              <div>
                <div
                  style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}
                >
                  {opt.label}
                </div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                  {opt.desc}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                border: `2px solid ${choice === opt.id ? opt.color : C.BORDER}`,
                background: choice === opt.id ? opt.color : 'transparent',
                flexShrink: 0,
                marginTop: 2,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 11,
              color: '#78350F',
              background: 'rgba(217,119,6,0.06)',
              border: '1px solid rgba(217,119,6,0.15)',
              borderRadius: 5,
              padding: '5px 8px',
            }}
          >
            ⚖ Trade-off: {opt.tradeoff}
          </div>
        </div>
      ))}

      {/* Annotation */}
      {choice && (
        <>
          <div
            style={{
              fontSize: 10,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 6,
            }}
          >
            YOUR REASONING (optional — goes to audit trail)
          </div>
          <textarea
            value={annotation}
            onChange={(e) => setAnnotation(e.target.value)}
            placeholder="e.g. Chose Option B — maintenance window starts in 30 min, staging validation preferred..."
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.03)',
              border: `1px solid ${C.BORDER}`,
              borderRadius: 7,
              padding: '9px 11px',
              fontSize: 12,
              color: '#1E293B',
              lineHeight: 1.6,
              resize: 'vertical',
              minHeight: 68,
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: 10,
            }}
          />
          <button
            onClick={() => {
              runHC(sel.appId);
              setExecuted(true);
            }}
            style={{
              width: '100%',
              background: `linear-gradient(135deg,#1d4ed8,#7c3aed)`,
              color: '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '10px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ✓ Execute {OPTIONS.find((o) => o.id === choice)?.label}
          </button>
        </>
      )}
    </div>
  );
}

// ── TIMELINE TAB ──────────────────────────────────────────────
function TimelineTab({ sel, intel }) {
  const events = TIMELINES[sel.id] || DEFAULT_TIMELINE(sel);
  const totalSecs = events.length * 90;
  const mins = Math.floor(totalSecs / 60);

  return (
    <div>
      {/* Summary strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 8,
          marginBottom: 14,
        }}
      >
        {[
          ['Total Steps', events.length, '#2563EB'],
          [
            'AI Automated',
            events.filter((e) => e.pillar === 1).length + ' steps',
            '#16A34A',
          ],
          [
            'Est. MTTR',
            sel.status.includes('Resolved') ? 'Resolved' : `~${mins}m`,
            '#D97706',
          ],
        ].map(([l, v, col]) => (
          <div
            key={l}
            style={{
              background: `${col}0a`,
              border: `1px solid ${col}20`,
              borderRadius: 7,
              padding: '9px 12px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: col,
                fontFamily: 'monospace',
              }}
            >
              {v}
            </div>
            <div style={{ fontSize: 10, color: C.MUTED, marginTop: 3 }}>
              {l}
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative', paddingLeft: 16 }}>
        <div
          style={{
            position: 'absolute',
            left: 7,
            top: 8,
            bottom: 8,
            width: 1.5,
            background: 'rgba(0,0,0,0.1)',
          }}
        />
        {events.map((ev, i) => {
          const col = TIMELINE_COLORS[ev.type] || '#64748B';
          const [badge, badgeColor] = PILLAR_BADGE[ev.pillar] || [
            '—',
            '#94A3B8',
          ];
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 10,
                marginBottom: 12,
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  background: col,
                  flexShrink: 0,
                  marginTop: 2,
                  zIndex: 1,
                  boxShadow: `0 0 0 3px ${col}20`,
                }}
              />
              <div
                style={{
                  flex: 1,
                  background: 'rgba(0,0,0,0.025)',
                  border: `1px solid rgba(0,0,0,0.06)`,
                  borderRadius: 7,
                  padding: '9px 11px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 4,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#1E293B',
                      lineHeight: 1.4,
                    }}
                  >
                    {ev.label}
                  </div>
                  <span
                    style={{
                      fontSize: 9,
                      fontFamily: 'monospace',
                      color: '#94A3B8',
                      flexShrink: 0,
                      marginLeft: 8,
                    }}
                  >
                    {ev.t}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 6,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: 10, color: '#64748B' }}>
                    {ev.actor}
                  </span>
                  <span
                    style={{
                      fontSize: 9,
                      padding: '1px 7px',
                      background: `${badgeColor}12`,
                      color: badgeColor,
                      border: `1px solid ${badgeColor}25`,
                      borderRadius: 10,
                      fontFamily: 'monospace',
                    }}
                  >
                    {badge}
                  </span>
                  {ev.dur !== 'auto' && ev.dur !== '—' && ev.dur !== 'HiTL' && (
                    <span
                      style={{
                        fontSize: 9,
                        color: C.MUTED,
                        fontFamily: 'monospace',
                      }}
                    >
                      {ev.dur}
                    </span>
                  )}
                  {ev.dur === 'HiTL' && (
                    <span
                      style={{
                        fontSize: 9,
                        padding: '1px 7px',
                        background: 'rgba(217,119,6,0.1)',
                        color: '#D97706',
                        borderRadius: 10,
                        fontFamily: 'monospace',
                      }}
                    >
                      HiTL Gate
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom note for auto-resolved */}
      {sel.status === 'Auto-Resolved' && (
        <div
          style={{
            background: 'rgba(22,163,74,0.07)',
            border: '1px solid rgba(22,163,74,0.2)',
            borderRadius: 7,
            padding: 12,
            marginTop: 4,
          }}
        >
          <div style={{ fontSize: 11, color: '#166534', lineHeight: 1.7 }}>
            ✅ This incident was <strong>fully resolved by ZeroOps</strong> with
            zero human intervention — demonstrating Pillar 1 silent autonomous
            operations.
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ────────────────────────────────────────────
export default function IncidentView({
  incidents,
  runHC,
  chains,
  incidentIntel,
}) {
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('overview');
  const [rbStates, setRbStates] = useState({});
  const intel = sel ? (incidentIntel || {})[sel.id] : null;

  const execStep = (n) => {
    setRbStates((p) => ({ ...p, [n]: 'running' }));
    setTimeout(() => setRbStates((p) => ({ ...p, [n]: 'done' })), 1400);
  };
  const execAll = (rb) => {
    rb.filter((s) => s.auto).forEach((s, i) => {
      setTimeout(
        () => setRbStates((p) => ({ ...p, [s.n]: 'running' })),
        i * 600
      );
      setTimeout(
        () => setRbStates((p) => ({ ...p, [s.n]: 'done' })),
        i * 600 + 1200
      );
    });
  };

  const TABS = [
    ['overview', '📋 Overview'],
    ['cause', '🔍 Root Cause'],
    ['timeline', '⏱ Timeline'],
    ['similar', '🔗 Similar'],
    ['runbook', '⚡ Runbook'],
    ['decide', '🎯 Decide'],
  ];

  return (
    <div style={{ padding: 22, display: 'flex', gap: 14 }}>
      {/* ── INCIDENT TABLE ── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Lbl n="2">Incidents</Lbl>
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginBottom: 10,
            flexWrap: 'wrap',
          }}
        >
          {[
            [
              'P1 Open',
              incidents.filter(
                (i) => i.pri === 'P1' && !i.status.includes('Resolved')
              ).length,
              C.RED,
            ],
            [
              'P2 Open',
              incidents.filter(
                (i) => i.pri === 'P2' && !i.status.includes('Resolved')
              ).length,
              C.AMBER,
            ],
            [
              'Auto-Resolved',
              incidents.filter((i) => i.status === 'Auto-Resolved').length,
              C.GREEN,
            ],
          ].map(([l, n, col]) => (
            <div
              key={l}
              style={{
                background: C.PANEL,
                border: `1px solid ${C.BORDER}`,
                borderRadius: 5,
                padding: '5px 10px',
                fontSize: 12,
              }}
            >
              <span style={{ color: C.MUTED }}>{l}: </span>
              <span
                style={{ fontWeight: 700, color: col, fontFamily: 'monospace' }}
              >
                {n}
              </span>
            </div>
          ))}
        </div>
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '108px 44px 1fr 100px 110px 70px',
              padding: '8px 12px',
              borderBottom: `1px solid ${C.BORDER}`,
              fontSize: 8,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
            }}
          >
            {['INCIDENT', 'PRI', 'SERVICE', 'STATUS', 'ASSIGNED', 'TIME'].map(
              (h) => (
                <div key={h}>{h}</div>
              )
            )}
          </div>
          {[...incidents]
            .sort((a, b) => a.pri.localeCompare(b.pri))
            .map((inc) => (
              <div
                key={inc.id}
                onClick={() => {
                  setSel((s) => (s?.id === inc.id ? null : inc));
                  setTab('overview');
                  setRbStates({});
                }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '108px 44px 1fr 100px 110px 70px',
                  padding: '10px 12px',
                  borderBottom: `1px solid rgba(0,0,0,0.04)`,
                  cursor: 'pointer',
                  background:
                    sel?.id === inc.id ? 'rgba(37,99,235,0.07)' : 'transparent',
                  alignItems: 'center',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={(e) => {
                  if (sel?.id !== inc.id)
                    e.currentTarget.style.background = 'rgba(0,0,0,0.02)';
                }}
                onMouseLeave={(e) => {
                  if (sel?.id !== inc.id)
                    e.currentTarget.style.background = 'transparent';
                }}
              >
                <div
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 11,
                    color: '#2563EB',
                  }}
                >
                  {inc.id}
                </div>
                <div>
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
                <div style={{ fontSize: 12, color: '#1E293B' }}>{inc.svc}</div>
                <div>
                  <span
                    style={{
                      fontSize: 9,
                      padding: '2px 6px',
                      borderRadius: 4,
                      fontFamily: 'monospace',
                      background: inc.status.includes('Resolved')
                        ? 'rgba(22,163,74,0.1)'
                        : inc.status === 'In Progress'
                        ? 'rgba(37,99,235,0.1)'
                        : 'rgba(217,119,6,0.1)',
                      color: inc.status.includes('Resolved')
                        ? C.GREEN
                        : inc.status === 'In Progress'
                        ? C.BLUE
                        : C.AMBER,
                    }}
                  >
                    {inc.status}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{inc.by}</div>
                <div
                  style={{
                    fontSize: 10,
                    color: C.MUTED,
                    fontFamily: 'monospace',
                  }}
                >
                  {inc.at}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ── INTELLIGENCE PANEL ── */}
      {sel && (
        <div
          style={{
            width: 420,
            flexShrink: 0,
            background: 'rgba(255,255,255,0.98)',
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 'calc(100vh - 110px)',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '12px 14px',
              borderBottom: `1px solid ${C.BORDER}`,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 7,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 13,
                    color: '#2563EB',
                    fontWeight: 700,
                  }}
                >
                  {sel.id}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#1E293B',
                    marginTop: 2,
                  }}
                >
                  {sel.svc}
                </div>
              </div>
              <div
                onClick={() => setSel(null)}
                style={{ cursor: 'pointer', color: C.MUTED, fontSize: 17 }}
              >
                ✕
              </div>
            </div>
            <div style={{ display: 'flex', gap: 5 }}>
              <span
                style={{
                  background: `${pc(sel.pri)}20`,
                  color: pc(sel.pri),
                  border: `1px solid ${pc(sel.pri)}38`,
                  borderRadius: 4,
                  padding: '2px 8px',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {sel.pri}
              </span>
              <span
                style={{
                  background: 'rgba(37,99,235,0.1)',
                  color: C.BLUE,
                  border: '1px solid rgba(37,99,235,0.2)',
                  borderRadius: 4,
                  padding: '2px 8px',
                  fontSize: 11,
                }}
              >
                {sel.cat}
              </span>
              {sel.status === 'Auto-Resolved' && (
                <span
                  style={{
                    background: 'rgba(22,163,74,0.1)',
                    color: C.GREEN,
                    border: '1px solid rgba(22,163,74,0.2)',
                    borderRadius: 4,
                    padding: '2px 8px',
                    fontSize: 11,
                  }}
                >
                  🤖 Auto-Resolved
                </span>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div
            style={{
              display: 'flex',
              borderBottom: `1px solid ${C.BORDER}`,
              flexShrink: 0,
              overflowX: 'auto',
            }}
          >
            {TABS.map(([t, l]) => (
              <div
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '8px 6px',
                  textAlign: 'center',
                  fontSize: 9,
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  color: tab === t ? '#1D4ED8' : C.MUTED,
                  borderBottom:
                    tab === t ? '2px solid #2563EB' : '2px solid transparent',
                  background:
                    tab === t ? 'rgba(37,99,235,0.06)' : 'transparent',
                  transition: 'all 0.15s',
                }}
              >
                {l}
              </div>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
            {/* OVERVIEW */}
            {tab === 'overview' && (
              <>
                {[
                  ['Affected CI', sel.ci, 'monospace'],
                  ['SLA', sel.sla, 'monospace'],
                  ['Assigned', sel.by, ''],
                  ['Created', sel.at, ''],
                ].map(([k, v, ff]) => (
                  <div key={k} style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        fontSize: 8,
                        color: C.MUTED,
                        letterSpacing: 3,
                        fontFamily: 'monospace',
                        marginBottom: 2,
                      }}
                    >
                      {k.toUpperCase()}
                    </div>
                    <div
                      style={{ fontSize: 12, color: '#1E293B', fontFamily: ff }}
                    >
                      {v}
                    </div>
                  </div>
                ))}
                <div style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      fontSize: 8,
                      color: C.MUTED,
                      letterSpacing: 3,
                      fontFamily: 'monospace',
                      marginBottom: 2,
                    }}
                  >
                    DESCRIPTION
                  </div>
                  <div
                    style={{ fontSize: 12, color: '#64748B', lineHeight: 1.7 }}
                  >
                    {sel.desc}
                  </div>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      fontSize: 8,
                      color: C.MUTED,
                      letterSpacing: 3,
                      fontFamily: 'monospace',
                      marginBottom: 2,
                    }}
                  >
                    WORK NOTES
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#64748B',
                      lineHeight: 1.7,
                      background: 'rgba(0,0,0,0.025)',
                      borderRadius: 5,
                      padding: 9,
                      border: `1px solid ${C.BORDER}`,
                    }}
                  >
                    {sel.notes}
                  </div>
                </div>
                {sel.pri !== 'P3' && !sel.status.includes('Resolved') && (
                  <button
                    onClick={() => runHC(sel.appId)}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      padding: '9px',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ⚡ Trigger Healthcheck Remediation
                  </button>
                )}
              </>
            )}

            {/* ROOT CAUSE */}
            {tab === 'cause' && intel && (
              <>
                <div
                  style={{
                    background: 'rgba(220,38,38,0.07)',
                    border: '1px solid rgba(220,38,38,0.2)',
                    borderRadius: 7,
                    padding: 12,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 8,
                      color: C.MUTED,
                      fontFamily: 'monospace',
                      letterSpacing: 2,
                      marginBottom: 3,
                    }}
                  >
                    PRIMARY ROOT CAUSE
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#DC2626',
                      marginBottom: 6,
                    }}
                  >
                    {intel.cause.primary}
                  </div>
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 7 }}
                  >
                    <div
                      style={{
                        flex: 1,
                        background: 'rgba(0,0,0,0.07)',
                        borderRadius: 4,
                        height: 5,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${intel.cause.conf}%`,
                          height: '100%',
                          background: C.GREEN,
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        color: C.GREEN,
                        fontFamily: 'monospace',
                        fontWeight: 700,
                      }}
                    >
                      {intel.cause.conf}% confidence
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: '#64748B',
                    lineHeight: 1.7,
                    marginBottom: 14,
                  }}
                >
                  {intel.cause.mech}
                </div>
                <div
                  style={{
                    fontSize: 8,
                    color: C.MUTED,
                    letterSpacing: 3,
                    fontFamily: 'monospace',
                    marginBottom: 8,
                  }}
                >
                  CAUSAL CHAIN
                </div>
                <div style={{ position: 'relative', paddingLeft: 14 }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: 6,
                      top: 8,
                      bottom: 8,
                      width: 1,
                      background: 'rgba(220,38,38,0.2)',
                    }}
                  />
                  {intel.cause.chain.map((node, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: 9,
                        marginBottom: i < intel.cause.chain.length - 1 ? 8 : 0,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          width: 13,
                          height: 13,
                          borderRadius: '50%',
                          background: sc(node.s),
                          flexShrink: 0,
                          marginTop: 2,
                          zIndex: 1,
                          boxShadow: `0 0 5px ${sc(node.s)}60`,
                        }}
                      />
                      <div
                        style={{
                          background: `${sc(node.s)}0d`,
                          border: `1px solid ${sc(node.s)}25`,
                          borderRadius: 5,
                          padding: '6px 9px',
                          flex: 1,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: '#1E293B',
                            fontFamily: 'monospace',
                          }}
                        >
                          {node.node}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: '#64748B',
                            marginTop: 1,
                          }}
                        >
                          {node.d}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    fontSize: 8,
                    color: C.MUTED,
                    letterSpacing: 3,
                    fontFamily: 'monospace',
                    margin: '12px 0 7px',
                  }}
                >
                  DETECTION SIGNALS
                </div>
                {intel.cause.signals.map((sig, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 8,
                      padding: '6px 9px',
                      background: 'rgba(0,0,0,0.025)',
                      borderRadius: 5,
                      border: `1px solid ${C.BORDER}`,
                      marginBottom: 5,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>{sig.icon}</span>
                    <div>
                      <div
                        style={{
                          fontSize: 8,
                          color: C.MUTED,
                          fontFamily: 'monospace',
                          letterSpacing: 1,
                        }}
                      >
                        {sig.t}
                      </div>
                      <div
                        style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}
                      >
                        {sig.v}
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
            {tab === 'cause' && !intel && (
              <div
                style={{
                  color: C.MUTED,
                  textAlign: 'center',
                  padding: 24,
                  fontSize: 13,
                }}
              >
                No intelligence data for this incident.
              </div>
            )}

            {/* TIMELINE */}
            {tab === 'timeline' && <TimelineTab sel={sel} intel={intel} />}

            {/* SIMILAR */}
            {tab === 'similar' && intel && (
              <>
                <div
                  style={{
                    fontSize: 12,
                    color: C.MUTED,
                    marginBottom: 12,
                    lineHeight: 1.7,
                  }}
                >
                  Past incidents with similar signatures, ordered by similarity
                  score.
                </div>
                {intel.similar.length === 0 && (
                  <div
                    style={{
                      color: C.MUTED,
                      textAlign: 'center',
                      padding: 24,
                      fontSize: 13,
                    }}
                  >
                    No similar incidents found.
                  </div>
                )}
                {intel.similar.map((sim) => (
                  <div
                    key={sim.id}
                    style={{
                      background: C.PANEL,
                      border: `1px solid ${C.BORDER}`,
                      borderRadius: 7,
                      padding: 11,
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 5,
                      }}
                    >
                      <div>
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 12,
                            color: '#2563EB',
                            fontWeight: 600,
                          }}
                        >
                          {sim.id}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            color: C.MUTED,
                            marginLeft: 7,
                          }}
                        >
                          {sim.date}
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <div
                          style={{
                            width: 32,
                            background: 'rgba(0,0,0,0.07)',
                            borderRadius: 3,
                            height: 4,
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${sim.sim}%`,
                              height: '100%',
                              background: sim.sim > 89 ? C.GREEN : C.AMBER,
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            color: sim.sim > 89 ? C.GREEN : C.AMBER,
                            fontFamily: 'monospace',
                            fontWeight: 700,
                          }}
                        >
                          {sim.sim}%
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: '#64748B',
                        background: 'rgba(22,163,74,0.05)',
                        border: '1px solid rgba(22,163,74,0.15)',
                        borderRadius: 4,
                        padding: '5px 8px',
                        marginBottom: 5,
                      }}
                    >
                      <span
                        style={{
                          color: C.GREEN,
                          fontSize: 9,
                          fontFamily: 'monospace',
                          letterSpacing: 1,
                          display: 'block',
                          marginBottom: 2,
                        }}
                      >
                        RESOLUTION
                      </span>
                      {sim.res}
                    </div>
                    <div style={{ display: 'flex', gap: 10, fontSize: 11 }}>
                      <span style={{ color: C.MUTED }}>
                        MTTR:{' '}
                        <span
                          style={{ color: '#1E293B', fontFamily: 'monospace' }}
                        >
                          {sim.mttr}
                        </span>
                      </span>
                      <span style={{ color: C.MUTED }}>
                        →{' '}
                        <span
                          style={{
                            color: sim.out.includes('Permanent')
                              ? C.GREEN
                              : sim.out.includes('Temporary')
                              ? C.AMBER
                              : '#64748B',
                          }}
                        >
                          {sim.out}
                        </span>
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: C.MUTED, marginTop: 2 }}>
                      By: {sim.by}
                    </div>
                  </div>
                ))}
              </>
            )}
            {tab === 'similar' && !intel && (
              <div
                style={{
                  color: C.MUTED,
                  textAlign: 'center',
                  padding: 24,
                  fontSize: 13,
                }}
              >
                No data.
              </div>
            )}

            {/* RUNBOOK */}
            {tab === 'runbook' && intel && (
              <>
                <div
                  style={{
                    fontSize: 12,
                    color: C.MUTED,
                    marginBottom: 12,
                    lineHeight: 1.7,
                  }}
                >
                  AI-generated runbook. Auto steps execute via agents.
                </div>
                {intel.runbook.map((step) => {
                  const st = rbStates[step.n];
                  return (
                    <div
                      key={step.n}
                      style={{
                        display: 'flex',
                        gap: 9,
                        marginBottom: 7,
                        opacity: st === 'done' ? 0.65 : 1,
                      }}
                    >
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background:
                            st === 'done'
                              ? 'rgba(22,163,74,0.2)'
                              : st === 'running'
                              ? 'rgba(37,99,235,0.2)'
                              : 'rgba(0,0,0,0.05)',
                          border: `1px solid ${
                            st === 'done'
                              ? 'rgba(22,163,74,0.4)'
                              : st === 'running'
                              ? 'rgba(37,99,235,0.4)'
                              : C.BORDER
                          }`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          flexShrink: 0,
                          fontFamily: 'monospace',
                          color:
                            st === 'done'
                              ? C.GREEN
                              : st === 'running'
                              ? C.BLUE
                              : C.MUTED,
                        }}
                      >
                        {st === 'done' ? '✓' : st === 'running' ? '…' : step.n}
                      </div>
                      <div
                        style={{
                          flex: 1,
                          background: 'rgba(0,0,0,0.025)',
                          border: `1px solid ${C.BORDER}`,
                          borderRadius: 5,
                          padding: '7px 9px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            color: '#1E293B',
                            marginBottom: 5,
                            lineHeight: 1.5,
                          }}
                        >
                          {step.act}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 5,
                            flexWrap: 'wrap',
                            alignItems: 'center',
                          }}
                        >
                          <Tag
                            color={
                              step.risk === 'LOW'
                                ? C.GREEN
                                : step.risk === 'MEDIUM'
                                ? C.AMBER
                                : C.RED
                            }
                          >
                            Risk: {step.risk}
                          </Tag>
                          <Tag color={C.BLUE}>{step.t}</Tag>
                          <Tag color={step.auto ? '#7C3AED' : '#64748B'}>
                            {step.auto ? '🤖 Auto' : '👤 Manual'}
                          </Tag>
                          <span
                            style={{
                              fontSize: 10,
                              color: C.MUTED,
                              fontFamily: 'monospace',
                            }}
                          >
                            {step.tool}
                          </span>
                        </div>
                        {step.auto && !st && (
                          <button
                            onClick={() => execStep(step.n)}
                            style={{
                              marginTop: 6,
                              background: 'rgba(124,58,237,0.1)',
                              color: '#6D28D9',
                              border: '1px solid rgba(124,58,237,0.2)',
                              borderRadius: 4,
                              padding: '2px 9px',
                              fontSize: 11,
                              cursor: 'pointer',
                            }}
                          >
                            ▶ Execute
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={() => execAll(intel.runbook)}
                  style={{
                    width: '100%',
                    background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '9px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginTop: 4,
                  }}
                >
                  ⚡ Execute All Auto Steps
                </button>
              </>
            )}
            {tab === 'runbook' && !intel && (
              <div
                style={{
                  color: C.MUTED,
                  textAlign: 'center',
                  padding: 24,
                  fontSize: 13,
                }}
              >
                No runbook available.
              </div>
            )}

            {/* DECISION CONSOLE */}
            {tab === 'decide' && (
              <DecisionConsole sel={sel} intel={intel} runHC={runHC} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
