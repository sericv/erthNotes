import React, { useMemo } from 'react';
import {
  CheckCircle2,
  FileText,
  CalendarDays,
  Sparkles,
  Feather,
  History
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';

export default function InsightsView() {
  const { stats, activity, t, dir, isRTL } = useAthar();

  // Balance between Action (Tasks) and Reflection (Notes)
  const totalEntries = stats.totalCompleted + stats.totalNotes;
  const tasksPercent =
    totalEntries > 0 ? Math.round((stats.totalCompleted / totalEntries) * 100) : 50;
  const notesPercent = 100 - tasksPercent;

  // Real Weekly activity distribution from Firebase
  const weekDays = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];

    // Count real activity logs in last 7 days
    activity.forEach((act) => {
      if (act.createdAt) {
        const d = new Date(act.createdAt);
        const dayIdx = d.getDay();
        counts[dayIdx] += 1;
      }
    });

    const locale = isRTL ? 'ar-SA' : 'en-US';
    // Helper to get day name for index (0: Sunday, ..., 6: Saturday)
    const getDayName = (dayIndex) => {
      // 2026-01-04 is a Sunday
      const sample = new Date(2026, 0, 4 + dayIndex);
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(sample);
    };

    return [
      { day: getDayName(6), val: counts[6] },
      { day: getDayName(0), val: counts[0] },
      { day: getDayName(1), val: counts[1] },
      { day: getDayName(2), val: counts[2] },
      { day: getDayName(3), val: counts[3] },
      { day: getDayName(4), val: counts[4] },
      { day: getDayName(5), val: counts[5] },
    ];
  }, [activity, isRTL]);

  const maxVal = Math.max(...weekDays.map((w) => w.val), 1);

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-fade-in" dir={dir}>
      {/* Editorial Title */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <Feather className="w-4 h-4 text-accent" />
          <span className="text-xs uppercase tracking-widest text-brown-muted font-medium">
            {t('insights.reflections')}
          </span>
        </div>
        <h1 className="font-display font-medium text-2xl text-brown-deep tracking-tight">
          {t('insights.title')}
        </h1>
        <p className="text-xs text-brown-muted font-light mt-0.5">
          {t('insights.subtitle')}
        </p>
      </div>

      {/* 4 Soft Real Stat Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Completed Tasks */}
        <div className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft">
          <div className="flex items-center justify-between mb-3 text-brown-muted">
            <span className="text-xs">{t('insights.completedTasks')}</span>
            <CheckCircle2 className="w-4 h-4 text-sage" />
          </div>
          <span className="font-display font-medium text-2xl sm:text-3xl text-brown-deep">
            {stats.totalCompleted}
          </span>
          <span className="text-[10px] text-brown-muted block mt-1">
            {t('insights.completedSubtitle')}
          </span>
          {stats.subtasksTotal > 0 && (
            <span className="text-[10px] text-accent block mt-0.5">
              {t('tasks.subtasks.subtasksMetric', {
                completed: stats.subtasksCompleted,
                total: stats.subtasksTotal,
              })}
            </span>
          )}
        </div>

        {/* Written Notes */}
        <div className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft">
          <div className="flex items-center justify-between mb-3 text-brown-muted">
            <span className="text-xs">{t('insights.totalNotes')}</span>
            <FileText className="w-4 h-4 text-brown-muted" />
          </div>
          <span className="font-display font-medium text-2xl sm:text-3xl text-brown-deep">
            {stats.totalNotes}
          </span>
          <span className="text-[10px] text-brown-muted block mt-1">
            {t('insights.notesSubtitle')}
          </span>
        </div>

        {/* Total Activities Recorded */}
        <div className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft">
          <div className="flex items-center justify-between mb-3 text-brown-muted">
            <span className="text-xs">{t('insights.activityTotal')}</span>
            <History className="w-4 h-4 text-accent" />
          </div>
          <span className="font-display font-medium text-2xl sm:text-3xl text-brown-deep">
            {activity.length}
          </span>
          <span className="text-[10px] text-brown-muted block mt-1">
            {t('insights.activitySubtitle')}
          </span>
        </div>

        {/* Active Days */}
        <div className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft">
          <div className="flex items-center justify-between mb-3 text-brown-muted">
            <span className="text-xs">{t('insights.activeDays')}</span>
            <CalendarDays className="w-4 h-4 text-accent" />
          </div>
          <span className="font-display font-medium text-2xl sm:text-3xl text-brown-deep">
            {stats.activeDaysCount}
          </span>
          <span className="text-[10px] text-brown-muted block mt-1">
            {t('insights.activeDaysSubtitle')}
          </span>
        </div>
      </div>

      {/* Gentle Weekly Rhythm Chart */}
      <div className="p-6 sm:p-8 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-medium text-base text-brown-deep">
              {t('insights.weeklyRhythm')}
            </h3>
            <p className="text-xs text-brown-muted font-light mt-0.5">
              {t('insights.weeklyRhythmDesc')}
            </p>
          </div>
          <div className="text-xs text-brown-muted bg-sand-100 px-3 py-1 rounded-full">
            {t('insights.realtimeUpdate')}
          </div>
        </div>

        {/* Minimal Bar Chart */}
        <div className="h-40 flex items-end justify-between gap-3 pt-6 border-b border-sand-100 pb-2">
          {weekDays.map((item, idx) => {
            const heightPercent = Math.max(
              Math.round((item.val / maxVal) * 100),
              item.val > 0 ? 15 : 4
            );
            return (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
              >
                <span className="text-[10px] text-brown-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.val}
                </span>
                <div className="w-full max-w-[28px] bg-sand-100 rounded-t-lg overflow-hidden flex flex-col justify-end transition-all">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      item.val > 0 ? 'bg-accent/80 group-hover:bg-accent' : 'bg-sand-200'
                    }`}
                  />
                </div>
                <span className="text-[11px] text-brown-muted/90 whitespace-nowrap">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Balance of Traces */}
      <div className="p-6 sm:p-8 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft space-y-4">
        <div>
          <h3 className="font-display font-medium text-base text-brown-deep">
            {t('insights.spaceBalance')}
          </h3>
          <p className="text-xs text-brown-muted font-light mt-0.5">
            {t('insights.spaceBalanceDesc')}
          </p>
        </div>

        {/* Multi-segment Progress Bar */}
        <div className="w-full h-3 rounded-full bg-sand-100 overflow-hidden flex">
          <div
            style={{ width: `${tasksPercent}%` }}
            className="bg-sage transition-all"
            title={t('insights.taskBalance', { percent: tasksPercent })}
          />
          <div
            style={{ width: `${notesPercent}%` }}
            className="bg-accent transition-all"
            title={t('insights.notesBalance', { percent: notesPercent })}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-around gap-4 pt-2 text-xs text-brown-muted">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-sage" />
            <span>{t('insights.taskBalance', { percent: tasksPercent })}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-accent" />
            <span>{t('insights.notesBalance', { percent: notesPercent })}</span>
          </div>
        </div>
      </div>

      {/* Poetic Reflection Card */}
      <div className="p-6 rounded-sheet bg-canvas-subtle border border-sand-200/90 flex items-start gap-4">
        <div className="p-2.5 rounded-xl bg-accent-soft text-accent shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-display font-medium text-sm text-brown-deep mb-1">
            {t('insights.quoteTitle')}
          </h4>
          <p className="text-xs text-brown-muted leading-relaxed font-light">
            {t('insights.quoteText')}
          </p>
        </div>
      </div>
    </div>
  );
}
