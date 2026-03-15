import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { CalendarEvent, View } from '../types/index';
import { SectionCard } from '../components/ui';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from 'date-fns';
import { bg } from 'date-fns/locale';

interface CalendarPageProps {
  events: CalendarEvent[];
  setView: (view: View) => void;
  onAddEvent: (date: Date) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export function CalendarPage({
  events,
  setView,
  onAddEvent,
  onEditEvent,
}: CalendarPageProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const selectedDateEvents = useMemo(() => {
    return events.filter(e => isSameDay(parseISO(e.date), selectedDate));
  }, [events, selectedDate]);

  function parseISO(dateStr: string) {
    return new Date(dateStr);
  }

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

      <SectionCard title="МЕСЕЧЕН ИЗГЛЕД">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors">
            <ChevronLeft size={20} className="text-gray-400" />
          </button>
          <h3 className="text-lg font-bold text-gray-800 dark:text-white capitalize">
            {format(currentMonth, 'LLLL yyyy', { locale: bg })}
          </h3>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors">
            <ChevronRight size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'НД'].map((d, i) => (
            <div key={i} className="text-center text-[10px] font-black text-gray-300 uppercase py-2">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, i) => {
            const hasEvents = events.some(e => isSameDay(parseISO(e.date), day));
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);

            return (
              <button
                key={i}
                onClick={() => setSelectedDate(day)}
                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all
                  ${isSelected ? 'bg-[#4F75FF] text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'hover:bg-gray-50 dark:hover:bg-white/5'}
                  ${!isCurrentMonth ? 'opacity-20' : ''}
                `}
              >
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                  {format(day, 'd')}
                </span>
                {hasEvents && (
                  <div className={`w-1 h-1 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-[#4F75FF]'}`} />
                )}
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title={`Събития за ${format(selectedDate, 'dd MMMM', { locale: bg })}`}>
        <div className="space-y-4">
          {selectedDateEvents.map(event => (
            <div 
              key={event.id}
              onClick={() => onEditEvent(event)}
              className="p-4 bg-slate-50/50 dark:bg-white/5 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-[#4F75FF]/20 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm text-[#4F75FF]">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm dark:text-white">{event.title}</h4>
                    <p className="text-[10px] text-gray-400 font-bold">{event.time}</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-[#4F75FF] transition-colors" />
              </div>
              {event.description && (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{event.description}</p>
              )}
            </div>
          ))}
          {selectedDateEvents.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">Няма събития за този ден</p>
            </div>
          )}
          <div className="pt-2 text-center">
            <button 
              onClick={() => onAddEvent(selectedDate)}
              className="w-full py-4 border-2 border-dashed border-gray-100 dark:border-white/5 text-[#4F75FF] text-xs font-bold rounded-2xl hover:bg-blue-50 dark:hover:bg-white/5 transition-all"
            >
              + Добави събитие
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
