import React, { createContext, useState, useContext, useMemo, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const FinanceContext = createContext();

export const useFinance = () => useContext(FinanceContext);

export const FinanceProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Live accounts state
  const [balance, setBalance] = useState(0);
  const [budgets, setBudgets] = useState({
    Housing: 1800,
    Groceries: 550,
    Utilities: 350,
    Dining: 450,
    Entertainment: 400,
    Transport: 250,
    Other: 200
  });
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [profile, setProfile] = useState(null);

  // Seeding default mock datasets for new users
  const seedNewUser = async (userId) => {
    try {
      console.log("Seeding budgets...");
      const defaultBudgets = [
        { user_id: userId, category: 'Housing', limit_amount: 1800 },
        { user_id: userId, category: 'Groceries', limit_amount: 550 },
        { user_id: userId, category: 'Utilities', limit_amount: 350 },
        { user_id: userId, category: 'Dining', limit_amount: 450 },
        { user_id: userId, category: 'Entertainment', limit_amount: 400 },
        { user_id: userId, category: 'Transport', limit_amount: 250 },
        { user_id: userId, category: 'Other', limit_amount: 200 }
      ];
      const { error: bError } = await supabase.from('budgets').insert(defaultBudgets);
      if (bError) throw bError;

      console.log("Seeding savings goals...");
      const defaultGoals = [
        { user_id: userId, name: 'Tesla Model Y', target: 55000, current: 28400, deadline: '2027-06-30', icon: 'Car' },
        { user_id: userId, name: 'Emergency Fund', target: 15000, current: 12000, deadline: '2026-12-31', icon: 'Shield' },
        { user_id: userId, name: 'Tokyo Trip 2026', target: 6000, current: 4200, deadline: '2026-10-15', icon: 'Plane' },
        { user_id: userId, name: 'Home Down Payment', target: 100000, current: 35000, deadline: '2029-01-01', icon: 'Home' }
      ];
      const { error: gError } = await supabase.from('savings_goals').insert(defaultGoals);
      if (gError) throw gError;

      console.log("Seeding transactions...");
      const defaultTxs = [
        { user_id: userId, date: '2026-05-20', merchant: 'Salary Corp', category: 'Salary', amount: 6200.00, type: 'income' },
        { user_id: userId, date: '2026-05-18', merchant: 'FinFlow Housing', category: 'Housing', amount: 1500.00, type: 'expense' },
        { user_id: userId, date: '2026-05-17', merchant: 'Whole Foods', category: 'Groceries', amount: 185.30, type: 'expense' },
        { user_id: userId, date: '2026-05-16', merchant: 'Cyberpower Utilities', category: 'Utilities', amount: 142.10, type: 'expense' },
        { user_id: userId, date: '2026-05-15', merchant: 'Sushi Zen', category: 'Dining', amount: 110.50, type: 'expense' },
        { user_id: userId, date: '2026-05-12', merchant: 'Steam Games', category: 'Entertainment', amount: 59.99, type: 'expense' },
        { user_id: userId, date: '2026-05-10', merchant: 'Gas Station Corp', category: 'Transport', amount: 45.00, type: 'expense' },
        { user_id: userId, date: '2026-05-08', merchant: 'Freelance Design', category: 'Investment', amount: 850.00, type: 'income' },
        { user_id: userId, date: '2026-05-05', merchant: 'Target', category: 'Other', amount: 95.20, type: 'expense' },
        { user_id: userId, date: '2026-05-04', merchant: 'Whole Foods', category: 'Groceries', amount: 120.40, type: 'expense' },
        { user_id: userId, date: '2026-05-02', merchant: 'Netflix Subscription', category: 'Entertainment', amount: 15.99, type: 'expense' },
        { user_id: userId, date: '2026-05-01', merchant: 'Local Bistro', category: 'Dining', amount: 75.00, type: 'expense' }
      ];
      const { error: tError } = await supabase.from('transactions').insert(defaultTxs);
      if (tError) throw tError;

      // Re-fetch now that database is hydrated
      await fetchUserData(userId);
    } catch (error) {
      console.error("Error seeding new user details:", error.message);
    }
  };

  const fetchUserData = async (userId) => {
    try {
      // 0. Fetch profile
      const { data: prof, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profError) {
        console.error("Error fetching profile:", profError.message);
      } else {
        setProfile(prof);
      }

      // 1. Fetch transactions
      const { data: txs, error: txError } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (txError) throw txError;

      // 2. Fetch budgets
      const { data: budg, error: budgError } = await supabase
        .from('budgets')
        .select('*');

      if (budgError) throw budgError;

      // 3. Fetch goals
      const { data: goals, error: goalsError } = await supabase
        .from('savings_goals')
        .select('*')
        .order('name');

      if (goalsError) throw goalsError;

      // If database is completely empty (no transactions AND no goals), run onboarding seeding
      if (txs.length === 0 && goals.length === 0) {
        console.log("New user registered. Initializing mock assets data tables...");
        await seedNewUser(userId);
        return;
      }

      // Sync budgets map
      if (budg && budg.length > 0) {
        const budgetMap = {
          Housing: 1800,
          Groceries: 550,
          Utilities: 350,
          Dining: 450,
          Entertainment: 400,
          Transport: 250,
          Other: 200
        };
        budg.forEach(b => {
          budgetMap[b.category] = parseFloat(b.limit_amount);
        });
        setBudgets(budgetMap);
      }

      // Sync savings goals
      if (goals) {
        setSavingsGoals(goals.map(g => ({
          id: g.id,
          name: g.name,
          target: parseFloat(g.target),
          current: parseFloat(g.current),
          deadline: g.deadline,
          icon: g.icon
        })));
      }

      // Sync transactions & calculate dynamic checking balance
      if (txs) {
        setTransactions(txs.map(t => ({
          id: t.id,
          date: t.date,
          merchant: t.merchant,
          category: t.category,
          amount: parseFloat(t.amount),
          type: t.type,
          receipt_url: t.receipt_url
        })));

        // Compute current checking cash: Base checkings balance is seeded at $10k
        let computedBalance = 10000;
        txs.forEach(t => {
          const amt = parseFloat(t.amount);
          if (t.type === 'income') {
            computedBalance += amt;
          } else {
            computedBalance -= amt;
          }
        });
        setBalance(parseFloat(computedBalance.toFixed(2)));
      }

    } catch (error) {
      console.error("Error loading profile dataset from Supabase:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchUserData(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // 2. Setup auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchUserData(session.user.id);
      } else {
        // Reset states on Sign Out
        setProfile(null);
        setBalance(0);
        setTransactions([]);
        setSavingsGoals([]);
        setBudgets({
          Housing: 1800,
          Groceries: 550,
          Utilities: 350,
          Dining: 450,
          Entertainment: 400,
          Transport: 250,
          Other: 200
        });
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Compute live aggregations for Recharts
  const historicalData = [
    { name: 'Jan', income: 5500, expenses: 3200, savings: 800 },
    { name: 'Feb', income: 5500, expenses: 3800, savings: 600 },
    { name: 'Mar', income: 6800, expenses: 4100, savings: 1200 },
    { name: 'Apr', income: 6000, expenses: 3500, savings: 1000 }
  ];

  const currentMonthData = useMemo(() => {
    let income = 0;
    let expenses = 0;
    
    transactions.forEach(tx => {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expenses += tx.amount;
      }
    });

    const savings = savingsGoals.reduce((sum, g) => sum + (g.current * 0.02), 0);

    return {
      name: 'May',
      income: parseFloat(income.toFixed(2)),
      expenses: parseFloat(expenses.toFixed(2)),
      savings: parseFloat(savings.toFixed(2))
    };
  }, [transactions, savingsGoals]);

  const monthlyHistory = useMemo(() => {
    return [...historicalData, currentMonthData];
  }, [currentMonthData]);

  const categorySpending = useMemo(() => {
    const spending = {
      Housing: 0,
      Groceries: 0,
      Utilities: 0,
      Dining: 0,
      Entertainment: 0,
      Transport: 0,
      Other: 0
    };

    transactions.forEach(tx => {
      if (tx.type === 'expense') {
        const cat = tx.category;
        if (spending[cat] !== undefined) {
          spending[cat] += tx.amount;
        } else {
          spending.Other += tx.amount;
        }
      }
    });

    Object.keys(spending).forEach(key => {
      spending[key] = parseFloat(spending[key].toFixed(2));
    });

    return spending;
  }, [transactions]);

  // Core mutations writing directly to Database
  const addTransaction = async (newTx) => {
    if (!session) return;
    const userId = session.user.id;

    const txData = {
      user_id: userId,
      date: newTx.date,
      merchant: newTx.merchant,
      category: newTx.category,
      amount: parseFloat(newTx.amount),
      type: newTx.type,
      receipt_url: newTx.receipt_url
    };

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert(txData)
        .select()
        .single();

      if (error) throw error;

      // Update local state reactively
      const mappedTx = {
        id: data.id,
        date: data.date,
        merchant: data.merchant,
        category: data.category,
        amount: parseFloat(data.amount),
        type: data.type,
        receipt_url: data.receipt_url
      };

      setTransactions(prev => [mappedTx, ...prev]);

      if (mappedTx.type === 'income') {
        setBalance(prev => parseFloat((prev + mappedTx.amount).toFixed(2)));
      } else {
        setBalance(prev => parseFloat((prev - mappedTx.amount).toFixed(2)));
      }
    } catch (error) {
      console.error("Error writing transaction to database:", error.message);
    }
  };

  const addSavingsContribution = async (goalId, amount) => {
    if (!session) return false;
    const contribution = parseFloat(amount);
    if (isNaN(contribution) || contribution <= 0 || balance < contribution) {
      return false;
    }

    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return false;

    const newCurrent = parseFloat((goal.current + contribution).toFixed(2));

    try {
      const { error: goalError } = await supabase
        .from('savings_goals')
        .update({ current: newCurrent })
        .eq('id', goalId);

      if (goalError) throw goalError;

      // Update local state
      setSavingsGoals(prev => prev.map(g => {
        if (g.id === goalId) {
          return { ...g, current: newCurrent };
        }
        return g;
      }));

      // Register transfer transaction
      await addTransaction({
        date: new Date().toISOString().split('T')[0],
        merchant: `Savings Goal: ${goal.name}`,
        category: 'Other',
        amount: contribution,
        type: 'expense'
      });

      return true;
    } catch (error) {
      console.error("Error saving contribution in database:", error.message);
      return false;
    }
  };

  const updateBudget = async (category, limit) => {
    if (!session) return;
    const userId = session.user.id;
    const limitVal = parseFloat(limit);

    try {
      const { error } = await supabase
        .from('budgets')
        .upsert({
          user_id: userId,
          category,
          limit_amount: limitVal
        }, { onConflict: 'user_id, category' });

      if (error) throw error;

      setBudgets(prev => ({
        ...prev,
        [category]: limitVal
      }));
    } catch (error) {
      console.error("Error saving budget configuration:", error.message);
    }
  };

  const totalSavings = useMemo(() => {
    return savingsGoals.reduce((sum, goal) => sum + goal.current, 0);
  }, [savingsGoals]);

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      console.error("Sign Out error:", err.message);
    }
  };

  const updateProfile = async (updates) => {
    if (!session) return { success: false, error: 'No active session' };
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', session.user.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(data);
      return { success: true, data };
    } catch (error) {
      console.error("Error updating profile:", error.message);
      return { success: false, error: error.message };
    }
  };

  const deleteAccount = async () => {
    if (!session) return { success: false, error: 'No active session' };
    try {
      const { error } = await supabase.rpc('delete_own_user');
      if (error) throw error;
      await signOut();
      return { success: true };
    } catch (error) {
      console.error("Error deleting account:", error.message);
      return { success: false, error: error.message };
    }
  };


  return (
    <FinanceContext.Provider value={{
      session,
      loading,
      balance,
      budgets,
      savingsGoals,
      transactions,
      monthlyHistory,
      categorySpending,
      totalSavings,
      profile,
      updateProfile,
      deleteAccount,
      addTransaction,
      addSavingsContribution,
      updateBudget,
      signOut
    }}>
      {children}
    </FinanceContext.Provider>
  );
};
