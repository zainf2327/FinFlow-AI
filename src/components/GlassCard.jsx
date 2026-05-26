import React from 'react';

const GlassCard = ({ 
  children, 
  className = '', 
  interactive = false, 
  title, 
  headerAction,
  ...props 
}) => {
  return (
    <div 
      className={`glass-panel ${interactive ? 'interactive' : ''} ${className}`}
      style={{ padding: '20px' }}
      {...props}
    >
      {(title || headerAction) && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '16px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          paddingBottom: '12px'
        }}>
          {title && (
            <h3 style={{ 
              fontSize: '1.15rem', 
              fontWeight: 600, 
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {title}
            </h3>
          )}
          {headerAction && (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {headerAction}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default GlassCard;
