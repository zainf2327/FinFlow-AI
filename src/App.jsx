import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';

// Page Imports
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import GoalsPage from './pages/GoalsPage';
import SettingsPage from './pages/SettingsPage';

import { Loader } from 'lucide-react';
import './App.css';

function AppContent() {
  const { session, loading } = useFinance();

  // 1. Loading State Screen
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        background: 'radial-gradient(circle at 50% 0%, #161a36 0%, #0d0f20 40%, #05060d 100%)',
        color: '#fff'
      }}>
        <div className="glass-panel" style={{ padding: '30px 50px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Loader size={36} style={{ animation: 'spin 1.5s linear infinite', color: 'var(--color-primary)' }} />
          <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 600 }}>Synchronizing FinFlow Core</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Retrieving encrypted ledger files...</p>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated State Screen
  if (!session) {
    return <Auth />;
  }

  // 3. Authenticated App Layout (with Sidebar & Routing)
  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Scrollable Content Area */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <FinanceProvider>
        <AppContent />
      </FinanceProvider>
    </BrowserRouter>
  );
}

export default App;
