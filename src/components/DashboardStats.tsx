import React, { useMemo, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, AlertTriangle, Flame, Smile, Star, Sparkles, X } from 'lucide-react';
import { Transaction } from '../types';
import { NEGATIVE_ROASTS, getRandomQuote } from '../quotes';
import { t, CLASSICAL_ROASTS } from '../classicalChinese';

interface DashboardStatsProps {
  transactions: Transaction[];
  userRole?: 'student' | 'professional';
}

export default function DashboardStats({ transactions, userRole = 'professional' }: DashboardStatsProps) {
  // Banner dismiss states - Use component states so page reloads let them test and reset easily, preventing permanent disappearance.
  const [isIncomeBannerDismissed, setIsIncomeBannerDismissed] = useState<boolean>(false);
  const [isBalanceBannerDismissed, setIsBalanceBannerDismissed] = useState<boolean>(false);

  // Compute numbers
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    });
    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense
    };
  }, [transactions]);

  // Select a roast message based on current negative balance
  const roastMessage = useMemo(() => {
    if (stats.balance >= 0) return '';
    // Format roast with the negative balance
    const listToUse = userRole === 'student' ? CLASSICAL_ROASTS : NEGATIVE_ROASTS;
    const template = getRandomQuote(listToUse);
    return template.replace('{balance}', `-${Math.abs(stats.balance).toLocaleString()}`);
  }, [stats.balance, userRole]);

  const hasNegativeBalance = stats.balance < 0;
  const isGoldRank = stats.balance >= 100000;

  return (
    <div id="stats-container" className="space-y-6">
      
      {/* Golden Cumulative Total Income Celebration Banner - "當總收入超過 50000 顯示狂賀公告" */}
      {stats.totalIncome >= 50000 && !isIncomeBannerDismissed && (
        <div 
          id="income-celebration-banner" 
          className="relative bg-gradient-to-br from-[#FFFDF0] via-[#FFFFFA] to-[#FFF9E6] text-amber-900 border-2 border-amber-300 rounded-[32px] p-6 shadow-md overflow-hidden animate-fade-in pr-12 sm:pr-14"
        >
          {/* Close Banner Button */}
          <button
            type="button"
            onClick={() => setIsIncomeBannerDismissed(true)}
            className="absolute top-4 right-4 p-2 text-[#7c5e10]/60 hover:text-[#7c5e10] hover:bg-amber-100/60 rounded-full transition-colors z-20 cursor-pointer"
            aria-label="關閉公告"
            title="關閉公告"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Decorative background element background shape */}
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-5 font-bold text-amber-900 text-9xl pointer-events-none select-none">
            👑
          </div>
          <div className="flex gap-4 items-start relative z-10 flex-col sm:flex-row">
            <div className="w-14 h-14 rounded-full bg-amber-100/80 flex items-center justify-center text-amber-600 shrink-0 border border-amber-300 animate-pulse">
              <Sparkles className="w-6 h-6 text-amber-600" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="serif font-extrabold text-[#7c5e10] text-lg tracking-wide">
                  {t('🏆 恭喜您！解鎖【富貴滿庭】累計五萬總收入黃金里程碑！🏆', userRole)}
                </span>
                <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-amber-500 text-white tracking-widest animate-bounce">
                  {t('頂級成就', userRole)}
                </span>
                <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-emerald-600 text-white tracking-widest">
                  {t('財商卓越', userRole)}
                </span>
              </div>
              <p className="text-stone-800 text-xs font-semibold leading-relaxed">
                {userRole === 'student' ? (
                  <span>🎉 太強大、太耀眼了！賢生之累計總納入已然逾越 <span className="text-emerald-700 font-extrabold text-sm">NT$ {stats.totalIncome.toLocaleString()}</span> 元！此誠浮生治生之浩瀚里程碑也！👏👏</span>
                ) : (
                  <span>🎉 太強大、太耀眼了！您的累計總收入已正式超越 <span className="text-emerald-700 font-extrabold text-sm">NT$ {stats.totalIncome.toLocaleString()}</span> 元！這是一項屬於您生命理財長河的宏偉里程碑！👏👏</span>
                )}
              </p>
              <p className="text-stone-700 text-xs font-medium leading-relaxed">
                {userRole === 'student' ? (
                  <span>凡昔日賢生辛苦躬耕、於勘簿中悉心點計之泉布，皆為汝辛勤勞作、絕代智慧與力行之璀璨回報！賢生籌謀泉流、擘劃前修，可謂無雙。願金流奔騰不息、富貴長駐於庭，助賢生得遂所願，優游於天地，進退自如！宜自擊節稱賞以明大志。前途光芒萬丈，吾等並肩行！🌟🚀💎🌾</span>
                ) : (
                  <span>每一分您辛苦賺取並在「人生記帳」中用心留記的指針，都是您的辛勤付出、絕頂智慧與執行力的璀璨回報！您對金錢與目標的規劃實力簡真無與倫比。希望本金流長流、富貴長駐，助力您輕鬆解鎖一個個財務自由與精彩紛呈的夢想人生！請務必大聲給自己鼓掌，給予自己最熱烈的肯定！未來光芒萬丈，我們繼續在前行路上大放異彩！🌟🚀💎🌾</span>
                )}
              </p>
              <div className="pt-1.5 flex gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-[#7c5e10] px-3 py-1 rounded-full border border-amber-200">
                  {t('👑 金石財源滾滾來', userRole)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-100">
                  {t('✨ 恭喜發財，大富大貴！', userRole)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-600 px-3 py-1 rounded-full border border-stone-200">
                  {t('🍂 踏實記帳，富足自由', userRole)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Golden Available Net Balance Celebration Banner - "當可用淨額超過 100000 顯示狂賀公告" */}
      {stats.balance >= 100000 && !isBalanceBannerDismissed && (
        <div 
          id="balance-celebration-banner" 
          className="relative bg-gradient-to-br from-[#FFFDF0] via-[#FFFFFA] to-[#FFF9E6] text-amber-900 border-2 border-amber-400 rounded-[32px] p-6 shadow-md overflow-hidden animate-fade-in pr-12 sm:pr-14"
        >
          {/* Close Banner Button */}
          <button
            type="button"
            onClick={() => setIsBalanceBannerDismissed(true)}
            className="absolute top-4 right-4 p-2 text-[#7c5e10]/60 hover:text-[#7c5e10] hover:bg-amber-100/60 rounded-full transition-colors z-20 cursor-pointer"
            aria-label="關閉公告"
            title="關閉公告"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Decorative background element background shape */}
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 font-bold text-amber-900 text-9xl pointer-events-none select-none">
            👑
          </div>
          <div className="flex gap-4 items-start relative z-10 flex-col sm:flex-row">
            <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 border border-amber-300 animate-pulse">
              <Star className="w-6 h-6 text-amber-500 fill-amber-300" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="serif font-extrabold text-[#7c5e10] text-lg tracking-wide">
                  {userRole === 'student' ? (
                    '🏆 榮慶大成！解鎖【富可敵國】十萬可用淨額黃金寶庫！🏆'
                  ) : (
                    '🏆 震撼大喜！解鎖【富可敵國】十萬可用淨值黃金里程碑！🏆'
                  )}
                </span>
                <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-amber-500 text-white tracking-widest animate-bounce">
                  {userRole === 'student' ? '富甲一方' : '終極巨富'}
                </span>
                <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-emerald-600 text-white tracking-widest">
                  {userRole === 'student' ? '治生大茂' : '財富自由'}
                </span>
              </div>
              <p className="text-stone-800 text-xs font-semibold leading-relaxed">
                {userRole === 'student' ? (
                  <span>🎉 赫赫威儀，金光燦爛！賢生案頭可用淨存已堂堂突破十萬文大關，進駐至尊之境（現在淨存 <span className="text-emerald-700 font-extrabold text-sm">NT$ {stats.balance.toLocaleString()}</span> 文）！這真是驚天動地之富足偉業！👏👏</span>
                ) : (
                  <span>🎉 璀璨生輝，金光耀眼！您的可用淨額已正式超越十萬元巨關，邁入富豪殿堂（目前結餘 <span className="text-emerald-700 font-extrabold text-sm">NT$ {stats.balance.toLocaleString()}</span> 元）！這是對您卓越理財力和自控力的最高讚賞！👏👏</span>
                )}
              </p>
              <p className="text-stone-700 text-xs font-medium leading-relaxed">
                {userRole === 'student' ? (
                  <span>積沙成塔，一羽成翼。今日之金山銀海，乃昔日克己省冗、點滴記帳之明效大驗。不僅衣食無憂，更能自立於世，進退自若。望賢生守此家邦之業，戒驕戒躁，引金泉之源，續創無雙之宏圖！願金流長伴學府，光輝長伴左右！🌟👑💰🌱</span>
                ) : (
                  <span>積沙成塔，水滴石穿。今天您所擁有的每一分自如，都是過往精心配置預算、堅持記帳的最好回饋！這十萬元不僅是帳戶數字，更是一份在未來面對一切選擇時「自由」的底氣與勇氣。願金流長流，越動越旺，助您解鎖更加精彩的夢想人生！請務必大聲為自己的財務智慧鼓掌慶祝！🌟👑💰🌱</span>
                )}
              </p>
              <div className="pt-1.5 flex gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-[#7c5e10] px-3 py-1 rounded-full border border-amber-200">
                  {userRole === 'student' ? '👑 桌案金滿溢，萬事皆順心' : '👑 財務自由之路第一步'}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#d1fae5] text-[#065f46] px-3 py-1 rounded-full border border-[#a7f3d0]">
                  {userRole === 'student' ? '✨ 恭喜賢生，十萬通泰！' : '✨ 十萬金庫順利解鎖！'}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-600 px-3 py-1 rounded-full border border-stone-200">
                  {userRole === 'student' ? '🍂 崇節尚實，富足自若' : '🍂 踏實記帳，成就不凡'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Humorous Negative Balance Alert Box - "當餘額呈現負數要嗆人" */}
      {hasNegativeBalance && (
        <div 
          id="roast-banner" 
          className="relative bg-[#fff5f5] text-[#8b0000] border border-[#feb2b2] rounded-[32px] p-6 shadow-sm overflow-hidden animate-bounce-slow"
        >
          {/* Decorative background element */}
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-5 font-bold text-red-900 text-9xl pointer-events-none select-none">
            💸
          </div>
          <div className="flex gap-4 items-start relative z-10 flex-col">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 rounded-full bg-[#feb2b2]/20 flex items-center justify-center text-[#8b0000] shrink-0 border border-[#feb2b2]/40">
                <Flame className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="serif font-bold text-[#8b0000] text-base tracking-wide">{t('吃土特急警報 🚨', userRole)}</span>
                  <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-[#feb2b2]/30 text-[#8b0000] tracking-wider animate-pulse">
                    {t('赤字危急', userRole)}
                  </span>
                </div>
                <p className="text-stone-700 text-xs mt-2 font-medium leading-relaxed">
                  {roastMessage}
                </p>
                <div className="mt-3 flex gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white text-[#8b0000] px-3 py-1 rounded-full border border-[#feb2b2]/50">
                    {t('⚠️ 提倡理性消費', userRole)}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#f5f5f0] text-stone-600 px-3 py-1 rounded-full border border-[#e0e0d6]">
                    {t('🍃 準備好喝西北風', userRole)}
                  </span>
                </div>
              </div>
            </div>

            {/* Structured Financial Advice in accordance with the User Role */}
            <div className="w-full mt-2 pt-4 border-t border-[#feb2b2]/60 text-stone-750">
              <h4 className="flex items-center gap-1.5 font-bold text-[#8b0000] text-xs pb-1">
                <Sparkles className="w-4 h-4" />
                <span>💡 {t('💡 人生理財策略：', userRole).replace('💡 ', '')}{userRole === 'student' ? '學子理財控溫指南' : '社會人士精實開源指南'}</span>
              </h4>
              <p className="text-[11px] text-stone-700 leading-relaxed font-semibold">
                {userRole === 'student' 
                  ? '同學，您的開支突破上限大關矣！建議：即日實行資產分流、躬親學堂平價膳食、多用書齋黌宇之善本，辟除無用之奢華；非必要之讌飲、聚會玩物等，宜設定常度限額，免致荷包提前面臨絕炊斷糧之窘唷！'
                  : '主子，本月帳面呈現危險超支赤字！身為社會人士，建議徹底清查本年度「不知不覺扣款」的卡費與串流自動續訂制度。多嘗試多角斜槓（如專長接案、數位教學或下班電商），為現有單一薪水結構再添加 1~2 條被動金流管道！'
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid of scorecard cards */}
      <div id="stats-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Balance */}
        <div 
          id="balance-card" 
          className={`relative p-6 rounded-[32px] border transition-all duration-300 ${
            isGoldRank
              ? 'bg-gradient-to-br from-[#AA7C11] via-[#D4AF37] to-[#8A660B] border-[#FFDF73] text-white shadow-[0_4px_24px_rgba(212,175,55,0.4)] md:scale-[1.02]'
              : hasNegativeBalance 
                ? 'bg-[#fff5f5] border-[#feb2b2] text-[#8b0000]' 
                : 'bg-[#5A5A40] text-white border-[#5A5A40]/40'
          } shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${
              isGoldRank 
                ? 'text-amber-50 drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)]' 
                : hasNegativeBalance 
                  ? 'text-red-700' 
                  : 'text-stone-300'
            }`}>
              {t('目前可用淨額', userRole)}
            </span>
            <div className={`p-2.5 rounded-full ${
              isGoldRank
                ? 'bg-amber-100/20 text-yellow-105 ring-2 ring-yellow-300/30'
                : hasNegativeBalance 
                  ? 'bg-red-100 text-red-600' 
                  : 'bg-white/10 text-white'
            }`}>
              <Wallet className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className={`serif text-4xl font-bold tracking-tight ${
              isGoldRank 
                ? 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]' 
                : hasNegativeBalance 
                  ? 'text-[#8b0000]' 
                  : 'text-white'
            }`}>
              NT$ {stats.balance.toLocaleString()}
            </h2>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            {hasNegativeBalance ? (
              <span className="text-xs font-semibold text-red-800 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 inline" /> {t('已超支！荷包在流血', userRole)}
              </span>
            ) : isGoldRank ? (
              <span className="text-xs font-extrabold text-[#fef3c7] flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-350 inline animate-spin" style={{ animationDuration: '3s' }} /> {t('富室極上、富可敵國！✨', userRole)}
              </span>
            ) : (
              <span className="text-xs font-semibold text-[#f5f5f0]/80 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300 inline" /> {t('收支平衡良好，讚！', userRole)}
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Total Income */}
        <div 
          id="income-card" 
          className={`p-6 rounded-[32px] border transition-all duration-300 hover:translate-y-[-1px] ${
            isGoldRank
              ? 'bg-[#FFFDF0] hover:bg-[#FFF9E6] border-[#D4AF37] shadow-[0_4px_20px_rgba(212,175,55,0.15)] text-[#7c5e10]'
              : 'bg-white border-[#e0e0d6] text-stone-800 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isGoldRank ? 'text-[#7c5e10]' : 'text-stone-400'}`}>
              {t('累計總收入', userRole)}
            </span>
            <div className={`p-2.5 rounded-full ${
              isGoldRank
                ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#7c5e10]'
                : 'bg-stone-50 border border-[#e0e0d6] text-stone-600'
            }`}>
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className={`serif text-4xl font-bold tracking-tight ${isGoldRank ? 'text-amber-950' : 'text-stone-800'}`}>
              NT$ {stats.totalIncome.toLocaleString()}
            </h2>
          </div>
          <div className={`pill-badge inline-block mt-2.5 text-[10px] font-bold uppercase tracking-wider ${
            isGoldRank
              ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#7c5e10]'
              : 'bg-emerald-50 text-emerald-800 border-emerald-100 border'
          }`}>
            {t('財力雄厚！老闆大氣！', userRole)}
          </div>
        </div>

        {/* Card 3: Total Expense */}
        <div 
          id="expense-card" 
          className={`p-6 rounded-[32px] border transition-all duration-300 hover:translate-y-[-1px] ${
            isGoldRank
              ? 'bg-[#FFFDF0] hover:bg-[#FFF9E6] border-[#D4AF37] shadow-[0_4px_20px_rgba(212,175,55,0.15)]'
              : 'bg-white border-[#e0e0d6] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isGoldRank ? 'text-[#7c5e10]' : 'text-stone-400'}`}>
              {t('累計總支出', userRole)}
            </span>
            <div className={`p-2.5 rounded-full ${
              isGoldRank
                ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#7c5e10]'
                : 'bg-stone-50 border border-[#e0e0d6] text-stone-600'
            }`}>
              <TrendingDown className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className={`serif text-4xl font-bold tracking-tight ${isGoldRank ? 'text-amber-950' : 'text-stone-800'}`}>
              NT$ {stats.totalExpense.toLocaleString()}
            </h2>
          </div>
          <div className={`pill-badge inline-block mt-2.5 text-[10px] font-bold uppercase tracking-wider ${
            isGoldRank
              ? 'bg-amber-100 text-amber-900 border border-amber-300'
              : 'bg-red-50 text-red-800 border-red-100 border'
          }`}>
            {t('沒錢還敢亂花？快去打工！', userRole)}
          </div>
        </div>

      </div>

    </div>
  );
}
