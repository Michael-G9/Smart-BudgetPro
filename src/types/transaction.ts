import { TransactionType } from './index';

export interface Transaction {
  id: number;
  amount: number;
  description: string;
  date: string;
  category_id: number;
  category_name?: string;
  category_color?: string;
  category_icon?: string;
  account_id: number;
  account_name?: string;
  to_account_id?: number;
  to_account_name?: string;
  type: TransactionType;
  is_archived: boolean;
}
