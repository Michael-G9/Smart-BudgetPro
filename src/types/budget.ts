export interface Budget {
  id: number;
  category_id: number;
  amount: number;
  period: string;
  percentage?: number;
}
