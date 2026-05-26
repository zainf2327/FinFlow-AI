import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { 
  Search, 
  Filter, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  X, 
  Image, 
  Upload, 
  Sparkles, 
  Loader, 
  AlertCircle 
} from 'lucide-react';

import { supabase } from '../supabaseClient';

const CATEGORY_TAG_COLORS = {
  Salary: 'rgba(56, 176, 0, 0.12)',
  Investment: 'rgba(0, 245, 212, 0.12)',
  Housing: 'rgba(0, 245, 212, 0.12)',
  Groceries: 'rgba(56, 176, 0, 0.12)',
  Utilities: 'rgba(0, 187, 249, 0.12)',
  Dining: 'rgba(157, 78, 221, 0.12)',
  Entertainment: 'rgba(247, 37, 133, 0.12)',
  Transport: 'rgba(247, 127, 0, 0.12)',
  Other: 'rgba(156, 163, 175, 0.12)'
};

const CATEGORY_TEXT_COLORS = {
  Salary: '#38b000',
  Investment: '#00f5d4',
  Housing: '#00f5d4',
  Groceries: '#38b000',
  Utilities: '#00bbf9',
  Dining: '#9d4edd',
  Entertainment: '#f72585',
  Transport: '#f77f00',
  Other: '#9ca3af'
};

