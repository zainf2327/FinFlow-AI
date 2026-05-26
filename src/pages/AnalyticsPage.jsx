import React from 'react';
import InsightCards from '../components/InsightCards';
import NetWorthChart from '../components/NetWorthChart';
import IncomeBarChart from '../components/IncomeBarChart';
import SavingsRateGauge from '../components/SavingsRateGauge';
import CategoryRadarChart from '../components/CategoryRadarChart';
import WeeklyHeatmap from '../components/WeeklyHeatmap';
import { Activity } from 'lucide-react';

const AnalyticsPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(157,78,221,0.3), rgba(0,245,212,0.15))',
          border: '1px solid rgba(157,78,221,0.3)',
          display: 'flex', alignItems: 'center', justifyCenter: 'center',
          justifyContent: 'center'
        }}>
          <Activity size={18} color="var(--color-primary)" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-heading)' }}>
            Visual Analytics
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Deep financial intelligence powered by your live ledger transactions.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <InsightCards />

      {/* Analytics Charts Grid — top row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 0.8fr', gap: '20px' }} className="analytics-top-grid">
        <div style={{ minHeight: '300px' }}><NetWorthChart /></div>
        <div style={{ minHeight: '300px' }}><IncomeBarChart /></div>
        <div style={{ minHeight: '300px' }}><SavingsRateGauge /></div>
      </div>

      {/* Analytics Charts Grid — bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '20px' }} className="analytics-bottom-grid">
        <div style={{ minHeight: '320px' }}><CategoryRadarChart /></div>
        <div style={{ minHeight: '320px' }}><WeeklyHeatmap /></div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
