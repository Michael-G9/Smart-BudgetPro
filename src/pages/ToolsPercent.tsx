import React, { useState, useEffect } from 'react';
import { ChevronLeft, Percent, RefreshCw, ArrowRightLeft } from 'lucide-react';
import { View } from '../types/index';
import { SectionCard } from '../components/ui';

export function ToolsPercentPage({ setView }: { setView: (v: View) => void }) {
  const [value, setValue] = useState<string>('100');
  const [percent, setPercent] = useState<string>('20');
  const [result, setResult] = useState<number>(20);
  const [mode, setMode] = useState<'of' | 'change'>('of');

  useEffect(() => {
    const v = parseFloat(value || '0');
    const p = parseFloat(percent || '0');
    
    if (mode === 'of') {
      setResult((v * p) / 100);
    } else {
      setResult(v + (v * p) / 100);
    }
  }, [value, percent, mode]);

  return (
    <div className="space-y-6">
      <button
        onClick={() => setView('dashboard')}
        className="flex items-center gap-1 p-2 -ml-2 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors mb-2"
      >
        <ChevronLeft size={24} />
        <span className="font-bold">Назад</span>
      </button>

      <div className="bg-slate-800 p-8 rounded-[32px] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1 uppercase tracking-widest font-bold">Инструмент</p>
          <h2 className="text-4xl font-bold">Процентен калкулатор</h2>
          <p className="text-white/60 text-xs mt-2 font-medium">Изчислете отстъпки или надценки</p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Percent size={160} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-xl border border-white dark:border-slate-800">
        <div className="flex p-1 bg-gray-50 dark:bg-slate-800 rounded-2xl mb-8">
          <button
            onClick={() => setMode('of')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              mode === 'of' ? 'bg-[#4F75FF] text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Процент от
          </button>
          <button
            onClick={() => setMode('change')}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              mode === 'change' ? 'bg-[#4F75FF] text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Промяна
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Основна сума</label>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full text-4xl font-black border-none p-0 focus:ring-0 bg-transparent dark:text-white"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Процент (%)</label>
            <input
              type="number"
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              className="w-full text-4xl font-black border-none p-0 focus:ring-0 bg-transparent text-[#4F75FF]"
              placeholder="0"
            />
          </div>

          <div className="pt-8 border-t border-gray-100 dark:border-slate-800">
            <p className="text-sm text-gray-400 mb-1">{mode === 'of' ? 'Резултат' : 'Крайна сума'}</p>
            <h3 className="text-4xl font-black text-slate-900 dark:text-white">
              {result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              {mode === 'of' 
                ? `${percent}% от ${value} е ${result.toFixed(2)}`
                : `${value} увеличено с ${percent}% е ${result.toFixed(2)}`
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
