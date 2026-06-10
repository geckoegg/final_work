import React, { useState, useMemo } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { 
  Utensils, Car, Gamepad2, ShoppingBag, Home, HeartPulse, BookOpen, 
  MoreHorizontal, Briefcase, TrendingUp, Sparkles, Gift, Coins,
  Search, Trash2, Calendar, DollarSign, Filter, Grid, Table, AlertTriangle 
} from 'lucide-react';
import { Transaction, TRANSACTION_CATEGORIES } from '../types';
import { t, CLASSICAL_CATEGORIES } from '../classicalChinese';

interface TransactionTableProps {
  transactions: Transaction[];
  onDeleteSuccess: (deletedId: string) => void;
  userRole?: 'student' | 'professional';
}

// Map slug category to UI elements containing icon & localized name
export function getCategoryUI(category: string, type: 'income' | 'expense') {
  const categoriesList = TRANSACTION_CATEGORIES[type];
  const item = categoriesList.find(c => c.value === category);
  
  if (item) {
    return {
      label: item.label,
      value: item.value,
      iconName: item.icon
    };
  }
  
  return {
    label: '其他分類',
    value: 'others',
    iconName: 'MoreHorizontal'
  };
}

export function CategoryIcon({ iconName, type }: { iconName: string; type: 'income' | 'expense' }) {
  const iconBg = type === 'income' 
    ? 'bg-[#f0fff4] text-emerald-800 border border-[#9ae6b4]' 
    : 'bg-[#fff5f5] text-[#8b0000] border border-[#feb2b2]';
  
  const iconProps = { className: 'w-3.5 h-3.5' };
  
  switch (iconName) {
    case 'Utensils': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Utensils {...iconProps} /></div>;
    case 'Car': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Car {...iconProps} /></div>;
    case 'Gamepad2': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Gamepad2 {...iconProps} /></div>;
    case 'ShoppingBag': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><ShoppingBag {...iconProps} /></div>;
    case 'Home': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Home {...iconProps} /></div>;
    case 'HeartPulse': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><HeartPulse {...iconProps} /></div>;
    case 'BookOpen': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><BookOpen {...iconProps} /></div>;
    case 'Briefcase': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Briefcase {...iconProps} /></div>;
    case 'TrendingUp': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><TrendingUp {...iconProps} /></div>;
    case 'Sparkles': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Sparkles {...iconProps} /></div>;
    case 'Gift': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Gift {...iconProps} /></div>;
    case 'Coins': return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><Coins {...iconProps} /></div>;
    default: return <div className={`p-2 rounded-full flex items-center justify-center ${iconBg}`}><MoreHorizontal {...iconProps} /></div>;
  }
}

