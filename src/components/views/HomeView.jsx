import React from 'react';
import {
  CheckSquare,
  FileText,
  Plus,
  ArrowLeft,
  Clock,
  Calendar,
  AlertCircle,
  StickyNote,
  BookOpen,
  Sparkles
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import { TaskListSkeleton, NotesGridSkeleton } from '../common/LoadingSkeleton';
import { getNoteColorMeta } from '../../data/noteColors';
import { isSubtask } from '../../utils/taskHierarchy';
import { getLocalDateKey } from '../../utils/dateUtils';

export default function HomeView() {
  const {
    tasks,
    notes,
    toggleTaskComplete,
    openModal,
    openDetail,
    setActiveTab,
    currentQuote,
    isLoading,
    currentUser,
    userProfile,
    getTaskNotes,
    t,
    formatDate,
    dir,
    isRTL,
  } = useAthar();

  const displayName =
    userProfile?.displayName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split('@')[0] : t('home.defaultFriend'));

  const todayStr = getLocalDateKey(new Date());

  // Formatted localized date
  const todayFormattedDate = formatDate(new Date(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Filter ONLY uncompleted / pending top-level tasks (avoid double-counting subtasks on Home)
  const pendingTasks = tasks.filter(
    (t) => !isSubtask(t) && !t.completed && t.status !== 'completed'
  );

  const isOverdue = (task) => {
    if (!task.dueDate) return false;
    const taskDate = task.dueDate.split('T')[0];
    return taskDate < todayStr;
  };

  const isToday = (task) => {
    if (!task.dueDate) return false;
    const taskDate = task.dueDate.split('T')[0];
    return taskDate === todayStr;
  };

  const formatDueText = (task) => {
    if (!task.dueDate) return null;
    const taskDate = task.dueDate.split('T')[0];
    if (taskDate < todayStr) return t('home.overdueLabel');
    if (taskDate === todayStr) {
      return task.dueTime
        ? `${t('common.today')} ${t('home.dueAt', { time: task.dueTime })}`
        : t('common.today');
    }
    const localized = formatDate(new Date(taskDate), { month: 'short', day: 'numeric' });
    return task.dueTime ? `${localized} (${task.dueTime})` : localized;
  };

  const overdueCount = pendingTasks.filter(isOverdue).length;

  // Sort pending tasks by nearest due date
  const sortedPendingTasks = [...pendingTasks].sort((a, b) => {
    if (a.dueDate && b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

  // Active notes (exclude deleted notes)
  const activeNotes = notes.filter((n) => !n.deleted);
  const sortedRecentNotes = [...activeNotes].sort((a, b) => {
    const dateA = a.updatedAt || a.createdAt || '';
    const dateB = b.updatedAt || b.createdAt || '';
    return dateB.localeCompare(dateA);
  });

  const hasTasks = pendingTasks.length > 0;
  const hasNotes = activeNotes.length > 0;

  // In 2-column view: show up to 6 tasks and up to 4 notes
  const tasksForTwoCols = sortedPendingTasks.slice(0, 6);
  const notesForTwoCols = sortedRecentNotes.slice(0, 4);

  // In full-width view: show up to 8 tasks or up to 6 spacious notes
  const tasksForFullWidth = sortedPendingTasks.slice(0, 8);
  const notesForFullWidth = sortedRecentNotes.slice(0, 6);

  const remainingTasksCount = sortedPendingTasks.length - tasksForTwoCols.length;
  const remainingFullTasksCount = sortedPendingTasks.length - tasksForFullWidth.length;

  // Render individual task card
  const renderTaskCard = (task) => (
    <div
      key={task.id}
      className="group p-3.5 sm:p-4 rounded-book bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300 transition-all flex items-start gap-3.5"
    >
      {/* Complete Checkbox */}
      <button
        type="button"
        onClick={() => toggleTaskComplete(task.id)}
        className="mt-0.5 w-5 h-5 rounded-md border-2 border-sand-400 group-hover:border-accent bg-white flex items-center justify-center transition-all shrink-0 hover:scale-105"
        title={t('tasks.completeTask')}
      >
        <span className="sr-only">{t('tasks.completeTask')}</span>
      </button>

      {/* Content */}
      <div
        className="flex-1 min-w-0 cursor-pointer"
        onClick={() => openDetail(task, 'task')}
      >
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1.5">
          <h3 className="font-medium text-xs sm:text-sm text-brown-deep group-hover:text-accent transition-colors line-clamp-1">
            {task.title}
          </h3>

          {/* Overdue Badge */}
          {isOverdue(task) && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-200/80 text-terracotta border border-terracotta/25 font-medium">
              {t('common.overdue')}
            </span>
          )}

          {/* Today Badge */}
          {isToday(task) && !isOverdue(task) && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-deep border border-sand-200 font-medium">
              {t('common.today')}
            </span>
          )}

          {/* Priority Badge */}
          {task.priority === 'high' && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-soft text-accent font-medium">
              {t('tasks.modal.priorityHigh')}
            </span>
          )}

          {/* Category Badge */}
          {task.category && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
              {task.category}
            </span>
          )}

          {/* Task Sticky Notes Badge */}
          {getTaskNotes(task).length > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-sand-100/90 text-brown-muted border border-sand-200/70 text-[10px] font-medium">
              <StickyNote className="w-2.5 h-2.5 text-accent" />
              <span>{getTaskNotes(task).length}</span>
            </span>
          )}
        </div>

        {/* Due Date & Time indicator */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-brown-muted font-light">
          {task.dueDate && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-sand-500" />
              <span>{formatDueText(task)}</span>
            </span>
          )}
          {task.createdAt && !task.dueDate && (
            <span>
              {t('home.addedOn', {
                date: formatDate(new Date(task.createdAt), { month: 'short', day: 'numeric', year: 'numeric' }),
              })}
            </span>
          )}
        </div>

        {(task.notes || task.description) && (
          <p className="mt-2 text-xs text-brown-muted/90 bg-sand-50/80 p-2 rounded-lg border border-sand-100 line-clamp-2 font-light">
            {task.notes || task.description}
          </p>
        )}
      </div>
    </div>
  );

  // Render individual note card
  const renderNoteCard = (note, isSpacious = false) => {
    const colorMeta = getNoteColorMeta(note.color);
    const bgColor = colorMeta ? colorMeta.hex : '#FAF8F5';
    const borderColor = colorMeta ? colorMeta.borderHex : '#EEE6DC';

    return (
      <div
        key={note.id}
        onClick={() => openDetail(note, 'note')}
        style={{ backgroundColor: bgColor, borderColor: borderColor }}
        className={`p-4 sm:p-5 rounded-sheet border shadow-soft hover:shadow-soft-md cursor-pointer transition-all flex flex-col justify-between group ${
          isSpacious ? 'min-h-[160px]' : 'min-h-[145px]'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-black/5 text-brown-deep font-medium">
              {note.category || t('common.general')}
            </span>
            <span className="text-[10px] text-brown-muted/80 font-light">
              {note.createdAt ? note.createdAt.split('T')[0] : ''}
            </span>
          </div>

          <h3 className="font-display font-medium text-sm text-brown-deep group-hover:text-accent transition-colors mb-1.5 line-clamp-1">
            {note.title || t('home.untitledNote')}
          </h3>

          <p className={`text-xs text-brown-muted leading-relaxed font-light ${isSpacious ? 'line-clamp-4' : 'line-clamp-3'}`}>
            {note.content}
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-black/5 flex items-center justify-between text-[11px] text-brown-muted group-hover:text-brown-deep transition-colors">
          <span>{t('home.readNote')}</span>
          <ArrowLeft className={`w-3 h-3 group-hover:text-accent transition-colors ${isRTL ? '' : 'rotate-180'}`} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto pb-16 animate-fade-in" dir={dir}>
      {/* 1. Welcome & Greeting Card */}
      <section className="pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-sand-200/70 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs text-brown-muted font-light">
                {todayFormattedDate}
              </span>
            </div>

            <h1 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep tracking-tight">
              {t('home.welcome')}, {displayName}
            </h1>

            <p className="text-xs sm:text-sm text-brown-muted max-w-xl leading-relaxed font-light">
              {currentQuote}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0 pt-2 sm:pt-0">
            <button
              type="button"
              onClick={() => openModal('task')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{t('home.emptyActionTask')}</span>
            </button>

            <button
              type="button"
              onClick={() => openModal('note')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-canvas-elevated hover:bg-sand-100/80 border border-sand-200/90 text-brown-deep text-xs font-medium transition-all shadow-soft-sm active:scale-95"
            >
              <Plus className="w-4 h-4 text-sand-500" />
              <span>{t('home.emptyActionNote')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Loading State */}
      {isLoading ? (
        <div className="space-y-6">
          <TaskListSkeleton count={3} />
          <NotesGridSkeleton count={3} />
        </div>
      ) : (
        <>
          {/* =========================================================================
              CASE 1: BOTH TASKS AND NOTES EXIST
              Display side-by-side in balanced columns (2 columns on lg, 1 column on mobile)
             ========================================================================= */}
          {hasTasks && hasNotes && (
            <div className="space-y-6">
              {/* Subtle Summary Strip */}
              <div className="p-3.5 sm:p-4 rounded-sheet bg-canvas-elevated border border-sand-200/80 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sand-100 flex items-center justify-center text-accent shrink-0">
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-brown-deep">
                      {t('home.summaryTasksPending', { count: pendingTasks.length })}{' '}
                      {overdueCount > 0 && (
                        <span className="text-terracotta mr-1.5 font-normal">
                          {t('home.summaryTasksOverdue', { count: overdueCount })}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-brown-muted font-light mt-0.5">
                      {t('home.summaryNotesCount', { count: activeNotes.length })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('tasks')}
                    className="text-xs text-brown-muted hover:text-accent font-medium px-2.5 py-1 rounded-lg hover:bg-sand-100 transition-colors inline-flex items-center gap-1"
                  >
                    <span>{t('home.boardView')}</span>
                    <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                  </button>
                  <span className="text-sand-300">|</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className="text-xs text-brown-muted hover:text-accent font-medium px-2.5 py-1 rounded-lg hover:bg-sand-100 transition-colors inline-flex items-center gap-1"
                  >
                    <span>{t('home.notebookView')}</span>
                    <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                  </button>
                </div>
              </div>

              {/* Two Balanced Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Column 1: Tasks */}
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-sand-200/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-display font-medium text-base sm:text-lg text-brown-deep flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-accent" />
                        <span>{t('home.upcomingTasks')}</span>
                      </h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                        {pendingTasks.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openModal('task')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-brown-deep bg-sand-100/80 hover:bg-sand-200 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{t('tasks.newTask')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('tasks')}
                        className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-medium mr-1"
                      >
                        <span>{t('common.viewAll')}</span>
                        <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {tasksForTwoCols.map(renderTaskCard)}

                    {remainingTasksCount > 0 && (
                      <div className="pt-1 text-center">
                        <button
                          type="button"
                          onClick={() => setActiveTab('tasks')}
                          className="text-xs text-brown-muted hover:text-accent font-medium transition-colors inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-sand-100"
                        >
                          <span>{t('home.viewRemainingTasks', { count: remainingTasksCount })}</span>
                          <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                        </button>
                      </div>
                    )}
                  </div>
                </section>

                {/* Column 2: Notes */}
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-sand-200/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-display font-medium text-base sm:text-lg text-brown-deep flex items-center gap-2">
                        <FileText className="w-4 h-4 text-accent" />
                        <span>{t('home.recentNotes')}</span>
                      </h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                        {activeNotes.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openModal('note')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-brown-deep bg-sand-100/80 hover:bg-sand-200 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{t('notes.newNote')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('notes')}
                        className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-medium mr-1"
                      >
                        <span>{t('common.viewAll')}</span>
                        <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {notesForTwoCols.map((note) => renderNoteCard(note, false))}
                  </div>

                  {activeNotes.length > notesForTwoCols.length && (
                    <div className="pt-1 text-center">
                      <button
                        type="button"
                        onClick={() => setActiveTab('notes')}
                        className="text-xs text-brown-muted hover:text-accent font-medium transition-colors inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-sand-100"
                      >
                        <span>{t('home.viewRemainingNotes', { count: activeNotes.length })}</span>
                        <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                      </button>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* =========================================================================
              CASE 2: NO TASKS, BUT NOTES EXIST
              Notes move directly to top and take full available width, with spacious cards.
             ========================================================================= */}
          {!hasTasks && hasNotes && (
            <div className="space-y-6">
              {/* Gentle, non-intrusive banner */}
              <div className="p-3.5 sm:p-4 rounded-sheet bg-canvas-subtle border border-sand-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-brown-muted">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-sand-200/60 flex items-center justify-center text-accent shrink-0">
                    <CheckSquare className="w-3.5 h-3.5" />
                  </div>
                  <span>{t('home.summaryEmpty')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('task')}
                  className="text-xs text-accent hover:underline font-medium shrink-0 inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('home.summaryEmptyAdd')}</span>
                </button>
              </div>

              {/* Full-width Notes Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-sand-200/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display font-medium text-lg sm:text-xl text-brown-deep flex items-center gap-2">
                      <FileText className="w-5 h-5 text-accent" />
                      <span>{t('home.notebookAndNotes')}</span>
                    </h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                      {activeNotes.length} {t('home.notesCountSuffix')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openModal('note')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brown-deep bg-sand-100/80 hover:bg-sand-200 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('notes.newNote')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('notes')}
                      className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-medium mr-1"
                    >
                      <span>{t('home.notebookView')}</span>
                      <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                    </button>
                  </div>
                </div>

                {/* Spacious responsive grid for notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {notesForFullWidth.map((note) => renderNoteCard(note, true))}
                </div>

                {activeNotes.length > notesForFullWidth.length && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveTab('notes')}
                      className="text-xs text-brown-muted hover:text-accent font-medium transition-colors inline-flex items-center gap-1.5 py-2 px-4 rounded-xl hover:bg-sand-100 border border-sand-200/60"
                    >
                      <span>{t('home.allNotesInNotebook', { count: activeNotes.length })}</span>
                      <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* =========================================================================
              CASE 3: TASKS EXIST, BUT NO NOTES
              Tasks take full available width.
             ========================================================================= */}
          {hasTasks && !hasNotes && (
            <div className="space-y-6">
              {/* Full-width Tasks Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-sand-200/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display font-medium text-lg sm:text-xl text-brown-deep flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-accent" />
                      <span>{t('home.upcomingTasks')}</span>
                    </h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-medium">
                      {pendingTasks.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openModal('task')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brown-deep bg-sand-100/80 hover:bg-sand-200 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('tasks.newTask')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('tasks')}
                      className="text-xs text-accent hover:underline inline-flex items-center gap-1 font-medium mr-1"
                    >
                      <span>{t('home.boardView')}</span>
                      <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                    </button>
                  </div>
                </div>

                {/* 2-column wide grid for tasks on larger screens */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {tasksForFullWidth.map(renderTaskCard)}
                </div>

                {remainingFullTasksCount > 0 && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tasks')}
                      className="text-xs text-brown-muted hover:text-accent font-medium transition-colors inline-flex items-center gap-1.5 py-2 px-4 rounded-xl hover:bg-sand-100 border border-sand-200/60"
                    >
                      <span>{t('home.allTasksInBoard', { count: remainingFullTasksCount })}</span>
                      <ArrowLeft className={`w-3 h-3 ${isRTL ? '' : 'rotate-180'}`} />
                    </button>
                  </div>
                )}
              </section>

              {/* Gentle encouragement for notes */}
              <div className="p-3.5 sm:p-4 rounded-sheet bg-canvas-subtle border border-sand-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-brown-muted">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-sand-200/60 flex items-center justify-center text-sand-500 shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <span>{t('home.notesWaitingEncouragement')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('note')}
                  className="text-xs text-accent hover:underline font-medium shrink-0 inline-flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('home.addFirstNote')}</span>
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              CASE 4: NEITHER TASKS NOR NOTES EXIST
              Clean, compact, central Empty State without huge gaps or unnecessary heights.
             ========================================================================= */}
          {!hasTasks && !hasNotes && (
            <section className="py-10 sm:py-14 px-6 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft text-center max-w-xl mx-auto space-y-5 animate-scale-in my-4">
              <div className="w-14 h-14 rounded-2xl bg-sand-100 text-accent mx-auto flex items-center justify-center shadow-soft-sm">
                <BookOpen className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display font-medium text-lg sm:text-xl text-brown-deep">
                  {t('home.emptyHomeTitle')}
                </h2>
                <p className="text-xs sm:text-sm text-brown-muted max-w-md mx-auto leading-relaxed font-light">
                  {t('home.emptyHomeDesc')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openModal('task')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('home.emptyActionTask')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openModal('note')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sand-100 hover:bg-sand-200 text-brown-deep text-xs sm:text-sm font-medium transition-all border border-sand-200/80 active:scale-95"
                >
                  <Plus className="w-4 h-4 text-sand-500" />
                  <span>{t('home.emptyActionNote')}</span>
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
