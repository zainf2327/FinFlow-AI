# 💸 FinFlow AI

> A premium AI-powered personal finance dashboard that turns your
> raw transactions into real, actionable financial intelligence.

![React](https://img.shields.io/badge/React-18.3-blue?style=flat&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.4-purple?style=flat&logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-BaaS-green?style=flat&logo=supabase)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat)

---

## 📺 Demo



[![FinFlow AI Demo](https://img.youtube.com/vi/sXUrYQABbJI/maxresdefault.jpg)](https://www.youtube.com/watch?v=sXUrYQABbJI)

---

## ✨ Features

- 🤖 **AI Financial Advisor** — chat with a real-time advisor that reads your live budget, balances, and goals to give personalized tips
- 📷 **Receipt Scanner** — snap or upload a receipt image and auto-extract merchant, amount, date, and category using AI Vision
- 📧 **Proactive Email Alerts** — FinFlow AI emails you:
   → A weekly financial summary
   → An instant alert when an unusual transaction is detected
   → A budget warning the moment you cross a spending limit
- 📊 **Rich Analytics** — radar charts, income vs expense bar charts, net worth line graphs, weekly spending heatmaps, and savings gauges
- 🎯 **Savings Goal Tracker** — create goals with deadlines, track progress, and deposit funds directly from the dashboard
- 💰 **Smart Budget Limits** — set per-category monthly budgets with live over-spend warnings and colour-coded indicators
- 🔐 **Secure by Default** — Row Level Security (RLS) policies ensure every user sees only their own data
- ☁️ **Real-time Cloud Sync** — all transactions, budgets, and goals persist instantly via Supabase
- 🌙 **Glassmorphic Dark UI** — premium frosted-glass design with micro-animations, gradient glows, and custom typography

---

## 🏗 Architecture

```
User lands on app
      ↓
Auth Gate (Supabase Auth — email & password)
      ↓
FinanceContext (React Context)
Fetches + caches all user data in one place
      ↓
┌─────────────┬───────────────┬────────────┬────────────┐
│  Dashboard  │ Transactions  │ Analytics  │   Goals    │
│  Page       │  Page         │  Page      │  Page      │
│             │               │            │            │
│ StatCards   │ TransactionList│ RadarChart │ SavingsCard│
│ OverviewChart│ + Receipt Scan│ Heatmap    │ GoalForm   │
│ AIAssistant │ Filter/Search │ BarChart   │            │
│ NetWorth    │               │ NetWorth   │            │
└─────────────┴───────────────┴────────────┴────────────┘
      ↓
Supabase PostgreSQL (profiles · transactions · budgets · savings_goals)
```

---

## 🚀 Setup

### 1. Clone the repo
```bash
git clone https://github.com/zainf2327/FinFlow-AI.git
cd FinFlow-AI
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
# Supabase — https://supabase.com/dashboard
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Add vision api and api for email content generation in supabase edge funtios secret and 
```

### 4. Initialize the database
Run the contents of `sql_schema.sql` inside the **SQL Editor** in your Supabase dashboard. This sets up:
- `profiles` table with auto-creation trigger on signup
- `transactions` table
- `budgets` table
- `savings_goals` table
- Row Level Security policies on all tables

### 5. Run the dev server
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🚢 Deployment (Render)

| Setting | Value |
|---|---|
| **Type** | Static Site |
| **Build Command** | `npm run build` |
| **Publish Directory** | `dist` |
| **Rewrite Rule** | `/* → /index.html` |

Add your three environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) under the **Environment** tab in Render before deploying.

> ⚠️ After deploying, update your **Supabase → Authentication → URL Configuration → Site URL** to your live Render domain.

---

## 🛠 Tech Stack

- [React 18](https://react.dev) — component-driven UI with functional components & hooks
- [Vite 5](https://vitejs.dev) — fast dev server and optimized production builds
- [React Router DOM v7](https://reactrouter.com) — client-side page routing
- [Recharts](https://recharts.org) — responsive SVG data visualization (line, bar, radar, radial charts)
- [Supabase](https://supabase.com) — PostgreSQL database, authentication, and RLS
- [Lucide React](https://lucide.dev) — clean, consistent icon set
- [Vanilla CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) — custom design tokens, glassmorphism, and animations
- [Google Fonts](https://fonts.google.com) — *Outfit* (headings) + *Inter* (body)

---

## 📁 Project Structure

```
finflow-ai/
├── index.html                  # Entry HTML, loads fonts and mounts React
├── vite.config.js              # Vite bundler config
├── sql_schema.sql              # Full Supabase PostgreSQL setup script
├── .env                        # Local secrets (not committed)
├── src/
│   ├── main.jsx                # React app entry point
│   ├── App.jsx                 # Session gating, routing shell
│   ├── App.css                 # App layout styles
│   ├── index.css               # Global design token system & animations
│   ├── supabaseClient.js       # Supabase client instance
│   ├── context/
│   │   └── FinanceContext.jsx  # Global state — all Supabase queries live here
│   ├── lib/
│   │   └── aiVision.js         # AI Vision service for receipt OCR
│   ├── pages/
│   │   ├── DashboardPage.jsx   # Main overview page
│   │   ├── TransactionsPage.jsx# Transaction log + receipt scanner
│   │   ├── AnalyticsPage.jsx   # Charts, heatmap, income breakdown
│   │   ├── GoalsPage.jsx       # Savings goals tracker
│   │   └── SettingsPage.jsx    # Profile + budget configuration
│   └── components/
│       ├── AIAssistant.jsx     # Chat advisor component
│       ├── Auth.jsx            # Login / signup portal
│       ├── Sidebar.jsx         # Navigation sidebar
│       ├── GlassCard.jsx       # Reusable glassmorphic card
│       ├── StatCards.jsx       # KPI metric cards
│       ├── OverviewChart.jsx   # Income vs Expense line chart
│       ├── NetWorthChart.jsx   # Cumulative net worth chart
│       ├── BudgetTracker.jsx   # Per-category budget progress bars
│       ├── SavingsGoals.jsx    # Goal cards with deposit UI
│       ├── TransactionList.jsx # Filterable transaction table + receipt upload
│       ├── CategoryRadarChart.jsx  # Spending breakdown radar
│       ├── IncomeBarChart.jsx      # Monthly income bar chart
│       ├── WeeklyHeatmap.jsx       # 7-day spending heatmap
│       ├── SavingsRateGauge.jsx    # Animated radial savings gauge
│       └── InsightCards.jsx        # Auto-generated financial insight cards
└── README.md
```

---

## 🧑‍💻 What I Learned

- Architecting a multi-page React SPA with a single shared context layer for all async data
- Designing secure multi-tenant apps using database Row Level Security policies and auth triggers
- Integrating AI Vision APIs for real-world document parsing and structured JSON extraction
- Building a rule-based AI advisor that reasons over live user financial data without a backend LLM call
- Implementing a premium glassmorphic dark UI design system from scratch with CSS variables and keyframe animations
- Handling Supabase real-time data sync and optimistic UI updates in a finance context

---

## 📄 License

MIT — free to use and modify.

---

## 🌐 Live Demo

Visit the live site: https://finflow-ai-455p.onrender.com/
