import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { CalendarDays } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS = 4;

const getIntensityColor = (amount, maxAmount) => {
  if (amount === 0) return 'rgba(255,255,255,0.03)';
  const ratio = amount / maxAmount;
  if (ratio < 0.2) return 'rgba(0,245,212,0.15)';
  if (ratio < 0.4) return 'rgba(0,245,212,0.3)';
  if (ratio < 0.6) return 'rgba(157,78,221,0.4)';
  if (ratio < 0.8) return 'rgba(157,78,221,0.65)';
  return 'rgba(255,93,115,0.75)';
};

const getIntensityBorder = (amount, maxAmount) => {
  if (amount === 0) return 'rgba(255,255,255,0.04)';
  const ratio = amount / maxAmount;
  if (ratio < 0.4) return 'rgba(0,245,212,0.3)';
  if (ratio < 0.7) return 'rgba(157,78,221,0.4)';
  return 'rgba(255,93,115,0.5)';
};

const WeeklyHeatmap = () => {
  const { transactions } = useFinance();

  // Build 28-day spending grid
  const { grid, maxAmount, totalPeriod } = useMemo(() => {
    const today = new Date();
    const dailySpend = {};

    // Aggregate spending per date (expenses only)
    transactions.forEach(tx => {
      if (tx.type === 'expense') {
        const key = tx.date;
        dailySpend[key] = (dailySpend[key] || 0) + tx.amount;
      }
    });

    // Build grid: weeks x days (Mon=0..Sun=6)
    const cells = [];
    let maxAmt = 0;
    let total = 0;

    for (let weekIdx = WEEKS - 1; weekIdx >= 0; weekIdx--) {
      const week = [];
      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const d = new Date(today);
        d.setDate(today.getDate() - weekIdx * 7 - (6 - dayIdx));
        const key = d.toISOString().split('T')[0];
        const amt = parseFloat((dailySpend[key] || 0).toFixed(2));
        if (amt > maxAmt) maxAmt = amt;
        total += amt;
        week.push({ date: key, amount: amt, label: `${d.getDate()}/${d.getMonth() + 1}` });
      }
      cells.push(week);
    }

    return { grid: cells, maxAmount: maxAmt || 1, totalPeriod: total };
  }, [transactions]);

  return (
    <GlassCard style={{ height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(0,245,212,0.25), rgba(157,78,221,0.15))',
            border: '1px solid rgba(0,245,212,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <CalendarDays size={14} color="var(--color-secondary)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Spending Heatmap</h3>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Last 28 days of daily activity</p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-accent)' }}>
            ${totalPeriod.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Total spent (28d)</p>
        </div>
      </div>

      {/* Day labels */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(7, 1fr)`, gap: '4px', marginBottom: '4px' }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: 600, letterSpacing: '0.03em' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Heatmap grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {grid.map((week, wi) => (
          <div key={wi} style={{ display: 'grid', gridTemplateColumns: `repeat(7, 1fr)`, gap: '4px' }}>
            {week.map((cell, di) => (
              <div
                key={di}
                title={`${cell.label}: $${cell.amount.toFixed(2)}`}
                style={{
                  height: '28px',
                  borderRadius: '4px',
                  background: getIntensityColor(cell.amount, maxAmount),
                  border: `1px solid ${getIntensityBorder(cell.amount, maxAmount)}`,
                  cursor: 'default',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  position: 'relative'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'scale(1.15)';
                  e.currentTarget.style.boxShadow = cell.amount > 0
                    ? '0 0 12px rgba(157,78,221,0.5)' : 'none';
                  e.currentTarget.style.zIndex = '10';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.zIndex = '1';
                }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', justifyContent: 'flex-end' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>Less</span>
        {[0, 0.2, 0.4, 0.65, 0.85].map((ratio, i) => (
          <div key={i} style={{
            width: '12px', height: '12px', borderRadius: '3px',
            background: getIntensityColor(ratio * maxAmount, maxAmount),
            border: `1px solid ${getIntensityBorder(ratio * maxAmount, maxAmount)}`
          }} />
        ))}
        <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>More</span>
      </div>
    </GlassCard>
  );
};

export default WeeklyHeatmap;
