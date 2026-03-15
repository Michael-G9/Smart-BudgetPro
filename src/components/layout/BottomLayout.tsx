import React from 'react';
import { Home, PieChart, BarChart2, Plus, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { View } from '../../types/index';
import { NavButton, FabOption } from '../ui';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── BalanceSection ───────────────────────────────────────────────────────────
export function BalanceSection({
  show,
  totalBalance,
}: {
  show: boolean;
  totalBalance: number;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="relative z-10 px-6 pt-4 pb-8 text-center text-white overflow-hidden"
        >
          <p className="text-4xl font-bold mb-1">{(totalBalance ?? 0).toLocaleString()} €</p>
          <p className="text-white/70 text-sm">Общ баланс</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── FabMenu ─────────────────────────────────────────────────────────────────
export function FabMenu({
  isOpen,
  onClose,
  onAddIncome,
  onAddExpense,
  onTransfer,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAddIncome: () => void;
  onAddExpense: () => void;
  onTransfer: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-32 right-6 z-50 flex flex-col items-end gap-4"
          >
            <FabOption
              icon={<ArrowRightLeft size={20} className="text-blue-500" />}
              label="Прехвърли пари"
              onClick={onTransfer}
            />
            <FabOption
              icon={<TrendingUp size={20} className="text-emerald-500" />}
              label="Добави Приход"
              onClick={onAddIncome}
            />
            <FabOption
              icon={<TrendingDown size={20} className="text-rose-500" />}
              label="Добави Разход"
              onClick={onAddExpense}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── BottomNav ────────────────────────────────────────────────────────────────
export function BottomNav({
  view,
  isFabOpen,
  setView,
  toggleFab,
}: {
  view: View;
  isFabOpen: boolean;
  setView: (v: View) => void;
  toggleFab: () => void;
}) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[450px] h-24 bg-[#4F75FF] z-30 flex items-center justify-around px-6 shadow-[0_-10px_40px_rgba(79,117,255,0.3)]">
      <NavButton active={view === 'dashboard'} icon={<Home size={24} />} onClick={() => setView('dashboard')} />
      <NavButton active={view === 'budgets'}   icon={<PieChart size={24} />} onClick={() => setView('budgets')} />
      <NavButton active={view === 'stats'}     icon={<BarChart2 size={24} />} onClick={() => setView('stats')} />
      <button
        onClick={toggleFab}
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl',
          isFabOpen ? 'bg-white text-[#4F75FF] rotate-45' : 'bg-white/30 text-white backdrop-blur-md'
        )}
      >
        <Plus size={36} />
      </button>
    </nav>
  );
}
