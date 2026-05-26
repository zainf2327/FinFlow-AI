import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { supabase } from '../supabaseClient';
import { 
  User, 
  Mail, 
  Bell, 
  Trash2, 
  Loader, 
  Sparkles, 
  ShieldAlert, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

const SettingsPage = () => {
  const { profile, updateProfile, deleteAccount, session } = useFinance();
  
  // Profile form states
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  
  // App states
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isTogglingReport, setIsTogglingReport] = useState(false);
  const [isSendingReport, setIsSendingReport] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  
  // Feedback messages
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [reportMsg, setReportMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setUsername(profile.username || '');
      setAvatarUrl(profile.avatar_url || '');
      setWeeklyReport(profile.weekly_report_enabled !== false);
    }
  }, [profile]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileMsg({ type: '', text: '' });

    const result = await updateProfile({
      full_name: fullName,
      username: username,
      avatar_url: avatarUrl
    });

    if (result.success) {
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } else {
      setProfileMsg({ type: 'error', text: result.error || 'Failed to update profile.' });
    }
    setIsSavingProfile(false);
  };

  const handleToggleWeeklyReport = async (enabled) => {
    setIsTogglingReport(true);
    setReportMsg({ type: '', text: '' });
    
    const result = await updateProfile({
      weekly_report_enabled: enabled
    });

    if (result.success) {
      setWeeklyReport(enabled);
      setReportMsg({ type: 'success', text: `Weekly reports ${enabled ? 'enabled' : 'disabled'}.` });
    } else {
      setReportMsg({ type: 'error', text: result.error || 'Failed to update preference.' });
    }
    setIsTogglingReport(false);
  };

  const handleSendReportNow = async () => {
    setIsSendingReport(true);
    setReportMsg({ type: '', text: '' });

    try {
      // Explicitly get the current session token to authenticate the edge function
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        throw new Error('You must be logged in to send a report.');
      }

      const { data, error } = await supabase.functions.invoke('send-weekly-report', {
        body: {
          userId: currentSession.user.id,
          userEmail: currentSession.user.email
        },
        headers: {
          'Authorization': `Bearer ${currentSession.access_token}`
        }
      });
      if (error) throw error;
      setReportMsg({ type: 'success', text: 'Weekly report email sent successfully! Check your inbox.' });
    } catch (err) {
      console.error(err);
      setReportMsg({ type: 'error', text: err.message || 'Failed to trigger weekly report.' });
    } finally {
      setIsSendingReport(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!window.confirm('WARNING: Are you absolutely sure you want to delete your FinFlow AI account? This action is permanent and will delete all your transactions, budgets, goals, and profile data immediately.')) {
      return;
    }
    
    setIsDeletingAccount(true);
    const result = await deleteAccount();
    if (!result.success) {
      alert(`Error deleting account: ${result.error}`);
      setIsDeletingAccount(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-heading)' }}>
          Settings
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
          Manage your personal profile, email notifications, and account credentials.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }} className="settings-grid">
        {/* Left Column: Profile Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <GlassCard title="Profile Preferences">
            <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
              
              {profileMsg.text && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: profileMsg.type === 'error' ? 'rgba(255, 93, 115, 0.08)' : 'rgba(56, 176, 0, 0.08)',
                  border: `1px solid ${profileMsg.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)'}`,
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: profileMsg.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)',
                  fontSize: '0.8rem'
                }}>
                  {profileMsg.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              {/* Email (Read Only) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered Email</label>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.15)', position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
                  <input 
                    type="email" 
                    value={session?.user?.email || ''} 
                    disabled
                    style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '38px', color: 'var(--text-muted)', cursor: 'not-allowed', boxShadow: 'none' }}
                  />
                </div>
              </div>

              {/* Full Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Full Name</label>
                <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.2)' }}>
                  <User size={16} style={{ marginLeft: '12px', color: 'var(--text-dim)' }} />
                  <input 
                    type="text" 
                    placeholder="Enter full name" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '10px', boxShadow: 'none' }}
                  />
                </div>
              </div>

              {/* Username */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Username</label>
                <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.2)' }}>
                  <User size={16} style={{ marginLeft: '12px', color: 'var(--text-dim)' }} />
                  <input 
                    type="text" 
                    placeholder="Enter username" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '10px', boxShadow: 'none' }}
                  />
                </div>
              </div>

              {/* Avatar URL (Optional) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Avatar Image URL</label>
                <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.2)' }}>
                  <input 
                    type="url" 
                    placeholder="https://example.com/avatar.png" 
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    style={{ width: '100%', background: 'transparent', border: 'none', boxShadow: 'none' }}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSavingProfile}
                style={{ alignSelf: 'flex-start', marginTop: '8px', padding: '10px 20px', fontSize: '0.9rem' }}
              >
                {isSavingProfile ? <Loader size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> : 'Save Changes'}
              </button>

            </form>
          </GlassCard>
        </div>

        {/* Right Column: AI Reports & Danger Zone */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Weekly Email Reports Section */}
          <GlassCard title="AI Intelligence Reports">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Enable automatic weekly emails summarizing your income, spending habits, budget limits, and AI-powered recommendations.
              </p>

              {reportMsg.text && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: reportMsg.type === 'error' ? 'rgba(255, 93, 115, 0.08)' : 'rgba(56, 176, 0, 0.08)',
                  border: `1px solid ${reportMsg.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)'}`,
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: reportMsg.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)',
                  fontSize: '0.8rem'
                }}>
                  {reportMsg.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                  <span>{reportMsg.text}</span>
                </div>
              )}

              {/* Toggle Switch */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px',
                borderRadius: 'var(--border-radius-sm)',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255,255,255,0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Bell size={18} style={{ color: 'var(--color-secondary)' }} />
                  <div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>Weekly Email Reports</span>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', margin: 0 }}>Sent every Sunday morning</p>
                  </div>
                </div>

                {/* Checkbox styling as toggle */}
                <input 
                  type="checkbox" 
                  checked={weeklyReport}
                  disabled={isTogglingReport}
                  onChange={(e) => handleToggleWeeklyReport(e.target.checked)}
                  style={{
                    width: '40px',
                    height: '20px',
                    appearance: 'none',
                    background: weeklyReport ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                    borderRadius: '20px',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.3s ease',
                    outline: 'none',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}
                  className="toggle-switch"
                />
              </div>

              {/* Trigger Now Button */}
              <button 
                onClick={handleSendReportNow}
                className="btn btn-secondary"
                disabled={isSendingReport}
                style={{ 
                  alignSelf: 'flex-start', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  fontSize: '0.85rem',
                  padding: '8px 16px' 
                }}
              >
                {isSendingReport ? (
                  <Loader size={14} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <>
                    <Sparkles size={14} style={{ color: 'var(--color-secondary)' }} />
                    <span>Send Report Now</span>
                  </>
                )}
              </button>
            </div>
          </GlassCard>

          {/* Danger Zone */}
          <GlassCard title="Danger Zone" titleColor="var(--color-accent)">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Once you delete your account, there is no going back. All of your synced ledgers, transaction records, savings goals, and configurations will be permanently wiped.
              </p>

              <button 
                onClick={handleDeleteClick}
                className="btn"
                disabled={isDeletingAccount}
                style={{ 
                  alignSelf: 'flex-start',
                  background: 'rgba(255, 93, 115, 0.08)',
                  borderColor: 'rgba(255, 93, 115, 0.2)',
                  color: 'var(--color-accent)',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px'
                }}
              >
                {isDeletingAccount ? (
                  <Loader size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Delete Account Permanently</span>
                  </>
                )}
              </button>
            </div>
          </GlassCard>

        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
