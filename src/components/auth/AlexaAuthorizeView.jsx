import React, { useState, useMemo } from 'react';
import { auth } from '../../config/firebase';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  getArabicAuthErrorMessage,
} from '../../services/authService';
import { WORKER_BASE_URL } from '../../services/pushNotificationService';
import { useAthar } from '../../context/AtharContext';
import { SaeerLogo, GoogleIcon, Shield, CheckCircle2, AlertCircle } from '../common/Icons';

/**
 * OAuth 2.0 Authorization & Explicit Consent Screen for Amazon Alexa ("مساعد سير").
 * Activated when visiting `/oauth/alexa` or `/oauth/authorize` on the SAIR web app.
 */
export default function AlexaAuthorizeView() {
  const { currentUser, userProfile, dir, language } = useAthar();
  const isAr = language !== 'en';

  const params = useMemo(() => {
    const sp = new URLSearchParams(window.location.search);
    return {
      clientId: sp.get('client_id') || 'alexa-sair-skill',
      redirectUri: sp.get('redirect_uri') || '',
      state: sp.get('state') || '',
      scope: sp.get('scope') || 'tasks notes reminders insights',
      codeChallenge: sp.get('code_challenge') || '',
      codeChallengeMethod: sp.get('code_challenge_method') || '',
    };
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError(isAr ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' : 'Please enter email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      setError(getArabicAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(getArabicAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    setError('');
    if (!params.redirectUri) {
      setError(
        isAr
          ? 'رابط العودة (redirect_uri) مفقود. يرجى بدء الربط من تطبيق Amazon Alexa.'
          : 'Missing redirect_uri. Please initiate linking from the Amazon Alexa app.'
      );
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError(isAr ? 'يرجى تسجيل الدخول أولاً.' : 'Please sign in first.');
      return;
    }

    setSubmitting(true);
    try {
      const idToken = await user.getIdToken(true);
      const res = await fetch(`${WORKER_BASE_URL}/oauth/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_token: idToken,
          client_id: params.clientId,
          redirect_uri: params.redirectUri,
          state: params.state,
          code_challenge: params.codeChallenge || undefined,
          code_challenge_method: params.codeChallengeMethod || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.redirectUrl) {
        throw new Error(
          data.error_description ||
            (isAr ? 'تعذر إصدار رمز التفويض. حاول مرة أخرى.' : 'Failed to issue authorization code.')
        );
      }

      window.location.href = data.redirectUrl;
    } catch (err) {
      setError(err.message || (isAr ? 'حدث خطأ أثناء الربط.' : 'Linking failed.'));
      setSubmitting(false);
    }
  };

  const handleDeny = () => {
    if (params.redirectUri) {
      try {
        const u = new URL(params.redirectUri);
        u.searchParams.set('error', 'access_denied');
        if (params.state) u.searchParams.set('state', params.state);
        window.location.href = u.toString();
        return;
      } catch {}
    }
    window.location.href = '/';
  };

  const displayName =
    userProfile?.displayName ||
    currentUser?.displayName ||
    currentUser?.email ||
    (isAr ? 'مستخدم سير' : 'SAIR User');

  return (
    <div
      className="min-h-screen w-full bg-canvas text-brown-espresso flex items-center justify-center p-4 sm:p-6"
      dir={dir}
    >
      <div className="w-full max-w-md rounded-sheet bg-canvas-elevated border border-sand-200 shadow-soft p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-accent-soft/70 flex items-center justify-center text-accent">
            <SaeerLogo className="w-8 h-8" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-brown-deep">
            {isAr ? 'ربط سير مع مساعد سير (Alexa)' : 'Link SAIR with Amazon Alexa'}
          </h1>
          <p className="text-xs text-brown-muted leading-relaxed">
            {isAr
              ? 'اربط حسابك في سير بشكل آمن لتتمكن من إدارة مهامك وملاحظاتك وتذكيراتك صوتياً عبر جهاز Echo.'
              : 'Securely link your SAIR account to manage tasks, notes, and reminders by voice on Amazon Echo.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!currentUser ? (
          <div className="space-y-4">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 rounded-xl border border-sand-200 bg-canvas hover:bg-sand-50 text-xs font-medium text-brown-deep flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <GoogleIcon className="w-4 h-4" />
              <span>{isAr ? 'المتابعة باستخدام Google' : 'Continue with Google'}</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-brown-muted">
              <div className="flex-1 h-px bg-sand-200" />
              <span>{isAr ? 'أو بالبريد الإلكتروني' : 'or with email'}</span>
              <div className="flex-1 h-px bg-sand-200" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-brown-deep mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-canvas text-xs text-brown-deep focus:outline-none focus:border-accent"
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-brown-deep mb-1">
                  {isAr ? 'كلمة المرور' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-canvas text-xs text-brown-deep focus:outline-none focus:border-accent"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري تسجيل الدخول...'
                    : 'Signing in...'
                  : isAr
                    ? 'تسجيل الدخول للمتابعة'
                    : 'Sign In to Continue'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Signed-in user badge */}
            <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200/80 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-brown-deep truncate">{displayName}</p>
                <p className="text-[11px] text-brown-muted truncate">{currentUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => logoutUser()}
                className="text-[11px] text-accent hover:underline shrink-0"
              >
                {isAr ? 'تبديل الحساب' : 'Switch account'}
              </button>
            </div>

            {/* Permissions list */}
            <div className="p-4 rounded-xl bg-canvas border border-sand-200/70 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-brown-deep">
                <Shield className="w-4 h-4 text-accent" />
                <span>{isAr ? 'الصلاحيات المطلوبة لمساعد سير:' : 'Permissions requested:'}</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-brown-muted">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                  <span>{isAr ? 'قراءة وإنشاء وإكمال وتعديل مهامك' : 'Read, create, complete, and update your tasks'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                  <span>{isAr ? 'البحث في ملاحظاتك وقراءتها وإنشاء ملاحظات جديدة' : 'Search, read, and create your notes'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                  <span>{isAr ? 'إدارة تذكيراتك وقراءة ملخصاتك اليومية والأسبوعية' : 'Manage reminders and read daily/weekly summaries'}</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={handleDeny}
                className="flex-1 py-2.5 rounded-xl border border-sand-200 text-xs font-medium text-brown-muted hover:bg-sand-50 transition-colors disabled:opacity-50"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleApprove}
                className="flex-[1.6] py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-white text-xs font-semibold transition-colors shadow-soft disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري الربط...'
                    : 'Linking...'
                  : isAr
                    ? 'موافقة وربط الحساب'
                    : 'Approve & Link Account'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
