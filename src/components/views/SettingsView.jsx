import React, { useState, useEffect } from 'react';
import { auth } from '../../config/firebase';
import { WORKER_BASE_URL } from '../../services/pushNotificationService';
import {
  ArrowRight,
  ArrowLeft,
  User,
  ShieldCheck,
  Lock,
  Bell,
  Palette,
  CheckSquare,
  Calendar,
  Globe,
  Sparkles,
  HelpCircle,
  Shield,
  LogOut,
  Trash2,
  ChevronLeft,
  Check,
  X,
  AlertCircle,
  Download,
  Mail,
  Sun,
  Moon,
  SlidersHorizontal,
  RotateCcw
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import Modal from '../common/Modal';

export default function SettingsView() {
  const {
    currentUser,
    userProfile,
    handleSignOut,
    handleUpdateProfile,
    handleChangePassword,
    handleDeleteAccount,
    setActiveTab,
    openModal,
    tasks,
    notes,
    activity,
    reminders,
    enablePush,
    theme,
    setTheme,
    language,
    setLanguage,
    t,
    isRTL,
    dir,
    THEMES,
  } = useAthar();

  const displayName =
    userProfile?.displayName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split('@')[0] : (language === 'ar' ? 'صديق سير' : 'Saeer Friend'));
  const email = currentUser?.email || (language === 'ar' ? 'بدون بريد إلكتروني' : 'No email address');
  const photoURL = userProfile?.photoURL || currentUser?.photoURL;
  const initialLetter = displayName.trim().charAt(0).toUpperCase();

  // Active Sub-Dialog State
  // null | 'profile' | 'security' | 'notifications' | 'appearance' | 'tasks' | 'calendar' | 'language' | 'about' | 'help' | 'privacy' | 'alexa' | 'deleteAccount'
  const [activeDialog, setActiveDialog] = useState(null);
  const [isUnlinkingAlexa, setIsUnlinkingAlexa] = useState(false);
  const [alexaStatusMsg, setAlexaStatusMsg] = useState('');

  const handleUnlinkAlexa = async () => {
    setAlexaStatusMsg('');
    setIsUnlinkingAlexa(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('يرجى تسجيل الدخول أولاً.');
      const idToken = await user.getIdToken(true);
      const res = await fetch(`${WORKER_BASE_URL}/api/alexa/unlink`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'تعذر إلغاء الربط.');
      setAlexaStatusMsg(
        language === 'en'
          ? 'Alexa access tokens revoked successfully.'
          : 'تم إلغاء ربط مساعد سير (Alexa) وإبطال رموز الوصول بنجاح.'
      );
    } catch (err) {
      setAlexaStatusMsg(err.message || 'حدث خطأ أثناء إلغاء الربط.');
    } finally {
      setIsUnlinkingAlexa(false);
    }
  };

  // Success Toast state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Profile Editor State
  const [editName, setEditName] = useState(displayName);
  const [editPhotoURL, setEditPhotoURL] = useState(photoURL || '');
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    setEditName(displayName);
    setEditPhotoURL(photoURL || '');
  }, [displayName, photoURL]);

  // 2. Security / Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState(null); // { type: 'success'|'error', text: '' }
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleSelectTheme = (mode) => {
    setTheme(mode);
    showToast(language === 'ar' ? 'تم تحديث مظهر التطبيق بنجاح' : 'Theme updated successfully');
  };

  const handleSelectLanguage = (lang) => {
    setLanguage(lang);
    showToast(lang === 'ar' ? 'تم تحويل اللغة إلى العربية بنجاح' : 'Language switched to English successfully');
  };

  const themeLabels = {
    classic: language === 'ar' ? 'بني Classic' : 'Classic Brown',
    light: language === 'ar' ? 'أبيض Light' : 'Light White',
    dark: language === 'ar' ? 'أسود Dark' : 'Dark Black',
  };

  // 4. Task Preferences State
  const [defaultPriority, setDefaultPriority] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_default_priority') || 'medium';
    } catch {
      return 'medium';
    }
  });

  const [confettiEnabled, setConfettiEnabled] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_confetti') !== 'false';
    } catch {
      return true;
    }
  });

  const [showQuotes, setShowQuotes] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_quotes') !== 'false';
    } catch {
      return true;
    }
  });

  const handleSaveTaskPrefs = (newPriority, newConfetti, newQuotes) => {
    setDefaultPriority(newPriority);
    setConfettiEnabled(newConfetti);
    setShowQuotes(newQuotes);
    try {
      localStorage.setItem('athar_pref_default_priority', newPriority);
      localStorage.setItem('athar_pref_confetti', String(newConfetti));
      localStorage.setItem('athar_pref_quotes', String(newQuotes));
    } catch (e) {
      console.warn(e);
    }
    setActiveDialog(null);
    showToast(t('settings.dialogs.toasts.taskPrefsSaved'));
  };

  // 5. Calendar / Week Start State
  const [weekStart, setWeekStart] = useState(() => {
    try {
      return localStorage.getItem('athar_pref_week_start') || 'saturday';
    } catch {
      return 'saturday';
    }
  });

  const handleSelectWeekStart = (day) => {
    setWeekStart(day);
    try {
      localStorage.setItem('athar_pref_week_start', day);
    } catch (e) {
      console.warn(e);
    }
    setActiveDialog(null);
    showToast(t('settings.dialogs.toasts.weekStartSaved'));
  };

  // 6. Sign Out Confirmation
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  // 7. Delete Account State
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Action: Save Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setProfileSaving(true);
    try {
      await handleUpdateProfile(editName.trim(), editPhotoURL.trim() || null);
      setActiveDialog(null);
      showToast(t('settings.dialogs.toasts.profileSaved'));
    } catch (err) {
      showToast(err.message || t('settings.dialogs.toasts.profileFailed'));
    } finally {
      setProfileSaving(false);
    }
  };

  // Action: Change Password
  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordStatus({ type: 'error', text: t('settings.dialogs.toasts.passwordShort') });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', text: t('settings.dialogs.security.passwordMismatch') });
      return;
    }

    setPasswordSaving(true);
    setPasswordStatus(null);
    try {
      await handleChangePassword(newPassword);
      setPasswordStatus({ type: 'success', text: t('settings.dialogs.security.passwordSuccess') });
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setActiveDialog(null);
        setPasswordStatus(null);
        showToast(t('settings.dialogs.toasts.passwordSaved'));
      }, 1500);
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        text: err.message || t('settings.dialogs.toasts.passwordFailed')
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  // Action: Execute Account Deletion
  const onExecuteDeleteAccount = async () => {
    setIsDeletingAccount(true);
    setDeleteError(null);
    try {
      await handleDeleteAccount();
      // App unmounts or navigates to landing upon signout
    } catch (err) {
      setDeleteError(err.message || t('settings.dialogs.toasts.deleteFailed'));
      setIsDeletingAccount(false);
    }
  };

  // Export JSON Backup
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
    showToast(t('settings.dialogs.toasts.exportSuccess'));
  };

  // Formatted date for week start label
  const weekStartLabels = {
    saturday: t('settings.weekdays.saturday') || (language === 'ar' ? 'السبت' : 'Saturday'),
    sunday: t('settings.weekdays.sunday') || (language === 'ar' ? 'الأحد' : 'Sunday'),
    monday: t('settings.weekdays.monday') || (language === 'ar' ? 'الاثنين' : 'Monday'),
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 animate-fade-in space-y-6" dir={dir}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-brown-deep text-white text-xs px-4 py-2.5 rounded-xl shadow-editorial flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-sage" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Bar with Back Button */}
      <div className="flex items-center justify-between pt-1 pb-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="p-2 text-sand-500 hover:text-brown-deep rounded-xl hover:bg-sand-100 transition-colors"
            title={t('common.back')}
          >
            {isRTL ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
          </button>
          <div>
            <h1 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep tracking-tight">
              {t('settings.title')}
            </h1>
            <p className="text-xs text-brown-muted font-light mt-0.5">
              {t('settings.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* 1. Account Summary Card (بطاقة الحساب) */}
      <div
        onClick={() => setActiveDialog('profile')}
        className="group p-4 sm:p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md transition-all cursor-pointer flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName}
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-sand-200 shadow-soft shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : null}
          <div
            className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-accent-soft text-accent border border-accent/20 flex items-center justify-center font-display font-medium text-lg sm:text-xl shadow-soft shrink-0 ${
              photoURL ? 'hidden' : 'flex'
            }`}
          >
            {initialLetter}
          </div>

          <div className="min-w-0">
            <h3 className="font-display font-medium text-base sm:text-lg text-brown-deep truncate group-hover:text-accent transition-colors">
              {displayName}
            </h3>
            <p className="text-xs text-brown-muted truncate font-light mt-0.5" dir="ltr">
              {email}
            </p>
            <span className="text-[11px] text-accent font-medium mt-1 inline-block">
              {t('settings.profile')}
            </span>
          </div>
        </div>

        <ChevronLeft className={`w-5 h-5 text-sand-400 group-hover:text-brown-deep transition-all shrink-0 ${
          isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'
        }`} />
      </div>

      {/* 2. Group: الحساب والأمان (Account & Security) */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-brown-muted/70 px-3 uppercase tracking-wider block">
          {t('settings.accountSection')}
        </span>

        <div className="rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft overflow-hidden divide-y divide-sand-100/80">
          {/* Personal Info Item */}
          <button
            type="button"
            onClick={() => setActiveDialog('profile')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.profile')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.profileDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>

          {/* Password & Security Item */}
          <button
            type="button"
            onClick={() => {
              setPasswordStatus(null);
              setActiveDialog('security');
            }}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.security')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.securityDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* 3. Group: التفضيلات (Preferences) */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-brown-muted/70 px-3 uppercase tracking-wider block">
          {t('settings.preferencesSection')}
        </span>

        <div className="rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft overflow-hidden divide-y divide-sand-100/80">
          {/* Notifications */}
          <button
            type="button"
            onClick={() => setActiveDialog('notifications')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.notifications')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.notificationsDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${
              isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'
            }`} />
          </button>

          {/* Appearance / Theme */}
          <button
            type="button"
            onClick={() => setActiveDialog('appearance')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.appearance')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.appearanceDesc')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                {themeLabels[theme] || themeLabels.classic}
              </span>
              <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
            </div>
          </button>

          {/* Task Preferences */}
          <button
            type="button"
            onClick={() => setActiveDialog('tasks')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <CheckSquare className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.taskPrefs')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.taskPrefsDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>

          {/* Calendar & Week Start */}
          <button
            type="button"
            onClick={() => setActiveDialog('calendar')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.calendarWeekStart')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.calendarWeekStartDesc')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                {weekStartLabels[weekStart] || (language === 'ar' ? 'السبت' : 'Saturday')}
              </span>
              <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
            </div>
          </button>

          {/* Language Selection */}
          <button
            type="button"
            onClick={() => setActiveDialog('language')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.language')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.languageDesc')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                {language === 'ar' ? 'العربية' : 'English'}
              </span>
              <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
            </div>
          </button>
        </div>
      </div>

      {/* 4. Group: الدعم والمعلومات (Support & Information) */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-brown-muted/70 px-3 uppercase tracking-wider block">
          {t('settings.systemSection')}
        </span>

        <div className="rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft overflow-hidden divide-y divide-sand-100/80">
          {/* About Athar */}
          <button
            type="button"
            onClick={() => setActiveDialog('about')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.about')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.aboutDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>

          {/* Help & Support */}
          <button
            type="button"
            onClick={() => setActiveDialog('help')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.help')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.helpDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>

          {/* Amazon Alexa (مساعد سير) */}
          <button
            type="button"
            onClick={() => {
              setAlexaStatusMsg('');
              setActiveDialog('alexa');
            }}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-accent-soft/70 flex items-center justify-center text-accent shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {language === 'en' ? 'Amazon Alexa (SAIR Assistant)' : 'مساعد سير الصوتي (Amazon Alexa)'}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {language === 'en'
                    ? 'Voice commands on Echo & account unlinking'
                    : 'الأوامر الصوتية على Echo وإدارة ربط الحساب'}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>

          {/* Privacy & Terms */}
          <button
            type="button"
            onClick={() => setActiveDialog('privacy')}
            className={`w-full p-4 flex items-center justify-between hover:bg-sand-50/70 transition-colors group ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-sand-500 group-hover:text-brown-deep group-hover:bg-sand-200/60 transition-colors shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep block group-hover:text-accent transition-colors">
                  {t('settings.privacy')}
                </span>
                <span className="text-[11px] text-brown-muted font-light">
                  {t('settings.privacyDesc')}
                </span>
              </div>
            </div>
            <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* 5. Group: الإجراءات والحساب (Sign Out & Delete Account) */}
      <div className="space-y-3 pt-2">
        {/* Sign Out Button */}
        <div className="rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft overflow-hidden">
          {!confirmSignOut ? (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className={`w-full p-4 flex items-center justify-between hover:bg-sand-50 transition-colors group ${
                isRTL ? 'text-right' : 'text-left'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-sand-100 text-brown-muted flex items-center justify-center shrink-0">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-brown-deep">
                  {t('settings.logout')}
                </span>
              </div>
              <ChevronLeft className={`w-4 h-4 text-sand-400 group-hover:text-brown-deep transition-all ${isRTL ? 'group-hover:-translate-x-1' : 'rotate-180 group-hover:translate-x-1'}`} />
            </button>
          ) : (
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-sand-50/60 animate-fade-in">
              <span className="text-xs text-brown-deep font-medium">
                {t('settings.confirmLogout')}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-xl bg-brown-deep hover:bg-brown-espresso text-white text-xs font-medium transition-colors"
                >
                  {t('settings.confirmLogoutButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="px-3.5 py-2 rounded-xl border border-sand-200 bg-white text-xs text-brown-muted hover:bg-sand-100 transition-colors"
                >
                  {t('common.cancel')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Delete Account (Distinct Red Danger Button) */}
        <button
          type="button"
          onClick={() => {
            setDeleteConfirmationText('');
            setDeleteError(null);
            setActiveDialog('deleteAccount');
          }}
          className={`w-full p-4 rounded-sheet bg-red-50/40 hover:bg-red-50/80 border border-red-200/70 text-red-600 flex items-center justify-between transition-colors shadow-soft ${
            isRTL ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-red-100/70 text-red-600 flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-medium block">
                {t('settings.deleteAccount')}
              </span>
              <span className="text-[11px] text-red-500 font-light">
                {t('settings.deleteAccountDesc')}
              </span>
            </div>
          </div>
          <ChevronLeft className={`w-4 h-4 text-red-400 ${isRTL ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* ============================================================== */}
      {/* SUB-MODALS / DETAIL DIALOGS                                   */}
      {/* ============================================================== */}

      {/* 1. Modal: تعديل البيانات الشخصية */}
      <Modal
        isOpen={activeDialog === 'profile'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.profile.title')}
        subtitle={t('settings.dialogs.profile.subtitle')}
      >
        <form onSubmit={handleSaveProfile} className="space-y-4" dir={dir}>
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1">
              {t('settings.dialogs.profile.nameLabel')}
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs sm:text-sm text-brown-deep focus:outline-none focus:border-accent"
              placeholder={t('settings.dialogs.profile.namePlaceholder')}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1">
              {t('settings.dialogs.profile.photoLabel')}
            </label>
            <input
              type="url"
              value={editPhotoURL}
              onChange={(e) => setEditPhotoURL(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs sm:text-sm text-brown-deep focus:outline-none focus:border-accent text-left"
              dir="ltr"
              placeholder="https://example.com/photo.jpg"
            />
            <p className="text-[10px] text-brown-muted font-light mt-1">
              {t('settings.dialogs.profile.photoDesc')}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-sand-100">
            <button
              type="button"
              onClick={() => setActiveDialog(null)}
              className="px-4 py-2 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft disabled:opacity-50"
            >
              {profileSaving ? t('settings.dialogs.profile.saving') : t('settings.dialogs.profile.save')}
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. Modal: كلمة المرور والأمان */}
      <Modal
        isOpen={activeDialog === 'security'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.security.title')}
        subtitle={t('settings.dialogs.security.subtitle')}
      >
        <form onSubmit={handleSavePassword} className="space-y-4" dir={dir}>
          {passwordStatus && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                passwordStatus.type === 'success'
                  ? 'bg-sage-soft text-sage border border-sage/20'
                  : 'bg-red-50 text-red-600 border border-red-200'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passwordStatus.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1">
              {t('settings.dialogs.security.newPasswordLabel')}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs sm:text-sm text-brown-deep focus:outline-none focus:border-accent text-left"
              dir="ltr"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1">
              {t('settings.dialogs.security.confirmPasswordLabel')}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs sm:text-sm text-brown-deep focus:outline-none focus:border-accent text-left"
              dir="ltr"
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-sand-100">
            <button
              type="button"
              onClick={() => setActiveDialog(null)}
              className="px-4 py-2 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={passwordSaving}
              className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft disabled:opacity-50"
            >
              {passwordSaving ? t('settings.dialogs.security.saving') : t('settings.dialogs.security.save')}
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. Modal: تفضيلات الإشعارات */}
      <Modal
        isOpen={activeDialog === 'notifications'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.notifications.title')}
        subtitle={t('settings.dialogs.notifications.subtitle')}
      >
        <div className="space-y-4 text-xs" dir={dir}>
          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 space-y-2">
            <span className="font-medium text-brown-deep block">
              {t('settings.dialogs.notifications.webPushTitle')}
            </span>
            <p className="text-[11px] text-brown-muted font-light leading-relaxed">
              {t('settings.dialogs.notifications.webPushDesc')}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await enablePush();
                    showToast(t('settings.dialogs.notifications.enabledSuccess'));
                  } catch {
                    showToast(t('settings.dialogs.notifications.enableFailed'));
                  }
                }}
                className="px-3.5 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors shadow-soft-sm"
              >
                {t('settings.dialogs.notifications.enableButton')}
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 flex items-center justify-between">
            <div>
              <span className="font-medium text-brown-deep block">
                {t('settings.dialogs.notifications.scheduledReminders')}
              </span>
              <span className="text-[11px] text-brown-muted font-light">
                {t('settings.dialogs.notifications.remindersCount').replace('{count}', reminders?.length || 0)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveDialog(null);
                openModal('reminders');
              }}
              className="px-3 py-1.5 rounded-lg border border-sand-200 bg-white hover:bg-sand-50 text-brown-deep font-medium transition-colors"
            >
              {t('settings.dialogs.notifications.manageReminders')}
            </button>
          </div>
        </div>
      </Modal>

      {/* 4. Modal: المظهر */}
      <Modal
        isOpen={activeDialog === 'appearance'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.appearance')}
        subtitle={t('settings.appearanceDesc')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5" dir={dir}>
          {[
            {
              id: 'classic',
              title: language === 'ar' ? 'بني Classic' : 'Classic Brown',
              desc: t('settings.themes.classic.desc'),
              colors: ['#FAF8F5', '#A3684E', '#3D342C', '#6E8270'],
            },
            {
              id: 'light',
              title: language === 'ar' ? 'أبيض Light' : 'Light White',
              desc: t('settings.themes.light.desc'),
              colors: ['#FFFFFF', '#2563EB', '#0F172A', '#10B981'],
            },
            {
              id: 'dark',
              title: language === 'ar' ? 'أسود Dark' : 'Dark Black',
              desc: t('settings.themes.dark.desc'),
              colors: ['#121214', '#E07A5F', '#1F1F23', '#52B788'],
            },
          ].map((item) => {
            const isSelected = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTheme(item.id)}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 text-start ${
                  isSelected
                    ? 'border-accent bg-accent/5 ring-1 ring-accent/30 shadow-soft-sm'
                    : 'border-sand-200 bg-canvas-subtle hover:border-sand-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  {/* Swatch previews */}
                  <div className="flex items-center gap-1.5 p-1 rounded-lg bg-sand-200/50">
                    {item.colors.map((c, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-accent stroke-[3]" />}
                </div>

                <div>
                  <span className="text-xs sm:text-sm font-medium text-brown-deep block">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-brown-muted font-light block mt-1 leading-relaxed">
                    {item.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* 5. Modal: تفضيلات المهام */}
      <Modal
        isOpen={activeDialog === 'tasks'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.taskPrefs.title')}
        subtitle={t('settings.dialogs.taskPrefs.subtitle')}
      >
        <div className="space-y-4 text-xs" dir={dir}>
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1">
              {t('settings.dialogs.taskPrefs.defaultPriorityLabel')}
            </label>
            <select
              value={defaultPriority}
              onChange={(e) => setDefaultPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/70 text-xs text-brown-deep focus:outline-none focus:border-accent"
            >
              <option value="medium">{t('settings.dialogs.taskPrefs.priorityMedium')}</option>
              <option value="high">{t('settings.dialogs.taskPrefs.priorityHigh')}</option>
              <option value="low">{t('settings.dialogs.taskPrefs.priorityLow')}</option>
            </select>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/70 cursor-pointer">
            <div>
              <span className="font-medium text-brown-deep block text-xs">
                {t('settings.dialogs.taskPrefs.confettiTitle')}
              </span>
              <span className="text-[11px] text-brown-muted font-light">
                {t('settings.dialogs.taskPrefs.confettiDesc')}
              </span>
            </div>
            <input
              type="checkbox"
              checked={confettiEnabled}
              onChange={(e) => setConfettiEnabled(e.target.checked)}
              className="w-4 h-4 text-accent rounded border-sand-300 focus:ring-accent accent-accent cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/70 cursor-pointer">
            <div>
              <span className="font-medium text-brown-deep block text-xs">
                {t('settings.dialogs.taskPrefs.quotesTitle')}
              </span>
              <span className="text-[11px] text-brown-muted font-light">
                {t('settings.dialogs.taskPrefs.quotesDesc')}
              </span>
            </div>
            <input
              type="checkbox"
              checked={showQuotes}
              onChange={(e) => setShowQuotes(e.target.checked)}
              className="w-4 h-4 text-accent rounded border-sand-300 focus:ring-accent accent-accent cursor-pointer"
            />
          </label>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-sand-100">
            <button
              type="button"
              onClick={() => setActiveDialog(null)}
              className="px-4 py-2 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => handleSaveTaskPrefs(defaultPriority, confettiEnabled, showQuotes)}
              className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
            >
              {t('settings.dialogs.taskPrefs.save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* 6. Modal: التقويم وبداية الأسبوع */}
      <Modal
        isOpen={activeDialog === 'calendar'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.calendar.title')}
        subtitle={t('settings.dialogs.calendar.subtitle')}
      >
        <div className="space-y-2.5" dir={dir}>
          {[
            { id: 'saturday', title: t('settings.weekdays.saturday'), desc: t('settings.dialogs.calendar.saturdayDesc') },
            { id: 'sunday', title: t('settings.weekdays.sunday'), desc: t('settings.dialogs.calendar.sundayDesc') },
            { id: 'monday', title: t('settings.weekdays.monday'), desc: t('settings.dialogs.calendar.mondayDesc') },
          ].map((day) => {
            const isSelected = weekStart === day.id;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => handleSelectWeekStart(day.id)}
                className={`w-full p-3.5 rounded-xl border text-start transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-accent bg-accent/5 ring-1 ring-accent/30'
                    : 'border-sand-200 bg-canvas-subtle hover:border-sand-300'
                }`}
              >
                <div>
                  <span className="text-xs font-medium text-brown-deep block">
                    {day.title}
                  </span>
                  <span className="text-[11px] text-brown-muted font-light">
                    {day.desc}
                  </span>
                </div>
                {isSelected && <Check className="w-4 h-4 text-accent" />}
              </button>
            );
          })}
        </div>
      </Modal>

      {/* 7. Modal: اللغة (Language) */}
      <Modal
        isOpen={activeDialog === 'language'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.language')}
        subtitle={t('settings.languageDesc')}
      >
        <div className="space-y-3" dir={dir}>
          {/* Arabic Option */}
          <button
            type="button"
            onClick={() => handleSelectLanguage('ar')}
            className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between text-start ${
              language === 'ar'
                ? 'border-accent bg-accent/5 ring-1 ring-accent/30 shadow-soft-sm'
                : 'border-sand-200 bg-canvas-subtle hover:border-sand-300'
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-medium text-brown-deep block">
                  العربية
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-200/80 text-brown-muted font-medium">
                  Arabic
                </span>
              </div>
              <span className="text-[11px] text-brown-muted font-light mt-0.5 block leading-relaxed">
                {t('settings.languages.ar.desc')}
              </span>
            </div>
            {language === 'ar' && <Check className="w-4 h-4 text-accent stroke-[3] shrink-0" />}
          </button>

          {/* English Option */}
          <button
            type="button"
            onClick={() => handleSelectLanguage('en')}
            className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between text-start ${
              language === 'en'
                ? 'border-accent bg-accent/5 ring-1 ring-accent/30 shadow-soft-sm'
                : 'border-sand-200 bg-canvas-subtle hover:border-sand-300'
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-medium text-brown-deep block">
                  English
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-200/80 text-brown-muted font-medium">
                  الإنجليزية
                </span>
              </div>
              <span className="text-[11px] text-brown-muted font-light mt-0.5 block leading-relaxed">
                {t('settings.languages.en.desc')}
              </span>
            </div>
            {language === 'en' && <Check className="w-4 h-4 text-accent stroke-[3] shrink-0" />}
          </button>
        </div>
      </Modal>

      {/* 8. Modal: حول تطبيق سير */}
      <Modal
        isOpen={activeDialog === 'about'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.about.title')}
        subtitle={t('settings.dialogs.about.subtitle')}
      >
        <div className="space-y-4 text-xs text-brown-muted leading-relaxed font-light" dir={dir}>
          <div className="p-4 rounded-xl bg-canvas-subtle border border-sand-200/80 space-y-2">
            <h4 className="font-display font-medium text-sm text-brown-deep">
              {t('settings.dialogs.about.quote')}
            </h4>
            <p>
              {t('settings.dialogs.about.description')}
            </p>
          </div>

          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between py-1 border-b border-sand-100">
              <span>{t('settings.dialogs.about.versionLabel')}</span>
              <span className="font-mono text-brown-deep font-medium">1.0.0</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-sand-100">
              <span>{t('settings.dialogs.about.developerLabel')}</span>
              <span className="text-brown-deep">{t('settings.dialogs.about.developerValue')}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span>{t('settings.dialogs.about.identityLabel')}</span>
              <span className="text-brown-deep">{t('settings.dialogs.about.identityValue')}</span>
            </div>
          </div>
        </div>
      </Modal>

      {/* 9. Modal: المساعدة والدعم */}
      <Modal
        isOpen={activeDialog === 'help'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.help.title')}
        subtitle={t('settings.dialogs.help.subtitle')}
      >
        <div className="space-y-4 text-xs" dir={dir}>
          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 space-y-1.5 leading-relaxed text-brown-muted font-light">
            <span className="font-medium text-brown-deep block">
              {t('settings.dialogs.help.exportTitle')}
            </span>
            <p>
              {t('settings.dialogs.help.exportDesc')}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={exportDataJSON}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accent text-white font-medium hover:bg-accent-hover transition-colors shadow-soft"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('settings.dialogs.help.exportButton')}</span>
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* 10. Modal: الخصوصية والشروط */}
      <Modal
        isOpen={activeDialog === 'privacy'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.privacy.title')}
        subtitle={t('settings.dialogs.privacy.subtitle')}
      >
        <div className="space-y-3 text-xs text-brown-muted leading-relaxed font-light" dir={dir}>
          <div className="p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/80 space-y-2">
            <h4 className="font-medium text-brown-deep">{t('settings.dialogs.privacy.privacyHeader')}</h4>
            <p>
              {t('settings.dialogs.privacy.privacyP1')}
            </p>
            <p>
              {t('settings.dialogs.privacy.privacyP2')}
            </p>
          </div>
        </div>
      </Modal>

      {/* 11. Modal: تأكيد حذف الحساب (Warning Danger Modal) */}
      <Modal
        isOpen={activeDialog === 'deleteAccount'}
        onClose={() => setActiveDialog(null)}
        title={t('settings.dialogs.deleteAccount.title')}
        subtitle={t('settings.dialogs.deleteAccount.subtitle')}
      >
        <div className="space-y-4 text-xs" dir={dir}>
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{t('settings.dialogs.deleteAccount.confirmPrompt')}</span>
            </div>
            <p className="text-[11px] leading-relaxed font-light text-red-600">
              {t('settings.dialogs.deleteAccount.warningText')}
            </p>
          </div>

          {deleteError && (
            <div className="p-3 rounded-xl bg-red-100 text-red-700 text-[11px]">
              {deleteError}
            </div>
          )}

          <div>
            <label className="block text-[11px] text-brown-deep font-medium mb-1">
              {t('settings.dialogs.deleteAccount.instruction').replace('{word}', t('settings.dialogs.deleteAccount.typeWord'))}
            </label>
            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder={t('settings.dialogs.deleteAccount.placeholder')}
              className="w-full px-3.5 py-2 rounded-xl border border-red-200 bg-red-50/30 text-xs text-red-700 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-sand-100">
            <button
              type="button"
              onClick={() => setActiveDialog(null)}
              className="px-4 py-2 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              disabled={
                !(
                  deleteConfirmationText.trim().toLowerCase() === t('settings.dialogs.deleteAccount.typeWord').toLowerCase() ||
                  deleteConfirmationText.trim() === 'حذف' ||
                  deleteConfirmationText.trim().toLowerCase() === 'delete'
                ) || isDeletingAccount
              }
              onClick={onExecuteDeleteAccount}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-all shadow-soft disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isDeletingAccount ? t('settings.dialogs.deleteAccount.deleting') : t('settings.dialogs.deleteAccount.confirmButton')}
            </button>
          </div>
        </div>
      </Modal>
      {/* 12. Modal: مساعد سير الصوتي (Amazon Alexa) */}
      <Modal
        isOpen={activeDialog === 'alexa'}
        onClose={() => setActiveDialog(null)}
        title={language === 'en' ? 'Amazon Alexa — SAIR Assistant' : 'مساعد سير الصوتي (Amazon Alexa)'}
        subtitle={
          language === 'en'
            ? 'Manage tasks, notes, and reminders by voice'
            : 'أدر مهامك وملاحظاتك وتذكيراتك صوتياً عبر جهاز Echo'
        }
      >
        <div className="space-y-4 text-xs" dir={dir}>
          <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200/80 space-y-2">
            <p className="font-semibold text-brown-deep">
              {language === 'en' ? 'Try saying to Echo:' : 'أمثلة لأوامر صوتية على جهاز Echo:'}
            </p>
            <ul className="space-y-1 text-[11px] text-brown-muted list-disc list-inside">
              <li>يا مساعد سير، وش مهامي اليوم؟</li>
              <li>وش عندي مهام متأخرة؟</li>
              <li>أضف مهمة بعنوان مراجعة التقرير</li>
              <li>خلصت مهمة مراجعة التقرير</li>
              <li>ذكرني بكرة الساعة التاسعة بمراجعة التقرير</li>
              <li>عطِني ملخص يومي</li>
            </ul>
          </div>

          {alexaStatusMsg && (
            <div className="p-3 rounded-xl bg-accent-soft/60 text-brown-deep text-[11px]">
              {alexaStatusMsg}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-sand-100">
            <button
              type="button"
              disabled={isUnlinkingAlexa}
              onClick={handleUnlinkAlexa}
              className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium transition-colors disabled:opacity-50"
            >
              {isUnlinkingAlexa
                ? language === 'en'
                  ? 'Revoking...'
                  : 'جاري إلغاء الربط...'
                : language === 'en'
                  ? 'Unlink Alexa Account'
                  : 'إلغاء ربط حساب Alexa'}
            </button>
            <button
              type="button"
              onClick={() => setActiveDialog(null)}
              className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-medium hover:bg-accent/90"
            >
              {t('common.close') || 'إغلاق'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
