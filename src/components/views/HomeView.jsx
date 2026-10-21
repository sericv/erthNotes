import React from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  ArrowLeft,
  Check
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import EmptyState from '../common/EmptyState';
import { TaskListSkeleton, NotesGridSkeleton } from '../common/LoadingSkeleton';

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
  } = useAthar();

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter(
    (t) => t.bucket === 'today' || (t.dueDate && t.dueDate.startsWith(todayStr))
  );

  const pendingToday = todayTasks.filter((t) => !t.completed && t.status !== 'completed');
  const completedToday = todayTasks.filter((t) => t.completed || t.status === 'completed');

  // Recent 3 notes
  const recentNotes = notes.slice(0, 3);

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* Editorial Welcome Header */}
      <section className="pt-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-xs uppercase tracking-widest text-brown-muted font-medium">
            مساحتك الهادئة
          </span>
        </div>

        <h1 className="font-display font-medium text-2xl sm:text-4xl text-brown-deep tracking-tight mb-3">
          مرحبًا بك مجددًا
        </h1>

        <p className="text-sm sm:text-base text-brown-muted max-w-xl leading-relaxed font-light">
          {currentQuote}
        </p>
      </section>

      {/* 3 Balanced Summary Cards (Pure Firebase Real Data) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Remaining Tasks Today */}
        <div
          onClick={() => setActiveTab('tasks')}
          className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/80 shadow-soft hover:border-sand-300 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brown-muted">المهام المتبقية</span>
            <div className="w-8 h-8 rounded-xl bg-sand-100 flex items-center justify-center text-brown-muted group-hover:text-accent transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : pendingToday.length}
            </span>
            <span className="text-xs text-brown-muted font-light">مهمة لليوم</span>
          </div>
        </div>

        {/* Completed Tasks Today */}
        <div
          onClick={() => setActiveTab('tasks')}
          className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/80 shadow-soft hover:border-sand-300 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brown-muted">المهام المنجزة</span>
            <div className="w-8 h-8 rounded-xl bg-sage-soft flex items-center justify-center text-sage">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : completedToday.length}
            </span>
            <span className="text-xs text-brown-muted font-light">تم إنجازها اليوم</span>
          </div>
        </div>

        {/* Notes Count */}
        <div
          onClick={() => setActiveTab('notes')}
          className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/80 shadow-soft hover:border-sand-300 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-brown-muted">الملاحظات المدونة</span>
            <div className="w-8 h-8 rounded-xl bg-sand-100 flex items-center justify-center text-brown-muted group-hover:text-accent transition-colors">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : notes.length}
            </span>
            <span className="text-xs text-brown-muted font-light">فكرة وتدوينة</span>
          </div>
        </div>
      </section>

      {/* Section "اليوم" - Today's Interactive Tasks Timeline */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-sand-200 pb-3">
          <div>
            <h2 className="font-display font-medium text-lg sm:text-xl text-brown-deep">
              اليوم
            </h2>
            <p className="text-xs text-brown-muted font-light mt-0.5">
              خطواتك ومهامك المجدولة لهذا اليوم
            </p>
          </div>

          <button
            type="button"
            onClick={() => openModal('task', { bucket: 'today' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brown-deep bg-sand-100 hover:bg-sand-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة مهمة لليوم</span>
          </button>
        </div>

        {isLoading ? (
          <TaskListSkeleton count={2} />
        ) : pendingToday.length === 0 && completedToday.length === 0 ? (
          <EmptyState
            type="tasks"
            title="لا توجد مهام مسجلة لليوم"
            description="يومك هادئ وصافٍ. هل هناك خطوة صغيرة تود جدولتها لليوم؟"
            actionText="إضافة خطوة لليوم"
            onAction={() => openModal('task', { bucket: 'today' })}
          />
        ) : (
          <div className="space-y-6">
            {/* Active / Pending Tasks */}
            {pendingToday.length > 0 && (
              <div className="space-y-3">
                {pendingToday.map((task) => (
                  <div
                    key={task.id}
                    className="group relative p-4 rounded-book bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300 transition-all flex items-start gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(task.id)}
                      className="mt-0.5 w-5 h-5 rounded-md border-2 border-sand-400 group-hover:border-accent bg-white flex items-center justify-center transition-colors shrink-0"
                      title="تحديد كمكتملة"
                    >
                      <span className="sr-only">تحديد</span>
                    </button>

                    <div className="flex-1 min-w-0" onClick={() => openDetail(task, 'task')}>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-medium text-sm text-brown-deep group-hover:text-accent transition-colors cursor-pointer">
                          {task.title}
                        </h3>
                        {task.priority === 'high' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-soft text-accent font-medium">
                            أولوية هامة
                          </span>
                        )}
                        {task.category && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                            {task.category}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-brown-muted">
                        {task.dueTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-sand-500" />
                            <span>الموعد: {task.dueTime}</span>
                          </span>
                        )}
                        {task.dueDate && !task.dueTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-sand-500" />
                            <span>الموعد: {task.dueDate.split('T')[0]}</span>
                          </span>
                        )}
                        {task.createdAt && (
                          <span>
                            أضيفت:{' '}
                            {new Date(task.createdAt).toLocaleTimeString('ar-EG', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>

                      {(task.notes || task.description) && (
                        <p className="mt-2 text-xs text-brown-muted/90 bg-sand-50 p-2 rounded-lg border border-sand-100 line-clamp-2 font-light">
                          {task.notes || task.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Completed Tasks section for Today */}
            {completedToday.length > 0 && (
              <div className="pt-2 border-t border-sand-200/60">
                <span className="text-xs font-semibold text-brown-muted uppercase tracking-wider block mb-3">
                  المهام المنجزة اليوم ({completedToday.length})
                </span>
                <div className="space-y-2">
                  {completedToday.map((task) => (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-book bg-canvas-subtle/50 border border-sand-200/60 transition-all flex items-start gap-3 opacity-75 hover:opacity-100"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="mt-0.5 w-5 h-5 rounded-md bg-sage border-2 border-sage text-white flex items-center justify-center transition-transform hover:scale-105 shrink-0"
                        title="إلغاء الإكمال"
                      >
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </button>

                      <div className="flex-1 min-w-0" onClick={() => openDetail(task, 'task')}>
                        <span className="line-through text-brown-muted text-xs sm:text-sm font-normal block truncate cursor-pointer">
                          {task.title}
                        </span>
                        {task.completedAt && (
                          <span className="text-[10px] text-brown-muted/70 mt-0.5 block">
                            أُنجزت في:{' '}
                            {new Date(task.completedAt).toLocaleTimeString('ar-EG', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Recent Notes Preview Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-sand-200 pb-3">
          <div>
            <h2 className="font-display font-medium text-lg sm:text-xl text-brown-deep">
              المفكرة وآخر التدوينات
            </h2>
            <p className="text-xs text-brown-muted font-light mt-0.5">
              خواطرك وأفكارك المحفوظة في مساحتك
            </p>
          </div>
          {notes.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
            >
              <span>عرض كل الملاحظات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isLoading ? (
          <NotesGridSkeleton count={3} />
        ) : recentNotes.length === 0 ? (
          <EmptyState
            type="notes"
            title="لا توجد ملاحظات مسجلة بعد"
            description="صفحة دفترك هادئة وبانتظار تدوينك الأول."
            actionText="تدوين أول ملاحظة"
            onAction={() => openModal('note')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recentNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => openDetail(note, 'note')}
                className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:border-sand-300 hover:shadow-soft-md cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                      {note.category || 'عام'}
                    </span>
                    <span className="text-[10px] text-sand-500">
                      {note.createdAt ? note.createdAt.split('T')[0] : ''}
                    </span>
                  </div>
                  <h3 className="font-display font-medium text-sm text-brown-deep group-hover:text-accent transition-colors mb-2 line-clamp-1">
                    {note.title}
                  </h3>
                  <p className="text-xs text-brown-muted leading-relaxed line-clamp-3 font-light">
                    {note.content}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-sand-100 flex items-center justify-between text-[11px] text-brown-muted">
                  <span>قراءة الملاحظة</span>
                  <ArrowLeft className="w-3 h-3 group-hover:text-accent transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
