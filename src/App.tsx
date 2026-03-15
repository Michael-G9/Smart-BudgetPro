/**
 * App.tsx — Shell/Orchestrator
 *
 * Отговорности:
 *  - Layout (gradient header, TopBar, BalanceSection, main, BottomNav)
 *  - View routing  → <PageComponent />
 *  - Глобален state от Zustand  →  подава props на layout/modal компоненти
 *  - useEffect init: fetchData(), dark mode
 *
 * Без бизнес логика. Без форми. Без модали inline.
 */

/**
 * App.tsx — Main Application Orchestrator
 * 
 * Purpose:
 *  - Main entry point for the frontend application.
 *  - Manages high-level layout, routing between views, and global state initialization.
 *  - Renders all modal components and handles WebSocket connections for real-time updates.
 * 
 * Functions:
 *  - cn(...inputs): Utility for merging Tailwind CSS classes.
 *  - App(): Main functional component that sets up the application shell and initializes data fetching.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { io } from 'socket.io-client';

// ── Store & Hooks ─────────────────────────────────────────────────────────────
import { useAppStore }              from './store/appStore';
import { useTransactions }          from './hooks/useTransactions';
import { useAccounts }              from './hooks/useAccounts';

// ── Types ─────────────────────────────────────────────────────────────────────
import type { Category }            from './types/category';

// ── Layout ────────────────────────────────────────────────────────────────────
import { TopBar }                   from './components/layout/TopBar';
import { BalanceSection, FabMenu, BottomNav } from './components/layout/BottomLayout';
import { SideMenu }                 from './components/layout/SideMenu';

// ── Modals ────────────────────────────────────────────────────────────────────
import { Modals }                   from './components/modals/Modals';

// ── Pages ─────────────────────────────────────────────────────────────────────
import { Dashboard }                from './pages/Dashboard';
import { CurrencyConverterPage }    from './pages/CurrencyConverter';
import { AccountsPage }             from './pages/Accounts';
import { AccountDetailsPage }      from './pages/AccountDetails';
import { BudgetsPage }              from './pages/Budgets';
import { StatsPage }                from './pages/Stats';
import { TransactionsPage }         from './pages/Transactions';
import { RecurringPage }            from './pages/Recurring';
import { ArchivePage }              from './pages/Archive';
import { CalendarPage }             from './pages/Calendar';
import { CategoriesPage }           from './pages/Categories';
import { ToolsDBPage }              from './pages/ToolsDB';
import { ToolsCalcPage }            from './pages/ToolsCalc';
import { ToolsPercentPage }         from './pages/ToolsPercent';

// ── Inline pages (still in App — pending extraction) ─────────────────────────
// TransactionsView, StatsContent, CalendarView, CategoriesTree,
// AccountDetailsView, DatabaseTools, CalculatorTool, PercentCalculatorTool
// → these remain as functions below until extracted to pages/

// (keep existing function bodies here from App_source until each page is extracted)
// ─────────────────────────────────────────────────────────────────────────────
// NOTE: After each page extraction, remove the corresponding function and
// replace its view block with <PageName ... /> in the routing section below.
// ─────────────────────────────────────────────────────────────────────────────

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  // ── Store selectors ──────────────────────────────────────────────────────
  const view                      = useAppStore(s => s.view);
  const setView                   = useAppStore(s => s.setView);
  const isDarkMode                = useAppStore(s => s.isDarkMode);
  const isFabOpen                 = useAppStore(s => s.isFabOpen);
  const isSideMenuOpen            = useAppStore(s => s.isSideMenuOpen);
  const categories                = useAppStore(s => s.categories);
  const budgets                   = useAppStore(s => s.budgets);
  const recurringPayments         = useAppStore(s => s.recurringPayments);
  const notifications             = useAppStore(s => s.notifications);
  const calendarEvents            = useAppStore(s => s.calendarEvents);

  // modal state
  const showAddModal              = useAppStore(s => s.showAddModal);
  const showAccountModal          = useAppStore(s => s.showAccountModal);
  const showDeleteConfirm         = useAppStore(s => s.showDeleteConfirm);
  const showAddBudgetModal        = useAppStore(s => s.showAddBudgetModal);
  const editBudget                = useAppStore(s => s.editBudget);
  const showTransferModal         = useAppStore(s => s.showTransferModal);
  const showNotificationModal     = useAppStore(s => s.showNotificationModal);
  const showCategoryModal         = useAppStore(s => s.showCategoryModal);
  const showSubscriptionModal     = useAppStore(s => s.showSubscriptionModal);
  const showPayConfirm            = useAppStore(s => s.showPayConfirm);
  const showEventModal            = useAppStore(s => s.showEventModal);

  // setters
  const setIsFabOpen              = useAppStore(s => s.setIsFabOpen);
  const setIsSideMenuOpen         = useAppStore(s => s.setIsSideMenuOpen);
  const setShowAddModal           = useAppStore(s => s.setShowAddModal);
  const setShowAccountModal       = useAppStore(s => s.setShowAccountModal);
  const setShowDeleteConfirm      = useAppStore(s => s.setShowDeleteConfirm);
  const setShowAddBudgetModal     = useAppStore(s => s.setShowAddBudgetModal);
  const setEditBudget             = useAppStore(s => s.setEditBudget);
  const setShowTransferModal      = useAppStore(s => s.setShowTransferModal);
  const setShowNotificationModal  = useAppStore(s => s.setShowNotificationModal);
  const setShowCategoryModal      = useAppStore(s => s.setShowCategoryModal);
  const setShowSubscriptionModal  = useAppStore(s => s.setShowSubscriptionModal);
  const setShowPayConfirm         = useAppStore(s => s.setShowPayConfirm);
  const setShowEventModal         = useAppStore(s => s.setShowEventModal);
  const toggleDarkMode            = useAppStore(s => s.toggleDarkMode);

  // handlers
  const fetchData                 = useAppStore(s => s.fetchData);
  const handleAddTransaction      = useAppStore(s => s.handleAddTransaction);
  const handleArchiveTransaction  = useAppStore(s => s.handleArchiveTransaction);
  const handleDeleteTransaction   = useAppStore(s => s.handleDeleteTransaction);
  const handleRestoreTransaction  = useAppStore(s => s.handleRestoreTransaction);
  const handleTransfer            = useAppStore(s => s.handleTransfer);
  const handleAccountAction       = useAppStore(s => s.handleAccountAction);
  const handleCategoryAction      = useAppStore(s => s.handleCategoryAction);
  const handleReorderCategories   = useAppStore(s => s.handleReorderCategories);
  const handleMoveCategory        = useAppStore(s => s.handleMoveCategory);
  const handleAddBudget           = useAppStore(s => s.handleAddBudget);
  const handleEditBudget          = useAppStore(s => s.handleEditBudget);
  const handleDeleteBudget        = useAppStore(s => s.handleDeleteBudget);
  const handleSubscriptionAction  = useAppStore(s => s.handleSubscriptionAction);
  const handlePaySubscription     = useAppStore(s => s.handlePaySubscription);
  const handleNotificationAction  = useAppStore(s => s.handleNotificationAction);
  const handleEventAction         = useAppStore(s => s.handleEventAction);
  const handleExport              = useAppStore(s => s.handleExport);
  const handleImport              = useAppStore(s => s.handleImport);

  // ── Hooks ────────────────────────────────────────────────────────────────
  const { transactions, activeTransactions } = useTransactions();
  const { accounts, totalBalance }           = useAccounts();

  // ── Calendar UI state (local — не е глобален) ────────────────────────────
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // ── Performance: O(1) lookups ────────────────────────────────────────────
  const categoriesById = useMemo(() => {
    const m = new Map<number, Category>();
    categories.forEach(c => m.set(c.id, c));
    return m;
  }, [categories]);

  const categoriesByName = useMemo(() => {
    const m = new Map<string, Category>();
    categories.forEach(c => m.set(c.name.trim().toLowerCase(), c));
    return m;
  }, [categories]);

  // ── Init ─────────────────────────────────────────────────────────────────
  useEffect(() => { 
    fetchData();
    
    // Initialize WebSocket connection
    const socket = io();
    
    socket.on('notification:new', (data) => {
      console.log('New notification received via socket:', data);
      fetchData(); // Refresh all data to show the new notification
      
      // Optional: Show a browser notification if permitted
      if (Notification.permission === 'granted') {
        new Notification(data.title, { body: data.message });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Request notification permission on mount
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    document.body.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className={cn(
      'max-w-[450px] mx-auto min-h-screen relative flex flex-col overflow-hidden shadow-2xl transition-colors duration-300',
      isDarkMode ? 'bg-slate-950 text-white' : 'bg-[#F8F9FE] text-slate-900'
    )}>
      {/* ── Gradient Header Background ────────────────────────────────── */}
      <div className={cn(
        'bg-app-gradient w-full absolute top-0 left-0 z-0 transition-all duration-500',
        view === 'dashboard' ? 'h-[280px]' : 'h-[80px]'
      )} />

      {/* ── Top Bar ───────────────────────────────────────────────────── */}
      <TopBar
        view={view}
        notifications={notifications}
        onMenuOpen={() => setIsSideMenuOpen(true)}
        onNotificationsOpen={() => setShowNotificationModal(true)}
      />

      {/* ── Balance (dashboard only) ──────────────────────────────────── */}
      <BalanceSection show={view === 'dashboard'} totalBalance={totalBalance} />

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <main className={cn(
        'relative z-10 flex-1 px-4 pb-32 space-y-6 overflow-y-auto',
        view !== 'dashboard' && 'pt-4'
      )}>
        <AnimatePresence mode="wait">

          {/* Dashboard */}
          {view === 'dashboard' && (
            <motion.div key="dashboard"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <Dashboard
                transactions={transactions}
                budgets={budgets}
                accounts={accounts}
                categories={categories}
                onViewAccounts={() => setView('accounts')}
                onViewBudgets={() => setView('budgets')}
                onViewTransactions={() => setView('transactions')}
                onAccountClick={(id) => {
                  useAppStore.getState().setSelectedAccountId(id);
                  setView('account-details');
                }}
              />
            </motion.div>
          )}

          {/* Currency Converter */}
          {view === 'tools-currency' && (
            <motion.div key="tools-currency"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <CurrencyConverterPage setView={setView} />
            </motion.div>
          )}

          {/* Accounts */}
          {view === 'accounts' && (
            <motion.div key="accounts"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <AccountsPage
                accounts={accounts}
                totalBalance={totalBalance}
                onAccountClick={(id) => {
                  useAppStore.getState().setSelectedAccountId(id);
                  setView('account-details');
                }}
                onAddAccount={() => setShowAccountModal({ open: true })}
                onEditAccount={(acc) => setShowAccountModal({ open: true, account: acc })}
                onDeleteAccount={(id) => setShowDeleteConfirm({ open: true, type: 'account', id })}
                setView={setView}
              />
            </motion.div>
          )}

          {/* Account Details */}
          {view === 'account-details' && (
            <motion.div key="account-details"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <AccountDetailsPage
                account={accounts.find(a => a.id === useAppStore.getState().selectedAccountId)}
                transactions={transactions}
                categories={categories}
                onBack={() => setView('accounts')}
                onArchive={handleArchiveTransaction}
                isDarkMode={isDarkMode}
              />
            </motion.div>
          )}

          {/* Budgets */}
          {view === 'budgets' && (
            <motion.div key="budgets"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <BudgetsPage
                budgets={budgets}
                transactions={transactions}
                categories={categories}
                onAddBudget={() => setShowAddBudgetModal(true)}
                onEditBudget={(b) => setEditBudget(b)}
                setView={setView}
              />
            </motion.div>
          )}

          {/* Stats */}
          {view === 'stats' && (
            <motion.div key="stats"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-6"
            >
              <StatsPage
                transactions={transactions}
                categories={categories}
                setView={setView}
                isDarkMode={isDarkMode}
              />
            </motion.div>
          )}

          {/* Transactions */}
          {view === 'transactions' && (
            <motion.div key="transactions"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <TransactionsPage
                transactions={transactions}
                categories={categories}
                setView={setView}
                onArchive={handleArchiveTransaction}
                onDelete={(id) => setShowDeleteConfirm({ open: true, type: 'transaction', id })}
              />
            </motion.div>
          )}

          {/* Recurring */}
          {view === 'recurring' && (
            <motion.div key="recurring"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <RecurringPage
                recurringPayments={recurringPayments}
                setView={setView}
                onAddRecurring={() => setShowSubscriptionModal({ open: true })}
                onEditRecurring={(sub) => setShowSubscriptionModal({ open: true, subscription: sub })}
                onPayRecurring={(sub) => setShowPayConfirm({ open: true, subscription: sub })}
              />
            </motion.div>
          )}

          {/* Archive */}
          {view === 'archive' && (
            <motion.div key="archive"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <ArchivePage
                transactions={transactions}
                setView={setView}
                onRestore={handleRestoreTransaction}
                onDelete={(id) => setShowDeleteConfirm({ open: true, type: 'transaction', id })}
              />
            </motion.div>
          )}

          {/* Calendar */}
          {view === 'calendar' && (
            <motion.div key="calendar"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <CalendarPage
                events={calendarEvents}
                setView={setView}
                onAddEvent={(date) => { setSelectedDate(date); setShowEventModal({ open: true }); }}
                onEditEvent={(event) => setShowEventModal({ open: true, event })}
              />
            </motion.div>
          )}

          {/* Categories */}
          {view === 'categories' && (
            <motion.div key="categories"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <CategoriesPage
                categories={categories}
                transactions={transactions}
                setView={setView}
                onAction={handleCategoryAction}
                onReorder={handleReorderCategories}
                onMove={handleMoveCategory}
              />
            </motion.div>
          )}

          {/* Tools DB */}
          {view === 'tools-db' && (
            <motion.div key="tools-db"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <ToolsDBPage 
                setView={setView} 
                handleExport={handleExport}
                handleImport={handleImport}
              />
            </motion.div>
          )}

          {/* Tools Calc */}
          {view === 'tools-calc' && (
            <motion.div key="tools-calc"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <ToolsCalcPage setView={setView} />
            </motion.div>
          )}

          {/* Tools Percent */}
          {view === 'tools-percent' && (
            <motion.div key="tools-percent"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <ToolsPercentPage setView={setView} />
            </motion.div>
          )}

          {/*
           * ── Pending page extractions ─────────────────────────────────
           * The following views are still rendered from inline functions
           * carried over from the original App.tsx.
           * Extract each one to pages/ when ready, then replace with:
           *   <PageName key="xxx" ...props />
           *
           * Priority order:
           *  1. accounts          → pages/Accounts.tsx
           *  2. account-details   → (uses AccountDetailsView from components/accounts)
           *  3. budgets           → pages/Budgets.tsx
           *  4. stats             → pages/Stats.tsx
           *  5. transactions      → pages/Transactions.tsx  (TransactionsView exists)
           *  6. recurring         → pages/Recurring.tsx
           *  7. archive           → pages/Archive.tsx
           *  8. calendar          → pages/Calendar.tsx
           *  9. categories        → pages/Categories.tsx
           * 10. tools-db/calc/%   → pages/Tools*.tsx
           * ─────────────────────────────────────────────────────────────
           */}

          {/* PLACEHOLDER: copy view blocks from App_source.tsx here */}
          {/* for accounts, budgets, stats, etc. until each is extracted */}

        </AnimatePresence>
      </main>

      {/* ── Side Menu ─────────────────────────────────────────────────── */}
      <SideMenu
        isOpen={isSideMenuOpen}
        onClose={() => setIsSideMenuOpen(false)}
        setView={setView}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        handleExport={handleExport}
        handleImport={handleImport}
      />

      {/* ── FAB Menu ──────────────────────────────────────────────────── */}
      <FabMenu
        isOpen={isFabOpen}
        onClose={() => setIsFabOpen(false)}
        onAddIncome={() => { setShowAddModal({ open: true, type: 'income' }); setIsFabOpen(false); }}
        onAddExpense={() => { setShowAddModal({ open: true, type: 'expense' }); setIsFabOpen(false); }}
        onTransfer={() => { setShowTransferModal(true); setIsFabOpen(false); }}
      />

      {/* ── Bottom Navigation ─────────────────────────────────────────── */}
      <BottomNav
        view={view}
        isFabOpen={isFabOpen}
        setView={setView}
        toggleFab={() => setIsFabOpen(!isFabOpen)}
      />

      {/* ── All Modals ────────────────────────────────────────────────── */}
      <Modals
        accounts={accounts}
        categories={categories}
        budgets={budgets}
        transactions={transactions}
        notifications={notifications}

        showAddModal={showAddModal}
        onCloseAddModal={() => setShowAddModal({ ...showAddModal, open: false })}
        handleAddTransaction={handleAddTransaction}

        showAccountModal={showAccountModal}
        onCloseAccountModal={() => setShowAccountModal({ open: false })}
        handleAccountAction={handleAccountAction}

        showTransferModal={showTransferModal}
        onCloseTransferModal={() => setShowTransferModal(false)}
        handleTransfer={handleTransfer}

        showSubscriptionModal={showSubscriptionModal}
        onCloseSubscriptionModal={() => setShowSubscriptionModal({ open: false })}
        handleSubscriptionAction={handleSubscriptionAction}

        showPayConfirm={showPayConfirm}
        onClosePayConfirm={() => setShowPayConfirm({ open: false })}
        handlePaySubscription={handlePaySubscription}

        showEventModal={showEventModal}
        onCloseEventModal={() => setShowEventModal({ open: false })}
        selectedDate={selectedDate}
        handleEventAction={handleEventAction}

        showAddBudgetModal={showAddBudgetModal}
        onCloseAddBudgetModal={() => setShowAddBudgetModal(false)}
        handleAddBudget={handleAddBudget}

        editBudget={editBudget}
        onCloseEditBudget={() => setEditBudget(null)}
        handleEditBudget={handleEditBudget}
        handleDeleteBudget={handleDeleteBudget}

        showDeleteConfirm={showDeleteConfirm}
        onCloseDeleteConfirm={() => setShowDeleteConfirm({ open: false })}
        handleDeleteTransaction={handleDeleteTransaction}
        handleCategoryAction={handleCategoryAction}

        showNotificationModal={showNotificationModal}
        onCloseNotificationModal={() => setShowNotificationModal(false)}
        handleNotificationAction={handleNotificationAction}
      />
    </div>
  );
}
