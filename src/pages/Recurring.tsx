import React from 'react';
import { ChevronLeft, Plus, Repeat, Banknote, TrendingUp } from 'lucide-react';
import { RecurringPayment, View } from '../types/index';
import { SectionCard } from '../components/ui';
import { format, parseISO, subDays, subWeeks, subMonths, subYears, addDays, isBefore, isAfter } from 'date-fns';
import { bg } from 'date-fns/locale';
import { motion } from 'motion/react';

interface RecurringPageProps {
  recurringPayments: RecurringPayment[];
  setView: (view: View) => void;
  onAddRecurring: () => void;
  onEditRecurring: (sub: RecurringPayment) => void;
  onPayRecurring: (sub: RecurringPayment) => void;
}

export function RecurringPage({
  recurringPayments,
  setView,
  onAddRecurring,
  onEditRecurring,
  onPayRecurring,
}: RecurringPageProps) {
  // Calculate monthly total
  const totalMonthly = recurringPayments.reduce((acc, p) => {
    let monthlyAmount = p.amount;
    if (p.frequency === 'daily') monthlyAmount = p.amount * 30;
    else if (p.frequency === 'weekly') monthlyAmount = p.amount * 4.33;
    else if (p.frequency === 'yearly') monthlyAmount = p.amount / 12;
    return acc + monthlyAmount;
  }, 0);

  // Calculate upcoming in 7 days
  const now = new Date();
  const nextWeek = addDays(now, 7);
  const upcomingPayments = recurringPayments.filter(p => {
    const nextDate = parseISO(p.next_date);
    return isAfter(nextDate, now) && isBefore(nextDate, nextWeek);
  });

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

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-6 bg-white dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm dark:shadow-xl">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">МЕСЕЧЕН РАЗХОД</p>
          <p className="text-2xl font-black text-rose-500">-{totalMonthly.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</p>
        </div>
        <div className="p-6 bg-white dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm dark:shadow-xl">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">БРОЙ АБОНАМЕНТИ</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{recurringPayments.length}</p>
        </div>
      </div>

      {/* Main Subscriptions Card */}
      <div className="bg-white dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm dark:shadow-xl overflow-hidden">
        <div className="p-6 pb-2">
          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Абонаменти</h3>
        </div>
        
        <div className="p-6 pt-2">
          <div className="grid grid-cols-1 gap-4">
            {recurringPayments.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400 dark:text-gray-600">
                  <Repeat size={32} />
                </div>
                <p className="text-gray-500 text-sm font-medium">Нямате активни абонаменти</p>
              </div>
            ) : (
              recurringPayments.map(p => {
                const getProgressData = () => {
                  try {
                    const now = new Date();
                    const next = parseISO(p.next_date);
                    let start: Date;
                    
                    if (p.last_paid_date) {
                      start = parseISO(p.last_paid_date);
                    } else {
                      if (p.frequency === 'daily') start = subDays(next, 1);
                      else if (p.frequency === 'weekly') start = subWeeks(next, 1);
                      else if (p.frequency === 'monthly') start = subMonths(next, 1);
                      else if (p.frequency === 'yearly') start = subYears(next, 1);
                      else start = subMonths(next, 1);
                    }

                    const total = next.getTime() - start.getTime();
                    if (total <= 0) return { percent: 0, daysLeft: 0 };
                    const elapsed = now.getTime() - start.getTime();
                    const percent = Math.max(0, Math.min(100, (elapsed / total) * 100));
                    
                    const diffTime = next.getTime() - now.getTime();
                    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    return { percent, daysLeft };
                  } catch (e) {
                    return { percent: 0, daysLeft: 0 };
                  }
                };

                const { percent, daysLeft } = getProgressData();

                return (
                  <div 
                    key={p.id} 
                    onClick={() => onEditRecurring(p)}
                    className="w-full p-4 bg-slate-50 dark:bg-white/5 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left cursor-pointer space-y-4 border border-slate-100 dark:border-white/5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm text-[#4F75FF]">
                          <Repeat size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm text-slate-900 dark:text-white">{p.name}</p>
                            {!!p.is_trial && (
                              <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[8px] font-black uppercase rounded-md">Trial</span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-500 uppercase font-bold">
                            {p.frequency === 'daily' ? 'Ежедневно' : 
                             p.frequency === 'weekly' ? 'Ежеседмично' : 
                             p.frequency === 'monthly' ? 'Ежемесечно' : 'Ежегодно'} • {p.category_name || 'Без категория'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right mr-2">
                          <p className="font-bold text-sm text-rose-500">-{p.amount} €</p>
                          <p className="text-[10px] text-gray-500 font-bold">Следващо: {format(parseISO(p.next_date), 'dd.MM')}</p>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onPayRecurring(p);
                          }}
                          className="p-2 bg-[#4F75FF] text-white rounded-xl hover:bg-[#4F75FF]/90 transition-colors shadow-sm"
                          title="Плати сега"
                        >
                          <Banknote size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-gray-500">
                        <span>{daysLeft > 0 ? `Остават ${daysLeft} дни` : 'Плащане днес'}</span>
                        <span>{Math.round(percent)}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          className="h-full bg-[#4F75FF] rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            
            <div className="pt-2 border-t border-slate-100 dark:border-white/5">
              <button 
                onClick={onAddRecurring}
                className="w-full py-4 flex items-center justify-center gap-2 text-[#4F75FF] font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-all rounded-2xl text-xs uppercase tracking-widest"
              >
                <Plus size={20} /> Добави нов абонамент
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Section */}
      <div className="p-6 bg-white dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm dark:shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#4F75FF] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Предстоящи (7 дни)</h3>
            <p className="text-[10px] text-gray-500 font-medium">
              {upcomingPayments.length === 0 
                ? 'Няма предстоящи плащания за следващата седмица.' 
                : `Имате ${upcomingPayments.length} предстоящи плащания.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
