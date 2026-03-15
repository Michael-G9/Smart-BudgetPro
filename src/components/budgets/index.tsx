import React, { useState, useMemo, useEffect } from 'react';
import { TrendingDown, Plus, Edit2, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { Budget } from '../../types/budget';
import type { Transaction } from '../../types/transaction';
import type { Category } from '../../types/category';
import {
  calculateBudgetSpent,
  calculateBudgetPercent,
  calculateBudgetMax,
  calculateMonthlyIncome,
  getEffectiveBudgetLimit,
} from '../../utils/budgetCalculations';
import { SectionCard } from '../ui';
import { useAppStore } from '../../store/appStore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── BudgetRow ────────────────────────────────────────────────────────────────
export function BudgetRow({
  budget,
  transactions,
  detailed,
  categories,
  monthlyIncome = 0,
  budgets = [],
}: {
  budget: Budget;
  transactions: Transaction[];
  detailed?: boolean;
  categories?: Category[];
  monthlyIncome?: number;
  budgets?: Budget[];
  key?: React.Key;
}) {
  const spent = useMemo(
    () => calculateBudgetSpent(budget, transactions, categories ?? []),
    [budget, transactions, categories]
  );
  
  const limit = useMemo(
    () => getEffectiveBudgetLimit(budget, monthlyIncome, categories ?? [], budgets),
    [budget, monthlyIncome, categories, budgets]
  );

  const percent = calculateBudgetPercent(spent, limit);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-100 dark:bg-white/5 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-400">
            <TrendingDown size={16} />
          </div>
          <span className="font-medium dark:text-gray-200">
            {categories?.find(c => c.id === budget.category_id)?.name || 'Unknown'}
          </span>
        </div>
        <span className="text-gray-400 dark:text-gray-500">
          {budget.percentage !== undefined && budget.percentage !== null && (
            <span className="text-[10px] font-bold text-[#4F75FF] mr-1.5">
              {budget.percentage}%
            </span>
          )}
          <span className="text-black dark:text-white font-semibold">
            {spent.toLocaleString()}
          </span>{' '}
          / {limit.toLocaleString()} €
        </span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-1000',
            percent > 90 ? 'bg-rose-500' : 'bg-[#4F75FF]'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      {detailed && (
        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
          <span>{percent.toFixed(0)}% Използвани</span>
          <span>Оставащи: {(limit - spent).toLocaleString()} €</span>
        </div>
      )}
    </div>
  );
}

// ─── BudgetsCard ──────────────────────────────────────────────────────────────
export function BudgetsCard({
  budgets,
  transactions,
  categories,
  onAdd,
  onEdit,
}: {
  budgets: Budget[];
  transactions: Transaction[];
  categories: Category[];
  onAdd: () => void;
  onEdit: (b: Budget) => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = budgets.find((b) => b.id === selectedId) ?? null;
  const monthlyIncome = useMemo(() => calculateMonthlyIncome(transactions), [transactions]);

  return (
    <SectionCard title="Лимити по категории">
      <div className="space-y-2">
        {budgets.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-4">Няма добавени бюджети</p>
        )}
        {budgets.map((budget) => (
          <div
            key={budget.id}
            onClick={() => setSelectedId((id) => (id === budget.id ? null : budget.id))}
            className={cn(
              'p-3 rounded-2xl cursor-pointer transition-all border-2',
              selectedId === budget.id
                ? 'border-[#4F75FF] bg-blue-50/40 dark:bg-blue-900/10'
                : 'border-transparent hover:bg-gray-50 dark:hover:bg-white/5'
            )}
          >
            <BudgetRow 
              budget={budget} 
              transactions={transactions} 
              detailed 
              categories={categories} 
              monthlyIncome={monthlyIncome}
              budgets={budgets}
            />
          </div>
        ))}

        <div className="flex gap-2 border-t border-slate-50 dark:border-slate-800 pt-3 mt-1">
          <button
            onClick={onAdd}
            className="flex-1 py-3 flex items-center justify-center gap-2 text-[#4F75FF] font-medium text-sm hover:bg-blue-50 dark:hover:bg-slate-800 rounded-2xl transition-all"
          >
            <Plus size={16} /> Добави нов бюджет
          </button>
          <button
            onClick={() => selected && onEdit(selected)}
            disabled={!selected}
            className={cn(
              'flex-1 py-3 flex items-center justify-center gap-2 font-medium text-sm rounded-2xl transition-all',
              selected
                ? 'text-[#4F75FF] hover:bg-blue-50 dark:hover:bg-slate-800'
                : 'text-gray-300 dark:text-slate-600 cursor-not-allowed'
            )}
          >
            <Edit2 size={16} /> Редактирай
          </button>
        </div>
      </div>
    </SectionCard>
  );
}