export default function TransactionTable({ transactions, onDeleteSuccess, userRole }: TransactionTableProps) {
  const [search, setSearch] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Custom delete and confirmation states
  const [txToDelete, setTxToDelete] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const confirmDelete = (tx: Transaction) => {
    setTxToDelete(tx);
    setDeleteError(null);
  };

  const handleExecuteDelete = async () => {
    if (!txToDelete) return;
    
    setLoadingId(txToDelete.id);
    try {
      await deleteDoc(doc(db, 'transactions', txToDelete.id));
      onDeleteSuccess(txToDelete.id);
      setTxToDelete(null); // Close modal
    } catch (err: any) {
      console.error('Delete document error:', err);
      setDeleteError(err.message || '刪除失敗，請確認您的網路連線與權限。');
      try {
        handleFirestoreError(err, OperationType.DELETE, `transactions/${txToDelete.id}`);
      } catch (e) {}
    } finally {
      setLoadingId(null);
    }
  };

  // Get unique categories present in the current tab
  const activeCategoryOptions = useMemo(() => {
    const list: { value: string; label: string }[] = [];
    
    if (filterType === 'all' || filterType === 'expense') {
      TRANSACTION_CATEGORIES.expense.forEach(c => list.push({ value: c.value, label: c.label }));
    }
    if (filterType === 'all' || filterType === 'income') {
      TRANSACTION_CATEGORIES.income.forEach(c => list.push({ value: c.value, label: c.label }));
    }
    return list;
  }, [filterType]);

  // Apply filters & memo search
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchSearch = tx.description.toLowerCase().includes(search.toLowerCase()) ||
                          getCategoryUI(tx.category, tx.type).label.includes(search);
      const matchType = filterType === 'all' || tx.type === filterType;
      const matchCategory = filterCategory === 'all' || tx.category === filterCategory;
      
      return matchSearch && matchType && matchCategory;
    });
  }, [transactions, search, filterType, filterCategory]);

  return (
    <div id="table-container" className="space-y-4">
      <div id="toolbar" className="bg-white rounded-[32px] border border-[#e0e0d6] p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('搜尋備忘錄或項目類別名稱...', userRole)}
              className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-[#e0e0d6] rounded-full focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] text-xs transition-all placeholder:text-stone-400 text-stone-700 font-medium"
            />
          </div>

          {/* Quick Type Selectors */}
          <div className="flex gap-2">
            <button
              onClick={() => { setFilterType('all'); setFilterCategory('all'); }}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${
                filterType === 'all' 
                  ? 'bg-[#5A5A40] text-white shadow-xs' 
                  : 'bg-[#f5f5f0] border border-[#e0e0d6] text-stone-600 hover:bg-[#ebebe5]'
              }`}
            >
              {t('全部', userRole)}
            </button>
            <button
              onClick={() => { setFilterType('expense'); setFilterCategory('all'); }}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${
                filterType === 'expense' 
                  ? 'bg-[#8b0000] text-white shadow-xs' 
                  : 'bg-[#f5f5f0] border border-[#e0e0d6] text-stone-600 hover:bg-[#ebebe5]'
              }`}
            >
              {userRole === 'student' ? '出' : '支出'}
            </button>
            <button
              onClick={() => { setFilterType('income'); setFilterCategory('all'); }}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${
                filterType === 'income' 
                  ? 'bg-[#5A5A40] text-white shadow-xs' 
                  : 'bg-[#f5f5f0] border border-[#e0e0d6] text-stone-600 hover:bg-[#ebebe5]'
              }`}
            >
              {userRole === 'student' ? '納' : '收入'}
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="min-w-[120px]">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs text-stone-600 font-bold bg-[#f5f5f0]/60 border border-[#e0e0d6] rounded-full py-2 px-4 focus:outline-none focus:ring-1 focus:ring-[#5A5A40] appearance-none bg-no-repeat"
              style={{
                backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='none' stroke='%2378716c' stroke-width='2' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'></path></svg>")`,
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '0.85rem'
              }}
            >
              <option value="all">{t('所有類別', userRole)}</option>
              {activeCategoryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {userRole === 'student' ? (CLASSICAL_CATEGORIES[opt.value] || opt.label) : opt.label}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Transaction List Renderings */}
      {filteredTransactions.length === 0 ? (
        <div className="bg-[#f5f5f0]/40 border-dashed border-[#e0e0d6] rounded-[32px] p-12 text-center text-stone-400 text-xs">
          <p className="font-bold serif text-stone-600 text-sm">{t('無任何符合篩選的收支紀錄 🧸', userRole)}</p>
          <p className="mt-1 text-stone-400">{t('趕快點擊畫面上方或側邊，新增第一筆紀錄吧！', userRole)}</p>
        </div>
      ) : (
        <div className="overflow-hidden">
          
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-[32px] border border-[#e0e0d6] shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f5f5f0]/75 border-b border-[#e0e0d6]">
                  <th className="py-3 px-5 text-[10px] font-bold text-stone-500 uppercase tracking-widest">{t('日期', userRole)}</th>
                  <th className="py-3 px-5 text-[10px] font-bold text-stone-500 uppercase tracking-widest">{t('分類', userRole)}</th>
                  <th className="py-3 px-5 text-[10px] font-bold text-stone-500 uppercase tracking-widest">{t('備忘描述', userRole)}</th>
                  <th className="py-3 px-5 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-right">{t('金額 (NT$)', userRole)}</th>
                  <th className="py-3 px-5 text-[10px] font-bold text-stone-500 uppercase tracking-widest text-center w-16">{t('操作', userRole)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e0d6]/50">
                {filteredTransactions.map(tx => {
                  const catUI = getCategoryUI(tx.category, tx.type);
                  return (
                    <tr 
                      key={tx.id} 
                      className="hover:bg-[#ebebe5]/30 transition-colors group"
                    >
                      <td className="py-3.5 px-5 text-xs text-stone-500 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 inline text-stone-400" />
                          <span>{tx.date}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold text-stone-700">
                        <div className="flex items-center gap-2.5">
                          <CategoryIcon iconName={catUI.iconName} type={tx.type} />
                          <span>{userRole === 'student' ? (CLASSICAL_CATEGORIES[tx.category] || catUI.label) : catUI.label}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-stone-600 max-w-xs truncate font-medium">
                        {tx.description || <span className="text-stone-300 italic">{t('無備忘紀錄', userRole)}</span>}
                      </td>
                      <td className="py-3.5 px-5 text-right font-medium">
                        <span className={`serif text-base font-bold ${tx.type === 'income' ? 'text-emerald-700' : 'text-[#8b0000]'}`}>
                          {tx.type === 'income' ? '+' : '-'} NT$ {tx.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <button
                          onClick={() => confirmDelete(tx)}
                          disabled={loadingId === tx.id}
                          className="p-1.5 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors border border-transparent hover:border-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4 cursor-pointer" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards Stack View */}
          <div className="md:hidden space-y-3">
            {filteredTransactions.map(tx => {
              const catUI = getCategoryUI(tx.category, tx.type);
              return (
                <div 
                  key={tx.id} 
                  className={`p-5 bg-white rounded-[32px] border ${tx.type === 'income' ? 'border-[#9ae6b4]/50' : 'border-[#feb2b2]/40'} shadow-sm space-y-3`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <CategoryIcon iconName={catUI.iconName} type={tx.type} />
                      <div>
                        <div className="text-xs font-bold text-stone-800">{userRole === 'student' ? (CLASSICAL_CATEGORIES[tx.category] || catUI.label) : catUI.label}</div>
                        <div className="text-[10px] text-stone-400 flex items-center gap-1 mt-0.5 font-medium">
                          <Calendar className="w-3 h-3 text-stone-300" />
                          <span>{tx.date}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`serif text-base font-bold ${tx.type === 'income' ? 'text-emerald-700' : 'text-[#8b0000]'}`}>
                      {tx.type === 'income' ? '+' : '-'} NT$ {tx.amount.toLocaleString()}
                    </span>
                  </div>

                  <div className="text-stone-600 text-xs pl-0.5 leading-relaxed bg-[#f5f5f0]/65 p-3 rounded-2xl border border-[#e0e0d6]/70 font-medium">
                    {tx.description || <span className="text-stone-300 italic">{t('無備忘紀錄', userRole)}</span>}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-stone-100">
                    <button
                      onClick={() => confirmDelete(tx)}
                      disabled={loadingId === tx.id}
                      className="flex items-center gap-1 px-3 py-1 text-[11px] font-bold text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors border border-transparent cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('刪除紀錄', userRole)}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Beautiful custom delete confirmation modal */}
      {txToDelete && (
        <div id="delete-confirm-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#fffcf3] p-[2px] rounded-[32px] w-full max-w-sm shadow-2xl transform animate-scale-up border-2 border-red-200/50">
            <div className="bg-white rounded-[30px] p-6 text-center relative overflow-hidden">
              
              <div className="w-14 h-14 mx-auto bg-red-50 border border-red-100 rounded-full flex items-center justify-center text-red-600 mb-4 shadow-xs">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>

              <h2 className="serif text-xl font-bold text-stone-800 tracking-tight">
                {t('確定要刪除這筆紀錄嗎？', userRole)}
              </h2>
              <p className="text-stone-400 text-[10px] uppercase font-bold mt-1 tracking-wider">
                {userRole === 'student' ? '此行既往，不可復追' : 'This action cannot be undone'}
              </p>

              {/* Transaction Metadata Preview card */}
              <div className="my-5 p-4 rounded-2xl bg-stone-50 border border-[#e0e0d6]/75 text-left text-xs space-y-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 font-semibold text-stone-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    <span>{txToDelete.date}</span>
                  </span>
                  <span>{userRole === 'student' ? (CLASSICAL_CATEGORIES[txToDelete.category] || getCategoryUI(txToDelete.category, txToDelete.type).label) : getCategoryUI(txToDelete.category, txToDelete.type).label}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-stone-500 font-medium">{t('金額：', userRole)}</span>
                  <span className={`serif text-base font-bold ${txToDelete.type === 'income' ? 'text-emerald-700' : 'text-[#8b0000]'}`}>
                    {txToDelete.type === 'income' ? '+' : '-'} NT$ {txToDelete.amount.toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-stone-500 font-medium">{t('備忘描述：', userRole)}</span>
                  <span className="text-stone-700 font-semibold leading-relaxed p-2 px-2.5 bg-white border border-stone-200/60 rounded-xl block truncate">
                    {txToDelete.description || <span className="text-stone-300 italic">{t('無備忘紀錄', userRole)}</span>}
                  </span>
                </div>
              </div>

              {deleteError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold select-none">
                  ⚠️ {deleteError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setTxToDelete(null)}
                  disabled={loadingId === txToDelete.id}
                  className="px-5 py-2.5 bg-[#f5f5f0] hover:bg-[#ebebe5] text-stone-600 font-bold rounded-full transition-all text-xs border border-[#e0e0d6] cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {t('取消', userRole)}
                </button>
                <button
                  type="button"
                  onClick={handleExecuteDelete}
                  disabled={loadingId === txToDelete.id}
                  className="px-5 py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold rounded-full transition-all text-xs cursor-pointer shadow-sm active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loadingId === txToDelete.id ? (
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{t('確認刪除', userRole)}</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
