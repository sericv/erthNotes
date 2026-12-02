import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import {
  Bell,
  BellOff,
  BellRing,
  Clock,
  Calendar,
  Check,
  AlertCircle,
  Trash2,
  RotateCcw,
  ExternalLink,
  X,
} from '../common/Icons';
import { formatReminderDateTime, getPresetDateTime } from '../../services/reminderService';
import { isPushSupported } from '../../services/pushNotificationService';

export default function RemindersModal() {
  const {
    modalState,
    closeModal,
    reminders,
    cancelReminder,
    deleteReminder,
    saveReminder,
    enablePush,
    testPush,
    pushPermission,
    openDetail,
    tasks,
    notes,
    setActiveTab,
    t,
    dir,
    isRTL,
    language,
  } = useAthar();

  const isOpen = modalState.type === 'reminders';

  const [activeTabName, setActiveTabName] = useState('upcoming'); // 'upcoming' | 'sent' | 'cancelled'
  const [testSending, setTestSending] = useState(false);
  const [testFeedback, setTestFeedback] = useState(null);
  const [reschedulingId, setReschedulingId] = useState(null);
  const [newDueAt, setNewDueAt] = useState('');

  if (!isOpen) return null;

  const pushSupported = isPushSupported();

  // Filter reminders by tab
  const upcomingReminders = reminders.filter((r) => r.status === 'scheduled');
  const sentReminders = reminders.filter((r) => r.status === 'sent');
  const cancelledReminders = reminders.filter((r) => r.status === 'cancelled');

  const getTargetBadge = (r) => {
    switch (r.targetType) {
      case 'note':
        return { label: t('reminders.badgeNote'), color: 'bg-accent-soft/40 text-accent' };
      case 'task':
      default:
        return { label: t('reminders.badgeTask'), color: 'bg-sand-200/60 text-brown-primary' };
    }
  };

  const handleTestPush = async () => {
    setTestSending(true);
    setTestFeedback(null);
    try {
      // Guarantee SW is registered and device push subscription is active & synced
      await enablePush();
      await testPush();
      setTestFeedback({
        type: 'success',
        message: t('reminders.testSuccess'),
      });
    } catch (err) {
      setTestFeedback({
        type: 'error',
        message: err.message || t('reminders.testFailed'),
      });
    } finally {
      setTestSending(false);
    }
  };

  const handleOpenTarget = (r) => {
    closeModal();
    if (r.targetType === 'task' && r.targetId) {
      const task = tasks.find((t) => t.id === r.targetId);
      if (task) openDetail(task, 'task');
    } else if (r.targetType === 'note' && r.targetId) {
      const note = notes.find((n) => n.id === r.targetId);
      if (note) openDetail(note, 'note');
    }
  };

  const handleRescheduleSubmit = async (reminder) => {
    if (!newDueAt) return;
    const dateObj = new Date(newDueAt);
    if (isNaN(dateObj.getTime()) || dateObj.getTime() <= Date.now()) {
      alert(t('reminders.errFutureRequired'));
      return;
    }

    try {
      await saveReminder({
        id: reminder.id,
        dueAt: dateObj.toISOString(),
        status: 'scheduled',
      });
      setReschedulingId(null);
      setNewDueAt('');
    } catch (err) {
      alert(err.message || t('reminders.errInvalidDateTime'));
    }
  };

  const renderReminderList = (list, emptyMessage) => {
    if (list.length === 0) {
      return (
        <div className="py-12 px-4 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-sand-100 flex items-center justify-center text-brown-tertiary mb-3">
            <Clock className="w-6 h-6 text-sand-400" />
          </div>
          <p className="text-xs font-medium text-brown-secondary">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {list.map((r) => {
          const badge = getTargetBadge(r);
          const isRescheduling = reschedulingId === r.id;

          return (
            <div
              key={r.id}
              className="p-3.5 bg-white rounded-xl border border-sand-200/80 shadow-soft-sm transition-all text-start"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${badge.color}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {r.status === 'scheduled' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setReschedulingId(isRescheduling ? null : r.id)
                        }
                        className="px-2 py-1 rounded text-[11px] text-brown-secondary hover:bg-sand-100 transition-colors"
                        title={t('reminders.editTime')}
                      >
                        {isRescheduling ? t('common.cancel') : t('reminders.editTime')}
                      </button>

                      <button
                        type="button"
                        onClick={() => cancelReminder(r.id)}
                        className="px-2 py-1 rounded text-[11px] text-brown-secondary hover:text-amber-700 hover:bg-amber-50 transition-colors"
                        title={t('reminders.cancelReminder')}
                      >
                        {t('common.cancel')}
                      </button>
                    </>
                  )}

                  {r.status !== 'scheduled' && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextHour = getPresetDateTime('hour');
                        saveReminder({
                          id: r.id,
                          dueAt: nextHour,
                          status: 'scheduled',
                        });
                      }}
                      className="px-2 py-1 rounded text-[11px] text-accent hover:bg-sand-100 flex items-center gap-1 transition-colors"
                      title={t('reminders.rescheduleHourly')}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t('reminders.reschedule')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteReminder(r.id)}
                    className="p-1 rounded text-brown-tertiary hover:text-rose-600 transition-colors"
                    title={t('common.delete')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title & Body */}
              <div className="mt-2">
                <h4
                  onClick={() => handleOpenTarget(r)}
                  className="text-xs font-semibold text-brown-primary hover:text-accent cursor-pointer transition-colors inline-block"
                >
                  {r.title}
                </h4>
                {r.body && (
                  <p className="text-[11px] text-brown-secondary mt-0.5 leading-relaxed line-clamp-2">
                    {r.body}
                  </p>
                )}
              </div>

              {/* Time display */}
              <div className="mt-2.5 pt-2 border-t border-sand-100 flex items-center justify-between text-[11px] text-brown-tertiary">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-terracotta" />
                  <span className="font-medium text-brown-primary">
                    {formatReminderDateTime(r.dueAt, language)}
                  </span>
                </div>

                {r.status === 'sent' && (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                    {t('reminders.statusSent')}
                  </span>
                )}
                {r.status === 'cancelled' && (
                  <span className="text-[10px] text-sand-500 bg-sand-100 px-2 py-0.5 rounded-full font-medium">
                    {t('reminders.statusCancelled')}
                  </span>
                )}
              </div>

              {/* Reschedule inline editor */}
              {isRescheduling && (
                <div className="mt-3 pt-2.5 border-t border-sand-200/60 bg-sand-50/60 p-2.5 rounded-lg">
                  <label className="text-[11px] text-brown-secondary block mb-1 font-medium">
                    {t('reminders.pickNewTime')}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      onChange={(e) => setNewDueAt(e.target.value)}
                      className="text-xs py-1.5 px-2 bg-white border border-sand-200 rounded-lg text-brown-primary outline-none focus:border-terracotta flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleRescheduleSubmit(r)}
                      className="py-1.5 px-3 bg-terracotta text-white rounded-lg text-xs font-medium hover:bg-terracotta/90 transition-colors"
                    >
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={t('reminders.myReminders')}
      subtitle={t('reminders.myRemindersDesc')}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4" dir={dir}>
        {/* Push Notification Setup & Status Card */}
        <div className="p-3.5 rounded-xl border border-sand-200/90 bg-warm-ivory/50">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  pushPermission === 'granted'
                    ? 'bg-emerald-50 text-emerald-700'
                    : pushPermission === 'denied'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-sand-100 text-brown-secondary'
                }`}
              >
                {pushPermission === 'granted' ? (
                  <BellRing className="w-4 h-4 text-emerald-600" />
                ) : (
                  <BellOff className="w-4 h-4 text-brown-tertiary" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-brown-primary font-alexandria">
                    {t('reminders.pushTitle')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      pushPermission === 'granted'
                        ? 'bg-emerald-100 text-emerald-800'
                        : pushPermission === 'denied'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-sand-200 text-brown-secondary'
                    }`}
                  >
                    {pushPermission === 'granted'
                      ? t('reminders.pushStatusGranted')
                      : pushPermission === 'denied'
                      ? t('reminders.pushStatusDenied')
                      : t('reminders.pushStatusDefault')}
                  </span>
                </div>
                <p className="text-[11px] text-brown-secondary mt-0.5 leading-relaxed">
                  {pushPermission === 'granted'
                    ? t('reminders.pushDescGranted')
                    : pushPermission === 'denied'
                    ? t('reminders.pushDescDenied')
                    : t('reminders.pushDescDefault')}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0">
              {pushPermission !== 'granted' && (
                <button
                  type="button"
                  onClick={enablePush}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-terracotta text-white hover:bg-terracotta/90 transition-all shadow-xs"
                >
                  {t('reminders.enableBrowser')}
                </button>
              )}

              <button
                type="button"
                onClick={handleTestPush}
                disabled={testSending}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-sand-300 text-brown-primary hover:bg-sand-50 transition-all shadow-xs disabled:opacity-50"
              >
                {testSending ? t('reminders.testSending') : t('reminders.sendTest')}
              </button>
            </div>
          </div>

          {/* Feedback from test push */}
          {testFeedback && (
            <div
              className={`mt-3 p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                testFeedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {testFeedback.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{testFeedback.message}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs: Upcoming, Sent, Cancelled */}
        <div className="flex items-center gap-1 border-b border-sand-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTabName('upcoming')}
            className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-colors ${
              activeTabName === 'upcoming'
                ? 'bg-sand-200/80 text-brown-primary font-semibold'
                : 'text-brown-tertiary hover:text-brown-primary'
            }`}
          >
            {t('reminders.tabUpcoming')} ({upcomingReminders.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTabName('sent')}
            className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-colors ${
              activeTabName === 'sent'
                ? 'bg-sand-200/80 text-brown-primary font-semibold'
                : 'text-brown-tertiary hover:text-brown-primary'
            }`}
          >
            {t('reminders.tabSent')} ({sentReminders.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTabName('cancelled')}
            className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-colors ${
              activeTabName === 'cancelled'
                ? 'bg-sand-200/80 text-brown-primary font-semibold'
                : 'text-brown-tertiary hover:text-brown-primary'
            }`}
          >
            {t('reminders.tabCancelled')} ({cancelledReminders.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="max-h-96 overflow-y-auto pr-1">
          {activeTabName === 'upcoming' &&
            renderReminderList(
              upcomingReminders,
              t('reminders.emptyUpcoming')
            )}

          {activeTabName === 'sent' &&
            renderReminderList(sentReminders, t('reminders.emptySent'))}

          {activeTabName === 'cancelled' &&
            renderReminderList(cancelledReminders, t('reminders.emptyCancelled'))}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-sand-100 flex items-center justify-end">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl text-xs font-medium text-brown-muted hover:bg-sand-100 transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
