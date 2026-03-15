/**
 * appStore.ts — Global State Management
 * 
 * Purpose:
 *  - Centralized state management using Zustand.
 *  - Stores application data (transactions, accounts, categories, etc.) and UI state (modals, dark mode).
 *  - Provides actions for data manipulation, fetching, exporting, and importing.
 * 
 * Functions:
 *  - useAppStore: Custom hook to access and update the global application state.
 *  - fetchData(): Fetches all initial data from the API.
 *  - handleExport(): Exports the current state to a JSON file.
 *  - handleImport(file): Imports data from a JSON file into the application.
 */

import { create } from 'zustand';
import React from 'react';
import { View, Notification, RecurringPayment, CalendarEvent, TransactionType } from '../types/index';
import { Category } from '../types/category';
import { Transaction } from '../types/transaction';
import { Account } from '../types/account';
import { Budget } from '../types/budget';

interface AppState {
  view: View;
  setView: (view: View) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isFabOpen: boolean;
  setIsFabOpen: (isOpen: boolean) => void;
  isSideMenuOpen: boolean;
  setIsSideMenuOpen: (isOpen: boolean) => void;
  
  categories: Category[];
  transactions: Transaction[];
  accounts: Account[];
  budgets: Budget[];
  recurringPayments: RecurringPayment[];
  notifications: Notification[];
  calendarEvents: CalendarEvent[];
  
  selectedAccountId: number | null;
  setSelectedAccountId: (id: number | null) => void;

  // Modal states
  showAddModal: { open: boolean; type: TransactionType };
  setShowAddModal: (state: { open: boolean; type: TransactionType }) => void;
  showAccountModal: { open: boolean; account?: Account };
  setShowAccountModal: (state: { open: boolean; account?: Account }) => void;
  showDeleteConfirm: { open: boolean; type?: 'account' | 'transaction' | 'budget' | 'subscription' | 'category' | 'event' | 'notification'; id?: number };
  setShowDeleteConfirm: (state: { open: boolean; type?: 'account' | 'transaction' | 'budget' | 'subscription' | 'category' | 'event' | 'notification'; id?: number }) => void;
  showAddBudgetModal: boolean;
  setShowAddBudgetModal: (isOpen: boolean) => void;
  editBudget: Budget | null;
  setEditBudget: (budget: Budget | null) => void;
  showTransferModal: boolean;
  setShowTransferModal: (isOpen: boolean) => void;
  showNotificationModal: boolean;
  setShowNotificationModal: (isOpen: boolean) => void;
  showCategoryModal: { open: boolean; category?: Category; initialType?: TransactionType };
  setShowCategoryModal: (state: { open: boolean; category?: Category; initialType?: TransactionType }) => void;
  showSubscriptionModal: { open: boolean; subscription?: RecurringPayment };
  setShowSubscriptionModal: (state: { open: boolean; subscription?: RecurringPayment }) => void;
  showPayConfirm: { open: boolean; subscription?: RecurringPayment };
  setShowPayConfirm: (state: { open: boolean; subscription?: RecurringPayment }) => void;
  showEventModal: { open: boolean; event?: CalendarEvent };
  setShowEventModal: (state: { open: boolean; event?: CalendarEvent }) => void;

