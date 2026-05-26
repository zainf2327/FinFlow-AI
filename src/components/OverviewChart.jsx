import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ComposedChart,
  Line
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)'
      }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem', color: '#fff', marginBottom: '8px' }}>
          {label} 2026
        </p>
        {payload.map((item, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0', fontSize: '0.8rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }} />
            <span style={{ color: 'var(--text-muted)' }}>{item.name}:</span>
            <span style={{ fontWeight: 600, color: '#fff' }}>
              ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const OverviewChart = () => {
  const { monthlyHistory } = useFinance();
  const [chartType, setChartType] = useState('composed'); // 'composed' or 'split'

  return (
    <GlassCard 
      title="Financial Cashflow Trends" 
      headerAction={
        <div style={{ display: 'flex', gap: '6px' }}>
          <button 
            onClick={() => setChartType('composed')}
            className="btn btn-secondary" 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.75rem', 
              background: chartType === 'composed' ? 'rgba(157, 78, 221, 0.2)' : 'transparent',
              borderColor: chartType === 'composed' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)'
            }}
          >
            Overview
          </button>
          <button 
            onClick={() => setChartType('expenses')}
            className="btn btn-secondary" 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.75rem', 
              background: chartType === 'expenses' ? 'rgba(255, 93, 115, 0.2)' : 'transparent',
              borderColor: chartType === 'expenses' ? 'var(--color-accent)' : 'rgba(255,255,255,0.05)'
            }}
          >
            Expenses Only
          </button>
        </div>
      }
      style={{ minHeight: '380px' }}
    >
      <div style={{ width: '100%', height: '280px', marginTop: '8px' }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'composed' ? (
            <ComposedChart data={monthlyHistory}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f5d4" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#00f5d4" stopOpacity={0.01}/>
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff5d73" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ff5d73" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-dim)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
              />
              <YAxis 
                stroke="var(--text-dim)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(value) => `$${value}`} 
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Legend 
                verticalAlign="top" 
                height={36} 
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-muted)', top: -10 }}
              />
              
              <Area 
                name="Monthly Income" 
                type="monotone" 
                dataKey="income" 
                stroke="#00f5d4" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorIncome)" 
              />
              
              <Area 
                name="Monthly Expenses" 
                type="monotone" 
                dataKey="expenses" 
                stroke="#ff5d73" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorExpenses)" 
              />
              
              <Line 
                name="Simulated Savings" 
                type="monotone" 
                dataKey="savings" 
                stroke="#9d4edd" 
                strokeWidth={3} 
                dot={{ r: 4, stroke: '#9d4edd', strokeWidth: 1, fill: '#05060d' }}
                activeDot={{ r: 6 }} 
              />
            </ComposedChart>
          ) : (
            <AreaChart data={monthlyHistory}>
              <defs>
                <linearGradient id="colorExpensesOnly" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff5d73" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ff5d73" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-dim)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
              />
              <YAxis 
                stroke="var(--text-dim)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(value) => `$${value}`} 
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                name="Monthly Expenses" 
                type="monotone" 
                dataKey="expenses" 
                stroke="#ff5d73" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorExpensesOnly)" 
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default OverviewChart;
