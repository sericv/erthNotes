import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Plus, Trash2, Pin, ListTodo, FileText, Sparkles, CheckSquare } from '../common/Icons';

export default function NoteModal() {
  const { modalState, closeModal, addNote, updateNote, tasks } = useAthar();
  const isOpen = modalState.type === 'note';
  const editingNote = modalState.editingItem;

  const [title, setTitle] = useState('');
  const [type, setType] = useState('text'); // 'text' | 'list' | 'idea' | 'task_linked'
  const [category, setCategory] = useState('تأملات');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState('');
  const [checklistItems, setChecklistItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title || '');
      setType(editingNote.type || 'text');
      setCategory(editingNote.category || 'عام');
      setContent(editingNote.content || '');
      setPinned(editingNote.pinned || false);
      setLinkedTaskId(editingNote.linkedTaskId || '');
      setChecklistItems(editingNote.items || []);
    } else {
      setTitle('');
      setType('text');
      setCategory('تأملات');
      setContent('');
      setPinned(false);
      setLinkedTaskId('');
      setChecklistItems([]);
    }
    setNewItemText('');
  }, [editingNote, isOpen]);

  if (!isOpen) return null;

  const handleAddChecklistItem = () => {
    if (!newItemText.trim()) return;
    setChecklistItems(prev => [...prev, { text: newItemText.trim(), done: false }]);
    setNewItemText('');
  };

  const handleRemoveChecklistItem = (index) => {
    setChecklistItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const payload = {
      title: title.trim(),
      type,
      category: category.trim() || 'عام',
      content: content.trim(),
      pinned,
      linkedTaskId: type === 'task_linked' ? linkedTaskId : null,
      items: type === 'list' ? checklistItems : [],
    };

    if (editingNote) {
      updateNote(editingNote.id, payload);
    } else {
      addNote(payload);
    }
    closeModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title={editingNote ? 'تعديل الملاحظة' : 'ملاحظة جديدة'}
      subtitle="سجل خواطرك وأفكارك في صفحة بيضاء هادئة."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type selector */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            نوع التدوين
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'text', label: 'ملاحظة نصية', icon: FileText },
              { id: 'list', label: 'قائمة مهام', icon: ListTodo },
              { id: 'idea', label: 'فكرة / تأمل', icon: Sparkles },
              { id: 'task_linked', label: 'مرتبطة بمهمة', icon: CheckSquare },
            ].map((t) => {
              const IconComp = t.icon;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setType(t.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs border transition-all ${
                    type === t.id
                      ? 'border-accent bg-accent-soft text-accent font-medium'
                      : 'border-sand-200 text-brown-muted hover:border-sand-300'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            العنوان *
          </label>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان يعبر عن فكرة الملاحظة..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-sm focus:outline-none focus:border-accent"
          />
        </div>

        {/* Linked Task (if type === 'task_linked') */}
        {type === 'task_linked' && (
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              اختر المهمة المرتبطة
            </label>
            <select
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
            >
              <option value="">-- اختر مهمة من قائمة مهامك --</option>
              {tasks.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
        )}

        {/* Category & Pin toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-brown-deep mb-1.5">
              التصنيف
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="مثلاً: قراءات، تأملات، عمل"
              className="w-full px-3.5 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="sm:pt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPinned(!pinned)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs border transition-colors ${
                pinned
                  ? 'border-accent bg-accent-soft text-accent font-medium'
                  : 'border-sand-200 text-brown-muted hover:border-sand-300'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{pinned ? 'مثبتة في المقدمة' : 'تثبيت في المقدمة'}</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            المحتوى
          </label>
          <textarea
            rows="5"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="اكتب أفكارك بتأمل وراحة..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep placeholder:text-sand-400 text-xs sm:text-sm focus:outline-none focus:border-accent transition-colors leading-relaxed"
          />
        </div>

        {/* Checklist management if type === 'list' */}
        {type === 'list' && (
          <div className="p-3.5 rounded-xl bg-sand-100/60 border border-sand-200/60 space-y-3">
            <span className="text-xs font-medium text-brown-deep block">عناصر القائمة:</span>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddChecklistItem();
                  }
                }}
                placeholder="أضف بنداً جديداً واضغط Enter..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-sand-200 bg-white text-xs focus:outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={handleAddChecklistItem}
                className="px-3 py-1.5 bg-brown-deep text-white text-xs rounded-lg hover:bg-brown-espresso transition-colors"
              >
                إضافة
              </button>
            </div>

            {checklistItems.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                {checklistItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-sand-200/80 text-xs">
                    <span className="text-brown-deep">{item.text}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveChecklistItem(idx)}
                      className="text-sand-400 hover:text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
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
            {editingNote ? 'حفظ التعديلات' : 'حفظ الملاحظة'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
