import React from 'react';
import {
  BookOpen,
  CheckSquare,
  FileText,
  History,
  BarChart3
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';

export default function MobileNav() {
  const { activeTab, setActiveTab, t } = useAthar();

  const navItems = [
    { id: 'home', label: t('nav.home'), icon: BookOpen },
    { id: 'tasks', label: t('nav.tasks'), icon: CheckSquare },
    { id: 'notes', label: t('nav.notes'), icon: FileText },
    { id: 'timeline', label: t('nav.timeline'), icon: History },
    { id: 'insights', label: t('nav.insights'), icon: BarChart3 },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-canvas-elevated/95 backdrop-blur-md border-t border-sand-200 px-3 py-2 flex items-center justify-around shadow-soft-md">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              isActive
                ? 'text-accent font-medium'
                : 'text-brown-muted hover:text-brown-deep'
            }`}
          >
            <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-accent-soft' : ''}`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
