import React, { useEffect } from 'react';
import { Search, Settings, AtharLogo, AlertCircle } from '../common/Icons';
import QuickAddMenu from '../common/QuickAddMenu';
import { useAthar } from '../../context/AtharContext';

export default function Header() {
  const { openModal, activeTab, isOnline, errorMessage, hasPermissionError } = useAthar();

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

  // Formatted Arabic date
  const todayArabicDate = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const getSectionTitle = () => {
    switch (activeTab) {
      case 'tasks': return 'المهام والخطوات';
      case 'notes': return 'المفكرة والملاحظات';
      case 'timeline': return 'الخط الزمني';
      case 'insights': return 'أثرُك وإحصاءاتك';
      case 'home':
      default:
        return 'مساحتك اليومية';
    }
  };

  return (
    <>
      {/* Toast Error Alert Banner if an error occurs */}
      {errorMessage && (
        <div className="bg-sand-800 text-white px-4 py-2.5 text-xs flex items-center justify-center gap-2 animate-fade-in shadow-editorial sticky top-0 z-50">
          <AlertCircle className="w-4 h-4 text-accent-soft shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Permission helper banner if Firebase rules not published yet */}
      {hasPermissionError && (
        <div className="bg-sand-100 border-b border-sand-300 text-brown-deep px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-soft sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-accent shrink-0" />
            <span>
              بياناتك محفوظة في جهازك ولن تضيع أبداً. لتفعيل الحفظ السحابي في Firebase يرجى نشر القواعد.
            </span>
          </div>
          <button
            type="button"
            onClick={() => openModal('settings')}
            className="text-accent underline font-medium hover:text-brown-deep transition-colors text-[11px]"
          >
            عرض كود القواعد السحابية وطريقة النشر ⬅️
          </button>
        </div>
      )}

      {/* Offline subtle banner if disconnected */}
      {!isOnline && (
        <div className="bg-sand-200/90 text-brown-deep px-4 py-1.5 text-[11px] text-center font-medium">
          وضع عدم الاتصال — بياناتك محفوظة محليًا ومحمية، وسيتم مزامنتها تلقائيًا فور الاتصال.
        </div>
      )}

      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-sand-200/70 px-4 sm:px-8 py-3.5 transition-all">
        <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
          {/* Left side: Mobile brand / Current Section title & Date */}
          <div className="flex items-center gap-3">
            <div className="md:hidden flex items-center gap-2">
              <AtharLogo className="w-7 h-7 text-accent" />
            </div>
            <div>
              <h2 className="font-display font-medium text-sm sm:text-base text-brown-deep tracking-tight">
                {getSectionTitle()}
              </h2>
              <p className="text-[11px] text-brown-muted font-light">
                {todayArabicDate}
              </p>
            </div>
          </div>

          {/* Right side: Global Search + Quick Add */}
          <div className="flex items-center gap-2.5">
            {/* Search Trigger */}
            <button
              onClick={() => openModal('search')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-canvas-elevated hover:bg-sand-100/80 border border-sand-200/80 text-brown-muted hover:text-brown-deep text-xs transition-colors shadow-soft-sm"
              title="بحث شامل (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ابحث في أثر...</span>
              <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] rounded bg-sand-100 text-brown-muted border border-sand-200">
                Ctrl K
              </kbd>
            </button>

            {/* Quick Add Menu */}
            <QuickAddMenu />

            {/* Mobile settings button */}
            <button
              onClick={() => openModal('settings')}
              className="md:hidden p-2 rounded-xl text-brown-muted hover:text-brown-deep hover:bg-sand-100 border border-sand-200/60"
              title="الإعدادات"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
