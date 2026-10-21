import React from 'react';

export function CardSkeleton() {
  return (
    <div className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/60 shadow-soft animate-pulse space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-sand-200 rounded-md w-24" />
        <div className="h-4 bg-sand-200 rounded-md w-8" />
      </div>
      <div className="h-6 bg-sand-200/80 rounded-md w-3/4" />
      <div className="h-3 bg-sand-100 rounded-md w-full" />
      <div className="h-3 bg-sand-100 rounded-md w-2/3" />
    </div>
  );
}

export function TaskListSkeleton({ count = 3 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-4 rounded-book bg-canvas-elevated border border-sand-200/60 shadow-soft flex items-start gap-3.5"
        >
          <div className="w-5 h-5 rounded-md bg-sand-200 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-sand-200/80 rounded-md w-1/2" />
            <div className="h-3 bg-sand-100 rounded-md w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotesGridSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-5 rounded-sheet bg-canvas-elevated border border-sand-200/60 shadow-soft space-y-3 h-48 flex flex-col justify-between"
        >
          <div className="space-y-2.5">
            <div className="h-3.5 bg-sand-200 rounded-md w-20" />
            <div className="h-5 bg-sand-200/80 rounded-md w-3/4" />
            <div className="h-3 bg-sand-100 rounded-md w-full" />
            <div className="h-3 bg-sand-100 rounded-md w-4/5" />
          </div>
          <div className="h-3 bg-sand-100 rounded-md w-24 pt-2 border-t border-sand-100" />
        </div>
      ))}
    </div>
  );
}
