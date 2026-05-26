import React from 'react';
import SavingsGoals from '../components/SavingsGoals';
import BudgetTracker from '../components/BudgetTracker';
import { Target } from 'lucide-react';

const GoalsPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(0, 245, 212, 0.25), rgba(157, 78, 221, 0.15))',
          border: '1px solid rgba(0, 245, 212, 0.25)',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Target size={18} color="var(--color-secondary)" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-heading)' }}>
            Budgets & Goals
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Track progress towards savings targets and manage monthly budget limits.
          </p>
        </div>
      </div>

      {/* 2-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }} className="goals-grid">
        <div>
          <SavingsGoals />
        </div>
        <div>
          <BudgetTracker />
        </div>
      </div>
    </div>
  );
};

export default GoalsPage;
