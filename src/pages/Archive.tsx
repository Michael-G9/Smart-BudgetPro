import React, { useMemo } from 'react';
import { ChevronLeft, Archive, Trash2, RefreshCw } from 'lucide-react';
import { Transaction } from '../types/transaction';
import { View } from '../types/index';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { SectionCard } from '../components/ui';

interface ArchivePageProps {
  transactions: Transaction[];
  setView: (view: View) => void;
  onRestore: (id: number) => void;
  onDelete: (id: number) => void;
}

export function ArchivePage({
  transactions,
  setView,
  onRestore,
  onDelete,
}: ArchivePageProps) {
  const archivedTransactions = useMemo(() => {
    return transactions
      .filter(t => t.is_archived)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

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

      <div className="bg-slate-800 p-8 rounded-[32px] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1 uppercase tracking-widest font-bold">Кошче</p>
          <h2 className="text-4xl font-bold">Архив</h2>
          <p className="text-white/60 text-xs mt-2 font-medium">Възстановете или изтрийте за постоянно</p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Archive size={160} />
        </div>
      </div>

      <SectionCard title={`${archivedTransactions.length} Архивирани трансакции`}>
        <div className="space-y-4">
          {archivedTransactions.map(t => (
            <TransactionRow 
              key={t.id} 
              transaction={t} 
              onRestore={onRestore}
              onDelete={onDelete}
            />
          ))}
          {archivedTransactions.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400 text-sm">Архивът е празен</p>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
