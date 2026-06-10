import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  updateProfile 
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { PiggyBank, Mail, Lock, User, Sparkles, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function AuthScreen() {
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [displayName, setDisplayName] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUnauthorizedDomain(null);
    setLoading(true);

    if (!email || !password) {
      setError('請填寫所有必要欄位！');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('密碼長度必須大於 6 位數！');
      setLoading(false);
      return;
    }

    try {
      if (isRegister) {
        // Register flow
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName.trim()) {
          await updateProfile(userCredential.user, {
            displayName: displayName.trim()
          });
        }
      } else {
        // Login flow
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      // Friendly messages based on common Firebase codes
      switch (err.code) {
        case 'auth/invalid-email':
          setError('信箱格式錯誤，請檢查輸入是否正確！');
          break;
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('信箱或密碼有誤，請再試一次！');
          break;
        case 'auth/email-already-in-use':
          setError('此電子信箱已被註冊！');
          break;
        case 'auth/weak-password':
          setError('密碼強度太弱，請設定更複雜的密碼！');
          break;
        case 'auth/popup-closed-by-user':
          setError('登入視窗已關閉！');
          break;
        default:
          setError(err.message || '發生未知錯誤，請稍後再試！');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setUnauthorizedDomain(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Google Auth error:', err);
      if (err.code === 'auth/unauthorized-domain') {
        setUnauthorizedDomain(window.location.hostname);
      } else if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google 登入失敗！');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-screen-container" className="min-h-screen flex items-center justify-center bg-[#f5f5f0] p-4 font-sans selection:bg-[#e0e0d6] selection:text-stone-800">
      <div id="auth-card" className="w-full max-w-md bg-white rounded-[32px] shadow-sm border border-[#e0e0d6] overflow-hidden transform transition-all duration-300">
        
        {/* Warm Organic top band */}
        <div className="h-2 bg-[#5A5A40]" />
        
        <div className="p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-[#f5f5f0] rounded-2xl flex items-center justify-center text-[#5A5A40] shadow-inner mb-4 border border-[#e0e0d6]/60">
              <PiggyBank className="w-9 h-9" />
            </div>
            <h1 className="serif text-3xl font-semibold text-stone-800 tracking-tight flex items-center gap-2">
              <span>人生記帳</span>
              <Sparkles className="w-5 h-5 text-[#5A5A40] fill-[#5A5A40]/20" />
            </h1>
            <p className="text-xs text-stone-500 mt-2 font-medium">
              {isRegister ? '加入有條理的人生記帳生活，一起規劃美好目標吧 🌱' : '歡迎回來，今天也來好好規劃收支與生活吧 ☕'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isRegister && (
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
                  您的暱稱 / 稱呼
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="例如：小華"
                    className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-stone-800 text-xs placeholder:text-stone-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
                電子郵件信箱
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-stone-800 text-xs placeholder:text-stone-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block pl-1">
                登入密碼
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-stone-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="請輸入 6 位數以上密碼"
                  required
                  className="w-full pl-10 pr-10 py-2.5 bg-stone-50 border border-[#e0e0d6] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#5A5A40] focus:border-[#5A5A40] transition-all text-stone-800 text-xs placeholder:text-stone-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {unauthorizedDomain && (
              <div className="p-4 bg-amber-50/70 border border-amber-200 text-stone-700 rounded-2xl text-xs space-y-3">
                <div className="flex items-center gap-2 text-amber-800 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Google 登入網域未授權 ⚠️</span>
                </div>
                <div className="space-y-2 leading-relaxed text-stone-600">
                  <p>
                    這是因為 Firebase Authentication 的安全機制，尚未將此預覽網域加入您的授權網域名單中。
                  </p>
                  <div className="bg-white p-2 border border-[#e0e0d6] rounded-lg font-mono text-[11px] break-all select-all flex justify-between items-center gap-2">
                    <span>{unauthorizedDomain}</span>
                    <span className="text-[9px] bg-[#5A5A40] text-white px-1.5 py-0.5 rounded font-sans shrink-0 uppercase tracking-wider font-bold">可複製</span>
                  </div>
                  <p className="font-bold text-stone-700">💡 解決方法：</p>
                  <ol className="list-decimal pl-4 space-y-1">
                    <li>開啟您的 <a href="https://console.firebase.google.com/project/work-288df/authentication/providers" target="_blank" rel="noopener noreferrer" className="text-[#5A5A40] underline font-bold hover:text-[#444430] uppercase tracking-wider">Firebase 控制台 ↗</a></li>
                    <li>依序點擊「**Authentication**」&gt;「**設定 (Settings)**」&gt;「**授權網域 (Authorized domains)**」</li>
                    <li>點擊「**新增網域**」並貼上此網域碼：<code className="bg-stone-150 px-1 rounded font-semibold text-stone-800">{unauthorizedDomain}</code></li>
                    <li>完成後，重新點擊下方 Google 按鈕登入即可！</li>
                  </ol>
                  <div className="pt-1.5 border-t border-amber-200 text-[11px] text-stone-500 leading-relaxed font-medium">
                    💡 <span className="font-bold text-stone-700">快速替代方案：</span>您可以直接在上方使用 <span className="font-bold text-stone-700">「電子信箱與密碼」</span> 立即註冊並登入，此方式免設定授權網域，能快速進入系統使用唷！
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#5A5A40] hover:bg-[#444430] disabled:bg-[#8e8e78] text-white font-semibold rounded-xl transition-all shadow-sm active:scale-[0.98] text-xs uppercase tracking-wider"
            >
              {loading ? '請稍候...' : isRegister ? '註冊帳號' : '登入帳戶'}
            </button>
          </form>

          {/* Separator */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-stone-400 font-bold">或使用</span>
            </div>
          </div>

          {/* Google SSO */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white border border-[#e0e0d6] hover:bg-stone-50 active:bg-stone-100 rounded-xl text-xs font-bold text-stone-700 transition-colors"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.54 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.89 3.02C6.21 7.37 8.87 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.28 1.47-1.11 2.71-2.36 3.55l3.89 3.02c2.28-2.1 3.5-5.19 3.5-8.72z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.42c-.25-.74-.39-1.53-.39-2.36s.14-1.62.39-2.36l-3.89-3.02C.5 8.29 0 10.09 0 12s.5 3.71 1.39 5.36l3.89-3.02z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.89-3.02c-1.11.75-2.53 1.19-4.07 1.19-3.13 0-5.79-2.33-6.74-5.54l-3.89 3.02C3.37 20.33 7.35 23 12 23z"
              />
            </svg>
            <span>使用 Google 快速登入</span>
          </button>

          {/* Toggle */}
          <div className="text-center mt-6">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-[#5A5A40] hover:text-[#444430] text-xs font-bold underline underline-offset-4"
            >
              {isRegister ? '已經有帳號了？點此登入' : '還沒有帳號？立即註冊新帳號'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
