import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { View } from '../../types/index';
import type { Notification } from '../../types/index';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const VIEW_LABELS: Partial<Record<View, string>> = {
  dashboard:    'Начало',
  accounts:     'Сметки',
  budgets:      'Бюджети',
  recurring:    'Абонаменти',
  calendar:     'Календар',
  categories:   'Категории',
  transactions: 'Трансакции',
  stats:        'Статистика',
  archive:      'Архив',
  'tools-db':      'База данни',
  'tools-calc':    'Калкулатор',
  'tools-percent': 'Процентен калкулатор',
  'tools-currency': 'Конвертор на валути',
  'account-details': 'Детайли за сметка',
};

export function TopBar({
  view,
  notifications,
  onMenuOpen,
  onNotificationsOpen,
}: {
  view: View;
  notifications: Notification[];
  onMenuOpen: () => void;
  onNotificationsOpen: () => void;
}) {
  const hasUnread = notifications.some((n) => !n.is_read);

  return (
    <header className={cn(
      "relative z-20 p-6 flex justify-between items-center text-white transition-all duration-300",
      view === 'dashboard' ? "bg-transparent" : "bg-[#4F75FF] shadow-lg"
    )}>
      <button
        onClick={onMenuOpen}
        className="p-2 hover:bg-white/10 rounded-xl transition-colors"
      >
        <Menu size={24} />
      </button>

      <h1 className="text-xl font-bold tracking-tight">
        {VIEW_LABELS[view] ?? 'FinTrack'}
      </h1>

      <button
        onClick={onNotificationsOpen}
        className="p-2 hover:bg-white/10 rounded-xl transition-colors relative"
      >
        <Bell size={24} />
        {hasUnread && (
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#4F75FF]" />
        )}
      </button>
    </header>
  );
}
