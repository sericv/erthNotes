import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  Pin,
  Edit3,
  Trash2,
  ListTodo,
  Sparkles,
  CheckSquare,
  CheckCircle2,
  X,
  AlertCircle
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import EmptyState from '../common/EmptyState';
import { NotesGridSkeleton } from '../common/LoadingSkeleton';
import { STICKY_NOTE_COLORS, DEFAULT_NOTE_COLOR, getNoteColorMeta } from '../../data/noteColors';

// Subtle alternating tilt classes for organic paper scattering
const TILT_CLASSES = [
  'rotate-[-0.7deg]',
  'rotate-[0.6deg]',
  'rotate-[-0.4deg]',
  'rotate-[0.7deg]',
  'rotate-[-0.5deg]',
  'rotate-[0.4deg]',
  'rotate-[-0.6deg]',
  'rotate-[0.5deg]',
];

export default function NotesView() {
  const {
    notes,
    openModal,
    openDetail,
    deleteNote,
    togglePinNote,
    isLoading,
    t,
    dir,
    isRTL,
  } = useAthar();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set();
    notes.forEach((n) => {
      if (n.category) set.add(n.category);
    });
    return Array.from(set);
  }, [notes]);

  // Filtered & sorted notes
  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        if (selectedCategory !== 'all' && note.category !== selectedCategory) {
          return false;
        }
        if (selectedType !== 'all' && note.type !== selectedType) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = note.title && note.title.toLowerCase().includes(q);
          const matchesContent = note.content && note.content.toLowerCase().includes(q);
          const matchesCategory = note.category && note.category.toLowerCase().includes(q);
          if (!matchesTitle && !matchesContent && !matchesCategory) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
      });
  }, [notes, selectedCategory, selectedType, searchQuery]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'list':
        return <ListTodo className="w-3.5 h-3.5 text-brown-deep/70" />;
      case 'idea':
        return <Sparkles className="w-3.5 h-3.5 text-accent" />;
      case 'task_linked':
        return <CheckSquare className="w-3.5 h-3.5 text-brown-deep/70" />;
      case 'text':
      default:
        return <FileText className="w-3.5 h-3.5 text-brown-deep/70" />;
    }
  };

  const getTypeName = (type) => {
    switch (type) {
      case 'list':
        return t('notes.types.list');
      case 'idea':
        return t('notes.types.idea');
      case 'task_linked':
        return t('notes.types.taskLinked');
      case 'text':
        return t('notes.types.text');
      default:
        return t('notes.types.note');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-fade-in" dir={dir}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-medium text-2xl text-brown-deep tracking-tight">
            {t('notes.title')}
          </h1>
          <p className="text-xs text-brown-muted font-light mt-0.5">
            {t('notes.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal('note')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
        >
          <Plus className="w-4 h-4 stroke-[2.2]" />
          <span>{t('notes.newNote')}</span>
        </button>
      </div>

      {/* Search & Filters Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-canvas-elevated p-3 rounded-book border border-sand-200/80 shadow-soft-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            className={`w-3.5 h-3.5 text-sand-400 absolute top-3 ${isRTL ? 'right-3' : 'left-3'}`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('notes.searchPlaceholder')}
            className={`w-full py-1.5 bg-sand-50/50 rounded-lg border border-sand-200 text-xs text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent ${
              isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>

        {/* Filters Group: Types & Categories */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
          >
            <option value="all">{t('notes.allTypes')}</option>
            <option value="text">{t('notes.types.text')}</option>
            <option value="list">{t('notes.types.list')}</option>
            <option value="idea">{t('notes.types.idea')}</option>
            <option value="task_linked">{t('notes.types.taskLinked')}</option>
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
          >
            <option value="all">{t('notes.allCategories')}</option>
            {categories.map((c, i) => (
              <option key={i} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sticky Notes Grid */}
      {isLoading ? (
        <NotesGridSkeleton count={4} />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          type="notes"
          title={t('notes.emptyTitle')}
          description={t('notes.emptyDesc')}
          actionText={t('notes.newNote')}
          onAction={() => openModal('note')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 items-start">
          {filteredNotes.map((note, index) => {
            const colorMeta = getNoteColorMeta(note.color);
            const tiltClass = TILT_CLASSES[index % TILT_CLASSES.length];

            return (
              <div
                key={note.id}
                className={`group relative p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${tiltClass} hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.01] hover:z-20`}
                style={{
                  backgroundColor: colorMeta.hex,
                  borderColor: colorMeta.borderHex,
                  boxShadow: `0 3px 12px ${colorMeta.shadowColor}, 0 1px 3px rgba(0, 0, 0, 0.04)`,
                }}
              >
                {/* Visual Pin / Tape Element */}
                {note.pinned ? (
                  <div
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white shadow-md border border-white/80 z-10"
                    title={t('notes.pinnedBadge')}
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                  </div>
                ) : (
                  <div
                    className="w-12 h-2.5 mx-auto -mt-2 mb-2 rounded-sm border border-white/60 shadow-xs pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: colorMeta.tapeBg }}
                  />
                )}

                <div>
                  {/* Top Bar inside Sticky Note */}
                  <div className="flex items-center justify-between mb-2.5 mt-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="p-1 rounded-md bg-black/5 text-brown-deep/75">
                        {getTypeIcon(note.type)}
                      </span>
                      <span className="text-[10px] font-medium text-brown-deep/70">
                        {getTypeName(note.type)}
                      </span>
                      {note.category && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/5 text-brown-deep/80 font-medium border border-black/5">
                          {note.category}
                        </span>
                      )}
                    </div>

                    {/* Pin button */}
                    <button
                      type="button"
                      onClick={() => togglePinNote(note.id)}
                      className={`p-1 rounded-lg transition-colors ${
                        note.pinned
                          ? 'text-accent bg-white/70'
                          : 'text-brown-deep/40 hover:text-brown-deep hover:bg-black/5'
                      }`}
                      title={note.pinned ? t('notes.unpin') : t('notes.pin')}
                    >
                      <Pin className={`w-3.5 h-3.5 ${note.pinned ? 'fill-accent' : ''}`} />
                    </button>
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => openDetail(note, 'note')}
                    className="font-display font-medium text-base text-brown-deep hover:text-brown-espresso transition-colors cursor-pointer mb-2 leading-snug break-words"
                  >
                    {note.title}
                  </h3>

                  {/* Excerpt / Checklist snippet */}
                  {note.type === 'list' && note.items && note.items.length > 0 ? (
                    <div className="space-y-1.5 my-2">
                      {note.items.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-brown-deep/85">
                          <div
                            className={`w-3 h-3 rounded-sm border flex items-center justify-center shrink-0 ${
                              item.done
                                ? 'bg-sage border-sage text-white'
                                : 'border-brown-deep/30 bg-white/60'
                            }`}
                          >
                            {item.done && <span className="text-[8px] font-bold">✓</span>}
                          </div>
                          <span
                            className={`truncate ${
                              item.done ? 'line-through text-brown-deep/40' : ''
                            }`}
                          >
                            {item.text}
                          </span>
                        </div>
                      ))}
                      {note.items.length > 4 && (
                        <span className="text-[10px] text-brown-deep/60 block pt-0.5 font-light">
                          {t('notes.moreItems', { count: note.items.length - 4 })}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p
                      onClick={() => openDetail(note, 'note')}
                      className="text-xs text-brown-deep/80 font-normal leading-relaxed line-clamp-6 cursor-pointer whitespace-pre-wrap break-words"
                    >
                      {note.content}
                    </p>
                  )}
                </div>

                {/* Sticky Note Footer */}
                <div className="pt-3 mt-3 border-t border-black/10 flex items-center justify-between gap-2 text-[11px] text-brown-deep/70">
                  <span className="text-[10px] text-brown-deep/60 font-light">
                    {note.updatedAt
                      ? note.updatedAt.split('T')[0]
                      : note.createdAt
                      ? note.createdAt.split('T')[0]
                      : ''}
                  </span>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal('note', note);
                      }}
                      className="p-1 text-brown-deep/60 hover:text-brown-deep hover:bg-white/60 rounded transition-colors"
                      title={t('notes.editNote')}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(t('notes.deleteConfirm'))) {
                          deleteNote(note.id);
                        }
                      }}
                      className="p-1 text-brown-deep/60 hover:text-red-600 hover:bg-white/60 rounded transition-colors"
                      title={t('notes.deleteNote')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
