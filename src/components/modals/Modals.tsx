/**
 * Modals.tsx — Modal Registry and UI Components
 * 
 * Purpose:
 *  - Central registry for all modal dialogs and bottom sheets in the application.
 *  - Handles the rendering of forms for transactions, accounts, budgets, recurring payments, and calendar events.
 *  - Manages confirmation dialogs for deletions and payments.
 * 
 * Functions:
 *  - Sheet({ open, onClose, title, children, scrollable }): Reusable bottom-sheet component with animations.
 *  - Modals(props): Main component that conditionally renders modals based on application state.
 */
import React from 'react';
import { X, Bell, Trash2, Banknote } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { format, parseISO } from 'date-fns';
import { bg } from 'date-fns/locale';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppStore } from '../../store/appStore';

import type { Account }         from '../../types/account';
import type { Category }        from '../../types/category';
import type { Budget }          from '../../types/budget';
import type { Transaction }     from '../../types/transaction';
import type { Notification, RecurringPayment, CalendarEvent, TransactionType } from '../../types/index';

import {
  AddTransactionForm, AccountForm, TransferForm,
  SubscriptionForm, EventForm,
} from '../forms';
import { BudgetForm } from '../budgets';

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

// ── Reusable bottom sheet wrapper ─────────────────────────────────────────────
function Sheet({
  open, onClose, title, children, scrollable = false,
}: {
  open: boolean; onClose: () => void; title: string;
  children: React.ReactNode; scrollable?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              'relative w-full max-w-[450px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-t-[40px] p-8 pb-12 shadow-2xl',
              scrollable && 'max-h-[85vh] overflow-y-auto custom-scrollbar'
            )}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold dark:text-white">{title}</h2>
              <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-400">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────
export interface ModalsProps {
  // data
  accounts: Account[];
  categories: Category[];
  budgets: Budget[];
  transactions: Transaction[];
  notifications: Notification[];

  // add transaction
  showAddModal: { open: boolean; type: TransactionType };
  onCloseAddModal: () => void;
  handleAddTransaction: (data: any) => void;

  // account
  showAccountModal: { open: boolean; account?: Account };
  onCloseAccountModal: () => void;
  handleAccountAction: (action: string, data: any) => void;

  // transfer
  showTransferModal: boolean;
  onCloseTransferModal: () => void;
  handleTransfer: (data: any) => void;

  // subscription
  showSubscriptionModal: { open: boolean; subscription?: RecurringPayment };
  onCloseSubscriptionModal: () => void;
  handleSubscriptionAction: (action: string, data: any) => void;

  // pay confirm
  showPayConfirm: { open: boolean; subscription?: RecurringPayment };
  onClosePayConfirm: () => void;
  handlePaySubscription: (sub: RecurringPayment) => void;

  // event
  showEventModal: { open: boolean; event?: CalendarEvent };
  onCloseEventModal: () => void;
  selectedDate: Date;
  handleEventAction: (action: string, data: any) => void;

  // budgets
  showAddBudgetModal: boolean;
  onCloseAddBudgetModal: () => void;
  handleAddBudget: (data: any) => void;
  editBudget: Budget | null;
  onCloseEditBudget: () => void;
  handleEditBudget: (data: any) => void;

  // delete confirm
  showDeleteConfirm: { open: boolean; type?: 'account' | 'transaction' | 'budget' | 'subscription' | 'category' | 'event' | 'notification'; id?: number };
  onCloseDeleteConfirm: () => void;
  handleDeleteTransaction: (id: number) => void;
  handleDeleteBudget: (id: number) => void;
  handleCategoryAction: (action: string, data: any) => void;

  // notifications
  showNotificationModal: boolean;
  onCloseNotificationModal: () => void;
  handleNotificationAction: (action: string, id?: number) => void;
}

