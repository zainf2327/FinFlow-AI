import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { 
  LayoutDashboard, 
  Receipt, 
  Activity, 
  Target, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Sparkles, 
  User 
} from 'lucide-react';

const Sidebar = () => {
  const { session, signOut } = useFinance();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const userIdentifier = session?.user?.email || 'User';
  const shortName = userIdentifier.split('@')[0];

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Analytics', path: '/analytics', icon: Activity },
    { name: 'Goals & Budgets', path: '/goals', icon: Target },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={toggleSidebar}
        style={{
          position: 'fixed',
          top: '16px',
          left: '16px',
          zIndex: 110,
          display: 'none', // Shown in CSS media query
          background: 'rgba(18, 20, 38, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '8px',
          color: '#fff',
          cursor: 'pointer',
          backdropFilter: 'blur(10px)'
        }}
        className="mobile-toggle-btn"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Container */}
      <aside 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '240px',
          background: 'rgba(13, 15, 30, 0.65)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100,
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className={`sidebar-nav ${isOpen ? 'open' : ''}`}
      >
        {/* Top Branding */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <img 
            src="/logo.png" 
            alt="FinFlow AI Logo" 
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              objectFit: 'contain',
              boxShadow: '0 0 15px var(--color-primary-glow)'
            }}
          />
          <div>
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: '1.25rem',
              background: 'linear-gradient(135deg, #fff 30%, #a2a8b3 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.03em'
            }}>
              FinFlow AI
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-secondary)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Wealth Engine
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{
          flex: 1,
          padding: '24px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  color: isActive ? '#fff' : 'var(--text-muted)',
                  background: isActive ? 'linear-gradient(90deg, rgba(157, 78, 221, 0.15), rgba(0, 245, 212, 0.03))' : 'transparent',
                  border: isActive ? '1px solid rgba(157, 78, 221, 0.2)' : '1px solid transparent',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? 'inset 0 0 12px rgba(157, 78, 221, 0.1)' : 'none'
                }}
                className={({ isActive }) => isActive ? 'active-nav-link' : 'nav-link'}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--color-secondary)' : 'inherit' }} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Info & Actions Section */}
        <div style={{
          padding: '20px 16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* User Profile Card */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.04)'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--color-primary-glow)',
              border: '1px solid var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: 700
            }}>
              {shortName[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff', margin: 0 }}>
                {shortName}
              </p>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {userIdentifier}
              </p>
            </div>
          </div>

          {/* Sign Out Button */}
          <button
            onClick={signOut}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px',
              borderRadius: '10px',
              background: 'rgba(255, 93, 115, 0.08)',
              border: '1px solid rgba(255, 93, 115, 0.15)',
              color: 'var(--color-accent)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              width: '100%',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 93, 115, 0.15)';
              e.currentTarget.style.borderColor = 'rgba(255, 93, 115, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 93, 115, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(255, 93, 115, 0.15)';
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 99
          }}
          className="sidebar-backdrop"
        />
      )}
    </>
  );
};

export default Sidebar;
