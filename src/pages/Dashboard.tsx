import React, { useMemo } from 'react';
import { Transaction } from '../types/transaction';
import { Budget } from '../types/budget';
import { Account } from '../types/account';
import { Category } from '../types/category';
import { SectionCard } from '../components/ui';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { BudgetRow } from '../components/budgets';
import { AccountRow } from '../components/accounts/AccountRow';
import { calculateMonthlyIncome } from '../utils/budgetCalculations';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  accounts: Account[];
  categories: Category[];
  onViewAccounts: () => void;
  onViewBudgets: () => void;
  onViewTransactions: () => void;
  onAccountClick: (id: number) => void;
}

export function Dashboard({
  transactions,
  budgets,
  accounts,
  categories,
  onViewAccounts,
  onViewBudgets,
  onViewTransactions,
  onAccountClick,
}: DashboardProps) {
  const activeTransactions = useMemo(() => 
    transactions.filter(t => !t.is_archived).slice(0, 5),
    [transactions]
  );
  
  const monthlyIncome = useMemo(() => 
    calculateMonthlyIncome(transactions),
    [transactions]
  );

  return (
    <div className="space-y-6">
      <SectionCard title="Моите Сметки" onSeeAll={onViewAccounts}>
        <div className="space-y-3">
          {accounts.map(acc => (
            <AccountRow key={acc.id} account={acc} onClick={() => onAccountClick(acc.id)} />
          ))}
          {accounts.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Няма добавени сметки</p>}
        </div>
      </SectionCard>

      <SectionCard title="Бюджети" onSeeAll={onViewBudgets}>
        <div className="space-y-4">
          {budgets.map(budget => (
            <BudgetRow 
              key={budget.id} 
              budget={budget} 
              transactions={transactions} 
              categories={categories} 
              monthlyIncome={monthlyIncome}
              budgets={budgets}
            />
          ))}
          {budgets.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Няма добавени бюджети</p>}
        </div>
      </SectionCard>

      <SectionCard title="Последни трансакции" onSeeAll={onViewTransactions}>
        <div className="space-y-4">
          {activeTransactions.map(t => (
            <TransactionRow key={t.id} transaction={t} />
          ))}
          {activeTransactions.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Няма трансакции</p>}
        </div>
      </SectionCard>
    </div>
  );
}
