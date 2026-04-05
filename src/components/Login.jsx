import { useState } from 'react';
import { ROLES } from '../config/roles.config.js';
import { AGFA_HEALTHCARE_IT } from '../config/industry.config.js';
import { C } from '../config/theme.js';

// This instance is exclusively configured for AGFA HealthCare IT.
const INDUSTRY = AGFA_HEALTHCARE_IT;

export default function Login({ onLogin }) {
  const [hov, setHov] = useState(null);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.BG,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        position: 'relative',
      }}
    >
      {/* Grid BG */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${C.BORDER} 1px,transparent 1px),linear-gradient(90deg,${C.BORDER} 1px,transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      />

      {/* ZeroOps logo + AGFA branding */}
      <div
        style={{ position: 'relative', textAlign: 'center', marginBottom: 32 }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
            borderRadius: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            fontWeight: 900,
            margin: '0 auto 14px',
            boxShadow: '0 0 40px rgba(139,92,246,0.3)',
          }}
        >
          Z
        </div>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.5px',
            margin: '0 0 6px',
          }}
        >
          ZeroOps
        </h1>
        <p style={{ color: C.MUTED, fontSize: 12, margin: '0 0 16px' }}>
          AI-driven autonomous operations platform
        </p>

        {/* AGFA customer badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(228,0,43,0.06)',
            border: '1px solid rgba(228,0,43,0.2)',
            borderRadius: 8,
            padding: '8px 18px',
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 900,
              color: '#E4002B',
              fontFamily: "'DM Sans', 'Arial Black', sans-serif",
              letterSpacing: '-0.5px',
            }}
          >
            agfa
          </span>
          <div
            style={{ width: 1, height: 14, background: 'rgba(228,0,43,0.2)' }}
          />
          <span
            style={{
              fontSize: 11,
              color: '#E4002B',
              fontFamily: 'monospace',
              letterSpacing: 1,
            }}
          >
            HealthCare IT
          </span>
        </div>
      </div>

      {/* Role cards */}
      <div style={{ position: 'relative', marginBottom: 8 }}>
        <div
          style={{
            fontSize: 10,
            color: C.MUTED,
            fontFamily: 'monospace',
            letterSpacing: 2,
            textAlign: 'center',
            marginBottom: 14,
          }}
        >
          SELECT YOUR ROLE
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3,1fr)',
            gap: 12,
            maxWidth: 720,
            width: '100%',
          }}
        >
          {ROLES.map((role) => (
            <div
              key={role.id}
              onClick={() => onLogin({ ...role, industry: INDUSTRY })}
              onMouseEnter={() => setHov(role.id)}
              onMouseLeave={() => setHov(null)}
              style={{
                background: 'rgba(255,255,255,0.95)',
                border: `1px solid ${
                  hov === role.id ? role.color + '55' : C.BORDER
                }`,
                borderRadius: 12,
                padding: 24,
                cursor: 'pointer',
                transition: 'all 0.2s',
                transform: hov === role.id ? 'translateY(-2px)' : 'none',
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 10 }}>{role.icon}</div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: '#0F172A',
                  marginBottom: 6,
                }}
              >
                {role.label}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: C.MUTED,
                  lineHeight: 1.6,
                  marginBottom: 14,
                }}
              >
                {role.desc}
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: role.color,
                  fontFamily: 'monospace',
                  background: `${role.color}14`,
                  border: `1px solid ${role.color}28`,
                  borderRadius: 4,
                  padding: '2px 8px',
                  display: 'inline-block',
                }}
              >
                Sign in →
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tagline */}
      <div
        style={{
          marginTop: 20,
          fontSize: 11,
          color: C.MUTED,
          position: 'relative',
          textAlign: 'center',
        }}
      >
        {INDUSTRY.tagline}
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 9,
          color: '#1a2535',
          fontFamily: 'monospace',
          position: 'relative',
        }}
      >
        ZeroOps v1.0 — AGFA HealthCare IT Edition
      </div>
    </div>
  );
}
