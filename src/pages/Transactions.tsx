import React, { useState, useMemo } from 'react';
import { ChevronLeft, Search, Filter, ArrowUpCircle, ArrowDownCircle, ArrowLeftRight } from 'lucide-react';
import { Transaction } from '../types/transaction';
import { Category } from '../types/category';
import { View } from '../types/index';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { SectionCard } from '../components/ui';

interface TransactionsPageProps {
  transactions: Transaction[];
  categories: Category[];
  setView: (view: View) => void;
  onArchive: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TransactionsPage({
  transactions,
  categories,
  setView,
  onArchive,
  onDelete,
}: TransactionsPageProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => !t.is_archived)
      .filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase()) ||
                            (t.category_name || '').toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === 'all' || t.type === typeFilter;
        const matchesCategory = selectedCategory === 'all' || t.category_name === selectedCategory;
        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, search, typeFilter, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center gap-1 p-2 -ml-2 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ChevronLeft size={24} />
          <span className="font-bold">Назад</span>
        </button>
      </div>

      <div className="bg-app-gradient p-8 rounded-[32px] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1 uppercase tracking-widest font-bold">История</p>
          <h2 className="text-4xl font-bold">Трансакции</h2>
          <p className="text-white/60 text-xs mt-2 font-medium">Всички ваши приходи и разходи</p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Search size={160} />
        </div>
      </div>

      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Търсене..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 rounded-2xl border border-transparent focus:border-[#4F75FF] focus:ring-0 shadow-sm transition-all dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === 'all' 
                ? 'bg-[#4F75FF] text-white shadow-md' 
                : 'bg-white dark:bg-slate-900 text-gray-400 border border-gray-100 dark:border-slate-800'
              }`}
            >
              Всички
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                typeFilter === 'income' 
                ? 'bg-emerald-500 text-white shadow-md' 
                : 'bg-white dark:bg-slate-900 text-gray-400 border border-gray-100 dark:border-slate-800'
              }`}
            >
              <ArrowUpCircle size={14} /> Приходи
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                typeFilter === 'expense' 
                ? 'bg-rose-500 text-white shadow-md' 
                : 'bg-white dark:bg-slate-900 text-gray-400 border border-gray-100 dark:border-slate-800'
              }`}
            >
              <ArrowDownCircle size={14} /> Разходи
            </button>
            <button
              onClick={() => setTypeFilter('transfer')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                typeFilter === 'transfer' 
                ? 'bg-blue-500 text-white shadow-md' 
                : 'bg-white dark:bg-slate-900 text-gray-400 border border-gray-100 dark:border-slate-800'
              }`}
            >
              <ArrowLeftRight size={14} /> Преводи
            </button>
          </div>
        </div>

        <SectionCard title={`${filteredTransactions.length} Трансакции`}>
          <div className="space-y-4">
            {filteredTransactions.map(t => (
              <TransactionRow 
                key={t.id} 
                transaction={t} 
                onArchive={onArchive}
                onDelete={onDelete}
                showInfo={true}
              />
            ))}
            {filteredTransactions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 text-sm">Няма намерени трансакции</p>
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
