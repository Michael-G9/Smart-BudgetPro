import React, { useMemo } from 'react';
import { AccountDetailsView } from '../components/accounts/AccountRow';
import { Account } from '../types/account';
import { Transaction } from '../types/transaction';
import { Category } from '../types/category';
import { View } from '../types/index';

interface AccountDetailsPageProps {
  account?: Account;
  transactions: Transaction[];
  categories: Category[];
  onBack: () => void;
  onArchive: (id: number) => void;
  isDarkMode: boolean;
}

export function AccountDetailsPage({
  account,
  transactions,
  categories,
  onBack,
  onArchive,
  isDarkMode,
}: AccountDetailsPageProps) {
  const accountTransactions = useMemo(() => {
    if (!account) return [];
    return transactions.filter(t => t.account_id === account.id && !t.is_archived);
  }, [account, transactions]);

  return (
    <AccountDetailsView
      account={account}
      transactions={accountTransactions}
      categories={categories}
      onBack={onBack}
      onArchive={onArchive}
      isDarkMode={isDarkMode}
    />
  );
}
