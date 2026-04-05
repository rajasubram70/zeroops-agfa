import { useState, useRef, useEffect } from 'react';
import { C, sc, sb } from '../config/theme.js';
import { Lbl, Tag, Rag } from '../components/atoms.jsx';

const INFRA_ICONS = {
  Server: '🖥',
  Database: '🗄',
  Filesystem: '💾',
  Network: '🌐',
};

// ── CHANNEL data per chain ────────────────────────────────────
const CHANNEL_DATA = {
  'wafer-fab': {
    web: { up: 65, rt: 4200, err: 8.2 },
    mobile: { up: 71, rt: 5100, err: 6.1 },
    api: { up: 68, rt: 890, err: 7.4 },
  },
  assembly: {
    web: { up: 82, rt: 1800, err: 3.1 },
    mobile: { up: 85, rt: 2200, err: 2.8 },
    api: { up: 88, rt: 420, err: 1.9 },
  },
  'supply-chain': {
    web: { up: 96, rt: 820, err: 0.4 },
    mobile: { up: 97, rt: 1100, err: 0.3 },
    api: { up: 98, rt: 210, err: 0.2 },
  },
  quality: {
    web: { up: 78, rt: 2600, err: 5.4 },
    mobile: { up: 80, rt: 3100, err: 4.8 },
    api: { up: 82, rt: 640, err: 3.9 },
  },
  delivery: {
    web: { up: 99, rt: 380, err: 0.1 },
    mobile: { up: 99, rt: 510, err: 0.1 },
    api: { up: 100, rt: 120, err: 0.0 },
  },
  'prod-planning': {
    web: { up: 79, rt: 4200, err: 5.1 },
    mobile: { up: 76, rt: 5800, err: 6.3 },
    api: { up: 82, rt: 920, err: 4.2 },
  },
  'shop-floor': {
    web: { up: 68, rt: 5100, err: 9.2 },
    mobile: { up: 65, rt: 6200, err: 11.1 },
    api: { up: 70, rt: 1100, err: 8.4 },
  },
  'quality-mfg': {
    web: { up: 82, rt: 2200, err: 3.8 },
    mobile: { up: 84, rt: 2800, err: 3.2 },
    api: { up: 86, rt: 580, err: 2.9 },
  },
  maintenance: {
    web: { up: 95, rt: 940, err: 0.8 },
    mobile: { up: 94, rt: 1200, err: 0.9 },
    api: { up: 97, rt: 280, err: 0.5 },
  },
  warehouse: {
    web: { up: 98, rt: 620, err: 0.3 },
    mobile: { up: 97, rt: 880, err: 0.4 },
    api: { up: 99, rt: 190, err: 0.2 },
  },
};
const getCD = (id) =>
  CHANNEL_DATA[id] || {
    web: { up: 90, rt: 800, err: 1.2 },
    mobile: { up: 88, rt: 1100, err: 1.5 },
    api: { up: 92, rt: 350, err: 0.9 },
  };
const rtColor = (ms) => (ms < 500 ? C.GREEN : ms < 2000 ? C.AMBER : C.RED);
const errColor = (e) => (e < 1 ? C.GREEN : e < 5 ? C.AMBER : C.RED);
const upColor = (u) => (u >= 90 ? C.GREEN : u >= 75 ? C.AMBER : C.RED);

