import React, { useMemo } from 'react';
import {
  History,
  CheckCircle2,
  Clock
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import EmptyState from '../common/EmptyState';
import { TaskListSkeleton } from '../common/LoadingSkeleton';

export default function TimelineView() {
  const { tasks, isLoading, openDetail, t, formatDate, dir, isRTL } = useAthar();

  // Filter only completed tasks that have completedAt recorded
  const completedTasks = useMemo(() => {
    return tasks.filter((t) => (t.completed || t.status === 'completed') && t.completedAt);
  }, [tasks]);

  // Format time of completion
  const formatTime = (isoString) => {
    try {
      const d = new Date(isoString);
      return new Intl.DateTimeFormat(isRTL ? 'ar-SA' : 'en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(d);
    } catch {
      return '';
    }
  };

  // Group completed tasks by completion date (most recently completed at the top)
  const groupedTasks = useMemo(() => {
    const sorted = [...completedTasks].sort(
      (a, b) => new Date(b.completedAt) - new Date(a.completedAt)
    );

    const map = {};
    sorted.forEach((task) => {
      const d = new Date(task.completedAt);
      const dateKey = formatDate(d, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(task);
    });

    return map;
  }, [completedTasks, formatDate]);

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-fade-in" dir={dir}>
      {/* Header */}
      <div>
        <h1 className="font-display font-medium text-2xl text-brown-deep tracking-tight">
          {t('timeline.title')}
        </h1>
        <p className="text-xs text-brown-muted font-light mt-0.5">
          {t('timeline.subtitle')}
        </p>
      </div>

      {isLoading ? (
        <TaskListSkeleton count={4} />
      ) : Object.keys(groupedTasks).length === 0 ? (
        <EmptyState
          type="tasks"
          title={t('timeline.emptyTitle')}
          description={t('timeline.emptyDesc')}
        />
      ) : (
        <div className={`relative space-y-10 ${isRTL ? 'pr-4 sm:pr-8' : 'pl-4 sm:pl-8'}`}>
          {/* Vertical Connecting Line */}
          <div
            className={`absolute top-4 bottom-4 w-px bg-sand-200 ${
              isRTL ? 'right-7' : 'left-7'
            }`}
          />

          {Object.entries(groupedTasks).map(([date, items]) => (
            <div key={date} className="space-y-4 relative">
              {/* Date node divider */}
              <div className="flex items-center gap-3">
                <div className="relative z-10 w-6 h-6 rounded-full bg-sand-200 border-2 border-canvas flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-sage" />
                </div>
                <h3 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                  {date}
                </h3>
              </div>

              {/* Event Cards under this date */}
              <div className={`space-y-3 ${isRTL ? 'mr-7 sm:mr-8' : 'ml-7 sm:ml-8'}`}>
                {items.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => openDetail(task, 'task')}
                    className="p-4 rounded-book bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-sage-soft border border-sage-border flex-shrink-0 mt-0.5 text-sage">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-medium text-sm text-brown-deep group-hover:text-accent transition-colors">
                            {task.title}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-sage-soft text-sage">
                            {t('tasks.columns.completed')}
                          </span>
                          {task.category && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                              {task.category}
                            </span>
                          )}
                        </div>
                        {(task.notes || task.description) && (
                          <p className="text-xs text-brown-muted leading-relaxed font-light line-clamp-2">
                            {task.notes || task.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 text-xs text-brown-muted flex-shrink-0 self-start sm:self-center ${
                        isRTL ? 'pr-9 sm:pr-0' : 'pl-9 sm:pl-0'
                      }`}
                    >
                      <span className="text-[11px] text-brown-muted/80">
                        {t('timeline.completedAtPrefix')}
                      </span>
                      <div className="flex items-center gap-1 font-medium text-brown-deep">
                        <Clock className="w-3 h-3 text-sand-500" />
                        <span className="text-[11px]">{formatTime(task.completedAt)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
