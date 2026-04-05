import React, { useState, useEffect } from 'react';
import { C, sc, pc } from '../config/theme.js';
import { Lbl, Gauge } from '../components/atoms.jsx';
import { AGENTS_DATA } from '../data/agents.js';
import { INCIDENTS_DATA } from '../data/incidents.js';
import { SLA_DATA, INIT_FEED } from '../data/metrics.js';

// ── 12 months of data (Oct 2025 → Sep 2026 forecast) ─────────
const ALL_DATA = [
  {
    month: "Oct'25",
    mttr: 142,
    autoFix: 31,
    deflection: 28,
    fcr: 41,
    noiseRed: 61,
    csat: 3.2,
  },
  {
    month: "Nov'25",
    mttr: 115,
    autoFix: 38,
    deflection: 35,
    fcr: 49,
    noiseRed: 69,
    csat: 3.4,
  },
  {
    month: "Dec'25",
    mttr: 95,
    autoFix: 44,
    deflection: 42,
    fcr: 56,
    noiseRed: 75,
    csat: 3.5,
  },
  {
    month: "Jan'26",
    mttr: 72,
    autoFix: 51,
    deflection: 54,
    fcr: 63,
    noiseRed: 81,
    csat: 3.7,
  },
  {
    month: "Feb'26",
    mttr: 58,
    autoFix: 61,
    deflection: 63,
    fcr: 71,
    noiseRed: 88,
    csat: 4.0,
  },
  {
    month: "Mar'26",
    mttr: 41,
    autoFix: 68,
    deflection: 74,
    fcr: 79,
    noiseRed: 93,
    csat: 4.3,
  },
  {
    month: "Apr'26",
    mttr: 35,
    autoFix: 72,
    deflection: 79,
    fcr: 83,
    noiseRed: 95,
    csat: 4.4,
  },
  {
    month: "May'26",
    mttr: 31,
    autoFix: 74,
    deflection: 81,
    fcr: 85,
    noiseRed: 96,
    csat: 4.5,
  },
  {
    month: "Jun'26",
    mttr: 28,
    autoFix: 75,
    deflection: 84,
    fcr: 87,
    noiseRed: 97,
    csat: 4.6,
  },
  {
    month: "Jul'26",
    mttr: 26,
    autoFix: 76,
    deflection: 85,
    fcr: 88,
    noiseRed: 97,
    csat: 4.6,
  },
  {
    month: "Aug'26",
    mttr: 24,
    autoFix: 78,
    deflection: 87,
    fcr: 89,
    noiseRed: 98,
    csat: 4.7,
  },
  {
    month: "Sep'26",
    mttr: 22,
    autoFix: 80,
    deflection: 89,
    fcr: 91,
    noiseRed: 98,
    csat: 4.8,
  },
];

const RANGES = [
  { label: '1 Month', months: 1 },
  { label: '3 Months', months: 3 },
  { label: '6 Months', months: 6 },
  { label: '12 Months', months: 12 },
];

const CSAT_BY_PRI = [
  { label: 'P1 — Critical', score: 4.2, n: 23, color: '#ef4444' },
  { label: 'P2 — High', score: 4.5, n: 41, color: '#f59e0b' },
  { label: 'P3 — Medium', score: 4.7, n: 87, color: '#3b82f6' },
  { label: 'Overall', score: 4.6, n: 151, color: '#22c55e' },
];

const LIVE_MSGS = [
  {
    agent: 'Alert Correlator',
    action: 'Processed 247 alerts — 4 unique incidents',
    t: 'info',
  },
  {
    agent: 'Log Analyzer',
    action: 'Anomaly sweep complete — 2 new signals',
    t: 'info',
  },
  {
    agent: 'Capacity Planner',
    action: 'Wafer Fab memory headroom: 6h to critical',
    t: 'warn',
  },
  {
    agent: 'Remediation Agent',
    action: 'Standby — no active remediations',
    t: 'info',
  },
  {
    agent: 'RCA Engine',
    action: 'Topology graph refreshed — 11 apps mapped',
    t: 'success',
  },
];

// ─────────────────────────────────────────────────────────────
// DUAL-AXIS COMBO CHART  (small, readable fonts — 9-10px SVG)
// Left axis:  MTTR in minutes  (bars, falling = good)
// Right axis: % metrics        (lines, rising = good)
// ─────────────────────────────────────────────────────────────
const LINE_SERIES = [
  { key: 'autoFix', label: 'Auto-Fix Rate', color: '#D97706', dash: [] },
  { key: 'fcr', label: 'First Contact Res', color: '#16A34A', dash: [] },
  { key: 'noiseRed', label: 'Noise Reduction', color: '#7C3AED', dash: [5, 3] },
  {
    key: 'deflection',
    label: 'Ticket Deflection',
    color: '#2563EB',
    dash: [3, 3],
  },
];

// Inject Chart.js once into the page (idempotent)
function ensureChartJs(cb) {
  if (window.Chart) {
    cb();
    return;
  }
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
  s.onload = cb;
  document.head.appendChild(s);
}

