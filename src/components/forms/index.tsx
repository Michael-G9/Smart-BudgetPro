/**
 * components/forms/index.tsx
 * Всички форми на приложението на едно място.
 */
import React, { useState, useEffect } from 'react';
import {
  ChevronDown, ArrowDown, Bell, Tag,
  Banknote, CreditCard, Landmark, PiggyBank,
} from 'lucide-react';
import { format } from 'date-fns';
import { bg } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { Account } from '../../types/account';
import type { Category } from '../../types/category';
import type { Budget } from '../../types/budget';
import type { Transaction } from '../../types/transaction';
import type { RecurringPayment, CalendarEvent, TransactionType } from '../../types/index';
import { CategorySelectorTree } from '../categories/CategorySelectorTree';
import { useAppStore } from '../../store/appStore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── AddTransactionForm ───────────────────────────────────────────────────────
export function AddTransactionForm({
  type,
  accounts,
  categories,
  onSubmit,
}: {
  type: TransactionType;
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: any) => void;
}) {
  const filteredCategories = categories.filter((c) => c.type === type || c.type === 'both');
  const [amount, setAmount]           = useState('');
  const [category_id, setCategoryId] = useState<number | null>(null);
  const [accountId, setAccountId]     = useState<string | number>(accounts[0]?.id || '');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (accounts.length > 0 && !accountId) setAccountId(accounts[0].id);
  }, [accounts]);

  useEffect(() => {
    if (filteredCategories.length > 0) {
      let defaultCat = filteredCategories[0];
      if (type === 'income') {
        const incomeRoot = filteredCategories.find(c => c.name === 'Приходи' && c.parent_id === null);
        if (incomeRoot) {
          const firstChild = filteredCategories.find(c => c.parent_id === incomeRoot.id);
          if (firstChild) defaultCat = firstChild;
        }
      }
      setCategoryId(defaultCat.id);
    } else {
      setCategoryId(null);
    }
  }, [type, categories]);

  const selectedAccount = accounts.find((a) => a.id === Number(accountId));
  const insufficientFunds = type === 'expense' && selectedAccount && (parseFloat(amount) || 0) > selectedAccount.balance;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (insufficientFunds || !category_id) return;
    onSubmit({
      type,
      amount: parseFloat(amount),
      category_id,
      account_id: parseInt(String(accountId)),
      description,
      date: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Сума (€)</label>
        <input
          type="number" step="0.01" required autoFocus
          className="w-full text-4xl font-bold border-none p-0 focus:ring-0 placeholder:text-gray-200 dark:placeholder:text-gray-700 bg-transparent dark:text-white"
          placeholder="0.00" value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Категория</label>
        <CategorySelectorTree
          categories={categories} selectedCategoryId={category_id}
          onSelect={(id) => setCategoryId(id)} type={type}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Сметка</label>
        <div className="relative">
          <select
            required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 appearance-none pr-10"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>{acc.name} ({acc.balance} €)</option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
            <ChevronDown size={20} />
          </div>
        </div>
        {insufficientFunds && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2.5 px-4 py-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/40 rounded-2xl"
          >
            <span className="text-rose-500 flex-shrink-0">⚠️</span>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Недостатъчна наличност в сметка <span className="font-bold">„{selectedAccount?.name}"</span>.
            </p>
          </motion.div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Описание (незадължително)</label>
        <input
          type="text"
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          placeholder="Бележка..." value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <button
        type="submit" disabled={!!insufficientFunds}
        className={cn(
          'w-full py-4 font-bold shadow-lg active:scale-[0.98] transition-all rounded-2xl',
          insufficientFunds
            ? 'bg-gray-100 dark:bg-slate-800 text-gray-400 cursor-not-allowed shadow-none'
            : 'bg-app-gradient text-white shadow-blue-200 dark:shadow-none'
        )}
      >
        {insufficientFunds ? 'Недостатъчна наличност' : 'Запази'}
      </button>
    </form>
  );
}

// ─── AccountForm ──────────────────────────────────────────────────────────────
export function AccountForm({
  account,
  onSubmit,
}: {
  account?: Account;
  onSubmit: (data: any) => void;
}) {
  const [name, setName]                       = useState(account?.name || '');
  const [icon, setIcon]                       = useState(account?.icon || 'cash');
  const [type, setType]                       = useState(account?.type || 'cash');
  const [color, setColor]                     = useState(account?.color || '#4F75FF');
  const [currency, setCurrency]               = useState(account?.currency || '');
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const topCurrencies = [
    { code: 'EUR', symbol: '€', name: 'Евро' },
    { code: 'USD', symbol: '$', name: 'Долар' },
    { code: 'GBP', symbol: '£', name: 'Лира' },
    { code: 'JPY', symbol: '¥', name: 'Йена' },
    { code: 'CHF', symbol: 'Fr', name: 'Франк' },
    { code: 'CAD', symbol: '$', name: 'Канадски долар' },
    { code: 'AUD', symbol: '$', name: 'Австралийски долар' },
    { code: 'CNY', symbol: '¥', name: 'Юан' },
    { code: 'HKD', symbol: '$', name: 'Хонконгски долар' },
    { code: 'NZD', symbol: '$', name: 'Новозеландски долар' },
    { code: 'SEK', symbol: 'kr', name: 'Крона' },
    { code: 'KRW', symbol: '₩', name: 'Вон' },
    { code: 'SGD', symbol: '$', name: 'Сингапурски долар' },
    { code: 'NOK', symbol: 'kr', name: 'Норвежка крона' },
    { code: 'MXN', symbol: '$', name: 'Мексиканско песо' },
  ];
  const accountColors = ['#4F75FF', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ id: account?.id, name, type, icon, color, currency });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Ime на сметката</label>
        <input
          type="text" required autoFocus
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          placeholder="напр. Лична сметка" value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Икона и тип</label>
        <div className="grid grid-cols-4 gap-3">
          {([
            { id: 'cash', icon: Banknote, label: 'В брой' },
            { id: 'card', icon: CreditCard, label: 'Карта' },
            { id: 'bank', icon: Landmark, label: 'Банка' },
            { id: 'savings', icon: PiggyBank, label: 'Спестовна' }
          ]).map((item) => (
            <button key={item.id} type="button" onClick={() => { setIcon(item.id); setType(item.id); }}
              className={cn('p-4 flex flex-col items-center gap-2 transition-all rounded-2xl',
                icon === item.id ? 'bg-[#4F75FF] text-white shadow-lg' : 'bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700')}>
              <item.icon size={24} />
              <span className="text-[8px] font-bold uppercase text-center leading-tight">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 relative">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Валута</label>
        <button
          type="button"
          onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none flex items-center justify-between group hover:bg-gray-100 dark:hover:bg-slate-700 transition-all focus:ring-2 focus:ring-[#4F75FF]/20"
        >
          <span className={cn('font-bold', !currency && 'text-gray-400')}>
            {currency ? `${currency} (${topCurrencies.find(c => c.symbol === currency)?.code || ''})` : 'Избери валута'}
          </span>
          <ChevronDown size={20} className={cn('text-gray-400 transition-transform', showCurrencyMenu && 'rotate-180')} />
        </button>

        <AnimatePresence>
          {showCurrencyMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full mb-2 left-0 right-0 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="max-h-[240px] overflow-y-auto p-2 grid grid-cols-1 gap-1">
                {topCurrencies.map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      setCurrency(curr.symbol);
                      setShowCurrencyMenu(false);
                    }}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl transition-all",
                      currency === curr.symbol 
                        ? "bg-[#4F75FF]/10 text-[#4F75FF]" 
                        : "hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center font-bold text-sm">
                        {curr.symbol}
                      </span>
                      <div className="text-left">
                        <p className="text-sm font-bold">{curr.code}</p>
                        <p className="text-[10px] opacity-60">{curr.name}</p>
                      </div>
                    </div>
                    {currency === curr.symbol && <div className="w-2 h-2 bg-[#4F75FF] rounded-full" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button type="submit" className="w-full py-4 bg-app-gradient text-white font-bold shadow-lg shadow-blue-200 dark:shadow-none active:scale-[0.98] transition-all">
        Запази
      </button>
    </form>
  );
}

// ─── TransferForm ─────────────────────────────────────────────────────────────
export function TransferForm({
  accounts,
  onSubmit,
}: {
  accounts: Account[];
  onSubmit: (data: any) => void;
}) {
  const [amount, setAmount]           = useState('');
  const [fromAccountId, setFrom]      = useState<string | number>(accounts[0]?.id || '');
  const [toAccountId, setTo]          = useState<string | number>(accounts[1]?.id || accounts[0]?.id || '');
  const [date, setDate]               = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const fromAccount = accounts.find(a => a.id === Number(fromAccountId));
  const insufficientFunds = fromAccount && (parseFloat(amount) || 0) > fromAccount.balance;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromAccountId === toAccountId) { alert('Моля изберете различни сметки.'); return; }
    if (insufficientFunds) return;
    const selectedDate = new Date(date);
    const now = new Date();
    // If it's today, use current time. If it's another day, use 12:00
    if (selectedDate.toDateString() === now.toDateString()) {
      selectedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
    } else {
      selectedDate.setHours(12, 0, 0);
    }

    onSubmit({ 
      fromAccountId: parseInt(String(fromAccountId)), 
      toAccountId: parseInt(String(toAccountId)), 
      amount: parseFloat(amount),
      date: selectedDate.toISOString(),
      description
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Сума за прехвърляне (€)</label>
        <input type="number" step="0.01" required autoFocus
          className="w-full text-4xl font-bold border-none p-0 focus:ring-0 placeholder:text-gray-200 dark:placeholder:text-gray-700 bg-transparent dark:text-white"
          placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">От сметка</label>
          <select required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 appearance-none"
            value={fromAccountId} onChange={(e) => setFrom(e.target.value)}>
            {accounts.map((acc) => <option key={acc.id} value={acc.id}>{acc.name} ({acc.balance} €)</option>)}
          </select>
        </div>
        {insufficientFunds && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2.5 px-4 py-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/40 rounded-2xl"
          >
            <span className="text-rose-500 flex-shrink-0">⚠️</span>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Недостатъчна наличност в сметка <span className="font-bold">„{fromAccount?.name}"</span>.
            </p>
          </motion.div>
        )}
        <div className="flex justify-center">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-full flex items-center justify-center">
            <ArrowDown size={20} />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Към сметка</label>
          <select required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 appearance-none"
            value={toAccountId} onChange={(e) => setTo(e.target.value)}>
            {accounts.map((acc) => <option key={acc.id} value={acc.id}>{acc.name} ({acc.balance} €)</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Дата</label>
        <input type="date" required
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Описание (незадължително)</label>
        <input type="text"
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          placeholder="Бележка..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <button type="submit" disabled={!!insufficientFunds}
        className={cn(
          "w-full py-4 font-bold shadow-lg active:scale-[0.98] transition-all rounded-2xl",
          insufficientFunds
            ? "bg-gray-100 dark:bg-slate-800 text-gray-400 cursor-not-allowed shadow-none"
            : "bg-app-gradient text-white shadow-blue-200 dark:shadow-none"
        )}>
        Потвърди прехвърлянето
      </button>
    </form>
  );
}

// ─── SubscriptionForm ─────────────────────────────────────────────────────────
export function SubscriptionForm({
  subscription, accounts, categories, onSubmit, onDelete,
}: {
  subscription?: RecurringPayment;
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}) {
  const [name, setName]             = useState(subscription?.name || '');
  const [amount, setAmount]         = useState(subscription?.amount || 0);
  const [categoryId, setCategoryId] = useState<number | null>(subscription?.category_id || null);
  const [frequency, setFrequency]   = useState(subscription?.frequency || 'monthly');
  const [nextDate, setNextDate]     = useState(subscription?.next_date || new Date().toISOString().split('T')[0]);
  const [accountId, setAccountId]   = useState<number | string>(() => subscription?.account_id || accounts[0]?.id || '');
  const [isTrial, setIsTrial]       = useState(subscription?.is_trial || false);
  const [trialEndDate, setTrialEnd] = useState(subscription?.trial_end_date || '');
  const [showCatSelector, setShowCatSelector] = useState(false);
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  const selectedCat = categories.find((c) => c.id === categoryId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) { alert('Моля изберете категория'); return; }
    onSubmit({ id: subscription?.id, name, amount: Number(amount), category_id: categoryId, frequency, next_date: nextDate, account_id: accountId, is_trial: isTrial, trial_end_date: trialEndDate });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Ime на абонамента</label>
        <input type="text" required autoFocus
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          placeholder="напр. Netflix, Наем" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-slate-800 rounded-2xl">
        <input type="checkbox" id="isTrial"
          className="w-5 h-5 rounded border-gray-300 text-[#4F75FF] focus:ring-[#4F75FF]"
          checked={isTrial} onChange={(e) => setIsTrial(e.target.checked)} />
        <label htmlFor="isTrial" className="text-sm font-bold dark:text-white cursor-pointer">Това е пробен период (Trial)</label>
      </div>

      {isTrial && (
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Край на пробния период</label>
          <input type="date" required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={trialEndDate} onChange={(e) => setTrialEnd(e.target.value)} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Сума (€)</label>
          <input type="number" required step="0.01"
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Честота</label>
          <select className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={frequency} onChange={(e) => setFrequency(e.target.value as any)}>
            <option value="daily">Ежедневно</option>
            <option value="weekly">Ежеседмично</option>
            <option value="monthly">Ежемесечно</option>
            <option value="yearly">Ежегодно</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Категория</label>
        <div className="relative">
          <button type="button" onClick={() => setShowCatSelector(!showCatSelector)}
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none flex items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedCat ? (
                <><div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs" style={{ backgroundColor: selectedCat.color || '#4F75FF' }}>
                  <Tag size={14} className="text-white" />
                </div><span className="font-bold">{selectedCat.name}</span></>
              ) : (
                <span className="text-gray-400 font-bold uppercase tracking-wider">Избери категория</span>
              )}
            </div>
            <ChevronDown size={20} className={cn('transition-transform', showCatSelector && 'rotate-180')} />
          </button>
          {showCatSelector && (
            <div className="absolute left-0 right-0 z-20 mt-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-2xl">
              <CategorySelectorTree categories={categories} selectedCategoryId={categoryId}
                onSelect={(id) => { setCategoryId(id); setShowCatSelector(false); }} type="expense" />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Сметка</label>
          <select required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={accountId} onChange={(e) => setAccountId(Number(e.target.value))}>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Следваща дата</label>
          <input type="date" required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        {subscription && onDelete && (
          <button type="button" onClick={() => onDelete(subscription.id)}
            className="flex-1 py-4 bg-rose-50 dark:bg-rose-500/10 text-rose-500 font-bold rounded-2xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all">
            Изтрий
          </button>
        )}
        <button type="submit"
          className="flex-[2] py-4 bg-[#4F75FF] text-white font-bold rounded-2xl shadow-lg shadow-[#4F75FF]/20 hover:bg-[#3D5EEF] transition-all">
          {subscription ? 'Запази промените' : 'Добави абонамент'}
        </button>
      </div>
    </form>
  );
}

// ─── EventForm ────────────────────────────────────────────────────────────────
export function EventForm({
  event, date, onSubmit, onDelete,
}: {
  event?: CalendarEvent;
  date: Date;
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}) {
  const [title, setTitle]                       = useState(event?.title || '');
  const [description, setDescription]           = useState(event?.description || '');
  const [eventDate, setEventDate]               = useState(event?.date || format(date, 'yyyy-MM-dd'));
  const [time, setTime]                         = useState(event?.time || '12:00');
  const [notificationEnabled, setNotifEnabled]  = useState(!!(event?.notification_enabled ?? true));
  const [notificationPeriod, setNotifPeriod]    = useState(event?.notification_period ?? 1);
  const [notificationTime, setNotifTime]        = useState(event?.notification_time || '09:00');
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate notification_utc based on local time
    let notification_utc = null;
    if (notificationEnabled) {
      const [year, month, day] = eventDate.split('-').map(Number);
      const [hour, min] = notificationTime.split(':').map(Number);
      const d = new Date(year, month - 1, day);
      d.setDate(d.getDate() - notificationPeriod);
      d.setHours(hour, min, 0, 0);
      notification_utc = d.toISOString();
    }

    onSubmit({ 
      id: event?.id, 
      title, 
      description, 
      date: eventDate, 
      time, 
      notification_enabled: notificationEnabled, 
      notification_period: notificationPeriod,
      notification_time: notificationTime,
      notification_utc
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Заглавие</label>
        <input type="text" required autoFocus
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
          placeholder="напр. Рожден ден" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Дата</label>
          <input type="date" required
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 text-sm font-bold"
            value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Час</label>
          <input type="time" required lang="bg-BG" step="60"
            className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20"
            value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Описание</label>
        <textarea
          className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 min-h-[100px]"
          placeholder="Детайли за събитието..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-[#4F75FF]" />
            <span className="text-sm font-bold dark:text-white">Известия</span>
          </div>
          <button type="button" onClick={() => setNotifEnabled(!notificationEnabled)}
            className={cn('w-12 h-6 rounded-full transition-all relative', notificationEnabled ? 'bg-[#4F75FF]' : 'bg-gray-300 dark:bg-gray-700')}>
            <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full transition-all', notificationEnabled ? 'right-1' : 'left-1')} />
          </button>
        </div>
        {notificationEnabled && (
          <div className="space-y-4 pt-2 border-t border-blue-100 dark:border-blue-900/20">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Напомни ми преди:</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 7].map((days) => (
                  <button key={days} type="button" onClick={() => setNotifPeriod(days)}
                    className={cn('px-4 py-2 rounded-xl text-[10px] font-bold transition-all',
                      notificationPeriod === days ? 'bg-[#4F75FF] text-white' : 'bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-400')}>
                    {days === 7 ? '1 седм.' : `${days} ${days === 1 ? 'ден' : 'дни'}`}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <button 
                  type="button" 
                  onClick={() => setNotifPeriod(0)}
                  className={cn(
                    "w-full py-3 px-4 rounded-2xl text-xs font-bold transition-all border",
                    notificationPeriod === 0 
                      ? "bg-[#4F75FF] text-white border-[#4F75FF]" 
                      : "bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-400 border-transparent hover:border-blue-100"
                  )}
                >
                  в деня на събитието
                </button>
              </div>
              <div className="w-32">
                <input 
                  type="time" 
                  lang="bg-BG"
                  step="60"
                  className="w-full p-3 bg-white dark:bg-gray-700 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 text-center font-bold"
                  value={notificationTime}
                  onChange={(e) => setNotifTime(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        {event && onDelete && (
          <button type="button" onClick={() => onDelete(event.id)}
            className="flex-1 py-4 bg-rose-50 text-rose-500 font-bold rounded-2xl hover:bg-rose-100 transition-all">
            Изтрий
          </button>
        )}
        <button type="submit"
          className="flex-[2] py-4 bg-app-gradient text-white font-bold shadow-lg shadow-blue-200 dark:shadow-none active:scale-[0.98] transition-all">
          {event ? 'Обнови' : 'Запази'}
        </button>
      </div>
    </form>
  );
}

// ─── CategoryForm ─────────────────────────────────────────────────────────────
const CATEGORY_ICONS = [
  '🍽️','🚗','🏠','🎬','💊','👗','📚','🏋️','🍜','🛍️',
  '💡','💼','💻','📈','🎁','✈️','🎮','🐾','🌿','☕',
  '🎵','🏥','🔧','📱','🍺','🎓','💰','🏦','⚽','🎨',
  '🛒','🚌','💸','🆘','🎯','📊','🏢','🪙','💹','🏘️',
  '💵','🏆','⛽','💧','⚡','🌐','🔥','🛵','🛠️','🛡️',
  '🅿️','🎟️','🐷','🐖','💎','💍','🏠','🏢','🚜','🚲',
  '🚤','🚂','🚁','🚀','🛸','🛰️','🔭','🔬','🧬','🧪',
  '🌡️','🧹','🧺','🧻','🧼','🧽','🪣','🧴','🛎️','🔑',
  '🗝️','🔨','🪓','⛏️','⚒️','🛠️','🗡️','⚔️','🔫','🏹',
  '🛡️','🔧','🪛','🔩','⚙️','🗜️','⚖️','🦯','🔗','⛓️',
  '🪝','🧰','🧲','🪜','🧪','🧫','🧬','🔭','🔬','🕳️',
  '💊','💉','🩸','🩹','🩺','🪒','🦷','🦴','👅','👄',
  '👁️','🧠','👤','👥',
];
const CATEGORY_COLORS = ['#ef4444','#f97316','#eab308','#10b981','#3b82f6','#8b5cf6','#ec4899','#06b6d4','#f59e0b','#84cc16','#14b8a6','#a855f7','#64748b','#d946ef','#0ea5e9'];
const TYPE_BADGE: Record<string, { label: string }> = { income: { label: 'Приход' }, expense: { label: 'Разход' }, both: { label: 'И двете' } };

export function CategoryForm({
  category, categories, onSubmit, onDelete,
}: {
  category?: Category;
  categories: Category[];
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}) {
  const isNew = !category?.id;
  const [name, setName]         = useState(category?.name || '');
  const [type, setType]         = useState<'income' | 'expense' | 'both'>(category?.type || 'expense');
  const [icon, setIcon]         = useState(category?.icon || '📦');
  const [color, setColor]       = useState(category?.color || '#4F75FF');
  const [parentId, setParentId] = useState<number | null>(category?.parent_id ?? null);
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  const selfId = category?.id;
  const availableParents = categories.filter((c) => c.id !== selfId && c.parent_id === null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ id: category?.id || undefined, name: name.trim(), type, icon, color, parent_id: parentId });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[72vh] overflow-y-auto pr-1 custom-scrollbar">
      {/* Preview */}
      <div className="flex items-center gap-4 p-5 rounded-[28px] border border-white dark:border-slate-800 shadow-sm" style={{ backgroundColor: color + '08' }}>
        <div className="w-16 h-16 rounded-[22px] flex items-center justify-center text-3xl flex-shrink-0 shadow-sm"
          style={{ backgroundColor: color + '15', border: `2px solid ${color}33` }}>{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-xl dark:text-white truncate tracking-tight">{name || 'Нова категория'}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 rounded-md bg-white/50 dark:bg-black/20 text-[10px] font-black uppercase tracking-tighter text-gray-500 dark:text-gray-400 border border-black/5 dark:border-white/5">
              {TYPE_BADGE[type].label}
            </span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
              {parentId ? `под ${categories.find((c) => c.id === parentId)?.name ?? ''}` : 'Основна категория'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">Ime на категорията</label>
        <input type="text" required autoFocus
          className="w-full p-5 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-[24px] border-none focus:ring-2 focus:ring-[#4F75FF]/20 font-bold placeholder:text-gray-300 dark:placeholder:text-gray-600 transition-all"
          placeholder="напр. Домашни любимци" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">Принадлежи към</label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setParentId(null)}
            className={cn('px-4 py-2.5 rounded-xl text-xs font-black transition-all border',
              parentId === null 
                ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg shadow-blue-200 dark:shadow-none' 
                : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-slate-700 hover:border-gray-200 dark:hover:border-slate-600')}>
            🌐 Основна
          </button>
          {availableParents.map((p) => (
            <button key={p.id} type="button" onClick={() => setParentId(p.id)}
              className={cn('px-4 py-2.5 rounded-xl text-xs font-black transition-all border',
                parentId === p.id 
                  ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg shadow-blue-200 dark:shadow-none' 
                  : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-slate-700 hover:border-gray-200 dark:hover:border-slate-600')}>
              {p.icon} {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">Тип трансакции</label>
        <div className="grid grid-cols-3 gap-2">
          {([['expense', '📤 Разход'], ['income', '📥 Приход'], ['both', '↔️ И двете']] as const).map(([val, label]) => (
            <button key={val} type="button" onClick={() => setType(val)}
              className={cn('p-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all border',
                type === val 
                  ? 'bg-[#4F75FF] text-white border-[#4F75FF] shadow-lg shadow-blue-200 dark:shadow-none' 
                  : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 border-gray-100 dark:border-slate-700 hover:border-gray-200 dark:hover:border-slate-600')}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Икона</label>
        <div className="grid grid-cols-10 gap-1 p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl max-h-28 overflow-y-auto">
          {CATEGORY_ICONS.map((i) => (
            <button key={i} type="button" onClick={() => setIcon(i)}
              className={cn('w-8 h-8 rounded-xl text-lg flex items-center justify-center transition-all',
                icon === i ? 'bg-[#4F75FF] scale-110 shadow' : 'hover:bg-gray-200 dark:hover:bg-slate-700')}>
              {i}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Цвят</label>
        <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl">
          {CATEGORY_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => setColor(c)}
              className={cn('w-8 h-8 rounded-xl transition-all', color === c ? 'scale-125 shadow-lg ring-2 ring-white dark:ring-slate-600 ring-offset-1' : 'hover:scale-110')}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-6">
        {!isNew && onDelete && (
          <button type="button" onClick={() => onDelete(category!.id)}
            className="flex-1 py-5 bg-rose-50 dark:bg-rose-900/20 text-rose-500 font-black uppercase tracking-widest text-[10px] rounded-[24px] hover:bg-rose-100 transition-all border border-rose-100 dark:border-rose-900/30">
            Изтрий
          </button>
        )}
        <button type="submit"
          className="flex-[2] py-5 bg-app-gradient text-white font-black uppercase tracking-widest text-[10px] rounded-[24px] shadow-xl shadow-blue-200 dark:shadow-none active:scale-[0.98] transition-all">
          {isNew ? 'Запази категорията' : 'Обнови категорията'}
        </button>
      </div>
    </form>
  );
}
