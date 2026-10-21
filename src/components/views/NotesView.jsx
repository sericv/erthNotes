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
  CheckSquare
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import EmptyState from '../common/EmptyState';
import { NotesGridSkeleton } from '../common/LoadingSkeleton';

export default function NotesView() {
  const { notes, openModal, openDetail, deleteNote, togglePinNote, isLoading } = useAthar();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Categories list
  const categories = useMemo(() => {
    const set = new Set();
    notes.forEach((n) => {
      if (n.category) set.add(n.category);
    });
    return Array.from(set);
  }, [notes]);

  // Filtered & sorted notes (pinned first, then by date)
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
        return <ListTodo className="w-3.5 h-3.5 text-brown-muted" />;
      case 'idea':
        return <Sparkles className="w-3.5 h-3.5 text-accent" />;
      case 'task_linked':
        return <CheckSquare className="w-3.5 h-3.5 text-brown-muted" />;
      case 'text':
      default:
        return <FileText className="w-3.5 h-3.5 text-brown-muted" />;
    }
  };

  const getTypeName = (type) => {
    switch (type) {
      case 'list': return 'قائمة';
      case 'idea': return 'فكرة';
      case 'task_linked': return 'مرتبطة بمهمة';
      case 'text':
      default:
        return 'ملاحظة';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-medium text-2xl text-brown-deep tracking-tight">
            دفتر الملاحظات
          </h1>
          <p className="text-xs text-brown-muted font-light mt-0.5">
            مساحة لتدوين الأفكار والقوائم والتأملات التي ترغب في الرجوع إليها.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal('note')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
        >
          <Plus className="w-4 h-4 stroke-[2.2]" />
          <span>ملاحظة جديدة</span>
        </button>
      </div>

      {/* Search & Categories Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-canvas-elevated p-3 rounded-book border border-sand-200/80 shadow-soft-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-sand-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في نصوص الملاحظات وعناوينها..."
            className="w-full pr-9 pl-3 py-1.5 bg-sand-50/50 rounded-lg border border-sand-200 text-xs text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent"
          />
        </div>

        {/* Type & Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
          >
            <option value="all">كل الأنواع</option>
            <option value="text">نصية</option>
            <option value="list">قوائم</option>
            <option value="idea">أفكار وتأملات</option>
            <option value="task_linked">مرتبطة بمهام</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
          >
            <option value="all">كل التصنيفات</option>
            {categories.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Notes Grid */}
      {isLoading ? (
        <NotesGridSkeleton count={3} />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          type="notes"
          title="لا توجد ملاحظات مسجلة بعد"
          description="صفحة دفترك تنتظر كلماتك الأولى. دوّن فكرة أو قائمة بكل بساطة."
          actionText="تدوين ملاحظة جديدة"
          onAction={() => openModal('note')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className={`group relative p-5 rounded-sheet border transition-all duration-300 flex flex-col justify-between ${
                note.pinned
                  ? 'bg-canvas-elevated border-sand-300 shadow-soft-md ring-1 ring-accent/20'
                  : 'bg-canvas-elevated border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 rounded-md bg-sand-100 text-brown-muted">
                      {getTypeIcon(note.type)}
                    </span>
                    <span className="text-[10px] font-medium text-brown-muted">
                      {getTypeName(note.type)}
                    </span>
                    {note.category && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100/70 text-brown-muted">
                        {note.category}
                      </span>
                    )}
                  </div>

                  {/* Pin button */}
                  <button
                    type="button"
                    onClick={() => togglePinNote(note.id)}
                    className={`p-1 rounded-full transition-colors ${
                      note.pinned
                        ? 'text-accent'
                        : 'text-sand-400 opacity-0 group-hover:opacity-100 hover:text-brown-deep'
                    }`}
                    title={note.pinned ? 'إلغاء التثبيت' : 'تثبيت في المقدمة'}
                  >
                    <Pin className={`w-3.5 h-3.5 ${note.pinned ? 'fill-accent' : ''}`} />
                  </button>
                </div>

                {/* Title */}
                <h3
                  onClick={() => openDetail(note, 'note')}
                  className="font-display font-medium text-base text-brown-deep group-hover:text-accent transition-colors cursor-pointer mb-2 leading-snug"
                >
                  {note.title}
                </h3>

                {/* Excerpt / Checklist snippet */}
                {note.type === 'list' && note.items && note.items.length > 0 ? (
                  <div className="space-y-1.5 my-2">
                    {note.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-brown-muted">
                        <div
                          className={`w-3 h-3 rounded-sm border ${
                            item.done ? 'bg-sage border-sage' : 'border-sand-400'
                          }`}
                        />
                        <span className={`truncate ${item.done ? 'line-through text-sand-500' : ''}`}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                    {note.items.length > 3 && (
                      <span className="text-[10px] text-sand-500 block pt-1">
                        + {note.items.length - 3} عناصر أخرى...
                      </span>
                    )}
                  </div>
                ) : (
                  <p
                    onClick={() => openDetail(note, 'note')}
                    className="text-xs text-brown-muted font-light leading-relaxed line-clamp-4 cursor-pointer"
                  >
                    {note.content}
                  </p>
                )}
              </div>

              {/* Note Footer */}
              <div className="pt-4 mt-4 border-t border-sand-100 flex items-center justify-between text-[11px] text-brown-muted">
                <span className="text-[10px]">
                  {note.updatedAt
                    ? `تعديل: ${note.updatedAt.split('T')[0]}`
                    : `إنشاء: ${note.createdAt ? note.createdAt.split('T')[0] : ''}`}
                </span>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => openModal('note', note)}
                    className="p-1 hover:text-brown-deep"
                    title="تعديل"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('حذف هذه الملاحظة من السحاب؟')) deleteNote(note.id);
                    }}
                    className="p-1 hover:text-red-600"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
