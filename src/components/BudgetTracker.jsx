import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Edit2, Check, X } from 'lucide-react';

const CATEGORY_COLORS = {
  Housing: '#00f5d4',       // cyber teal
  Groceries: '#38b000',     // green
  Utilities: '#00bbf9',     // blue-cyan
  Dining: '#9d4edd',        // neon purple
  Entertainment: '#f72585', // magenta
  Transport: '#f77f00',     // orange
  Other: '#9ca3af'          // grey
};

const BudgetTracker = () => {
  const { budgets, categorySpending, updateBudget } = useFinance();
  const [editingCategory, setEditingCategory] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Format data for Recharts PieChart
  const pieData = Object.keys(categorySpending)
    .filter(cat => categorySpending[cat] > 0)
    .map(cat => ({
      name: cat,
      value: categorySpending[cat],
      color: CATEGORY_COLORS[cat] || '#e2e8f0'
    }));

  const totalSpent = Object.values(categorySpending).reduce((a, b) => a + b, 0);

  const startEditing = (category, currentLimit) => {
    setEditingCategory(category);
    setEditValue(currentLimit.toString());
  };

  const saveBudget = (category) => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && val >= 0) {
      updateBudget(category, val);
    }
    setEditingCategory(null);
  };

  return (
    <GlassCard title="Budget & Expense Breakdown" style={{ height: '100%' }}>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        {/* Doughnut Chart on Left */}
        {pieData.length > 0 ? (
          <div style={{ flex: '1 1 180px', height: '180px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Spending']}
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center label */}
            <div style={{ position: 'absolute', textAlign: 'center', top: '52%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Total Spent
              </p>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', margin: '2px 0 0 0' }}>
                ${totalSpent.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </h3>
            </div>
          </div>
        ) : (
          <div style={{ flex: '1 1 180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
            No expenses recorded.
          </div>
        )}

        {/* Legend / Info */}
        <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
          {pieData.map((entry, idx) => {
            const percentage = totalSpent > 0 ? ((entry.value / totalSpent) * 100).toFixed(0) : 0;
            return (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: entry.color }} />
                  <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{entry.name}</span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  <span>${entry.value.toFixed(0)}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginLeft: '6px' }}>({percentage}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bars for Budget Limits */}
      <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h4 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
          Category Budget Limits
        </h4>
        
        {Object.keys(budgets).map(category => {
          const spent = categorySpending[category] || 0;
          const limit = budgets[category];
          const percentage = Math.min((spent / limit) * 100, 100);
          const color = CATEGORY_COLORS[category] || '#9ca3af';
          const isOver = spent > limit;

          return (
            <div key={category} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: 500, color: '#fff' }}>{category}</span>
                
                {/* Budget input or read-only */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {editingCategory === category ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: 'var(--text-dim)' }}>$</span>
                      <input 
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        style={{ padding: '2px 6px', width: '60px', fontSize: '0.75rem', background: '#000', border: '1px solid var(--color-primary)' }}
                        autoFocus
                      />
                      <button onClick={() => saveBudget(category)} style={{ background: 'none', border: 'none', color: 'var(--color-secondary)', cursor: 'pointer', display: 'flex' }}>
                        <Check size={14} />
                      </button>
                      <button onClick={() => setEditingCategory(null)} style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer', display: 'flex' }}>
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span style={{ color: 'var(--text-muted)' }}>
                        <strong style={{ color: isOver ? 'var(--color-accent)' : '#fff' }}>${spent.toFixed(0)}</strong> / ${limit}
                      </span>
                      <button 
                        onClick={() => startEditing(category, limit)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', display: 'flex', opacity: 0.7 }}
                        title="Edit Budget Limit"
                      >
                        <Edit2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Progress track */}
              <div style={{ 
                height: '6px', 
                backgroundColor: 'rgba(255,255,255,0.05)', 
                borderRadius: '3px', 
                width: '100%',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${percentage}%`,
                  backgroundColor: isOver ? 'var(--color-accent)' : color,
                  borderRadius: '3px',
                  boxShadow: isOver 
                    ? '0 0 8px var(--color-accent-glow)' 
                    : `0 0 8px ${color}40`,
                  transition: 'width 0.5s ease-out'
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

export default BudgetTracker;
