import React, { useState } from 'react';
import { ChevronRight, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Category } from '../../types/category';
import type { TransactionType } from '../../types/index';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface RowProps {
  category: Category;
  allCategories: Category[];
  selectedCategoryId: number | null;
  onSelect: (id: number) => void;
  openMap: Record<number, boolean>;
  onToggle: (id: number, e: React.MouseEvent) => void;
  depth: number;
  key?: React.Key;
}

function CategorySelectorRow({ category, allCategories, selectedCategoryId, onSelect, openMap, onToggle, depth }: RowProps) {
  const children   = allCategories
    .filter((c) => c.parent_id === category.id)
    .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  const isOpen     = openMap[category.id] || false;
  const isSelected = selectedCategoryId === category.id;
  const hasChildren = children.length > 0;
  const isRoot     = depth === 0;

  return (
    <div className={cn('space-y-1', isRoot && 'mb-2')}>
      <div
        className={cn(
          'flex items-center p-3 transition-all duration-200 group cursor-pointer',
          isSelected
            ? 'bg-[#4F75FF] text-white shadow-lg shadow-blue-200 dark:shadow-none rounded-2xl'
            : isRoot
            ? 'bg-white dark:bg-slate-900 rounded-[24px] shadow-[0_4px_15px_rgb(0,0,0,0.03)] border border-white dark:border-slate-800 hover:border-[#4F75FF]/30'
            : 'bg-gray-50/50 dark:bg-white/5 rounded-xl border border-transparent hover:border-[#4F75FF]/20'
        )}
        style={{ marginLeft: depth * 12 }}
        onClick={() => onSelect(category.id)}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mr-3 transition-colors"
          style={{
            backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : category.color + '22',
            border: isSelected ? 'none' : `1.5px solid ${category.color}44`,
          }}
        >
          {category.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{category.name}</p>
        </div>
        {hasChildren && (
          <div className="flex items-center gap-1.5">
            {!isOpen && (
              <div className={cn(
                'flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-tighter',
                isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-400'
              )}>
                <Layers size={10} /> {children.length}
              </div>
            )}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggle(category.id, e); }}
              className={cn('p-3 -mr-2 transition-all hover:bg-black/5 dark:hover:bg-white/5 rounded-xl', isSelected ? 'text-white/70' : 'text-gray-400')}
            >
              <ChevronRight size={20} className={cn('transition-transform duration-200', isOpen && 'rotate-90')} />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }} className="overflow-hidden"
          >
            <div className={cn('pt-1 space-y-1', isRoot && 'pb-2')}>
              {children.map((child) => (
                <CategorySelectorRow key={child.id} category={child} allCategories={allCategories}
                  selectedCategoryId={selectedCategoryId} onSelect={onSelect}
                  openMap={openMap} onToggle={onToggle} depth={depth + 1} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CategorySelectorTree({ categories, selectedCategoryId, onSelect, type }: {
  categories: Category[];
  selectedCategoryId: number | null;
  onSelect: (id: number) => void;
  type: TransactionType;
}) {
  const filtered = categories.filter((c) => c.type === type || c.type === 'both');
  let roots      = filtered.filter((c) => c.parent_id === null).sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  
  // Special handling for income: hide "Приходи" root and show its children as roots
  if (type === 'income') {
    const incomeRootIndex = roots.findIndex(r => r.name === 'Приходи');
    if (incomeRootIndex !== -1) {
      const incomeRoot = roots[incomeRootIndex];
      const incomeChildren = filtered
        .filter(c => c.parent_id === incomeRoot.id)
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
      
      // Replace "Приходи" with its children at the same position
      const newRoots = [...roots];
      newRoots.splice(incomeRootIndex, 1, ...incomeChildren);
      roots = newRoots;
    }
  }

  const [openMap, setOpenMap] = useState<Record<number, boolean>>(() => {
    // Auto-expand all for income type initially
    if (type === 'income') {
      const initialMap: Record<number, boolean> = {};
      filtered.forEach(c => {
        initialMap[c.id] = true;
      });
      return initialMap;
    }
    return {};
  });

  // Update openMap when type changes to income
  React.useEffect(() => {
    if (type === 'income') {
      const newMap: Record<number, boolean> = {};
      filtered.forEach(c => {
        newMap[c.id] = true;
      });
      setOpenMap(newMap);
    }
  }, [type, categories]);

  const toggleOpen = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar py-1">
      {roots.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Няма налични категории</p>}
      {roots.map((root) => (
        <CategorySelectorRow key={root.id} category={root} allCategories={filtered}
          selectedCategoryId={selectedCategoryId} onSelect={onSelect}
          openMap={openMap} onToggle={toggleOpen} depth={0} />
      ))}
    </div>
  );
}
