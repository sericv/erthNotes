import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, CheckSquare, FileText, ArrowLeft, Layers } from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import { isParentTask, isSubtask, getParentTask } from '../../utils/taskHierarchy';

export default function CommandSearch() {
  const { modalState, closeModal, openDetail, tasks, notes, t, dir, isRTL } = useAthar();
  const isOpen = modalState.type === 'search';

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'tasks' | 'notes'

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setFilterType('all');
    }
  }, [isOpen]);

  // Combined searchable index
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    const q = query.trim().toLowerCase();
    const results = [];

    // Search tasks (regular, parent, and subtasks)
    if (filterType === 'all' || filterType === 'tasks') {
      tasks.forEach((tItem) => {
        const matchesTitle = tItem.title && tItem.title.toLowerCase().includes(q);
        const matchesNotes =
          (tItem.notes && tItem.notes.toLowerCase().includes(q)) ||
          (tItem.description && tItem.description.toLowerCase().includes(q));
        const matchesCategory = tItem.category && tItem.category.toLowerCase().includes(q);
        const matchesAssignee = tItem.assignee && tItem.assignee.toLowerCase().includes(q);

        if (matchesTitle || matchesNotes || matchesCategory || matchesAssignee) {
          const parentItem = isSubtask(tItem) ? getParentTask(tasks, tItem) : null;
          results.push({
            id: tItem.id,
            itemType: 'task',
            taskKind: isParentTask(tItem) ? 'parent' : isSubtask(tItem) ? 'subtask' : 'regular',
            parentTitle: parentItem ? parentItem.title : null,
            title: tItem.title,
            snippet:
              tItem.notes ||
              tItem.description ||
              (tItem.dueDate ? `${t('common.date')}: ${tItem.dueDate.split('T')[0]}` : ''),
            date: tItem.dueDate
              ? tItem.dueDate.split('T')[0]
              : tItem.createdAt
              ? tItem.createdAt.split('T')[0]
              : '',
            raw: tItem,
          });
        }
      });
    }

    // Search notes
    if (filterType === 'all' || filterType === 'notes') {
      notes.forEach((n) => {
        const matchesTitle = n.title && n.title.toLowerCase().includes(q);
        const matchesContent = n.content && n.content.toLowerCase().includes(q);
        const matchesCategory = n.category && n.category.toLowerCase().includes(q);

        if (matchesTitle || matchesContent || matchesCategory) {
          results.push({
            id: n.id,
            itemType: 'note',
            title: n.title,
            snippet: n.content ? n.content.slice(0, 100) + '...' : '',
            date: n.createdAt ? n.createdAt.split('T')[0] : '',
            raw: n,
          });
        }
      });
    }

    return results;
  }, [query, filterType, tasks, notes, t]);

  if (!isOpen) return null;

  const handleSelectResult = (item) => {
    closeModal();
    openDetail(item.raw, item.itemType);
  };

  const getItemIcon = (item) => {
    if (item.itemType === 'task') {
      if (item.taskKind === 'parent' || item.taskKind === 'subtask') {
        return <Layers className="w-4 h-4 text-accent" />;
      }
      return <CheckSquare className="w-4 h-4 text-brown-muted" />;
    }
    return <FileText className="w-4 h-4 text-accent" />;
  };

  const getItemTypeName = (item) => {
    if (item.itemType === 'task') {
      if (item.taskKind === 'parent') return t('tasks.subtasks.parentTaskLabel');
      if (item.taskKind === 'subtask') return t('tasks.subtasks.subtaskLabel');
      return t('nav.tasks');
    }
    if (item.itemType === 'note') return t('nav.notes');
    return '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-24"
      dir={dir}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-sand-900/35 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={closeModal}
      />

      {/* Search dialog */}
      <div
        className="relative w-full max-w-2xl bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-editorial z-10 overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input field */}
        <div className="p-4 sm:p-5 border-b border-sand-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-brown-muted flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            className="w-full bg-transparent text-brown-deep placeholder:text-sand-400 text-sm sm:text-base focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-sand-400 hover:text-brown-deep rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-sans rounded bg-sand-100 text-brown-muted border border-sand-200">
              ESC
            </kbd>
          )}
        </div>

        {/* Filters */}
        <div className="px-5 py-2.5 bg-canvas-subtle/60 border-b border-sand-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className={`text-[11px] text-brown-muted ${isRTL ? 'ml-2' : 'mr-2'}`}>
            {t('common.filter') || 'Filter'}:
          </span>
          {[
            { id: 'all', label: t('common.all') },
            { id: 'tasks', label: t('nav.tasks') },
            { id: 'notes', label: t('nav.notes') },
          ].map((f) => (
            <button
              type="button"
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1 rounded-lg transition-colors whitespace-nowrap ${
                filterType === f.id
                  ? 'bg-sand-200 text-brown-deep font-medium'
                  : 'text-brown-muted hover:text-brown-deep hover:bg-sand-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="py-12 text-center text-brown-muted">
              <p className="text-xs">{t('common.searchPlaceholder')}</p>
              <p className="text-[11px] text-sand-400 mt-1">Ctrl + K</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-12 text-center text-brown-muted">
              <p className="text-xs">"{query}"</p>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-3 py-1 text-[11px] font-medium text-brown-muted flex justify-between">
                <span>
                  {searchResults.length}
                </span>
              </div>
              {searchResults.map((item) => (
                <div
                  key={`${item.itemType}-${item.id}`}
                  onClick={() => handleSelectResult(item)}
                  className="group flex items-center justify-between p-3 rounded-xl hover:bg-sand-100/80 cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-sand-100 group-hover:bg-canvas-elevated flex-shrink-0 mt-0.5">
                      {getItemIcon(item)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-brown-deep truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-200/60 text-brown-muted">
                          {getItemTypeName(item)}
                        </span>
                      </div>
                      {item.parentTitle && (
                        <p className="text-[10px] text-accent truncate mt-0.5 flex items-center gap-1">
                          <Layers className="w-2.5 h-2.5 shrink-0" />
                          <span>
                            {t('tasks.subtasks.linkedParent')}: {item.parentTitle}
                          </span>
                        </p>
                      )}
                      {item.snippet && (
                        <p className="text-[11px] text-brown-muted truncate mt-0.5">
                          {item.snippet}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 flex-shrink-0 text-brown-muted text-xs ${isRTL ? 'mr-3' : 'ml-3'}`}>
                    <span className="text-[10px] hidden sm:inline">{item.date}</span>
                    <ArrowLeft className={`w-3.5 h-3.5 text-sand-400 group-hover:text-accent transition-colors ${isRTL ? '' : 'rotate-180'}`} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
