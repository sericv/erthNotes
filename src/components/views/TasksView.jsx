import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Calendar,
  Plus,
  Search,
  Filter,
  SlidersHorizontal,
  Edit3,
  Trash2,
  Check,
  X,
  AlertCircle,
  CheckSquare,
  Square,
  ChevronDown
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import EmptyState from '../common/EmptyState';
import { TaskListSkeleton } from '../common/LoadingSkeleton';

export default function TasksView() {
  const { tasks, toggleTaskComplete, openModal, openDetail, deleteTask, isLoading } = useAthar();

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'completed'
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | 'tomorrow' | 'week' | 'upcoming' | 'nodate' | 'overdue'
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'high' | 'medium' | 'low'
  const [sortBy, setSortBy] = useState('closest_date'); // 'closest_date' | 'newest' | 'oldest' | 'priority'

  // Mobile Filter Drawer State
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Reference dates
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().slice(0, 10);

  const endOfWeek = new Date(now);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  // Top Counters computed directly from real Firebase tasks
  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed || t.status === 'completed').length;
    const pending = total - completed;
    const noDate = tasks.filter((t) => !t.dueDate && !t.completed && t.status !== 'completed').length;

    return { total, completed, pending, noDate };
  }, [tasks]);

  // Helper: check if task is overdue
  const isTaskOverdue = (task) => {
    if (task.completed || task.status === 'completed' || !task.dueDate) return false;
    const due = new Date(task.dueDate);
    return due < now && !task.dueDate.startsWith(todayStr);
  };

  // Helper: format due date string
  const formatDueDateTime = (task) => {
    if (!task.dueDate) return null;
    try {
      const datePart = task.dueDate.split('T')[0];
      const timePart = task.dueTime || (task.dueDate.includes('T') ? task.dueDate.split('T')[1].slice(0, 5) : null);

      const d = new Date(datePart);
      const formattedDate = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d);

      if (timePart) {
        // Format time nicely
        const [hours, minutes] = timePart.split(':');
        const h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'مساءً' : 'صباحًا';
        const h12 = h % 12 || 12;
        return `${formattedDate} — ${h12}:${minutes} ${ampm}`;
      }
      return formattedDate;
    } catch {
      return task.dueDate;
    }
  };

  // Filter & Sort Logic
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const isDone = task.completed || task.status === 'completed';

        // 1. Status Filter
        if (statusFilter === 'pending' && isDone) return false;
        if (statusFilter === 'completed' && !isDone) return false;

        // 2. Date Filter
        if (dateFilter !== 'all') {
          if (dateFilter === 'nodate') {
            if (task.dueDate) return false;
          } else if (dateFilter === 'today') {
            if (!task.dueDate || !task.dueDate.startsWith(todayStr)) return false;
          } else if (dateFilter === 'tomorrow') {
            if (!task.dueDate || !task.dueDate.startsWith(tomorrowStr)) return false;
          } else if (dateFilter === 'week') {
            if (!task.dueDate) return false;
            const due = new Date(task.dueDate);
            if (due < now || due > endOfWeek) return false;
          } else if (dateFilter === 'upcoming') {
            if (!task.dueDate) return false;
            const due = new Date(task.dueDate);
            if (due <= now) return false;
          } else if (dateFilter === 'overdue') {
            if (!isTaskOverdue(task)) return false;
          }
        }

        // 3. Priority Filter
        if (priorityFilter !== 'all') {
          if (task.priority !== priorityFilter) return false;
        }

        // 4. Search Query (Title, Notes/Description, Category)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = task.title && task.title.toLowerCase().includes(q);
          const matchesNotes =
            (task.notes && task.notes.toLowerCase().includes(q)) ||
            (task.description && task.description.toLowerCase().includes(q));
          const matchesCategory = task.category && task.category.toLowerCase().includes(q);

          if (!matchesTitle && !matchesNotes && !matchesCategory) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const isDoneA = a.completed || a.status === 'completed';
        const isDoneB = b.completed || b.status === 'completed';

        // Sorting by chosen criteria
        if (sortBy === 'priority') {
          const weight = { high: 3, medium: 2, low: 1 };
          const pDiff = (weight[b.priority] || 0) - (weight[a.priority] || 0);
          if (pDiff !== 0) return pDiff;
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }

        if (sortBy === 'newest') {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }

        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }

        // Default: 'closest_date'
        // Put uncompleted first, then by closest due date, then tasks without date, then completed
        if (isDoneA !== isDoneB) return isDoneA ? 1 : -1;

        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;

        // Both have no date: newest first
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [tasks, statusFilter, dateFilter, priorityFilter, searchQuery, sortBy, todayStr, tomorrowStr]);

  // Grouping for visual display (when not actively filtered by a single status/date)
  const isFiltered =
    statusFilter !== 'all' ||
    dateFilter !== 'all' ||
    priorityFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'closest_date';

  const grouped = useMemo(() => {
    if (isFiltered) {
      return null;
    }
    const withDueDate = filteredTasks.filter(
      (t) => !t.completed && t.status !== 'completed' && t.dueDate
    );
    const withoutDueDate = filteredTasks.filter(
      (t) => !t.completed && t.status !== 'completed' && !t.dueDate
    );
    const completedList = filteredTasks.filter(
      (t) => t.completed || t.status === 'completed'
    );

    return { withDueDate, withoutDueDate, completedList };
  }, [filteredTasks, isFiltered]);

  const resetFilters = () => {
    setStatusFilter('all');
    setDateFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
    setSortBy('closest_date');
  };

  const hasActiveFilters =
    statusFilter !== 'all' ||
    dateFilter !== 'all' ||
    priorityFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'closest_date';

  const priorityLabels = {
    high: { text: 'عالية', color: 'bg-accent-soft text-accent' },
    medium: { text: 'متوسطة', color: 'bg-sand-100 text-brown-deep' },
    low: { text: 'منخفضة', color: 'bg-sand-100/70 text-brown-muted' },
  };

  // Render individual Task Card
  const renderTaskCard = (task) => {
    const isDone = task.completed || task.status === 'completed';
    const overdue = isTaskOverdue(task);
    const priorityInfo = priorityLabels[task.priority] || priorityLabels.medium;
    const formattedDue = formatDueDateTime(task);

    return (
      <div
        key={task.id}
        className={`group p-4 rounded-sheet border transition-all duration-200 ${
          isDone
            ? 'bg-canvas-subtle/50 border-sand-200/60 opacity-80'
            : overdue
            ? 'bg-canvas-elevated border-accent/40 shadow-soft hover:shadow-soft-md'
            : 'bg-canvas-elevated border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300'
        }`}
      >
        <div className="flex items-start gap-3.5">
          {/* Checkbox */}
          <button
            type="button"
            onClick={() => toggleTaskComplete(task.id)}
            className={`mt-0.5 w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center shrink-0 ${
              isDone
                ? 'bg-sage border-sage text-white'
                : 'border-sand-400 group-hover:border-accent bg-white'
            }`}
            title={isDone ? 'تحديد كغير مكتملة' : 'إكمال المهمة'}
          >
            {isDone && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
          </button>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  onClick={() => openDetail(task, 'task')}
                  className={`font-medium text-sm sm:text-base transition-colors cursor-pointer ${
                    isDone
                      ? 'line-through text-brown-muted'
                      : 'text-brown-deep group-hover:text-accent'
                  }`}
                >
                  {task.title}
                </span>

                {/* Status Badges */}
                {isDone ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-sage-soft text-sage">
                    مكتملة
                  </span>
                ) : overdue ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-red-50 text-red-600 border border-red-200">
                    متأخرة
                  </span>
                ) : task.dueDate && task.dueDate.startsWith(todayStr) ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-sand-200 text-brown-deep">
                    اليوم
                  </span>
                ) : null}

                {/* Priority */}
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${priorityInfo.color}`}>
                  أولوية {priorityInfo.text}
                </span>

                {/* Category */}
                {task.category && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                    {task.category}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => openModal('task', task)}
                  className="p-1.5 text-sand-400 hover:text-brown-deep rounded-lg hover:bg-sand-100 transition-colors"
                  title="تعديل"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('هل أنت متأكد من حذف هذه المهمة من السحاب؟')) {
                      deleteTask(task.id);
                    }
                  }}
                  className="p-1.5 text-sand-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Metadata (Due Date, Added Date, Completed Time) */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brown-muted mt-1 font-light">
              {/* Due Date Display */}
              {formattedDue ? (
                <span className={`flex items-center gap-1.5 font-medium ${overdue ? 'text-red-600' : 'text-brown-deep/80'}`}>
                  <Calendar className="w-3.5 h-3.5" />
                  <span>موعد التنفيذ: {formattedDue}</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-sand-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>بدون موعد</span>
                </span>
              )}

              {/* Added date */}
              {task.createdAt && (
                <span>
                  أضيفت:{' '}
                  {new Date(task.createdAt).toLocaleDateString('ar-EG', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}

              {/* Completed timestamp */}
              {isDone && task.completedAt && (
                <span className="text-sage font-medium">
                  أنجزت في:{' '}
                  {new Date(task.completedAt).toLocaleTimeString('ar-EG', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>

            {/* Notes / Description */}
            {(task.notes || task.description) && (
              <p
                onClick={() => openDetail(task, 'task')}
                className="mt-2.5 text-xs text-brown-muted bg-sand-50/80 p-2.5 rounded-xl border border-sand-100 cursor-pointer line-clamp-2 font-light leading-relaxed"
              >
                {task.notes || task.description}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* 1. Header with Page Title & Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep tracking-tight">
            المهام والخطوات
          </h1>
          <p className="text-xs sm:text-sm text-brown-muted font-light mt-1">
            سجل شامل لكافة مهامك وخطواتك القادمة والمنجزة مباشرة من السحاب.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal('task')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.2]" />
          <span>مهمة جديدة</span>
        </button>
      </div>

      {/* 2. Top Metric Counters Ribbon (Directly from Firebase) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tasks */}
        <div
          onClick={() => {
            setStatusFilter('all');
            setDateFilter('all');
          }}
          className={`p-4 rounded-sheet bg-canvas-elevated border transition-all cursor-pointer shadow-soft hover:shadow-soft-md ${
            statusFilter === 'all' && dateFilter === 'all' ? 'border-brown-deep/40 ring-1 ring-brown-deep/20' : 'border-sand-200/80'
          }`}
        >
          <span className="text-[11px] text-brown-muted block mb-1">إجمالي المهام</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : counts.total}
            </span>
            <span className="text-[10px] text-brown-muted font-light">مهمة</span>
          </div>
        </div>

        {/* Pending Tasks */}
        <div
          onClick={() => {
            setStatusFilter('pending');
            setDateFilter('all');
          }}
          className={`p-4 rounded-sheet bg-canvas-elevated border transition-all cursor-pointer shadow-soft hover:shadow-soft-md ${
            statusFilter === 'pending' ? 'border-accent/50 ring-1 ring-accent/30' : 'border-sand-200/80'
          }`}
        >
          <span className="text-[11px] text-brown-muted block mb-1">غير المكتملة</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-accent">
              {isLoading ? '...' : counts.pending}
            </span>
            <span className="text-[10px] text-brown-muted font-light">بانتظار الإنجاز</span>
          </div>
        </div>

        {/* No Date Tasks */}
        <div
          onClick={() => {
            setDateFilter('nodate');
            setStatusFilter('pending');
          }}
          className={`p-4 rounded-sheet bg-canvas-elevated border transition-all cursor-pointer shadow-soft hover:shadow-soft-md ${
            dateFilter === 'nodate' ? 'border-sand-400 ring-1 ring-sand-300' : 'border-sand-200/80'
          }`}
        >
          <span className="text-[11px] text-brown-muted block mb-1">بدون موعد</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-brown-muted">
              {isLoading ? '...' : counts.noDate}
            </span>
            <span className="text-[10px] text-brown-muted font-light">غير محددة</span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div
          onClick={() => {
            setStatusFilter('completed');
            setDateFilter('all');
          }}
          className={`p-4 rounded-sheet bg-canvas-elevated border transition-all cursor-pointer shadow-soft hover:shadow-soft-md ${
            statusFilter === 'completed' ? 'border-sage/50 ring-1 ring-sage/30' : 'border-sand-200/80'
          }`}
        >
          <span className="text-[11px] text-brown-muted block mb-1">المكتملة</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-sage">
              {isLoading ? '...' : counts.completed}
            </span>
            <span className="text-[10px] text-brown-muted font-light">تمت بنجاح</span>
          </div>
        </div>
      </div>

      {/* 3. Search & Main Filter Controls Toolbar */}
      <div className="bg-canvas-elevated rounded-sheet p-4 border border-sand-200/90 shadow-soft space-y-3.5">
        {/* Search Input & Mobile Filter Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-sand-400 absolute right-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في جميع المهام والملاحظات والتصنيفات..."
              className="w-full pr-10 pl-4 py-2 bg-sand-50/60 rounded-xl border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-2.5 text-sand-400 hover:text-brown-deep"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/60 text-xs font-medium text-brown-deep"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>تصفية</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-accent" />
            )}
          </button>
        </div>

        {/* Desktop Filter Row (Clean, single/double row, no clutter) */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-sand-100">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Status Selector Pills */}
            <div className="inline-flex rounded-xl bg-sand-100/70 p-1 border border-sand-200/60">
              {[
                { id: 'all', label: 'الكل' },
                { id: 'pending', label: 'غير مكتملة' },
                { id: 'completed', label: 'مكتملة' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-3 py-1 rounded-lg transition-all text-xs ${
                    statusFilter === s.id
                      ? 'bg-canvas-elevated text-brown-deep font-medium shadow-soft'
                      : 'text-brown-muted hover:text-brown-deep'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="h-4 w-px bg-sand-200 mx-1" />

            {/* Due Date Filter */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-brown-muted">الموعد:</span>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
              >
                <option value="all">كل المواعيد</option>
                <option value="today">اليوم</option>
                <option value="tomorrow">غدًا</option>
                <option value="week">هذا الأسبوع</option>
                <option value="upcoming">قادمة</option>
                <option value="nodate">بدون موعد</option>
                <option value="overdue">متأخرة</option>
              </select>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-brown-muted">الأولوية:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent"
              >
                <option value="all">كل الأولويات</option>
                <option value="high">عالية</option>
                <option value="medium">متوسطة</option>
                <option value="low">منخفضة</option>
              </select>
            </div>
          </div>

          {/* Sorting & Reset */}
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-brown-muted" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/50 text-xs text-brown-deep focus:outline-none focus:border-accent font-medium"
              >
                <option value="closest_date">الأقرب موعدًا</option>
                <option value="newest">الأحدث إضافة</option>
                <option value="oldest">الأقدم إضافة</option>
                <option value="priority">الأولوية</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-accent hover:underline px-2 py-1"
              >
                إعادة تعيين
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Tasks List & Visual Grouping Presentation */}
      {isLoading ? (
        <TaskListSkeleton count={4} />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          type="tasks"
          title="لا توجد مهام مطابقة للفلترة الحالية"
          description={
            hasActiveFilters
              ? 'جرّب إعادة تعيين الفلاتر أو تغيير كلمة البحث.'
              : 'ابدأ بإضافة أول مهمة في مساحتك السحابية.'
          }
          actionText={hasActiveFilters ? 'إعادة ضبط الفلاتر' : 'إنشاء مهمة جديدة'}
          onAction={hasActiveFilters ? resetFilters : () => openModal('task')}
        />
      ) : isFiltered ? (
        /* Flat filtered view when user selected specific filters or search */
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-brown-muted px-1">
            <span>النتائج المطابقة ({filteredTasks.length})</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-accent hover:underline"
              >
                عرض كل المهام الافتراضي
              </button>
            )}
          </div>
          {filteredTasks.map((task) => renderTaskCard(task))}
        </div>
      ) : (
        /* Default Visual Grouping: [المهام ذات الموعد] -> [المهام بدون موعد] -> [المهام المكتملة] */
        <div className="space-y-8">
          {/* Section 1: Scheduled Tasks with Due Date */}
          {grouped.withDueDate.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-sand-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  <h2 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                    المهام المجدولة بمواعيد
                  </h2>
                </div>
                <span className="text-xs text-brown-muted font-light">
                  {grouped.withDueDate.length} مهام
                </span>
              </div>
              <div className="space-y-3">
                {grouped.withDueDate.map((task) => renderTaskCard(task))}
              </div>
            </div>
          )}

          {/* Section 2: Tasks without Due Date */}
          {grouped.withoutDueDate.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-sand-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sand-400" />
                  <h2 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                    مهام بدون موعد
                  </h2>
                </div>
                <span className="text-xs text-brown-muted font-light">
                  {grouped.withoutDueDate.length} مهام
                </span>
              </div>
              <div className="space-y-3">
                {grouped.withoutDueDate.map((task) => renderTaskCard(task))}
              </div>
            </div>
          )}

          {/* Section 3: Completed Tasks */}
          {grouped.completedList.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-b border-sand-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sage" />
                  <h2 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                    المهام المكتملة
                  </h2>
                </div>
                <span className="text-xs text-brown-muted font-light">
                  {grouped.completedList.length} مهام منجزة
                </span>
              </div>
              <div className="space-y-3">
                {grouped.completedList.map((task) => renderTaskCard(task))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Mobile Filter Modal / Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-sand-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
          />

          <div
            className="relative w-full max-w-md bg-canvas-elevated rounded-t-sheet sm:rounded-sheet border border-sand-200 shadow-editorial z-10 p-6 space-y-5 animate-scale-in"
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-sand-100 pb-3">
              <h3 className="font-display font-medium text-base text-brown-deep flex items-center gap-2">
                <Filter className="w-4 h-4 text-accent" />
                <span>تصفية وترتيب المهام</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 text-sand-500 hover:text-brown-deep"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter options */}
            <div className="space-y-4 text-xs">
              {/* Status */}
              <div>
                <label className="block text-brown-deep font-medium mb-1.5">الحالة</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'all', label: 'الكل' },
                    { id: 'pending', label: 'غير مكتملة' },
                    { id: 'completed', label: 'مكتملة' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStatusFilter(s.id)}
                      className={`py-2 rounded-xl border text-center transition-all ${
                        statusFilter === s.id
                          ? 'border-accent bg-accent-soft text-accent font-medium'
                          : 'border-sand-200 text-brown-muted'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-brown-deep font-medium mb-1.5">الموعد</label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-sand-200 bg-sand-50 text-brown-deep text-xs focus:outline-none focus:border-accent"
                >
                  <option value="all">كل المواعيد</option>
                  <option value="today">اليوم</option>
                  <option value="tomorrow">غدًا</option>
                  <option value="week">هذا الأسبوع</option>
                  <option value="upcoming">قادمة</option>
                  <option value="nodate">بدون موعد</option>
                  <option value="overdue">متأخرة</option>
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-brown-deep font-medium mb-1.5">الأولوية</label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-sand-200 bg-sand-50 text-brown-deep text-xs focus:outline-none focus:border-accent"
                >
                  <option value="all">كل الأولويات</option>
                  <option value="high">عالية</option>
                  <option value="medium">متوسطة</option>
                  <option value="low">منخفضة</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-brown-deep font-medium mb-1.5">الترتيب</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-sand-200 bg-sand-50 text-brown-deep text-xs focus:outline-none focus:border-accent font-medium"
                >
                  <option value="closest_date">الأقرب موعدًا</option>
                  <option value="newest">الأحدث إضافة</option>
                  <option value="oldest">الأقدم إضافة</option>
                  <option value="priority">الأولوية</option>
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-sand-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-brown-muted hover:text-accent"
              >
                إعادة تعيين الفلاتر
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors"
              >
                تطبيق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
