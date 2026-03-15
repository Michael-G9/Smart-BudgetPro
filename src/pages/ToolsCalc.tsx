import React, { useState } from 'react';
import { ChevronLeft, Calculator, RefreshCw, Trash2, Equal } from 'lucide-react';
import { View } from '../types/index';
import * as math from 'mathjs';

export function ToolsCalcPage({ setView }: { setView: (v: View) => void }) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isResult, setIsResult] = useState(false);

  const handleNumber = (num: string) => {
    if (isResult) {
      setDisplay(num);
      setIsResult(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
    setIsResult(false);
  };

  const calculate = () => {
    try {
      const fullEquation = equation + display;
      const sanitized = fullEquation.replace(/×/g, '*').replace(/÷/g, '/');
      const result = math.evaluate(sanitized);
      setDisplay(result.toString());
      setEquation('');
      setIsResult(true);
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
    setIsResult(false);
  };

  const buttons = [
    { label: 'C', type: 'clear', onClick: clear },
    { label: '÷', type: 'operator', onClick: () => handleOperator('÷') },
    { label: '×', type: 'operator', onClick: () => handleOperator('×') },
    { label: '⌫', type: 'delete', onClick: () => setDisplay(display.length > 1 ? display.slice(0, -1) : '0') },
    { label: '7', type: 'number', onClick: () => handleNumber('7') },
    { label: '8', type: 'number', onClick: () => handleNumber('8') },
    { label: '9', type: 'number', onClick: () => handleNumber('9') },
    { label: '-', type: 'operator', onClick: () => handleOperator('-') },
    { label: '4', type: 'number', onClick: () => handleNumber('4') },
    { label: '5', type: 'number', onClick: () => handleNumber('5') },
    { label: '6', type: 'number', onClick: () => handleNumber('6') },
    { label: '+', type: 'operator', onClick: () => handleOperator('+') },
    { label: '1', type: 'number', onClick: () => handleNumber('1') },
    { label: '2', type: 'number', onClick: () => handleNumber('2') },
    { label: '3', type: 'number', onClick: () => handleNumber('3') },
    { label: '=', type: 'equals', onClick: calculate },
    { label: '0', type: 'number', onClick: () => handleNumber('0'), span: 2 },
    { label: '.', type: 'number', onClick: () => handleNumber('.') },
  ];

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
          <h2 className="text-4xl font-bold">Калкулатор</h2>
          <p className="text-white/60 text-xs mt-2 font-medium">Бързи сметки за вашите разходи</p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Calculator size={160} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-xl border border-white dark:border-slate-800">
        <div className="bg-gray-50 dark:bg-slate-800 p-6 rounded-2xl mb-6 text-right">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest min-h-[1rem]">{equation}</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white truncate">{display}</p>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {buttons.map((btn, i) => (
            <button
              key={i}
              onClick={btn.onClick}
              className={`
                p-4 rounded-xl text-lg font-bold transition-all
                ${btn.span === 2 ? 'col-span-2' : ''}
                ${btn.type === 'number' ? 'bg-gray-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700' : ''}
                ${btn.type === 'operator' ? 'bg-blue-50 dark:bg-blue-900/20 text-[#4F75FF] hover:bg-blue-100 dark:hover:bg-blue-900/40' : ''}
                ${btn.type === 'clear' ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/40' : ''}
                ${btn.type === 'delete' ? 'bg-gray-50 dark:bg-slate-800 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700' : ''}
                ${btn.type === 'equals' ? 'bg-[#4F75FF] text-white shadow-lg shadow-blue-200 dark:shadow-none hover:scale-105 row-span-2' : ''}
              `}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
