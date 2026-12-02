import React, { useState } from 'react';
import {
  StickyNote,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Clock,
  Calendar,
  AlertCircle
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';

export default function TaskStickyNotes({ task }) {
  const { addTaskNote, updateTaskNote, deleteTaskNote, getTaskNotes, t, formatDate, dir } = useAthar();

  // Active notes for this task
  const notesList = getTaskNotes(task);

  // States for adding a new note
  const [isAdding, setIsAdding] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [addError, setAddError] = useState('');

  // States for viewing/editing an existing note in a dedicated modal/focus view
  const [selectedNote, setSelectedNote] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [isEditingInModal, setIsEditingInModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Handle adding new sticky note
  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) {
      setAddError(t('notes.convertModal.errorTitleRequired') || 'Please enter note text');
      return;
    }
    setAddError('');
    await addTaskNote(task.id, newContent.trim());
    setNewContent('');
    setIsAdding(false);
  };

  // Open note details modal
  const handleOpenNote = (note) => {
    setSelectedNote(note);
    setEditContent(note.content);
    setIsEditingInModal(false);
    setConfirmDeleteId(null);
  };

  // Save edits to existing note
  const handleSaveEdit = async () => {
    if (!selectedNote || !editContent.trim()) return;
    await updateTaskNote(task.id, selectedNote.id, editContent.trim());
    setSelectedNote((prev) => (prev ? { ...prev, content: editContent.trim(), updatedAt: new Date().toISOString() } : null));
    setIsEditingInModal(false);
  };

  // Delete note
  const handleDeleteNote = async (noteId) => {
    await deleteTaskNote(task.id, noteId);
    if (selectedNote && selectedNote.id === noteId) {
      setSelectedNote(null);
    }
    setConfirmDeleteId(null);
  };

  // Format date helper
  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return formatDate(d, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t border-sand-200/70" dir={dir}>
      {/* Header of Task Notes */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-accent" />
          <h3 className="font-display font-medium text-sm sm:text-base text-brown-deep">
            {t('detail.attachedNotes')}
          </h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
            {notesList.length}
          </span>
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              setAddError('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-accent bg-accent-soft hover:bg-accent/15 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('detail.addStickyNote')}</span>
          </button>
        )}
      </div>

      {/* Inline Composer to Add a Note */}
      {isAdding && (
        <form
          onSubmit={handleCreateNote}
          className="p-4 rounded-2xl bg-canvas border border-sand-300 shadow-soft space-y-3 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brown-deep flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent" />
              {t('detail.addStickyNote')}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewContent('');
                setAddError('');
              }}
              className="text-brown-muted hover:text-brown-deep p-1 rounded-lg"
              title={t('common.cancel')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <textarea
            value={newContent}
            onChange={(e) => {
              setNewContent(e.target.value);
              if (addError) setAddError('');
            }}
            rows={3}
            placeholder={t('detail.noAttachedNotesHint')}
            className="w-full p-3 rounded-xl bg-canvas-elevated border border-sand-200/90 text-brown-deep text-xs sm:text-sm placeholder:text-brown-muted/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent font-sans resize-none leading-relaxed"
            autoFocus
          />

          {addError && (
            <p className="text-[11px] text-terracotta flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{addError}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewContent('');
                setAddError('');
              }}
              className="px-3 py-1.5 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100 transition-colors"
            >
              {t('common.cancel')}
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors shadow-soft"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t('common.save')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Sticky Notes Grid */}
      {notesList.length === 0 && !isAdding ? (
        <div className="p-6 rounded-2xl bg-canvas-subtle/60 border border-dashed border-sand-200 text-center space-y-1.5">
          <p className="text-xs text-brown-muted font-light">
            {t('detail.noAttachedNotes')}
          </p>
          <p className="text-[11px] text-sand-500 font-light">
            {t('detail.noAttachedNotesHint')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {notesList.map((note) => (
            <div
              key={note.id}
              onClick={() => handleOpenNote(note)}
              className="group relative p-4 rounded-2xl bg-sand-50/90 hover:bg-sand-100/80 border border-sand-200/80 shadow-soft hover:shadow-soft-md cursor-pointer transition-all flex flex-col justify-between select-none"
              style={{
                backgroundImage: 'radial-gradient(rgba(163, 104, 78, 0.04) 1px, transparent 0)',
                backgroundSize: '16px 16px',
              }}
            >
              {/* Paper Washi Tape Accent */}
              <div className="w-8 h-1 bg-accent/25 rounded-full mx-auto mb-2 transition-all group-hover:bg-accent/40" />

              {/* Note Content Preview */}
              <div className="space-y-1.5 mb-3 flex-1">
                <p className="text-xs sm:text-sm text-brown-deep leading-relaxed line-clamp-4 whitespace-pre-wrap font-sans">
                  {note.content}
                </p>
              </div>

              {/* Footer: Date & Quick Actions */}
              <div className="pt-2 border-t border-sand-200/50 flex items-center justify-between text-[10px] text-brown-muted/80">
                <span className="flex items-center gap-1 font-light">
                  <Clock className="w-3 h-3 text-sand-500" />
                  <span>{formatDateTime(note.updatedAt || note.createdAt)}</span>
                </span>

                <span className="text-[11px] text-accent opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                  {t('common.edit')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dedicated Sticky Note Reader / Editor Modal */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-sand-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setSelectedNote(null)}
          />

          {/* Modal Container */}
          <div
            className="relative w-full max-w-lg bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-editorial z-10 p-6 sm:p-7 space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
            dir={dir}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-sand-200/80 pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-accent" />
                <h4 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                  {t('detail.attachedNotes')}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors"
                title={t('common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Area */}
            {isEditingInModal ? (
              <div className="space-y-3">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={6}
                  className="w-full p-3.5 rounded-xl bg-canvas border border-sand-300 text-brown-deep text-xs sm:text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent font-sans resize-none leading-relaxed"
                  autoFocus
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditContent(selectedNote.content);
                      setIsEditingInModal(false);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    disabled={!editContent.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors shadow-soft disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t('common.save')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-sand-50/80 border border-sand-200/70 min-h-[120px]">
                  <p className="text-xs sm:text-sm text-brown-deep whitespace-pre-wrap leading-relaxed font-sans">
                    {selectedNote.content}
                  </p>
                </div>

                {/* Timestamps */}
                <div className="flex flex-wrap items-center justify-between text-[11px] text-brown-muted font-light pt-1">
                  <span>
                    {t('detail.createdOn', { date: formatDateTime(selectedNote.createdAt) })}
                  </span>
                  {selectedNote.updatedAt && selectedNote.updatedAt !== selectedNote.createdAt && (
                    <span>
                      {t('common.edit')}: {formatDateTime(selectedNote.updatedAt)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Modal Bottom Actions */}
            {!isEditingInModal && (
              <div className="pt-3 border-t border-sand-200/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingInModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand-200 text-xs font-medium text-brown-deep hover:bg-sand-100 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-sand-500" />
                    <span>{t('common.edit')}</span>
                  </button>
                </div>

                <div>
                  {confirmDeleteId !== selectedNote.id ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedNote.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/60 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('common.delete')}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-brown-muted">
                        {t('detail.confirmDeletePrompt')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(selectedNote.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                      >
                        {t('common.yes')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg border border-sand-200 text-xs text-brown-muted hover:bg-sand-100"
                      >
                        {t('common.cancel')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