const TransactionList = ({ limit }) => {
  const { transactions, addTransaction, session } = useFinance();
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  
  // Add Transaction Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState('manual'); // 'manual' or 'scan'
  
  // Manual form inputs
  const [newTxMerchant, setNewTxMerchant] = useState('');
  const [newTxCategory, setNewTxCategory] = useState('Groceries');
  const [newTxAmount, setNewTxAmount] = useState('');
  const [newTxType, setNewTxType] = useState('expense');
  const [newTxDate, setNewTxDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptUrl, setReceiptUrl] = useState('');

  // Receipt Scan States
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  // Derived filter categories
  const categories = useMemo(() => {
    return ['All', 'Salary', 'Investment', 'Housing', 'Groceries', 'Utilities', 'Dining', 'Entertainment', 'Transport', 'Other'];
  }, []);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    let list = transactions.filter(tx => {
      const matchesSearch = tx.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            tx.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'All' || tx.category === categoryFilter;
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      
      return matchesSearch && matchesCategory && matchesType;
    });

    if (limit) {
      return list.slice(0, limit);
    }
    return list;
  }, [transactions, searchTerm, categoryFilter, typeFilter, limit]);

  // Compress image to max 800px, JPEG 0.75 quality — called only at scan time
  const compressImage = (dataUrl) => new Promise((resolve) => {
    const img = new window.Image(); // use window.Image to avoid conflict with lucide-react Image import
    img.onload = () => {
      const MAX = 800;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round(height * MAX / width); width = MAX; }
        else { width = Math.round(width * MAX / height); height = MAX; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => resolve(dataUrl); // fallback to original on error
    img.src = dataUrl;
  });

  // File selection — sync, instant preview using original file
  const handleReceiptSelect = (file) => {
    setReceiptFile(file);
    setScanError('');
    const reader = new FileReader();
    reader.onloadend = () => setReceiptPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScanReceipt = async () => {
    if (!receiptFile || !session) return;
    setIsScanning(true);
    setScanError('');

    try {
      const accessToken = session.access_token;

      // Compress at scan time, then strip data URL prefix for Gemini
      const compressedDataUrl = await compressImage(receiptPreview);
      const pureBase64 = compressedDataUrl.replace(/^data:image\/[a-z+]+;base64,/i, '');

      const { data, error: functionError } = await supabase.functions.invoke('scan-receipt', {
        body: {
          imageBase64: pureBase64,  // pure base64, no data URL prefix
          mimeType: 'image/jpeg'    // always JPEG after compression
        },
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (functionError) throw new Error(functionError.message || 'Edge function error');
      if (!data || !data.success) {
        throw new Error(data?.error || 'Failed to scan receipt');
      }

      const extracted = data.data;

      // Populate form fields and switch back to manual tab for review
      setNewTxMerchant(extracted.merchant);
      setNewTxAmount(extracted.amount > 0 ? extracted.amount.toString() : '');
      setNewTxDate(extracted.date);
      setNewTxCategory(extracted.category);
      setNewTxType('expense');
      setActiveModalTab('manual');

    } catch (err) {
      console.error('Scan error:', err);
      setScanError(err.message || 'Failed to scan receipt. Please enter details manually.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTxMerchant || !newTxAmount) return;
    
    addTransaction({
      merchant: newTxMerchant,
      category: newTxCategory,
      amount: parseFloat(newTxAmount),
      type: newTxType,
      date: newTxDate,
      receipt_url: receiptUrl
    });

    // Reset Form & Close Modal
    setNewTxMerchant('');
    setNewTxCategory('Groceries');
    setNewTxAmount('');
    setNewTxType('expense');
    setNewTxDate(new Date().toISOString().split('T')[0]);
    setReceiptUrl('');
    setReceiptFile(null);
    setReceiptPreview(null);
    setIsModalOpen(false);
  };

  const openModal = () => {
    setActiveModalTab('manual');
    setIsModalOpen(true);
  };

  return (
    <GlassCard 
      title={limit ? "Recent Activity" : "Transaction Ledger"} 
      headerAction={
        <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={openModal}>
          <Plus size={16} /> Add Transaction
        </button>
      }
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      {/* Filtering Toolbar */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '16px',
        flexWrap: 'wrap'
      }}>
        {/* Search */}
        <div className="glow-border-purple" style={{ 
          flex: '1 1 200px', 
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          border: '1px solid var(--panel-border)',
          borderRadius: 'var(--border-radius-sm)',
          background: 'rgba(0,0,0,0.2)'
        }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-dim)' }} />
          <input 
            type="text" 
            placeholder="Search merchant or category..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              background: 'transparent', 
              border: 'none', 
              paddingLeft: '38px',
              paddingRight: '12px',
              boxShadow: 'none'
            }}
          />
        </div>

        {/* Category Filter */}
        <div style={{ flex: '1 1 120px' }}>
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ width: '100%', cursor: 'pointer' }}
          >
            <option value="All">All Categories</option>
            {categories.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Type Filter */}
        <div style={{ flex: '1 1 100px' }}>
          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ width: '100%', cursor: 'pointer' }}
          >
            <option value="All">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </div>
      </div>

      {/* Transaction List Container */}
      <div style={{
        flex: 1,
        maxHeight: limit ? '350px' : '600px',
        overflowY: 'auto',
        paddingRight: '4px'
      }}>
        {filteredTransactions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const Icon = isIncome ? ArrowUpRight : ArrowDownLeft;
              const accentColor = isIncome ? 'var(--color-success)' : 'var(--color-accent)';
              const bgPill = CATEGORY_TAG_COLORS[tx.category] || 'rgba(255,255,255,0.05)';
              const textPill = CATEGORY_TEXT_COLORS[tx.category] || 'var(--text-muted)';
              
              return (
                <div 
                  key={tx.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: 'var(--border-radius-sm)',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.03)',
                    transition: 'var(--transition-fast)',
                    cursor: 'default'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Direction Icon */}
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isIncome ? 'rgba(56, 176, 0, 0.1)' : 'rgba(255, 93, 115, 0.1)',
                      color: accentColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={16} />
                    </div>

                    {/* Merchant & Info */}
                    <div>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {tx.merchant}
                        
                        {/* Receipt Icon */}
                        {tx.receipt_url && (
                          <a 
                            href={tx.receipt_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '3px',
                              fontSize: '0.65rem', 
                              color: 'var(--color-secondary)',
                              textDecoration: 'none',
                              border: '1px solid rgba(0, 245, 212, 0.2)',
                              padding: '1px 6px',
                              borderRadius: '4px',
                              background: 'rgba(0, 245, 212, 0.05)',
                              transition: 'all 0.2s ease',
                              fontWeight: 500
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 245, 212, 0.15)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0, 245, 212, 0.05)'}
                            title="View Scanned Receipt Image"
                          >
                            <Image size={10} />
                            Receipt
                          </a>
                        )}
                      </h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                          {tx.date}
                        </span>
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '12px',
                          background: bgPill,
                          color: textPill
                        }}>
                          {tx.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Amount */}
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: accentColor
                    }}>
                      {isIncome ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px 0',
            color: 'var(--text-dim)',
            fontSize: '0.85rem'
          }}>
            No matching transactions found.
          </div>
        )}
      </div>

      {/* View All Transactions Link for Dashboard limit */}
      {limit && transactions.length > limit && (
        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <NavLink 
            to="/transactions" 
            style={{ 
              fontSize: '0.8rem', 
              color: 'var(--color-primary)', 
              textDecoration: 'none', 
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
            className="hover-glow-text"
          >
            View All Transactions &rarr;
          </NavLink>
        </div>
      )}

      {/* Add Transaction Dialog Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 600 }}>Create Transaction</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div style={{
              display: 'flex',
              background: 'rgba(0,0,0,0.25)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '4px',
              marginBottom: '16px',
              border: '1px solid var(--panel-border)'
            }}>
              <button
                type="button"
                onClick={() => setActiveModalTab('manual')}
                style={{
                  flex: 1,
                  background: activeModalTab === 'manual' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
                  border: 'none',
                  borderRadius: '6px',
                  color: activeModalTab === 'manual' ? '#fff' : 'var(--text-muted)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  padding: '8px',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)'
                }}
              >
                Manual Entry
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('scan')}
                style={{
                  flex: 1,
                  background: activeModalTab === 'scan' ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
                  border: 'none',
                  borderRadius: '6px',
                  color: activeModalTab === 'scan' ? '#fff' : 'var(--text-muted)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  padding: '8px',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)'
                }}
              >
                Scan Receipt ✨
              </button>
            </div>
            
            {activeModalTab === 'manual' ? (
              <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Type Select */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="button" 
                    onClick={() => setNewTxType('expense')}
                    className="btn"
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center',
                      background: newTxType === 'expense' ? 'rgba(255, 93, 115, 0.2)' : 'transparent',
                      borderColor: newTxType === 'expense' ? 'var(--color-accent)' : 'rgba(255,255,255,0.08)',
                      color: newTxType === 'expense' ? 'var(--color-accent)' : 'var(--text-muted)'
                    }}
                  >
                    Expense
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setNewTxType('income')}
                    className="btn"
                    style={{ 
                      flex: 1, 
                      justifyContent: 'center',
                      background: newTxType === 'income' ? 'rgba(56, 176, 0, 0.2)' : 'transparent',
                      borderColor: newTxType === 'income' ? 'var(--color-success)' : 'rgba(255,255,255,0.08)',
                      color: newTxType === 'income' ? 'var(--color-success)' : 'var(--text-muted)'
                    }}
                  >
                    Income
                  </button>
                </div>

                {/* Merchant Input */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Merchant / Payee</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Starbuck's, Amazon, Salary" 
                    value={newTxMerchant}
                    onChange={(e) => setNewTxMerchant(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  {/* Category Select */}
                  <div style={{ display: 'flex', flex: 1, flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Category</label>
                    <select 
                      value={newTxCategory}
                      onChange={(e) => setNewTxCategory(e.target.value)}
                    >
                      {newTxType === 'income' ? (
                        <>
                          <option value="Salary">Salary</option>
                          <option value="Investment">Investment</option>
                          <option value="Other">Other</option>
                        </>
                      ) : (
                        <>
                          <option value="Housing">Housing</option>
                          <option value="Groceries">Groceries</option>
                          <option value="Utilities">Utilities</option>
                          <option value="Dining">Dining</option>
                          <option value="Entertainment">Entertainment</option>
                          <option value="Transport">Transport</option>
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Amount Input */}
                  <div style={{ display: 'flex', flex: 1, flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount ($)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00" 
                      value={newTxAmount}
                      onChange={(e) => setNewTxAmount(e.target.value)}
                      required
                      min="0.01"
                    />
                  </div>
                </div>

                {/* Date Input */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date</label>
                  <input 
                    type="date" 
                    value={newTxDate}
                    onChange={(e) => setNewTxDate(e.target.value)}
                    required
                  />
                </div>

                {/* Receipt URL Preview if scanned */}
                {receiptUrl && (
                  <div style={{
                    fontSize: '0.75rem',
                    background: 'rgba(0, 245, 212, 0.05)',
                    border: '1px solid rgba(0, 245, 212, 0.2)',
                    padding: '8px 12px',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--color-secondary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>Receipt Scanned & Linked!</span>
                    <a href={receiptUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}>
                      View file <ArrowUpRight size={12} />
                    </a>
                  </div>
                )}

                {/* Submit Buttons */}
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="btn btn-secondary" 
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Add Transaction
                  </button>
                </div>

              </form>
            ) : (
              /* Scan Tab View */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div 
                  style={{
                    border: '2px dashed rgba(255,255,255,0.15)',
                    borderRadius: 'var(--border-radius-lg)',
                    padding: '30px 20px',
                    textAlign: 'center',
                    background: 'rgba(0,0,0,0.15)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                  }}
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
                  onDragLeave={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                    const file = e.dataTransfer.files[0];
                    if (file) handleReceiptSelect(file);
                  }}
                  onClick={() => document.getElementById('receipt-file-input').click()}
                >
                  <input 
                    type="file" 
                    id="receipt-file-input"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) handleReceiptSelect(file);
                    }}
                    style={{ display: 'none' }}
                  />
                  
                  {receiptPreview ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={receiptPreview} 
                        alt="Receipt Preview" 
                        style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} 
                      />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {receiptFile?.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReceiptFile(null);
                          setReceiptPreview(null);
                        }}
                        style={{
                          background: 'rgba(255, 93, 115, 0.1)',
                          border: '1px solid rgba(255, 93, 115, 0.2)',
                          color: 'var(--color-accent)',
                          fontSize: '0.75rem',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <Upload size={32} style={{ color: 'var(--color-primary)' }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>Drag & drop receipt image here</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Click to browse file (PNG, JPG, JPEG)</span>
                    </div>
                  )}
                </div>

                {scanError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'rgba(255, 93, 115, 0.08)',
                    border: '1px solid var(--color-accent)',
                    padding: '8px 12px',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--color-accent)',
                    fontSize: '0.75rem'
                  }}>
                    <AlertCircle size={14} />
                    <span>{scanError}</span>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="btn btn-secondary" 
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={handleScanReceipt}
                    className="btn btn-primary" 
                    disabled={!receiptFile || isScanning}
                    style={{ flex: 1, justifyContent: 'center', gap: '8px' }}
                  >
                    {isScanning ? (
                      <>
                        <Loader size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                        <span>AI Parsing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Extract with AI ✨</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
};

export default TransactionList;
