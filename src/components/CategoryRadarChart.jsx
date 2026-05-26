import React from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip
} from 'recharts';
import { Crosshair } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,12,28,0.97)', border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px', padding: '10px 14px', fontSize: '0.78rem'
      }}>
        <p style={{ fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{label}</p>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '2px 0' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color }} />
            <span style={{ color: 'var(--text-muted)' }}>{p.name}:</span>
            <span style={{ color: '#fff', fontWeight: 600 }}>${p.value?.toFixed(0)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CategoryRadarChart = () => {
  const { categorySpending, budgets } = useFinance();

  const data = Object.keys(budgets).map(cat => ({
    category: cat,
    Spent: categorySpending[cat] || 0,
    Budget: budgets[cat] || 0
  }));

  return (
    <GlassCard style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{
          width: '28px', height: '28px', borderRadius: '8px',
          background: 'linear-gradient(135deg, rgba(247,37,133,0.25), rgba(157,78,221,0.1))',
          border: '1px solid rgba(247,37,133,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Crosshair size={14} color="#f72585" />
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Budget Radar</h3>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Spent vs. budget by category</p>
        </div>
      </div>

      <div style={{ width: '100%', height: '260px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
            <defs>
              <linearGradient id="budgetGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9d4edd" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#9d4edd" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="spentGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f72585" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#f72585" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <PolarGrid stroke="rgba(255,255,255,0.05)" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fontSize: 10, fill: 'var(--text-muted)', fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={90}
              tick={{ fontSize: 8, fill: 'var(--text-dim)' }}
              tickFormatter={(v) => `$${v}`}
              stroke="rgba(255,255,255,0.03)"
            />
            <Tooltip content={<CustomTooltip />} />
            <Radar
              name="Budget Limit"
              dataKey="Budget"
              stroke="#9d4edd"
              strokeWidth={2}
              fill="url(#budgetGrad)"
              dot={{ r: 3, fill: '#9d4edd' }}
            />
            <Radar
              name="Amount Spent"
              dataKey="Spent"
              stroke="#f72585"
              strokeWidth={2}
              fill="url(#spentGrad)"
              dot={{ r: 3, fill: '#f72585' }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '8px' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default CategoryRadarChart;
