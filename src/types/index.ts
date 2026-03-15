export type TransactionType = 'income' | 'expense' | 'transfer';
export type View = 
  | 'dashboard' 
  | 'accounts' 
  | 'account-details' 
  | 'budgets' 
  | 'stats' 
  | 'transactions' 
  | 'recurring' 
  | 'archive' 
  | 'calendar' 
  | 'categories' 
  | 'tools-db' 
  | 'tools-calc' 
  | 'tools-percent' 
  | 'tools-currency';

export interface Notification {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  date: string;
}

export interface RecurringPayment {
  id: number;
  name: string;
  amount: number;
  category_id: number;
  category_name?: string;
  category_color?: string;
  category_icon?: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  next_date: string;
  account_id: number;
  is_trial: boolean;
  trial_end_date?: string;
  last_paid_date?: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  notification_enabled: boolean;
  notification_period: number;
  notification_time?: string;
}

export interface Stats {
  summary: {
    income: number;
    expense: number;
    balance: number;
  };
  categorySpending: {
    name: string;
    value: number;
    color: string;
  }[];
}
