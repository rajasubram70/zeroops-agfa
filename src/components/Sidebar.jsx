import { useState } from 'react';
import { C, sc } from '../config/theme.js';
import { NAV_ITEMS } from '../config/roles.config.js';

export default function Sidebar({
  user,
  nav,
  onNav,
  selChain,
  selApp,
  onSelectApp,
  onClearChain,
  teamActivity,
  predictAlerts,
}) {
  const allowed = NAV_ITEMS.filter((n) => user.access.includes(n.acc));
  const [showTeam, setShowTeam] = useState(true);

  const alerts = (predictAlerts || []).slice(0, 3);

  return (
    <div
      className="sidebar-hide"
      style={{
        width: 190,
        background: 'rgba(255,255,255,0.99)',
        borderRight: `1px solid ${C.BORDER}`,
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* Nav items */}
      <div style={{ padding: '11px 9px', flex: '0 0 auto' }}>
        <div
          style={{
            fontSize: 7,
            color: '#64748B',
            letterSpacing: 3,
            fontFamily: 'monospace',
            marginBottom: 7,
            padding: '0 3px',
          }}
        >
          NAVIGATION
        </div>
        {allowed.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              onNav(item.id);
              if (item.id !== 'glass') onClearChain();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 9px',
              borderRadius: 6,
              cursor: 'pointer',
              marginBottom: 2,
              background:
                nav === item.id ? 'rgba(37,99,235,0.1)' : 'transparent',
              borderLeft:
                nav === item.id ? '2px solid #2563EB' : '2px solid transparent',
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 13, opacity: nav === item.id ? 1 : 0.4 }}>
              {item.icon}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: nav === item.id ? 600 : 400,
                color: nav === item.id ? '#1D4ED8' : C.MUTED,
              }}
            >
              {item.label}
            </span>
            {/* Badge for incidents */}
            {item.id === 'inc' && alerts.length > 0 && (
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: 9,
                  background: 'rgba(220,38,38,0.12)',
                  color: '#DC2626',
                  border: '1px solid rgba(220,38,38,0.25)',
                  borderRadius: 10,
                  padding: '1px 5px',
                  fontFamily: 'monospace',
                }}
              >
                {alerts.length}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Predictive Alerts */}
      {alerts.length > 0 && (
        <div
          style={{
            margin: '0 9px 10px',
            background: 'rgba(217,119,6,0.06)',
            border: '1px solid rgba(217,119,6,0.2)',
            borderRadius: 8,
            padding: '9px 10px',
            flex: '0 0 auto',
          }}
        >
          <div
            style={{
              fontSize: 8,
              color: '#D97706',
              fontFamily: 'monospace',
              letterSpacing: 2,
              marginBottom: 7,
            }}
          >
            ⚠ PREDICTIVE ALERTS
          </div>
          {alerts.map((a, i) => (
            <div
              key={i}
              style={{ marginBottom: i < alerts.length - 1 ? 7 : 0 }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: '#92400E' }}>
                {a.appName}
              </div>
              <div style={{ fontSize: 10, color: '#78350F' }}>
                {a.component} trending critical
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: '#D97706',
                  fontFamily: 'monospace',
                }}
              >
                {a.current}% · breach in {a.eta}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Single Pane drill-down */}
      {nav === 'glass' && selChain && (
        <div
          style={{
            padding: '9px',
            borderTop: `1px solid ${C.BORDER}`,
            flex: '0 0 auto',
          }}
        >
          <div
            style={{
              fontSize: 7,
              color: '#64748B',
              letterSpacing: 2,
              fontFamily: 'monospace',
              marginBottom: 5,
            }}
          >
            DRILL-DOWN
          </div>
          <div
            onClick={() => onClearChain()}
            style={{
              cursor: 'pointer',
              fontSize: 11,
              color: C.MUTED,
              padding: '4px 7px',
              borderRadius: 4,
            }}
          >
            ← All Chains
          </div>
          {selApp && (
            <div
              onClick={() => onSelectApp(null)}
              style={{
                cursor: 'pointer',
                fontSize: 11,
                color: C.MUTED,
                padding: '4px 7px',
                borderRadius: 4,
              }}
            >
              ← {selChain.name}
            </div>
          )}
          {!selApp &&
            selChain.apps.map((app) => (
              <div
                key={app.id}
                onClick={() => onSelectApp(app)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 7px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  marginBottom: 1,
                  background: 'rgba(0,0,0,0.025)',
                }}
              >
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: sc(app.status),
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: 11, color: '#64748B' }}>
                  {app.name}
                </span>
              </div>
            ))}
        </div>
      )}

      {/* Team Activity */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          borderTop: `1px solid ${C.BORDER}`,
        }}
      >
        <div
          onClick={() => setShowTeam((s) => !s)}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 11px',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              fontSize: 7,
              color: '#64748B',
              letterSpacing: 2,
              fontFamily: 'monospace',
            }}
          >
            TEAM ONLINE
          </div>
          <span style={{ fontSize: 10, color: C.MUTED }}>
            {showTeam ? '▲' : '▼'}
          </span>
        </div>
        {showTeam &&
          (teamActivity || []).map((member, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 7,
                padding: '6px 11px',
                borderBottom: `1px solid rgba(0,0,0,0.04)`,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: `${member.color}18`,
                  border: `1px solid ${member.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 9,
                  fontWeight: 700,
                  color: member.color,
                  flexShrink: 0,
                }}
              >
                {member.user
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: '#1E293B',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {member.user}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: C.MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {member.action}
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: '#94A3B8',
                    fontFamily: 'monospace',
                  }}
                >
                  {member.ago}
                </div>
              </div>
            </div>
          ))}
      </div>

      <div
        style={{
          padding: '9px 11px',
          borderTop: `1px solid ${C.BORDER}`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            fontSize: 7,
            color: '#94A3B8',
            textAlign: 'center',
            lineHeight: 1.8,
            fontFamily: 'monospace',
          }}
        >
          ZeroOps v1.0 · Synthetic Data
        </div>
      </div>
    </div>
  );
}
