import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { Zap, Target, BarChart3, Clock } from 'lucide-react';

const InsightCards = () => {
  const { transactions, categorySpending, monthlyHistory, budgets } = useFinance();

  const insights = useMemo(() => {
    // 1. Average daily spend (last 30 days)
    const expenses = transactions.filter(t => t.type === 'expense');
    const totalSpent = expenses.reduce((s, t) => s + t.amount, 0);
    const uniqueDays = new Set(expenses.map(t => t.date)).size || 1;
    const avgDaily = totalSpent / uniqueDays;

    // 2. Top spending category
    let topCat = 'None';
    let topVal = 0;
    Object.entries(categorySpending).forEach(([cat, val]) => {
      if (val > topVal) { topVal = val; topCat = cat; }
    });

    // 3. Savings rate this month
    const curr = monthlyHistory[monthlyHistory.length - 1] || { income: 0, expenses: 0 };
    const saved = Math.max(0, curr.income - curr.expenses);
    const rate = curr.income > 0 ? (saved / curr.income) * 100 : 0;

    // 4. Days remaining in month
    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const daysLeft = endOfMonth.getDate() - now.getDate();

    // 5. Budget health: categories under budget
    const totalCats = Object.keys(budgets).length;
    const underBudget = Object.keys(budgets).filter(c => (categorySpending[c] || 0) < budgets[c]).length;

    return { avgDaily, topCat, topVal, rate, daysLeft, underBudget, totalCats };
  }, [transactions, categorySpending, monthlyHistory, budgets]);

  const cards = [
    {
      icon: Zap,
      label: 'Avg Daily Spend',
      value: `$${insights.avgDaily.toFixed(2)}`,
      sub: 'Per active day this month',
      color: '#00bbf9',
      glow: 'rgba(0,187,249,0.2)',
      bar: null
    },
    {
      icon: Target,
      label: 'Top Category',
      value: insights.topCat,
      sub: `$${insights.topVal.toFixed(0)} spent`,
      color: '#f72585',
      glow: 'rgba(247,37,133,0.2)',
      bar: null
    },
    {
      icon: BarChart3,
      label: 'Budget Health',
      value: `${insights.underBudget}/${insights.totalCats}`,
      sub: 'Categories within budget',
      color: insights.underBudget === insights.totalCats ? '#38b000' : '#f77f00',
      glow: insights.underBudget === insights.totalCats ? 'rgba(56,176,0,0.2)' : 'rgba(247,127,0,0.2)',
      bar: { value: (insights.underBudget / insights.totalCats) * 100, color: '#38b000' }
    },
    {
      icon: Clock,
      label: 'Days Left',
      value: `${insights.daysLeft}d`,
      sub: 'Until end of month',
      color: '#9d4edd',
      glow: 'rgba(157,78,221,0.2)',
      bar: { value: ((30 - insights.daysLeft) / 30) * 100, color: '#9d4edd' }
    }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', width: '100%' }}>
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="glass-panel interactive"
            style={{ padding: '18px', position: 'relative', overflow: 'hidden' }}
          >
            {/* Background glow blob */}
            <div style={{
              position: 'absolute', top: '-20px', right: '-20px',
              width: '80px', height: '80px', borderRadius: '50%',
              background: card.glow, filter: 'blur(20px)', pointerEvents: 'none'
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {card.label}
              </p>
              <div style={{
                width: '30px', height: '30px', borderRadius: '8px',
                background: card.glow, border: `1px solid ${card.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color
              }}>
                <Icon size={15} />
              </div>
            </div>

            <p style={{ fontSize: '1.65rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              {card.value}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{card.sub}</p>

            {card.bar && (
              <div style={{ marginTop: '10px' }}>
                <div style={{
                  height: '3px', background: 'rgba(255,255,255,0.05)',
                  borderRadius: '2px', overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%', width: `${card.bar.value}%`,
                    background: `linear-gradient(90deg, ${card.bar.color}, ${card.bar.color}99)`,
                    borderRadius: '2px', boxShadow: `0 0 6px ${card.bar.color}60`,
                    transition: 'width 0.6s ease'
                  }} />
                </div>
              </div>
            )}

            {/* Bottom color bar */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0,
              height: '2px', width: '100%',
              background: `linear-gradient(90deg, ${card.color}, transparent)`
            }} />
          </div>
        );
      })}
    </div>
  );
};

export default InsightCards;
