export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense' | 'both';
  color: string;
  icon: string;
  parent_id: number | null;
  order_index?: number;
}
