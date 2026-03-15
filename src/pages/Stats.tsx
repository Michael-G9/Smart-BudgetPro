/**
 * Stats.tsx — Financial Statistics and Charts
 * 
 * Purpose:
 *  - Provides a comprehensive overview of the user's financial status through charts and summaries.
 *  - Displays monthly income vs. expense bar charts and hierarchical category spending pie charts.
 *  - Allows users to navigate through different months and years to analyze their spending patterns.
 * 
 * Functions:
 *  - StatsPage(props): The main functional component for the statistics page.
 *  - processData(): Internal logic for preparing data for the Recharts components.
 */

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, PiggyBank, ChevronDown } from 'lucide-react';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { Transaction } from '../types/transaction';
import { Category } from '../types/category';
import { View } from '../types/index';
import { cn } from '../components/ui';

interface StatsPageProps {
  transactions: Transaction[];
  categories: Category[];
  setView: (view: View) => void;
  isDarkMode: boolean;
}

export function StatsPage({
  transactions,
  categories,
  setView,
  isDarkMode,
}: StatsPageProps) {
  const [currentYear] = useState(new Date().getFullYear());
  const [monthRange, setMonthRange] = useState(0); // 0: Jan-Jun, 1: Jul-Dec

  const activeTransactions = useMemo(() => transactions.filter(t => !t.is_archived), [transactions]);

  // 1. Summary Totals (Current Month)
  const currentMonth = new Date().toISOString().substring(0, 7);
  const currentMonthTotals = useMemo(() => {
    const monthTx = activeTransactions.filter(t => t.date.startsWith(currentMonth));
    const income = monthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = monthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const savings = income - expense;
    const savingsPercent = income > 0 ? (savings / income) * 100 : 0;

    return { income, expense, savings, savingsPercent };
  }, [activeTransactions, currentMonth]);

  // 2. Bar Chart Data (Income vs Expenses)
  const barChartData = useMemo(() => {
    const months = monthRange === 0 
      ? [0, 1, 2, 3, 4, 5] 
      : [6, 7, 8, 9, 10, 11];
    
    return months.map(m => {
      const monthStr = `${currentYear}-${String(m + 1).padStart(2, '0')}`;
      const monthTx = activeTransactions.filter(t => t.date.startsWith(monthStr));
      const income = monthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const expense = monthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      
      const date = new Date(currentYear, m);
      return {
        name: date.toLocaleString('bg-BG', { month: 'short' }).toLowerCase(),
        income,
        expense
      };
    });
  }, [activeTransactions, currentYear, monthRange]);

  // 3. Hierarchical Category Data
  const categorySpending = useMemo(() => {
    const monthTx = activeTransactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'expense');
    const totalMonthExpense = monthTx.reduce((sum, t) => sum + t.amount, 0);

    const getCategoryTotal = (catId: number): { amount: number; count: number } => {
      const ownTx = monthTx.filter(t => t.category_id === catId);
      const children = categories.filter(c => c.parent_id === catId);
      
      let totalAmount = ownTx.reduce((sum, t) => sum + t.amount, 0);
      let totalCount = ownTx.length;

      children.forEach(child => {
        const childData = getCategoryTotal(child.id);
        totalAmount += childData.amount;
        totalCount += childData.count;
      });

      return { amount: totalAmount, count: totalCount };
    };

    const rootCategories = categories.filter(c => c.parent_id === null && c.type !== 'income');
    
    return rootCategories.map(cat => {
      const { amount, count } = getCategoryTotal(cat.id);
      const percent = totalMonthExpense > 0 ? (amount / totalMonthExpense) * 100 : 0;
      
      const children = categories.filter(c => c.parent_id === cat.id).map(child => {
        const childData = getCategoryTotal(child.id);
        const childPercent = totalMonthExpense > 0 ? (childData.amount / totalMonthExpense) * 100 : 0;
        return {
          ...child,
          amount: childData.amount,
          count: childData.count,
          percent: childPercent
        };
      }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

      return {
        ...cat,
        amount,
        count,
        percent,
        children
      };
    }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);
  }, [activeTransactions, categories, currentMonth]);

  const [selectedExpenseMainId, setSelectedExpenseMainId] = useState<number | null>(null);
  const [selectedExpenseSubId, setSelectedExpenseSubId] = useState<number | null>(null);
  const [selectedIncomeMainId, setSelectedIncomeMainId] = useState<number | null>(null);
  const [selectedIncomeSubId, setSelectedIncomeSubId] = useState<number | null>(null);

  const pieData = useMemo(() => {
    return categorySpending.map(cat => ({
      id: cat.id,
      name: cat.name,
      value: cat.amount,
      color: cat.color
    }));
  }, [categorySpending]);

  const pieDataSub = useMemo(() => {
    if (selectedExpenseMainId) {
      const mainCat = categorySpending.find(c => c.id === selectedExpenseMainId);
      return (mainCat?.children || []).map(child => ({
        id: child.id,
        name: child.name,
        value: child.amount,
        color: child.color
      }));
    }
    // Default: all subcategories flattened
    return categorySpending.flatMap(cat => cat.children).map(child => ({
      id: child.id,
      name: child.name,
      value: child.amount,
      color: child.color
    }));
  }, [categorySpending, selectedExpenseMainId]);

  // 4. Hierarchical Category Income Data
  const categoryIncome = useMemo(() => {
    const monthTx = activeTransactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'income');
    const totalMonthIncome = monthTx.reduce((sum, t) => sum + t.amount, 0);

    const getCategoryTotal = (catId: number): { amount: number; count: number } => {
      const ownTx = monthTx.filter(t => t.category_id === catId);
      const children = categories.filter(c => c.parent_id === catId);
      
      let totalAmount = ownTx.reduce((sum, t) => sum + t.amount, 0);
      let totalCount = ownTx.length;

      children.forEach(child => {
        const childData = getCategoryTotal(child.id);
        totalAmount += childData.amount;
        totalCount += childData.count;
      });

      return { amount: totalAmount, count: totalCount };
    };

    let rootCategories = categories.filter(c => c.parent_id === null && (c.type === 'income' || c.type === 'both'));
    
    // Flatten "Приходи" root category if it exists to show subcategories directly
    const incomeRoot = rootCategories.find(c => c.name === 'Приходи');
    if (incomeRoot) {
      const incomeChildren = categories.filter(c => c.parent_id === incomeRoot.id);
      rootCategories = [
        ...rootCategories.filter(c => c.id !== incomeRoot.id),
        ...incomeChildren
      ];
    }
    
    return rootCategories.map(cat => {
      const { amount, count } = getCategoryTotal(cat.id);
      const percent = totalMonthIncome > 0 ? (amount / totalMonthIncome) * 100 : 0;
      
      const children = categories.filter(c => c.parent_id === cat.id).map(child => {
        const childData = getCategoryTotal(child.id);
        const childPercent = totalMonthIncome > 0 ? (childData.amount / totalMonthIncome) * 100 : 0;
        return {
          ...child,
          amount: childData.amount,
          count: childData.count,
          percent: childPercent
        };
      }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

      return {
        ...cat,
        amount,
        count,
        percent,
        children
      };
    }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);
  }, [activeTransactions, categories, currentMonth]);

  const pieDataIncome = useMemo(() => {
    return categoryIncome.map(cat => ({
      id: cat.id,
      name: cat.name,
      value: cat.amount,
      color: cat.color
    }));
  }, [categoryIncome]);

  const [expandedCats, setExpandedCats] = useState<Record<number, boolean>>({});
  
  const handleSelectExpenseMain = (id: number) => {
    if (selectedExpenseMainId === id) {
      setSelectedExpenseMainId(null);
      setSelectedExpenseSubId(null);
    } else {
      setSelectedExpenseMainId(id);
      setSelectedExpenseSubId(null);
    }
  };

  const handleSelectExpenseSub = (id: number, parentId: number) => {
    if (selectedExpenseSubId === id) {
      setSelectedExpenseSubId(null);
    } else {
      setSelectedExpenseSubId(id);
      setSelectedExpenseMainId(parentId);
    }
  };

  const handleSelectIncomeMain = (id: number) => {
    if (selectedIncomeMainId === id) {
      setSelectedIncomeMainId(null);
      setSelectedIncomeSubId(null);
    } else {
      setSelectedIncomeMainId(id);
      setSelectedIncomeSubId(null);
    }
  };

  const handleSelectIncomeSub = (id: number, parentId: number) => {
    if (selectedIncomeSubId === id) {
      setSelectedIncomeSubId(null);
    } else {
      setSelectedIncomeSubId(id);
      setSelectedIncomeMainId(parentId);
    }
  };

  const toggleCat = (id: number) => {
    setExpandedCats(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const monthLabel = monthRange === 0 ? 'ЯНУ – ЮНИ' : 'ЮЛИ – ДЕК';
  const currentMonthName = new Date().toLocaleString('bg-BG', { month: 'long' }).toUpperCase();

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

    if (percent < 0.05) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor="middle" 
        dominantBaseline="central"
        className="text-[10px] font-black"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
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
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#111827] p-4 rounded-[24px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Приходи</p>
          <p className="text-lg font-black text-emerald-500">{currentMonthTotals.income.toLocaleString()}€</p>
          <p className="text-[8px] text-slate-400 dark:text-slate-600 mt-1">този месец</p>
        </div>
        <div className="bg-white dark:bg-[#111827] p-4 rounded-[24px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Разходи</p>
          <p className="text-lg font-black text-rose-500">{currentMonthTotals.expense.toLocaleString()}€</p>
        </div>
        <div className="bg-white dark:bg-[#111827] p-4 rounded-[24px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Спестявания</p>
          <p className="text-lg font-black text-blue-500">{currentMonthTotals.savingsPercent.toFixed(1)}%</p>
          <p className="text-[8px] text-slate-400 dark:text-slate-600 mt-1">от приходите</p>
        </div>
      </div>

      {/* Bar Chart Section */}
      <div className="bg-white dark:bg-[#111827] p-6 rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Приходи vs Разходи {currentYear}</h3>
        </div>
        
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => setMonthRange(0)}
            className={cn("p-1 text-slate-300 dark:text-slate-600 hover:text-slate-900 dark:hover:text-white transition-colors", monthRange === 0 && "text-slate-900 dark:text-white")}
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 tracking-widest">{monthLabel}</span>
          <button 
            onClick={() => setMonthRange(1)}
            className={cn("p-1 text-slate-300 dark:text-slate-600 hover:text-slate-900 dark:hover:text-white transition-colors", monthRange === 1 && "text-slate-900 dark:text-white")}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f2937" : "#f1f5f9"} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: isDarkMode ? '#64748b' : '#94a3b8', fontWeight: 600 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: isDarkMode ? '#64748b' : '#94a3b8', fontWeight: 600 }}
              />
              <Tooltip 
                cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}
                contentStyle={{ 
                  backgroundColor: isDarkMode ? '#111827' : '#fff', 
                  border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                  borderRadius: '16px',
                  fontSize: '12px',
                  color: isDarkMode ? '#fff' : '#000'
                }}
              />
              <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} name="Приходи" />
              <Bar dataKey="expense" fill="#4F75FF" radius={[4, 4, 0, 0]} barSize={12} name="Разходи" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex justify-center gap-6 mt-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Приходи</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#4F75FF]" />
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Разходи</span>
          </div>
        </div>
      </div>

      {/* Category Spending Section */}
      <div className="bg-white dark:bg-[#111827] p-6 rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
        <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">
          Разходи по категории — {currentMonthName} {currentYear}
        </h3>

        {/* Dual Pie Charts */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 h-48 relative">
            <p className="absolute top-0 left-1/2 -translate-x-1/2 text-[8px] font-black text-slate-400 uppercase tracking-tighter">Основни</p>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  onClick={(data: any) => handleSelectExpenseMain(data.id)}
                  cursor="pointer"
                >
                  {pieData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      stroke={selectedExpenseMainId === entry.id ? (isDarkMode ? '#fff' : '#000') : 'none'}
                      strokeWidth={2}
                      opacity={selectedExpenseMainId && selectedExpenseMainId !== entry.id ? 0.5 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? '#111827' : '#fff', 
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                    borderRadius: '16px',
                    fontSize: '12px',
                    color: isDarkMode ? '#fff' : '#000'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 h-48 relative">
            <p className="absolute top-0 left-1/2 -translate-x-1/2 text-[8px] font-black text-slate-400 uppercase tracking-tighter">Подкатегории</p>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={false}
                  data={pieDataSub}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  onClick={(data: any) => {
                    const cat = categories.find(c => c.id === data.id);
                    if (cat && cat.parent_id) handleSelectExpenseSub(cat.id, cat.parent_id);
                  }}
                  cursor="pointer"
                >
                  {pieDataSub.map((entry, index) => (
                    <Cell 
                      key={`cell-sub-${index}`} 
                      fill={entry.color}
                      stroke={selectedExpenseSubId === entry.id ? (isDarkMode ? '#fff' : '#000') : 'none'}
                      strokeWidth={2}
                      opacity={selectedExpenseSubId && selectedExpenseSubId !== entry.id ? 0.5 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? '#111827' : '#fff', 
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                    borderRadius: '16px',
                    fontSize: '12px',
                    color: isDarkMode ? '#fff' : '#000'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          {categorySpending.map((cat) => (
            <div key={cat.id} className="space-y-2">
              <div 
                className={cn(
                  "flex items-center gap-3 p-3 rounded-[20px] cursor-pointer group transition-all border",
                  selectedExpenseMainId === cat.id 
                    ? "bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/20" 
                    : "bg-gray-50 dark:bg-white/5 border-transparent hover:bg-gray-100 dark:hover:bg-white/10"
                )}
                onClick={() => handleSelectExpenseMain(cat.id)}
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ backgroundColor: cat.color + '22', border: `1px solid ${cat.color}44` }}
                >
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{cat.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">{cat.count} бр.</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{cat.amount.toLocaleString()} €</span>
                      <span className="text-[9px] font-black text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded-md">
                        {cat.percent.toFixed(1)}%
                      </span>
                      {cat.children.length > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCat(cat.id);
                          }}
                          className="p-2 -mr-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
                        >
                          <ChevronDown 
                            size={18} 
                            className={cn("text-slate-400 dark:text-slate-500 transition-transform", expandedCats[cat.id] && "rotate-180")} 
                          />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              </div>

              {/* Subcategories */}
              {expandedCats[cat.id] && cat.children.length > 0 && (
                <div className="ml-10 space-y-3 pt-1 pb-2">
                  {cat.children.map(child => (
                    <div 
                      key={child.id} 
                      className={cn(
                        "flex items-center gap-3 group p-2 rounded-xl cursor-pointer transition-all border",
                        selectedExpenseSubId === child.id
                          ? "bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/20"
                          : "border-transparent hover:bg-gray-50 dark:hover:bg-white/5"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectExpenseSub(child.id, cat.id);
                      }}
                    >
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                        style={{ backgroundColor: child.color + '22', border: `1px solid ${child.color}44` }}
                      >
                        {child.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className={cn(
                            "font-bold text-xs truncate",
                            selectedExpenseSubId === child.id ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                          )}>{child.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] text-slate-400 dark:text-slate-600 font-bold">{child.count} бр.</span>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{child.amount.toLocaleString()} €</span>
                            <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 bg-gray-100 dark:bg-white/5 px-1 py-0.5 rounded">
                              {child.percent.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="h-1 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${child.percent}%`, backgroundColor: child.color }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5 flex justify-between items-center">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Общо разходи</span>
          <span className="text-lg font-black text-slate-900 dark:text-white">{currentMonthTotals.expense.toLocaleString()} €</span>
        </div>
      </div>

      {/* Category Income Section */}
      <div className="bg-white dark:bg-[#111827] p-6 rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm dark:shadow-none">
        <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">
          Приходи по категории — {currentMonthName} {currentYear}
        </h3>

        {/* Pie Chart at the top of category section */}
        <div className="h-48 w-full mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                isAnimationActive={false}
                data={pieDataIncome}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={renderCustomizedLabel}
                onClick={(data: any) => handleSelectIncomeMain(data.id)}
                cursor="pointer"
              >
                {pieDataIncome.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    stroke={selectedIncomeMainId === entry.id ? (isDarkMode ? '#fff' : '#000') : 'none'}
                    strokeWidth={2}
                    opacity={selectedIncomeMainId && selectedIncomeMainId !== entry.id ? 0.5 : 1}
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDarkMode ? '#111827' : '#fff', 
                  border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                  borderRadius: '16px',
                  fontSize: '12px',
                  color: isDarkMode ? '#fff' : '#000'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          {categoryIncome.map((cat) => (
            <div key={cat.id} className="space-y-2">
              <div 
                className={cn(
                  "flex items-center gap-3 p-3 rounded-[20px] cursor-pointer group transition-all border",
                  selectedIncomeMainId === cat.id 
                    ? "bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/20" 
                    : "bg-gray-50 dark:bg-white/5 border-transparent hover:bg-gray-100 dark:hover:bg-white/10"
                )}
                onClick={() => handleSelectIncomeMain(cat.id)}
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ backgroundColor: cat.color + '22', border: `1px solid ${cat.color}44` }}
                >
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{cat.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">{cat.count} бр.</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{cat.amount.toLocaleString()} €</span>
                      <span className="text-[9px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                        {cat.percent.toFixed(1)}%
                      </span>
                      {cat.children.length > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCat(cat.id);
                          }}
                          className="p-2 -mr-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors"
                        >
                          <ChevronDown 
                            size={18} 
                            className={cn("text-slate-400 dark:text-slate-500 transition-transform", expandedCats[cat.id] && "rotate-180")} 
                          />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              </div>

              {/* Subcategories */}
              {expandedCats[cat.id] && cat.children.length > 0 && (
                <div className="ml-10 space-y-3 pt-1 pb-2">
                  {cat.children.map(child => (
                    <div 
                      key={child.id} 
                      className={cn(
                        "flex items-center gap-3 group p-2 rounded-xl cursor-pointer transition-all border",
                        selectedIncomeSubId === child.id
                          ? "bg-gray-100 dark:bg-white/10 border-gray-200 dark:border-white/20"
                          : "border-transparent hover:bg-gray-50 dark:hover:bg-white/5"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectIncomeSub(child.id, cat.id);
                      }}
                    >
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                        style={{ backgroundColor: child.color + '22', border: `1px solid ${child.color}44` }}
                      >
                        {child.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className={cn(
                            "font-bold text-xs truncate",
                            selectedIncomeSubId === child.id ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                          )}>{child.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] text-slate-400 dark:text-slate-600 font-bold">{child.count} бр.</span>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{child.amount.toLocaleString()} €</span>
                            <span className="text-[8px] font-bold text-slate-400 dark:text-slate-500 bg-gray-100 dark:bg-white/5 px-1 py-0.5 rounded">
                              {child.percent.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="h-1 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${child.percent}%`, backgroundColor: child.color }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5 flex justify-between items-center">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Общо приходи</span>
          <span className="text-lg font-black text-slate-900 dark:text-white">{currentMonthTotals.income.toLocaleString()} €</span>
        </div>
      </div>
    </div>
  );
}
