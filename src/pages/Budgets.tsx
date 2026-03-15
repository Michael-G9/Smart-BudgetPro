import React, { useMemo } from 'react';
import { ChevronLeft, Plus } from 'lucide-react';
import { BudgetsCard } from '../components/budgets';
import { calculateMonthlyIncome } from '../utils/budgetCalculations';
import { Budget } from '../types/budget';
import { Transaction } from '../types/transaction';
import { Category } from '../types/category';
import { View } from '../types/index';

interface BudgetsPageProps {
  budgets: Budget[];
  transactions: Transaction[];
  categories: Category[];
  onAddBudget: () => void;
  onEditBudget: (budget: Budget) => void;
  setView: (view: View) => void;
}

export function BudgetsPage({
  budgets,
  transactions,
  categories,
  onAddBudget,
  onEditBudget,
  setView,
}: BudgetsPageProps) {
  const monthlyIncome = useMemo(() => 
    calculateMonthlyIncome(transactions),
    [transactions]
  );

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

      <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Приходи за месеца</p>
            <p className="text-2xl font-black text-[#4F75FF]">{monthlyIncome.toLocaleString()} €</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">База за проценти</p>
            <p className="text-xs font-bold dark:text-gray-300">Месечен поток</p>
          </div>
        </div>
        <p className="mt-4 text-[10px] text-gray-400 leading-relaxed">
          Вашите бюджети са базирани на реалните приходи за текущия месец. 
          Ако нямате приходи, лимитите ще бъдат 0 €, но зададените проценти ще се запазят.
        </p>
      </div>

      <BudgetsCard
        budgets={budgets}
        transactions={transactions}
        categories={categories}
        onAdd={onAddBudget}
        onEdit={onEditBudget}
      />
    </div>
  );
}
