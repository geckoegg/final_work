import React, { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signOut, 
  User 
} from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { t } from './classicalChinese';

import AuthScreen from './components/AuthScreen';
import DashboardStats from './components/DashboardStats';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import DashboardCharts from './components/DashboardCharts';
import MonthlyOverview from './components/MonthlyOverview';
import YearlyOverview from './components/YearlyOverview';
import Calculator from './components/Calculator';

import { 
  PiggyBank, LogOut, LayoutDashboard, FileSpreadsheet, 
  Sparkles, LogIn, Menu, X, UserCircle, RefreshCw,
  Calendar, Calculator as CalculatorIcon, BarChart2
} from 'lucide-react';
import { Transaction } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'records' | 'monthly' | 'yearly' | 'calculator'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [connectionStatus, setConnectionStatus] = useState<boolean>(true);

  // User identity / role: student vs professional
  const [userRole, setUserRole] = useState<'student' | 'professional'>(() => {
    try {
      if (typeof window !== 'undefined') {
        // We will initialize it after user session is established to make it user-specific
        return 'professional';
      }
    } catch (e) {}
    return 'professional';
  });

  // Persist role check relative to currently logged-in user
  useEffect(() => {
    if (user) {
      try {
        const saved = localStorage.getItem(`user-role-${user.uid}`);
        if (saved === 'student' || saved === 'professional') {
          setUserRole(saved);
        } else {
          setUserRole('professional');
        }
      } catch (e) {}
    }
  }, [user]);

  const handleRoleChange = (role: 'student' | 'professional') => {
    setUserRole(role);
    if (user) {
      try {
        localStorage.setItem(`user-role-${user.uid}`, role);
      } catch (e) {}
    }
  };

  // Validate connection to Firestore as mandated by the Firebase skill guidelines
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error: any) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.warn("Please check your Firebase configuration: target represents offline.");
          setConnectionStatus(false);
        }
      }
    }
    testConnection();
  }, []);

  // Subscribe to Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync /transactions collection of the current logged-in user in real-time
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    setDataLoading(true);
    const transactionsPath = 'transactions';
    
    // Resilient indexless query: filter by owner userId. We sort in memory to avoid index requirements!
    const q = query(
      collection(db, transactionsPath),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Transaction[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          
          let createdAtStr = '';
          if (data.createdAt) {
            try {
              if (typeof data.createdAt.toDate === 'function') {
                createdAtStr = data.createdAt.toDate().toISOString();
              } else {
                createdAtStr = new Date(data.createdAt).toISOString();
              }
            } catch (e) {
              createdAtStr = new Date().toISOString();
            }
          } else {
            createdAtStr = new Date().toISOString();
          }

          list.push({
            id: doc.id,
            userId: data.userId,
            amount: data.amount,
            type: data.type,
            category: data.category,
            description: data.description,
            date: data.date,
            createdAt: createdAtStr
          });
        });

        // Perform fast, precise in-memory chronological sort: Date desc, then CreatedAt desc
        list.sort((a, b) => {
          const dateCompare = b.date.localeCompare(a.date);
          if (dateCompare !== 0) return dateCompare;
          return b.createdAt.localeCompare(a.createdAt);
        });

        setTransactions(list);
        setDataLoading(false);
      },
      (error) => {
        console.error('Firestore subscription error:', error);
        setDataLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, transactionsPath);
        } catch (e) {}
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleTransactionAdded = (newTx: Transaction) => {
    // Under active onSnapshot subscription it auto-syncs.
  };

  const handleTransactionDeleted = (deletedId: string) => {
    // Opt-out logic, subscription handles syncing automatically.
  };

  if (authLoading) {
    return (
      <div id="loader-screen" className="min-h-screen bg-[#f5f5f0] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-[#5A5A40] border-t-transparent rounded-full animate-spin"></div>
        <p className="serif text-base font-semibold text-stone-700 mt-4 animate-pulse">
          {t('正在開啟人生記帳本... 🌱', userRole)}
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div id="app-workspace" className="min-h-screen bg-[#f5f5f0] font-sans text-stone-800 flex flex-col selection:bg-[#e0e0d6] selection:text-[#2c2c2c]">
      
      {/* 1. TOP NAVBAR (響應式頂部導覽列) */}
      <header id="top-navbar" className="sticky top-0 z-40 bg-white border-b border-[#e0e0d6]/80 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-sm">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white shadow-inner">
            <PiggyBank className="w-5.3 h-5.3" />
          </div>
          <div>
            <h1 className="serif text-2xl font-semibold text-stone-800 flex items-center gap-1 leading-none tracking-tight">
              <span>{t('人生記帳', userRole)}</span>
              <Sparkles className="w-4 h-4 text-[#5A5A40]/80 fill-[#5A5A40]/10" />
            </h1>
            <span className="text-[10px] text-stone-400 font-semibold tracking-wider block mt-1 uppercase">
              {userRole === 'student' ? '「浮生隨想，銖積寸累」' : 'Life Bookkeeping & Financial Advisor'}
            </span>
          </div>
        </div>

        {/* User context & actions */}
        <div className="flex items-center gap-4">
          
          {/* User badge */}
          <div className="hidden sm:flex items-center gap-2.5 bg-stone-50 border border-[#e0e0d6]/60 p-1.5 pr-3 rounded-full">
            {user.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="user avatar" 
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full border border-stone-200"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-[#f5f5f0] border border-[#e0e0d6] text-[#5A5A40] flex items-center justify-center font-bold text-xs">
                {user.displayName ? user.displayName.charAt(0) : user.email?.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs font-semibold text-stone-600 max-w-[125px] truncate">
              {user.displayName || user.email?.split('@')[0]}
            </span>
          </div>

          {/* Quick Sign Out button */}
          <button
            onClick={handleLogout}
            title={t('安全登出', userRole)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-100 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{t('登出', userRole)}</span>
          </button>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-stone-500 hover:text-[#5A5A40] hover:bg-stone-50 rounded-xl transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>

      </header>

      {/* 2. BODY LAYOUT: SPLIT SIDEBAR & MAIN DETAILS */}
      <div id="workspace-body" className="flex-1 flex flex-col md:flex-row relative">
        
        {/* SIDEBAR ON DESKTOP & SLIDE DRAWER ON MOBILE */}
        <aside 
          id="sidebar-navigation" 
          className={`shrink-0 z-30 bg-white border-r border-[#e0e0d6] md:block transition-all duration-300 md:w-64 ${
            mobileMenuOpen 
              ? 'fixed inset-y-0 left-0 top-[65px] w-64 block shadow-xl' 
              : 'hidden'
          }`}
        >
          <div className="h-full p-6 flex flex-col justify-between">
            
            {/* Nav tabs selection list */}
            <nav className="space-y-1.5 pt-2">
              <span className="text-[10px] font-bold text-stone-400 pl-3.5 uppercase tracking-widest block mb-3">
                {t('功能選單', userRole)}
              </span>
              
              <button
                onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]/50'
                }`}
              >
                <LayoutDashboard className="w-4.5 h-4.5" />
                <span>{t('總覽看板', userRole)}</span>
              </button>

              <button
                onClick={() => { setActiveTab('records'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'records'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]/50'
                }`}
              >
                <FileSpreadsheet className="w-4.5 h-4.5" />
                <span>{t('收支記帳明細', userRole)}</span>
              </button>

              <button
                onClick={() => { setActiveTab('monthly'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'monthly'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]/50'
                }`}
              >
                <Calendar className="w-4.5 h-4.5" />
                <span>{t('月總覽分析', userRole)}</span>
              </button>

              <button
                onClick={() => { setActiveTab('yearly'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'yearly'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]/50'
                }`}
              >
                <BarChart2 className="w-4.5 h-4.5" />
                <span>{t('年總覽分析', userRole)}</span>
              </button>

              <button
                onClick={() => { setActiveTab('calculator'); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'calculator'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]/50'
                }`}
              >
                <CalculatorIcon className="w-4.5 h-4.5" />
                <span>{t('計算機', userRole)}</span>
              </button>
            </nav>

            {/* Footer tips */}
            <div className="bg-[#f5f5f0]/80 p-4 rounded-2xl border border-[#e0e0d6]/70 text-[11px] text-stone-500 leading-relaxed font-medium select-none space-y-1.5">
              <div className="font-bold text-stone-600 serif text-xs">{t('💡 人生隨身記', userRole)}</div>
              <span>{t('每天睡前記帳，理清開支，能為自己省下 20% 以上的非必要支出唷！', userRole)}</span>
            </div>

          </div>
        </aside>

        {/* Outer overlay for mobile responsive sidebar */}
        {mobileMenuOpen && (
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 top-[65px] bg-stone-900/10 backdrop-blur-xs z-20 pointer-events-auto"
          />
        )}

        {/* 3. MAIN WORKPLACE AREA */}
        <main id="main-content-canvas" className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full overflow-x-hidden space-y-8">
          
          {/* Welcome and Greeting Header */}
          <div id="welcome-message-row" className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-white rounded-[32px] border border-[#e0e0d6] shadow-sm gap-4">
            <div>
              <h2 className="serif text-2xl font-semibold text-stone-800 tracking-tight">
                {userRole === 'student' ? '賢生 ' : '你好，'}{user.displayName || user.email?.split('@')[0]} {userRole === 'student' ? '拱手有禮 👋' : '👋'}
              </h2>
              <p className="text-xs text-stone-500 mt-1 font-medium">
                {t('理財不是為了省錢，而是為了讓你有選擇的自由。今天一起記錄下生命軌跡吧 🌾', userRole)}
              </p>
            </div>

            {/* Role / Identity options selector capsule */}
            <div className="flex items-center gap-1 bg-[#f5f5f0] border border-[#e0e0d6] p-1 rounded-full whitespace-nowrap self-stretch sm:self-auto justify-center sm:justify-start">
              <button
                onClick={() => handleRoleChange('student')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                  userRole === 'student'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]'
                }`}
              >
                🎓 {userRole === 'student' ? '學子' : '學生'}
              </button>
              <button
                onClick={() => handleRoleChange('professional')}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                  userRole === 'professional'
                    ? 'bg-[#5A5A40] text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-900 hover:bg-[#ebebe5]'
                }`}
              >
                💼 {userRole === 'student' ? '社會絰紳' : '社會人士'}
              </button>
            </div>

            {dataLoading && (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-stone-50 rounded-full border border-stone-100 text-[10px] font-bold text-stone-500 animate-pulse shrink-0">
                <RefreshCw className="w-3 h-3 animate-spin text-[#5A5A40]" />
                <span>{t('資料同步中...', userRole)}</span>
              </span>
            )}
          </div>

          {/* Tab Render router switch */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Dashboard scorecard balance modules */}
              <DashboardStats transactions={transactions} userRole={userRole} />

              {/* Grid of charts & transaction log summaries */}
              <DashboardCharts transactions={transactions} userRole={userRole} />
            </div>
          )}

          {activeTab === 'records' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
              
              {/* Single Column Form Input */}
              <div className="lg:col-span-1">
                <TransactionForm 
                  userId={user.uid} 
                  onSuccess={handleTransactionAdded} 
                  transactions={transactions}
                  userRole={userRole}
                />
              </div>

              {/* Dual Column Entries Master Log Table */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-[32px] p-6 border border-[#e0e0d6] shadow-sm">
                  <h3 className="serif text-xl font-semibold text-stone-800 flex items-center gap-2.5 mb-4">
                    <span>{t('收支紀錄歷史明細', userRole)}</span>
                    <span className="pill-badge bg-[#f5f5f0] text-[#5A5A40] border border-[#e0e0d6] font-bold">
                      {transactions.length} {userRole === 'student' ? '卷' : '筆'}
                    </span>
                  </h3>
                  
                  {/* Transaction core entries catalog module */}
                  <TransactionTable 
                    transactions={transactions} 
                    onDeleteSuccess={handleTransactionDeleted} 
                    userRole={userRole}
                  />
                </div>
              </div>

            </div>
          )}

          {activeTab === 'monthly' && (
            <div className="animate-fade-in">
              <MonthlyOverview transactions={transactions} userRole={userRole} />
            </div>
          )}

          {activeTab === 'yearly' && (
            <div className="animate-fade-in">
              <YearlyOverview transactions={transactions} userRole={userRole} />
            </div>
          )}

          {activeTab === 'calculator' && (
            <div className="animate-fade-in">
              <Calculator userRole={userRole} />
            </div>
          )}

        </main>

      </div>

      {/* Decorative footer credits */}
      <footer className="py-4 text-center text-[10px] text-stone-400 font-semibold uppercase tracking-wider border-t border-stone-100/50 bg-white/20 select-none">
        {t('© 2026 人生記帳 Life Expense Tracker 🍂', userRole)}
      </footer>

    </div>
  );
}