  // Actions
  fetchData: () => Promise<void>;
  handleAddTransaction: (data: any) => Promise<void>;
  handleArchiveTransaction: (id: number) => Promise<void>;
  handleDeleteTransaction: (id: number) => Promise<void>;
  handleRestoreTransaction: (id: number) => Promise<void>;
  handleTransfer: (data: any) => Promise<void>;
  handleAccountAction: (action: string, data: any) => Promise<void>;
  handleReorderAccounts: (ids: number[]) => Promise<void>;
  handleCategoryAction: (action: string, data: any) => Promise<void>;
  handleReorderCategories: (ids: number[]) => Promise<void>;
  handleMoveCategory: (id: number, parentId: number | null, siblingIds: number[]) => Promise<void>;
  handleAddBudget: (data: any) => Promise<void>;
  handleEditBudget: (data: any) => Promise<void>;
  handleDeleteBudget: (id: number) => Promise<void>;
  handleSubscriptionAction: (action: string, data: any) => Promise<void>;
  handlePaySubscription: (sub: RecurringPayment) => Promise<void>;
  handleNotificationAction: (action: string, id?: number) => Promise<void>;
  handleEventAction: (action: string, data: any) => Promise<void>;
  handleExport: () => void;
  handleImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  view: 'dashboard',
  setView: (view) => set({ view }),
  isDarkMode: true,
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  isFabOpen: false,
  setIsFabOpen: (isFabOpen) => set({ isFabOpen }),
  isSideMenuOpen: false,
  setIsSideMenuOpen: (isSideMenuOpen) => set({ isSideMenuOpen }),
  
  categories: [],
  transactions: [],
  accounts: [],
  budgets: [],
  recurringPayments: [],
  notifications: [],
  calendarEvents: [],
  
  selectedAccountId: null,
  setSelectedAccountId: (selectedAccountId) => set({ selectedAccountId }),

  showAddModal: { open: false, type: 'expense' },
  setShowAddModal: (showAddModal) => set({ showAddModal }),
  showAccountModal: { open: false },
  setShowAccountModal: (showAccountModal) => set({ showAccountModal }),
  showDeleteConfirm: { open: false },
  setShowDeleteConfirm: (showDeleteConfirm) => set({ showDeleteConfirm }),
  showAddBudgetModal: false,
  setShowAddBudgetModal: (showAddBudgetModal) => set({ showAddBudgetModal }),
  editBudget: null,
  setEditBudget: (editBudget) => set({ editBudget }),
  showTransferModal: false,
  setShowTransferModal: (showTransferModal) => set({ showTransferModal }),
  showNotificationModal: false,
  setShowNotificationModal: (showNotificationModal) => set({ showNotificationModal }),
  showCategoryModal: { open: false },
  setShowCategoryModal: (showCategoryModal) => set({ showCategoryModal }),
  showSubscriptionModal: { open: false },
  setShowSubscriptionModal: (showSubscriptionModal) => set({ showSubscriptionModal }),
  showPayConfirm: { open: false },
  setShowPayConfirm: (showPayConfirm) => set({ showPayConfirm }),
  showEventModal: { open: false },
  setShowEventModal: (showEventModal) => set({ showEventModal }),

