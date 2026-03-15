import React from 'react';
import { Plus, ChevronLeft } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { AccountRow } from '../components/accounts/AccountRow';
import { SectionCard } from '../components/ui';
import { Account } from '../types/account';
import { View } from '../types/index';
import { useAppStore } from '../store/appStore';

interface AccountsPageProps {
  accounts: Account[];
  totalBalance: number;
  onAccountClick: (id: number) => void;
  onAddAccount: () => void;
  onEditAccount: (account: Account) => void;
  onDeleteAccount: (id: number) => void;
  setView: (view: View) => void;
}

export function AccountsPage({
  accounts,
  totalBalance,
  onAccountClick,
  onAddAccount,
  onEditAccount,
  onDeleteAccount,
  setView,
}: AccountsPageProps) {
  const handleReorderAccounts = useAppStore((state) => state.handleReorderAccounts);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = accounts.findIndex((acc) => acc.id === active.id);
      const newIndex = accounts.findIndex((acc) => acc.id === over.id);
      const newAccounts = arrayMove(accounts, oldIndex, newIndex);
      handleReorderAccounts(newAccounts.map((acc) => acc.id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center gap-1 p-2 -ml-2 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ChevronLeft size={24} />
          <span className="font-bold">Назад</span>
        </button>
      </div>

      <SectionCard title="Всички сметки">
        <div className="space-y-3">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={accounts.map((acc) => acc.id)}
              strategy={verticalListSortingStrategy}
            >
              {accounts.map((acc) => (
                <AccountRow
                  key={acc.id}
                  account={acc}
                  showOptions
                  isSortable
                  onClick={() => onAccountClick(acc.id)}
                  onEdit={() => onEditAccount(acc)}
                  onDelete={() => onDeleteAccount(acc.id)}
                />
              ))}
            </SortableContext>
          </DndContext>

          {accounts.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-8">Няма добавени сметки</p>
          )}
          
          <button
            onClick={onAddAccount}
            className="w-full mt-4 py-4 flex items-center justify-center gap-2 text-[#4F75FF] font-bold border-2 border-dashed border-[#4F75FF]/20 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all"
          >
            <Plus size={20} /> Добави сметка
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
