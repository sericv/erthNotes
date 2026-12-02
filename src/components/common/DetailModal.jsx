import React, { useState } from 'react';
import {
  X,
  Calendar,
  Tag,
  Clock,
  Edit3,
  Trash2,
  CheckCircle2,
  Check,
  RotateCcw,
  AlertCircle,
  CheckSquare,
  Layers,
  User,
  ArrowLeft,
} from './Icons';
import { useAthar } from '../../context/AtharContext';
import TaskStickyNotes from '../tasks/TaskStickyNotes';
import SubtasksSection from '../tasks/SubtasksSection';
import ConvertToTaskModal from '../notes/ConvertToTaskModal';
import { normalizeNoteColor, DEFAULT_NOTE_COLOR } from '../../data/noteColors';
import {
  isParentTask,
  isSubtask,
  getParentTask,
  getSubtasksForParent,
  canManuallyCompleteTask,
} from '../../utils/taskHierarchy';

export default function DetailModal() {
  const {
    modalState,
    closeModal,
    openModal,
    openDetail,
    deleteTask,
    deleteNote,
    toggleTaskComplete,
    canEditTask,
    tasks,
    notes,
    t,
    formatDate,
    dir,
    isRTL,
  } = useAthar();

  const { detailItem } = modalState;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(null);

  if (modalState.type !== 'detail' || !detailItem) return null;

  const isTask = detailItem.priority !== undefined || detailItem.itemType === 'task';
  const isNote = detailItem.type !== undefined || detailItem.itemType === 'note';

  // Live item from state so updates immediately reflect
  const currentItem = isTask
    ? tasks.find((t) => t.id === detailItem.id) || detailItem
    : notes.find((n) => n.id === detailItem.id) || detailItem;

  const isConvertedNote =
    isNote &&
    tasks.some((t) => t.sourceNoteId === currentItem.id || t.id === currentItem.convertedTaskId);
  const noteConvertedTask =
    isNote &&
    tasks.find((t) => t.sourceNoteId === currentItem.id || t.id === currentItem.convertedTaskId);

  const handleDelete = () => {
    if (isTask) deleteTask(currentItem.id);
    else if (isNote) deleteNote(currentItem.id);
    closeModal();
  };

  const handleEdit = () => {
    const itemToEdit = { ...currentItem };
    closeModal();
    if (isTask) openModal('task', itemToEdit);
    else if (isNote) openModal('note', itemToEdit);
  };

  const priorityLabels = {
    high: { text: t('common.highPriority'), color: 'bg-accent-soft text-accent' },
    medium: { text: t('common.mediumPriority'), color: 'bg-sand-100 text-brown-deep' },
    low: { text: t('common.lowPriority'), color: 'bg-sand-100/70 text-brown-muted' },
  };

  const isDone = currentItem.completed || currentItem.status === 'completed';
  const itemIsParent = isTask && isParentTask(currentItem);
  const itemIsSubtask = isTask && isSubtask(currentItem);
  const linkedParent = itemIsSubtask ? getParentTask(tasks, currentItem) : null;
  const childSubtasks = itemIsParent ? getSubtasksForParent(tasks, currentItem.id) : [];
  const manualCompleteCheck = isTask ? canManuallyCompleteTask(currentItem, tasks) : { allowed: true };
  const canEdit = isTask ? canEditTask(currentItem) : true;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      dir={dir}
    >
      {/* Dim backdrop */}
      <div
        className={`fixed inset-0 bg-sand-900/35 backdrop-blur-sm transition-opacity animate-fade-in ${
          isConvertOpen ? 'hidden pointer-events-none' : ''
        }`}
        onClick={closeModal}
      />

      {/* Journal Sheet Container */}
      <div
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-editorial z-10 my-4 animate-scale-in ${
          isConvertOpen ? 'hidden pointer-events-none' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-center justify-between border-b border-sand-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-xs tracking-wider uppercase text-brown-muted font-medium">
              {isTask ? t('detail.taskSheet') : t('detail.noteSheet')}
            </span>
            {itemIsParent && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent-soft text-accent border border-accent/20">
                <Layers className="w-3 h-3" />
                <span>{t('tasks.subtasks.parentTaskLabel')}</span>
              </span>
            )}
            {itemIsSubtask && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sand-100 text-brown-deep border border-sand-200">
                <Layers className="w-3 h-3 text-accent" />
                <span>{t('tasks.subtasks.subtaskLabel')}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors"
            title={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Toast */}
        {successToast && (
          <div className="mx-6 sm:mx-8 mt-4 p-3 rounded-xl bg-sage-soft border border-sage/25 text-sage text-xs flex items-center justify-between gap-2 shadow-editorial animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-sage" />
              <span className="font-medium text-brown-deep">{successToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessToast(null)}
              className="p-1 text-sand-500 hover:text-brown-deep rounded transition-colors"
              title={t('common.close')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Linked Parent Task Banner (when viewing a subtask) */}
          {itemIsSubtask && linkedParent && (
            <button
              type="button"
              onClick={() => openDetail(linkedParent, 'task')}
              className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-accent-soft/60 hover:bg-accent-soft border border-accent/20 text-xs transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-3.5 h-3.5 text-accent shrink-0" />
                <span className="text-brown-muted shrink-0">
                  {t('tasks.subtasks.linkedParent')}:
                </span>
                <span className="font-medium text-brown-deep truncate group-hover:text-accent transition-colors">
                  {linkedParent.title}
                </span>
              </div>
              <ArrowLeft
                className={`w-3.5 h-3.5 text-accent shrink-0 ${isRTL ? '' : 'rotate-180'}`}
              />
            </button>
          )}

          {/* 1. Task / Note Title */}
          <div>
            <h2 className="font-display font-medium text-xl sm:text-2xl text-brown-deep leading-relaxed">
              {currentItem.title}
            </h2>
            <div className="w-12 h-0.5 bg-accent/40 mt-3" />
          </div>

          {/* 2. Task Description or Note Content */}
          {currentItem.description || currentItem.notes || currentItem.content ? (
            <div
              className={`p-4 sm:p-5 rounded-2xl border text-xs sm:text-sm text-brown-deep/90 leading-relaxed font-normal whitespace-pre-wrap ${
                !isNote ? 'bg-sand-50/70 border-sand-200/60' : 'shadow-xs'
              }`}
              style={
                isNote
                  ? {
                      backgroundColor: normalizeNoteColor(currentItem.color),
                      borderColor: 'rgba(0, 0, 0, 0.08)',
                    }
                  : undefined
              }
            >
              {currentItem.description || currentItem.notes || currentItem.content}
            </div>
          ) : null}

          {/* 3 & 4. Status, Priority, Due Date & Time */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-brown-muted">
            {/* Status Badge */}
            {isTask && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                  isDone ? 'bg-sage-soft text-sage' : 'bg-sand-200/80 text-brown-deep'
                }`}
              >
                {isDone ? t('tasks.columns.completed') : t('tasks.columns.inProgress')}
              </span>
            )}

            {/* Priority Badge */}
            {isTask && currentItem.priority && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                  priorityLabels[currentItem.priority]?.color || 'bg-sand-100 text-brown-deep'
                }`}
              >
                {priorityLabels[currentItem.priority]?.text || currentItem.priority}
              </span>
            )}

            {/* Category */}
            {currentItem.category && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 text-brown-muted">
                <Tag className="w-3.5 h-3.5 text-sand-500" />
                <span>{currentItem.category}</span>
              </div>
            )}

            {/* Assignee */}
            {isTask && currentItem.assignee && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 text-brown-muted">
                <User className="w-3.5 h-3.5 text-sand-500" />
                <span>
                  {t('tasks.subtasks.assignee')}: {currentItem.assignee}
                </span>
              </div>
            )}

            {/* Due Date */}
            {currentItem.dueDate && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 text-brown-muted">
                <Calendar className="w-3.5 h-3.5 text-sand-500" />
                <span>
                  {t('common.date')}: {currentItem.dueDate.split('T')[0]}
                </span>
              </div>
            )}

            {/* Due Time */}
            {currentItem.dueTime && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 text-brown-muted">
                <Clock className="w-3.5 h-3.5 text-sand-500" />
                <span>
                  {t('common.time')}: {currentItem.dueTime}
                </span>
              </div>
            )}

            {/* Creation Date */}
            {currentItem.createdAt && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100/70 text-sand-500 text-[11px] font-light">
                <span>
                  {t('home.addedOn', {
                    date: formatDate(new Date(currentItem.createdAt), {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }),
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Checklist items (for note type list) */}
          {isNote && currentItem.items && currentItem.items.length > 0 && (
            <div className="pt-4 border-t border-sand-100 space-y-2">
              <h4 className="text-xs font-semibold text-brown-muted tracking-wide uppercase mb-2">
                {t('notes.types.list')}
              </h4>
              {currentItem.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      item.done ? 'bg-sage border-sage text-white' : 'border-sand-400 bg-white'
                    }`}
                  >
                    {item.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </div>
                  <span
                    className={item.done ? 'line-through text-brown-muted' : 'text-brown-deep'}
                  >
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Subtasks Section (only for Parent Tasks) */}
          {itemIsParent && <SubtasksSection parentTask={currentItem} />}

          {/* 5 & 6. Task-specific Sticky Notes (only for tasks) */}
          {isTask && <TaskStickyNotes task={currentItem} />}

          {/* 7. Bottom Actions: Complete, Edit, Delete */}
          <div className="pt-5 border-t border-sand-200/70 space-y-3">
            {isTask && !isDone && !manualCompleteCheck.allowed && (
              <p className="text-[11px] text-brown-muted bg-sand-50 border border-sand-200/70 rounded-xl px-3 py-2 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>{t('tasks.subtasks.autoCompletedHint')}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isTask && canEdit && (
                <button
                  type="button"
                  disabled={!isDone && !manualCompleteCheck.allowed}
                  onClick={() => toggleTaskComplete(currentItem.id)}
                  title={
                    !isDone && !manualCompleteCheck.allowed
                      ? t('tasks.subtasks.cannotCompleteParentWithPending')
                      : undefined
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all shadow-soft-sm disabled:opacity-45 disabled:cursor-not-allowed ${
                    isDone
                      ? 'bg-sand-200 text-brown-deep hover:bg-sand-300'
                      : 'bg-sage text-white hover:bg-sage/90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isDone ? t('detail.markUncompleted') : t('detail.completeNow')}</span>
                </button>
              )}

              {isNote && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsConvertOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-sand-100 hover:bg-sand-200 text-brown-deep border border-sand-200/80 transition-all shadow-soft-sm active:scale-95"
                    title={t('notes.convertToTask')}
                  >
                    <CheckSquare className="w-4 h-4 text-accent" />
                    <span>{t('notes.convertToTask')}</span>
                  </button>

                  {isConvertedNote && noteConvertedTask && (
                    <button
                      type="button"
                      onClick={() => {
                        closeModal();
                        openDetail(noteConvertedTask, 'task');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-sage-soft text-sage border border-sage/25 hover:bg-sage/20 transition-all shadow-soft-sm"
                      title={t('notes.viewLinkedTask')}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t('notes.viewLinkedTask')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-brown-deep border border-sand-200 hover:bg-sand-100 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-sand-500" />
                <span>{t('detail.editButton')}</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/60 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('detail.deleteButton')}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 animate-fade-in">
                  <span className="text-[11px] text-red-700 font-medium">
                    {itemIsParent && childSubtasks.length > 0
                      ? t('tasks.subtasks.deleteParentConfirm', { count: childSubtasks.length })
                      : t('detail.confirmDeletePrompt')}
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                  >
                    {t('common.yes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1 rounded-lg border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Convert Note to Task Modal */}
      {isNote && (
        <ConvertToTaskModal
          isOpen={isConvertOpen}
          onClose={() => setIsConvertOpen(false)}
          note={currentItem}
          onSuccess={(msg) => {
            setIsConvertOpen(false);
            setSuccessToast(msg || t('notes.convertModal.successMessage'));
            setTimeout(() => setSuccessToast(null), 4000);
          }}
        />
      )}
    </div>
  );
}