// ── Main component ────────────────────────────────────────────────────────────
export function Modals({
  accounts, categories, budgets, transactions, notifications,
  showAddModal, onCloseAddModal, handleAddTransaction,
  showAccountModal, onCloseAccountModal, handleAccountAction,
  showTransferModal, onCloseTransferModal, handleTransfer,
  showSubscriptionModal, onCloseSubscriptionModal, handleSubscriptionAction,
  showPayConfirm, onClosePayConfirm, handlePaySubscription,
  showEventModal, onCloseEventModal, selectedDate, handleEventAction,
  showAddBudgetModal, onCloseAddBudgetModal, handleAddBudget,
  editBudget, onCloseEditBudget, handleEditBudget, handleDeleteBudget,
  showDeleteConfirm, onCloseDeleteConfirm, handleDeleteTransaction, handleCategoryAction,
  showNotificationModal, onCloseNotificationModal, handleNotificationAction,
}: ModalsProps) {
  const setShowDeleteConfirm = useAppStore(s => s.setShowDeleteConfirm);
  return (
    <>
      {/* Add Transaction */}
      <Sheet
        open={showAddModal.open} onClose={onCloseAddModal}
        title={showAddModal.type === 'income' ? 'Добави Приход' : 'Добави Разход'}
        scrollable
      >
        <AddTransactionForm
          type={showAddModal.type} accounts={accounts} categories={categories}
          onSubmit={handleAddTransaction}
        />
      </Sheet>

      {/* Add/Edit Account */}
      <Sheet
        open={showAccountModal.open} onClose={onCloseAccountModal}
        title={showAccountModal.account ? 'Редактирай Сметка' : 'Нова Сметка'}
        scrollable
      >
        <AccountForm
          account={showAccountModal.account}
          onSubmit={(data) => handleAccountAction(showAccountModal.account ? 'edit' : 'add', data)}
        />
      </Sheet>

      {/* Transfer */}
      <Sheet open={showTransferModal} onClose={onCloseTransferModal} title="Прехвърли пари" scrollable>
        <TransferForm accounts={accounts} onSubmit={handleTransfer} />
      </Sheet>

      {/* Subscription */}
      <Sheet
        open={showSubscriptionModal.open} onClose={onCloseSubscriptionModal}
        title={showSubscriptionModal.subscription ? 'Редактирай абонамент' : 'Нов абонамент'}
        scrollable
      >
        <SubscriptionForm
          subscription={showSubscriptionModal.subscription}
          accounts={accounts} categories={categories}
          onSubmit={(data) => handleSubscriptionAction(showSubscriptionModal.subscription ? 'edit' : 'add', data)}
          onDelete={(id) => {
            setShowDeleteConfirm({ open: true, type: 'subscription', id });
            onCloseSubscriptionModal();
          }}
        />
      </Sheet>

      {/* Pay Confirmation */}
      <AnimatePresence>
        {showPayConfirm.open && showPayConfirm.subscription && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onClosePayConfirm} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#4F75FF]">
                <Banknote size={40} />
              </div>
              <h3 className="text-xl font-bold dark:text-white mb-2">Потвърждение на плащане</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">
                Сигурни ли сте, че искате да платите абонамента{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                  „{showPayConfirm.subscription.name}"
                </span>{' '}
                на стойност{' '}
                <span className="font-bold text-[#4F75FF]">{showPayConfirm.subscription.amount} €</span>?
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handlePaySubscription(showPayConfirm.subscription!)}
                  className="w-full py-4 bg-app-gradient text-white font-bold rounded-2xl shadow-lg active:scale-[0.98] transition-all"
                >
                  Потвърди плащането
                </button>
                <button onClick={onClosePayConfirm}
                  className="w-full py-4 bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all">
                  Отказ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Event */}
      <Sheet
        open={showEventModal.open} onClose={onCloseEventModal}
        title={showEventModal.event ? 'Редактирай събитие' : 'Ново събитие'}
        scrollable
      >
        <EventForm
          event={showEventModal.event} date={selectedDate}
          onSubmit={(data) => handleEventAction(showEventModal.event ? 'edit' : 'add', data)}
          onDelete={(id) => {
            setShowDeleteConfirm({ open: true, type: 'event', id });
            onCloseEventModal();
          }}
        />
      </Sheet>

      {/* Add Budget */}
      <Sheet open={showAddBudgetModal} onClose={onCloseAddBudgetModal} title="Нов Бюджет" scrollable>
        <BudgetForm
          categories={categories} budgets={budgets} transactions={transactions}
          onSubmit={handleAddBudget} onCancel={onCloseAddBudgetModal}
        />
      </Sheet>

      {/* Edit Budget */}
      <Sheet open={!!editBudget} onClose={onCloseEditBudget} title="Редактирай бюджет" scrollable>
        {editBudget && (
          <BudgetForm
            categories={categories} budgets={budgets} transactions={transactions}
            existing={editBudget}
            onSubmit={handleEditBudget} onCancel={onCloseEditBudget}
            onDelete={() => {
              setShowDeleteConfirm({ open: true, type: 'budget', id: editBudget.id });
              onCloseEditBudget();
            }}
          />
        )}
      </Sheet>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {showDeleteConfirm.open && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center px-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onCloseDeleteConfirm} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {showDeleteConfirm.type === 'account' && 'Изтриване на сметка?'}
                {showDeleteConfirm.type === 'transaction' && 'Изтриване на трансакция?'}
                {showDeleteConfirm.type === 'budget' && 'Изтриване на бюджет?'}
                {showDeleteConfirm.type === 'subscription' && 'Изтриване на абонамент?'}
                {showDeleteConfirm.type === 'category' && 'Изтриване на категория?'}
                {showDeleteConfirm.type === 'event' && 'Изтриване на събитие?'}
                {showDeleteConfirm.type === 'notification' && (showDeleteConfirm.id === -1 ? 'Изчистване на всички известия?' : 'Изтриване на известие?')}
              </h3>
              <p className="text-gray-500 dark:text-slate-400 text-sm mb-8">
                {showDeleteConfirm.type === 'account' && 'Сигурни ли сте? Всички трансакции, свързани с тази сметка, ще бъдат изтрити за постоянно.'}
                {showDeleteConfirm.type === 'transaction' && 'Сигурни ли сте, че искате да изтриете тази трансакция за постоянно?'}
                {showDeleteConfirm.type === 'budget' && 'Сигурни ли сте, че искате да изтриете този бюджет?'}
                {showDeleteConfirm.type === 'subscription' && 'Сигурни ли сте, че искате да изтриете този абонамент?'}
                {showDeleteConfirm.type === 'category' && 'Сигурни ли сте? Всички подкатегории и трансакции може да бъдат засегнати.'}
                {showDeleteConfirm.type === 'event' && 'Сигурни ли сте, че искате да изтриете това събитие?'}
                {showDeleteConfirm.type === 'notification' && (showDeleteConfirm.id === -1 ? 'Сигурни ли сте, че искате да изтриете всички известия?' : 'Сигурни ли сте, че искате да изтриете това известие?')}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    const { type, id } = showDeleteConfirm;
                    if (id === undefined) return;
                    if (type === 'account') handleAccountAction('delete', { id });
                    if (type === 'transaction') handleDeleteTransaction(id);
                    if (type === 'budget') handleDeleteBudget(id);
                    if (type === 'subscription') handleSubscriptionAction('delete', { id });
                    if (type === 'category') handleCategoryAction('delete', { id });
                    if (type === 'event') handleEventAction('delete', id);
                    if (type === 'notification') {
                      if (id === -1) handleNotificationAction('delete-all');
                      else handleNotificationAction('delete', id);
                    }
                    onCloseDeleteConfirm();
                  }}
                  className="w-full py-4 bg-rose-500 text-white font-bold rounded-2xl shadow-lg shadow-rose-200 dark:shadow-none active:scale-[0.98] transition-all"
                >
                  Да, изтрий
                </button>
                <button onClick={onCloseDeleteConfirm}
                  className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold rounded-2xl active:scale-[0.98] transition-all">
                  Отказ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {showNotificationModal && (
          <div className="fixed inset-0 z-[70] flex items-start justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onCloseNotificationModal} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div
              initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-[450px] bg-white dark:bg-slate-900 rounded-b-[40px] p-8 pt-12 pb-8 shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold dark:text-white">Известия</h2>
                <div className="flex items-center gap-2">
                  {notifications.some((n) => !n.is_read) && (
                    <button onClick={() => handleNotificationAction('read-all')}
                      className="text-xs font-bold text-[#4F75FF] hover:underline">
                      Прочети всички
                    </button>
                  )}
                  <button onClick={onCloseNotificationModal}
                    className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-400">
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 dark:text-slate-600">
                      <Bell size={32} />
                    </div>
                    <p className="text-slate-400 dark:text-slate-500 text-sm">Нямате нови известия</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'p-4 rounded-2xl border transition-all relative group',
                        n.is_read
                          ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-60'
                          : 'bg-blue-50/50 dark:bg-blue-500/5 border-blue-100 dark:border-blue-500/20'
                      )}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-sm dark:text-white">{n.title}</h3>
                        <button onClick={() => setShowDeleteConfirm({ open: true, type: 'notification', id: n.id })}
                          className="p-1 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">{n.message}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {format(parseISO(n.date), 'dd MMM, HH:mm', { locale: bg })}
                        </span>
                        {!n.is_read && (
                          <button onClick={() => handleNotificationAction('read', n.id)}
                            className="text-[10px] font-bold text-[#4F75FF] hover:underline">
                            Маркирай като прочетено
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <button onClick={() => setShowDeleteConfirm({ open: true, type: 'notification', id: -1 })}
                  className="mt-6 w-full py-4 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-2xl transition-colors">
                  Изчисти всички известия
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