// ── DIAG DATA ─────────────────────────────────────────────────
const DIAG = {
  RED: {
    Server: {
      metrics: [
        { l: 'CPU', v: '98.7%', s: 'RED', n: 'OOM kill consuming all cores' },
        {
          l: 'JVM Heap',
          v: '98.7%',
          s: 'RED',
          n: 'Exhausted — OOM kill every 4-7 min',
        },
        { l: 'Process Restarts', v: '7', s: 'RED', n: 'fab-mes-prod-01 in 2h' },
        { l: 'GC CPU', v: '45%', s: 'RED', n: 'Threshold: 5%' },
        { l: 'Disk I/O', v: 'Normal', s: 'GREEN', n: 'No disk pressure' },
      ],
      events: [
        { ts: '02:14', msg: 'OOM Kill — Java heap space', kind: 'error' },
        {
          ts: '02:10',
          msg: 'GC overhead limit exceeded 45% CPU',
          kind: 'error',
        },
        { ts: '02:07', msg: 'Heap crossed 95% threshold', kind: 'warn' },
      ],
      recommendation:
        'Rolling pod restart + heap resize -Xmx 8g→12g. Permanent fix: EtchRecipeProcessor.java:847',
    },
  },
  AMBER: {
    Database: {
      metrics: [
        { l: 'Query Avg', v: '320ms', s: 'AMBER', n: 'Threshold: 100ms' },
        {
          l: 'Replication Lag',
          v: '8.2s',
          s: 'AMBER',
          n: 'Inactive slot accumulating WAL',
        },
        { l: 'WAL Size', v: '48GB', s: 'AMBER', n: '80% of 60GB limit' },
        { l: 'Connections', v: '187/200', s: 'AMBER', n: 'Near limit' },
        { l: 'Cache Hit', v: '76%', s: 'GREEN', n: 'Below 90% threshold' },
      ],
      events: [
        {
          ts: '00:32',
          msg: 'Replication lag 8.2s (threshold 2s)',
          kind: 'warn',
        },
        {
          ts: '00:28',
          msg: 'WAL: scada_analytics_slot inactive 6h',
          kind: 'warn',
        },
        {
          ts: '00:15',
          msg: 'Slow query 320ms on spc_measurements',
          kind: 'warn',
        },
      ],
      recommendation:
        "DROP REPLICATION SLOT 'scada_analytics_slot'. Run CHECKPOINT. Monitor lag <2s.",
    },
    Server: {
      metrics: [
        { l: 'CPU', v: '76%', s: 'AMBER', n: 'Above 70% threshold' },
        { l: 'Disk I/O', v: '95%', s: 'AMBER', n: 'Log rotation write bursts' },
        { l: '/data', v: '95%', s: 'AMBER', n: '1.92TB of 2TB' },
        { l: 'Load Avg', v: '6.2', s: 'AMBER', n: '8-core — near limit' },
        { l: 'Memory', v: '74%', s: 'GREEN', n: 'Normal' },
      ],
      events: [
        { ts: '23:15', msg: 'Disk I/O spike 95% on /data', kind: 'warn' },
        { ts: '23:10', msg: '/data at 95% — 1.92TB/2TB', kind: 'warn' },
        { ts: '22:58', msg: 'Log rotation without compression', kind: 'warn' },
      ],
      recommendation:
        'Enable compression in logrotate.conf. Archive logs >7d to S3. Expand /data 2TB→4TB.',
    },
  },
};
const getDiag = (inf) => (inf ? DIAG[inf.h]?.[inf.c] || null : null);

