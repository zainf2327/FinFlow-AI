import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { TrendingUp } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0]?.value;
    return (
      <div style={{
        background: 'rgba(10, 12, 28, 0.97)',
        border: '1px solid rgba(157,78,221,0.4)',
        borderRadius: '10px',
        padding: '12px 16px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.5), 0 0 20px rgba(157,78,221,0.15)'
      }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{label} 2026</p>
        <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
          ${val?.toLocaleString('en-US', { minimumFractionDigits: 0 })}
        </p>
        <p style={{ fontSize: '0.7rem', color: 'var(--color-primary)', marginTop: '2px' }}>Net Worth</p>
      </div>
    );
  }
  return null;
};

const NetWorthChart = () => {
  const { monthlyHistory, totalSavings } = useFinance();

  // Build cumulative net worth data starting from a base
  const netWorthData = useMemo(() => {
    let running = 8500; // Base starting net worth Jan 2026
    return monthlyHistory.map((m) => {
      const net = m.income - m.expenses + m.savings * 0.3;
      running = parseFloat((running + net).toFixed(2));
      return { name: m.name, netWorth: running };
    });
  }, [monthlyHistory]);

  const latestNetWorth = netWorthData[netWorthData.length - 1]?.netWorth || 0;
  const prevNetWorth = netWorthData[netWorthData.length - 2]?.netWorth || 0;
  const growthPct = prevNetWorth > 0 ? (((latestNetWorth - prevNetWorth) / prevNetWorth) * 100).toFixed(1) : 0;
  const isPositive = growthPct >= 0;

  return (
    <GlassCard
      style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'visible' }}
    >
      {/* Decorative top glow */}
      <div style={{
        position: 'absolute', top: '-1px', left: '30%', right: '30%', height: '2px',
        background: 'linear-gradient(90deg, transparent, #9d4edd, #00f5d4, transparent)',
        borderRadius: '2px'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '8px',
              background: 'linear-gradient(135deg, rgba(157,78,221,0.3), rgba(0,245,212,0.15))',
              border: '1px solid rgba(157,78,221,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <TrendingUp size={14} color="var(--color-primary)" />
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Net Worth Evolution</h3>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Cumulative wealth trajectory</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em' }}>
            ${latestNetWorth.toLocaleString()}
          </p>
          <span style={{
            fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '12px',
            background: isPositive ? 'rgba(56,176,0,0.12)' : 'rgba(255,93,115,0.12)',
            color: isPositive ? 'var(--color-success)' : 'var(--color-accent)',
            border: `1px solid ${isPositive ? 'rgba(56,176,0,0.25)' : 'rgba(255,93,115,0.25)'}`
          }}>
            {isPositive ? '▲' : '▼'} {Math.abs(growthPct)}% MoM
          </span>
        </div>
      </div>

      <div style={{ width: '100%', height: '220px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={netWorthData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9d4edd" stopOpacity={0.45} />
                <stop offset="40%" stopColor="#00f5d4" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#00f5d4" stopOpacity={0.0} />
              </linearGradient>
              <filter id="netWorthGlow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
            <XAxis dataKey="name" stroke="var(--text-dim)" fontSize={11} tickLine={false} axisLine={false} dy={8} />
            <YAxis
              stroke="var(--text-dim)" fontSize={10} tickLine={false} axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} dx={-5}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(157,78,221,0.3)', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area
              type="monotone" dataKey="netWorth" stroke="url(#netWorthStroke)"
              strokeWidth={3} fill="url(#netWorthGrad)"
              dot={{ r: 4, fill: '#0d0f20', stroke: '#9d4edd', strokeWidth: 2 }}
              activeDot={{ r: 7, fill: '#9d4edd', stroke: '#fff', strokeWidth: 2, filter: 'url(#netWorthGlow)' }}
            />
            <defs>
              <linearGradient id="netWorthStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9d4edd" />
                <stop offset="100%" stopColor="#00f5d4" />
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default NetWorthChart;
