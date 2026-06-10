import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { getCategoryUI, CategoryIcon } from './TransactionTable';
import { BarChart2, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, RefreshCw, Star, Info, Sparkles } from 'lucide-react';

interface YearlyOverviewProps {
  transactions: Transaction[];
  userRole: 'student' | 'professional';
}

export default function YearlyOverview({ transactions, userRole }: YearlyOverviewProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const handlePrevYear = () => {
    setSelectedYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setSelectedYear((prev) => prev + 1);
  };

  // Filter transactions for this specific year
  const yearlyTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (!tx.date) return false;
      const [yearStr] = tx.date.split('-');
      return Number(yearStr) === selectedYear;
    });
  }, [transactions, selectedYear]);

  // Compute monthly totals (1-12)
  const monthlyAggregates = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      monthLabel: `${i + 1}月`,
      income: 0,
      expense: 0,
    }));

    yearlyTransactions.forEach((tx) => {
      if (!tx.date) return;
      const monthIndex = Number(tx.date.split('-')[1]) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        if (tx.type === 'income') {
          months[monthIndex].income += tx.amount;
        } else {
          months[monthIndex].expense += tx.amount;
        }
      }
    });

    return months;
  }, [yearlyTransactions]);

  // Aggregate stats
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catMap: { [cat: string]: number } = {};

    yearlyTransactions.forEach((tx) => {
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
  }, [yearlyTransactions]);

  // Let's compute the highest monthly bar value for scaling chart columns safely
  const maxBarValue = useMemo(() => {
    let maxVal = 1000; // default min height scale
    monthlyAggregates.forEach((m) => {
      if (m.income > maxVal) maxVal = m.income;
      if (m.expense > maxVal) maxVal = m.expense;
    });
    return maxVal;
  }, [monthlyAggregates]);

  const hasNegativeBalance = stats.balance < 0;

  // Yearly financial advice block
  const yearlyRoleAdvice = useMemo(() => {
    if (yearlyTransactions.length === 0) return null;

    if (hasNegativeBalance) {
      return userRole === 'student' ? (
        <div className="bg-[#fff5f5] border border-[#feb2b2] rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
          <h4 className="font-bold text-[#8b0000] flex items-center gap-1.5 font-sans">
            🎓 【年度警訊：學生開源節流警告】
          </h4>
          <p>
            同學，在 {selectedYear} 年中，您的年度累計支出已經超支了（赤字達到 NT$ {Math.abs(stats.balance).toLocaleString()}）。
            學生時期的財務管理，主要是養成記帳與對抗物慾的習慣。建議您在新的一年確實執行「信封存錢法」——每個月領取獎學金、零用錢或打工薪資後，先扣除 20% 強制儲蓄，剩餘款項才做為餐飲與日常支出，減少不必要的遊戲課金、跟風採買或昂貴聚餐！
          </p>
        </div>
      ) : (
        <div className="bg-[#fff5f5] border border-[#feb2b2] rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
          <h4 className="font-bold text-[#8b0000] flex items-center gap-1.5 font-sans">
            💼 【年度警訊：社會人士開源規劃指南】
          </h4>
          <p>
            主子，您的年度報表呈現赤字狀態（超支 NT$ {Math.abs(stats.balance).toLocaleString()}）。
            長期支出大於收入是需要重視的理財警訊。在新一年的財務規劃中，建議：首要清查每個月的固定卡費與隱形租用支出，訂閱服務按季重算；此外，本業尋求突破（如加薪、跳槽、升遷）的同時，可以利用業餘專長，開發 1~2 種小額接案、電商、微創副業，建立多元被動管道，儘速轉虧為盈！
          </p>
        </div>
      );
    } else {
      // Positive Balance Advice
      return userRole === 'student' ? (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
          <h4 className="font-bold text-emerald-800 flex items-center gap-1.5 font-sans">
            🎓 【年度理財肯定：學生階段穩定儲蓄中】
          </h4>
          <p>
            太棒了！您在 {selectedYear} 年中累計存下了 NT$ {stats.balance.toLocaleString()}！
            在學期間就能維持正值結餘，代表您的自我克制力非常頂尖。可以考慮將這筆辛苦存下的存款存入高利活存數位帳戶，或者提早閱讀 ETF 與定期定額零股的基本理財常識，讓時間和複利成為您最可靠、巨大的助跑器！
          </p>
        </div>
      ) : (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-[28px] p-5 text-stone-700 text-xs space-y-2 leading-relaxed">
          <h4 className="font-bold text-emerald-800 flex items-center gap-1.5 font-sans">
            💼 【年度理財肯定：社會人士資產配置期盼】
          </h4>
          <p>
            優質！年度結算顯示您在 {selectedYear} 年表現優異，順利結餘了 NT$ {stats.balance.toLocaleString()}！
            對於有穩定收入來源的社會人士，建議接下來可以將這筆留存資金區分為：3~6個月生活費之「緊急預備金」，其餘投入低手續費的指數化投資工具（例如全球股市或大盤 ETF 基金），每年固定回看，讓金錢在下班後繼續默默在人生航道上航行，朝財富自由邁進！
          </p>
        </div>
      );
    }
  }, [hasNegativeBalance, stats.balance, userRole, selectedYear, yearlyTransactions.length]);

  return (
    <div id="yearly-overview-container" className="space-y-6">
      
      {/* Target Selector Header */}
      <div className="bg-white rounded-[32px] border border-[#e0e0d6] p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="serif text-xl font-semibold text-stone-800 flex items-center gap-2">
            <span className="w-7 h-7 bg-[#f5f5f0] text-[#5A5A40] border border-[#e0e0d6] rounded-full flex items-center justify-center text-xs">📊</span>
            <span>年度收支趨勢年報</span>
          </h3>
          <p className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider mt-1 block">
            Annual Report Period: {selectedYear} 年
          </p>
        </div>

        {/* Year controllers */}
        <div className="flex items-center gap-3 bg-[#f5f5f0] border border-[#e0e0d6]/70 p-1 rounded-full">
          <button
            onClick={handlePrevYear}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#ebebe5] text-[#5A5A40] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="serif text-sm font-bold text-stone-700 px-3 select-none">
            {selectedYear} 年度
          </span>
          <button
            onClick={handleNextYear}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#ebebe5] text-[#5A5A40] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Annual Summary Stats Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
            <span>年度總收入</span>
            <span className="text-emerald-700">INCOME</span>
          </div>
          <div>
            <h2 className="serif text-3xl font-bold text-emerald-800">
              NT$ {stats.totalIncome.toLocaleString()}
            </h2>
            <p className="text-[10px] text-stone-400 mt-2 font-medium">整年度登錄的總收入額度</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold text-stone-400 tracking-widest uppercase">
            <span>年度總支出</span>
            <span className="text-[#8b0000]">EXPENSE</span>
          </div>
          <div>
            <h2 className="serif text-3xl font-bold text-[#8b0000]">
              NT$ {stats.totalExpense.toLocaleString()}
            </h2>
            <p className="text-[10px] text-stone-400 mt-2 font-medium">整年度登錄的總支出額度</p>
          </div>
        </div>

        <div className={`p-6 rounded-[32px] border shadow-sm flex flex-col justify-between ${hasNegativeBalance ? 'bg-[#fff5f5] border-[#feb2b2] text-[#8b0000]' : 'bg-white border-[#e0e0d6]'}`}>
          <div className="flex items-center justify-between mb-3 text-[10px] font-bold tracking-widest uppercase text-stone-400">
            <span>年度累計淨結餘</span>
            <span className={hasNegativeBalance ? 'text-red-700 font-bold' : 'text-stone-500 font-bold'}>BALANCE</span>
          </div>
          <div>
            <h2 className={`serif text-3xl font-bold ${hasNegativeBalance ? 'text-[#8b0000]' : 'text-stone-800'}`}>
              NT$ {stats.balance.toLocaleString()}
            </h2>
            <p className="text-[10px] mt-2 font-medium">
              {hasNegativeBalance ? '緊報：年度赤字消費！⚠️' : '年度儲蓄表現健康良好  🎉'}
            </p>
          </div>
        </div>

      </div>

      {/* Yearly advice based on role */}
      {yearlyRoleAdvice}

      {/* Interactive Annual Columns Chart and Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG/HTML Columns Bar Comparison Chart */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm lg:col-span-2">
          <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-6">
            <BarChart2 className="w-4 h-4 text-[#5A5A40]" />
            <span>{selectedYear} 年各月份收支對比柱狀分析</span>
          </h3>

          {yearlyTransactions.length === 0 ? (
            <div className="h-[280px] flex flex-col items-center justify-center text-center text-stone-400 text-xs gap-1 border border-dashed border-[#e0e0d6] rounded-[24px] bg-[#f5f5f0]/30 select-none">
              <p className="font-semibold text-stone-500">此年度目前尚無任何收支記錄 🌾</p>
              <p className="text-[10px] text-stone-300">請新增與此年度有關的記帳項目，資料便會登錄顯示！</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* The bars visual stage */}
              <div className="h-[240px] flex items-end justify-between gap-1.5 px-2 pt-6 pb-2 border-b border-[#e0e0d6]/80 overflow-x-auto min-w-[320px]">
                {monthlyAggregates.map((m) => {
                  const incomeHeight = (m.income / maxBarValue) * 160; // scale to 160px max width relative height
                  const expenseHeight = (m.expense / maxBarValue) * 160;

                  return (
                    <div key={m.month} className="flex-1 flex flex-col items-center h-full justify-end group.relative">
                      {/* Comparison Columns container */}
                      <div className="flex items-end gap-[2px] w-full justify-center">
                        {/* Income Bar */}
                        <div 
                          style={{ height: `${Math.max(incomeHeight, m.income > 0 ? 3 : 0)}px` }}
                          title={`收入: NT$ ${m.income.toLocaleString()}`}
                          className="w-2 md:w-3.5 rounded-t-xs bg-[#5a5a40]/90 hover:bg-[#5a5a40] transition-all relative group"
                        >
                          {/* Hover Tooltip */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-stone-900 text-white text-[9px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap mb-1 z-30 pointer-events-none shadow-lg">
                            收 : NT$ {m.income.toLocaleString()}
                          </div>
                        </div>
                        {/* Expense Bar */}
                        <div 
                          style={{ height: `${Math.max(expenseHeight, m.expense > 0 ? 3 : 0)}px` }}
                          title={`支出: NT$ ${m.expense.toLocaleString()}`}
                          className="w-2 md:w-3.5 rounded-t-xs bg-[#8b0000]/95 hover:bg-[#8b0000] transition-all relative group"
                        >
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 bg-stone-900 text-white text-[9px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap mb-1 z-30 pointer-events-none shadow-lg">
                            支 : NT$ {m.expense.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      
                      {/* Month tag */}
                      <span className="text-[10px] text-stone-400 font-bold block mt-2.5">
                        {m.monthLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Chart Legend indicators */}
              <div className="flex items-center justify-center gap-6 text-[11px] font-bold">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3 bg-[#5A5A40] rounded-xs inline-block" />
                  <span className="text-stone-600">總體月份收入</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3 bg-[#8b0000] rounded-xs inline-block" />
                  <span className="text-stone-600">總體月份支出</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Breakdown list (Entire Year aggregated) */}
        <div className="bg-white p-6 rounded-[32px] border border-[#e0e0d6] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="serif text-base font-semibold text-stone-800 flex items-center gap-2 mb-4 border-b border-[#e0e0d6]/50 pb-2.5">
              <span>年度支出項目比例</span>
            </h3>

            {stats.categoryBreakdown.length === 0 ? (
              <div className="h-[200px] flex flex-col items-center justify-center text-center text-stone-400 text-xs gap-1 border border-dashed border-[#e0e0d6] rounded-[24px] bg-[#f5f5f0]/30 select-none">
                <p className="font-semibold text-stone-500">此年度無任何支出紀錄 🌾</p>
                <p className="text-[10px] text-stone-400">登錄支出後將立即在此處產生分析</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {stats.categoryBreakdown.map(item => (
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
                    
                    <div className="w-full bg-[#f5f5f0] h-1.5 rounded-full overflow-hidden border border-[#e0e0d6]/20">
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

          <div className="text-[11px] text-stone-400 flex items-start gap-1 p-2.5 bg-stone-50 rounded-2xl border border-stone-100">
            <Info className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
            <span>記帳學觀念：若某個支出科目（如休閒娛樂）佔比超過 40%，代表您的預算編列有極大調整精簡空間唷！</span>
          </div>
        </div>

      </div>

    </div>
  );
}