// ── CONNECTOR SVG between layers ──────────────────────────────
// Draws an arrow line from a source element to a target element
function ConnectorArrow({ fromRef, toRef, color }) {
  const [coords, setCoords] = useState(null);
  useEffect(() => {
    if (!fromRef?.current || !toRef?.current) return;
    const update = () => {
      const fr = fromRef.current?.getBoundingClientRect();
      const tr = toRef.current?.getBoundingClientRect();
      const container = fromRef.current?.closest('[data-topology]');
      if (!fr || !tr || !container) return;
      const cr = container.getBoundingClientRect();
      setCoords({
        x1: fr.left + fr.width / 2 - cr.left,
        y1: fr.bottom - cr.top,
        x2: tr.left + tr.width / 2 - cr.left,
        y2: tr.top - cr.top,
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [fromRef, toRef]);

  if (!coords) return null;
  const mx = (coords.x1 + coords.x2) / 2;
  const my = (coords.y1 + coords.y2) / 2;
  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 10,
      }}
      width="100%"
      height="100%"
    >
      <defs>
        <marker
          id={`arr-${color.replace('#', '')}`}
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L8,3 z" fill={color} opacity={0.7} />
        </marker>
      </defs>
      <path
        d={`M${coords.x1},${coords.y1} C${coords.x1},${my} ${coords.x2},${my} ${coords.x2},${coords.y2}`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        opacity={0.6}
        strokeDasharray="5,3"
        markerEnd={`url(#arr-${color.replace('#', '')})`}
      />
      <circle cx={coords.x1} cy={coords.y1} r={4} fill={color} opacity={0.8} />
    </svg>
  );
}

// ── STATUS dot ────────────────────────────────────────────────
const Dot = ({ status, pulse }) => (
  <div
    style={{
      width: 9,
      height: 9,
      borderRadius: '50%',
      background: sc(status),
      flexShrink: 0,
      boxShadow:
        pulse && status === 'RED' ? `0 0 0 3px ${sc(status)}40` : 'none',
    }}
  />
);

// ── LAYER HEADER ──────────────────────────────────────────────
const LayerHeader = ({ n, label, sublabel, color = '#94A3B8' }) => (
  <div
    style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}
  >
    <div
      style={{
        width: 24,
        height: 24,
        borderRadius: 6,
        background: color + '22',
        border: `1px solid ${color}44`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 700,
        color,
        flexShrink: 0,
      }}
    >
      {n}
    </div>
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
        {label}
      </div>
      {sublabel && (
        <div style={{ fontSize: 11, color: C.MUTED }}>{sublabel}</div>
      )}
    </div>
  </div>
);

// ── INFRA DRAWER (right panel) ────────────────────────────────
function InfraDrawer({ inf, appName, healed, onClose, runHC, appId }) {
  const status = healed ? 'GREEN' : inf.h;
  const diag = status !== 'GREEN' ? getDiag(inf) : null;
  return (
    <div
      style={{
        width: 340,
        flexShrink: 0,
        background: 'rgba(255,255,255,0.98)',
        border: `1px solid ${sc(status)}30`,
        borderRadius: 10,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'calc(100vh - 180px)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '14px 16px',
          borderBottom: `1px solid ${C.BORDER}`,
          background: `${sc(status)}08`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: sb(status),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
              }}
            >
              {INFRA_ICONS[inf.c] || '⬡'}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                {inf.c}
              </div>
              <div style={{ fontSize: 11, color: C.MUTED }}>
                {inf.type} · {appName}
              </div>
            </div>
          </div>
          <div
            onClick={onClose}
            style={{
              cursor: 'pointer',
              color: C.MUTED,
              fontSize: 18,
              lineHeight: 1,
            }}
          >
            ✕
          </div>
        </div>
        <div
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Rag status={status} lg />
          <div
            style={{
              flex: 1,
              background: 'rgba(0,0,0,0.05)',
              borderRadius: 4,
              height: 7,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${inf.m}%`,
                height: '100%',
                background: sc(status),
                transition: 'width 0.5s',
                borderRadius: 4,
              }}
            />
          </div>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 16,
              fontWeight: 700,
              color: sc(status),
            }}
          >
            {inf.m}%
          </span>
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: C.MUTED }}>
          {inf.detail}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {status === 'GREEN' ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>✅</div>
            <div style={{ fontSize: 14, color: C.GREEN, fontWeight: 600 }}>
              Component Healthy
            </div>
            <div style={{ fontSize: 12, color: C.MUTED, marginTop: 6 }}>
              No issues detected. All metrics within normal range.
            </div>
          </div>
        ) : diag ? (
          <>
            <div
              style={{
                fontSize: 11,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
                marginBottom: 10,
              }}
            >
              LIVE DIAGNOSTICS
            </div>
            {diag.metrics.map((m, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  padding: '9px 0',
                  borderBottom: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, color: '#1E293B' }}>{m.l}</div>
                  <div style={{ fontSize: 11, color: C.MUTED, marginTop: 1 }}>
                    {m.n}
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 14,
                    fontWeight: 700,
                    color: sc(m.s),
                    marginLeft: 10,
                    flexShrink: 0,
                  }}
                >
                  {m.v}
                </span>
              </div>
            ))}
            <div
              style={{
                fontSize: 11,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
                margin: '14px 0 10px',
              }}
            >
              RECENT EVENTS
            </div>
            {diag.events.map((ev, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 8,
                  marginBottom: 7,
                  padding: '8px 10px',
                  background:
                    ev.kind === 'error'
                      ? 'rgba(239,68,68,0.07)'
                      : 'rgba(245,158,11,0.07)',
                  borderRadius: 7,
                  border: `1px solid ${
                    ev.kind === 'error'
                      ? 'rgba(239,68,68,0.2)'
                      : 'rgba(245,158,11,0.2)'
                  }`,
                }}
              >
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 10,
                    color: C.MUTED,
                    flexShrink: 0,
                  }}
                >
                  {ev.ts}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: ev.kind === 'error' ? '#DC2626' : '#B45309',
                    lineHeight: 1.5,
                  }}
                >
                  {ev.msg}
                </span>
              </div>
            ))}
            <div
              style={{
                marginTop: 14,
                background: 'rgba(59,130,246,0.07)',
                border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: 8,
                padding: 12,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: C.BLUE,
                  fontFamily: 'monospace',
                  letterSpacing: 1,
                  marginBottom: 6,
                }}
              >
                RECOMMENDED ACTION
              </div>
              <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.8 }}>
                {diag.recommendation}
              </div>
            </div>
            {/* ── REMEDIATION PANEL ── */}
            <div
              style={{
                marginTop: 14,
                background:
                  status === 'RED'
                    ? 'rgba(239,68,68,0.06)'
                    : 'rgba(245,158,11,0.06)',
                border: `1px solid ${
                  status === 'RED'
                    ? 'rgba(239,68,68,0.2)'
                    : 'rgba(245,158,11,0.2)'
                }`,
                borderRadius: 8,
                padding: 14,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: status === 'RED' ? C.RED : C.AMBER,
                  fontFamily: 'monospace',
                  letterSpacing: 1,
                  marginBottom: 10,
                }}
              >
                ⚡ AI REMEDIATION
              </div>
              {/* Agent responsible */}
              {[
                status === 'RED'
                  ? {
                      icon: '🔍',
                      name: 'RCA Engine',
                      model: 'Claude-3.5-Sonnet',
                      role: 'Diagnose root cause + generate runbook',
                    }
                  : {
                      icon: '📋',
                      name: 'Log Analyzer',
                      model: 'GPT-4-turbo',
                      role: 'Analyse degraded signals + classify cause',
                    },
                {
                  icon: '⚡',
                  name: 'Remediation Agent',
                  model: 'GPT-4-turbo',
                  role: 'Execute fix: restart · patch · config rollback',
                },
                {
                  icon: '🔗',
                  name: 'Alert Correlator',
                  model: 'Mistral-Large',
                  role: 'Suppress duplicate alerts during remediation',
                },
              ].map((agent, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    gap: 9,
                    alignItems: 'flex-start',
                    marginBottom: 8,
                    padding: '8px 10px',
                    background: 'rgba(0,0,0,0.03)',
                    borderRadius: 6,
                  }}
                >
                  <span style={{ fontSize: 16 }}>{agent.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#1E293B',
                        }}
                      >
                        {agent.name}
                      </span>
                      <span
                        style={{
                          fontSize: 9,
                          fontFamily: 'monospace',
                          color: C.MUTED,
                          background: 'rgba(0,0,0,0.05)',
                          borderRadius: 3,
                          padding: '1px 6px',
                        }}
                      >
                        {agent.model}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: C.MUTED, marginTop: 2 }}>
                      {agent.role}
                    </div>
                  </div>
                </div>
              ))}
              {/* Tools */}
              <div
                style={{
                  fontSize: 10,
                  color: C.MUTED,
                  fontFamily: 'monospace',
                  letterSpacing: 2,
                  margin: '10px 0 6px',
                }}
              >
                TOOLS IN REMEDIATION
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 4,
                  flexWrap: 'wrap',
                  marginBottom: 12,
                }}
              >
                {(status === 'RED'
                  ? [
                      'Kubernetes API',
                      'Heap Dump Analyzer',
                      'Ansible Runner',
                      'ServiceNow',
                      'JVM Config Mgr',
                    ]
                  : [
                      'PostgreSQL API',
                      'WAL Inspector',
                      'Ansible Runner',
                      'ServiceNow',
                      'Replication Monitor',
                    ]
                ).map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 9,
                      padding: '2px 7px',
                      background: 'rgba(245,158,11,0.1)',
                      color: C.AMBER,
                      border: '1px solid rgba(245,158,11,0.2)',
                      borderRadius: 4,
                      fontFamily: 'monospace',
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              {/* Action button */}
              {runHC && appId ? (
                <button
                  onClick={() => {
                    runHC(appId);
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    background: `linear-gradient(135deg,${
                      status === 'RED' ? '#991b1b,#dc2626' : '#92400e,#d97706'
                    })`,
                    color: '#fff',
                    border: 'none',
                    borderRadius: 7,
                    padding: '10px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ⚡ Trigger AI Remediation for {inf.c}
                </button>
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    fontSize: 11,
                    color: C.MUTED,
                    padding: 8,
                  }}
                >
                  Navigate to Incidents to trigger remediation
                </div>
              )}
            </div>
          </>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '24px 0',
              color: C.MUTED,
              fontSize: 13,
            }}
          >
            Diagnostic data unavailable for this component.
          </div>
        )}
      </div>
    </div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────
export default function TopologyPage({ chains, healed, runHC }) {
  const [selChain, setSelChain] = useState(null);
  const [selApp, setSelApp] = useState(null);
  const [selInf, setSelInf] = useState(null);

  // Refs for connector arrows
  const chainRefs = useRef({});
  const appRefs = useRef({});
  const infRefs = useRef({});

  const selChainData = selChain ? chains.find((c) => c.id === selChain) : null;
  const selAppData =
    selChainData && selApp
      ? selChainData.apps.find((a) => a.id === selApp)
      : null;
  const selInfData =
    selAppData && selInf ? selAppData.infra.find((i) => i.c === selInf) : null;

  const getAppStatus = (app) => (healed.has(app.id) ? 'GREEN' : app.status);
  const getInfStatus = (appId, inf) => (healed.has(appId) ? 'GREEN' : inf.h);
  const getChainStatus = (ch) => {
    if (ch.apps.every((a) => healed.has(a.id))) return 'GREEN';
    return ch.status;
  };

  const cd = selChainData ? getCD(selChainData.id) : null;

  // Channel overall status
  const chanStatus = (ch) =>
    ch.up >= 90 ? 'GREEN' : ch.up >= 75 ? 'AMBER' : 'RED';

  return (
    <div style={{ padding: 22 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 6,
        }}
      >
        <Lbl n="3">Dependency Topology</Lbl>
        <div
          style={{
            fontSize: 11,
            color: C.MUTED,
            background: 'rgba(0,0,0,0.05)',
            border: `1px solid ${C.BORDER}`,
            borderRadius: 6,
            padding: '5px 12px',
          }}
        >
          Click any item to drill down through layers
        </div>
      </div>

      {/* ── Breadcrumb path ── */}
      {selChainData && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 14,
            padding: '8px 14px',
            background: 'rgba(59,130,246,0.06)',
            border: '1px solid rgba(59,130,246,0.15)',
            borderRadius: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, color: C.MUTED }}>Viewing:</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1D4ED8' }}>
            {selChainData.name}
          </span>
          {selAppData && (
            <>
              <span style={{ color: C.MUTED }}>›</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1D4ED8' }}>
                {selAppData.name}
              </span>
            </>
          )}
          {selInfData && (
            <>
              <span style={{ color: C.MUTED }}>›</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: sc(getInfStatus(selAppData?.id, selInfData)),
                }}
              >
                {selInfData.c}
              </span>
            </>
          )}
          <button
            onClick={() => {
              setSelChain(null);
              setSelApp(null);
              setSelInf(null);
            }}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: `1px solid ${C.BORDER}`,
              color: C.MUTED,
              borderRadius: 5,
              padding: '2px 10px',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            Clear ✕
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 14, alignItems: 'start' }}>
        {/* ── LEFT: 4 stacked layers ── */}
        <div
          style={{ flex: 1, minWidth: 0, position: 'relative' }}
          data-topology="1"
        >
          {/* ━━ LAYER 0: User Channels ━━ */}
          <div
            style={{
              background: C.PANEL,
              border: `1px solid ${C.BORDER}`,
              borderRadius: 10,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <LayerHeader
              n="0"
              label="User Channels"
              sublabel="How end-users reach the platform"
              color={C.BLUE}
            />
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3,1fr)',
                gap: 10,
              }}
            >
              {[
                ['🌐', 'Web', cd?.web || { up: 90, rt: 800, err: 1.2 }],
                ['📱', 'Mobile', cd?.mobile || { up: 88, rt: 1100, err: 1.5 }],
                [
                  '⚡',
                  'API / Integration',
                  cd?.api || { up: 92, rt: 350, err: 0.9 },
                ],
              ].map(([icon, name, data]) => (
                <div
                  key={name}
                  style={{
                    background: `${upColor(data.up)}0a`,
                    border: `1px solid ${upColor(data.up)}28`,
                    borderRadius: 8,
                    padding: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{icon}</span>
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#1E293B',
                        }}
                      >
                        {name}
                      </div>
                      <Dot
                        status={
                          upColor(data.up) === 'GREEN'
                            ? 'GREEN'
                            : upColor(data.up) === 'AMBER'
                            ? 'AMBER'
                            : 'RED'
                        }
                      />
                    </div>
                    <div
                      style={{
                        marginLeft: 'auto',
                        fontSize: 18,
                        fontWeight: 800,
                        color: upColor(data.up),
                        fontFamily: 'monospace',
                      }}
                    >
                      {data.up}%
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                    }}
                  >
                    {[
                      ['Response', `${data.rt}ms`, rtColor(data.rt)],
                      ['Error Rate', `${data.err}%`, errColor(data.err)],
                    ].map(([l, v, col]) => (
                      <div
                        key={l}
                        style={{
                          background: 'rgba(0,0,0,0.03)',
                          borderRadius: 5,
                          padding: '6px 8px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 10,
                            color: C.MUTED,
                            marginBottom: 2,
                          }}
                        >
                          {l}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: col,
                            fontFamily: 'monospace',
                          }}
                        >
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>
                  {!selChainData && (
                    <div style={{ marginTop: 8, fontSize: 10, color: C.MUTED }}>
                      ↓ Select a chain for live data
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ━━ LAYER 1: Value Chains ━━ */}
          <div
            style={{
              background: C.PANEL,
              border: `1px solid ${C.BORDER}`,
              borderRadius: 10,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <LayerHeader
              n="1"
              label="Value Chains"
              sublabel={`${chains.length} chains — click to explore`}
              color="#8b5cf6"
            />
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))',
                gap: 8,
              }}
            >
              {chains.map((ch) => {
                const status = getChainStatus(ch);
                const isSel = selChain === ch.id;
                const redApps = ch.apps.filter(
                  (a) => getAppStatus(a) === 'RED'
                ).length;
                return (
                  <div
                    key={ch.id}
                    ref={(el) => (chainRefs.current[ch.id] = el)}
                    onClick={() => {
                      setSelChain(ch.id);
                      setSelApp(null);
                      setSelInf(null);
                    }}
                    style={{
                      background: isSel ? `${sc(status)}18` : sb(status),
                      border: `2px solid ${
                        isSel ? sc(status) : sc(status) + '44'
                      }`,
                      borderRadius: 9,
                      padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      position: 'relative',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSel) {
                        e.currentTarget.style.borderColor = sc(status);
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSel) {
                        e.currentTarget.style.borderColor = sc(status) + '44';
                        e.currentTarget.style.transform = 'none';
                      }
                    }}
                  >
                    {isSel && (
                      <div
                        style={{
                          position: 'absolute',
                          top: -1,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          width: 2,
                          height: 6,
                          background: sc(status),
                        }}
                      />
                    )}
                    <div
                      style={{ fontSize: 20, marginBottom: 5, opacity: 0.8 }}
                    >
                      {ch.icon}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#1E293B',
                        lineHeight: 1.4,
                        marginBottom: 6,
                      }}
                    >
                      {ch.name}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: 14,
                          fontWeight: 800,
                          color: sc(status),
                        }}
                      >
                        {ch.uptime}%
                      </span>
                      <Rag status={status} />
                    </div>
                    {redApps > 0 && (
                      <div
                        style={{
                          marginTop: 6,
                          fontSize: 10,
                          color: C.RED,
                          fontFamily: 'monospace',
                        }}
                      >
                        ⚠ {redApps} app{redApps > 1 ? 's' : ''} critical
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ━━ LAYER 2: Applications ━━ */}
          <div
            style={{
              background: C.PANEL,
              border: `1px solid ${
                selChainData
                  ? sc(getChainStatus(selChainData)) + '44'
                  : C.BORDER
              }`,
              borderRadius: 10,
              padding: 16,
              marginBottom: 16,
              opacity: selChainData ? 1 : 0.45,
              transition: 'opacity 0.3s, border-color 0.3s',
            }}
          >
            <LayerHeader
              n="2"
              label={
                selChainData
                  ? `${selChainData.name} — Applications`
                  : 'Applications'
              }
              sublabel={
                selChainData
                  ? 'Click an app to view infrastructure'
                  : '← Select a value chain first'
              }
              color={C.AMBER}
            />
            {!selChainData ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5,1fr)',
                  gap: 8,
                }}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    style={{
                      height: 60,
                      background: 'rgba(0,0,0,0.025)',
                      borderRadius: 7,
                      border: `1px solid ${C.BORDER}`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))',
                  gap: 8,
                }}
              >
                {selChainData.apps.map((app) => {
                  const status = getAppStatus(app);
                  const isSel = selApp === app.id;
                  return (
                    <div
                      key={app.id}
                      ref={(el) => (appRefs.current[app.id] = el)}
                      onClick={() => {
                        setSelApp(app.id);
                        setSelInf(null);
                      }}
                      style={{
                        background: isSel ? `${sc(status)}18` : sb(status),
                        border: `2px solid ${
                          isSel ? sc(status) : sc(status) + '44'
                        }`,
                        borderRadius: 9,
                        padding: '12px 14px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        position: 'relative',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSel) {
                          e.currentTarget.style.borderColor = sc(status);
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSel) {
                          e.currentTarget.style.borderColor = sc(status) + '44';
                          e.currentTarget.style.transform = 'none';
                        }
                      }}
                    >
                      {isSel && (
                        <div
                          style={{
                            position: 'absolute',
                            top: -1,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 2,
                            height: 6,
                            background: sc(status),
                          }}
                        />
                      )}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: 6,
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
                          {app.name}
                        </div>
                        <Rag status={status} />
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: C.MUTED,
                          marginBottom: 6,
                        }}
                      >
                        {app.ver}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 14,
                            fontWeight: 700,
                            color: sc(status),
                          }}
                        >
                          {app.perf}%
                        </span>
                        <div style={{ display: 'flex', gap: 3 }}>
                          {app.infra
                            .filter((i) => i.anom)
                            .map((i) => (
                              <span
                                key={i.c}
                                style={{ fontSize: 9, color: C.AMBER }}
                              >
                                ⚠{i.c[0]}
                              </span>
                            ))}
                        </div>
                      </div>
                      <div
                        style={{
                          marginTop: 6,
                          background: 'rgba(0,0,0,0.05)',
                          borderRadius: 3,
                          height: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${app.perf}%`,
                            height: '100%',
                            background: sc(status),
                            transition: 'width 0.5s',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ━━ LAYER 3: Infrastructure ━━ */}
          <div
            style={{
              background: C.PANEL,
              border: `1px solid ${
                selAppData ? sc(getAppStatus(selAppData)) + '44' : C.BORDER
              }`,
              borderRadius: 10,
              padding: 16,
              opacity: selAppData ? 1 : 0.35,
              transition: 'opacity 0.3s, border-color 0.3s',
            }}
          >
            <LayerHeader
              n="3"
              label={
                selAppData
                  ? `${selAppData.name} — Infrastructure`
                  : 'Infrastructure'
              }
              sublabel={
                selAppData
                  ? 'Click a component for diagnostics'
                  : '← Select an application first'
              }
              color={C.GREEN}
            />
            {!selAppData ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5,1fr)',
                  gap: 8,
                }}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    style={{
                      height: 54,
                      background: 'rgba(0,0,0,0.025)',
                      borderRadius: 7,
                      border: `1px solid ${C.BORDER}`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))',
                  gap: 8,
                }}
              >
                {selAppData.infra.map((inf) => {
                  const status = getInfStatus(selAppData.id, inf);
                  const isSel = selInf === inf.c;
                  const isDrillable = status === 'RED' || status === 'AMBER';
                  return (
                    <div
                      key={inf.c}
                      ref={(el) => (infRefs.current[inf.c] = el)}
                      onClick={() =>
                        isDrillable && setSelInf(isSel ? null : inf.c)
                      }
                      style={{
                        background: isSel ? `${sc(status)}18` : sb(status),
                        border: `2px solid ${
                          isSel ? sc(status) : sc(status) + '44'
                        }`,
                        borderRadius: 9,
                        padding: '12px 14px',
                        cursor: isDrillable ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                        position: 'relative',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSel && isDrillable)
                          e.currentTarget.style.borderColor = sc(status);
                      }}
                      onMouseLeave={(e) => {
                        if (!isSel)
                          e.currentTarget.style.borderColor = sc(status) + '44';
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9,
                          marginBottom: 8,
                        }}
                      >
                        <span style={{ fontSize: 20 }}>
                          {INFRA_ICONS[inf.c] || '⬡'}
                        </span>
                        <div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: '#1E293B',
                            }}
                          >
                            {inf.c}
                          </div>
                          <div style={{ fontSize: 10, color: C.MUTED }}>
                            {inf.type}
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 6,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 16,
                            fontWeight: 700,
                            color: sc(status),
                          }}
                        >
                          {inf.m}%
                        </span>
                        <Rag status={status} />
                      </div>
                      <div
                        style={{
                          background: 'rgba(0,0,0,0.05)',
                          borderRadius: 3,
                          height: 5,
                          overflow: 'hidden',
                          marginBottom: 6,
                        }}
                      >
                        <div
                          style={{
                            width: `${inf.m}%`,
                            height: '100%',
                            background: sc(status),
                            transition: 'width 0.5s',
                          }}
                        />
                      </div>
                      {isDrillable && !isSel && (
                        <div
                          style={{
                            fontSize: 10,
                            color: sc(status),
                            fontFamily: 'monospace',
                            textAlign: 'center',
                            padding: '3px 0',
                            background: `${sc(status)}12`,
                            borderRadius: 4,
                          }}
                        >
                          Tap for diagnostics →
                        </div>
                      )}
                      {inf.anom && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: C.AMBER,
                            boxShadow: `0 0 5px ${C.AMBER}`,
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Infra Diagnostic Drawer ── */}
        {selInfData && selAppData && (
          <InfraDrawer
            inf={selInfData}
            appName={selAppData.name}
            healed={healed.has(selAppData.id)}
            onClose={() => setSelInf(null)}
            runHC={runHC}
            appId={selAppData.id}
          />
        )}
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: 12,
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          padding: '10px 14px',
          background: 'rgba(0,0,0,0.025)',
          borderRadius: 8,
          border: `1px solid ${C.BORDER}`,
        }}
      >
        <span style={{ fontSize: 11, color: C.MUTED }}>Layer flow:</span>
        {[
          'User Channels (L0)',
          'Value Chains (L1)',
          'Applications (L2)',
          'Infrastructure (L3)',
        ].map((l, i, arr) => (
          <span
            key={l}
            style={{ display: 'flex', alignItems: 'center', gap: 5 }}
          >
            <span style={{ fontSize: 11, color: C.MUTED }}>{l}</span>
            {i < arr.length - 1 && <span style={{ color: C.MUTED }}>›</span>}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          {[
            ['🔴 Critical', C.RED],
            ['🟡 Degraded', C.AMBER],
            ['🟢 Healthy', C.GREEN],
          ].map(([l, col]) => (
            <span key={l} style={{ fontSize: 11, color: col }}>
              {l}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
