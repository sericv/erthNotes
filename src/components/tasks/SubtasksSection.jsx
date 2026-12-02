import React, { useState, useMemo } from 'react';
import {
  Plus,
  Check,
  Edit3,
  Trash2,
  Calendar,
  User,
  GripVertical,
  ChevronDown,
  X,
  ListTodo,
  Layers,
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import {
  getSubtasksForParent,
  getParentProgress,
  isTaskCompleted,
} from '../../utils/taskHierarchy';

const EMPTY_FORM = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
  status: 'todo',
  assignee: '',
  notes: '',
};

export default function SubtasksSection({ parentTask }) {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    reorderSubtasks,
    canEditTask,
    openDetail,
    t,
    dir,
  } = useAthar();

  const subtasks = useMemo(
    () => getSubtasksForParent(tasks, parentTask.id),
    [tasks, parentTask.id]
  );
  const progress = useMemo(
    () => getParentProgress(tasks, parentTask.id),
    [tasks, parentTask.id]
  );

  const editable = canEditTask(parentTask);

  // Add subtask inline form state
  const [isAdding, setIsAdding] = useState(false);
  const [showAddDetails, setShowAddDetails] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Drag & Drop reordering state
  const [draggedSubId, setDraggedSubId] = useState(null);
  const [dragOverSubId, setDragOverSubId] = useState(null);

  const priorityMeta = {
    high: { label: t('common.highPriority'), cls: 'bg-accent-soft text-accent' },
    medium: { label: t('common.mediumPriority'), cls: 'bg-sand-100 text-brown-deep' },
    low: { label: t('common.lowPriority'), cls: 'bg-sand-100/70 text-brown-muted' },
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!addForm.title.trim() || isSubmitting || !editable) return;
    setIsSubmitting(true);
    try {
      const combinedNotes = [addForm.description.trim(), addForm.notes.trim()]
        .filter(Boolean)
        .join('\n\n');

      await addTask({
        title: addForm.title.trim(),
        description: addForm.description.trim() || addForm.notes.trim(),
        notes: combinedNotes,
        dueDate: addForm.dueDate ? `${addForm.dueDate}T23:59:59` : null,
        priority: addForm.priority,
        status: addForm.status,
        completed: addForm.status === 'completed',
        assignee: addForm.assignee.trim() || null,
        category: parentTask.category || t('common.general'),
        bucket: addForm.dueDate ? 'today' : 'someday',
        taskType: 'subtask',
        parentId: parentTask.id,
        workspaceId: parentTask.workspaceId || null,
      });

      // Reset form but keep add panel open so user can add multiple subtasks sequentially
      setAddForm(EMPTY_FORM);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (sub) => {
    setEditingId(sub.id);
    setConfirmDeleteId(null);
    setEditForm({
      title: sub.title || '',
      description: sub.description || '',
      dueDate: sub.dueDate ? sub.dueDate.split('T')[0] : '',
      priority: sub.priority || 'medium',
      status: isTaskCompleted(sub)
        ? 'completed'
        : sub.status === 'in_progress'
        ? 'in_progress'
        : 'todo',
      assignee: sub.assignee || '',
      notes: sub.notes && sub.notes !== sub.description ? sub.notes : '',
    });
  };

  const handleSaveEdit = async (e, subId) => {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    const isCompleted = editForm.status === 'completed';
    const combinedNotes = editForm.notes.trim() || editForm.description.trim();
    await updateTask(subId, {
      title: editForm.title.trim(),
      description: editForm.description.trim() || combinedNotes,
      notes: combinedNotes,
      dueDate: editForm.dueDate ? `${editForm.dueDate}T23:59:59` : null,
      priority: editForm.priority,
      status: editForm.status,
      completed: isCompleted,
      completedAt: isCompleted ? new Date().toISOString() : null,
      assignee: editForm.assignee.trim() || null,
    });
    setEditingId(null);
  };

  // Drag & Drop handlers for reordering subtasks
  const handleDragStart = (e, subId) => {
    setDraggedSubId(subId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', subId);
  };

  const handleDragOver = (e, targetSubId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSubId !== targetSubId) {
      setDragOverSubId(targetSubId);
    }
  };

  const handleDrop = async (e, targetSubId) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain') || draggedSubId;
    setDraggedSubId(null);
    setDragOverSubId(null);
    if (!sourceId || sourceId === targetSubId) return;

    const currentIds = subtasks.map((s) => s.id);
    const fromIdx = currentIds.indexOf(sourceId);
    const toIdx = currentIds.indexOf(targetSubId);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...currentIds];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    await reorderSubtasks(parentTask.id, reordered);
  };

  return (
    <div className="pt-5 border-t border-sand-200/70 space-y-4" dir={dir}>
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-accent-soft text-accent">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-medium text-sm sm:text-base text-brown-deep flex items-center gap-2">
              <span>{t('tasks.subtasks.sectionTitle')}</span>
              {progress.hasSubtasks && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                  {progress.completed}/{progress.total}
                </span>
              )}
            </h3>
          </div>
        </div>

        {editable && (
          <button
            type="button"
            onClick={() => {
              setIsAdding((prev) => !prev);
              setEditingId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              isAdding
                ? 'bg-sand-100 text-brown-deep border border-sand-200'
                : 'bg-accent-soft text-accent hover:bg-accent hover:text-white border border-accent/20'
            }`}
          >
            {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isAdding ? t('common.close') : t('tasks.subtasks.addButton')}</span>
          </button>
        )}
      </div>

      {/* Progress Bar (Only displayed when at least 1 subtask exists) */}
      {progress.hasSubtasks && (
        <div className="p-3.5 rounded-2xl bg-sand-50/80 border border-sand-200/70 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-brown-muted font-medium">
              {t('tasks.subtasks.progressLabel')}
            </span>
            <span className="text-brown-deep font-medium">
              {t('tasks.subtasks.progressSummary', {
                completed: progress.completed,
                total: progress.total,
                percent: progress.percentage,
              })}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-sand-200/80 overflow-hidden">
            <div
              style={{ width: `${progress.percentage}%` }}
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                progress.percentage === 100 ? 'bg-sage' : 'bg-accent'
              }`}
            />
          </div>
        </div>
      )}

      {/* Inline Sequential Add Form */}
      {isAdding && editable && (
        <form
          onSubmit={handleAddSubtask}
          className="p-3.5 sm:p-4 rounded-2xl bg-canvas-subtle/80 border border-sand-200 space-y-3 animate-fade-in"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              required
              value={addForm.title}
              onChange={(e) => setAddForm((f) => ({ ...f, title: e.target.value }))}
              placeholder={t('tasks.subtasks.addQuickPlaceholder')}
              className="flex-1 px-3 py-2 rounded-xl border border-sand-200 bg-canvas-elevated text-brown-deep placeholder:text-sand-400 text-xs sm:text-sm focus:outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={!addForm.title.trim() || isSubmitting}
              className="px-3.5 py-2 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-xs font-medium transition-colors shrink-0"
            >
              {t('common.add')}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-brown-muted font-light">
              {t('tasks.subtasks.addAnotherHint')}
            </span>
            <button
              type="button"
              onClick={() => setShowAddDetails((prev) => !prev)}
              className="inline-flex items-center gap-1 text-accent hover:underline font-medium shrink-0"
            >
              <span>
                {showAddDetails ? t('tasks.subtasks.hideDetails') : t('tasks.subtasks.moreDetails')}
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${showAddDetails ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showAddDetails && (
            <div className="pt-2 border-t border-sand-200/70 space-y-2.5 animate-fade-in">
              <textarea
                rows="2"
                value={addForm.description}
                onChange={(e) => setAddForm((f) => ({ ...f, description: e.target.value }))}
                placeholder={t('tasks.modal.descPlaceholder')}
                className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-canvas-elevated text-brown-deep placeholder:text-sand-400 text-xs focus:outline-none focus:border-accent resize-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-brown-muted mb-1">
                    {t('tasks.modal.dueDateLabel')}
                  </label>
                  <input
                    type="date"
                    value={addForm.dueDate}
                    onChange={(e) => setAddForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-brown-muted mb-1">
                    {t('tasks.modal.priorityLabel')}
                  </label>
                  <select
                    value={addForm.priority}
                    onChange={(e) => setAddForm((f) => ({ ...f, priority: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  >
                    <option value="low">{t('common.lowPriority')}</option>
                    <option value="medium">{t('common.mediumPriority')}</option>
                    <option value="high">{t('common.highPriority')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-brown-muted mb-1">
                    {t('tasks.modal.statusLabel')}
                  </label>
                  <select
                    value={addForm.status}
                    onChange={(e) => setAddForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  >
                    <option value="todo">{t('tasks.columns.pending')}</option>
                    <option value="in_progress">{t('tasks.columns.inProgress')}</option>
                    <option value="completed">{t('tasks.columns.completed')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-brown-muted mb-1">
                    {t('tasks.modal.assigneeLabel')}
                  </label>
                  <input
                    type="text"
                    value={addForm.assignee}
                    onChange={(e) => setAddForm((f) => ({ ...f, assignee: e.target.value }))}
                    placeholder={t('tasks.modal.assigneePlaceholder')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-brown-muted mb-1">
                    {t('tasks.subtasks.notesLabel')}
                  </label>
                  <input
                    type="text"
                    value={addForm.notes}
                    onChange={(e) => setAddForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder={t('tasks.subtasks.notesPlaceholder')}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>
          )}
        </form>
      )}

      {/* Subtasks List or Empty State */}
      {subtasks.length === 0 ? (
        <div className="py-6 px-4 rounded-2xl border border-dashed border-sand-200 text-center space-y-1">
          <ListTodo className="w-6 h-6 text-sand-400 mx-auto mb-1.5" />
          <p className="text-xs font-medium text-brown-deep">
            {t('tasks.subtasks.emptyParent')}
          </p>
          <p className="text-[11px] text-brown-muted font-light">
            {t('tasks.subtasks.emptyParentHint')}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {subtasks.map((sub) => {
            const subDone = isTaskCompleted(sub);
            const subEditable = canEditTask(sub);
            const isEditing = editingId === sub.id;
            const isConfirmingDelete = confirmDeleteId === sub.id;
            const pInfo = priorityMeta[sub.priority] || priorityMeta.medium;

            if (isEditing) {
              return (
                <form
                  key={sub.id}
                  onSubmit={(e) => handleSaveEdit(e, sub.id)}
                  className="p-3.5 rounded-2xl border border-accent/40 bg-canvas-subtle space-y-2.5 animate-fade-in"
                >
                  <input
                    type="text"
                    required
                    autoFocus
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs sm:text-sm focus:outline-none focus:border-accent"
                  />
                  <textarea
                    rows="2"
                    value={editForm.description}
                    onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder={t('tasks.modal.descPlaceholder')}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent resize-none"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="date"
                      value={editForm.dueDate}
                      onChange={(e) => setEditForm((f) => ({ ...f, dueDate: e.target.value }))}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    />
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm((f) => ({ ...f, priority: e.target.value }))}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    >
                      <option value="low">{t('common.lowPriority')}</option>
                      <option value="medium">{t('common.mediumPriority')}</option>
                      <option value="high">{t('common.highPriority')}</option>
                    </select>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    >
                      <option value="todo">{t('tasks.columns.pending')}</option>
                      <option value="in_progress">{t('tasks.columns.inProgress')}</option>
                      <option value="completed">{t('tasks.columns.completed')}</option>
                    </select>
                    <input
                      type="text"
                      value={editForm.assignee}
                      onChange={(e) => setEditForm((f) => ({ ...f, assignee: e.target.value }))}
                      placeholder={t('tasks.modal.assigneePlaceholder')}
                      className="px-2 py-1.5 rounded-lg border border-sand-200 bg-canvas-elevated text-brown-deep text-xs focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1 rounded-lg text-xs text-brown-muted hover:bg-sand-100"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover"
                    >
                      {t('tasks.subtasks.saveSubtask')}
                    </button>
                  </div>
                </form>
              );
            }

            return (
              <div
                key={sub.id}
                draggable={subEditable}
                onDragStart={(e) => subEditable && handleDragStart(e, sub.id)}
                onDragOver={(e) => subEditable && handleDragOver(e, sub.id)}
                onDragLeave={() => dragOverSubId === sub.id && setDragOverSubId(null)}
                onDrop={(e) => subEditable && handleDrop(e, sub.id)}
                onDragEnd={() => {
                  setDraggedSubId(null);
                  setDragOverSubId(null);
                }}
                className={`group flex items-start gap-2.5 p-3 rounded-xl border transition-all ${
                  draggedSubId === sub.id
                    ? 'opacity-40 border-accent/40'
                    : dragOverSubId === sub.id
                    ? 'border-accent bg-accent-soft/30'
                    : subDone
                    ? 'bg-sand-50/50 border-sand-200/60'
                    : 'bg-canvas-elevated border-sand-200/80 hover:border-sand-300'
                }`}
              >
                {/* Drag Handle */}
                {subEditable && subtasks.length > 1 && (
                  <span
                    className="mt-0.5 text-sand-300 group-hover:text-sand-500 cursor-grab shrink-0"
                    title={t('tasks.subtasks.reorderHint')}
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                )}

                {/* Completion Checkbox */}
                <button
                  type="button"
                  disabled={!subEditable}
                  onClick={() => toggleTaskComplete(sub.id)}
                  className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                    subDone
                      ? 'bg-sage border-sage text-white'
                      : 'border-sand-400 hover:border-accent bg-canvas-elevated'
                  }`}
                  title={subDone ? t('tasks.reopenTask') : t('tasks.completeTask')}
                >
                  {subDone && <Check className="w-3 h-3 stroke-[2.6]" />}
                </button>

                {/* Subtask Body */}
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => openDetail(sub, 'task')}
                    className={`text-xs sm:text-sm font-medium leading-snug block text-start hover:text-accent transition-colors ${
                      subDone ? 'line-through text-brown-muted' : 'text-brown-deep'
                    }`}
                  >
                    {sub.title}
                  </button>

                  {(sub.description || sub.notes) && (
                    <p className="text-[11px] text-brown-muted font-light line-clamp-1 mt-0.5">
                      {sub.description || sub.notes}
                    </p>
                  )}

                  {/* Meta pills: Priority, Assignee, Due Date */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${pInfo.cls}`}>
                      {pInfo.label}
                    </span>

                    {sub.assignee && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                        <User className="w-2.5 h-2.5 text-sand-500" />
                        <span>{sub.assignee}</span>
                      </span>
                    )}

                    {sub.dueDate && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                        <Calendar className="w-2.5 h-2.5 text-sand-500" />
                        <span>{sub.dueDate.split('T')[0]}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions: Edit / Delete */}
                {subEditable && (
                  <div className="flex items-center gap-1 shrink-0">
                    {!isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(sub)}
                          className="p-1.5 rounded-lg text-sand-400 hover:text-brown-deep hover:bg-sand-100 transition-colors"
                          title={t('tasks.subtasks.editSubtask')}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(sub.id)}
                          className="p-1.5 rounded-lg text-sand-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title={t('tasks.subtasks.deleteSubtask')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-1 animate-fade-in">
                        <button
                          type="button"
                          onClick={() => {
                            deleteTask(sub.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[10px] font-medium hover:bg-red-700"
                        >
                          {t('common.yes')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-0.5 rounded-lg border border-sand-200 text-[10px] text-brown-muted hover:bg-sand-100"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
