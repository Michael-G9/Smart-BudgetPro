import React from 'react';
import { ChevronRight, GripVertical } from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── SectionCard ──────────────────────────────────────────────────────────────
export interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  onSeeAll?: () => void;
}

export function SectionCard({ title, children, onSeeAll }: SectionCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white dark:border-slate-800 transition-all p-6">
      <div className="flex justify-between items-center mb-4">
        {onSeeAll ? (
          <button
            onClick={onSeeAll}
            className="font-semibold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest hover:text-[#4F75FF] transition-colors flex items-center gap-2 group"
          >
            {title}
            <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full group-hover:bg-[#4F75FF] transition-colors" />
          </button>
        ) : (
          <h3 className="font-semibold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest">{title}</h3>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── MenuItem ─────────────────────────────────────────────────────────────────
export function MenuItem({
  icon,
  label,
  onClick,
  badge,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-2xl transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className="text-gray-400 group-hover:text-[#4F75FF] transition-colors">{icon}</div>
        <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
          {label}
        </span>
      </div>
      {badge ? (
        <span className="bg-blue-50 dark:bg-blue-900/30 text-[#4F75FF] text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider">
          {badge}
        </span>
      ) : (
        <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
      )}
    </button>
  );
}

// ─── NavButton ────────────────────────────────────────────────────────────────
export function NavButton({
  active,
  icon,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'p-3 rounded-2xl transition-all duration-300 relative',
        active ? 'text-white scale-110' : 'text-white/40 hover:text-white hover:bg-white/10'
      )}
    >
      {icon}
      {active && (
        <motion.div
          layoutId="nav-active"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
        />
      )}
    </button>
  );
}

// ─── FabOption ────────────────────────────────────────────────────────────────
export function FabOption({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="fab-option dark:bg-slate-800 dark:border-slate-700 group">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-gray-100 dark:group-hover:bg-slate-700 transition-colors">
        {icon}
      </div>
    </button>
  );
}

// ─── DragHandle ───────────────────────────────────────────────────────────────
export function DragHandle({ onMouseDown }: { onMouseDown?: (e: React.MouseEvent) => void }) {
  return (
    <div
      onMouseDown={onMouseDown}
      className="cursor-grab active:cursor-grabbing p-1.5 text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
    >
      <GripVertical size={16} />
    </div>
  );
}
