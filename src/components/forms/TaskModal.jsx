import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Calendar, Clock, Tag } from '../common/Icons';

export default function TaskModal() {
  const { modalState, closeModal, addTask, updateTask } = useAthar();
  const isOpen = modalState.type === 'task';
  const editingTask = modalState.editingItem;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('شخصي');
  const [priority, setPriority] = useState('medium');
  const [bucket, setBucket] = useState('today');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setCategory(editingTask.category || 'شخصي');
      setPriority(editingTask.priority || 'medium');
      setBucket(editingTask.bucket || 'today');
      setNotes(editingTask.notes || '');

      if (editingTask.dueDate) {
        const parts = editingTask.dueDate.split('T');
        setDueDate(parts[0] || '');
        setDueTime(parts[1]?.slice(0, 5) || '');
      } else {
        setDueDate('');
        setDueTime('');
      }
    } else {
      setTitle('');
      setCategory('شخصي');
      setPriority('medium');
      setBucket('today');
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('18:00');
      setNotes('');
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    let combinedDueDate = null;
    if (bucket !== 'someday' && dueDate) {
      combinedDueDate = dueTime ? `${dueDate}T${dueTime}:00` : `${dueDate}T23:59:59`;
    }

    const payload = {
      title: title.trim(),
      category: category.trim() || 'عام',
      priority,
      bucket,
      dueDate: combinedDueDate,
      dueTime: dueTime || null,
      notes: notes.trim(),
      description: notes.trim(),
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    closeModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={editingTask ? 'تعديل المهمة' : 'مهمة جديدة'}
      subtitle="سجل خطوتك القادمة بكل هدوء ووضوح."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            اسم المهمة *
          </label>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثلاً: إنهاء مراجعة الفصل الثالث من التقرير"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-sm focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Bucket (Time section) */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            موعد التنفيذ
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'today', label: 'اليوم' },
              { id: 'upcoming', label: 'قادمة' },
              { id: 'someday', label: 'بدون موعد' },
            ].map((b) => (
              <button
                type="button"
                key={b.id}
                onClick={() => setBucket(b.id)}
                className={`py-2 text-xs rounded-xl border text-center transition-all ${
                  bucket === b.id
                    ? 'border-accent bg-accent-soft text-accent font-medium'
                    : 'border-sand-200 hover:border-sand-300 text-brown-muted'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Time if not someday */}
        {bucket !== 'someday' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-brown-muted mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>تاريخ الاستحقاق</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brown-muted mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>الوقت المحدد</span>
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        )}

        {/* Priority & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              الأولوية
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'low', label: 'عادية' },
                { id: 'medium', label: 'متوسطة' },
                { id: 'high', label: 'هامة' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setPriority(p.id)}
                  className={`py-1.5 text-xs rounded-lg border text-center transition-all ${
                    priority === p.id
                      ? 'border-brown-deep bg-sand-100 text-brown-deep font-medium'
                      : 'border-sand-200 text-brown-muted'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              التصنيف
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="مثلاً: عمل، قراءة، شخصي"
              className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Linked notes */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            ملاحظات مرتبطة بالمهمة
          </label>
          <textarea
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي تفاصيل أو نقاط تود تذكرها أثناء أداء المهمة..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-xs focus:outline-none focus:border-accent transition-colors resize-none"
          />
        </div>

        {/* Actions */}
        <div className="pt-4 flex items-center justify-end gap-2 border-t border-sand-100">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl text-xs font-medium text-brown-muted hover:bg-sand-100 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-medium bg-accent hover:bg-accent-hover text-white transition-all shadow-soft"
          >
            {editingTask ? 'حفظ التعديلات' : 'إنشاء المهمة'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
