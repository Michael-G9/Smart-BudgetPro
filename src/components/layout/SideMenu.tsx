import React, { useState, useEffect } from 'react';
import {
  X, User, Calendar as CalendarIcon, Grid, Repeat, Wrench, Shield,
  Settings, ChevronLeft, Database, Calculator, Percent, RefreshCw,
  HelpCircle, Sun, Moon, Download, Upload, LogOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { View } from '../../types/index';
import { MenuItem } from '../ui';

type MenuLevel = 'main' | 'profile' | 'tools' | 'security' | 'settings' | 'utils';

export function SideMenu({
  isOpen,
  onClose,
  setView,
  isDarkMode,
  toggleDarkMode,
  handleExport,
  handleImport,
}: {
  isOpen: boolean;
  onClose: () => void;
  setView: (v: View) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  handleExport: () => void;
  handleImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const [menuLevel, setMenuLevel] = useState<MenuLevel>('main');
  const [userName, setUserName]   = useState('Потребител');
  const [userEmail, setUserEmail] = useState('user@example.com');

  useEffect(() => {
    if (isOpen) {
      setMenuLevel('main');
    }
  }, [isOpen]);

  const nav = (v: View) => { setView(v); onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative w-[300px] h-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-8 bg-app-gradient text-white">
              <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <User size={32} />
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <h2 className="text-xl font-bold">{userName}</h2>
              <p className="text-white/70 text-sm">{userEmail}</p>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
              {menuLevel === 'main' && (
                <>
                  <MenuItem icon={<User size={20} />} label="Профил" onClick={() => setMenuLevel('profile')} />
                  <MenuItem icon={<CalendarIcon size={20} />} label="Календар" onClick={() => nav('calendar')} />
                  <MenuItem icon={<Grid size={20} />} label="Категории" onClick={() => nav('categories')} />
                  <MenuItem icon={<Repeat size={20} />} label="Абонаменти" onClick={() => nav('recurring')} />
                  <MenuItem icon={<Wrench size={20} />} label="Инструменти" onClick={() => setMenuLevel('tools')} />
                  <div className="h-px bg-gray-100 dark:bg-slate-800 my-4 mx-2" />
                  <MenuItem icon={<Shield size={20} />} label="Сигурност" onClick={() => setMenuLevel('security')} />
                  <MenuItem icon={<Settings size={20} />} label="Настройки" onClick={() => setMenuLevel('settings')} />
                </>
              )}

              {menuLevel === 'profile' && (
                <div className="space-y-6">
                  <button onClick={() => setMenuLevel('main')} className="flex items-center gap-2 text-gray-400 hover:text-[#4F75FF] p-4 transition-colors font-bold text-sm">
                    <ChevronLeft size={20} /> Назад към менюто
                  </button>
                  <div className="px-4 space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ime</label>
                      <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)}
                        className="w-full p-3 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 text-sm" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Имейл</label>
                      <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)}
                        className="w-full p-3 bg-gray-50 dark:bg-slate-800 dark:text-white rounded-xl border-none focus:ring-2 focus:ring-[#4F75FF]/20 text-sm" />
                    </div>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={() => { if (confirm('Сигурни ли сте, че искате да излезете?')) onClose(); }}
                      className="flex items-center gap-3 text-rose-500 font-bold hover:bg-rose-50 dark:hover:bg-rose-900/20 p-3 rounded-2xl transition-all w-full"
                    >
                      <LogOut size={20} /> Изход
                    </button>
                  </div>
                </div>
              )}

              {menuLevel === 'tools' && (
                <>
                  <button onClick={() => setMenuLevel('main')} className="flex items-center gap-2 text-gray-400 hover:text-[#4F75FF] p-4 transition-colors font-bold text-sm">
                    <ChevronLeft size={20} /> Назад към менюто
                  </button>
                  <MenuItem icon={<Database size={20} />} label="База данни" onClick={() => nav('tools-db')} />
                  <MenuItem icon={<Wrench size={20} />} label="Помощни инструменти" onClick={() => setMenuLevel('utils')} />
                </>
              )}

              {menuLevel === 'security' && (
                <>
                  <button onClick={() => setMenuLevel('main')} className="flex items-center gap-2 text-gray-400 hover:text-[#4F75FF] p-4 transition-colors font-bold text-sm">
                    <ChevronLeft size={20} /> Назад към менюто
                  </button>
                  <MenuItem icon={<HelpCircle size={20} />} label="Помощ и поддръжка" onClick={onClose} />
                </>
              )}

              {menuLevel === 'settings' && (
                <>
                  <button onClick={() => setMenuLevel('main')} className="flex items-center gap-2 text-gray-400 hover:text-[#4F75FF] p-4 transition-colors font-bold text-sm">
                    <ChevronLeft size={20} /> Назад към менюто
                  </button>
                  <MenuItem
                    icon={isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    label={isDarkMode ? 'Светъл режим' : 'Тъмен режим'}
                    onClick={toggleDarkMode}
                  />
                </>
              )}

              {menuLevel === 'utils' && (
                <>
                  <button onClick={() => setMenuLevel('tools')} className="flex items-center gap-2 text-gray-400 hover:text-[#4F75FF] p-4 transition-colors font-bold text-sm">
                    <ChevronLeft size={20} /> Назад към инструменти
                  </button>
                  <MenuItem icon={<Calculator size={20} />} label="Калкулатор" onClick={() => nav('tools-calc')} />
                  <MenuItem icon={<Percent size={20} />} label="Процентен калкулатор" onClick={() => nav('tools-percent')} />
                  <MenuItem icon={<RefreshCw size={20} />} label="Конвертор на валути" onClick={() => nav('tools-currency')} />
                </>
              )}

              <div className="h-px bg-gray-100 dark:bg-slate-800 my-4 mx-2" />
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Версия 1.2.0</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
