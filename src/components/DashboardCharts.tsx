import React, { useMemo } from 'react';
import { Transaction, BudgetStats, TRANSACTION_CATEGORIES } from '../types';
import { getCategoryUI, CategoryIcon } from './TransactionTable';
import { PieChart, TrendingUp, Sparkles, Scale, Info } from 'lucide-react';
import { GENERAL_WARM_ADVICE, getRandomQuote } from '../quotes';
import { t, CLASSICAL_CATEGORIES, CLASSICAL_ADVICE } from '../classicalChinese';

interface DashboardChartsProps {
  transactions: Transaction[];
  userRole?: 'student' | 'professional';
}

export default function DashboardCharts({ transactions, userRole }: DashboardChartsProps) {
  
  // Calculate breakdown stats
  const chartsData = useMemo(() => {
    let incomeSum = 0;
    let expenseSum = 0;
    
    // Hash maps for categories
    const expMap: { [cat: string]: number } = {};
    const incMap: { [cat: string]: number } = {};
    
    transactions.forEach(t => {
      const amt = t.amount;
      if (t.type === 'income') {
        incomeSum += amt;
        incMap[t.category] = (incMap[t.category] || 0) + amt;
      } else {
        expenseSum += amt;
        expMap[t.category] = (expMap[t.category] || 0) + amt;
      }
    });

    const expenseBreakdown = Object.keys(expMap).map(catKey => {
      const ui = getCategoryUI(catKey, 'expense');
      const label = userRole === 'student' ? (CLASSICAL_CATEGORIES[catKey] || ui.label) : ui.label;
      return {
        key: catKey,
        label,
        amount: expMap[catKey],
        iconName: ui.iconName,
        percentage: expenseSum > 0 ? (expMap[catKey] / expenseSum) * 100 : 0
      };
    }).sort((a, b) => b.amount - a.amount);

    const incomeBreakdown = Object.keys(incMap).map(catKey => {
      const ui = getCategoryUI(catKey, 'income');
      const label = userRole === 'student' ? (CLASSICAL_CATEGORIES[catKey] || ui.label) : ui.label;
      return {
        key: catKey,
        label,
        amount: incMap[catKey],
        iconName: ui.iconName,
        percentage: incomeSum > 0 ? (incMap[catKey] / incomeSum) * 100 : 0
      };
    }).sort((a, b) => b.amount - a.amount);

    return {
      incomeSum,
      expenseSum,
      expenseBreakdown,
      incomeBreakdown,
    };
  }, [transactions, userRole]);

  // Dynamic warm tip
  const wiseAdvice = useMemo(() => {
    if (userRole === 'student') {
      const list = CLASSICAL_ADVICE;
      return list[Math.floor(Math.random() * list.length)];
    }
    return getRandomQuote(GENERAL_WARM_ADVICE);
  }, [transactions.length, userRole]);

  const hasExpenses = chartsData.expenseSum > 0;
  const hasIncome = chartsData.incomeSum > 0;
  const grandTotal = chartsData.incomeSum + chartsData.expenseSum;
  const expenseRatio = grandTotal > 0 ? (chartsData.expenseSum / grandTotal) * 100 : 0;
  const incomeRatio = grandTotal > 0 ? (chartsData.incomeSum / grandTotal) * 100 : 0;

  return (
    <div id="charts-analysis-container" className="space-y-6">
      
      {/* Dynamic Wise Tip card */}
      <div id="advice-card" className="bg-[#f5f5f0] border border-[#e0e0d6] rounded-[32px] p-4 flex gap-3 items-center shadow-xs">
        <div className="w-10 h-10 rounded-full bg-white border border-[#e0e0d6] flex items-center justify-center text-[#5A5A40] shrink-0">
          <Sparkles className="w-4 h-4 fill-[#5A5A40]/30 animate-pulse" />
        </div>
        <div className="text-stone-700 text-xs font-semibold leading-relaxed">
          <span className="text-[#5A5A40] font-bold mr-1.5">{t('📢 人生記帳溫馨提示：', userRole)}</span>
          {wiseAdvice}
        </div>
      </div>

      <div id="visualizer-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Component 1: Income vs Expense Breakdown Progress Bar */}
        <div id="ratio-visualizer" className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm hover:shadow-md transition-all duration-300">
          <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-4">
            <Scale className="w-4 h-4 text-[#5A5A40]" />
            <span>{t('收支比例對稱分析', userRole)}</span>
          </h3>
          
          <div className="space-y-6">
            <div className="relative pt-1">
              <div className="flex mb-2.5 items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span className="text-emerald-800">{userRole === 'student' ? '納' : '收入'} ({incomeRatio.toFixed(0)}%)</span>
                <span className="text-[#8b0000]">{userRole === 'student' ? '出' : '支出'} ({expenseRatio.toFixed(0)}%)</span>
              </div>
              
              {/* Split Bar */}
              <div className="overflow-hidden h-4 text-xs bg-[#f5f5f0] rounded-full flex border border-[#e0e0d6]/70">
                <div 
                  style={{ width: `${incomeRatio || (grandTotal === 0 ? 50 : 0)}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#5A5A40] transition-all duration-500"
                />
                <div 
                  style={{ width: `${expenseRatio || (grandTotal === 0 ? 50 : 0)}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#8b0000] transition-all duration-500"
                />
              </div>
            </div>

            {/* Quick Metrics display */}
            <div className="grid grid-cols-2 gap-2 bg-[#f5f5f0]/60 p-3.5 rounded-2xl border border-[#e0e0d6]">
              <div className="text-center">
                <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">{t('總計收入', userRole)}</p>
                <p className="serif text-base font-bold text-emerald-800 mt-1">NT$ {chartsData.incomeSum.toLocaleString()}</p>
              </div>
              <div className="border-l border-[#e0e0d6] text-center">
                <p className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">{t('總計支出', userRole)}</p>
                <p className="serif text-base font-bold text-[#8b0000] mt-1">NT$ {chartsData.expenseSum.toLocaleString()}</p>
              </div>
            </div>

            <div className="text-[11px] text-stone-500 flex items-start gap-1 p-2.5 bg-[#f5f5f0]/85 rounded-2xl border border-[#e0e0d6]/70 leading-relaxed font-semibold">
              <Info className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
              <span>{t('記帳學小觀念：當支出佔比低於收入 60% 時，是相當健康且容易積累財富的儲蓄狀態喔！', userRole)}</span>
            </div>

          </div>
        </div>

        {/* Component 2: Categories Progress breakdown */}
        <div id="expense-by-category" className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm hover:shadow-md transition-all duration-300">
          <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-[#5A5A40]" />
            <span>{t('日常支出科目佔比分析', userRole)}</span>
          </h3>

          {!hasExpenses ? (
            <div className="h-[200px] flex flex-col items-center justify-center text-center text-stone-400 text-xs gap-1 border border-dashed border-[#e0e0d6] rounded-[24px] bg-[#f5f5f0]/30">
              <p className="font-semibold text-stone-500">{t('目前尚無支出費用登錄記錄 🍀', userRole)}</p>
              <p className="text-[10px] text-stone-400 mt-0.5">{t('當有支出費用累計時，此處將自動產生雷達圓條 analysis', userRole).replace('analysis', '分析')}</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {chartsData.expenseBreakdown.map(item => (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2 text-stone-700">
                      <CategoryIcon iconName={item.iconName} type="expense" />
                      <span>{item.label}</span>
                    </div>
                    <div className="text-stone-600 font-bold">
                      NT$ {item.amount.toLocaleString()} <span className="text-[10px] text-stone-400 ml-1">({item.percentage.toFixed(0)}%)</span>
                    </div>
                  </div>
                  
                  {/* Category Progress Row */}
                  <div className="w-full bg-[#f5f5f0] h-2 rounded-full overflow-hidden border border-[#e0e0d6]/30">
                    <div 
                      style={{ width: `${item.percentage}%` }} 
                      className="bg-[#8b0000] h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
