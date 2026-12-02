import React, { useEffect } from 'react';
import { SaeerLogo, AlertCircle, Settings } from '../common/Icons';
import QuickAddMenu from '../common/QuickAddMenu';
import NotificationCenter from '../notifications/NotificationCenter';
import { useAthar } from '../../context/AtharContext';

export default function Header() {
  const { openModal, activeTab, setActiveTab, isOnline, errorMessage, t, formatDate, isRTL } = useAthar();

  // Listen for Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openModal('search');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openModal]);

  // Formatted date based on current language
  const formattedTodayDate = formatDate(new Date());

  const getSectionTitle = () => {
    switch (activeTab) {
      case 'tasks': return t('tasks.title');
      case 'notes': return t('notes.title');
      case 'timeline': return t('timeline.title');
      case 'insights': return t('insights.title');
      case 'settings': return t('settings.title');
      case 'home':
      default:
        return t('header.defaultTitle');
    }
  };

  return (
    <>
      {/* Toast Alert Banner if an error occurs */}
      {errorMessage && (
        <div className="bg-sand-800 text-white px-4 py-2.5 text-xs flex items-center justify-center gap-2 animate-fade-in shadow-editorial shrink-0 z-50">
          <AlertCircle className="w-4 h-4 text-accent-soft shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Offline subtle banner if disconnected */}
      {!isOnline && (
        <div className="bg-sand-200/90 text-brown-deep px-4 py-1.5 text-[11px] text-center font-medium shrink-0">
          {t('common.offlineNotice')}
        </div>
      )}

      <header className="shrink-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-sand-200/70 px-4 sm:px-8 py-3.5 transition-all">
        <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
          {/* Left side: Mobile brand / Current Section title & Date */}
          <div className="flex items-center gap-3">
            <div className="md:hidden flex items-center gap-2">
              <SaeerLogo className="w-7 h-7 text-accent" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-medium text-sm sm:text-base text-brown-deep tracking-tight">
                  {getSectionTitle()}
                </h2>
                {/* Mobile Settings Gear Button (Mobile only) */}
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="md:hidden p-1 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-lg transition-colors inline-flex items-center justify-center"
                  title={t('settings.title')}
                  aria-label={t('settings.title')}
                >
                  <Settings className="w-3.5 h-3.5 text-brown-muted hover:text-brown-deep" />
                </button>
              </div>
              <p className="text-[11px] text-brown-muted font-light">
                {formattedTodayDate}
              </p>
            </div>
          </div>

          {/* Right side: Quick Add + Notification Center */}
          <div className="flex items-center gap-2.5">
            {/* Quick Add Menu */}
            <QuickAddMenu />

            {/* Notification Center */}
            <NotificationCenter />
          </div>
        </div>
      </header>
    </>
  );
}
