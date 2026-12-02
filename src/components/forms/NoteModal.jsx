import React, { useState, useEffect, useMemo } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Plus, Trash2, Pin, ListTodo, FileText, Sparkles, CheckSquare, Check } from '../common/Icons';
import { STICKY_NOTE_COLORS, DEFAULT_NOTE_COLOR, getNoteColorMeta, normalizeNoteColor } from '../../data/noteColors';
import ReminderPicker from '../common/ReminderPicker';

export default function NoteModal() {
  const {
    modalState,
    closeModal,
    addNote,
    updateNote,
    tasks,
    reminders,
    saveReminder,
    cancelReminder,
    enablePush,
    t,
  } = useAthar();

  const isOpen = modalState.type === 'note';
  const editingNote = modalState.editingItem;

  const [title, setTitle] = useState('');
  const [type, setType] = useState('text'); // 'text' | 'list' | 'idea' | 'task_linked'
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [color, setColor] = useState(DEFAULT_NOTE_COLOR);
  const [linkedTaskId, setLinkedTaskId] = useState('');
  const [checklistItems, setChecklistItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');
  const [reminderData, setReminderData] = useState(null);
  const [existingReminderId, setExistingReminderId] = useState(null);

  // Filter strictly to incomplete/pending tasks at data level (exclude completed, archived, deleted)
  const incompleteTasks = useMemo(() => {
    return (tasks || []).filter(
      (t) => !t.completed && t.status !== 'completed' && !t.archived && !t.isArchived && !t.deleted
    );
  }, [tasks]);

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title || '');
      setType(editingNote.type || 'text');
      setCategory(editingNote.category || '');
      setContent(editingNote.content || '');
      setPinned(editingNote.pinned || false);
      setColor(editingNote.color ? normalizeNoteColor(editingNote.color) : DEFAULT_NOTE_COLOR);

      // Only allow linking if the task is still incomplete
      const isTaskIncomplete = incompleteTasks.some((t) => t.id === editingNote.linkedTaskId);
      setLinkedTaskId(isTaskIncomplete ? editingNote.linkedTaskId : '');
      setChecklistItems(editingNote.items || []);

      const foundReminder = reminders?.find(
        (r) => r.targetId === editingNote.id && r.status === 'scheduled'
      );
      if (foundReminder) {
        setExistingReminderId(foundReminder.id);
        setReminderData({
          id: foundReminder.id,
          dueAt: foundReminder.dueAt,
          preset: foundReminder.preset || 'custom',
          scope: foundReminder.scope || 'personal',
        });
      } else if (editingNote.reminderAt) {
        setExistingReminderId(null);
        setReminderData({
          dueAt: editingNote.reminderAt,
          preset: 'custom',
          scope: 'personal',
        });
      } else {
        setExistingReminderId(null);
        setReminderData(null);
      }
    } else {
      setTitle('');
      setType('text');
      setCategory('');
      setContent('');
      setPinned(false);
      setColor(DEFAULT_NOTE_COLOR);
      setLinkedTaskId('');
      setChecklistItems([]);
      setExistingReminderId(null);
      setReminderData(null);
    }
    setNewItemText('');
  }, [editingNote, isOpen, reminders]);

  const activeColorMeta = useMemo(() => getNoteColorMeta(color), [color]);

  if (!isOpen) return null;

  const handleAddChecklistItem = () => {
    if (!newItemText.trim()) return;
    setChecklistItems((prev) => [...prev, { text: newItemText.trim(), done: false }]);
    setNewItemText('');
  };

  const handleRemoveChecklistItem = (index) => {
    setChecklistItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Strict validation: disallow linking to any completed or missing task
    const validTask = incompleteTasks.find((t) => t.id === linkedTaskId);
    const safeLinkedTaskId = type === 'task_linked' && validTask ? validTask.id : null;

    const payload = {
      title: title.trim(),
      type,
      category: category.trim() || t('common.general'),
      content: content.trim(),
      pinned,
      color: normalizeNoteColor(color),
      linkedTaskId: safeLinkedTaskId,
      items: type === 'list' ? checklistItems : [],
      reminderAt: reminderData?.dueAt || null,
    };

    let targetNoteId = editingNote ? editingNote.id : null;

    if (editingNote) {
      await updateNote(editingNote.id, payload);
    } else {
      const created = await addNote(payload);
      if (created && created.id) {
        targetNoteId = created.id;
      }
    }

    if (reminderData && reminderData.dueAt && targetNoteId) {
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
          await enablePush().catch(() => null);
        }
        await saveReminder({
          id: existingReminderId || undefined,
          targetType: 'note',
          targetId: targetNoteId,
          title: `${t('notes.title')}: ${title.trim()}`,
          body: content.slice(0, 100) || t('notes.subtitle'),
          dueAt: reminderData.dueAt,
          preset: reminderData.preset || 'custom',
          scope: 'personal',
        });
      } catch (err) {
        console.warn('Could not save reminder for note:', err);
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
      title={editingNote ? t('notes.modal.editTitle') : t('notes.modal.newTitle')}
      subtitle={t('notes.subtitle')}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Color Palette Selector - 3 Curated Colors */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-2">
            {t('notes.modal.colorLabel')}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {STICKY_NOTE_COLORS.map((c) => {
              const isSelected =
                normalizeNoteColor(color).toLowerCase() === c.hex.toLowerCase();
              const colorLabel = t(`notes.colors.${c.id}`) || c.label;
              const colorSublabel = t(`notes.colors.${c.id}Sub`) || c.sublabel;

              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setColor(c.hex)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl text-right transition-all border ${
                    isSelected
                      ? 'border-brown-deep ring-2 ring-brown-deep/20 shadow-soft scale-[1.01]'
                      : 'border-sand-200/90 hover:border-sand-300 opacity-90 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'border-brown-deep bg-brown-deep text-white shadow-xs'
                        : 'border-brown-deep/20 bg-white/50'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-brown-deep leading-tight">
                      {colorLabel}
                    </span>
                    <span className="block text-[10px] text-brown-muted/80 font-light truncate">
                      {colorSublabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Type selector */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('common.category')}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'text', label: t('notes.types.text'), icon: FileText },
              { id: 'list', label: t('notes.types.list'), icon: ListTodo },
              { id: 'idea', label: t('notes.types.idea'), icon: Sparkles },
              { id: 'task_linked', label: t('notes.types.taskLinked'), icon: CheckSquare },
            ].map((tItem) => {
              const IconComp = tItem.icon;
              return (
                <button
                  type="button"
                  key={tItem.id}
                  onClick={() => setType(tItem.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs border transition-all ${
                    type === tItem.id
                      ? 'border-accent bg-accent-soft text-accent font-medium'
                      : 'border-sand-200 text-brown-muted hover:border-sand-300'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tItem.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Sticky Note Paper Area */}
        <div
          className="p-4 sm:p-5 rounded-2xl transition-all duration-200 space-y-3 relative"
          style={{
            backgroundColor: activeColorMeta.hex,
            border: `1px solid ${activeColorMeta.borderHex}`,
            boxShadow: `0 4px 14px ${activeColorMeta.shadowColor}`,
          }}
        >
          {/* Paper tape accent */}
          <div
            className="w-14 h-3 mx-auto -mt-2 mb-2 rounded-sm border border-white/60 shadow-xs"
            style={{ backgroundColor: activeColorMeta.tapeBg }}
          />

          {/* Title */}
          <div>
            <label className="block text-[11px] font-medium text-brown-deep/80 mb-1">
              {t('notes.modal.titleLabel')} *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('notes.modal.titlePlaceholder')}
              className="w-full px-3 py-2 rounded-xl border border-brown-deep/10 bg-white/60 text-brown-deep placeholder:text-brown-muted/50 text-sm focus:outline-none focus:border-accent focus:bg-white/90 transition-all font-medium"
            />
          </div>

          {/* Main Content */}
          <div>
            <label className="block text-[11px] font-medium text-brown-deep/80 mb-1">
              {t('notes.modal.contentLabel')}
            </label>
            <textarea
              rows="4"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t('notes.modal.contentPlaceholder')}
              className="w-full px-3 py-2.5 rounded-xl border border-brown-deep/10 bg-white/60 text-brown-deep placeholder:text-brown-muted/50 text-xs sm:text-sm focus:outline-none focus:border-accent focus:bg-white/90 transition-all leading-relaxed"
            />
          </div>

          {/* Checklist management if type === 'list' */}
          {type === 'list' && (
            <div className="p-3 rounded-xl bg-white/50 border border-brown-deep/10 space-y-2.5">
              <span className="text-xs font-medium text-brown-deep block">
                {t('notes.types.list')}:
              </span>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddChecklistItem();
                    }
                  }}
                  placeholder="..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-brown-deep/10 bg-white text-xs focus:outline-none focus:border-accent text-brown-deep placeholder:text-brown-muted/50"
                />
                <button
                  type="button"
                  onClick={handleAddChecklistItem}
                  className="px-3 py-1.5 bg-brown-deep text-white text-xs rounded-lg hover:bg-brown-espresso transition-colors font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {checklistItems.length > 0 && (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                  {checklistItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/80 border border-brown-deep/10 text-xs"
                    >
                      <span className="text-brown-deep">{item.text}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveChecklistItem(idx)}
                        className="text-brown-muted hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Linked Task (if type === 'task_linked') */}
        {type === 'task_linked' && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-brown-deep">
              {t('notes.modal.linkToTask')}
            </label>
            <select
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              disabled={incompleteTasks.length === 0}
              className="w-full px-3.5 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {incompleteTasks.length === 0 ? (
                <option value="" disabled>
                  {t('notes.modal.noTasksToLink')}
                </option>
              ) : (
                <>
                  <option value="">-- {t('notes.modal.selectTask')} --</option>
                  {incompleteTasks.map((tItem) => (
                    <option key={tItem.id} value={tItem.id}>
                      {tItem.title}
                    </option>
                  ))}
                </>
              )}
            </select>
            {incompleteTasks.length === 0 && (
              <p className="text-[11px] text-terracotta/90 flex items-center gap-1 font-light">
                <span>{t('notes.modal.noTasksToLink')}</span>
              </p>
            )}
          </div>
        )}

        {/* Category & Pin toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              {t('notes.modal.categoryLabel')}
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t('notes.modal.categoryPlaceholder')}
              className="w-full px-3.5 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="sm:pt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPinned(!pinned)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs border transition-colors ${
                pinned
                  ? 'border-accent bg-accent-soft text-accent font-medium'
                  : 'border-sand-200 text-brown-muted hover:border-sand-300'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{pinned ? t('notes.unpin') : t('notes.pin')}</span>
            </button>
          </div>
        </div>

        {/* Reminder Section */}
        <ReminderPicker value={reminderData} onChange={setReminderData} />

        {/* Footer */}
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
            {editingNote ? t('notes.modal.submitSave') : t('notes.modal.submitCreate')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
