import React from 'react';
import {
  AtharLogo,
  CheckSquare,
  FileText,
  History,
  BarChart3,
  Settings,
  BookOpen,
  Wifi,
  WifiOff
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';

export default function Sidebar() {
  const { activeTab, setActiveTab, openModal, stats, isOnline } = useAthar();

  const navItems = [
    { id: 'home', label: 'الرئيسية', icon: BookOpen },
    { id: 'tasks', label: 'المهام', icon: CheckSquare, badge: stats.todayPending > 0 ? stats.todayPending : null },
    { id: 'notes', label: 'الملاحظات', icon: FileText, badge: stats.totalNotes > 0 ? stats.totalNotes : null },
    { id: 'timeline', label: 'الخط الزمني', icon: History },
    { id: 'insights', label: 'أثرُك', icon: BarChart3 },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-canvas-subtle border-l border-sand-200/80 p-6 select-none shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="flex items-center gap-3.5 mb-10 px-2 cursor-pointer" onClick={() => setActiveTab('home')}>
        <AtharLogo className="w-9 h-9 text-accent shrink-0" />
        <div>
          <h1 className="font-display font-medium text-xl text-brown-deep tracking-tight">
            أَثَـر
          </h1>
          <p className="text-[11px] text-brown-muted tracking-wide font-light">
            مساحتك الخاصة للتدوين والمهام
          </p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5">
        <span className="text-[11px] font-semibold text-brown-muted/70 px-3 uppercase tracking-wider block mb-2">
          الأقسام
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

      {/* Bottom Profile / Settings */}
      <div className="pt-6 border-t border-sand-200/70 space-y-2">
        <button
          onClick={() => openModal('settings')}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs text-brown-muted hover:text-brown-deep hover:bg-sand-100/70 transition-colors"
        >
          <Settings className="w-4 h-4 text-sand-500" />
          <span>الإعدادات والاتصال</span>
        </button>

        {/* Real-time Firebase Connection Status */}
        <div className="p-3 rounded-xl bg-canvas-elevated/70 border border-sand-200/60 mt-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-medium text-brown-muted">قاعدة بيانات سحابية</span>
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-sage' : 'bg-red-400'} animate-pulse`} />
          </div>
          <p className="text-[11px] text-brown-deep/80 leading-relaxed font-light">
            {isOnline ? 'المزامنة اللحظية مع Firebase نشطة.' : 'غير متصل بالإنترنت حاليًا.'}
          </p>
        </div>
      </div>
    </aside>
  );
}
