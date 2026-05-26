import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Sparkles, Mail, Lock, User, AlertCircle, Loader } from 'lucide-react';

const Auth = () => {
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' or 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    if (!email || !password) {
      setMessage({ type: 'error', text: 'Please fill in all credentials.' });
      setIsLoading(false);
      return;
    }

    try {
      if (activeTab === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Login successful! Syncing dashboard...' });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: username || email.split('@')[0],
              full_name: fullName || email.split('@')[0]
            }
          }
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Registration successful! Check your email inbox or log in.' });
        // Auto-switch to signin after registration
        setTimeout(() => setActiveTab('signin'), 1500);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Authentication failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Google authentication failed.' });
      setIsLoading(false);
    }
  };


  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'radial-gradient(circle at 50% 0%, #161a36 0%, #0d0f20 40%, #05060d 100%)'
    }}>
      <div 
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '30px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(157, 78, 221, 0.25)',
          animation: 'slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
          position: 'relative'
        }}
      >
        {/* Glow accent */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, var(--color-primary), var(--color-secondary), transparent)'
        }} />

        {/* Brand logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginBottom: '28px' }}>
          <img 
            src="/logo.png" 
            alt="FinFlow AI Logo" 
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              objectFit: 'contain',
              boxShadow: '0 0 20px var(--color-primary-glow)'
            }}
          />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, background: 'linear-gradient(135deg, #fff 40%, #9ca3af 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em', marginTop: '6px' }}>
            FinFlow AI 
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI-driven wealth intelligence dashboard</p>
        </div>

        {/* Auth Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(0,0,0,0.25)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '4px',
          marginBottom: '20px',
          border: '1px solid var(--panel-border)'
        }}>
          <button
            onClick={() => { setActiveTab('signin'); setMessage({type:'',text:''}); }}
            style={{
              flex: 1,
              background: activeTab === 'signin' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: activeTab === 'signin' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 600,
              padding: '8px',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => { setActiveTab('signup'); setMessage({type:'',text:''}); }}
            style={{
              flex: 1,
              background: activeTab === 'signup' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: activeTab === 'signup' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 600,
              padding: '8px',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: message.type === 'error' ? 'rgba(255, 93, 115, 0.08)' : 'rgba(56, 176, 0, 0.08)',
            border: `1px solid ${message.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)'}`,
            padding: '10px 14px',
            borderRadius: 'var(--border-radius-sm)',
            color: message.type === 'error' ? 'var(--color-accent)' : 'var(--color-success)',
            fontSize: '0.8rem',
            marginBottom: '16px'
          }}>
            {message.type === 'error' ? <AlertCircle size={16} /> : <Sparkles size={16} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {activeTab === 'signup' && (
            <>
              {/* Full Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Full Name</label>
                <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.25)', position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
                  <input 
                    type="text" 
                    placeholder="John Doe" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '38px', boxShadow: 'none' }}
                  />
                </div>
              </div>

              {/* Username */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Username</label>
                <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.25)', position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
                  <input 
                    type="text" 
                    placeholder="johndoe12" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '38px', boxShadow: 'none' }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Email Address</label>
            <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.25)', position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
              <input 
                type="email" 
                placeholder="name@domain.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '38px', boxShadow: 'none' }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Password</label>
            <div className="glow-border-purple" style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--panel-border)', borderRadius: 'var(--border-radius-sm)', background: 'rgba(0,0,0,0.25)', position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: '100%', background: 'transparent', border: 'none', paddingLeft: '38px', boxShadow: 'none' }}
              />
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={isLoading}
            style={{ 
              justifyContent: 'center', 
              marginTop: '10px', 
              padding: '12px', 
              fontSize: '0.95rem',
              boxShadow: '0 4px 20px rgba(157, 78, 221, 0.35)'
            }}
          >
            {isLoading ? <Loader size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> : (activeTab === 'signin' ? 'Sign In' : 'Create Account')}
          </button>

        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-dim)' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
          <span style={{ padding: '0 10px', fontSize: '0.75rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
        </div>

        <button 
          onClick={handleGoogleSignIn}
          className="btn btn-secondary"
          disabled={isLoading}
          style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.9rem', gap: '10px' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>


        {/* Footer info */}
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '20px' }}>
          By continuing, you agree to secure end-to-end data encryption.
        </p>
      </div>
    </div>
  );
};

export default Auth;
