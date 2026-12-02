import React from 'react';
import {
  SaeerLogo,
  CheckSquare,
  FileText,
  History,
  BarChart3,
  BookOpen,
  Settings
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';

export default function Sidebar() {
  const { activeTab, setActiveTab, stats, currentUser, userProfile, t, isRTL, language } = useAthar();

  const displayName = userProfile?.displayName || currentUser?.displayName || (currentUser?.email ? currentUser.email.split('@')[0] : t('home.defaultFriend'));
  const photoURL = userProfile?.photoURL || currentUser?.photoURL;
  const initialLetter = displayName.trim().charAt(0).toUpperCase();

  const navItems = [
    { id: 'home', label: t('nav.home'), icon: BookOpen },
    { id: 'tasks', label: t('nav.tasks'), icon: CheckSquare, badge: stats.todayPending > 0 ? stats.todayPending : null },
    { id: 'notes', label: t('nav.notes'), icon: FileText, badge: stats.totalNotes > 0 ? stats.totalNotes : null },
    { id: 'timeline', label: t('nav.timeline'), icon: History },
    { id: 'insights', label: t('nav.insights'), icon: BarChart3 },
    { id: 'settings', label: t('nav.settings'), icon: Settings },
  ];

  return (
    <aside className={`hidden md:flex flex-col w-64 lg:w-72 bg-canvas-subtle p-6 select-none shrink-0 h-full h-[100dvh] max-h-screen overflow-hidden ${
      isRTL ? 'border-l border-sand-200/80' : 'border-r border-sand-200/80'
    }`}>
      {/* Brand Header */}
      <div className="flex items-center gap-3.5 mb-8 px-2 cursor-pointer shrink-0" onClick={() => setActiveTab('home')}>
        <SaeerLogo className="w-9 h-9 text-accent shrink-0" />
        <div>
          <div className="flex items-baseline gap-2">
            <h1 className="font-display font-medium text-xl text-brown-deep tracking-tight">
              {t('common.appName')}
            </h1>
            {language === 'ar' && (
              <span className="text-[10px] font-sans font-medium text-accent/80 tracking-[0.18em] uppercase" dir="ltr">
                SAEER
              </span>
            )}
          </div>
          <p className="text-[11px] text-brown-muted tracking-wide font-light">
            {t('common.appSubtitle')}
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 min-h-0 space-y-1.5 overflow-y-auto overflow-x-hidden pr-0.5">
        <span className="text-[11px] font-semibold text-brown-muted/70 px-3 uppercase tracking-wider block mb-2">
          {t('nav.sections')}
        </span>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-canvas-elevated text-brown-deep shadow-soft border border-sand-200/90'
                  : 'text-brown-muted hover:text-brown-deep hover:bg-sand-100/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-accent' : 'text-sand-500 group-hover:text-brown-deep'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge !== null && item.badge !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors ${
                    isActive
                      ? 'bg-sand-100 text-brown-deep'
                      : 'bg-sand-200/60 text-brown-muted group-hover:bg-sand-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile / Account */}
      {currentUser && (
        <div className="pt-4 border-t border-sand-200/70 shrink-0 mt-auto">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-all text-start group shadow-soft-sm ${
              activeTab === 'settings'
                ? 'bg-canvas-elevated border-sand-300 ring-1 ring-sand-300'
                : 'bg-canvas-elevated hover:bg-sand-100/90 border-sand-200/70'
            }`}
            title={t('settings.title')}
          >
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                className="w-9 h-9 rounded-full object-cover border border-sand-300 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-accent-soft text-accent border border-accent/20 flex items-center justify-center font-display font-medium text-sm shrink-0">
                {initialLetter}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-brown-deep truncate group-hover:text-accent transition-colors">
                {displayName}
              </p>
              <p className="text-[10px] text-brown-muted truncate font-light" dir="ltr">
                {currentUser.email || (language === 'ar' ? 'حساب مفعل' : 'Active Account')}
              </p>
            </div>
          </button>
        </div>
      )}
    </aside>
  );
}
