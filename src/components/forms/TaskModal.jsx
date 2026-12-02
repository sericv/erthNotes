import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Calendar, Clock, Tag } from '../common/Icons';
import ReminderPicker from '../common/ReminderPicker';

export default function TaskModal() {
  const {
    modalState,
    closeModal,
    addTask,
    updateTask,
    reminders,
    saveReminder,
    cancelReminder,
    enablePush,
    t,
  } = useAthar();

  const isOpen = modalState.type === 'task';
  const editingTask = modalState.editingItem;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [bucket, setBucket] = useState('today');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [notes, setNotes] = useState('');
  const [reminderData, setReminderData] = useState(null);
  const [existingReminderId, setExistingReminderId] = useState(null);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setCategory(editingTask.category || '');
      setPriority(editingTask.priority || 'medium');
      setBucket(editingTask.bucket || 'today');
      setNotes(editingTask.notes || '');

      if (editingTask.dueDate) {
        const parts = editingTask.dueDate.split('T');
        setDueDate(parts[0] || '');
        setDueTime(parts[1]?.slice(0, 5) || '');
      } else {
        setDueDate('');
        setDueTime('');
      }

      // Check existing scheduled reminder for this task
      const foundReminder = reminders?.find(
        (r) => r.targetId === editingTask.id && r.status === 'scheduled'
      );
      if (foundReminder) {
        setExistingReminderId(foundReminder.id);
        setReminderData({
          id: foundReminder.id,
          dueAt: foundReminder.dueAt,
          preset: foundReminder.preset || 'custom',
          scope: foundReminder.scope || 'personal',
        });
      } else if (editingTask.reminderAt) {
        setExistingReminderId(null);
        setReminderData({
          dueAt: editingTask.reminderAt,
          preset: 'custom',
          scope: 'personal',
        });
      } else {
        setExistingReminderId(null);
        setReminderData(null);
      }
    } else {
      setTitle('');
      setCategory('');
      setPriority('medium');
      setBucket('today');
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('18:00');
      setNotes('');
      setExistingReminderId(null);
      setReminderData(null);
    }
  }, [editingTask, isOpen, reminders]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    let combinedDueDate = null;
    if (bucket !== 'someday' && dueDate) {
      combinedDueDate = dueTime ? `${dueDate}T${dueTime}:00` : `${dueDate}T23:59:59`;
    }

    const payload = {
      title: title.trim(),
      category: category.trim() || t('common.general'),
      priority,
      bucket,
      dueDate: combinedDueDate,
      dueTime: dueTime || null,
      notes: notes.trim(),
      description: notes.trim(),
      reminderAt: reminderData?.dueAt || null,
    };

    let targetTaskId = editingTask ? editingTask.id : null;

    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      const created = await addTask(payload);
      if (created && created.id) {
        targetTaskId = created.id;
      }
    }

    // Process reminder
    if (reminderData && reminderData.dueAt && targetTaskId) {
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
          await enablePush().catch(() => null);
        }
        await saveReminder({
          id: existingReminderId || undefined,
          targetType: 'task',
          targetId: targetTaskId,
          title: `${t('tasks.title')}: ${title.trim()}`,
          body: notes.trim() || t('tasks.subtitle'),
          dueAt: reminderData.dueAt,
          preset: reminderData.preset || 'custom',
          scope: 'personal',
        });
      } catch (err) {
        console.warn('Could not save reminder for task:', err);
      }
    } else if (!reminderData && existingReminderId) {
      await cancelReminder(existingReminderId).catch(() => null);
    }

    closeModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={editingTask ? t('tasks.modal.editTitle') : t('tasks.modal.newTitle')}
      subtitle={t('tasks.subtitle')}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('tasks.modal.titleLabel')} *
          </label>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('tasks.modal.titlePlaceholder')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-sm focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Bucket (Time section) */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('common.date')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'today', label: t('common.today') },
              { id: 'upcoming', label: t('tasks.filterUpcoming') },
              { id: 'someday', label: t('tasks.noDueDate') },
            ].map((b) => (
              <button
                type="button"
                key={b.id}
                onClick={() => setBucket(b.id)}
                className={`py-2 text-xs rounded-xl border text-center transition-all ${
                  bucket === b.id
                    ? 'border-accent bg-accent-soft text-accent font-medium'
                    : 'border-sand-200 hover:border-sand-300 text-brown-muted'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Time if not someday */}
        {bucket !== 'someday' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-brown-muted mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{t('tasks.modal.dueDateLabel')}</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brown-muted mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{t('tasks.modal.dueTimeLabel')}</span>
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        )}

        {/* Priority & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              {t('tasks.modal.priorityLabel')}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'low', label: t('common.lowPriority') },
                { id: 'medium', label: t('common.mediumPriority') },
                { id: 'high', label: t('common.highPriority') },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setPriority(p.id)}
                  className={`py-1.5 text-xs rounded-lg border text-center transition-all ${
                    priority === p.id
                      ? 'border-brown-deep bg-sand-100 text-brown-deep font-medium'
                      : 'border-sand-200 text-brown-muted'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              {t('tasks.modal.categoryLabel')}
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t('tasks.modal.categoryPlaceholder')}
              className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Linked notes */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('tasks.modal.descLabel')}
          </label>
          <textarea
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('tasks.modal.descPlaceholder')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-xs focus:outline-none focus:border-accent transition-colors resize-none"
          />
        </div>

        {/* Reminder Section */}
        <ReminderPicker value={reminderData} onChange={setReminderData} />

        {/* Actions */}
        <div className="pt-4 flex items-center justify-end gap-2 border-t border-sand-100">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl text-xs font-medium text-brown-muted hover:bg-sand-100 transition-colors"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-medium bg-accent hover:bg-accent-hover text-white transition-all shadow-soft"
          >
            {editingTask ? t('tasks.modal.submitSave') : t('tasks.modal.submitCreate')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
