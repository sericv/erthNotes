import React from 'react';
import { EmptyTasksArt, EmptyNotesArt, Plus } from './Icons';

export default function EmptyState({
  type = 'notes',
  title = 'لا توجد عناصر هنا بعد',
  description = 'ابدأ بتدوين أول فكرة أو خطوة ترغب في الاحتفاظ بها.',
  actionText,
  onAction
}) {
  const renderIllustration = () => {
    switch (type) {
      case 'tasks':
        return <EmptyTasksArt className="w-24 h-24 text-sand-400 stroke-current mx-auto" />;
      case 'notes':
      default:
        return <EmptyNotesArt className="w-24 h-24 text-sand-400 stroke-current mx-auto" />;
    }
  };

  return (
    <div className="py-16 px-6 text-center max-w-sm mx-auto flex flex-col items-center animate-fade-in">
      <div className="mb-4 p-4 rounded-full bg-sand-100/60 inline-flex items-center justify-center">
        {renderIllustration()}
      </div>
      <h4 className="font-display font-medium text-base text-brown-deep mb-2">
        {title}
      </h4>
      <p className="text-xs text-brown-muted leading-relaxed mb-6 font-light">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sand-200/80 hover:bg-accent hover:text-white text-brown-deep text-xs font-medium transition-all shadow-soft"
        >
          <Plus className="w-4 h-4" />
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
}
