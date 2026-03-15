import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Trash2, RefreshCw, ArrowLeftRight, Info, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { bg } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Transaction } from '../../types/transaction';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function TransactionRow({
  transaction,
  onArchive,
  onDelete,
  onRestore,
  showInfo = false,
}: {
  transaction: Transaction;
  onArchive?: (id: number) => void;
  onDelete?: (id: number) => void;
  onRestore?: (id: number) => void;
  showInfo?: boolean;
  key?: React.Key;
}) {
  const [showDescription, setShowDescription] = useState(false);

  return (
    <div className="flex items-center justify-between group">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center shadow-sm',
            transaction.type === 'income'
              ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500'
              : transaction.type === 'transfer'
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
              : 'bg-rose-50 dark:bg-rose-900/20 text-rose-500'
          )}
        >
          {transaction.type === 'income' ? (
            <TrendingUp size={20} />
          ) : transaction.type === 'transfer' ? (
            <ArrowLeftRight size={20} />
          ) : (
            <TrendingDown size={20} />
          )}
        </div>
        <div>
          <p className="font-bold text-sm text-slate-900 dark:text-white">
            {transaction.type === 'transfer' 
              ? 'Прехвърляне между сметки' 
              : (transaction.category_name || 'Unknown')}
          </p>
          {transaction.type === 'transfer' && (
            <p className="text-[10px] text-[#4F75FF] font-bold">
              {transaction.account_name} → {transaction.to_account_name}
            </p>
          )}
          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest">
            {format(parseISO(transaction.date), 'dd.MM.yyyy HH:mm', { locale: bg })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={cn(
            'font-semibold text-sm',
            transaction.type === 'income'
              ? 'text-emerald-500'
              : transaction.type === 'transfer'
              ? 'text-blue-500'
              : 'text-gray-900 dark:text-white'
          )}
        >
          {transaction.type === 'income' ? '+' : transaction.type === 'transfer' ? '' : '-'}
          {(transaction.amount ?? 0).toLocaleString()} €
        </span>

        <div className="flex items-center gap-1">
          {showInfo && (
            <button
              onClick={() => setShowDescription(true)}
              className="p-1.5 text-gray-400 hover:text-[#4F75FF] hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Виж описание"
            >
              <Info size={14} />
            </button>
          )}

          {!!transaction.is_archived && onRestore && (
            <button
              onClick={() => onRestore(transaction.id)}
              className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-all"
              title="Възстанови"
            >
              <RefreshCw size={14} />
            </button>
          )}

          {onDelete && (
            <button
              onClick={() => onDelete(transaction.id)}
              className="p-1 text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showDescription && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDescription(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold dark:text-white">Описание</h3>
                <button
                  onClick={() => setShowDescription(false)}
                  className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-400"
                >
                  <X size={20} />
                </button>
              </div>
              <p className={cn(
                "leading-relaxed",
                transaction.description ? "text-slate-600 dark:text-slate-300" : "text-gray-400 italic"
              )}>
                {transaction.description || 'Няма описание'}
              </p>
              <button
                onClick={() => setShowDescription(false)}
                className="mt-8 w-full py-4 bg-app-gradient text-white font-bold rounded-2xl shadow-lg active:scale-[0.98] transition-all"
              >
                Затвори
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
