import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';

const StatCards = () => {
  const { balance, monthlyHistory, totalSavings } = useFinance();

  // Get current month data (May)
  const currentMonth = useMemo(() => {
    return monthlyHistory[monthlyHistory.length - 1] || { income: 0, expenses: 0 };
  }, [monthlyHistory]);

  const stats = [
    {
      title: 'Current Balance',
      value: `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: 'Cash & Checking accounts',
      icon: Wallet,
      color: '#00f5d4', // cyber teal
      glowColor: 'rgba(0, 245, 212, 0.15)'
    },
    {
      title: 'Monthly Income',
      value: `$${currentMonth.income.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: 'Salary & Freelance',
      icon: TrendingUp,
      color: '#38b000', // green
      glowColor: 'rgba(56, 176, 0, 0.15)'
    },
    {
      title: 'Monthly Expenses',
      value: `$${currentMonth.expenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: 'Billings & spendings',
      icon: TrendingDown,
      color: '#ff5d73', // red-coral
      glowColor: 'rgba(255, 93, 115, 0.15)'
    },
    {
      title: 'Total Savings',
      value: `$${totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: 'Locked in goals',
      icon: PiggyBank,
      color: '#9d4edd', // neon purple
      glowColor: 'rgba(157, 78, 221, 0.15)'
    }
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: '16px',
      width: '100%'
    }}>
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <GlassCard key={index} interactive>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {stat.title}
                </p>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '8px 0 4px 0', color: '#fff', letterSpacing: '-0.02em' }}>
                  {stat.value}
                </h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  {stat.subtitle}
                </p>
              </div>
              <div style={{
                background: `radial-gradient(circle, ${stat.glowColor} 0%, rgba(0,0,0,0) 70%)`,
                padding: '10px',
                borderRadius: '50%',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.color,
                boxShadow: `0 0 15px ${stat.glowColor}`
              }}>
                <Icon size={20} />
              </div>
            </div>
            
            {/* Visual bottom color bar indicator */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              height: '3px',
              width: '100%',
              background: `linear-gradient(90deg, ${stat.color}, transparent)`
            }} />
          </GlassCard>
        );
      })}
    </div>
  );
};

export default StatCards;
