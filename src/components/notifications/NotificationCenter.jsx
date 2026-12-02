import React, { useState, useRef, useEffect } from 'react';
import { Bell, BellOff, CheckCheck, Trash2, Clock, Check, ExternalLink, Calendar } from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import { formatReminderDateTime } from '../../services/reminderService';

export default function NotificationCenter() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotificationItem,
    clearAllNotificationsItems,
    openModal,
    openDetail,
    tasks,
    notes,
    setActiveTab,
    t,
    dir,
    isRTL,
    language,
  } = useAthar();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await markNotificationRead(notif.id).catch(() => null);
    }

    setIsOpen(false);

    // Open target item detail if present
    const targetType = notif.data?.targetType || notif.targetType;
    const targetId = notif.data?.targetId || notif.targetId;

    if (targetType === 'task' && targetId) {
      const task = tasks.find((t) => t.id === targetId);
      if (task) openDetail(task, 'task');
    } else if (targetType === 'note' && targetId) {
      const note = notes.find((n) => n.id === targetId);
      if (note) openDetail(note, 'note');
    }
  };

  const handleOpenRemindersModal = () => {
    setIsOpen(false);
    openModal('reminders');
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl bg-canvas-elevated hover:bg-sand-100/80 border border-sand-200/80 text-brown-muted hover:text-brown-deep transition-colors shadow-soft-sm focus:outline-none"
        title={t('header.notifications')}
        aria-label={t('header.notifications')}
      >
        <Bell className="w-4 h-4 text-brown-secondary" />

        {/* Unread Badge Counter */}
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-terracotta rounded-full shadow-xs animate-fade-in font-sans">
            {unreadNotificationsCount > 9 ? '+9' : unreadNotificationsCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          dir={dir}
          className={`absolute mt-2 w-80 sm:w-96 bg-canvas-elevated rounded-2xl shadow-floating border border-sand-200/90 py-3 z-50 animate-fade-in ${
            isRTL ? 'left-0 sm:left-auto sm:right-0 text-right' : 'right-0 sm:right-auto sm:left-0 text-left'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-3 border-b border-sand-100">
            <div className="flex items-center gap-2">
              <span className="font-medium text-xs text-brown-deep">
                {t('header.notifications')}
              </span>
              {unreadNotificationsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-terracotta/10 text-terracotta font-medium">
                  {unreadNotificationsCount} {t('reminders.newBadge')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-brown-muted hover:text-brown-deep flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-sand-100"
                  title={t('reminders.markRead')}
                >
                  <CheckCheck className="w-3.5 h-3.5 text-accent" />
                  <span className="hidden sm:inline">{t('common.confirm')}</span>
                </button>
              )}

              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotificationsItems}
                  className="text-[11px] text-brown-muted hover:text-rose-600 transition-colors p-1 rounded hover:bg-sand-100"
                  title={t('reminders.clearAll')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-sand-100">
            {notifications.length === 0 ? (
              <div className="py-8 px-4 text-center">
                <div className="w-10 h-10 mx-auto rounded-full bg-sand-100 flex items-center justify-center text-brown-muted mb-2">
                  <Bell className="w-5 h-5 text-sand-400" />
                </div>
                <p className="text-xs font-medium text-brown-deep">
                  {t('reminders.noReminders')}
                </p>
                <p className="text-[11px] text-brown-muted mt-0.5">
                  {t('reminders.emptySubtitle')}
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`px-4 py-3 cursor-pointer transition-colors flex items-start gap-3 hover:bg-sand-50/80 ${
                    !notif.read ? 'bg-terracotta/5' : ''
                  }`}
                >
                  {/* Indicator Dot */}
                  <div className="pt-1.5 shrink-0">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        !notif.read ? 'bg-terracotta' : 'bg-transparent'
                      }`}
                    />
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-brown-deep truncate">
                      {notif.title}
                    </h4>
                    {notif.body && (
                      <p className="text-[11px] text-brown-muted line-clamp-2 mt-0.5 leading-relaxed">
                        {notif.body}
                      </p>
                    )}
                    <span className="text-[10px] text-brown-muted block mt-1 font-light">
                      {formatReminderDateTime(notif.createdAt, language)}
                    </span>
                  </div>

                  {/* Dismiss Single */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotificationItem(notif.id);
                    }}
                    className="text-brown-muted hover:text-rose-600 p-1 transition-colors shrink-0"
                    title={t('common.delete')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer with "تذكيراتي" Link */}
          <div className="px-4 pt-2.5 mt-1 border-t border-sand-100 flex items-center justify-between">
            <button
              type="button"
              onClick={handleOpenRemindersModal}
              className="text-xs font-medium text-accent hover:text-accent-hover flex items-center gap-1.5 py-1 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span>{t('reminders.manageReminders')}</span>
            </button>

            <span className="text-[10px] text-brown-muted">
              Push
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
