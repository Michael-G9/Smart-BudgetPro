import { Budget } from '../types/budget';
import { Transaction } from '../types/transaction';
import { Category } from '../types/category';

export function calculateBudgetSpent(budget: Budget, transactions: Transaction[], categories: Category[]) {
  const categoryIds = new Set([budget.category_id]);
  
  // Find subcategories if any
  const budgetCategory = categories.find(c => c.id === budget.category_id);
  if (budgetCategory) {
    const subCats = categories.filter(c => c.parent_id === budgetCategory.id);
    subCats.forEach(c => categoryIds.add(c.id));
  }

  return transactions
    .filter(t => t.type === 'expense' && categoryIds.has(t.category_id) && !t.is_archived)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateBudgetPercent(spent: number, limit: number) {
  if (limit === 0) return 0;
  return Math.min(100, (spent / limit) * 100);
}

export function calculateMonthlyIncome(transactions: Transaction[]) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return transactions
    .filter(t => {
      if (t.type !== 'income' || t.is_archived) return false;
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getEffectiveBudgetLimit(
  budget: Budget, 
  monthlyIncome: number, 
  categories: Category[] = [], 
  budgets: Budget[] = [],
  visitedIds: Set<number> = new Set()
): number {
  if (!budget) return 0;
  
  // Prevent infinite recursion
  if (visitedIds.has(budget.id)) return budget.amount || 0;
  visitedIds.add(budget.id);

  if (budget.percentage !== undefined && budget.percentage !== null && budget.percentage > 0) {
    const cat = categories.find(c => c.id === budget.category_id);
    if (cat?.parent_id) {
      const parentBudget = budgets.find(b => b.category_id === cat.parent_id);
      if (parentBudget && parentBudget.id !== budget.id) {
        // Sub-budget is a percentage of the parent's effective limit
        const parentLimit = getEffectiveBudgetLimit(parentBudget, monthlyIncome, categories, budgets, visitedIds);
        return Math.round((budget.percentage / 100) * parentLimit);
      }
    }
    // Top-level budget is a percentage of monthly income
    return Math.round((budget.percentage / 100) * monthlyIncome);
  }
  return budget.amount || 0;
}

export function calculateBudgetMax(
  selectedCat: Category | undefined,
  categories: Category[],
  budgets: Budget[],
  transactions: Transaction[],
  excludeBudgetId?: number
) {
  const monthlyIncome = calculateMonthlyIncome(transactions);

  const totalBudgeted = budgets
    .filter(b => b.id !== excludeBudgetId)
    .reduce((sum, b) => sum + getEffectiveBudgetLimit(b, monthlyIncome, categories, budgets), 0);

  const rootMax = monthlyIncome;
  const effectiveMax = Math.max(0, rootMax - totalBudgeted);
  
  let subMax = 0;
  let parentAmount = 0;
  const isSubCat = !!selectedCat?.parent_id;
  
  if (isSubCat) {
    const parent = categories.find(c => c.id === selectedCat?.parent_id);
    if (parent) {
      const parentBudget = budgets.find(b => b.category_id === parent.id);
      if (parentBudget) {
        parentAmount = getEffectiveBudgetLimit(parentBudget, monthlyIncome, categories, budgets);
        const otherSubBudgets = budgets
          .filter(b => {
            if (b.id === excludeBudgetId) return false;
            const cat = categories.find(c => c.id === b.category_id);
            return cat?.parent_id === parent.id;
          })
          .reduce((sum, b) => sum + getEffectiveBudgetLimit(b, monthlyIncome, categories, budgets), 0);
        
        subMax = Math.max(0, parentAmount - otherSubBudgets);
      }
    }
  }

  return {
    subMax,
    rootMax,
    parentAmount,
    effectiveMax: isSubCat ? subMax : effectiveMax,
    isSubCat
  };
}
