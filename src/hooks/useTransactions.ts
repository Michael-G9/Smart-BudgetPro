import { useAppStore } from '../store/appStore';

export function useTransactions() {
  const transactions = useAppStore((s) => s.transactions);
  const activeTransactions = transactions.filter((t) => !t.is_archived);
  
  return {
    transactions,
    activeTransactions,
  };
}
