import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Sparkles, Coins, HelpCircle, Calendar, Plus, X, Award, CheckCircle } from 'lucide-react';
import { TRANSACTION_CATEGORIES, Transaction } from '../types';
import { RICH_PRAISES, EXPENSE_CONDEMNATIONS, getRandomQuote } from '../quotes';
import { t, CLASSICAL_CATEGORIES, CLASSICAL_PRAISES, CLASSICAL_CONDEMNATIONS } from '../classicalChinese';

interface TransactionFormProps {
  userId: string;
  onSuccess: (newTx: any) => void;
  transactions?: Transaction[];
  userRole?: 'student' | 'professional';
}

export default function TransactionForm({ userId, onSuccess, transactions = [], userRole }: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>('');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  // Refactored unified celebration state
  const [celebrationType, setCelebrationType] = useState<'expense_praise' | 'single_income' | 'total_income' | 'both_income' | 'strict_expense_warning' | null>(null);
  const [praiseAmount, setPraiseAmount] = useState<number>(0);
  const [currentPraiseText, setCurrentPraiseText] = useState<string>('');
  const [singleIncomeAmount, setSingleIncomeAmount] = useState<number>(0);
  const [totalIncomeAmount, setTotalIncomeAmount] = useState<number>(0);

  // Default date to today
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  // Update default category when type transitions
  useEffect(() => {
    const list = TRANSACTION_CATEGORIES[type];
    if (list && list.length > 0) {
      setCategory(list[0].value);
    }
  }, [type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('請輸入大於 0 的有效金額！');
      return;
    }

    if (!category) {
      setError('請選擇收支分類項目！');
      return;
    }

    setLoading(true);
    const txId = 'tx_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const rawDateStr = date || new Date().toISOString().split('T')[0];

    const newTx = {
      id: txId,
      userId,
      amount: parsedAmount,
      type,
      category,
      description: description.trim(),
      date: rawDateStr,
      createdAt: new Date().toISOString()
    };

    try {
      // Create Firestore Doc and apply rules validation structures
      await setDoc(doc(db, 'transactions', txId), {
        ...newTx,
        createdAt: serverTimestamp() // Must match server timestamp for create constraint in rules!
      });

      // Clear form inputs
      setAmount('');
      setDescription('');
      
      // Fire success callback
      onSuccess(newTx);

      // Trigger appropriate celebration based on types and thresholds
      let isSingleIncomeCelebration = false;
      let isTotalIncomeCelebration = false;
      let computedTotalIncome = 0;

      if (type === 'income') {
        const existingIncome = (transactions || []).reduce((acc, tx) => {
          if (tx.type === 'income') {
            return acc + tx.amount;
          }
          return acc;
        }, 0);

        computedTotalIncome = existingIncome + parsedAmount;

        if (parsedAmount > 30000) {
          isSingleIncomeCelebration = true;
        }
        if (computedTotalIncome > 50000) {
          isTotalIncomeCelebration = true;
        }
      }

      if (type === 'income' && (isSingleIncomeCelebration || isTotalIncomeCelebration)) {
        if (isSingleIncomeCelebration && isTotalIncomeCelebration) {
          setCelebrationType('both_income');
          setSingleIncomeAmount(parsedAmount);
          setTotalIncomeAmount(computedTotalIncome);
        } else if (isTotalIncomeCelebration) {
          setCelebrationType('total_income');
          setTotalIncomeAmount(computedTotalIncome);
        } else {
          setCelebrationType('single_income');
          setSingleIncomeAmount(parsedAmount);
        }
      } else if (type === 'expense' && parsedAmount > 10000) {
        // Strict but funny condemnation for high expense
        const templateList = userRole === 'student' ? CLASSICAL_CONDEMNATIONS : EXPENSE_CONDEMNATIONS;
        const textTemplate = getRandomQuote(templateList);
        const interpolatedText = textTemplate.replace('{amount}', parsedAmount.toLocaleString());
        setCurrentPraiseText(interpolatedText);
        setPraiseAmount(parsedAmount);
        setCelebrationType('strict_expense_warning');
      } else if (parsedAmount > 500) {
        // Standard high expense/income wealth praise
        const templateList = userRole === 'student' ? CLASSICAL_PRAISES : RICH_PRAISES;
        const textTemplate = getRandomQuote(templateList);
        const interpolatedText = textTemplate.replace('{amount}', parsedAmount.toLocaleString());
        setCurrentPraiseText(interpolatedText);
        setPraiseAmount(parsedAmount);
        setCelebrationType('expense_praise');
      }
    } catch (err: any) {
      console.error('Save transaction error:', err);
      setError('儲存失敗：' + (err.message || '請確認權限或連線！'));
      // Optional structured error mapping for security compliance
      try {
        handleFirestoreError(err, OperationType.CREATE, `transactions/${txId}`);
      } catch (e) {
        // Log details
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="form-container" className="relative-container">
      
      {/* Refactored unified multi-tier celebration modal */}
      {celebrationType !== null && (
        <div id="celebration-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
          {celebrationType === 'both_income' && (
            <div className="p-[2px] rounded-[32px] w-full max-w-lg shadow-2xl transform animate-scale-up border-[3px] border-amber-400 bg-gradient-to-br from-amber-400 via-yellow-200 to-amber-500">
              <div className="bg-white rounded-[30px] p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-30">
                  <div className="absolute top-5 left-10 text-2xl animate-float-slow">👑</div>
                  <div className="absolute top-20 right-12 text-3xl animate-float-delay">💎</div>
                  <div className="absolute bottom-10 left-16 text-2xl animate-float-delay-2">✨</div>
                  <div className="absolute bottom-20 right-20 text-4xl animate-float-slow">💰</div>
                </div>

                <div className="w-20 h-20 mx-auto bg-amber-50 border-2 border-amber-300 rounded-full flex items-center justify-center text-amber-600 mb-6 shadow-sm">
                  <span className="text-4xl animate-bounce">👑</span>
                </div>

                <h2 className="serif text-2xl md:text-3xl font-extrabold text-[#7c5e10] tracking-tight leading-snug">
                  傳奇誕生！<br/>雙重財富奇蹟璀璨解鎖 👑
                </h2>
                <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mt-2">
                  Double Income Milestone Reached
                </p>
                
                <div className="my-6 p-5 rounded-2xl bg-[#fffcf3] border border-amber-200 text-stone-700 text-xs leading-relaxed text-left space-y-3 shadow-inner">
                  <p className="font-bold text-amber-800 text-center text-sm border-b border-amber-100 pb-2 font-sans">
                    🎉 特級富貴喜報 🎉
                  </p>
                  <p>
                    天啊！這絕對是您理財生涯中奇蹟般、最璀璨的一天！🎉
                  </p>
                  <p>
                    您今天單筆登錄的收入高達 <span className="font-bold text-emerald-800 text-sm">NT$ {singleIncomeAmount.toLocaleString()}</span> 元已超越單筆三萬大關變身吸金獸！
                  </p>
                  <p>
                    同時，完美的將您在「人生記帳」系統的累計總收入，一舉推升至驚人的 <span className="font-bold text-[#8b0000] text-sm">NT$ {totalIncomeAmount.toLocaleString()}</span> 元（成功超越五萬元的宏偉財務里程碑！）🚀🚀
                  </p>
                  <p className="italic text-stone-600 border-t border-amber-100 pt-2 text-[11px] leading-relaxed">
                    這不記是財力的強大展現，更是您超凡智慧、辛勤耕耘與極佳生活規劃結出的最閃亮果實！請一定要好好慰勞辛勞的自己，讓我們一邊保持規律記帳，一邊點亮璀璨人生的黃金夢吧！💎🌟🌾
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCelebrationType(null)}
                  className="px-10 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-bold rounded-full transition-all text-xs uppercase tracking-widest cursor-pointer shadow-md hover:shadow-lg active:scale-95"
                >
                  沾滿喜氣，繼續創富！💰✨
                </button>
              </div>
            </div>
          )}

          {celebrationType === 'total_income' && (
            <div className="p-[2px] rounded-[32px] w-full max-w-lg shadow-2xl transform animate-scale-up border-[3px] border-emerald-400 bg-gradient-to-br from-emerald-500 via-teal-200 to-emerald-600">
              <div className="bg-white rounded-[30px] p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <div className="absolute top-5 left-10 text-xl animate-float-slow">✨</div>
                  <div className="absolute top-20 right-12 text-2xl animate-float-delay">⭐</div>
                  <div className="absolute bottom-10 left-16 text-xl animate-float-delay-2">💎</div>
                  <div className="absolute bottom-20 right-20 text-3xl animate-float-slow">💰</div>
                </div>

                <div className="w-18 h-18 mx-auto bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600 mb-5 shadow-sm">
                  <span className="text-3xl animate-bounce">🏆</span>
                </div>

                <h2 className="serif text-2xl font-extrabold text-emerald-800 tracking-tight">
                  狂賀！解鎖 5 萬總收入里程碑 🏆
                </h2>
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mt-1">
                  Total Revenue Milestone Achieved
                </p>
                
                <div className="my-6 p-5 rounded-2xl bg-emerald-50/40 border border-emerald-100 text-stone-700 text-xs leading-relaxed text-left space-y-2">
                  <p className="text-center font-bold text-emerald-800 text-sm font-sans">
                    🔥 財務安全底氣大增！
                  </p>
                  <p>
                    簡集太強大、太值得激賞與驕傲了！您的在系統中累計的總收入已正式超越了 <span className="font-bold text-emerald-800 text-sm">NT$ {totalIncomeAmount.toLocaleString()}</span> 元！🔥🔥
                  </p>
                  <p>
                     這是一個極具力量與踏實感的人生財務里程碑！👏👏 每一分你踏實賺取並耐心在「人生記帳」中登錄的款項，都在逐步建構屬於您的財務城堡底氣。
                  </p>
                  <p className="border-t border-emerald-100/60 pt-2 text-[11px] text-stone-600 italic">
                    願這桶人生小金庫像充足的水源一樣越滾越生動，繼續為您的未來遮風避雨，帶來無限自由！加油！讓我們攜手前進，解鎖下一個更閃耀的巔峰！💪🚀💰
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCelebrationType(null)}
                  className="px-10 py-3 bg-[#5A5A40] hover:bg-[#444430] text-white font-bold rounded-full transition-all text-xs uppercase tracking-wider cursor-pointer shadow-sm hover:shadow-md"
                >
                  非常用力的為自己鼓掌！👏👏
                </button>
              </div>
            </div>
          )}

          {celebrationType === 'single_income' && (
            <div className="p-[2px] rounded-[32px] w-full max-w-lg shadow-2xl transform animate-scale-up bg-[#5a5a40] border-[3px] border-[#5a5a40]/30">
              <div className="bg-white rounded-[30px] p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <div className="absolute top-5 left-10 text-xl animate-float-slow">🌟</div>
                  <div className="absolute top-20 right-12 text-2xl animate-float-delay">🌾</div>
                  <div className="absolute bottom-10 left-16 text-xl animate-float-delay-2">⭐</div>
                  <div className="absolute bottom-20 right-20 text-3xl animate-float-slow">💰</div>
                </div>

                <div className="w-18 h-18 mx-auto bg-[#f5f5f0] border border-[#e0e0d6] rounded-full flex items-center justify-center text-[#5A5A40] mb-5 shadow-sm">
                  <span className="text-3xl animate-bounce">🌟</span>
                </div>

                <h2 className="serif text-2xl font-extrabold text-stone-800 tracking-tight">
                  恭喜！單筆巨大收入盛大入庫 🌟
                </h2>
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mt-1">
                  Single Large Income Registered
                </p>
                
                <div className="my-6 p-5 rounded-2xl bg-stone-50 border border-stone-200/50 text-stone-700 text-xs leading-relaxed text-left space-y-2">
                  <p className="font-bold text-[#5a5a40] text-sm text-center font-sans">
                    🌱 辛勤付出的甜美果實 🌱
                  </p>
                  <p>
                    親愛的朋友，恭喜您今天成功入帳了一筆大額收入 <span className="font-bold text-emerald-800 text-sm">NT$ {singleIncomeAmount.toLocaleString()}</span> 元！
                  </p>
                  <p>
                    難能可貴的大筆金流，是您近期智慧、才學施展或明智決策的最佳果實，實在太令人振奮與敬佩了！👍 
                  </p>
                  <p className="border-t border-stone-200/60 pt-2 text-[11px] text-stone-600 italic">
                    財產就像滾雪球，您正穩健邁在正確道路上。請繼續保持這份熱忱，搭配「人生記帳」的規劃習慣、合理做好儲蓄與配置，讓這筆財富成為您最堅強的生活靠山。未來的您，一定會無比感謝此時認真對待生活的自我！加油！🌱
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCelebrationType(null)}
                  className="px-8 py-2.5 bg-[#5A5A40] hover:bg-[#444430] text-white font-bold rounded-full transition-all text-xs uppercase tracking-wider cursor-pointer shadow-sm hover:shadow-md"
                >
                  太棒了，我會好好規劃儲蓄！🌱
                </button>
              </div>
            </div>
          )}

          {celebrationType === 'expense_praise' && (
            <div className="p-[2px] rounded-[32px] w-full max-w-lg shadow-xl transform animate-scale-up bg-[#5A5A40] border border-[#e0e0d6]">
              <div className="bg-white rounded-[30px] p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <div className="absolute top-5 left-10 text-xl animate-float-slow">✨</div>
                  <div className="absolute top-20 right-12 text-2xl animate-float-delay">⭐</div>
                  <div className="absolute bottom-10 left-16 text-xl animate-float-delay-2">👑</div>
                  <div className="absolute bottom-20 right-20 text-3xl animate-float-slow">💰</div>
                </div>

                <div className="w-16 h-16 mx-auto bg-[#f5f5f0] border border-[#e0e0d6] rounded-full flex items-center justify-center text-[#5A5A40] mb-5">
                  <Award className="w-8 h-8 animate-bounce" />
                </div>

                <h2 className="serif text-3xl font-semibold text-stone-800 tracking-tight">
                  財富實力蓋世
                </h2>
                
                <div className="my-5 p-4 rounded-2xl bg-[#f5f5f0]/80 border border-[#e0e0d6] italic font-medium text-stone-700 text-xs leading-relaxed">
                  "{currentPraiseText}"
                </div>

                <p className="text-[11px] text-stone-400 mb-6 font-medium">
                  記帳金額為 NT$ {praiseAmount.toLocaleString()} ． 恭喜您解鎖了這個豪奢記帳成就！
                </p>

                <button
                  type="button"
                  onClick={() => setCelebrationType(null)}
                  className="px-8 py-2.5 bg-[#5A5A40] hover:bg-[#444430] text-white font-bold rounded-full transition-all text-xs uppercase tracking-wider cursor-pointer shadow-sm"
                >
                  謝主隆恩下朝！👑
                </button>
              </div>
            </div>
          )}

          {celebrationType === 'strict_expense_warning' && (
            <div className="p-[2px] rounded-[32px] w-full max-w-lg shadow-2xl transform animate-scale-up border-[3px] border-red-500 bg-gradient-to-br from-red-500 via-rose-300 to-red-600">
              <div className="bg-white rounded-[30px] p-8 text-center relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <div className="absolute top-5 left-10 text-2xl animate-float-slow">😱</div>
                  <div className="absolute top-20 right-12 text-3xl animate-float-delay">💸</div>
                  <div className="absolute bottom-10 left-16 text-2xl animate-float-delay-2">😭</div>
                  <div className="absolute bottom-20 right-20 text-4xl animate-float-slow">💣</div>
                </div>

                <div className="w-20 h-20 mx-auto bg-rose-50 border-2 border-red-300 rounded-full flex items-center justify-center text-red-600 mb-6 shadow-sm">
                  <span className="text-4xl animate-bounce">🚨</span>
                </div>

                <h2 className="serif text-2xl md:text-3xl font-extrabold text-red-800 tracking-tight leading-snug">
                  剁手預警！<br/>超狂千金散盡警報響起 😱💥
                </h2>
                <p className="text-xs font-bold text-red-600 uppercase tracking-widest mt-2">
                  Extreme Expense Condemnation
                </p>
                
                <div className="my-6 p-5 rounded-2xl bg-red-50/60 border border-red-100 text-stone-700 text-xs leading-relaxed text-left space-y-3 shadow-inner font-sans">
                  <p className="font-bold text-red-800 text-center text-sm border-b border-red-100 pb-2 flex items-center justify-center gap-1">
                    <span>🚨</span> 財務緊急特報 <span>🚨</span>
                  </p>
                  
                  <div className="font-medium text-stone-800 text-xs italic text-center p-3.5 bg-white border border-red-200/60 rounded-xl leading-relaxed shadow-sm font-sans">
                    "{currentPraiseText}"
                  </div>

                  <p className="border-t border-red-100/60 pt-2 text-[11.5px] leading-relaxed text-stone-600 font-medium">
                     記帳支出金額為：<span className="font-extrabold text-red-700">NT$ {praiseAmount.toLocaleString()}</span> 元！
                  </p>
                  <p className="text-[11px] leading-relaxed text-stone-500 italic">
                     此款高額款項已被系統列入「極其耀眼的吞金巨獸」級別！本系統特此向您寄送這份最溫暖、最真摯又充滿歡笑的關切譴責！請立刻、光速親手撫慰您受驚的卡片與錢包，並在下次購物時誠懇反思！😂😂
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCelebrationType(null)}
                  className="px-10 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold rounded-full transition-all text-xs uppercase tracking-widest cursor-pointer shadow-md hover:shadow-lg active:scale-95"
                >
                  小的知錯了，立刻剁手！💳🔨
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main card */}
      <div id="form-card" className="bg-white rounded-[32px] border border-[#e0e0d6] shadow-sm p-6 hover:shadow-md transition-all duration-300">
        <h2 className="serif text-xl font-semibold text-stone-800 flex items-center gap-2 mb-4">
          <span className="w-7 h-7 bg-[#f5f5f0] text-[#5A5A40] border border-[#e0e0d6] rounded-full flex items-center justify-center text-xs">✍️</span>
          <span>{t('新增一筆收支紀錄', userRole)}</span>
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Toggle Type */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#f5f5f0] border border-[#e0e0d6]/60 rounded-full">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2 px-3 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${
                type === 'expense'
                  ? 'bg-[#8b0000] text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              💸 {t('💸 支出費用 / 支出', userRole).replace('💸 ', '')}
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2 px-3 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${
                type === 'income'
                  ? 'bg-[#5A5A40] text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              💰 {t('💰 收入金額 / 收入', userRole).replace('💰 ', '')}
            </button>
          </div>

          {/* Amount field */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
              {t('交易金額 (NT$)*', userRole)}
            </label>
            <div className="relative">
              <Coins className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={userRole === 'student' ? '如：百二十文' : '例如：120'}
                required
                min="1"
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/55 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-stone-800 text-xs font-semibold placeholder:text-stone-400"
              />
            </div>
          </div>

          {/* Category selection */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
              {t('分類項目*', userRole)}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-stone-50/55 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-[#2c2c2c] text-xs bg-no-repeat appearance-none"
              style={{
                backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' stroke='%2378716c' stroke-width='2' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'></path></svg>")`,
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '1rem'
              }}
            >
              {TRANSACTION_CATEGORIES[type].map(cat => (
                <option key={cat.value} value={cat.value}>
                  {userRole === 'student' ? (CLASSICAL_CATEGORIES[cat.value] || cat.label) : cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date field */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
              {t('交易日期*', userRole)}
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50/55 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-[#2c2c2c] text-xs placeholder:text-stone-400"
              />
            </div>
          </div>

          {/* Memo / description */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
              {t('備忘描述 (Memo)', userRole)}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={userRole === 'student' ? '如：購膳食、學府學雜補助' : '例如：美味日式拉麵、本月加班補貼'}
              maxLength={150}
              rows={2}
              className="w-full px-3 py-2 bg-stone-50/55 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-[#2c2c2c] text-xs placeholder:text-stone-400"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#5A5A40] hover:bg-[#444430] border border-transparent disabled:bg-stone-300 text-white font-bold rounded-full tracking-wider transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5 text-xs uppercase hover:cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{loading ? t('儲存中...', userRole) : t('確認登錄紀錄', userRole)}</span>
          </button>

        </form>
      </div>

    </div>
  );
}
