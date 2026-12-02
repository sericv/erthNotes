import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import {
  User,
  Mail,
  Calendar,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Download,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight
} from '../common/Icons';

export default function ProfileModal({ isOpen: propIsOpen, onClose: propOnClose }) {
  const {
    modalState,
    closeModal,
    openModal,
    currentUser,
    userProfile,
    userId,
    handleSignOut,
    stats,
    tasks,
    notes,
    activity,
    hasLegacyData,
    migrateLegacyData,
    legacyMigrationStatus,
    setActiveTab
  } = useAthar();

  const [activeSection, setActiveSection] = useState('profile'); // 'profile' | 'settings'
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [migrating, setMigrating] = useState(false);

  // Read Claude connection state
  const storageKey = `athar_claude_connected_${userId || 'guest'}`;
  const [isClaudeConnected, setIsClaudeConnected] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  // Preferences states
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

  const isOpen = propIsOpen !== undefined ? propIsOpen : modalState?.type === 'profile';
  const onClose = () => {
    setActiveSection('profile');
    if (propOnClose) propOnClose();
    else closeModal();
  };

  if (!isOpen || !currentUser) return null;

  const displayName =
    userProfile?.displayName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split('@')[0] : 'صديق سير');
  const email = currentUser?.email || 'بدون بريد إلكتروني';
  const photoURL = userProfile?.photoURL || currentUser?.photoURL;
  const initialLetter = displayName.trim().charAt(0).toUpperCase();

  const formattedJoinDate = userProfile?.createdAt
    ? new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(userProfile.createdAt))
    : 'عضو مسجل';

  const onExecuteSignOut = async () => {
    onClose();
    await handleSignOut();
  };

  const onExecuteMigration = async () => {
    setMigrating(true);
    try {
      await migrateLegacyData();
    } finally {
      setMigrating(false);
    }
  };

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={activeSection === 'settings' ? 'الإعدادات' : 'الملف الشخصي والحساب'}
      subtitle={
        activeSection === 'settings'
          ? 'تخصيص تجربتك، ربط المساعدات الذكية، وإدارة حسابك.'
          : 'إدارة بياناتك وجلستك في سير'
      }
      maxWidth="max-w-xl"
    >
      <div className="space-y-6" dir="rtl">
        {/* VIEW 1: PROFILE SUMMARY & NAVIGATION */}
        {activeSection === 'profile' && (
          <div className="space-y-6 animate-fade-in">
            {/* Profile Card Header */}
            <div className="p-5 rounded-sheet bg-canvas-subtle border border-sand-200/80 flex items-center gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    className="w-16 h-16 rounded-full object-cover border-2 border-sand-200 shadow-soft"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null}
                <div
                  className={`w-16 h-16 rounded-full bg-accent/15 border-2 border-accent/30 text-accent font-display font-medium text-2xl flex items-center justify-center shadow-soft ${
                    photoURL ? 'hidden' : 'flex'
                  }`}
                >
                  {initialLetter}
                </div>
              </div>

              {/* User Details */}
              <div className="flex-1 min-w-0">
                <h4 className="font-display font-medium text-base sm:text-lg text-brown-deep truncate">
                  {displayName}
                </h4>
                <p className="text-xs text-brown-muted truncate font-light flex items-center gap-1.5 mt-0.5" dir="ltr">
                  <Mail className="w-3.5 h-3.5 text-sand-500 shrink-0" />
                  <span>{email}</span>
                </p>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-brown-muted mt-2">
                  <Calendar className="w-3 h-3 text-sand-500" />
                  <span>انضممت في: {formattedJoinDate}</span>
                </span>
              </div>
            </div>

            {/* Clear, Prominent Settings Option */}
            <button
              type="button"
              onClick={() => {
                onClose();
                setActiveTab('settings');
              }}
              className="w-full p-4 rounded-xl bg-canvas-elevated hover:bg-sand-100/70 border border-sand-200/90 flex items-center justify-between text-right transition-all group shadow-soft-sm"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-display font-medium text-sm text-brown-deep group-hover:text-accent transition-colors block">
                    الإعدادات
                  </span>
                  <span className="text-[11px] text-brown-muted font-light">
                    ربط المساعد الذكي، تفضيلات التطبيق، الخصوصية
                  </span>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-sand-400 group-hover:text-brown-deep group-hover:-translate-x-1 transition-all" />
            </button>

            {/* User Stats Snapshot */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-canvas-elevated border border-sand-200/80 text-center shadow-soft">
                <span className="text-[10px] text-brown-muted block mb-1">المهام المنجزة</span>
                <span className="font-display font-medium text-lg text-sage">
                  {stats.totalCompleted}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-canvas-elevated border border-sand-200/80 text-center shadow-soft">
                <span className="text-[10px] text-brown-muted block mb-1">المهام المتبقية</span>
                <span className="font-display font-medium text-lg text-accent">
                  {stats.totalPending}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-canvas-elevated border border-sand-200/80 text-center shadow-soft">
                <span className="text-[10px] text-brown-muted block mb-1">الملاحظات</span>
                <span className="font-display font-medium text-lg text-brown-deep">
                  {stats.totalNotes}
                </span>
              </div>
            </div>

            {/* Legacy Data Migration Box (Only shown if legacy data detected) */}
            {hasLegacyData && (
              <div className="p-4 rounded-xl bg-sand-100/70 border border-sand-300 text-xs space-y-3 animate-fade-in">
                <div className="flex items-center gap-2 text-brown-deep font-medium">
                  <RotateCcw className="w-4 h-4 text-accent" />
                  <span>نقل البيانات السابقة إلى حسابك</span>
                </div>
                <p className="text-brown-muted leading-relaxed font-light">
                  تم اكتشاف مهام أو ملاحظات سابقة في هذا المتصفح. يمكنك نسخها ونقلها بأمان إلى حسابك الشخصي الحالي دون فقدان أي بيانات.
                </p>

                <button
                  type="button"
                  onClick={onExecuteMigration}
                  disabled={migrating}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{migrating ? 'جارٍ نسخ ونقل البيانات...' : 'نقل البيانات السابقة لحسابي الآن'}</span>
                </button>

                {legacyMigrationStatus && (
                  <p className="text-xs text-sage pt-1 font-medium">
                    {legacyMigrationStatus}
                  </p>
                )}
              </div>
            )}

            {/* Action Buttons: Sign Out */}
            <div className="pt-3 flex items-center justify-end border-t border-sand-100">
              {!confirmSignOut ? (
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/70 transition-all"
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
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors shadow-soft"
                  >
                    نعم، تسجيل الخروج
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
        )}

        {/* VIEW 2: CLEAN USER SETTINGS */}
        {activeSection === 'settings' && (
          <div className="space-y-6 animate-fade-in text-xs">
            {/* Back to Profile Button */}
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              className="inline-flex items-center gap-1.5 text-xs text-brown-muted hover:text-brown-deep font-medium transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للملف الشخصي</span>
            </button>

            {/* 1. Smart Assistant Connection */}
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
                    onClick={() => {
                      onClose();
                      openModal('claude');
                    }}
                    className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
                  >
                    طريقة الربط
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Application Preferences */}
            <div className="space-y-3">
              <div className="border-b border-sand-100 pb-2 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-accent" />
                <h3 className="font-display font-medium text-sm text-brown-deep">
                  تفضيلات التطبيق
                </h3>
              </div>

              <div className="space-y-2">
                {/* Daily Quotes Toggle */}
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

                {/* Subtle Sounds Toggle */}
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

            {/* 3. Privacy & Data Security */}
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
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
