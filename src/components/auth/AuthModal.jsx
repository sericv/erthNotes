import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  GoogleIcon,
  CheckCircle2,
  AlertCircle,
  SaeerLogo,
  ArrowLeft
} from '../common/Icons';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  sendPasswordReset,
  getArabicAuthErrorMessage
} from '../../services/authService';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setInfoMessage('');
      setLoading(false);
      setGoogleLoading(false);
      setShowPassword(false);
    }
  }, [isOpen, initialMode]);

  // Prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('يرجى إدخال البريد الإلكتروني.');
        return;
      }
      try {
        setLoading(true);
        await sendPasswordReset(email);
        setInfoMessage('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني بنجاح.');
      } catch (err) {
        setError(getArabicAuthErrorMessage(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('يرجى ملء جميع الحقول المطلوبة.');
      return;
    }

    if (mode === 'register' && password.length < 6) {
      setError('كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.');
      return;
    }

    try {
      setLoading(true);
      if (mode === 'register') {
        const result = await registerWithEmail(email, password, displayName);
        if (onSuccess) onSuccess(result.user);
        onClose();
      } else {
        const result = await loginWithEmail(email, password);
        if (onSuccess) onSuccess(result.user);
        onClose();
      }
    } catch (err) {
      setError(getArabicAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfoMessage('');
    try {
      setGoogleLoading(true);
      const result = await loginWithGoogle();
      if (onSuccess) onSuccess(result.user);
      onClose();
    } catch (err) {
      setError(getArabicAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-sand-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div
        className="relative w-full max-w-md bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-editorial z-10 overflow-hidden my-6 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Decorative Top Accent Ribbon */}
        <div className="h-1 bg-gradient-to-r from-sand-200 via-accent/50 to-sand-200" />

        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between border-b border-sand-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sand-100/70 border border-sand-200/60">
              <SaeerLogo className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-display font-medium text-lg text-brown-deep tracking-tight">
                {mode === 'login' && 'تسجيل الدخول إلى سير'}
                {mode === 'register' && 'إنشاء مساحتك الخاصة'}
                {mode === 'forgot' && 'استعادة كلمة المرور'}
              </h3>
              <p className="text-xs text-brown-muted font-light mt-0.5">
                {mode === 'login' && 'مرحبًا بك مجددًا في ركنك الهادئ'}
                {mode === 'register' && 'خطوتك الأولى نحو تدوين مسيرتك وإنجازاتك'}
                {mode === 'forgot' && 'سنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch Tabs (Login / Register) */}
        {mode !== 'forgot' && (
          <div className="px-6 pt-4">
            <div className="grid grid-cols-2 p-1 bg-sand-100/70 rounded-xl border border-sand-200/60 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfoMessage('');
                }}
                className={`py-2 rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-canvas-elevated text-brown-deep shadow-soft font-semibold'
                    : 'text-brown-muted hover:text-brown-deep'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setInfoMessage('');
                }}
                className={`py-2 rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-canvas-elevated text-brown-deep shadow-soft font-semibold'
                    : 'text-brown-muted hover:text-brown-deep'
                }`}
              >
                حساب جديد
              </button>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Error Message Alert */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {/* Success Info Message */}
          {infoMessage && (
            <div className="p-3 rounded-xl bg-sage-soft border border-sage-border text-xs text-sage flex items-start gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
              <span className="leading-relaxed">{infoMessage}</span>
            </div>
          )}

          {/* Google Sign In Button */}
          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-sand-200 bg-sand-50/60 hover:bg-sand-100 text-xs sm:text-sm font-medium text-brown-deep transition-all shadow-soft disabled:opacity-50"
              >
                <GoogleIcon className="w-4 h-4" />
                <span>
                  {googleLoading
                    ? 'جارٍ الاتصال بـ Google...'
                    : mode === 'register'
                    ? 'التسجيل السريع بحساب Google'
                    : 'متابعة باستخدام Google'}
                </span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-sand-200" />
                <span className="absolute px-3 bg-canvas-elevated text-[11px] text-brown-muted font-light">
                  أو عبر البريد الإلكتروني
                </span>
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Display Name (Only in Register mode) */}
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-brown-deep mb-1">
                  الاسم أو اللقب
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-sand-400 absolute right-3.5 top-3" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="مثلاً: سارة، عبدالله"
                    className="w-full pr-10 pl-3.5 py-2.5 bg-sand-50/50 rounded-xl border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-medium text-brown-deep mb-1">
                البريد الإلكتروني *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-sand-400 absolute right-3.5 top-3" />
                <input
                  type="email"
                  required
                  autoFocus={mode !== 'register'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pr-10 pl-3.5 py-2.5 bg-sand-50/50 rounded-xl border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent transition-colors"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Password Field (in login & register) */}
            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-brown-deep">
                    كلمة المرور *
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfoMessage('');
                      }}
                      className="text-[11px] text-accent hover:underline font-light"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sand-400 absolute right-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pr-10 pl-10 py-2.5 bg-sand-50/50 rounded-xl border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent transition-colors"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-3 text-sand-400 hover:text-brown-deep"
                    title={showPassword ? 'إخفاء' : 'إظهار'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              <span>
                {mode === 'login' && 'الدخول إلى مساحتي'}
                {mode === 'register' && 'إنشاء الحساب والمتابعة'}
                {mode === 'forgot' && 'إرسال رابط الاستعادة'}
              </span>
            </button>
          </form>

          {/* Forgot Password back to login */}
          {mode === 'forgot' && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfoMessage('');
                }}
                className="inline-flex items-center gap-1.5 text-xs text-brown-muted hover:text-brown-deep transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>العودة لصفحة تسجيل الدخول</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer Note */}
        <div className="px-6 py-3.5 bg-canvas-subtle/50 border-t border-sand-100 text-center">
          <p className="text-[11px] text-brown-muted font-light">
            بياناتك وملاحظاتك مشفرة ومحفوظة في بيئة سحابية خاصة بك وحدك.
          </p>
        </div>
      </div>
    </div>
  );
}
