import React from 'react';
import { X, Calendar, Tag, Clock, Edit3, Trash2, CheckCircle2 } from './Icons';
import { useAthar } from '../../context/AtharContext';

export default function DetailModal() {
  const { modalState, closeModal, openModal, deleteTask, deleteNote, toggleTaskComplete } = useAthar();
  const { detailItem } = modalState;

  if (modalState.type !== 'detail' || !detailItem) return null;

  const isTask = detailItem.priority !== undefined || detailItem.itemType === 'task';
  const isNote = detailItem.type !== undefined || detailItem.itemType === 'note';

  const handleDelete = () => {
    if (confirm('هل أنت متأكد من رغبتك في حذف هذا العنصر؟')) {
      if (isTask) deleteTask(detailItem.id);
      else if (isNote) deleteNote(detailItem.id);
      closeModal();
    }
  };

  const handleEdit = () => {
    const itemToEdit = { ...detailItem };
    closeModal();
    if (isTask) openModal('task', itemToEdit);
    else if (isNote) openModal('note', itemToEdit);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Dim backdrop */}
      <div
        className="fixed inset-0 bg-sand-900/35 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={closeModal}
      />

      {/* Journal Sheet Container */}
      <div
        className="relative w-full max-w-2xl bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-editorial z-10 my-6 overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="px-8 pt-7 pb-4 flex items-center justify-between border-b border-sand-100">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-xs tracking-wider uppercase text-brown-muted font-medium">
              {isTask ? 'تفاصيل المهمة' : 'ملاحظة شخصية'}
            </span>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Journal Sheet Content */}
        <div className="p-6 sm:p-10 space-y-6">
          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-brown-muted">
            {detailItem.dueDate && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Calendar className="w-3.5 h-3.5" />
                <span>الموعد: {detailItem.dueDate.split('T')[0]}</span>
              </div>
            )}
            {detailItem.dueTime && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Clock className="w-3.5 h-3.5" />
                <span>الساعة: {detailItem.dueTime}</span>
              </div>
            )}
            {detailItem.createdAt && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Clock className="w-3.5 h-3.5" />
                <span>أضيفت: {new Date(detailItem.createdAt).toLocaleDateString('ar-EG')}</span>
              </div>
            )}
            {detailItem.category && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Tag className="w-3.5 h-3.5" />
                <span>{detailItem.category}</span>
              </div>
            )}
            {isTask && (
              <span
                className={`inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-medium ${
                  detailItem.completed || detailItem.status === 'completed'
                    ? 'bg-sage-soft text-sage'
                    : 'bg-sand-100 text-brown-muted'
                }`}
              >
                {detailItem.completed || detailItem.status === 'completed' ? 'مكتملة' : 'قيد التنفيذ'}
              </span>
            )}
          </div>

          {/* Title */}
          <h2 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep leading-relaxed">
            {detailItem.title}
          </h2>

          <div className="w-12 h-0.5 bg-accent/40" />

          {/* Main Body */}
          <div className="text-sm sm:text-base text-brown-deep/85 leading-loose font-normal whitespace-pre-line">
            {detailItem.content || detailItem.notes || detailItem.description || 'لا يوجد نص إضافي.'}
          </div>

          {/* Checklist items if note type is list */}
          {detailItem.items && detailItem.items.length > 0 && (
            <div className="mt-6 pt-6 border-t border-sand-100 space-y-2.5">
              <h4 className="text-xs font-semibold text-brown-muted tracking-wide uppercase mb-3">
                عناصر القائمة
              </h4>
              {detailItem.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      item.done ? 'bg-sage border-sage text-white' : 'border-sand-400 bg-white'
                    }`}
                  >
                    {item.done && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <span className={item.done ? 'line-through text-brown-muted' : 'text-brown-deep'}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Actions Bar */}
          <div className="pt-6 border-t border-sand-200/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isTask && (
                <button
                  type="button"
                  onClick={() => toggleTaskComplete(detailItem.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    detailItem.completed || detailItem.status === 'completed'
                      ? 'bg-sand-200 text-brown-deep hover:bg-sand-300'
                      : 'bg-sage text-white hover:bg-sage/90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {detailItem.completed || detailItem.status === 'completed'
                      ? 'تحديد كغير مكتملة'
                      : 'إكمال المهمة'}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-brown-deep hover:bg-sand-100 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
