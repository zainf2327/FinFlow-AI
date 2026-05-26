import React, { useState, useRef, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import GlassCard from './GlassCard';
import { Send, Bot, User, Sparkles } from 'lucide-react';

const AIAssistant = () => {
  const { balance, budgets, savingsGoals, transactions, categorySpending } = useFinance();
  const [messages, setMessages] = useState([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: "Hello! I'm FinFlow, your personal financial advisor. I can inspect your accounts, analyze your spending, and offer budget tips in real-time. Ask me anything or select a prompt below!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Predefined prompt responses based on dynamic context data
  const generateAIResponse = (text) => {
    const query = text.toLowerCase();
    
    // 1. Analyze Spending
    if (query.includes('analyze') || query.includes('spending') || query.includes('habit')) {
      const totalSpent = Object.values(categorySpending).reduce((a, b) => a + b, 0);
      
      // Find highest category
      let highestCat = '';
      let highestVal = 0;
      Object.keys(categorySpending).forEach(cat => {
        if (categorySpending[cat] > highestVal) {
          highestVal = categorySpending[cat];
          highestCat = cat;
        }
      });

      // Find over-budget categories
      const overBudgets = [];
      Object.keys(budgets).forEach(cat => {
        if ((categorySpending[cat] || 0) > budgets[cat]) {
          overBudgets.push(cat);
        }
      });

      let response = `This month, you have spent a total of **$${totalSpent.toLocaleString('en-US', { maximumFractionDigits: 2 })}**.\n\n`;
      if (highestCat) {
        response += `Your largest spending category is **${highestCat}** at **$${highestVal.toLocaleString('en-US', { maximumFractionDigits: 2 })}** (approx. ${((highestVal / (totalSpent || 1)) * 100).toFixed(0)}% of total).\n\n`;
      }
      
      if (overBudgets.length > 0) {
        response += `⚠️ **Alert:** You have exceeded your monthly budget limit in: ${overBudgets.map(c => `**${c}** (Spent $${categorySpending[c]} vs $${budgets[c]} limit)`).join(', ')}. I advise halting non-essential transactions in these sectors.`;
      } else {
        response += `✅ Great news! You are currently within your budget limits for all expense categories. Keep it up!`;
      }
      return response;
    }

    // 2. Savings Goals Projecting
    if (query.includes('savings') || query.includes('goal')) {
      const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current, 0);
      
      let goalsInfo = savingsGoals.map(g => {
        const pct = ((g.current / g.target) * 100).toFixed(0);
        return `• **${g.name}**: $${g.current.toLocaleString()} saved of $${g.target.toLocaleString()} (${pct}%)`;
      }).join('\n');

      return `You have saved a total of **$${totalSaved.toLocaleString()}** across your goals:\n\n${goalsInfo}\n\nTo speed up your progress, you can contribute cash directly using the "Add Funds" button on the Savings card!`;
    }

    // 3. Budget optimization advice
    if (query.includes('optimize') || query.includes('budget') || query.includes('tip')) {
      const totalSpent = Object.values(categorySpending).reduce((a, b) => a + b, 0);
      const diningSpent = categorySpending.Dining || 0;
      const entertainmentSpent = categorySpending.Entertainment || 0;

      let tips = [];
      if (diningSpent > 150) {
        tips.push(`• **Dining Out**: You've spent $${diningSpent.toFixed(0)} on dining. Reducing meals out by 20% would save you roughly $${(diningSpent * 0.2).toFixed(0)} this month.`);
      }
      if (entertainmentSpent > 100) {
        tips.push(`• **Entertainment**: Streaming or gaming expenditures are at $${entertainmentSpent.toFixed(0)}. Audit unused subscriptions to free up extra cash.`);
      }
      if (balance > 5000) {
        tips.push(`• **Cash Idle**: You have $${balance.toLocaleString()} in liquid cash. Consider allocating $1,000 to your highest savings goals or into index funds.`);
      }
      
      if (tips.length === 0) {
        tips.push(`• Budget looks incredibly tight and optimized. Ensure your savings rate remains above 15% of your income.`);
      }

      return `Here are personalized recommendations based on your ledger:\n\n${tips.join('\n\n')}`;
    }

    // 4. Check Balance
    if (query.includes('balance') || query.includes('net worth') || query.includes('how much money')) {
      const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current, 0);
      return `Your liquid cash balance is **$${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}**.\n\nCombined with your goal accounts ($${totalSaved.toLocaleString()}), your total tracked net assets are **$${(balance + totalSaved).toLocaleString('en-US', { minimumFractionDigits: 2 })}**.`;
    }

    // 5. Help / Fallback
    return `I can assist you better with these specific requests:
    
• Ask *"Analyze spending"* to audit your budgets.
• Ask *"Savings progress"* to check on your targets.
• Ask *"Suggest budget optimizations"* for personal tips.
• Ask *"What is my balance?"* to inspect your accounts.

Tell me what you'd like to analyze!`;
  };

  const handleSend = (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Append User Message
    const userMsg = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiText = generateAIResponse(text);
      const aiMsg = {
        id: `msg-${Date.now()}-ai`,
        sender: 'assistant',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 850);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const smartPrompts = [
    { label: '📊 Analyze Spending', query: 'Analyze my spending habits' },
    { label: '🛡️ Savings Checkup', query: 'How are my savings goals looking?' },
    { label: '💡 Optimize Budgets', query: 'Suggest budget optimizations' }
  ];

  return (
    <GlassCard 
      title="FinFlow AI Assistant" 
      style={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        minHeight: '450px'
      }}
    >
      {/* Scrollable Messages Section */}
      <div 
        className="chat-messages"
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingRight: '6px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '16px',
          maxHeight: '380px'
        }}
      >
        {messages.map((msg) => {
          const isAI = msg.sender === 'assistant';
          return (
            <div 
              key={msg.id}
              style={{
                display: 'flex',
                gap: '8px',
                flexDirection: isAI ? 'row' : 'row-reverse',
                alignItems: 'flex-start',
                alignSelf: isAI ? 'flex-start' : 'flex-end',
                maxWidth: '85%'
              }}
            >
              {/* Avatar Bubble */}
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isAI 
                  ? 'linear-gradient(135deg, var(--color-primary) 0%, #7b2cbf 100%)' 
                  : 'linear-gradient(135deg, var(--color-secondary) 0%, #00bbf9 100%)',
                color: isAI ? '#fff' : '#06070c',
                flexShrink: 0
              }}>
                {isAI ? <Bot size={14} /> : <User size={14} />}
              </div>

              {/* Message text bubble */}
              <div style={{
                background: isAI ? 'rgba(255,255,255,0.03)' : 'rgba(157, 78, 221, 0.15)',
                border: isAI ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(157, 78, 221, 0.25)',
                padding: '10px 14px',
                borderRadius: '12px',
                borderTopLeftRadius: isAI ? '2px' : '12px',
                borderTopRightRadius: isAI ? '12px' : '2px',
                boxShadow: isAI ? 'none' : '0 0 10px rgba(157,78,221,0.1)'
              }}>
                <p style={{ 
                  fontSize: '0.82rem', 
                  margin: 0, 
                  whiteSpace: 'pre-wrap', 
                  lineHeight: '1.4',
                  color: '#fff' 
                }}>
                  {/* Format bold tags inside text block */}
                  {msg.text.split('**').map((part, index) => 
                    index % 2 === 1 ? <strong key={index} style={{ color: isAI ? 'var(--color-secondary)' : '#fff' }}>{part}</strong> : part
                  )}
                </p>
                <span style={{ 
                  display: 'block', 
                  fontSize: '0.65rem', 
                  color: 'var(--text-dim)', 
                  textAlign: 'right', 
                  marginTop: '4px' 
                }}>
                  {msg.time}
                </span>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', alignSelf: 'flex-start' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary) 0%, #7b2cbf 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Bot size={14} />
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              padding: '10px 16px',
              borderRadius: '12px',
              borderTopLeftRadius: '2px',
              display: 'flex',
              gap: '4px'
            }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)', animation: 'pulseGlow 1s infinite' }} />
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)', animation: 'pulseGlow 1s infinite 0.2s' }} />
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-primary)', animation: 'pulseGlow 1s infinite 0.4s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Container */}
      <div style={{ 
        display: 'flex', 
        gap: '6px', 
        marginBottom: '10px', 
        flexWrap: 'wrap' 
      }}>
        {smartPrompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => handleSend(prompt.query)}
            disabled={isTyping}
            className="btn btn-secondary"
            style={{ 
              padding: '6px 10px', 
              fontSize: '0.72rem', 
              borderRadius: '20px',
              borderColor: 'rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Sparkles size={11} style={{ color: 'var(--color-primary)' }} />
            {prompt.label}
          </button>
        ))}
      </div>

      {/* Input panel form */}
      <div className="glow-border-purple" style={{ 
        display: 'flex', 
        alignItems: 'center',
        border: '1px solid var(--panel-border)',
        borderRadius: 'var(--border-radius-sm)',
        background: 'rgba(0,0,0,0.2)'
      }}>
        <input
          type="text"
          placeholder="Ask FinFlow about your finances..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isTyping}
          style={{ 
            flex: 1, 
            background: 'transparent', 
            border: 'none', 
            padding: '12px',
            boxShadow: 'none'
          }}
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputValue.trim() || isTyping}
          style={{
            background: 'none',
            border: 'none',
            color: inputValue.trim() && !isTyping ? 'var(--color-primary)' : 'var(--text-dim)',
            padding: '10px 14px',
            cursor: inputValue.trim() && !isTyping ? 'pointer' : 'default',
            display: 'flex'
          }}
        >
          <Send size={16} />
        </button>
      </div>
    </GlassCard>
  );
};

export default AIAssistant;
