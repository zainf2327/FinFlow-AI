import React from 'react';
import StatCards from '../components/StatCards';
import OverviewChart from '../components/OverviewChart';
import SavingsGoals from '../components/SavingsGoals';
import TransactionList from '../components/TransactionList';
import BudgetTracker from '../components/BudgetTracker';
import AIAssistant from '../components/AIAssistant';

const DashboardPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-heading)' }}>
          Financial Command Center
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
          Real-time AI-powered overview of your net worth, expenses, and budget limits.
        </p>
      </div>

      {/* Metrics Row */}
      <StatCards />

      {/* Main 3-Column Grid */}
      <div className="dashboard-grid">
        <div className="grid-col">
          <OverviewChart />
          <SavingsGoals />
        </div>
        <div className="grid-col">
          <TransactionList limit={5} />
          <BudgetTracker />
        </div>
        <div className="grid-col assistant-col">
          <AIAssistant />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
