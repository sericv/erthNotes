import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import {
  Sparkles,
  ShieldCheck,
  Download,
  Mail,
  Calendar,
  LogOut,
  SlidersHorizontal,
  CheckCircle2
} from '../common/Icons';

export default function SettingsModal() {
  const {
    modalState,
    closeModal,
    openModal,
    currentUser,
    userProfile,
    userId,
    tasks,
    notes,
    activity,
    handleSignOut
  } = useAthar();

  const isOpen = modalState.type === 'settings';

  // Read persistent Claude connection state
  const storageKey = `athar_claude_connected_${userId || 'guest'}`;
  const [isClaudeConnected, setIsClaudeConnected] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  // App preferences states (stored locally)
  const [showQuotes, setShowQuotes] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_quotes') !== 'false';
    } catch {
      return true;
    }
  });

  const [soundEffects, setSoundEffects] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_sounds') === 'true';
    } catch {
      return false;
    }
  });

  const [confirmSignOut, setConfirmSignOut] = useState(false);

  if (!isOpen) return null;

  const displayName =
    userProfile?.displayName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split('@')[0] : 'صديق سير');
  const email = currentUser?.email || 'بدون بريد إلكتروني';

  const formattedJoinDate = userProfile?.createdAt
    ? new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(userProfile.createdAt))
    : 'عضو مسجل';

  const handleToggleQuotes = () => {
    const next = !showQuotes;
    setShowQuotes(next);
    try {
      localStorage.setItem('athar_pref_quotes', String(next));
    } catch (e) {
      console.warn(e);
    }
  };

  const handleToggleSounds = () => {
    const next = !soundEffects;
    setSoundEffects(next);
    try {
      localStorage.setItem('athar_pref_sounds', String(next));
    } catch (e) {
      console.warn(e);
    }
  };

  const exportDataJSON = () => {
    const fullData = {
      user: { displayName, email },
      tasks,
      notes,
      activity,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saeer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const onExecuteSignOut = async () => {
    closeModal();
    await handleSignOut();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title="الإعدادات"
      subtitle="تخصيص تجربتك، ربط المساعدات الذكية، وإدارة حسابك."
      maxWidth="max-w-xl"
    >
      <div className="space-y-6 text-xs" dir="rtl">
        {/* 1. Smart Assistant Connection Section */}
        <div className="space-y-3">
          <div className="border-b border-sand-100 pb-2">
            <h3 className="font-display font-medium text-base text-brown-deep">
              ربط المساعد الذكي
            </h3>
            <h4 className="text-xs font-medium text-brown-deep mt-1">
              اربط مساعدك الذكي بسير
            </h4>
            <p className="text-[11px] text-brown-muted font-light mt-0.5 leading-relaxed">
              استخدم Claude لإدارة مهامك وملاحظاتك مباشرة من خلال المحادثة، مع الحفاظ على خصوصية بياناتك.
            </p>
          </div>

          {/* Claude Card */}
          <div className="p-4 rounded-xl bg-canvas-subtle border border-sand-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-soft-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-medium text-sm text-brown-deep">
                    Claude
                  </span>
                  {isClaudeConnected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sage-soft text-sage border border-sage/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-sage animate-pulse" />
                      <span>متصل</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sand-200/70 text-brown-muted">
                      <span>غير متصل</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-brown-muted font-light leading-relaxed">
                  إدارة مهامك وملاحظاتك باستخدام Claude.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => openModal('claude')}
                className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
              >
                طريقة الربط
              </button>
            </div>
          </div>
        </div>

        {/* 2. App Preferences */}
        <div className="space-y-3">
          <div className="border-b border-sand-100 pb-2 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-accent" />
            <h3 className="font-display font-medium text-sm text-brown-deep">
              تفضيلات التطبيق
            </h3>
          </div>

          <div className="space-y-2">
            {/* Show inspiring quotes */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-canvas-subtle border border-sand-200/70 cursor-pointer hover:bg-sand-100/50 transition-colors">
              <div>
                <span className="font-medium text-brown-deep block text-xs">
                  الاقتباسات اليومية الملهمة
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  عرض اقتباس هادئ ملهم في أعلى الصفحة الرئيسية
                </span>
              </div>
              <input
                type="checkbox"
                checked={showQuotes}
                onChange={handleToggleQuotes}
                className="w-4 h-4 text-accent rounded border-sand-300 focus:ring-accent accent-accent cursor-pointer"
              />
            </label>

            {/* Sound effects */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-canvas-subtle border border-sand-200/70 cursor-pointer hover:bg-sand-100/50 transition-colors">
              <div>
                <span className="font-medium text-brown-deep block text-xs">
                  أصوات التفاعل الهادئة
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  تأثير صوتي خفيف عند إنجاز المهام
                </span>
              </div>
              <input
                type="checkbox"
                checked={soundEffects}
                onChange={handleToggleSounds}
                className="w-4 h-4 text-accent rounded border-sand-300 focus:ring-accent accent-accent cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* 3. Privacy & Security */}
        <div className="space-y-3">
          <div className="border-b border-sand-100 pb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <h3 className="font-display font-medium text-sm text-brown-deep">
              الخصوصية والبيانات
            </h3>
          </div>

          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 text-[11px] text-brown-muted space-y-2 font-light leading-relaxed">
            <p>
              بياناتك وملاحظاتك مشفرة ومحفوظة لحسابك الشخصي فقط، مع عزل كامل يحمي خصوصيتك ولا يشاركها مع أي جهة خارجية.
            </p>
            <button
              type="button"
              onClick={exportDataJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sand-200 bg-white hover:bg-sand-50 text-brown-deep text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-brown-muted" />
              <span>تصدير نسخة احتياطية من بياناتك (JSON)</span>
            </button>
          </div>
        </div>

        {/* 4. Account Settings */}
        <div className="space-y-3">
          <div className="border-b border-sand-100 pb-2">
            <h3 className="font-display font-medium text-sm text-brown-deep">
              إعدادات الحساب
            </h3>
          </div>

          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-brown-muted">الاسم الظاهر:</span>
              <span className="font-medium text-brown-deep">{displayName}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-brown-muted">البريد الإلكتروني:</span>
              <span className="font-medium text-brown-deep" dir="ltr">{email}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-brown-muted">تاريخ الانضمام:</span>
              <span className="text-brown-deep">{formattedJoinDate}</span>
            </div>
          </div>

          {/* Sign out */}
          <div className="pt-2 flex items-center justify-end">
            {!confirmSignOut ? (
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/70 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>تسجيل الخروج من الحساب</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 animate-fade-in">
                <span className="text-xs text-brown-muted">هل تريد تأكيد تسجيل الخروج؟</span>
                <button
                  type="button"
                  onClick={onExecuteSignOut}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                >
                  نعم، خروج
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="px-3 py-1.5 rounded-lg border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
