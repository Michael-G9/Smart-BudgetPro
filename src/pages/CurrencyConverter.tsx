import React, { useState, useEffect } from 'react';
import { RefreshCw, ArrowRightLeft, ChevronLeft } from 'lucide-react';
import { View } from '../types/index';

export function CurrencyConverterPage({ setView }: { setView: (v: View) => void }) {
  const [amount, setAmount] = useState<string>('1');
  const [from, setFrom] = useState('EUR');
  const [to, setTo] = useState('BGN');
  const [rate, setRate] = useState<number>(1.95583);
  const [result, setResult] = useState<number>(1.95583);

  const currencies = ['EUR', 'BGN', 'USD', 'GBP', 'CHF', 'TRY', 'RON'];

  useEffect(() => {
    // In a real app, fetch from an API
    // For now, use static rates relative to EUR
    const rates: Record<string, number> = {
      EUR: 1,
      BGN: 1.95583,
      USD: 1.08,
      GBP: 0.85,
      CHF: 0.95,
      TRY: 35.0,
      RON: 4.97
    };

    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    const currentRate = toRate / fromRate;
    
    setRate(currentRate);
    setResult(parseFloat(amount || '0') * currentRate);
  }, [from, to, amount]);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => setView('dashboard')}
        className="flex items-center gap-1 p-2 -ml-2 text-slate-400 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors mb-2"
      >
        <ChevronLeft size={24} />
        <span className="font-bold">Назад</span>
      </button>

      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 shadow-xl border border-white dark:border-slate-800">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
          <RefreshCw size={24} className="text-[#4F75FF]" />
          Конвертор на валути
        </h2>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Сума</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full text-4xl font-bold border-none p-0 focus:ring-0 bg-transparent dark:text-white"
              placeholder="0.00"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">От</label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 appearance-none"
              >
                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <button
              onClick={swap}
              className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 text-[#4F75FF] rounded-2xl hover:bg-blue-100 transition-colors"
            >
              <ArrowRightLeft size={20} />
            </button>

            <div className="flex-1 space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Към</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full p-4 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-2xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 appearance-none"
              >
                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-100 dark:border-slate-800">
            <p className="text-sm text-gray-400 mb-1">Резултат</p>
            <h3 className="text-4xl font-black text-[#4F75FF]">
              {(result ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {to}
            </h3>
            <p className="text-xs text-gray-400 mt-2">1 {from} = {rate.toFixed(4)} {to}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
