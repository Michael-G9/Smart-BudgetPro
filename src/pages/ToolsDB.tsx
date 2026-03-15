/**
 * ToolsDB.tsx — Database Management Tools
 * 
 * Purpose:
 *  - Provides tools for managing the application's database.
 *  - Allows users to export their data to a JSON file and import data from a previously exported file.
 * 
 * Functions:
 *  - ToolsDBPage(props): The main functional component for the database tools page.
 */

import React from 'react';
import { ChevronLeft, Database, Download, Upload } from 'lucide-react';
import { View } from '../types/index';
import { SectionCard } from '../components/ui';

interface ToolsDBPageProps {
  setView: (view: View) => void;
  handleExport: () => void;
  handleImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function ToolsDBPage({ setView, handleExport, handleImport }: ToolsDBPageProps) {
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
          <p className="text-white/70 text-sm mb-1 uppercase tracking-widest font-bold">Система</p>
          <h2 className="text-4xl font-bold">База данни</h2>
          <p className="text-white/60 text-xs mt-2 font-medium">Управлявайте вашите данни</p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
          <Database size={160} />
        </div>
      </div>

      <SectionCard title="Архивиране и Възстановяване">
        <div className="space-y-4">
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center shadow-sm text-[#4F75FF]">
                <Download size={20} />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm dark:text-white">Експортиране</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Запазете данните в JSON файл</p>
              </div>
            </div>
          </button>

          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            <button
              className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center shadow-sm text-[#4F75FF]">
                  <Upload size={20} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-sm dark:text-white">Импортиране</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Възстановете данни от файл</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
