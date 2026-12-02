import React, { useState, useEffect } from 'react';
import { Bell, BellOff, Clock, Calendar, Check, AlertCircle, X } from './Icons';
import { getPresetDateTime, formatReminderDateTime } from '../../services/reminderService';
import { getNotificationPermission, isPushSupported } from '../../services/pushNotificationService';
import { useAthar } from '../../context/AtharContext';

export default function ReminderPicker({
  value = null,
  onChange,
  className = '',
}) {
  const { t, dir, isRTL, language } = useAthar();

  const [enabled, setEnabled] = useState(Boolean(value && value.dueAt));
  const [preset, setPreset] = useState(value?.preset || 'custom');
  const [customDate, setCustomDate] = useState('');
  const [customTime, setCustomTime] = useState('');
  const [validationError, setValidationError] = useState('');

  const permissionState = getNotificationPermission();
  const pushSupported = isPushSupported();

  // Initialize or update fields when `value` prop changes
  useEffect(() => {
    if (value && value.dueAt) {
      setEnabled(true);
      setPreset(value.preset || 'custom');

      const d = new Date(value.dueAt);
      if (!isNaN(d.getTime())) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        setCustomDate(`${year}-${month}-${day}`);
        setCustomTime(`${hours}:${minutes}`);
      }
    } else {
      setEnabled(false);
      setPreset('hour');
      // Set defaults for custom: tomorrow at 09:00
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const year = tomorrow.getFullYear();
      const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const day = String(tomorrow.getDate()).padStart(2, '0');
      setCustomDate(`${year}-${month}-${day}`);
      setCustomTime('09:00');
    }
  }, [value]);

  const handleToggle = (shouldEnable) => {
    setEnabled(shouldEnable);
    setValidationError('');

    if (!shouldEnable) {
      onChange(null);
      return;
    }

    // Default to 'hour' preset when enabled
    const dueAt = getPresetDateTime('hour');
    setPreset('hour');
    onChange({
      dueAt,
      preset: 'hour',
      scope: 'personal',
    });
  };

  const handlePresetSelect = (p) => {
    setPreset(p);
    setValidationError('');

    if (p === 'custom') {
      // Use custom date & time
      validateAndNotifyCustom(customDate, customTime);
      return;
    }

    const dueAt = getPresetDateTime(p);
    onChange({
      dueAt,
      preset: p,
      scope: 'personal',
    });
  };

  const handleCustomDateChange = (newDate) => {
    setCustomDate(newDate);
    setPreset('custom');
    validateAndNotifyCustom(newDate, customTime);
  };

  const handleCustomTimeChange = (newTime) => {
    setCustomTime(newTime);
    setPreset('custom');
    validateAndNotifyCustom(customDate, newTime);
  };

  const validateAndNotifyCustom = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) {
      setValidationError(t('reminders.errDateTimeRequired'));
      return;
    }

    const combinedStr = `${dateStr}T${timeStr}:00`;
    const targetDate = new Date(combinedStr);
    const now = new Date();

    if (isNaN(targetDate.getTime())) {
      setValidationError(t('reminders.errInvalidDateTime'));
      return;
    }

    if (targetDate.getTime() <= now.getTime()) {
      setValidationError(t('reminders.errFutureRequired'));
      return;
    }

    setValidationError('');
    onChange({
      dueAt: targetDate.toISOString(),
      preset: 'custom',
      scope: 'personal',
    });
  };

  // Min date string for native picker
  const todayDateStr = new Date().toISOString().split('T')[0];

  return (
    <div
      dir={dir}
      className={`border border-sand-200/80 rounded-xl p-4 bg-warm-ivory/40 transition-colors text-start ${className}`}
    >
      {/* Header with toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              enabled ? 'bg-terracotta text-white' : 'bg-sand-100 text-brown-tertiary'
            }`}
          >
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-medium text-brown-primary block font-alexandria">
              {t('reminders.smartReminder')}
            </span>
            <span className="text-xs text-brown-tertiary block">
              {t('reminders.smartReminderDesc')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleToggle(!enabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            enabled ? 'bg-terracotta' : 'bg-sand-300'
          }`}
          role="switch"
          aria-checked={enabled}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled
                ? (isRTL ? '-translate-x-6' : 'translate-x-6')
                : (isRTL ? '-translate-x-1' : 'translate-x-1')
            }`}
          />
        </button>
      </div>

      {/* Expanded configuration */}
      {enabled && (
        <div className="mt-4 pt-3 border-t border-sand-200/60 space-y-3">
          {/* Presets */}
          <div>
            <label className="text-xs text-brown-secondary block mb-1.5 font-medium">
              {t('reminders.timingLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handlePresetSelect('hour')}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                  preset === 'hour'
                    ? 'bg-terracotta text-white border-terracotta shadow-xs'
                    : 'bg-white text-brown-secondary border-sand-200 hover:border-sand-300 hover:bg-sand-50'
                }`}
              >
                {t('reminders.presetHour')}
              </button>

              <button
                type="button"
                onClick={() => handlePresetSelect('today_evening')}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                  preset === 'today_evening'
                    ? 'bg-terracotta text-white border-terracotta shadow-xs'
                    : 'bg-white text-brown-secondary border-sand-200 hover:border-sand-300 hover:bg-sand-50'
                }`}
              >
                {t('reminders.presetEvening')}
              </button>

              <button
                type="button"
                onClick={() => handlePresetSelect('tomorrow_morning')}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                  preset === 'tomorrow_morning'
                    ? 'bg-terracotta text-white border-terracotta shadow-xs'
                    : 'bg-white text-brown-secondary border-sand-200 hover:border-sand-300 hover:bg-sand-50'
                }`}
              >
                {t('reminders.presetTomorrow')}
              </button>

              <button
                type="button"
                onClick={() => handlePresetSelect('custom')}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border text-center transition-all ${
                  preset === 'custom'
                    ? 'bg-terracotta text-white border-terracotta shadow-xs'
                    : 'bg-white text-brown-secondary border-sand-200 hover:border-sand-300 hover:bg-sand-50'
                }`}
              >
                {t('reminders.presetCustom')}
              </button>
            </div>
          </div>

          {/* Custom Date & Time pickers */}
          {preset === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[11px] text-brown-tertiary block mb-1">
                  {t('reminders.dateLabel')}
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={todayDateStr}
                    value={customDate}
                    onChange={(e) => handleCustomDateChange(e.target.value)}
                    className={`w-full text-xs py-2 px-2.5 ${isRTL ? 'pl-8' : 'pr-8'} bg-white border border-sand-200 rounded-lg text-brown-primary focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta`}
                  />
                  <Calendar
                    className={`w-3.5 h-3.5 text-brown-tertiary absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-2.5 pointer-events-none`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-brown-tertiary block mb-1">
                  {t('reminders.timeLabel')}
                </label>
                <div className="relative">
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => handleCustomTimeChange(e.target.value)}
                    className={`w-full text-xs py-2 px-2.5 ${isRTL ? 'pl-8' : 'pr-8'} bg-white border border-sand-200 rounded-lg text-brown-primary focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta`}
                  />
                  <Clock
                    className={`w-3.5 h-3.5 text-brown-tertiary absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-2.5 pointer-events-none`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Validation Error */}
          {validationError && (
            <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50/70 p-2 rounded-lg border border-rose-200/50">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Active summary preview pill */}
          {value && value.dueAt && !validationError && (
            <div className="flex items-center justify-between bg-warm-white p-2.5 rounded-lg border border-sand-200 text-xs">
              <div className="flex items-center gap-2 text-brown-primary">
                <Clock className="w-3.5 h-3.5 text-terracotta shrink-0" />
                <span>
                  {t('reminders.willSendAt')}{' '}
                  <strong className="font-medium text-terracotta">
                    {formatReminderDateTime(value.dueAt, language)}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleToggle(false)}
                className="text-brown-tertiary hover:text-rose-600 transition-colors p-1"
                title={t('reminders.cancelReminder')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Permission Notices */}
          {permissionState === 'denied' && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/60 text-xs text-amber-900 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-medium">{t('reminders.permDeniedTitle')}</strong>
                {t('reminders.permDeniedDesc')}
              </div>
            </div>
          )}

          {!pushSupported && (
            <div className="flex items-center gap-1.5 text-xs text-brown-tertiary">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{t('reminders.pushUnsupported')}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
