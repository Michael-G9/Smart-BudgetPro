import React, { useState } from 'react';
import {
  Banknote, CreditCard, Landmark, Wallet, PiggyBank,
  Edit2, Trash2, MoreVertical, GripVertical, ChevronLeft,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Tooltip,
} from 'recharts';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { Account } from '../../types/account';
import type { Transaction } from '../../types/transaction';
import type { Category } from '../../types/category';
import { SectionCard } from '../ui';
import { TransactionRow } from '../transactions/TransactionRow';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── AccountRow ───────────────────────────────────────────────────────────────
export interface AccountRowProps {
  account: Account;
  showOptions?: boolean;
  isSortable?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  key?: React.Key;
}

export function AccountRow({
  account,
  showOptions,
  isSortable,
  onEdit,
  onDelete,
  onClick,
}: AccountRowProps) {
  const sortable = useSortable({ id: account.id, disabled: !isSortable });
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = sortable;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  const Icon =
    account.icon === 'cash' ? Banknote : account.icon === 'card' ? CreditCard : account.icon === 'bank' ? Landmark : PiggyBank;
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn('relative', isDragging && 'opacity-50 z-50')}
    >
      <div
        onClick={() => onClick?.()}
        className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-white/5 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          {isSortable && (
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 text-slate-300 hover:text-slate-500 transition-colors"
            >
              <GripVertical size={16} />
            </div>
          )}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm text-slate-700 dark:text-slate-200">
              <Icon size={20} />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-slate-900 dark:text-slate-100">
                  {account.name}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            {(account.balance ?? 0).toLocaleString()} {account.currency}
          </span>
          {showOptions && (
            <button
              onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
              className="p-1 text-slate-300 hover:text-[#4F75FF] transition-colors"
            >
              <MoreVertical size={18} />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-50 dark:border-slate-700 z-20 overflow-hidden"
            >
              <div className="p-2 space-y-1">
                <button
                  onClick={() => { onEdit?.(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 p-3 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <Edit2 size={16} /> Редактирай
                </button>
                <button
                  onClick={() => { onDelete?.(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 p-3 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
                >
                  <Trash2 size={16} /> Изтрий
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── AccountDetailsView ───────────────────────────────────────────────────────
export function AccountDetailsView({
  account,
  transactions,
  categories,
  onBack,
  onArchive,
  isDarkMode,
}: {
  account?: Account;
  transactions: Transaction[];
  categories: Category[];
  onBack: () => void;
  onArchive: (id: number) => void;
  isDarkMode: boolean;
}) {
  if (!account) return null;

  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes  = transactions.filter((t) => t.type === 'income');
  const totalExpenses = expenses.reduce((a, t) => a + t.amount, 0);
  const totalIncomes  = incomes.reduce((a, t) => a + t.amount, 0);

  const categoryBreakdown = categories
    .map((cat) => {
      const amount = expenses
        .filter((t) => t.category_id === cat.id)
        .reduce((a, t) => a + t.amount, 0);
      return {
        name: cat.name,
        value: amount,
        color: cat.color,
        percentage: totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0',
      };
    })
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1 p-2 -ml-2 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors mb-2"
      >
        <ChevronLeft size={24} />
        <span className="font-bold">Назад</span>
      </button>

      {/* Header card */}
      <div className="bg-app-gradient p-8 rounded-[32px] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1 uppercase tracking-widest font-bold">
            {account.name}
          </p>
          <h2 className="text-4xl font-bold mb-4">
            {(account.balance ?? 0).toLocaleString()} {account.currency}
          </h2>
          <div className="flex gap-3 flex-wrap">
            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-white/60">Трансакции</p>
              <p className="font-bold">{transactions.length}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-white/60">Приходи</p>
              <p className="font-bold text-emerald-300">
                {(totalIncomes ?? 0).toLocaleString()} {account.currency}
              </p>
            </div>
            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl">
              <p className="text-[10px] uppercase font-bold text-white/60">Разходи</p>
              <p className="font-bold text-rose-300">
                {(totalExpenses ?? 0).toLocaleString()} {account.currency}
              </p>
            </div>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Wallet size={160} />
        </div>
      </div>

      {/* Pie chart */}
      {categoryBreakdown.length > 0 && (
        <SectionCard title="Разпределение на разходите по категории">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryBreakdown.map((entry, i) => (
                    <Cell key={`cell-${i}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    fontSize: 12,
                    backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                  }}
                  formatter={(value: number) => [`${(value ?? 0).toLocaleString()} ${account.currency}`]}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-col gap-2 pb-1">
            {categoryBreakdown.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 truncate">
                    {entry.name}
                  </span>
                </div>
                <span className="text-xs font-bold text-gray-400 flex-shrink-0">
                  {entry.percentage}%
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Transaction history */}
      <SectionCard title="История на трансакциите">
        <div
          className={cn(
            'space-y-4',
            transactions.length > 6 && 'max-h-[340px] overflow-y-auto pr-1 custom-scrollbar'
          )}
        >
          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">Няма трансакции за тази сметка</p>
            </div>
          ) : (
            transactions.map((t) => (
              <TransactionRow key={t.id} transaction={t} onArchive={onArchive} />
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
