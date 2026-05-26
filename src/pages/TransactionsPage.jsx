import React from 'react';
import TransactionList from '../components/TransactionList';
import { Receipt } from 'lucide-react';

const TransactionsPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, rgba(157, 78, 221, 0.25), rgba(0, 245, 212, 0.15))',
          border: '1px solid rgba(157, 78, 221, 0.25)',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Receipt size={18} color="var(--color-primary)" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-heading)' }}>
            Transaction Ledger
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            View and search all of your income/expense transactions, upload and extract receipts with Gemini AI.
          </p>
        </div>
      </div>

      {/* Full screen TransactionList */}
      <div>
        <TransactionList />
      </div>
    </div>
  );
};

export default TransactionsPage;
