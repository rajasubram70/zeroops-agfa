import { useState, useRef, useEffect, useCallback } from 'react';
import { C, lc, oc } from '../config/theme.js';
import { Tag, Lbl } from '../components/atoms.jsx';
import { SCENARIOS_AGFA } from '../data/scenarios_agfa.js';

const SCENARIOS = SCENARIOS_AGFA;

// COT_BY_SCENARIO: AGFA scenario reasoning entries can be added here.
// An empty object is safe — the "View Reasoning" link simply won't appear.
const COT_BY_SCENARIO = {};

function OutcomeCard({ outcome, scenario }) {
  const pillarColor = scenario.pillarColor;
  return (
    <div
      style={{
        background: `${pillarColor}0a`,
        border: `1px solid ${pillarColor}30`,
        borderRadius: 10,
        padding: 18,
        marginBottom: 14,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 9,
              color: pillarColor,
              fontFamily: 'monospace',
              letterSpacing: 3,
              marginBottom: 6,
            }}
          >
            ✓ COMPLETED — {scenario.title.toUpperCase()}
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: '#0F172A',
              marginBottom: 4,
            }}
          >
            {outcome.result}
          </div>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            SLA:{' '}
            <span
              style={{
                color:
                  outcome.sla.includes('MET') ||
                  outcome.sla.includes('on schedule') ||
                  outcome.sla.includes('Within')
                    ? C.GREEN
                    : C.AMBER,
                fontWeight: 600,
              }}
            >
              {outcome.sla}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontSize: 9,
              padding: '3px 10px',
              background: `${pillarColor}18`,
              color: pillarColor,
              border: `1px solid ${pillarColor}30`,
              borderRadius: 4,
              fontFamily: 'monospace',
            }}
          >
            PILLAR {scenario.pillar} — {scenario.pillarLabel}
          </span>
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6,1fr)',
          gap: 8,
        }}
      >
        {[
          ['MTTR', outcome.mttr, pillarColor],
          ['Time Saved', outcome.saved, C.GREEN],
          ['Agents', outcome.agents, C.BLUE],
          ['Auto Steps', outcome.autoSteps, C.BLUE],
          ['HiTL Steps', outcome.hitlSteps, C.AMBER],
          [
            'SLA',
            outcome.sla.split(' ')[0],
            outcome.sla.includes('MET') ||
            outcome.sla.includes('Within') ||
            outcome.sla.includes('on')
              ? C.GREEN
              : C.AMBER,
          ],
        ].map(([l, v, col]) => (
          <div
            key={l}
            style={{
              background: 'rgba(0,0,0,0.03)',
              borderRadius: 6,
              padding: '9px 10px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: col,
                fontFamily: 'monospace',
                lineHeight: 1.2,
              }}
            >
              {v}
            </div>
            <div
              style={{
                fontSize: 9,
                color: C.MUTED,
                marginTop: 3,
                fontFamily: 'monospace',
              }}
            >
              {l}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── HITL DECISION CONSOLE ─────────────────────────────────────
function HiTLConsole({ scenario, countdown, onApprove, onReject }) {
  const pc = scenario.pillarColor;
  const rs = scenario.riskScore;
  const rsColor = rs >= 75 ? C.RED : rs >= 25 ? C.AMBER : C.GREEN;

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.98)',
        border: `2px solid ${C.AMBER}50`,
        borderRadius: 10,
        padding: 18,
        marginTop: 12,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: C.AMBER,
            boxShadow: `0 0 8px ${C.AMBER}`,
          }}
        />
        <span style={{ fontSize: 14, fontWeight: 700, color: '#B45309' }}>
          Human Decision Required
        </span>
        <span style={{ fontSize: 11, color: C.MUTED, fontFamily: 'monospace' }}>
          · {scenario.incident}
        </span>
        {countdown !== null && (
          <span
            style={{
              marginLeft: 'auto',
              fontSize: 12,
              color: C.AMBER,
              fontFamily: 'monospace',
              background: 'rgba(245,158,11,0.1)',
              border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 5,
              padding: '3px 10px',
            }}
          >
            Auto-proceed in {countdown}s
          </span>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          marginBottom: 14,
        }}
      >
        {/* Left — risk assessment */}
        <div>
          <div
            style={{
              fontSize: 10,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            RISK ASSESSMENT
          </div>
          {[
            ['Risk Score', `${rs}/100`, rsColor, 'Auto-approve threshold: 25'],
            [
              'Blast Radius',
              scenario.blastRadius.split(' — ')[0],
              rs >= 75 ? C.RED : C.AMBER,
              scenario.blastRadius.split(' — ')[1] || '',
            ],
            [
              'Reversibility',
              scenario.reversibility.split(' — ')[0],
              scenario.reversibility.startsWith('HIGH')
                ? C.GREEN
                : scenario.reversibility.startsWith('MEDIUM')
                ? C.AMBER
                : C.RED,
              scenario.reversibility.split(' — ')[1] || '',
            ],
            [
              'SLA Context',
              scenario.slaStatus.split(' · ')[0],
              C.BLUE,
              scenario.slaStatus.split(' · ')[1] || '',
            ],
          ].map(([l, v, col, sub]) => (
            <div
              key={l}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                padding: '7px 0',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: '#64748B' }}>{l}</div>
                {sub && (
                  <div style={{ fontSize: 10, color: C.MUTED, marginTop: 1 }}>
                    {sub}
                  </div>
                )}
              </div>
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: 12,
                  fontWeight: 700,
                  color: col,
                  marginLeft: 10,
                  flexShrink: 0,
                }}
              >
                {v}
              </span>
            </div>
          ))}
        </div>

        {/* Right — remediation plan */}
        <div>
          <div
            style={{
              fontSize: 10,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            REMEDIATION PLAN
          </div>
          <div style={{ maxHeight: 160, overflowY: 'auto' }}>
            {scenario.remediationPlan.map((step) => (
              <div
                key={step.n}
                style={{
                  display: 'flex',
                  gap: 7,
                  alignItems: 'flex-start',
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: step.auto
                      ? 'rgba(59,130,246,0.2)'
                      : 'rgba(245,158,11,0.2)',
                    border: `1px solid ${
                      step.auto
                        ? 'rgba(59,130,246,0.4)'
                        : 'rgba(245,158,11,0.4)'
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 9,
                    fontFamily: 'monospace',
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {step.n}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: step.auto ? '#64748B' : '#B45309',
                      lineHeight: 1.4,
                    }}
                  >
                    {step.act}
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                    <span
                      style={{
                        fontSize: 9,
                        color:
                          step.risk === 'LOW'
                            ? C.GREEN
                            : step.risk === 'MEDIUM'
                            ? C.AMBER
                            : C.RED,
                        fontFamily: 'monospace',
                      }}
                    >
                      {step.risk}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        color: step.auto ? C.BLUE : C.AMBER,
                        fontFamily: 'monospace',
                      }}
                    >
                      {step.auto ? '🤖 Auto' : '👤 Human'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why HiTL */}
      <div
        style={{
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: 7,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 10,
            color: C.AMBER,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          WHY THIS REQUIRES YOUR DECISION
        </div>
        <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.8 }}>
          {scenario.whyHitl}
        </div>
      </div>

      {/* Agents involved */}
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 10,
            color: C.MUTED,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          AGENTS INVOLVED
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {scenario.agentsInvolved.map((a) => (
            <span
              key={a}
              style={{
                fontSize: 11,
                padding: '3px 10px',
                background: 'rgba(59,130,246,0.1)',
                color: '#1D4ED8',
                border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: 5,
              }}
            >
              ◈ {a}
            </span>
          ))}
        </div>
      </div>

      {/* Approval buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
        <button
          onClick={onApprove}
          style={{
            background: `linear-gradient(135deg,#92400e,#d97706)`,
            color: '#fff',
            border: 'none',
            borderRadius: 7,
            padding: '11px',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ✓ Approve — Proceed with Remediation
        </button>
        <button
          onClick={onReject}
          style={{
            background: 'transparent',
            color: C.MUTED,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 7,
            padding: '11px',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          ✕ Reject & Hold
        </button>
      </div>
    </div>
  );
}

// ── MAIN ─────────────────────────────────────────────────────
export default function WorkflowPage({ runHC }) {
  const [scenIdx, setScenIdx] = useState(0);
  const [simState, setSimState] = useState('idle');
  const [stepsDone, setStepsDone] = useState(new Set());
  const [stepActive, setStepActive] = useState(null);
  const [liveLog, setLiveLog] = useState([]);
  const [liveAudit, setLiveAudit] = useState([]);
  const [hitlMode, setHitlMode] = useState(true);
  const [countdown, setCountdown] = useState(null);
  const [outcome, setOutcome] = useState(null);
  const [auditF, setAuditF] = useState('all');
  const [expandCot, setExpandCot] = useState(null);
  const logRef = useRef(null);
  const timerRefs = useRef([]);

  const scenario = SCENARIOS[scenIdx];
  const steps = scenario.steps;

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [liveLog]);
  const clearAll = () => {
    timerRefs.current.forEach((t) => clearTimeout(t));
    timerRefs.current = [];
  };
  const addLog = (e) =>
    setLiveLog((l) => [...l, { ...e, ts: new Date().toLocaleTimeString() }]);
  const addAudit = (e) =>
    setLiveAudit((l) => [{ ...e, ts: new Date().toLocaleTimeString() }, ...l]);

  const reset = (keepScenario = true) => {
    clearAll();
    setSimState('idle');
    setStepsDone(new Set());
    setStepActive(null);
    setLiveLog([]);
    setLiveAudit([]);
    setCountdown(null);
    setOutcome(null);
    setExpandCot(null);
    if (!keepScenario) setScenIdx(0);
  };

  const finishSim = useCallback(() => {
    setSimState('done');
    setStepActive(null);
    if (runHC && scenario.appId) setTimeout(() => runHC(scenario.appId), 800);
    setOutcome(scenario.outcome);
  }, [runHC, scenario]);

  const runStep = useCallback(
    (idx) => {
      if (idx >= steps.length) {
        finishSim();
        return;
      }
      const step = steps[idx];
      setStepActive(step.id);
      step.events.forEach((ev) => {
        const tid = setTimeout(
          () => addLog({ msg: ev.msg, kind: ev.kind, step: step.label }),
          ev.t
        );
        timerRefs.current.push(tid);
      });
      if (step.type === 'hitl' && hitlMode) {
        setSimState('hitl_wait');
        let secs = 10;
        setCountdown(secs);
        const cdInt = setInterval(() => {
          secs--;
          setCountdown(secs);
          if (secs <= 0) {
            clearInterval(cdInt);
            approveStep(idx, 'Auto-timeout');
          }
        }, 1000);
        timerRefs.current.push(cdInt);
        return;
      }
      const tid = setTimeout(() => {
        addAudit({
          agent: step.agent,
          action: step.summary,
          target: scenario.incident,
          out: 'SUCCESS',
          dur: `${(step.duration / 1000).toFixed(1)}s`,
          auth: step.type === 'hitl' ? 'HiTL' : 'Auto',
        });
        setStepsDone((s) => new Set([...s, step.id]));
        setStepActive(null);
        runStep(idx + 1);
      }, step.duration);
      timerRefs.current.push(tid);
      // eslint-disable-next-line
    },
    [hitlMode, steps, finishSim]
  );

  const approveStep = useCallback(
    (idx, by = 'Operator') => {
      setSimState('running');
      setCountdown(null);
      const step = steps[idx];
      addLog({
        msg: `[HiTL] ✓ Approved by ${by} — proceeding`,
        kind: 'success',
        step: step.label,
      });
      addAudit({
        agent: by,
        action: `Approved: ${step.summary}`,
        target: scenario.incident,
        out: 'APPROVED',
        dur: '—',
        auth: 'HiTL',
      });
      const tid = setTimeout(() => {
        setStepsDone((s) => new Set([...s, step.id]));
        setStepActive(null);
        runStep(idx + 1);
      }, 600);
      timerRefs.current.push(tid);
    },
    [steps, runStep, scenario]
  );

  const startSim = () => {
    reset();
    setTimeout(() => {
      setSimState('running');
      addLog({
        msg: `[ZeroOps] ══ SIMULATION — ${scenario.title} · ${scenario.incident} ══`,
        kind: 'info',
        step: 'Init',
      });
      runStep(0);
    }, 100);
  };

  const hitlIdx = steps.findIndex(
    (s) => s.type === 'hitl' && stepActive === s.id
  );
  const hitlWaitIdx = steps.findIndex(
    (s) => s.id === stepActive && simState === 'hitl_wait'
  );
  const fa = liveAudit.filter(
    (e) => auditF === 'all' || e.out.toLowerCase().includes(auditF)
  );
  const stepColor = (step) =>
    stepsDone.has(step.id)
      ? C.GREEN
      : stepActive === step.id
      ? C.BLUE
      : 'rgba(0,0,0,0.07)';
  const stepBg = (step) =>
    stepsDone.has(step.id)
      ? 'rgba(34,197,94,0.12)'
      : stepActive === step.id
      ? 'rgba(59,130,246,0.12)'
      : step.type === 'hitl'
      ? 'rgba(245,158,11,0.06)'
      : 'rgba(0,0,0,0.025)';

  const PILLAR_DESC = {
    1: {
      icon: '🤖',
      color: '#3b82f6',
      label: 'Pillar 1 — Silent Autonomous',
      desc: 'AI agents detect, diagnose and remediate with minimal human touchpoints. Human approves once as a gate, then automation handles everything.',
    },
    2: {
      icon: '🤝',
      color: '#f59e0b',
      label: 'Pillar 2 — HiTL Operations',
      desc: 'AI prepares and recommends. Humans review, approve gates, and take accountability for high-risk or business-impacting actions.',
    },
    3: {
      icon: '👤',
      color: '#22c55e',
      label: 'Pillar 3 — AI-Assisted Human',
      desc: 'Human makes the decision and takes the action. AI provides comprehensive diagnostic context, ranked options, and guided runbooks.',
    },
  };
  const pd = PILLAR_DESC[scenario.pillar];

  return (
    <div style={{ padding: 22 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
        }}
      >
        <Lbl n="5">Workflow Simulation</Lbl>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              background: C.PANEL,
              border: `1px solid ${C.BORDER}`,
              borderRadius: 7,
              padding: '6px 12px',
            }}
          >
            <span style={{ fontSize: 11, color: C.MUTED }}>Human-in-Loop</span>
            <div
              onClick={() => simState === 'idle' && setHitlMode((m) => !m)}
              style={{
                width: 34,
                height: 17,
                borderRadius: 9,
                background: hitlMode ? C.AMBER : C.GREEN,
                cursor: simState === 'idle' ? 'pointer' : 'not-allowed',
                position: 'relative',
                transition: 'background 0.2s',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 2.5,
                  left: hitlMode ? 2.5 : 18,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: '#fff',
                  transition: 'left 0.2s',
                }}
              />
            </div>
            <Tag color={hitlMode ? C.AMBER : C.GREEN}>
              {hitlMode ? 'ON' : 'OFF'}
            </Tag>
          </div>
          {simState === 'done' ? (
            <button
              onClick={() => reset()}
              style={{
                background: 'rgba(0,0,0,0.05)',
                color: '#1E293B',
                border: `1px solid ${C.BORDER}`,
                borderRadius: 7,
                padding: '7px 16px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ↺ Reset
            </button>
          ) : (
            <button
              onClick={startSim}
              disabled={simState === 'running' || simState === 'hitl_wait'}
              style={{
                background:
                  simState === 'idle'
                    ? 'linear-gradient(135deg,#1d4ed8,#7c3aed)'
                    : 'rgba(0,0,0,0.05)',
                color: simState === 'idle' ? '#fff' : '#64748B',
                border: 'none',
                borderRadius: 7,
                padding: '7px 18px',
                fontSize: 12,
                fontWeight: 700,
                cursor: simState === 'idle' ? 'pointer' : 'not-allowed',
              }}
            >
              {simState === 'idle'
                ? '▶ Start Simulation'
                : simState === 'running'
                ? '⏳ Running…'
                : '⏸ Waiting for Approval'}
            </button>
          )}
        </div>
      </div>

      {/* ── SCENARIO PICKER ── */}
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 11,
            color: C.MUTED,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 10,
          }}
        >
          SELECT SCENARIO — DEMONSTRATING ZEROOPS 3-PILLAR MODEL
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5,1fr)',
            gap: 8,
          }}
        >
          {SCENARIOS.map((s, i) => {
            const pd2 = PILLAR_DESC[s.pillar];
            const isSel = scenIdx === i;
            return (
              <div
                key={s.id}
                onClick={() => {
                  if (simState === 'idle' || simState === 'done') {
                    setScenIdx(i);
                    reset();
                  }
                }}
                style={{
                  background: isSel ? `${s.pillarColor}12` : C.PANEL,
                  border: `2px solid ${isSel ? s.pillarColor : C.BORDER}`,
                  borderRadius: 9,
                  padding: 14,
                  cursor:
                    simState === 'idle' || simState === 'done'
                      ? 'pointer'
                      : 'not-allowed',
                  transition: 'all 0.18s',
                }}
                onMouseEnter={(e) => {
                  if (!isSel && (simState === 'idle' || simState === 'done'))
                    e.currentTarget.style.borderColor = s.pillarColor + '66';
                }}
                onMouseLeave={(e) => {
                  if (!isSel) e.currentTarget.style.borderColor = C.BORDER;
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    marginBottom: 8,
                  }}
                >
                  <span style={{ fontSize: 16 }}>{pd2.icon}</span>
                  <span
                    style={{
                      fontSize: 9,
                      padding: '2px 7px',
                      background: `${s.pillarColor}18`,
                      color: s.pillarColor,
                      border: `1px solid ${s.pillarColor}30`,
                      borderRadius: 3,
                      fontFamily: 'monospace',
                    }}
                  >
                    P{s.pillar}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#1E293B',
                    lineHeight: 1.4,
                    marginBottom: 4,
                  }}
                >
                  {s.title.split(' — ')[0]}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: C.MUTED,
                    lineHeight: 1.5,
                    marginBottom: 8,
                  }}
                >
                  {s.category}
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: s.pillarColor,
                    fontFamily: 'monospace',
                  }}
                >
                  {s.pillarLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── PILLAR EXPLAINER ── */}
      <div
        style={{
          background: `${pd.color}08`,
          border: `1px solid ${pd.color}25`,
          borderRadius: 8,
          padding: '12px 16px',
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: `${pd.color}18`,
            border: `1px solid ${pd.color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            flexShrink: 0,
          }}
        >
          {pd.icon}
        </div>
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: pd.color,
              marginBottom: 3,
            }}
          >
            {pd.label}
          </div>
          <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6 }}>
            {pd.desc}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: C.MUTED, marginBottom: 2 }}>
            {scenario.incident}
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#1E293B' }}>
            {scenario.category}
          </div>
          <div
            style={{ fontSize: 11, color: scenario.pillarColor, marginTop: 2 }}
          >
            {scenario.subtitle.split(' · ')[0]}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '300px 1fr',
          gap: 14,
          marginBottom: 14,
        }}
      >
        {/* ── PIPELINE ── */}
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
              fontSize: 10,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            PIPELINE — {steps.length} STEPS
          </div>
          {steps.map((step, i) => (
            <div
              key={step.id}
              style={{ display: 'flex', gap: 10, position: 'relative' }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 36,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: step.type === 'hitl' ? '50%' : 7,
                    background: stepBg(step),
                    border: `2px solid ${stepColor(step)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    position: 'relative',
                    zIndex: 1,
                    boxShadow:
                      stepActive === step.id
                        ? `0 0 10px ${C.BLUE}60`
                        : stepsDone.has(step.id)
                        ? `0 0 8px ${C.GREEN}50`
                        : 'none',
                    transition: 'all 0.4s',
                  }}
                >
                  {stepsDone.has(step.id) ? '✓' : step.icon}
                </div>
                {i < steps.length - 1 && (
                  <div
                    style={{
                      width: 2,
                      height: 20,
                      background: stepsDone.has(step.id)
                        ? `${C.GREEN}40`
                        : 'rgba(0,0,0,0.05)',
                      transition: 'background 0.4s',
                    }}
                  />
                )}
              </div>
              <div
                style={{
                  paddingTop: 4,
                  paddingBottom: i < steps.length - 1 ? 14 : 0,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 4,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 12,
                        color:
                          stepActive === step.id || stepsDone.has(step.id)
                            ? stepColor(step)
                            : '#64748B',
                        transition: 'color 0.3s',
                      }}
                    >
                      {step.label}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: C.MUTED,
                        fontFamily: 'monospace',
                        marginTop: 1,
                      }}
                    >
                      {step.agent.split(' (')[0]}
                    </div>
                    {stepsDone.has(step.id) && step.metric && (
                      <div
                        style={{
                          fontSize: 9,
                          color: stepColor(step),
                          marginTop: 2,
                          fontFamily: 'monospace',
                        }}
                      >
                        {step.metric.label}: {step.metric.value}
                      </div>
                    )}
                    {simState === 'hitl_wait' &&
                      stepActive === step.id &&
                      countdown !== null && (
                        <div
                          style={{
                            fontSize: 10,
                            color: C.AMBER,
                            marginTop: 2,
                            fontFamily: 'monospace',
                          }}
                        >
                          Auto in {countdown}s…
                        </div>
                      )}
                    {stepsDone.has(step.id) &&
                      COT_BY_SCENARIO[scenario.id]?.[step.id] && (
                        <div
                          onClick={() =>
                            setExpandCot(expandCot === step.id ? null : step.id)
                          }
                          style={{
                            fontSize: 9,
                            color: C.BLUE,
                            cursor: 'pointer',
                            marginTop: 3,
                          }}
                        >
                          🧠 {expandCot === step.id ? 'Hide' : 'View'} Reasoning
                        </div>
                      )}
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {stepsDone.has(step.id) ? (
                      <span
                        style={{
                          fontSize: 8,
                          padding: '1px 5px',
                          borderRadius: 3,
                          background: 'rgba(34,197,94,0.12)',
                          color: C.GREEN,
                          fontFamily: 'monospace',
                        }}
                      >
                        DONE
                      </span>
                    ) : stepActive === step.id ? (
                      <span
                        style={{
                          fontSize: 8,
                          padding: '1px 5px',
                          borderRadius: 3,
                          background: 'rgba(59,130,246,0.12)',
                          color: C.BLUE,
                          fontFamily: 'monospace',
                        }}
                      >
                        ACTIVE
                      </span>
                    ) : (
                      <Tag
                        color={step.type === 'hitl' ? C.AMBER : '#94A3B8'}
                        style={{ fontSize: 8 }}
                      >
                        {step.type === 'hitl' ? 'HiTL' : 'Auto'}
                      </Tag>
                    )}
                  </div>
                </div>
                {/* Inline CoT for done steps */}
                {expandCot === step.id &&
                  COT_BY_SCENARIO[scenario.id]?.[step.id] &&
                  (() => {
                    const cot = COT_BY_SCENARIO[scenario.id][step.id];
                    return (
                      <div
                        style={{
                          marginTop: 8,
                          background: 'rgba(59,130,246,0.05)',
                          border: '1px solid rgba(59,130,246,0.15)',
                          borderRadius: 7,
                          padding: 10,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 8,
                            color: C.BLUE,
                            letterSpacing: 2,
                            fontFamily: 'monospace',
                            marginBottom: 6,
                          }}
                        >
                          🧠 AGENT REASONING
                        </div>
                        {cot.thoughts.map((th, ti) => (
                          <div
                            key={ti}
                            style={{
                              fontSize: 11,
                              color: '#1D4ED8',
                              fontStyle: 'italic',
                              lineHeight: 1.6,
                              marginBottom: 4,
                            }}
                          >
                            "{th.t}"
                          </div>
                        ))}
                        <div
                          style={{
                            marginTop: 6,
                            display: 'flex',
                            gap: 3,
                            flexWrap: 'wrap',
                          }}
                        >
                          {cot.tools.map((t) => (
                            <span
                              key={t}
                              style={{
                                fontSize: 9,
                                padding: '1px 6px',
                                background: 'rgba(245,158,11,0.1)',
                                color: C.AMBER,
                                borderRadius: 3,
                                fontFamily: 'monospace',
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
              </div>
            </div>
          ))}
        </div>

        {/* ── LIVE LOG ── */}
        <div
          style={{
            background: C.PANEL,
            border: `1px solid ${C.BORDER}`,
            borderRadius: 10,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            height: 500,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: C.MUTED,
                fontFamily: 'monospace',
                letterSpacing: 2,
              }}
            >
              LIVE EVENT LOG
            </div>
            {simState !== 'idle' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: simState === 'done' ? C.GREEN : C.BLUE,
                  }}
                />
                <span
                  style={{
                    fontSize: 10,
                    color: simState === 'done' ? C.GREEN : C.BLUE,
                    fontFamily: 'monospace',
                  }}
                >
                  {liveLog.length} events
                </span>
              </div>
            )}
          </div>

          {/* Log box — shrinks when HiTL console appears, never pushes page */}
          <div
            ref={logRef}
            style={{
              overflowY: 'auto',
              fontFamily: 'monospace',
              fontSize: 11,
              height: simState === 'hitl_wait' ? 120 : '100%',
              minHeight: simState === 'hitl_wait' ? 120 : 260,
              flexShrink: simState === 'hitl_wait' ? 0 : 1,
              background: 'rgba(0,0,0,0.05)',
              borderRadius: 6,
              padding: 10,
              transition: 'height 0.3s',
              marginBottom: 8,
            }}
          >
            {simState === 'idle' && (
              <div
                style={{
                  color: '#64748B',
                  textAlign: 'center',
                  paddingTop: 40,
                  fontSize: 12,
                  lineHeight: 2,
                }}
              >
                Press ▶ Start Simulation to begin
                <br />
                <span style={{ fontSize: 11, color: '#64748B' }}>
                  Scenario: {scenario.title}
                </span>
                <br />
                <span style={{ fontSize: 10 }}>{scenario.subtitle}</span>
              </div>
            )}
            {liveLog.map((log, i) => (
              <div
                key={i}
                style={{
                  marginBottom: 2,
                  lineHeight: 1.65,
                  color:
                    log.kind === 'success'
                      ? C.GREEN
                      : log.kind === 'warn'
                      ? C.AMBER
                      : '#64748B',
                }}
              >
                <span style={{ color: '#64748B' }}>[{log.ts}] </span>
                <span style={{ color: '#64748B', fontSize: 9 }}>
                  [{log.step}]{' '}
                </span>
                {log.msg}
              </div>
            ))}
          </div>

          {/* HiTL Decision Console — sits inside fixed-height container, never pushes page */}
          {simState === 'hitl_wait' && (
            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
              <HiTLConsole
                scenario={scenario}
                countdown={countdown}
                onApprove={() =>
                  approveStep(
                    steps.findIndex((s) => s.id === stepActive),
                    'Operator'
                  )
                }
                onReject={() => {
                  clearAll();
                  addLog({
                    msg: '[HiTL] Action rejected by operator — workflow held',
                    kind: 'warn',
                    step: 'Approve',
                  });
                  setSimState('idle');
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Outcome */}
      {outcome && <OutcomeCard outcome={outcome} scenario={scenario} />}

      {/* Audit trail */}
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
              fontSize: 11,
              color: C.MUTED,
              fontFamily: 'monospace',
              letterSpacing: 2,
            }}
          >
            AUDIT TRAIL{' '}
            {liveAudit.length > 0 && `— ${liveAudit.length} entries`}
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {['all', 'success', 'approved', 'pending'].map((f) => (
              <div
                key={f}
                onClick={() => setAuditF(f)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 5,
                  cursor: 'pointer',
                  fontSize: 10,
                  fontFamily: 'monospace',
                  background:
                    auditF === f ? 'rgba(59,130,246,0.14)' : 'transparent',
                  color: auditF === f ? '#1D4ED8' : C.MUTED,
                  border: `1px solid ${
                    auditF === f ? 'rgba(59,130,246,0.28)' : C.BORDER
                  }`,
                  transition: 'all 0.15s',
                }}
              >
                {f}
              </div>
            ))}
          </div>
        </div>
        {fa.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              color: '#64748B',
              padding: '24px 0',
              fontSize: 12,
              fontFamily: 'monospace',
            }}
          >
            Audit entries appear as simulation progresses
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 11,
              }}
            >
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.BORDER}` }}>
                  {[
                    'Timestamp',
                    'Agent',
                    'Action',
                    'Target',
                    'Outcome',
                    'Duration',
                    'Auth',
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '7px 9px',
                        textAlign: 'left',
                        fontSize: 9,
                        color: C.MUTED,
                        fontFamily: 'monospace',
                        letterSpacing: 2,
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
                {fa.map((e, i) => (
                  <tr
                    key={i}
                    style={{ borderBottom: '1px solid rgba(0,0,0,0.07)' }}
                  >
                    <td
                      style={{
                        padding: '8px 9px',
                        fontFamily: 'monospace',
                        fontSize: 10,
                        color: C.MUTED,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {e.ts}
                    </td>
                    <td
                      style={{
                        padding: '8px 9px',
                        color: '#2563EB',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {e.agent}
                    </td>
                    <td style={{ padding: '8px 9px', color: '#64748B' }}>
                      {e.action}
                    </td>
                    <td
                      style={{
                        padding: '8px 9px',
                        fontFamily: 'monospace',
                        fontSize: 10,
                        color: '#64748B',
                      }}
                    >
                      {e.target}
                    </td>
                    <td style={{ padding: '8px 9px' }}>
                      <span
                        style={{
                          fontSize: 9,
                          padding: '2px 6px',
                          borderRadius: 4,
                          fontFamily: 'monospace',
                          color: oc(e.out),
                          background: `${oc(e.out)}18`,
                          border: `1px solid ${oc(e.out)}28`,
                        }}
                      >
                        {e.out}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '8px 9px',
                        fontFamily: 'monospace',
                        fontSize: 10,
                        color: C.MUTED,
                      }}
                    >
                      {e.dur}
                    </td>
                    <td
                      style={{
                        padding: '8px 9px',
                        fontSize: 10,
                        color:
                          e.auth === 'HiTL' || e.auth === 'Operator'
                            ? C.AMBER
                            : C.MUTED,
                      }}
                    >
                      {e.auth}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