  fetchData: async () => {
    try {
      const [transRes, catRes, accRes, budgetRes, recurringRes, notifRes, eventRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/categories'),
        fetch('/api/accounts'),
        fetch('/api/budgets'),
        fetch('/api/recurring'),
        fetch('/api/notifications'),
        fetch('/api/events')
      ]);
      
      set({
        transactions: await transRes.json(),
        categories: await catRes.json(),
        accounts: await accRes.json(),
        budgets: await budgetRes.json(),
        recurringPayments: await recurringRes.json(),
        notifications: await notifRes.json(),
        calendarEvents: await eventRes.json()
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  },

  handleAddTransaction: async (data) => {
    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    set({ showAddModal: { open: false, type: 'expense' } });
    get().fetchData();
  },

  handleArchiveTransaction: async (id) => {
    await fetch(`/api/transactions/${id}/archive`, { method: 'POST' });
    get().fetchData();
  },

  handleDeleteTransaction: async (id) => {
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    get().fetchData();
  },

  handleRestoreTransaction: async (id) => {
    await fetch(`/api/transactions/${id}/restore`, { method: 'POST' });
    get().fetchData();
  },

  handleTransfer: async (data) => {
    await fetch('/api/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    set({ showTransferModal: false });
    get().fetchData();
  },

  handleAccountAction: async (action, data) => {
    if (action === 'add') {
      await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'edit') {
      await fetch(`/api/accounts/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'delete') {
      await fetch(`/api/accounts/${data.id}`, { method: 'DELETE' });
    }
    set({ showAccountModal: { open: false }, showDeleteConfirm: { open: false } });
    get().fetchData();
  },

  handleReorderAccounts: async (ids) => {
    const currentAccounts = get().accounts;
    
    // Optimistic update
    const reorderedAccounts = ids.map(id => {
      const account = currentAccounts.find(a => a.id === id);
      return account ? { ...account, order_index: ids.indexOf(id) } : null;
    }).filter((a): a is Account => a !== null);

    set({ accounts: reorderedAccounts });

    try {
      const response = await fetch('/api/accounts/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders: ids.map((id, index) => ({ id, order_index: index })) })
      });
      
      if (!response.ok) throw new Error('Failed to reorder');
      
      // Refresh to ensure server sync
      get().fetchData();
    } catch (error) {
      console.error('Error reordering accounts:', error);
      // Rollback on error
      set({ accounts: currentAccounts });
    }
  },

  handleCategoryAction: async (action, data) => {
    if (action === 'add') {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'edit') {
      await fetch(`/api/categories/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'delete') {
      await fetch(`/api/categories/${data.id}`, { method: 'DELETE' });
    }
    set({ showCategoryModal: { open: false } });
    await get().fetchData();
  },

  handleReorderCategories: async (ids) => {
    await fetch('/api/categories/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categories: ids.map(id => ({ id })) })
    });
    await get().fetchData();
  },

  handleMoveCategory: async (id, parentId, siblingIds) => {
    // 1. Move to new parent
    await fetch(`/api/categories/${id}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId })
    });
    
    // 2. Update order in new parent
    await fetch('/api/categories/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categories: siblingIds.map(sid => ({ id: sid })) })
    });

    await get().fetchData();
  },

  handleAddBudget: async (data) => {
    await fetch('/api/budgets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    set({ showAddBudgetModal: false });
    get().fetchData();
  },

  handleEditBudget: async (data) => {
    await fetch(`/api/budgets/${data.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    set({ editBudget: null });
    get().fetchData();
  },

  handleDeleteBudget: async (id) => {
    await fetch(`/api/budgets/${id}`, { method: 'DELETE' });
    set({ editBudget: null });
    get().fetchData();
  },

  handleSubscriptionAction: async (action, data) => {
    if (action === 'add') {
      await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'edit') {
      await fetch(`/api/recurring/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'delete') {
      await fetch(`/api/recurring/${data.id}`, { method: 'DELETE' });
    }
    set({ showSubscriptionModal: { open: false } });
    get().fetchData();
  },

  handlePaySubscription: async (sub) => {
    await fetch(`/api/recurring/${sub.id}/pay`, { method: 'POST' });
    set({ showPayConfirm: { open: false } });
    get().fetchData();
  },

  handleNotificationAction: async (action, id) => {
    if (action === 'read') {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
    } else if (action === 'read-all') {
      await fetch('/api/notifications/read-all', { method: 'POST' });
    } else if (action === 'delete') {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
    } else if (action === 'delete-all') {
      await fetch('/api/notifications', { method: 'DELETE' });
    }
    get().fetchData();
  },

  handleEventAction: async (action, data) => {
    if (action === 'add') {
      await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'edit') {
      await fetch(`/api/events/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } else if (action === 'delete') {
      await fetch(`/api/events/${data}`, { method: 'DELETE' });
    }
    set({ showEventModal: { open: false } });
    get().fetchData();
  },

  handleExport: () => {
    const data = {
      categories: get().categories,
      transactions: get().transactions,
      accounts: get().accounts,
      budgets: get().budgets,
      recurringPayments: get().recurringPayments,
      calendarEvents: get().calendarEvents
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fintrack_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  },

  handleImport: async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        get().fetchData();
      } catch (error) {
        console.error('Error importing data:', error);
      }
    };
    reader.readAsText(file);
  }
}));
