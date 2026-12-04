import React, { useState, useEffect, useMemo } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import {
  Calendar,
  Clock,
  Layers,
  CheckSquare,
  Plus,
  Trash2,
  ChevronDown,
  User,
} from '../common/Icons';
import ReminderPicker from '../common/ReminderPicker';
import { isParentTask, isSubtask, getSubtasksForParent } from '../../utils/taskHierarchy';
import { getLocalDateKey } from '../../utils/dateUtils';

const EMPTY_SUBTASK_DRAFT = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
  status: 'todo',
  assignee: '',
  notes: '',
};

export default function TaskModal() {
  const {
    modalState,
    closeModal,
    addTask,
    updateTask,
    tasks,
    reminders,
    saveReminder,
    cancelReminder,
    enablePush,
    t,
  } = useAthar();

  const isOpen = modalState.type === 'task';
  const modalItem = modalState.editingItem;
  const isEditing = Boolean(modalItem && modalItem.id);
  const editingTask = isEditing ? modalItem : null;

  const [taskType, setTaskType] = useState('regular'); // 'regular' | 'parent'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [bucket, setBucket] = useState('today');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [notes, setNotes] = useState('');
  const [assignee, setAssignee] = useState('');
  const [reminderData, setReminderData] = useState(null);
  const [existingReminderId, setExistingReminderId] = useState(null);

  // Inline sequential subtasks builder (when creating a new parent task)
  const [initialSubtasks, setInitialSubtasks] = useState([]);
  const [subDraft, setSubDraft] = useState(EMPTY_SUBTASK_DRAFT);
  const [showSubDraftDetails, setShowSubDraftDetails] = useState(false);

  const editingIsSubtask = useMemo(() => isSubtask(editingTask), [editingTask]);
  const editingHasChildren = useMemo(() => {
    if (!editingTask) return false;
    return getSubtasksForParent(tasks, editingTask.id).length > 0;
  }, [editingTask, tasks]);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTaskType(isParentTask(editingTask) ? 'parent' : 'regular');
      setTitle(editingTask.title || '');
      setCategory(editingTask.category || '');
      setPriority(editingTask.priority || 'medium');
      setBucket(editingTask.bucket || 'today');
      setNotes(editingTask.notes || editingTask.description || '');
      setAssignee(editingTask.assignee || '');
      setInitialSubtasks([]);
      setSubDraft(EMPTY_SUBTASK_DRAFT);
      setShowSubDraftDetails(false);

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
      setTaskType(modalItem?.taskType === 'parent' ? 'parent' : 'regular');
      setTitle('');
      setCategory('');
      setPriority('medium');
      setBucket('today');
      setDueDate(getLocalDateKey(new Date()));
      setDueTime('18:00');
      setNotes('');
      setAssignee('');
      setExistingReminderId(null);
      setReminderData(null);
      setInitialSubtasks([]);
      setSubDraft(EMPTY_SUBTASK_DRAFT);
      setShowSubDraftDetails(false);
    }
  }, [editingTask, modalItem, isOpen, reminders]);

  if (!isOpen) return null;

  const handleQueueSubtask = () => {
    if (!subDraft.title.trim()) return;
    setInitialSubtasks((prev) => [
      ...prev,
      {
        ...subDraft,
        tempId: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: subDraft.title.trim(),
        dueDate: subDraft.dueDate ? `${subDraft.dueDate}T23:59:59` : null,
      },
    ]);
    setSubDraft(EMPTY_SUBTASK_DRAFT);
  };

  const handleRemoveQueuedSubtask = (tempId) => {
    setInitialSubtasks((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    let combinedDueDate = null;
    if (bucket !== 'someday' && dueDate) {
      combinedDueDate = dueTime ? `${dueDate}T${dueTime}:00` : `${dueDate}T23:59:59`;
    }

    // If user typed a subtask title in the draft box without clicking Add, include it automatically
    const finalInitialSubtasks = [...initialSubtasks];
    if (!editingTask && taskType === 'parent' && subDraft.title.trim()) {
      finalInitialSubtasks.push({
        ...subDraft,
        title: subDraft.title.trim(),
        dueDate: subDraft.dueDate ? `${subDraft.dueDate}T23:59:59` : null,
      });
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
      assignee: assignee.trim() || null,
      reminderAt: reminderData?.dueAt || null,
      ...(!editingIsSubtask ? { taskType } : {}),
      ...(!editingTask && modalItem?.status ? { status: modalItem.status } : {}),
      ...(!editingTask && modalItem?.completed !== undefined ? { completed: modalItem.completed } : {}),
      ...(!editingTask && taskType === 'parent' && finalInitialSubtasks.length > 0
        ? { initialSubtasks: finalInitialSubtasks }
        : {}),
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

  const canSwitchTaskType = !editingIsSubtask && !editingHasChildren;

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={editingTask ? t('tasks.modal.editTitle') : t('tasks.modal.newTitle')}
      subtitle={t('tasks.subtitle')}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Task Type Selector (Regular vs Parent) */}
        {canSwitchTaskType && (
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              {t('tasks.modal.taskTypeLabel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTaskType('regular')}
                className={`p-2.5 rounded-xl border text-start transition-all flex items-start gap-2.5 ${
                  taskType === 'regular'
                    ? 'border-accent bg-accent-soft/70 text-brown-deep shadow-soft-sm'
                    : 'border-sand-200 hover:border-sand-300 text-brown-muted'
                }`}
              >
                <CheckSquare
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    taskType === 'regular' ? 'text-accent' : 'text-sand-400'
                  }`}
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-brown-deep">
                    {t('tasks.modal.regularTask')}
                  </span>
                  <span className="block text-[10px] text-brown-muted font-light mt-0.5">
                    {t('tasks.modal.regularTaskDesc')}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTaskType('parent')}
                className={`p-2.5 rounded-xl border text-start transition-all flex items-start gap-2.5 ${
                  taskType === 'parent'
                    ? 'border-accent bg-accent-soft/70 text-brown-deep shadow-soft-sm'
                    : 'border-sand-200 hover:border-sand-300 text-brown-muted'
                }`}
              >
                <Layers
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    taskType === 'parent' ? 'text-accent' : 'text-sand-400'
                  }`}
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-brown-deep">
                    {t('tasks.modal.parentTask')}
                  </span>
                  <span className="block text-[10px] text-brown-muted font-light mt-0.5">
                    {t('tasks.modal.parentTaskDesc')}
                  </span>
                </div>
              </button>
            </div>
          </div>
        )}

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

        {/* Optional Assignee */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5 flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-sand-500" />
            <span>{t('tasks.modal.assigneeLabel')}</span>
          </label>
          <input
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder={t('tasks.modal.assigneePlaceholder')}
            className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
          />
        </div>

        {/* Linked notes / description */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('tasks.modal.descLabel')}
          </label>
          <textarea
            rows="2"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('tasks.modal.descPlaceholder')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-xs focus:outline-none focus:border-accent transition-colors resize-none"
          />
        </div>

        {/* Initial Subtasks Builder (when creating a new Parent Task) */}
        {!editingTask && taskType === 'parent' && (
          <div className="p-3.5 rounded-2xl bg-sand-50/70 border border-sand-200/80 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-medium text-brown-deep flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-accent" />
                  <span>{t('tasks.modal.initialSubtasksTitle')}</span>
                  {initialSubtasks.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-accent-soft text-accent font-mono text-[10px]">
                      {initialSubtasks.length}
                    </span>
                  )}
                </h4>
                <p className="text-[10px] text-brown-muted font-light mt-0.5">
                  {t('tasks.modal.initialSubtasksHint')}
                </p>
              </div>
            </div>

            {/* Queued Subtasks List */}
            {initialSubtasks.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {initialSubtasks.map((sub, idx) => (
                  <div
                    key={sub.tempId}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-canvas-elevated border border-sand-200/70 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono text-sand-400">{idx + 1}.</span>
                      <span className="text-brown-deep truncate">{sub.title}</span>
                      {sub.assignee && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sand-100 text-brown-muted shrink-0">
                          {sub.assignee}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveQueuedSubtask(sub.tempId)}
                      className="p-1 text-sand-400 hover:text-red-600 rounded transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Subtask Draft Input */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={subDraft.title}
                  onChange={(e) => setSubDraft((d) => ({ ...d, title: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQueueSubtask();
                    }
                  }}
                  placeholder={t('tasks.subtasks.addQuickPlaceholder')}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-sand-200 bg-canvas-elevated text-brown-deep placeholder:text-sand-400 text-xs focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleQueueSubtask}
                  disabled={!subDraft.title.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent-soft text-accent hover:bg-accent hover:text-white disabled:opacity-40 text-xs font-medium transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('common.add')}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSubDraftDetails((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
              >
                <span>
                  {showSubDraftDetails
                    ? t('tasks.subtasks.hideDetails')
                    : t('tasks.subtasks.moreDetails')}
                </span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${showSubDraftDetails ? 'rotate-180' : ''}`}
                />
              </button>

              {showSubDraftDetails && (
                <div className="pt-2 border-t border-sand-200/60 space-y-2 animate-fade-in">
                  <input
                    type="text"
                    value={subDraft.description}
                    onChange={(e) => setSubDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder={t('tasks.modal.descPlaceholder')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <input
                      type="date"
                      value={subDraft.dueDate}
                      onChange={(e) => setSubDraft((d) => ({ ...d, dueDate: e.target.value }))}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    />
                    <select
                      value={subDraft.priority}
                      onChange={(e) => setSubDraft((d) => ({ ...d, priority: e.target.value }))}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    >
                      <option value="low">{t('common.lowPriority')}</option>
                      <option value="medium">{t('common.mediumPriority')}</option>
                      <option value="high">{t('common.highPriority')}</option>
                    </select>
                    <input
                      type="text"
                      value={subDraft.assignee}
                      onChange={(e) => setSubDraft((d) => ({ ...d, assignee: e.target.value }))}
                      placeholder={t('tasks.modal.assigneePlaceholder')}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent col-span-2 sm:col-span-1"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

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