// ─── BudgetForm ───────────────────────────────────────────────────────────────
export function BudgetForm({
  categories,
  budgets,
  transactions,
  existing,
  onSubmit,
  onCancel,
  onDelete,
}: {
  categories: Category[];
  budgets: Budget[];
  transactions: Transaction[];
  existing?: Budget | null;
  onSubmit: (data: { id?: number; category_id: number; amount: number; period: string; percentage: number }) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const expCats  = categories.filter((c) => c.type !== 'income');
  const rootCats = expCats.filter((c) => c.parent_id === null);

  const usedCatIds = new Set(
    budgets.filter((b) => !existing || b.id !== existing.id).map((b) => b.category_id)
  );

  const [selectedCatId, setSelectedCatId] = useState<number | null>(existing?.category_id ?? null);
  const [openRootIds, setOpenRootIds] = useState<Set<number>>(() => {
    const allRootIds = new Set(categories.filter((c) => c.parent_id === null).map((c) => c.id));
    if (existing) {
      const ec = categories.find((c) => c.id === existing.category_id);
      if (ec?.parent_id) allRootIds.add(ec.parent_id);
    }
    return allRootIds;
  });

  const toggleRoot = (id: number) =>
    setOpenRootIds((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const selectedCatObj = useMemo(
    () => categories.find((c) => c.id === selectedCatId),
    [categories, selectedCatId]
  );

  // Derived parent for label
  const parentCatObj = useMemo(
    () =>
      selectedCatObj?.parent_id
        ? categories.find((c) => c.id === selectedCatObj.parent_id) ?? null
        : null,
    [selectedCatObj, categories]
  );

  const { subMax, rootMax, effectiveMax, isSubCat, parentAmount } = useMemo(
    () => calculateBudgetMax(selectedCatObj, categories, budgets, transactions, existing?.id),
    [selectedCatObj, categories, budgets, transactions, existing?.id]
  );
  const monthlyIncome = rootMax;

  const baseForPercent = isSubCat ? parentAmount : monthlyIncome;

  const allocatedPercent = useMemo(() => {
    if (!selectedCatId) return 0;
    
    const otherBudgets = budgets.filter(b => b.id !== existing?.id);
    
    if (isSubCat) {
      const parentId = selectedCatObj?.parent_id;
      return otherBudgets
        .filter(b => {
          const cat = categories.find(c => c.id === b.category_id);
          return cat?.parent_id === parentId;
        })
        .reduce((sum, b) => sum + (b.percentage ?? 0), 0);
    } else {
      return otherBudgets
        .filter(b => {
          const cat = categories.find(c => c.id === b.category_id);
          return cat?.parent_id === null;
        })
        .reduce((sum, b) => sum + (b.percentage ?? 0), 0);
    }
  }, [budgets, existing?.id, isSubCat, selectedCatObj, categories, selectedCatId]);

  const maxAllowedPercent = Math.max(0, 100 - allocatedPercent);

  const [percent, setPercent]               = useState<number>(10);
  const [amount, setAmount]                 = useState<number>(0);
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);

  // Sync state when existing budget or base changes
  useEffect(() => {
    if (existing) {
      const base = baseForPercent;
      // Use saved percentage if available, otherwise calculate it
      const p = (existing.percentage !== undefined && existing.percentage !== null)
        ? existing.percentage 
        : (base > 0 ? Math.min(100, Math.round((existing.amount / base) * 100)) : 0);
      
      setPercent(p);
      // Calculate amount based on current base and percentage for dynamic feel
      const currentAmount = base > 0 ? Math.round((p / 100) * base) : 0;
      setAmount(currentAmount);
      setSelectedCatId(existing.category_id);
    } else {
      const base = baseForPercent;
      const defAmount = Math.round(base * 0.1);
      setPercent(10);
      setAmount(defAmount);
    }
  }, [existing, baseForPercent]);

  const handleSliderChange = (pct: number) => {
    const capped   = Math.min(maxAllowedPercent, Math.max(0, pct));
    const base     = baseForPercent;
    const computed = Math.round((capped / 100) * base);
    setPercent(capped);
    setAmount(computed);
  };

  const handleSelectCat = (id: number) => {
    if (id === selectedCatId) return;
    setSelectedCatId(id);
    
    const newCatObj   = categories.find((c) => c.id === id);
    const newIsSubCat = (newCatObj?.parent_id ?? null) !== null;
    
    setPercent(10);
    const base = newIsSubCat ? parentAmount : monthlyIncome;
    const def = Math.round(0.1 * base);
    setAmount(def);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatId) return;
    onSubmit({ 
      id: existing?.id,
      category_id: selectedCatId, 
      amount: amount, 
      period: 'monthly',
      percentage: percent
    });
  };

  // ── Category tree picker ──────────────────────────────────────────────────
  const renderTree = () => (
    <div className="space-y-1">
      {rootCats.map((root) => {
        const children    = expCats.filter((c) => c.parent_id === root.id);
        const isOpen      = openRootIds.has(root.id);
        const rootUsed    = usedCatIds.has(root.id);
        const rootSelected = selectedCatId === root.id;

        return (
          <div key={root.id}>
            <div
              onClick={() => {
                if (rootUsed) { toggleRoot(root.id); }
                else { handleSelectCat(root.id); if (children.length > 0) toggleRoot(root.id); }
              }}
              className={cn(
                'flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer',
                rootSelected ? 'shadow-sm' : 'hover:bg-gray-50 dark:hover:bg-white/5'
              )}
              style={
                rootSelected
                  ? { backgroundColor: root.color + '22', border: `2px solid ${root.color}66` }
                  : { border: '2px solid transparent' }
              }
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: root.color + '22', border: `1.5px solid ${root.color}44` }}
              >
                {root.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn('font-bold text-sm dark:text-white', rootSelected && 'text-[#4F75FF]')}>
                  {root.name}
                </p>
                {rootUsed && !rootSelected && (
                  <p className="text-[10px] text-[#4F75FF] font-bold">✓ Има бюджет</p>
                )}
                {!rootUsed && children.length > 0 && (
                  <p className="text-[10px] text-gray-400">
                    {children.length} подкатегор{children.length === 1 ? 'ия' : 'ии'}
                  </p>
                )}
              </div>
              {rootSelected && (
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: root.color }}
                >
                  <span className="text-white text-[10px]">✓</span>
                </div>
              )}
              {children.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggleRoot(root.id); }}
                  className="p-1 text-gray-300 hover:text-gray-500 flex-shrink-0"
                >
                  <ChevronRight
                    size={15}
                    className={cn('transition-transform duration-200', isOpen && 'rotate-90')}
                  />
                </button>
              )}
            </div>

            <AnimatePresence initial={false}>
              {isOpen && children.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <div className="ml-5 pl-3 border-l-2 border-gray-100 dark:border-slate-800 space-y-0.5 py-0.5">
                    {children.map((child) => {
                      const childUsed     = usedCatIds.has(child.id);
                      const childSelected = selectedCatId === child.id;
                      return (
                        <div
                          key={child.id}
                          onClick={() => !childUsed && handleSelectCat(child.id)}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2 rounded-xl transition-all',
                            childUsed && !childSelected
                              ? 'opacity-40 cursor-not-allowed'
                              : childSelected
                              ? 'shadow-sm'
                              : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5'
                          )}
                          style={
                            childSelected
                              ? { backgroundColor: child.color + '22', border: `2px solid ${child.color}66` }
                              : { border: '2px solid transparent' }
                          }
                        >
                          <div
                            className="w-7 h-7 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                            style={{ backgroundColor: child.color + '22' }}
                          >
                            {child.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn('text-sm font-semibold dark:text-gray-200', childSelected && 'text-[#4F75FF]')}>
                              {child.name}
                            </p>
                            <p className="text-[10px] text-gray-400">{root.name}</p>
                          </div>
                          {childSelected && (
                            <div
                              className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: child.color }}
                            >
                              <span className="text-white text-[9px]">✓</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  // ── Limit control ─────────────────────────────────────────────────────────
  const renderLimitControl = () => {
    const base     = baseForPercent;
    const label     = isSubCat ? `Бюджет на „${parentCatObj?.name ?? ''}"` : 'Месечен приход';
    const baseLabel = `${base.toLocaleString()} €`;
    const isOver = (isSubCat ? subMax : effectiveMax) < (amount - (existing?.amount ?? 0));
    const freePercent = Math.max(0, maxAllowedPercent - percent);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex flex-col">
            <span>{label}</span>
            <span className="text-[9px] opacity-60">
              {isSubCat ? 'Базирано на бюджета на родителя' : 'Базирано на реалния месечен поток'}
            </span>
          </div>
          <div className="text-right">
            <span className="font-bold text-gray-600 dark:text-gray-300 block">{baseLabel}</span>
            <span className="text-[9px] text-[#4F75FF] font-bold">
              Свободни: {freePercent}%
            </span>
          </div>
        </div>

        <div className="relative pt-2">
          <input
            type="range" min={0} max={100} step={1}
            value={percent}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#4F75FF] relative z-10"
            style={{
              background: `linear-gradient(to right, #4F75FF 0%, #4F75FF ${percent}%, #e5e7eb ${percent}%, #e5e7eb ${maxAllowedPercent}%, #9ca3af ${maxAllowedPercent}%, #9ca3af 100%)`
            }}
          />
          {/* Visual indicator for the limit */}
          <div 
            className="absolute top-2 left-0 h-2 bg-gray-400/30 dark:bg-gray-600/30 rounded-lg pointer-events-none"
            style={{ left: `${maxAllowedPercent}%`, right: 0 }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-3xl font-black text-[#4F75FF] dark:text-blue-400 w-16 flex-shrink-0">
            {percent}%
          </span>
          <div className="flex-1 text-right">
            <div className="text-2xl font-black dark:text-white transition-colors">
              {amount.toLocaleString()} €
            </div>
            {isOver && (
              <p className="text-[10px] text-amber-500 font-bold mt-0.5">
                ⚠️ Надвишава наличните средства ({(isSubCat ? subMax : effectiveMax).toLocaleString()} €)
              </p>
            )}
            {percent === maxAllowedPercent && maxAllowedPercent < 100 && (
              <p className="text-[10px] text-[#4F75FF] font-bold mt-0.5">
                Достигнат общ лимит от 100%
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="space-y-3">
        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Категория</label>
        <div className="max-h-64 overflow-y-auto custom-scrollbar -mx-1 px-1">
          {renderTree()}
        </div>
      </div>

      {selectedCatId && (
        <div className="space-y-3">
          <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Месечен лимит</label>
          {renderLimitControl()}
        </div>
      )}

      <button
        type="submit"
        disabled={!selectedCatId}
        className={cn(
          'w-full py-4 font-bold rounded-2xl transition-all',
          selectedCatId
            ? 'bg-app-gradient text-white shadow-lg shadow-blue-200 dark:shadow-none active:scale-[0.98]'
            : 'bg-gray-100 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
        )}
      >
        {existing ? 'Запази промените' : 'Добави бюджет'}
      </button>

      {onDelete && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onDelete()}
            className="w-full py-3 text-rose-400 text-sm font-bold hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-2xl transition-all"
          >
            Изтрий бюджета
          </button>
        </div>
      )}
    </form>
  );
}