function ComboChart({ data }) {
  const canvasRef = React.useRef(null);
  const chartRef = React.useRef(null);

  React.useEffect(() => {
    ensureChartJs(() => {
      if (!canvasRef.current) return;
      // Destroy previous instance before re-creating
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }

      const labels = data.map((d) => d.month);
      const N = data.length;
      const maxMttr =
        Math.ceil(Math.max(...data.map((d) => d.mttr)) / 40) * 40 || 160;
      const gridCol = 'rgba(0,0,0,0.06)';
      const textCol = '#64748B';
      const tickFont = { size: 12, family: 'DM Mono, monospace' };

      // Bar colours — dark red for high MTTR fading to green for lowest
      const barColors = data.map((d, i) => {
        const t = i / Math.max(N - 1, 1);
        const r = Math.round(200 - t * 178);
        const g = Math.round(75 + t * 88);
        const b = Math.round(75 - t * 7);
        return `rgba(${r},${g},${b},0.75)`;
      });

      chartRef.current = new window.Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              type: 'bar',
              label: 'MTTR (min)',
              data: data.map((d) => d.mttr),
              backgroundColor: barColors,
              borderColor: barColors.map((c) => c.replace('0.75', '1')),
              borderWidth: 0,
              borderRadius: 5,
              barPercentage: 0.55,
              yAxisID: 'yLeft',
              order: 2,
            },
            ...LINE_SERIES.map((s) => ({
              type: 'line',
              label: s.label,
              data: data.map((d) => d[s.key]),
              borderColor: s.color,
              backgroundColor: 'transparent',
              pointBackgroundColor: s.color,
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
              borderWidth: 2.5,
              borderDash: s.dash,
              tension: 0.35,
              fill: false,
              yAxisID: 'yRight',
              order: 1,
            })),
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#fff',
              titleColor: '#0F172A',
              bodyColor: '#475569',
              borderColor: 'rgba(0,0,0,0.1)',
              borderWidth: 1,
              padding: 10,
              titleFont: { size: 13, weight: '500' },
              bodyFont: { size: 12 },
              callbacks: {
                title: (items) => items[0].label,
                label: (ctx) => {
                  const unit = ctx.dataset.yAxisID === 'yLeft' ? ' min' : '%';
                  return `  ${ctx.dataset.label}: ${ctx.parsed.y}${unit}`;
                },
              },
            },
          },
          scales: {
            x: {
              ticks: {
                color: textCol,
                font: { size: 12 },
                autoSkip: false,
                maxRotation: 0,
              },
              grid: { color: gridCol },
              border: { color: 'rgba(0,0,0,0.1)' },
            },
            yLeft: {
              position: 'left',
              title: {
                display: true,
                text: 'MTTR (minutes)',
                color: textCol,
                font: { size: 12 },
              },
              ticks: { color: textCol, font: tickFont },
              grid: { color: gridCol },
              border: { color: 'rgba(0,0,0,0.1)' },
              max: maxMttr + 20,
              min: 0,
            },
            yRight: {
              position: 'right',
              title: {
                display: true,
                text: 'Improvement (%)',
                color: textCol,
                font: { size: 12 },
              },
              ticks: {
                color: textCol,
                font: tickFont,
                callback: (v) => v + '%',
              },
              grid: { display: false },
              border: { color: 'rgba(0,0,0,0.1)' },
              min: 0,
              max: 110,
            },
          },
        },
      });
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data]);

  return (
    <div>
      {/* Chart canvas */}
      <div style={{ position: 'relative', width: '100%', height: 280 }}>
        <canvas ref={canvasRef} />
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: 14,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))',
          gap: 8,
        }}
      >
        {/* MTTR bar legend */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 12px',
            background: 'rgba(200,75,75,0.06)',
            borderRadius: 7,
            border: '1px solid rgba(200,75,75,0.18)',
          }}
        >
          <div
            style={{
              width: 18,
              height: 14,
              background:
                'linear-gradient(180deg,rgba(200,75,75,0.85),rgba(22,163,74,0.85))',
              borderRadius: 3,
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: C.TEXT }}>
              MTTR (bars)
            </div>
            <div
              style={{
                fontSize: 11,
                color: '#C84B4B',
                fontFamily: 'monospace',
              }}
            >
              {data[0].mttr}m → {data[data.length - 1].mttr}m &nbsp;↓{' '}
              {Math.round(
                (1 - data[data.length - 1].mttr / data[0].mttr) * 100
              )}
              %
            </div>
          </div>
        </div>
        {LINE_SERIES.map((s) => (
          <div
            key={s.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px',
              borderRadius: 7,
              background: `${s.color}0d`,
              border: `1px solid ${s.color}28`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 2.5,
                  background: s.color,
                  borderRadius: 2,
                  borderTop: s.dash.length ? `2.5px dashed ${s.color}` : 'none',
                  opacity: s.dash.length ? 0 : 1,
                }}
              />
              {s.dash.length > 0 && (
                <div
                  style={{ width: 18, borderTop: `2.5px dashed ${s.color}` }}
                />
              )}
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: s.color,
                  border: '2px solid #fff',
                  boxShadow: `0 0 0 1px ${s.color}`,
                }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 500, color: C.TEXT }}>
                {s.label}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: s.color,
                  fontFamily: 'monospace',
                }}
              >
                {data[0][s.key]}% → {data[data.length - 1][s.key]}% &nbsp;↑ +
                {data[data.length - 1][s.key] - data[0][s.key]}pp
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CSAT PANEL ────────────────────────────────────────────────
function CSATPanel({ data }) {
  return (
    <div
      style={{
        background: C.PANEL,
        border: `1px solid ${C.BORDER}`,
        borderRadius: 10,
        padding: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            CUSTOMER SATISFACTION
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span
              style={{
                fontSize: 42,
                fontWeight: 800,
                color: C.GREEN,
                fontFamily: 'monospace',
                lineHeight: 1,
              }}
            >
              {data[data.length - 1].csat}
            </span>
            <span style={{ fontSize: 18, color: '#64748B' }}>/ 5.0</span>
          </div>
          <div
            style={{
              fontSize: 20,
              letterSpacing: 3,
              marginTop: 6,
              color: '#fbbf24',
            }}
          >
            ★★★★★
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.GREEN }}>
            ↑ +{(data[data.length - 1].csat - data[0].csat).toFixed(1)} pts
          </div>
          <div style={{ fontSize: 12, color: C.MUTED, marginTop: 4 }}>
            in selected period
          </div>
          <div style={{ fontSize: 12, color: C.MUTED }}>
            151 responses (30d)
          </div>
        </div>
      </div>
      {/* Mini bars */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            fontSize: 10,
            color: C.MUTED,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 8,
          }}
        >
          TREND (selected period)
        </div>
        <div
          style={{
            display: 'flex',
            gap: 3,
            alignItems: 'flex-end',
            height: 48,
          }}
        >
          {data.map((m, i) => {
            const pct = ((m.csat - 3.0) / 2.0) * 100;
            const barH = Math.round(pct * 0.38) + 6;
            const isLast = i === data.length - 1;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <div
                  style={{
                    fontSize: isLast ? 11 : 9,
                    color: isLast ? C.GREEN : '#64748B',
                    fontFamily: 'monospace',
                    fontWeight: isLast ? 700 : 400,
                  }}
                >
                  {m.csat}
                </div>
                <div
                  style={{
                    width: '100%',
                    height: barH,
                    background: isLast ? C.GREEN : 'rgba(34,197,94,0.22)',
                    borderRadius: '2px 2px 0 0',
                  }}
                />
                <div style={{ fontSize: 8, color: C.MUTED }}>
                  {m.month.slice(0, 3)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* By priority */}
      <div
        style={{
          fontSize: 10,
          color: C.MUTED,
          fontFamily: 'monospace',
          letterSpacing: 2,
          marginBottom: 10,
        }}
      >
        BY PRIORITY
      </div>
      {CSAT_BY_PRI.map((row) => (
        <div
          key={row.label}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 0',
            borderBottom: '1px solid rgba(0,0,0,0.08)',
          }}
        >
          <div>
            <div style={{ fontSize: 13, color: '#1E293B' }}>{row.label}</div>
            <div style={{ fontSize: 11, color: C.MUTED }}>
              {row.n} responses
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 90,
                background: 'rgba(0,0,0,0.05)',
                borderRadius: 4,
                height: 6,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(row.score / 5) * 100}%`,
                  height: '100%',
                  background: row.color,
                  borderRadius: 4,
                }}
              />
            </div>
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: row.color,
                fontFamily: 'monospace',
                width: 28,
                textAlign: 'right',
              }}
            >
              {row.score}
            </span>
            <span style={{ fontSize: 13, color: C.GREEN, fontWeight: 600 }}>
              ↑
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────
// ── SILENT OPERATIONS CENTRE ─────────────────────────────────
// The 24-hour autonomous activity log — Pillar 1 of ZeroOps
const SILENT_LOG = [
  // Last Hour
  {
    ts: '03:41:22',
    pillar: 1,
    agent: 'Alert Correlator',
    icon: '🔗',
    action: 'Suppressed 34 duplicate OOM alerts → 2 unique signals',
    outcome: 'AUTO-RESOLVED',
    dur: '0.6s',
    cat: 'Noise Reduction',
  },
  {
    ts: '03:40:44',
    pillar: 1,
    agent: 'Log Analyzer',
    icon: '📋',
    action: 'Ingested 124,891 log entries · 3 anomalies detected',
    outcome: 'DETECTED',
    dur: '4.1s',
    cat: 'Anomaly Detection',
  },
  {
    ts: '03:38:55',
    pillar: 1,
    agent: 'RCA Engine',
    icon: '🔍',
    action: 'Root cause analysis completed · INC0001843 · 88% confidence',
    outcome: 'RCA DONE',
    dur: '11.2s',
    cat: 'Root Cause Analysis',
  },
  {
    ts: '03:35:02',
    pillar: 2,
    agent: 'Remediation Agent',
    icon: '⚡',
    action: 'Pod restart queued for qa-lims-prod-02 · awaiting NOC approval',
    outcome: 'PENDING HITL',
    dur: '—',
    cat: 'Remediation',
  },
  {
    ts: '03:32:44',
    pillar: 1,
    agent: 'Capacity Planner',
    icon: '📊',
    action: 'Wafer Fab heap headroom: 6h to critical · alert filed',
    outcome: 'ALERTED',
    dur: '45.2s',
    cat: 'Capacity Planning',
  },
  {
    ts: '03:28:11',
    pillar: 1,
    agent: 'Change Validator',
    icon: '✅',
    action: 'CHG0004429 auto-approved · risk score 12/100 LOW',
    outcome: 'APPROVED',
    dur: '6.1s',
    cat: 'Change Governance',
  },
  // 2-3 hours ago
  {
    ts: '02:14:38',
    pillar: 1,
    agent: 'Remediation Agent',
    icon: '⚡',
    action: 'Rolling restart + heap patch applied to fab-mes-prod-01',
    outcome: 'HEALED',
    dur: '28.4s',
    cat: 'Auto-Remediation',
  },
  {
    ts: '02:10:22',
    pillar: 1,
    agent: 'Log Analyzer',
    icon: '📋',
    action: 'GC pause pattern detected · EtchRecipeProcessor.java:847',
    outcome: 'DETECTED',
    dur: '3.9s',
    cat: 'Anomaly Detection',
  },
  {
    ts: '01:52:10',
    pillar: 1,
    agent: 'Alert Correlator',
    icon: '🔗',
    action: '847 raw alerts deduplicated → 27 incidents · 96.8% reduction',
    outcome: 'AUTO-RESOLVED',
    dur: '0.8s',
    cat: 'Noise Reduction',
  },
  {
    ts: '01:48:00',
    pillar: 2,
    agent: 'Remediation Agent',
    icon: '⚡',
    action: 'LIMS batch restart approved by Priya Nair · 47 holds cleared',
    outcome: 'HITL DONE',
    dur: '35s',
    cat: 'HiTL Remediation',
  },
  {
    ts: '01:30:00',
    pillar: 1,
    agent: 'Log Analyzer',
    icon: '📋',
    action: 'LIMS nightly batch anomaly detected · GC pauses 8.2s',
    outcome: 'DETECTED',
    dur: '4.2s',
    cat: 'Anomaly Detection',
  },
  // Earlier today
  {
    ts: '00:32:55',
    pillar: 1,
    agent: 'RCA Engine',
    icon: '🔍',
    action: 'WAL accumulation root cause confirmed · SCADA DB lag 8.2s',
    outcome: 'RCA DONE',
    dur: '14.7s',
    cat: 'Root Cause Analysis',
  },
  {
    ts: '00:15:04',
    pillar: 1,
    agent: 'Capacity Planner',
    icon: '📊',
    action: 'Disk capacity forecast: WIP Tracker /data 95% — alert filed',
    outcome: 'ALERTED',
    dur: '41.8s',
    cat: 'Capacity Planning',
  },
  {
    ts: '23:15:44',
    pillar: 1,
    agent: 'Alert Correlator',
    icon: '🔗',
    action: 'WIP Tracker disk alerts correlated · 18 duplicates suppressed',
    outcome: 'AUTO-RESOLVED',
    dur: '0.7s',
    cat: 'Noise Reduction',
  },
  {
    ts: '22:30:00',
    pillar: 1,
    agent: 'Change Validator',
    icon: '✅',
    action: '3 low-risk config changes auto-approved during off-hours',
    outcome: 'APPROVED',
    dur: '18.3s',
    cat: 'Change Governance',
  },
  {
    ts: '20:00:00',
    pillar: 1,
    agent: 'Remediation Agent',
    icon: '⚡',
    action: 'SPC Analytics SQL index added · batch report time 2847s → 42s',
    outcome: 'HEALED',
    dur: '10m',
    cat: 'Auto-Remediation',
  },
  {
    ts: '18:30:00',
    pillar: 1,
    agent: 'Remediation Agent',
    icon: '⚡',
    action: 'SAP config drift reverted · rdisp/max_wprun_time=300 restored',
    outcome: 'HEALED',
    dur: '2.1s',
    cat: 'Auto-Remediation',
  },
  {
    ts: '18:00:00',
    pillar: 1,
    agent: 'Capacity Planner',
    icon: '📊',
    action: 'Monthly right-sizing report generated · 4 CHG requests filed',
    outcome: 'COMPLETED',
    dur: '45.2s',
    cat: 'Capacity Planning',
  },
];

const PILLAR_COLORS = { 1: '#3b82f6', 2: '#f59e0b', 3: '#22c55e' };
const PILLAR_LABELS = { 1: 'Silent Auto', 2: 'HiTL', 3: 'AI-Assisted' };
const OUT_COLORS = {
  'AUTO-RESOLVED': '#22c55e',
  HEALED: '#22c55e',
  APPROVED: '#22c55e',
  COMPLETED: '#22c55e',
  DETECTED: '#3b82f6',
  'RCA DONE': '#8b5cf6',
  ALERTED: '#f59e0b',
  'PENDING HITL': '#f59e0b',
  'HITL DONE': '#22c55e',
};

const DAILY_STATS = [
  {
    icon: '⚡',
    label: 'Issues Auto-Resolved',
    value: 47,
    color: '#22c55e',
    pillar: 1,
  },
  {
    icon: '🔗',
    label: 'Alerts Suppressed',
    value: 1284,
    color: '#3b82f6',
    pillar: 1,
  },
  {
    icon: '🔍',
    label: 'RCAs Completed',
    value: 12,
    color: '#8b5cf6',
    pillar: 1,
  },
  {
    icon: '🤝',
    label: 'HiTL Actions Approved',
    value: 3,
    color: '#f59e0b',
    pillar: 2,
  },
  {
    icon: '📊',
    label: 'Capacity Alerts Filed',
    value: 8,
    color: '#f59e0b',
    pillar: 1,
  },
  {
    icon: '✅',
    label: 'Changes Auto-Approved',
    value: 6,
    color: '#22c55e',
    pillar: 1,
  },
];

function SilentOpsLog() {
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(true);

  const shown =
    filter === 'all'
      ? SILENT_LOG
      : filter === 'p1'
      ? SILENT_LOG.filter((e) => e.pillar === 1)
      : filter === 'p2'
      ? SILENT_LOG.filter((e) => e.pillar === 2)
      : SILENT_LOG.filter((e) =>
          ['HEALED', 'AUTO-RESOLVED'].includes(e.outcome)
        );

  const autoCount = SILENT_LOG.filter((e) => e.pillar === 1).length;
  const hitlCount = SILENT_LOG.filter((e) => e.pillar === 2).length;
  const healCount = SILENT_LOG.filter((e) =>
    ['HEALED', 'AUTO-RESOLVED'].includes(e.outcome)
  ).length;

  // Group by time bucket
  const NOW_HOUR = 'Last Hour';
  const groups = [
    {
      label: 'Last Hour',
      items: shown.filter((e) => parseInt(e.ts.split(':')[0]) >= 3),
    },
    {
      label: '2-4 Hours Ago',
      items: shown.filter((e) => {
        const h = parseInt(e.ts.split(':')[0]);
        return h >= 1 && h < 3;
      }),
    },
    {
      label: 'Earlier Today',
      items: shown.filter(
        (e) =>
          parseInt(e.ts.split(':')[0]) < 1 ||
          e.ts.startsWith('2') ||
          e.ts.startsWith('18') ||
          e.ts.startsWith('20') ||
          e.ts.startsWith('22') ||
          e.ts.startsWith('23')
      ),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div
      style={{
        marginTop: 14,
        background: C.PANEL,
        border: `1px solid ${C.BORDER}`,
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '14px 18px',
          borderBottom: `1px solid ${C.BORDER}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(59,130,246,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: C.BLUE,
                animation: 'livePulse 1.6s ease-in-out infinite',
                animationName: 'livePulseBlue',
              }}
            />
            <style>{`
              @keyframes livePulseBlue {
                0%, 100% { opacity:1; transform:scale(1); box-shadow:0 0 0 0 rgba(37,99,235,0.6); }
                50%       { opacity:0.6; transform:scale(1.3); box-shadow:0 0 0 5px rgba(37,99,235,0); }
              }
            `}</style>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
              Silent Operations Centre
            </span>
          </div>
          <span
            style={{
              fontSize: 11,
              color: C.MUTED,
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.2)',
              borderRadius: 4,
              padding: '2px 8px',
              fontFamily: 'monospace',
            }}
          >
            Pillar 1 — Autonomous · No human intervention required
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{ fontSize: 11, color: C.GREEN, fontFamily: 'monospace' }}
          >
            Today: {SILENT_LOG.length} agent actions logged
          </span>
          <div
            onClick={() => setExpanded((e) => !e)}
            style={{
              cursor: 'pointer',
              color: C.MUTED,
              fontSize: 13,
              padding: '2px 8px',
              border: `1px solid ${C.BORDER}`,
              borderRadius: 5,
            }}
          >
            {expanded ? '▲ Collapse' : '▼ Expand'}
          </div>
        </div>
      </div>

      {expanded && (
        <>
          {/* Daily counters */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6,1fr)',
              gap: 0,
              borderBottom: `1px solid ${C.BORDER}`,
            }}
          >
            {DAILY_STATS.map((stat, i) => (
              <div
                key={i}
                style={{
                  padding: '12px 16px',
                  borderRight: i < 5 ? `1px solid ${C.BORDER}` : 'none',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 18, marginBottom: 4 }}>{stat.icon}</div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: stat.color,
                    fontFamily: 'monospace',
                    lineHeight: 1,
                  }}
                >
                  {stat.value.toLocaleString()}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: C.MUTED,
                    marginTop: 4,
                    lineHeight: 1.4,
                  }}
                >
                  {stat.label}
                </div>
                <div
                  style={{
                    marginTop: 5,
                    fontSize: 9,
                    color: PILLAR_COLORS[stat.pillar],
                    background: `${PILLAR_COLORS[stat.pillar]}14`,
                    borderRadius: 3,
                    padding: '1px 5px',
                    fontFamily: 'monospace',
                    display: 'inline-block',
                  }}
                >
                  P{stat.pillar} · {PILLAR_LABELS[stat.pillar]}
                </div>
              </div>
            ))}
          </div>

          {/* Filter bar */}
          <div
            style={{
              display: 'flex',
              gap: 6,
              padding: '10px 16px',
              borderBottom: `1px solid ${C.BORDER}`,
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 11, color: C.MUTED, marginRight: 4 }}>
              Filter:
            </span>
            {[
              ['all', 'All Actions', SILENT_LOG.length],
              ['p1', '🤖 Silent Auto', autoCount],
              ['p2', '🤝 HiTL', hitlCount],
              ['healed', '✅ Resolved', healCount],
            ].map(([key, label, count]) => (
              <div
                key={key}
                onClick={() => setFilter(key)}
                style={{
                  padding: '4px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: filter === key ? 600 : 400,
                  background:
                    filter === key
                      ? 'rgba(59,130,246,0.15)'
                      : 'rgba(0,0,0,0.03)',
                  color: filter === key ? '#1D4ED8' : C.MUTED,
                  border: `1px solid ${
                    filter === key ? 'rgba(59,130,246,0.35)' : C.BORDER
                  }`,
                  transition: 'all 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {label}
                <span
                  style={{
                    fontSize: 10,
                    background: 'rgba(0,0,0,0.08)',
                    borderRadius: 3,
                    padding: '1px 5px',
                    fontFamily: 'monospace',
                  }}
                >
                  {count}
                </span>
              </div>
            ))}
          </div>

          {/* Log groups */}
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {groups.map((group) => (
              <div key={group.label}>
                <div
                  style={{
                    padding: '6px 16px',
                    fontSize: 10,
                    color: C.MUTED,
                    fontFamily: 'monospace',
                    letterSpacing: 2,
                    background: 'rgba(0,0,0,0.025)',
                    borderBottom: `1px solid rgba(255,255,255,0.03)`,
                  }}
                >
                  {group.label.toUpperCase()} — {group.items.length} action
                  {group.items.length !== 1 ? 's' : ''}
                </div>
                {group.items.map((entry, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 16px',
                      borderBottom: `1px solid rgba(255,255,255,0.03)`,
                      background:
                        i === 0 && group.label === 'Last Hour'
                          ? 'rgba(59,130,246,0.04)'
                          : 'transparent',
                    }}
                  >
                    {/* Time */}
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: 11,
                        color: '#64748B',
                        flexShrink: 0,
                        width: 54,
                      }}
                    >
                      {entry.ts}
                    </span>
                    {/* Pillar tag */}
                    <div style={{ width: 76, flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: 9,
                          padding: '2px 6px',
                          borderRadius: 3,
                          fontFamily: 'monospace',
                          fontWeight: 600,
                          background: `${PILLAR_COLORS[entry.pillar]}18`,
                          color: PILLAR_COLORS[entry.pillar],
                          border: `1px solid ${PILLAR_COLORS[entry.pillar]}30`,
                        }}
                      >
                        P{entry.pillar} {PILLAR_LABELS[entry.pillar]}
                      </span>
                    </div>
                    {/* Agent + emoji */}
                    <span style={{ fontSize: 14, flexShrink: 0 }}>
                      {entry.icon}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#2563EB',
                        flexShrink: 0,
                        width: 130,
                      }}
                    >
                      {entry.agent}
                    </span>
                    {/* Action */}
                    <span
                      style={{
                        fontSize: 12,
                        color: C.MUTED,
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      {entry.action}
                    </span>
                    {/* Outcome */}
                    <span
                      style={{
                        fontSize: 10,
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontFamily: 'monospace',
                        fontWeight: 600,
                        flexShrink: 0,
                        color: OUT_COLORS[entry.outcome] || C.MUTED,
                        background: `${OUT_COLORS[entry.outcome] || C.MUTED}14`,
                        border: `1px solid ${
                          OUT_COLORS[entry.outcome] || C.MUTED
                        }25`,
                      }}
                    >
                      {entry.outcome}
                    </span>
                    {/* Duration */}
                    <span
                      style={{
                        fontSize: 10,
                        color: C.MUTED,
                        fontFamily: 'monospace',
                        flexShrink: 0,
                        width: 36,
                        textAlign: 'right',
                      }}
                    >
                      {entry.dur}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div
            style={{
              padding: '10px 16px',
              borderTop: `1px solid ${C.BORDER}`,
              display: 'flex',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: 11, color: C.GREEN }}>
              ✓ <strong>{DAILY_STATS[0].value}</strong> issues resolved with
              zero human intervention today
            </div>
            <div style={{ fontSize: 11, color: C.BLUE }}>
              🔗 <strong>{DAILY_STATS[1].value.toLocaleString()}</strong> alerts
              suppressed — your team saw only <strong>27</strong>
            </div>
            <div
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                color: C.MUTED,
                fontFamily: 'monospace',
              }}
            >
              Retains 24h rolling window · Auto-purged after 30 days
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── BEFORE / AFTER VALUE SNAPSHOT ────────────────────────────
const SNAPSHOT_ROWS = [
  {
    metric: 'Mean Time to Resolve (MTTR)',
    before: '142 min',
    after: '28 min',
    delta: '↓ 80%',
    good: true,
  },
  {
    metric: 'Incidents Resolved Autonomously',
    before: '0%',
    after: '75%',
    delta: '↑ +75pp',
    good: true,
  },
  {
    metric: 'Alert Noise Seen by Engineers',
    before: '1,284/day',
    after: '27/day',
    delta: '↓ 97.9%',
    good: true,
  },
  {
    metric: 'Engineer Time on Toil',
    before: '~60%',
    after: '~18%',
    delta: '↓ 42pp',
    good: true,
  },
  {
    metric: 'Mean Time to Detect (MTTD)',
    before: '18 min',
    after: '1.2 min',
    delta: '↓ 93%',
    good: true,
  },
  {
    metric: 'Customer Satisfaction (CSAT)',
    before: '3.2/5',
    after: '4.6/5',
    delta: '↑ +1.4',
    good: true,
  },
];

function ValueSnapshot() {
  const [show, setShow] = useState(true);
  return (
    <div
      style={{
        marginBottom: 16,
        background: C.PANEL,
        border: `1px solid ${C.BORDER}`,
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 18px',
          borderBottom: show ? `1px solid ${C.BORDER}` : 'none',
          background: 'rgba(0,0,0,0.025)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16 }}>⚡</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              ZeroOps Impact — Before vs After
            </div>
            <div style={{ fontSize: 11, color: C.MUTED }}>
              6-month comparison · Semiconductor Manufacturing · Live
              environment
            </div>
          </div>
        </div>
        <div
          onClick={() => setShow((s) => !s)}
          style={{
            cursor: 'pointer',
            fontSize: 11,
            color: C.MUTED,
            padding: '3px 10px',
            border: `1px solid ${C.BORDER}`,
            borderRadius: 5,
          }}
        >
          {show ? '▲ Collapse' : '▼ Expand'}
        </div>
      </div>
      {show && (
        <div style={{ padding: '0 18px 16px' }}>
          {/* Column headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 140px 140px 100px',
              gap: 8,
              padding: '10px 0 6px',
              borderBottom: `1px solid ${C.BORDER}`,
            }}
          >
            <div
              style={{
                fontSize: 10,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
              }}
            >
              METRIC
            </div>
            <div
              style={{
                fontSize: 10,
                color: '#ef4444',
                fontFamily: 'monospace',
                letterSpacing: 2,
                textAlign: 'center',
              }}
            >
              WITHOUT ZEROOPS
            </div>
            <div
              style={{
                fontSize: 10,
                color: C.GREEN,
                fontFamily: 'monospace',
                letterSpacing: 2,
                textAlign: 'center',
              }}
            >
              WITH ZEROOPS
            </div>
            <div
              style={{
                fontSize: 10,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
                textAlign: 'center',
              }}
            >
              IMPROVEMENT
            </div>
          </div>
          {SNAPSHOT_ROWS.map((row, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 140px 140px 100px',
                gap: 8,
                padding: '10px 0',
                borderBottom:
                  i < SNAPSHOT_ROWS.length - 1
                    ? `1px solid rgba(255,255,255,0.04)`
                    : 'none',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: 13, color: '#1E293B' }}>{row.metric}</div>
              <div
                style={{
                  textAlign: 'center',
                  background: 'rgba(239,68,68,0.07)',
                  borderRadius: 6,
                  padding: '6px 10px',
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#DC2626',
                    fontFamily: 'monospace',
                  }}
                >
                  {row.before}
                </span>
              </div>
              <div
                style={{
                  textAlign: 'center',
                  background: 'rgba(34,197,94,0.07)',
                  borderRadius: 6,
                  padding: '6px 10px',
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: C.GREEN,
                    fontFamily: 'monospace',
                  }}
                >
                  {row.after}
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: C.GREEN,
                    fontFamily: 'monospace',
                  }}
                >
                  {row.delta}
                </span>
              </div>
            </div>
          ))}
          <div
            style={{
              marginTop: 12,
              fontSize: 11,
              color: C.MUTED,
              lineHeight: 1.7,
              padding: '10px 14px',
              background: 'rgba(0,0,0,0.025)',
              borderRadius: 7,
              border: `1px solid ${C.BORDER}`,
            }}
          >
            💡 <strong style={{ color: '#1E293B' }}>Key insight:</strong>{' '}
            Engineer time on toil dropped from 60% to 18% — your team now spends
            82% of its time on innovation, architecture, and improvement rather
            than firefighting. This is the ZeroOps promise in numbers.
          </div>
        </div>
      )}
    </div>
  );
}

// ── APPLICATION HEALTH DRILL-DOWN ────────────────────────────
function AppHealthModal({ chains, status, onClose }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('status'); // status | name | chain | perf

  const statusOrder = { RED: 0, AMBER: 1, GREEN: 2 };
  const filterLabel = { GREEN: 'Healthy', AMBER: 'Degraded', RED: 'Critical' };
  const filterColor = { GREEN: C.GREEN, AMBER: C.AMBER, RED: C.RED };
  const filterBg = {
    GREEN: 'rgba(22,163,74,0.08)',
    AMBER: 'rgba(217,119,6,0.08)',
    RED: 'rgba(220,38,38,0.08)',
  };

  const allApps = chains.flatMap((ch) =>
    ch.apps.map((a) => ({
      ...a,
      chainName: ch.name,
      chainIcon: ch.icon || '⬡',
    }))
  );

  const visible = allApps
    .filter((a) => status === 'ALL' || a.status === status)
    .filter(
      (a) =>
        !search ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.chainName.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'status')
        return statusOrder[a.status] - statusOrder[b.status];
      if (sortBy === 'perf') return (b.perf || 0) - (a.perf || 0);
      if (sortBy === 'chain') return a.chainName.localeCompare(b.chainName);
      return a.name.localeCompare(b.name);
    });

  const counts = { GREEN: 0, AMBER: 0, RED: 0 };
  allApps.forEach((a) => counts[a.status]++);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 400,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 48,
        paddingBottom: 24,
        overflow: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.99)',
          borderRadius: 12,
          width: '100%',
          maxWidth: 860,
          boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${C.BORDER}`,
            background: 'rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: 2,
              }}
            >
              Application Health
            </div>
            <div style={{ fontSize: 12, color: C.MUTED }}>
              {allApps.length} applications across {chains.length} service
              chains — real-time status
            </div>
          </div>
          <div
            onClick={() => onClose(null)}
            style={{
              cursor: 'pointer',
              color: C.MUTED,
              fontSize: 22,
              lineHeight: 1,
              padding: '0 4px',
            }}
          >
            ✕
          </div>
        </div>

        {/* Filter pills + counts */}
        <div
          style={{
            padding: '12px 20px',
            borderBottom: `1px solid ${C.BORDER}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          {[
            ['ALL', null, '#64748B', 'rgba(0,0,0,0.05)'],
            ['Critical', 'RED', C.RED, filterBg.RED],
            ['Degraded', 'AMBER', C.AMBER, filterBg.AMBER],
            ['Healthy', 'GREEN', C.GREEN, filterBg.GREEN],
          ].map(([label, val, col, bg]) => {
            const cnt = val ? counts[val] : allApps.length;
            const active = status === val || (val === null && status === 'ALL');
            return (
              <div
                key={label}
                onClick={() => {
                  if (val === null) onClose('ALL');
                  else onClose(val);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 20,
                  cursor: 'pointer',
                  background: active ? bg : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${active ? col + '50' : C.BORDER}`,
                  transition: 'all 0.15s',
                }}
              >
                {val && (
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: col,
                      boxShadow: active ? `0 0 6px ${col}` : 'none',
                    }}
                  />
                )}
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: active ? 700 : 400,
                    color: active ? col : '#64748B',
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    color: active ? col : C.MUTED,
                  }}
                >
                  {cnt}
                </span>
              </div>
            );
          })}
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              gap: 6,
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 11, color: C.MUTED }}>Sort:</span>
            {['status', 'name', 'chain', 'perf'].map((s) => (
              <div
                key={s}
                onClick={() => setSortBy(s)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 5,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontFamily: 'monospace',
                  background:
                    sortBy === s ? 'rgba(37,99,235,0.1)' : 'transparent',
                  color: sortBy === s ? '#1D4ED8' : C.MUTED,
                  border: `1px solid ${
                    sortBy === s ? 'rgba(37,99,235,0.3)' : C.BORDER
                  }`,
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* Search */}
        <div
          style={{
            padding: '10px 20px',
            borderBottom: `1px solid ${C.BORDER}`,
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applications or service chains..."
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.03)',
              border: `1px solid ${C.BORDER}`,
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 12,
              color: '#1E293B',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* App list */}
        <div style={{ maxHeight: 480, overflowY: 'auto' }}>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}
          >
            <thead
              style={{
                position: 'sticky',
                top: 0,
                background: 'rgba(255,255,255,0.98)',
                zIndex: 1,
              }}
            >
              <tr style={{ borderBottom: `2px solid ${C.BORDER}` }}>
                {[
                  'Application',
                  'Chain',
                  'Health',
                  'Perf Score',
                  'Version',
                  'Infra Signals',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '9px 16px',
                      textAlign: 'left',
                      fontSize: 10,
                      color: C.MUTED,
                      fontFamily: 'monospace',
                      letterSpacing: 1.5,
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((app, i) => {
                const sCol =
                  app.status === 'RED'
                    ? C.RED
                    : app.status === 'AMBER'
                    ? C.AMBER
                    : C.GREEN;
                const sBg =
                  app.status === 'RED'
                    ? 'rgba(220,38,38,0.06)'
                    : app.status === 'AMBER'
                    ? 'rgba(217,119,6,0.06)'
                    : 'rgba(22,163,74,0.04)';
                const anom = (app.infra || []).filter((x) => x.anom).length;
                return (
                  <tr
                    key={app.id || i}
                    style={{
                      borderBottom: `1px solid rgba(0,0,0,0.06)`,
                      background:
                        i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.012)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        'rgba(37,99,235,0.04)')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        i % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.012)')
                    }
                  >
                    <td
                      style={{
                        padding: '10px 16px',
                        fontWeight: 600,
                        color: '#1E293B',
                      }}
                    >
                      {app.name}
                    </td>
                    <td style={{ padding: '10px 16px', color: C.MUTED }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <span style={{ fontSize: 14 }}>{app.chainIcon}</span>
                        <span style={{ fontSize: 11 }}>{app.chainName}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: sBg,
                          border: `1px solid ${sCol}30`,
                          borderRadius: 12,
                          padding: '3px 10px',
                        }}
                      >
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: sCol,
                            display: 'inline-block',
                            boxShadow: `0 0 5px ${sCol}80`,
                          }}
                        />
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            fontFamily: 'monospace',
                            color: sCol,
                          }}
                        >
                          {app.status === 'RED'
                            ? 'Critical'
                            : app.status === 'AMBER'
                            ? 'Degraded'
                            : 'Healthy'}
                        </span>
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <div
                          style={{
                            width: 52,
                            height: 5,
                            background: 'rgba(0,0,0,0.08)',
                            borderRadius: 3,
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${app.perf || 0}%`,
                              background:
                                app.perf >= 90
                                  ? C.GREEN
                                  : app.perf >= 70
                                  ? C.AMBER
                                  : C.RED,
                              borderRadius: 3,
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: 'monospace',
                            fontWeight: 600,
                            color:
                              app.perf >= 90
                                ? C.GREEN
                                : app.perf >= 70
                                ? C.AMBER
                                : C.RED,
                          }}
                        >
                          {app.perf || 0}%
                        </span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '10px 16px',
                        fontFamily: 'monospace',
                        fontSize: 11,
                        color: C.MUTED,
                      }}
                    >
                      {app.ver || '—'}
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      {anom > 0 ? (
                        <span
                          style={{
                            fontSize: 11,
                            color: C.RED,
                            fontFamily: 'monospace',
                          }}
                        >
                          ⚠ {anom} anomal{anom === 1 ? 'y' : 'ies'}
                        </span>
                      ) : (
                        <span style={{ fontSize: 11, color: C.GREEN }}>
                          ✓ All clear
                        </span>
                      )}
                      {(app.infra || [])
                        .filter((x) => x.anom)
                        .map((sig, si) => (
                          <div
                            key={si}
                            style={{
                              fontSize: 10,
                              color: C.MUTED,
                              marginTop: 2,
                              lineHeight: 1.4,
                            }}
                          >
                            · {sig.detail}
                          </div>
                        ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visible.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                color: C.MUTED,
                padding: '32px 0',
                fontSize: 13,
              }}
            >
              No applications match "{search}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '10px 20px',
            borderTop: `1px solid ${C.BORDER}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.02)',
          }}
        >
          <span
            style={{ fontSize: 11, color: C.MUTED, fontFamily: 'monospace' }}
          >
            Showing {visible.length} of {allApps.length} applications
          </span>
          <span style={{ fontSize: 11, color: C.MUTED }}>
            Click any filter pill to narrow · ESC or click outside to close
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CommandCentre({ chains, incidents, industry }) {
  const [feed, setFeed] = useState(INIT_FEED);
  const [rangeIdx, setRangeIdx] = useState(2); // default 6 months

  useEffect(() => {
    const id = setInterval(() => {
      const m = LIVE_MSGS[Math.floor(Math.random() * LIVE_MSGS.length)];
      setFeed((f) => [
        { ...m, ts: new Date().toLocaleTimeString() },
        ...f.slice(0, 13),
      ]);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Slice data for selected range
  const selectedMonths = RANGES[rangeIdx].months;
  // Current position is month 9 (Jun'26 = index 8, 0-based)
  const currentIdx = 8;
  const startIdx = Math.max(0, currentIdx + 1 - selectedMonths);
  const chartData = ALL_DATA.slice(startIdx, currentIdx + 1);

  const allApps = chains.flatMap((c) => c.apps);
  const redN = allApps.filter((a) => a.status === 'RED').length;
  const ambN = allApps.filter((a) => a.status === 'AMBER').length;
  const grnN = allApps.filter((a) => a.status === 'GREEN').length;
  const totalN = allApps.length;
  const activeInc = (incidents || INCIDENTS_DATA).filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Auto-Resolved'
  );
  const slaColor = (v) => (v >= 95 ? C.GREEN : v >= 80 ? C.AMBER : C.RED);
  const slaRows = SLA_DATA.map((row, i) => ({
    ...row,
    chain: chains[i]?.name?.split(' ')[0] || row.chain,
  }));

  const [appStatus, setAppStatus] = useState('ALL'); // ALL|GREEN|AMBER|RED
  const [appModalOpen, setAppModalOpen] = useState(false);

  const kpis = [
    { l: 'MTTR — AI', v: '28 min', d: '↓ 80% vs 142 min manual', c: C.GREEN },
    { l: 'Auto-Fix Rate', v: '75%', d: '↑ from 31% in 6 months', c: C.BLUE },
    {
      l: 'Ticket Deflection',
      v: '84%',
      d: '↑ from 28% in 6 months',
      c: C.PURPLE,
    },
    { l: 'Alert Noise Red.', v: '96.8%', d: '847 raw → 27/day', c: C.AMBER },
    { l: 'CSAT Score', v: '4.6 / 5', d: '↑ +1.4 pts since AIOps', c: C.GREEN },
    {
      l: 'Active Incidents',
      v: activeInc.length,
      d: `${activeInc.filter((i) => i.pri === 'P1').length} P1 open`,
      c: C.RED,
    },
  ];

  return (
    <div style={{ padding: 22 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Lbl n="0">Dashboards</Lbl>
        {industry && (
          <div
            style={{
              fontSize: 12,
              color: C.MUTED,
              fontFamily: 'monospace',
              background: `${industry.accentColor}14`,
              border: `1px solid ${industry.accentColor}28`,
              borderRadius: 6,
              padding: '4px 12px',
            }}
          >
            {industry.logo} {industry.name}
          </div>
        )}
      </div>

      {/* ZeroOps Operational Impact — promoted to top, no industry KPI duplication */}
      <div style={{ marginBottom: 18 }}>
        <div
          style={{
            fontSize: 11,
            color: C.MUTED,
            fontFamily: 'monospace',
            letterSpacing: 3,
            marginBottom: 10,
          }}
        >
          ZEROOPS OPERATIONAL IMPACT — LIVE
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6,1fr)',
            gap: 8,
          }}
        >
          {kpis.map((k) => (
            <div
              key={k.l}
              style={{
                background: C.PANEL,
                border: `1px solid ${C.BORDER}`,
                borderRadius: 8,
                padding: '14px 16px',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: C.MUTED,
                  fontFamily: 'monospace',
                  letterSpacing: 1,
                  marginBottom: 6,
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
                  lineHeight: 1,
                }}
              >
                {k.v}
              </div>
              <div style={{ fontSize: 11, color: C.MUTED, marginTop: 5 }}>
                {k.d}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Application Health Summary — clickable counts */}
      <div
        style={{
          background: C.PANEL,
          border: `1px solid ${C.BORDER}`,
          borderRadius: 10,
          padding: '14px 18px',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              Application Health
            </div>
            <div style={{ fontSize: 11, color: C.MUTED, marginTop: 2 }}>
              {totalN} applications across {chains.length} service chains —
              click to drill down
            </div>
          </div>
          <div
            style={{
              fontSize: 10,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
            }}
          >
            LIVE STATUS
          </div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 1fr',
            gap: 10,
          }}
        >
          {[
            {
              label: 'Total Applications',
              count: totalN,
              color: '#2563EB',
              bg: 'rgba(37,99,235,0.07)',
              border: 'rgba(37,99,235,0.25)',
              sf: 'ALL',
              icon: '⬡',
              sub: 'across all chains',
            },
            {
              label: 'Healthy',
              count: grnN,
              color: C.GREEN,
              bg: 'rgba(22,163,74,0.07)',
              border: 'rgba(22,163,74,0.25)',
              sf: 'GREEN',
              icon: '✓',
              sub: 'operating normally',
            },
            {
              label: 'Degraded',
              count: ambN,
              color: C.AMBER,
              bg: 'rgba(217,119,6,0.07)',
              border: 'rgba(217,119,6,0.25)',
              sf: 'AMBER',
              icon: '⚠',
              sub: 'performance impacted',
            },
            {
              label: 'Critical',
              count: redN,
              color: C.RED,
              bg: 'rgba(220,38,38,0.07)',
              border: 'rgba(220,38,38,0.25)',
              sf: 'RED',
              icon: '✕',
              sub: 'immediate attention',
            },
          ].map(({ label, count, color, bg, border, sf, icon, sub }) => (
            <div
              key={label}
              onClick={() => {
                setAppStatus(sf);
                setAppModalOpen(true);
              }}
              style={{
                background: bg,
                border: `1px solid ${border}`,
                borderRadius: 8,
                padding: '12px 14px',
                cursor: 'pointer',
                transition: 'all 0.15s',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = `0 4px 12px ${color}30`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: color,
                    fontFamily: 'monospace',
                    letterSpacing: 1,
                    fontWeight: 600,
                  }}
                >
                  {label.toUpperCase()}
                </div>
                <div style={{ fontSize: 16, opacity: 0.4 }}>{icon}</div>
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: color,
                  fontFamily: 'monospace',
                  lineHeight: 1,
                  marginBottom: 4,
                }}
              >
                {count}
              </div>
              <div style={{ fontSize: 10, color: color, opacity: 0.75 }}>
                {sub}
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 6,
                  right: 10,
                  fontSize: 10,
                  color: color,
                  opacity: 0.5,
                  fontFamily: 'monospace',
                }}
              >
                click to view →
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* App Health drill-down modal */}
      {appModalOpen && (
        <AppHealthModal
          chains={chains}
          status={appStatus}
          onClose={(val) => {
            if (!val) {
              setAppModalOpen(false);
            } else {
              setAppStatus(val);
            }
          }}
        />
      )}

      {/* Before / After Snapshot */}
      <ValueSnapshot />

      {/* ── COMBO CHART with range selector ── */}
      <div
        style={{
          background: C.PANEL,
          border: `1px solid ${C.BORDER}`,
          borderRadius: 10,
          padding: 20,
          marginBottom: 16,
        }}
      >
        {/* Chart header + range picker */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 14,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: 4,
              }}
            >
              AIOps Business Value
            </div>
            <div style={{ fontSize: 12, color: C.MUTED }}>
              Bars = MTTR minutes (left, falling ✓)&nbsp; · &nbsp;Lines =
              improvement metrics % (right, rising ✓)
            </div>
          </div>
          {/* Range toggle */}
          <div
            style={{
              display: 'flex',
              gap: 4,
              background: 'rgba(0,0,0,0.05)',
              borderRadius: 8,
              padding: 4,
            }}
          >
            {RANGES.map((r, i) => (
              <div
                key={r.label}
                onClick={() => setRangeIdx(i)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 500,
                  background:
                    rangeIdx === i ? 'rgba(59,130,246,0.25)' : 'transparent',
                  color: rangeIdx === i ? '#1D4ED8' : C.MUTED,
                  border: `1px solid ${
                    rangeIdx === i ? 'rgba(59,130,246,0.5)' : 'transparent'
                  }`,
                  transition: 'all 0.15s',
                }}
              >
                {r.label}
              </div>
            ))}
          </div>
        </div>

        {/* Period label */}
        <div
          style={{
            fontSize: 11,
            color: C.MUTED,
            fontFamily: 'monospace',
            marginBottom: 12,
          }}
        >
          Period: {chartData[0].month} → {chartData[chartData.length - 1].month}{' '}
          &nbsp;·&nbsp; {chartData.length} data point
          {chartData.length > 1 ? 's' : ''}
          &nbsp;·&nbsp; Hover bars for detail &nbsp;·&nbsp; Click legend to
          show/hide lines
        </div>

        <ComboChart data={chartData} />
      </div>

      {/* ── BOTTOM ROW ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 14,
          marginBottom: 14,
        }}
      >
        {/* App Health */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 18,
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            APPLICATION HEALTH
          </div>
          <div
            style={{
              display: 'flex',
              gap: 14,
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <Gauge value={Math.round((grnN / totalN) * 100)} size={96} />
            <div style={{ flex: 1 }}>
              {[
                ['RED', redN, C.RED, 'Critical'],
                ['AMBER', ambN, C.AMBER, 'Degraded'],
                ['GREEN', grnN, C.GREEN, 'Healthy'],
              ].map(([s, n, col, lbl]) => (
                <div
                  key={s}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 0',
                    borderBottom: '1px solid rgba(0,0,0,0.08)',
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: col,
                      }}
                    />
                    <span style={{ fontSize: 13, color: '#64748B' }}>
                      {lbl}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: col,
                      fontFamily: 'monospace',
                    }}
                  >
                    {n}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SLA Heatmap */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 18,
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            SLA COMPLIANCE (%)
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 56px 56px 56px',
              gap: 4,
            }}
          >
            <div />
            {['P1', 'P2', 'P3'].map((p) => (
              <div
                key={p}
                style={{
                  fontSize: 13,
                  color: pc(p),
                  fontFamily: 'monospace',
                  textAlign: 'center',
                  padding: '4px 0',
                  fontWeight: 700,
                }}
              >
                {p}
              </div>
            ))}
            {slaRows.map((row) => [
              <div
                key={row.chain + 'l'}
                style={{
                  fontSize: 12,
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {row.chain}
              </div>,
              ...['P1', 'P2', 'P3'].map((p) => (
                <div
                  key={p}
                  style={{
                    background: `${slaColor(row[p])}22`,
                    color: slaColor(row[p]),
                    fontSize: 13,
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    textAlign: 'center',
                    padding: '6px 0',
                    borderRadius: 5,
                    margin: '2px 0',
                  }}
                >
                  {row[p]}%
                </div>
              )),
            ])}
          </div>
        </div>

        {/* Live Feed */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
              }}
            >
              LIVE AGENT ACTIVITY
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <style>{`
                @keyframes livePulse {
                  0%, 100% { opacity:1; transform:scale(1); box-shadow:0 0 0 0 rgba(22,163,74,0.6); }
                  50%       { opacity:0.6; transform:scale(1.25); box-shadow:0 0 0 5px rgba(22,163,74,0); }
                }
                @keyframes liveBlink {
                  0%, 100% { opacity:1; }
                  50%       { opacity:0.4; }
                }
              `}</style>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: C.GREEN,
                  animation: 'livePulse 1.6s ease-in-out infinite',
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: C.GREEN,
                  fontFamily: 'monospace',
                  fontWeight: 600,
                  animation: 'liveBlink 1.6s ease-in-out infinite',
                }}
              >
                LIVE
              </span>
            </div>
          </div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {feed.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 8,
                  padding: '6px 0',
                  borderBottom: `1px solid rgba(255,255,255,0.03)`,
                }}
              >
                <span
                  style={{
                    color: '#64748B',
                    fontFamily: 'monospace',
                    flexShrink: 0,
                    fontSize: 11,
                  }}
                >
                  {item.ts}
                </span>
                <div style={{ fontSize: 12 }}>
                  <span
                    style={{
                      color:
                        item.t === 'warn'
                          ? C.AMBER
                          : item.t === 'success'
                          ? C.GREEN
                          : C.BLUE,
                      fontWeight: 600,
                    }}
                  >
                    {item.agent}
                  </span>
                  <span style={{ color: C.MUTED }}> — {item.action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <SilentOpsLog />

      {/* CSAT */}
      <CSATPanel data={chartData} />
    </div>
  );
}
