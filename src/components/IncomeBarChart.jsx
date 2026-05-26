import React from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { BarChart2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,12,28,0.97)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '10px', padding: '12px 16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
      }}>
        <p style={{ fontWeight: 700, color: '#fff', marginBottom: '8px', fontSize: '0.85rem' }}>{label} 2026</p>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0', fontSize: '0.8rem' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: p.fill }} />
            <span style={{ color: 'var(--text-muted)' }}>{p.name}:</span>
            <span style={{ fontWeight: 700, color: '#fff' }}>
              ${Number(p.value).toLocaleString('en-US', { minimumFractionDigits: 0 })}
            </span>
          </div>
        ))}
        {payload.length >= 2 && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '8px', paddingTop: '8px', fontSize: '0.75rem' }}>
            <span style={{ color: 'var(--text-dim)' }}>Net: </span>
            <span style={{
              fontWeight: 700,
              color: payload[0].value > payload[1].value ? 'var(--color-success)' : 'var(--color-accent)'
            }}>
              ${Math.abs(payload[0].value - payload[1].value).toLocaleString()}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

const IncomeBarChart = () => {
  const { monthlyHistory } = useFinance();

  return (
    <GlassCard style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(0,245,212,0.25), rgba(56,176,0,0.15))',
            border: '1px solid rgba(0,245,212,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <BarChart2 size={14} color="var(--color-secondary)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Income vs Expenses</h3>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Monthly comparison breakdown</p>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', height: '240px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyHistory} barCategoryGap="30%" barGap={4} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00f5d4" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#00f5d4" stopOpacity={0.4} />
              </linearGradient>
              <linearGradient id="expenseBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff5d73" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#ff5d73" stopOpacity={0.4} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
            <XAxis dataKey="name" stroke="var(--text-dim)" fontSize={11} tickLine={false} axisLine={false} dy={8} />
            <YAxis
              stroke="var(--text-dim)" fontSize={10} tickLine={false} axisLine={false}
              tickFormatter={v => `$${v}`} dx={-5}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
            <Legend
              iconType="square" iconSize={8}
              wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '8px' }}
            />
            <Bar name="Income" dataKey="income" fill="url(#incomeBar)" radius={[4, 4, 0, 0]}
              maxBarSize={40} />
            <Bar name="Expenses" dataKey="expenses" fill="url(#expenseBar)" radius={[4, 4, 0, 0]}
              maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default IncomeBarChart;
