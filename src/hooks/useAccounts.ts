import { useAppStore } from '../store/appStore';

export function useAccounts() {
  const accounts = useAppStore((s) => s.accounts);
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  
  return {
    accounts,
    totalBalance,
  };
}
