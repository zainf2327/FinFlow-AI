import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { Car, Shield, Plane, Home, Plus, Check } from 'lucide-react';

const ICON_MAP = {
  Car,
  Shield,
  Plane,
  Home
};

const SavingsGoals = () => {
  const { savingsGoals, balance, addSavingsContribution } = useFinance();
  const [activeGoalId, setActiveGoalId] = useState(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleContribute = (goalId) => {
    if (activeGoalId === goalId) {
      // Execute contribution
      const amount = parseFloat(contributionAmount);
      if (isNaN(amount) || amount <= 0) {
        setErrorMessage('Enter a valid amount');
        return;
      }
      if (amount > balance) {
        setErrorMessage('Insufficient balance');
        return;
      }

      const success = addSavingsContribution(goalId, amount);
      if (success) {
        setActiveGoalId(null);
        setContributionAmount('');
        setErrorMessage('');
      } else {
        setErrorMessage('Transaction failed');
      }
    } else {
      // Open contribution input
      setActiveGoalId(goalId);
      setContributionAmount('');
      setErrorMessage('');
    }
  };

  return (
    <GlassCard title="Savings Goals Progress" style={{ height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {savingsGoals.map(goal => {
          const GoalIcon = ICON_MAP[goal.icon] || Shield;
          const percentage = Math.min((goal.current / goal.target) * 100, 100);
          const isCompleted = goal.current >= goal.target;
          const isActivelyContributing = activeGoalId === goal.id;

          return (
            <div 
              key={goal.id}
              style={{
                background: 'rgba(255, 255, 255, 0.01)',
                border: '1px solid rgba(255, 255, 255, 0.03)',
                borderRadius: 'var(--border-radius-md)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(157, 78, 221, 0.12)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <GoalIcon size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>
                      {goal.name}
                    </h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      Deadline: {goal.deadline}
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
                    ${goal.current.toLocaleString()} 
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 400 }}> / ${goal.target.toLocaleString()}</span>
                  </h4>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isCompleted ? 'var(--color-success)' : 'var(--color-primary)' }}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{
                height: '5px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '3px',
                width: '100%',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${percentage}%`,
                  backgroundColor: isCompleted ? 'var(--color-success)' : 'var(--color-primary)',
                  borderRadius: '3px',
                  boxShadow: isCompleted 
                    ? '0 0 10px var(--color-success-glow)' 
                    : '0 0 10px var(--color-primary-glow)',
                  transition: 'width 0.5s ease-out'
                }} />
              </div>

              {/* Contribution Interactive Section */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end', 
                gap: '8px',
                marginTop: '4px',
                minHeight: '34px'
              }}>
                {isActivelyContributing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
                    {errorMessage && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-accent)', marginRight: 'auto' }}>
                        {errorMessage}
                      </span>
                    )}
                    <input 
                      type="number"
                      placeholder="Amount ($)"
                      value={contributionAmount}
                      onChange={(e) => setContributionAmount(e.target.value)}
                      style={{ 
                        padding: '4px 8px', 
                        fontSize: '0.75rem', 
                        width: '90px', 
                        background: 'rgba(0,0,0,0.3)',
                        marginLeft: errorMessage ? '0' : 'auto'
                      }}
                      autoFocus
                    />
                    <button 
                      onClick={() => handleContribute(goal.id)}
                      className="btn btn-teal"
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    >
                      Save
                    </button>
                    <button 
                      onClick={() => {
                        setActiveGoalId(null);
                        setErrorMessage('');
                      }}
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  !isCompleted && (
                    <button 
                      onClick={() => handleContribute(goal.id)}
                      className="btn btn-secondary"
                      style={{ 
                        padding: '4px 10px', 
                        fontSize: '0.75rem', 
                        borderColor: 'rgba(157, 78, 221, 0.2)',
                        color: 'var(--color-primary)' 
                      }}
                    >
                      <Plus size={12} /> Add Funds
                    </button>
                  )
                )}
                {isCompleted && (
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px', 
                    fontSize: '0.75rem', 
                    color: 'var(--color-success)', 
                    fontWeight: 500 
                  }}>
                    <Check size={14} /> Goal Achieved!
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};

export default SavingsGoals;
