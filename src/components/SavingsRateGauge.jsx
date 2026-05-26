import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { Gauge } from 'lucide-react';

const SavingsRateGauge = () => {
  const { monthlyHistory } = useFinance();

  const { savingsRate, income, expenses, status } = useMemo(() => {
    const current = monthlyHistory[monthlyHistory.length - 1] || { income: 0, expenses: 0 };
    const inc = current.income || 0;
    const exp = current.expenses || 0;
    const saved = Math.max(0, inc - exp);
    const rate = inc > 0 ? Math.min(100, (saved / inc) * 100) : 0;

    let st = 'danger';
    if (rate >= 20) st = 'excellent';
    else if (rate >= 10) st = 'good';
    else if (rate >= 5) st = 'fair';

    return { savingsRate: parseFloat(rate.toFixed(1)), income: inc, expenses: exp, status: st };
  }, [monthlyHistory]);

  // SVG arc parameters
  const r = 70;
  const cx = 100;
  const cy = 95;
  const startAngle = -210;
  const totalAngle = 240;

  const polarToCartesian = (angle) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const arcPath = (fromAngle, toAngle) => {
    const s = polarToCartesian(fromAngle);
    const e = polarToCartesian(toAngle);
    const largeArc = toAngle - fromAngle > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  };

  const filledAngle = startAngle + (savingsRate / 100) * totalAngle;
  const trackPath = arcPath(startAngle, startAngle + totalAngle);
  const fillPath = arcPath(startAngle, filledAngle);

  const statusColors = {
    excellent: { main: '#00f5d4', glow: 'rgba(0,245,212,0.4)', label: 'Excellent' },
    good: { main: '#38b000', glow: 'rgba(56,176,0,0.4)', label: 'Good' },
    fair: { main: '#f77f00', glow: 'rgba(247,127,0,0.4)', label: 'Fair' },
    danger: { main: '#ff5d73', glow: 'rgba(255,93,115,0.4)', label: 'Low' }
  };

  const { main: color, glow, label: statusLabel } = statusColors[status];

  const needleEnd = polarToCartesian(filledAngle);

  return (
    <GlassCard style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          background: `linear-gradient(135deg, ${glow}, rgba(157,78,221,0.1))`,
          border: `1px solid ${glow}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Gauge size={14} color={color} />
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Savings Rate</h3>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>This month's financial health</p>
        </div>
      </div>

      {/* SVG Gauge */}
      <div style={{ display: 'flex', justifyContent: 'center', flex: 1, alignItems: 'center' }}>
        <svg viewBox="0 0 200 130" style={{ width: '100%', maxWidth: '240px', overflow: 'visible' }}>
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9d4edd" />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
            <filter id="gaugeGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Track arc */}
          <path d={trackPath} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" strokeLinecap="round" />

          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((pct, i) => {
            const ang = startAngle + (pct / 100) * totalAngle;
            const inner = polarToCartesian(ang);
            const outerR = r + 10;
            const outer = {
              x: cx + outerR * Math.cos((ang * Math.PI) / 180),
              y: cy + outerR * Math.sin((ang * Math.PI) / 180)
            };
            return (
              <g key={i}>
                <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
                  stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                <text
                  x={cx + (r + 20) * Math.cos((ang * Math.PI) / 180)}
                  y={cy + (r + 20) * Math.sin((ang * Math.PI) / 180)}
                  fontSize="7" fill="var(--text-dim)" textAnchor="middle" dominantBaseline="middle"
                >
                  {pct}%
                </text>
              </g>
            );
          })}

          {/* Filled arc */}
          {savingsRate > 0 && (
            <path d={fillPath} fill="none" stroke="url(#gaugeGrad)" strokeWidth="10"
              strokeLinecap="round" filter="url(#gaugeGlow)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          )}

          {/* Needle dot */}
          <circle cx={needleEnd.x} cy={needleEnd.y} r="6"
            fill={color} stroke="#fff" strokeWidth="2" filter="url(#gaugeGlow)" />

          {/* Center text */}
          <text x={cx} y={cy - 8} textAnchor="middle" fontSize="24" fontWeight="800"
            fill="#fff" fontFamily="Outfit, sans-serif">
            {savingsRate}%
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize="9" fill={color} fontWeight="600">
            {statusLabel} Savings Rate
          </text>
        </svg>
      </div>

      {/* Bottom stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px' }}>
        {[
          { label: 'Income', value: `$${income.toLocaleString()}`, color: 'var(--color-success)' },
          { label: 'Expenses', value: `$${expenses.toLocaleString()}`, color: 'var(--color-accent)' }
        ].map((item, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '8px', padding: '8px 12px', textAlign: 'center'
          }}>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginBottom: '2px' }}>{item.label}</p>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default SavingsRateGauge;
