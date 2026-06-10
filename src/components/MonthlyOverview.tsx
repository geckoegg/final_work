import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { getCategoryUI, CategoryIcon } from './TransactionTable';
import { Calendar, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, RefreshCw, Star, Info, Sparkles, UserCircle } from 'lucide-react';
import { t, CLASSICAL_CATEGORIES } from '../classicalChinese';

interface MonthlyOverviewProps {
  transactions: Transaction[];
  userRole: 'student' | 'professional';
}

export default function MonthlyOverview({ transactions, userRole }: MonthlyOverviewProps) {
  // Let's get current year-month as default
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // 1-indexed

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  // Filter transactions by year-month
  const monthlyTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (!tx.date) return false;
      const [year, month] = tx.date.split('-').map(Number);
      return year === selectedYear && month === selectedMonth;
    });
  }, [transactions, selectedYear, selectedMonth]);

  // Compute stats for current month
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catMap: { [cat: string]: number } = {};

    monthlyTransactions.forEach((tx) => {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
        catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount;
      }
    });

    const categoryBreakdown = Object.keys(catMap).map((catKey) => {
      const ui = getCategoryUI(catKey, 'expense');
      return {
        key: catKey,
        label: ui.label,
        amount: catMap[catKey],
        iconName: ui.iconName,
        percentage: expense > 0 ? (catMap[catKey] / expense) * 100 : 0,
      };
    }).sort((a, b) => b.amount - a.amount);

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      categoryBreakdown,
    };
  }, [monthlyTransactions]);

  const hasNegativeBalance = stats.balance < 0;

  // Select dynamic identity-tailored advice when monthly balance is negative
  const monthlyRoleAdvice = useMemo(() => {
    if (!hasNegativeBalance) return null;
    return userRole === 'student' ? (
      <div className="bg-amber-50/70 border border-amber-200 rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
        <h4 className="font-bold text-amber-800 flex items-center gap-1.5 font-sans">
          🎓 【學子本月入不敷出對策】
        </h4>
        <p>
          學子聽之！今月支出多於收入，已透支錢 NT$ {Math.abs(stats.balance).toLocaleString()} 文。平日當謀傭工或校內微職。膳食當趨平價學堂膳房，避繁奢酒肆。尤當克己，戒飲甘醴、停除大型社群宴飲。每月宜先存留「常度儲」，其餘方可為日用之需！
        </p>
      </div>
    ) : (
      <div className="bg-amber-50/70 border border-amber-200 rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
        <h4 className="font-bold text-amber-800 flex items-center gap-1.5 font-sans">
          💼 【社會人士本月財務平衡指南】
        </h4>
        <p>
          主子！本月您的荷包正面臨赤字危機（透支 NT$ {Math.abs(stats.balance).toLocaleString()}）。建議立刻檢視並精簡非生活必需之重複訂閱制度（如忘記關閉的影音串流或雲端備份），改自己帶午餐便當或利用便利商店折扣。若有餘力，請試著善加規劃下班之餘的技能斜槓、自媒體接案或副業，提早佈局多條被動現金流！
        </p>
      </div>
    );
  }, [hasNegativeBalance, stats.balance, userRole]);

  return (
    <div id="monthly-overview-container" className="space-y-6">
      
      {/* Date Switcher Controller Header */}
      <div className="bg-white rounded-[32px] border border-[#e0e0d6] p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="serif text-xl font-semibold text-stone-800 flex items-center gap-2">
            <span className="w-7 h-7 bg-[#f5f5f0] text-[#5A5A40] border border-[#e0e0d6] rounded-full flex items-center justify-center text-xs">📅</span>
            <span>{t('單月收支分析總覽', userRole)}</span>
          </h3>
          <p className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider mt-1 block">
            {userRole === 'student' ? '當期：' : 'Selected Period: '}{selectedYear} {userRole === 'student' ? '載' : '年'} {selectedMonth} {userRole === 'student' ? '月度' : '月'}
          </p>
        </div>

        {/* Controller arrows */}
        <div className="flex items-center gap-3 bg-[#f5f5f0] border border-[#e0e0d6]/70 p-1 rounded-full">
          <button
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#ebebe5] text-[#5A5A40] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="serif text-sm font-bold text-stone-700 px-3 select-none">
            {selectedYear} {userRole === 'student' ? '載' : '年'} {selectedMonth.toString().padStart(2, '0')} {userRole === 'student' ? '月度' : '月'}
          </span>
          <button
            onClick={handleNextMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#ebebe5] text-[#5A5A40] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Monthly Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Monthly Income Card */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
            <span>{t('本月總收入', userRole)}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <h2 className="serif text-3xl font-bold text-emerald-800">
              + NT$ {stats.totalIncome.toLocaleString()}
            </h2>
            <p className="text-[10px] text-stone-400 mt-2 font-medium">{t('基於當月的收入紀錄加總', userRole)}</p>
          </div>
        </div>

        {/* Monthly Expense Card */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
            <span>{t('本月總支出', userRole)}</span>
            <TrendingDown className="w-4 h-4 text-[#8b0000]" />
          </div>
          <div>
            <h2 className="serif text-3xl font-bold text-[#8b0000]">
              - NT$ {stats.totalExpense.toLocaleString()}
            </h2>
            <p className="text-[10px] text-stone-400 mt-2 font-medium">{t('基於當月的支出紀錄加總', userRole)}</p>
          </div>
        </div>

        {/* Monthly Balance Card */}
        <div className={`p-6 rounded-[32px] border shadow-sm flex flex-col justify-between transition-colors ${hasNegativeBalance ? 'bg-[#fff5f5] border-[#feb2b2] text-[#8b0000]' : 'bg-white border-[#e0e0d6]'}`}>
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold tracking-widest uppercase text-stone-400">
            <span>{t('本月淨結餘', userRole)}</span>
            <Star className={`w-4 h-4 ${hasNegativeBalance ? 'text-red-500 fill-red-100' : 'text-yellow-500 fill-yellow-250'}`} />
          </div>
          <div>
            <h2 className={`serif text-3xl font-bold ${hasNegativeBalance ? 'text-[#8b0000]' : 'text-stone-800'}`}>
              NT$ {stats.balance.toLocaleString()}
            </h2>
            <p className={`text-[10px] mt-2 font-medium ${hasNegativeBalance ? 'text-red-700' : 'text-stone-400'}`}>
              {hasNegativeBalance ? t('警報：本月入不敷出！⚠️', userRole) : t('本月收支儲蓄狀態優良 🌻', userRole)}
            </p>
          </div>
        </div>

      </div>

      {/* Role-based Dynamic financial advice conditional rendering */}
      {monthlyRoleAdvice}

      {/* Category progression ratio break-down and transaction details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Component 1: Daily breakdown analysis progress of selected month */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm">
          <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-4">
            <Info className="w-4 h-4 text-[#5A5A40]" />
            <span>{t('本月科目支出佔比', userRole)}</span>
          </h3>

          {stats.categoryBreakdown.length === 0 ? (
            <div className="h-[200px] flex flex-col items-center justify-center text-center text-stone-400 text-xs gap-1 border border-dashed border-[#e0e0d6] rounded-[24px] bg-[#f5f5f0]/30 select-none">
              <p className="font-semibold text-stone-500">{t('本月科目支出佔比', userRole).replace('佔比', '')}{t('無任何支出費用登錄記錄 🍀', userRole)}</p>
              <p className="text-[10px] text-stone-300 mt-0.5">{t('當月有支出累計時，此處將自動產生 analysis bar', userRole).replace('analysis bar', '分析條')}</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[260px] overflow-y-auto pr-1">
              {stats.categoryBreakdown.map(item => (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2 text-stone-700">
                      <CategoryIcon iconName={item.iconName} type="expense" />
                      <span>{userRole === 'student' ? (CLASSICAL_CATEGORIES[item.key] || item.label) : item.label}</span>
                    </div>
                    <div className="text-stone-600 font-bold">
                      NT$ {item.amount.toLocaleString()} <span className="text-[10px] text-stone-400 ml-1">({item.percentage.toFixed(0)}%)</span>
                    </div>
                  </div>
                  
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

        {/* Component 2: Chronological List of Transactions inside Selected Month */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col">
          <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-4 border-b border-[#e0e0d6]/50 pb-2.5">
            <Calendar className="w-4 h-4 text-[#5A5A40]" />
            <span>{t('本月收支記錄明細', userRole)}</span>
            <span className="text-[11px] font-bold text-stone-400 font-sans ml-auto">
              {userRole === 'student' ? `累計 ${monthlyTransactions.length} 條` : `共 ${monthlyTransactions.length} 筆`}
            </span>
          </h3>

          <div className="flex-1 max-h-[260px] overflow-y-auto space-y-2 pr-1">
            {monthlyTransactions.length === 0 ? (
              <div className="h-[200px] flex flex-col items-center justify-center text-center text-stone-400 text-xs gap-1 border border-dashed border-[#e0e0d6] rounded-[24px] bg-[#f5f5f0]/30 select-none">
                <p className="font-semibold text-stone-600">{t('本月無任何登錄紀錄 🧸', userRole)}</p>
                <p className="text-[10px] text-stone-400">{t('請切換至收支記帳明細頁，填寫新增此月的交易！', userRole)}</p>
              </div>
            ) : (
              monthlyTransactions.map((tx) => {
                const ui = getCategoryUI(tx.category, tx.type);
                return (
                  <div key={tx.id} className="flex items-center justify-between p-2.5 hover:bg-stone-50 rounded-xl transition-colors border border-stone-100">
                    <div className="flex items-center gap-2">
                      <CategoryIcon iconName={ui.iconName} type={tx.type} />
                      <div>
                        <div className="text-xs font-bold text-stone-700">{userRole === 'student' ? (CLASSICAL_CATEGORIES[tx.category] || ui.label) : ui.label}</div>
                        <div className="text-[10px] text-stone-400 font-medium">{tx.date}</div>
                      </div>
                    </div>
                    <span className={`serif text-xs font-bold ${tx.type === 'income' ? 'text-emerald-700' : 'text-[#8b0000]'}`}>
                      {tx.type === 'income' ? '+' : '-'} NT$ {tx.amount.toLocaleString()}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
