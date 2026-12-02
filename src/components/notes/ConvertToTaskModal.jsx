import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  Check,
  FileText,
  Clock,
  AlertCircle,
  CheckSquare
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import confetti from 'canvas-confetti';

export default function ConvertToTaskModal({ isOpen, onClose, note, onSuccess }) {
  const { convertNoteToTask, t, dir, isRTL } = useAthar();

  const [taskTitle, setTaskTitle] = useState('');
  const [taskStatus, setTaskStatus] = useState('pending'); // 'pending' | 'completed'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Prefill title whenever a note is opened
  useEffect(() => {
    if (note && isOpen) {
      const defaultTitle =
        note.title && note.title.trim()
          ? note.title.trim()
          : note.content && note.content.trim()
          ? note.content.trim().split('\n')[0].trim()
          : '';
      setTaskTitle(defaultTitle);
      setTaskStatus('pending');
      setError('');
      setLoading(false);
    }
  }, [note, isOpen]);

  // Handle ESC key and prevent body scroll when open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, loading]);

  if (!isOpen || !note) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!taskTitle.trim()) {
      setError(t('notes.convertModal.errorTitleRequired'));
      return;
    }

    try {
      setLoading(true);
      setError('');

      const createdTask = await convertNoteToTask(note, {
        title: taskTitle.trim(),
        status: taskStatus,
      });

      if (taskStatus === 'completed') {
        try {
          confetti({
            particleCount: 28,
            spread: 50,
            origin: { y: 0.7 },
            colors: ['#A3684E', '#C7B5A0', '#6E8270', '#FAF8F5'],
          });
        } catch {}
      }

      if (onSuccess) {
        onSuccess(t('notes.convertModal.successMessage'), createdTask);
      }
      onClose();
    } catch (err) {
      console.error('Error converting note to task:', err);
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      dir={dir}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-sand-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={loading ? undefined : onClose}
      />

      {/* Modal Dialog Card */}
      <div
        className="relative w-full max-w-lg bg-canvas-elevated rounded-sheet border border-sand-200 shadow-editorial z-10 my-auto overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Top Accent Bar */}
        <div className="h-1 bg-gradient-to-r from-sand-200 via-accent/40 to-sand-200" />

        {/* Modal Header */}
        <div className="px-6 py-4 sm:px-7 sm:py-5 flex items-center justify-between border-b border-sand-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <CheckSquare className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-display font-medium text-base text-brown-deep">
                {t('notes.convertModal.title')}
              </h3>
              <p className="text-xs text-brown-muted font-light mt-0.5">
                {t('notes.convertModal.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors disabled:opacity-50"
            title={t('common.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4 sm:space-y-5">
          {/* Task Title Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-brown-deep">
              {t('notes.convertModal.taskTitleLabel')}
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => {
                setTaskTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={t('notes.convertModal.taskTitlePlaceholder')}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-xl bg-sand-50/70 border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent font-sans transition-colors disabled:opacity-60"
              autoFocus
            />
            <p className="text-[11px] text-brown-muted font-light">
              {t('notes.convertModal.taskTitleHint')}
            </p>
          </div>

          {/* Task Status Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-brown-deep">
              {t('notes.convertModal.statusSectionLabel')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Pending */}
              <button
                type="button"
                onClick={() => setTaskStatus('pending')}
                disabled={loading}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 cursor-pointer select-none ${
                  isRTL ? 'text-right' : 'text-left'
                } ${
                  taskStatus === 'pending'
                    ? 'border-accent bg-accent/5 ring-1 ring-accent/20 shadow-soft-sm'
                    : 'border-sand-200/80 bg-canvas hover:border-sand-300 hover:bg-sand-50/50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs sm:text-sm font-medium text-brown-deep flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent shrink-0" />
                    <span>{t('notes.convertModal.pendingOptionTitle')}</span>
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      taskStatus === 'pending'
                        ? 'border-accent bg-accent text-white'
                        : 'border-sand-300 bg-white'
                    }`}
                  >
                    {taskStatus === 'pending' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </div>
                <p className="text-[11px] text-brown-muted leading-relaxed font-light">
                  {t('notes.convertModal.pendingOptionDesc')}
                </p>
              </button>

              {/* Option 2: Completed */}
              <button
                type="button"
                onClick={() => setTaskStatus('completed')}
                disabled={loading}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 cursor-pointer select-none ${
                  isRTL ? 'text-right' : 'text-left'
                } ${
                  taskStatus === 'completed'
                    ? 'border-sage bg-sage-soft/30 ring-1 ring-sage/30 shadow-soft-sm'
                    : 'border-sand-200/80 bg-canvas hover:border-sand-300 hover:bg-sand-50/50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs sm:text-sm font-medium text-brown-deep flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                    <span>{t('notes.convertModal.completedOptionTitle')}</span>
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      taskStatus === 'completed'
                        ? 'border-sage bg-sage text-white'
                        : 'border-sand-300 bg-white'
                    }`}
                  >
                    {taskStatus === 'completed' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </div>
                <p className="text-[11px] text-brown-muted leading-relaxed font-light">
                  {t('notes.convertModal.completedOptionDesc')}
                </p>
              </button>
            </div>
          </div>

          {/* Calm Assurance Note */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-canvas-subtle border border-sand-200/70 text-xs text-brown-muted space-y-1">
            <div className="flex items-center gap-2 font-medium text-brown-deep text-xs">
              <FileText className="w-4 h-4 text-accent shrink-0" />
              <span>{t('notes.convertModal.assuranceTitle')}</span>
            </div>
            <p className={`text-[11px] leading-relaxed font-light text-brown-muted ${isRTL ? 'pr-6' : 'pl-6'}`}>
              {t('notes.convertModal.assuranceDesc')}
            </p>
          </div>

          {error && (
            <p className="text-xs text-red-600 flex items-center gap-1.5 font-medium animate-fade-in">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {/* Action Buttons */}
          <div className="pt-3 sm:pt-4 flex items-center justify-end gap-3 border-t border-sand-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-sand-200 text-xs sm:text-sm font-medium text-brown-muted hover:bg-sand-100 hover:text-brown-deep transition-colors disabled:opacity-50"
            >
              {t('common.cancel')}
            </button>

            <button
              type="submit"
              disabled={loading || !taskTitle.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft disabled:opacity-50 active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>
                {loading
                  ? t('notes.convertModal.convertingButton')
                  : t('notes.convertModal.confirmButton')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
