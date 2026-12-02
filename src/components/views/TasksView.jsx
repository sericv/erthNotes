import React, { useState, useMemo, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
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
  ChevronDown,
  StickyNote,
  FileText,
  Tag,
  Circle,
  GripVertical,
  Layers,
  User,
  ListTodo,
  ArrowLeft,
} from '../common/Icons';
import { useAthar } from '../../context/AtharContext';
import { TaskListSkeleton } from '../common/LoadingSkeleton';
import WeeklyReportModal from '../forms/WeeklyReportModal';
import {
  isParentTask,
  isSubtask,
  isTaskCompleted,
  getSubtasksForParent,
  getParentTask,
  getParentProgress,
  canManuallyCompleteTask,
  computeSeparatedTaskStats,
} from '../../utils/taskHierarchy';

export default function TasksView() {
  const {
    tasks,
    updateTask,
    toggleTaskComplete,
    openModal,
    openDetail,
    deleteTask,
    showErrorToast,
    isLoading,
    getTaskNotes,
    t,
    formatDate,
    dir,
    isRTL,
  } = useAthar();

  // Three Core Kanban Columns
  const KANBAN_COLUMNS = useMemo(
    () => [
      {
        id: 'todo',
        title: t('tasks.columns.pending'),
        subtitle: t('tasks.columns.pendingSub'),
        accentBorder: 'border-sand-300',
        headerBg: 'bg-sand-100/70',
        headerBadge: 'bg-sand-200/80 text-brown-deep',
        dotColor: 'bg-sand-400',
        columnBg: 'bg-canvas-subtle/50 border-sand-200/80',
        dropHighlight: 'ring-2 ring-sand-400/50 bg-sand-100/40',
        icon: Circle,
        emptyText: t('tasks.emptyColumnPending'),
        emptyHint: t('tasks.columns.dragHint'),
      },
      {
        id: 'in_progress',
        title: t('tasks.columns.inProgress'),
        subtitle: t('tasks.columns.inProgressSub'),
        accentBorder: 'border-accent/40',
        headerBg: 'bg-accent/10',
        headerBadge: 'bg-accent/15 text-accent font-medium',
        dotColor: 'bg-accent',
        columnBg: 'bg-[#FCFAF7] border-sand-200/80',
        dropHighlight: 'ring-2 ring-accent/40 bg-accent/5',
        icon: Clock,
        emptyText: t('tasks.emptyColumnInProgress'),
        emptyHint: t('tasks.columns.dragHint'),
      },
      {
        id: 'completed',
        title: t('tasks.columns.completed'),
        subtitle: t('tasks.columns.completedSub'),
        accentBorder: 'border-sage/40',
        headerBg: 'bg-sage/10',
        headerBadge: 'bg-sage/15 text-sage font-medium',
        dotColor: 'bg-sage',
        columnBg: 'bg-[#F7F9F7] border-sage/20',
        dropHighlight: 'ring-2 ring-sage/40 bg-sage/5',
        icon: CheckCircle2,
        emptyText: t('tasks.emptyColumnCompleted'),
        emptyHint: t('tasks.columns.dragHint'),
      },
    ],
    [t]
  );

  // Search and Filter states
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'parents' | 'subtasks'
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'high' | 'medium' | 'low'
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | 'tomorrow' | 'week' | 'upcoming' | 'overdue' | 'nodate'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('closest_date'); // 'closest_date' | 'newest' | 'oldest' | 'priority'

  // Mobile active column switcher tab: 'todo' | 'in_progress' | 'completed'
  const [activeMobileColumn, setActiveMobileColumn] = useState('todo');

  // Mobile Filter Drawer
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Weekly Word report dialog
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Drag and Drop States
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumnId, setDragOverColumnId] = useState(null);

  // Status dropdown menu state for accessibility & touch fallback
  const [activeMenuTaskId, setActiveMenuTaskId] = useState(null);
  const statusMenuRef = useRef(null);

  // Close status dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target)) {
        setActiveMenuTaskId(null);
      }
    }
    if (activeMenuTaskId) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [activeMenuTaskId]);

  // Reference dates for filters
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().slice(0, 10);

  const endOfWeek = new Date(now);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  // Helper: check which Kanban column a task belongs to
  const getTaskColumnId = (task) => {
    if (task.completed || task.status === 'completed') {
      return 'completed';
    }
    if (task.status === 'in_progress' || task.status === 'in-progress') {
      return 'in_progress';
    }
    return 'todo';
  };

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
      const timePart =
        task.dueTime || (task.dueDate.includes('T') ? task.dueDate.split('T')[1].slice(0, 5) : null);

      if (datePart === todayStr) {
        return timePart ? `${t('common.today')} (${timePart})` : t('common.today');
      }
      if (datePart === tomorrowStr) {
        return timePart ? `${t('common.tomorrow')} (${timePart})` : t('common.tomorrow');
      }

      const d = new Date(datePart);
      const formattedDate = formatDate(d, {
        day: 'numeric',
        month: 'short',
      });

      if (timePart) {
        return `${formattedDate} (${timePart})`;
      }
      return formattedDate;
    } catch {
      return task.dueDate;
    }
  };

  // Extract unique categories for filter dropdown
  const uniqueCategories = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => {
      if (t.category && t.category.trim()) set.add(t.category.trim());
    });
    return Array.from(set);
  }, [tasks]);

  // Helper: check if a single task matches search query
  const taskMatchesQuery = (task, q) => {
    const matchesTitle = task.title && task.title.toLowerCase().includes(q);
    const matchesNotes =
      (task.notes && task.notes.toLowerCase().includes(q)) ||
      (task.description && task.description.toLowerCase().includes(q));
    const matchesCategory = task.category && task.category.toLowerCase().includes(q);
    const matchesAssignee = task.assignee && task.assignee.toLowerCase().includes(q);
    return Boolean(matchesTitle || matchesNotes || matchesCategory || matchesAssignee);
  };

  // Map of parentId -> count of subtasks matching current search query
  const matchingSubtasksByParent = useMemo(() => {
    const map = {};
    if (!searchQuery.trim()) return map;
    const q = searchQuery.trim().toLowerCase();
    tasks.forEach((task) => {
      if (isSubtask(task) && task.parentId && taskMatchesQuery(task, q)) {
        map[task.parentId] = (map[task.parentId] || 0) + 1;
      }
    });
    return map;
  }, [tasks, searchQuery]);

  // Filter & Sort tasks according to viewMode ('all' | 'parents' | 'subtasks')
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((task) => {
        // 0. View Mode Scope (never duplicate subtasks inside 'all' or 'parents')
        if (viewMode === 'all' && isSubtask(task)) return false;
        if (viewMode === 'parents' && !isParentTask(task)) return false;
        if (viewMode === 'subtasks' && !isSubtask(task)) return false;

        // 1. Search Query (Title, Notes/Description, Category, Assignee, or matching child subtasks)
        if (q) {
          const directMatch = taskMatchesQuery(task, q);
          const parentMatchForSub =
            viewMode === 'subtasks' &&
            task.parentId &&
            taskMatchesQuery(getParentTask(tasks, task) || {}, q);
          const childMatchForParent =
            viewMode !== 'subtasks' &&
            isParentTask(task) &&
            Boolean(matchingSubtasksByParent[task.id]);

          if (!directMatch && !parentMatchForSub && !childMatchForParent) return false;
        }

        // 2. Priority Filter
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
          return false;
        }

        // 3. Category Filter
        if (categoryFilter !== 'all' && task.category !== categoryFilter) {
          return false;
        }

        // 4. Date Filter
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

        return true;
      })
      .sort((a, b) => {
        // Sorting criteria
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
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;

        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [
    tasks,
    viewMode,
    searchQuery,
    matchingSubtasksByParent,
    priorityFilter,
    categoryFilter,
    dateFilter,
    sortBy,
    todayStr,
    tomorrowStr,
  ]);

  // Group filtered tasks into the 3 Kanban columns
  const columnTasks = useMemo(() => {
    const map = {
      todo: [],
      in_progress: [],
      completed: [],
    };

    filteredTasks.forEach((task) => {
      const colId = getTaskColumnId(task);
      if (map[colId]) {
        map[colId].push(task);
      } else {
        map.todo.push(task);
      }
    });

    return map;
  }, [filteredTasks]);

  // Overall metric counts computed from top-level tasks only (no double-counting subtasks)
  const counts = useMemo(() => {
    const separated = computeSeparatedTaskStats(tasks);
    let todo = 0;
    let inProgress = 0;
    let completed = 0;

    tasks.forEach((item) => {
      if (isSubtask(item)) return;
      const col = getTaskColumnId(item);
      if (col === 'completed') completed++;
      else if (col === 'in_progress') inProgress++;
      else todo++;
    });

    return {
      total: separated.totalTopLevel,
      todo,
      inProgress,
      completed,
      parents: separated.totalParents,
      subtasks: separated.totalSubtasks,
      subtasksCompleted: separated.completedSubtasks,
    };
  }, [tasks]);

  // Move task to a new Kanban status / column
  const handleMoveTask = async (taskId, targetColumnId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const currentColumnId = getTaskColumnId(task);
    if (currentColumnId === targetColumnId) return;

    const nowIso = new Date().toISOString();

    if (targetColumnId === 'completed') {
      const check = canManuallyCompleteTask(task, tasks);
      if (!check.allowed) {
        showErrorToast(t('tasks.subtasks.cannotCompleteParentWithPending'));
        return;
      }

      try {
        confetti({
          particleCount: 28,
          spread: 45,
          origin: { y: 0.8 },
          colors: ['#A3684E', '#C7B5A0', '#6E8270', '#EAE4DC'],
        });
      } catch {}

      await updateTask(taskId, {
        status: 'completed',
        completed: true,
        completedAt: nowIso,
      });
    } else if (targetColumnId === 'in_progress') {
      await updateTask(taskId, {
        status: 'in_progress',
        completed: false,
        completedAt: null,
      });
    } else {
      // 'todo'
      await updateTask(taskId, {
        status: 'todo',
        completed: false,
        completedAt: null,
      });
    }
  };

  // Drag Handlers (Desktop Mouse Drag & Drop)
  const handleDragStart = (e, task) => {
    setDraggedTaskId(task.id);
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  const handleDragOverColumn = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumnId !== columnId) {
      setDragOverColumnId(columnId);
    }
  };

  const handleDragLeaveColumn = (e, columnId) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    if (dragOverColumnId === columnId) {
      setDragOverColumnId(null);
    }
  };

  const handleDropOnColumn = (e, columnId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      handleMoveTask(taskId, columnId);
    }
    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  // Touch Drag Support for Mobile & Tablets
  const touchStartPos = useRef({ x: 0, y: 0 });
  const touchCardId = useRef(null);

  const handleTouchStart = (e, task) => {
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    touchCardId.current = task.id;
  };

  const handleTouchMove = (e) => {
    if (!touchCardId.current) return;
    const touch = e.touches[0];
    const diffX = Math.abs(touch.clientX - touchStartPos.current.x);
    const diffY = Math.abs(touch.clientY - touchStartPos.current.y);

    if (diffX > 15 || diffY > 15) {
      setDraggedTaskId(touchCardId.current);
      const element = document.elementFromPoint(touch.clientX, touch.clientY);
      const colElement = element?.closest('[data-kanban-column]');
      if (colElement) {
        const colId = colElement.getAttribute('data-kanban-column');
        setDragOverColumnId(colId);
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (touchCardId.current && draggedTaskId) {
      const touch = e.changedTouches[0];
      const element = document.elementFromPoint(touch.clientX, touch.clientY);
      const colElement = element?.closest('[data-kanban-column]');
      if (colElement) {
        const targetColId = colElement.getAttribute('data-kanban-column');
        handleMoveTask(touchCardId.current, targetColId);
      }
    }
    touchCardId.current = null;
    setDraggedTaskId(null);
    setDragOverColumnId(null);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setDateFilter('all');
    setCategoryFilter('all');
    setSortBy('closest_date');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'all' ||
    dateFilter !== 'all' ||
    categoryFilter !== 'all' ||
    sortBy !== 'closest_date';

  const priorityLabels = {
    high: { text: t('common.highPriority'), color: 'bg-accent/10 text-accent font-medium' },
    medium: { text: t('common.mediumPriority'), color: 'bg-sand-100 text-brown-deep font-normal' },
    low: { text: t('common.lowPriority'), color: 'bg-sand-100/70 text-brown-muted font-normal' },
  };

  // Render a Single Kanban Task Card
  const renderKanbanCard = (task) => {
    const isDone = task.completed || task.status === 'completed';
    const overdue = isTaskOverdue(task);
    const priorityInfo = priorityLabels[task.priority] || priorityLabels.medium;
    const formattedDue = formatDueDateTime(task);
    const taskNotes = getTaskNotes(task);
    const isDragging = draggedTaskId === task.id;
    const currentColumnId = getTaskColumnId(task);
    const isMenuOpen = activeMenuTaskId === task.id;
    const parentFlag = isParentTask(task);
    const parentProgress = parentFlag ? getParentProgress(tasks, task.id) : null;
    const matchedSubCount = parentFlag ? matchingSubtasksByParent[task.id] || 0 : 0;

    return (
      <div
        key={task.id}
        draggable
        onDragStart={(e) => handleDragStart(e, task)}
        onDragEnd={handleDragEnd}
        onTouchStart={(e) => handleTouchStart(e, task)}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => openDetail(task, 'task')}
        className={`group relative p-3.5 sm:p-4 rounded-sheet border transition-all duration-200 cursor-grab active:cursor-grabbing select-none ${
          isDragging
            ? 'opacity-40 scale-[0.98] ring-2 ring-accent/30 shadow-editorial'
            : isDone
            ? 'bg-canvas-subtle/50 border-sand-200/60 opacity-85 hover:opacity-100 hover:shadow-soft'
            : overdue
            ? 'bg-canvas-elevated border-sand-300 shadow-soft hover:shadow-soft-md hover:border-sand-400'
            : 'bg-canvas-elevated border-sand-200/90 shadow-soft hover:shadow-soft-md hover:border-sand-300'
        }`}
      >
        {/* Top Header Row: Status Quick Menu & Priority Pill & Action Icons */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Quick Status Dropdown Menu */}
            <div className="relative" ref={isMenuOpen ? statusMenuRef : null}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuTaskId(isMenuOpen ? null : task.id);
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                  currentColumnId === 'completed'
                    ? 'bg-sage/10 text-sage border-sage/20 hover:bg-sage/20'
                    : currentColumnId === 'in_progress'
                    ? 'bg-accent/10 text-accent border-accent/20 hover:bg-accent/20'
                    : 'bg-sand-100 text-brown-muted border-sand-200/70 hover:bg-sand-200/60'
                }`}
                title={t('tasks.changeStatus')}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    currentColumnId === 'completed'
                      ? 'bg-sage'
                      : currentColumnId === 'in_progress'
                      ? 'bg-accent'
                      : 'bg-sand-400'
                  }`}
                />
                <span>
                  {currentColumnId === 'completed'
                    ? t('tasks.columns.completed')
                    : currentColumnId === 'in_progress'
                    ? t('tasks.columns.inProgress')
                    : t('tasks.columns.pending')}
                </span>
                <ChevronDown className="w-2.5 h-2.5 opacity-60" />
              </button>

              {/* Status Selector Dropdown */}
              {isMenuOpen && (
                <div
                  className={`absolute top-full mt-1 w-36 bg-canvas-elevated rounded-xl border border-sand-200 shadow-editorial z-30 py-1 text-xs animate-scale-in ${
                    isRTL ? 'right-0' : 'left-0'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-2.5 py-1 text-[10px] text-brown-muted border-b border-sand-100">
                    {t('tasks.moveTo')}
                  </div>
                  {KANBAN_COLUMNS.map((col) => {
                    const isCurrent = currentColumnId === col.id;
                    const ColIcon = col.icon;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          handleMoveTask(task.id, col.id);
                          setActiveMenuTaskId(null);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 transition-colors text-[11px] ${
                          isRTL ? 'text-right' : 'text-left'
                        } ${
                          isCurrent
                            ? 'bg-sand-100 font-medium text-brown-deep'
                            : 'text-brown-muted hover:bg-sand-50 hover:text-brown-deep'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <ColIcon className="w-3 h-3 text-sand-500" />
                          <span>{col.title}</span>
                        </div>
                        {isCurrent && <Check className="w-3 h-3 text-accent" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Parent Task Indicator Pill */}
            {parentFlag && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-accent-soft text-accent font-medium border border-accent/20">
                <Layers className="w-2.5 h-2.5" />
                <span>{t('tasks.subtasks.parentTaskLabel')}</span>
              </span>
            )}

            {/* Priority Tag */}
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${priorityInfo.color}`}>
              {priorityInfo.text}
            </span>

            {/* Category Tag */}
            {task.category && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sand-100/80 text-brown-muted font-light">
                {task.category}
              </span>
            )}
          </div>

          {/* Quick Action Icons: Edit & Delete */}
          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openModal('task', task);
              }}
              className="p-1 text-sand-400 hover:text-brown-deep rounded-lg hover:bg-sand-100 transition-colors"
              title={t('tasks.editTask')}
            >
              <Edit3 className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const confirmMsg =
                  parentFlag && parentProgress?.hasSubtasks
                    ? t('tasks.subtasks.deleteParentConfirm', { count: parentProgress.total })
                    : t('tasks.deleteConfirm');
                if (confirm(confirmMsg)) {
                  deleteTask(task.id);
                }
              }}
              className="p-1 text-sand-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              title={t('tasks.deleteTask')}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Task Title */}
        <h4
          className={`font-medium text-xs sm:text-sm text-brown-deep leading-snug line-clamp-2 transition-colors ${
            isDone ? 'line-through text-brown-muted opacity-80' : 'group-hover:text-accent'
          }`}
        >
          {task.title}
        </h4>

        {/* Optional Description / Notes Snippet */}
        {(task.notes || task.description) && (
          <p className="mt-1.5 text-[11px] text-brown-muted font-light line-clamp-2 leading-relaxed bg-sand-50/70 p-2 rounded-lg border border-sand-100/70">
            {task.notes || task.description}
          </p>
        )}

        {/* Parent Task Compact Progress Indicator (only when subtasks exist) */}
        {parentFlag && parentProgress?.hasSubtasks && (
          <div className="mt-2.5 p-2 rounded-xl bg-sand-50/80 border border-sand-200/60 space-y-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-brown-muted font-medium flex items-center gap-1">
                <ListTodo className="w-3 h-3 text-accent" />
                <span>
                  {t('tasks.subtasks.countBadge', {
                    completed: parentProgress.completed,
                    total: parentProgress.total,
                  })}
                </span>
              </span>
              <span className="font-mono font-medium text-brown-deep">
                {parentProgress.percentage}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-sand-200/80 overflow-hidden">
              <div
                style={{ width: `${parentProgress.percentage}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  parentProgress.percentage === 100 ? 'bg-sage' : 'bg-accent'
                }`}
              />
            </div>
          </div>
        )}

        {/* Search match indicator when matching subtasks belong to this parent */}
        {matchedSubCount > 0 && (
          <div className="mt-2 text-[10px] px-2 py-0.5 rounded-full bg-accent-soft text-accent inline-flex items-center gap-1">
            <Search className="w-2.5 h-2.5" />
            <span>{t('tasks.subtasks.matchingSubtasks', { count: matchedSubCount })}</span>
          </div>
        )}

        {/* Footer Row: Due Date & Sticky Notes count */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-sand-100/70 text-[10px] sm:text-[11px] text-brown-muted">
          {/* Due date */}
          <div className="flex items-center gap-1 min-w-0">
            {formattedDue ? (
              <span
                className={`flex items-center gap-1 truncate ${
                  overdue ? 'text-terracotta font-medium' : isDone ? 'text-brown-muted' : 'text-brown-deep/80'
                }`}
              >
                <Calendar className="w-3 h-3 shrink-0 text-sand-400" />
                <span className="truncate">{formattedDue}</span>
              </span>
            ) : (
              <span className="text-sand-400 font-light flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" />
                <span>{t('tasks.noDueDate')}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Attached Sticky Notes Counter */}
            {taskNotes.length > 0 && (
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-sand-100 text-brown-muted border border-sand-200/60 font-mono text-[9px]"
                title={t('tasks.stickyNotesCount', { count: taskNotes.length })}
              >
                <StickyNote className="w-2.5 h-2.5 text-accent" />
                <span>{taskNotes.length}</span>
              </span>
            )}

            {/* Subtle Grip Drag Affordance */}
            <span
              className="text-sand-300 group-hover:text-sand-500 transition-colors cursor-grab"
              title={t('tasks.dragAffordance')}
            >
              <GripVertical className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-fade-in" dir={dir}>
      {/* 1. Header with Page Title & Main Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep tracking-tight">
              {t('tasks.title')}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sand-100 text-brown-muted font-mono">
              Kanban
            </span>
          </div>
          <p className="text-xs sm:text-sm text-brown-muted font-light mt-1">
            {t('tasks.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-sand-100 hover:bg-sand-200 text-brown-deep border border-sand-200 text-xs sm:text-sm font-medium transition-all shadow-soft"
            title={t('tasks.wordReportTitle')}
          >
            <FileText className="w-4 h-4 text-brown-muted" />
            <span className="hidden sm:inline">{t('tasks.wordReport')}</span>
          </button>

          <button
            type="button"
            onClick={() => openModal('task')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft"
          >
            <Plus className="w-4 h-4 stroke-[2.2]" />
            <span>{t('tasks.newTask')}</span>
          </button>
        </div>
      </div>

      {/* Weekly Word report dialog */}
      <WeeklyReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />

      {/* 2. Top Metric Counters Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tasks */}
        <div
          onClick={resetFilters}
          className="p-3.5 sm:p-4 rounded-sheet bg-canvas-elevated border border-sand-200/80 transition-all cursor-pointer shadow-soft hover:shadow-soft-md"
        >
          <span className="text-[11px] text-brown-muted block mb-1">{t('tasks.metrics.total')}</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : counts.total}
            </span>
            <span className="text-[10px] text-brown-muted font-light">{t('tasks.metrics.taskUnit')}</span>
          </div>
          {!isLoading && counts.subtasks > 0 && (
            <span className="text-[10px] text-brown-muted/80 block mt-0.5">
              {t('tasks.subtasks.subtasksMetric', {
                completed: counts.subtasksCompleted,
                total: counts.subtasks,
              })}
            </span>
          )}
        </div>

        {/* Todo Tasks */}
        <div
          onClick={() => setActiveMobileColumn('todo')}
          className="p-3.5 sm:p-4 rounded-sheet bg-canvas-elevated border border-sand-200/80 transition-all cursor-pointer shadow-soft hover:shadow-soft-md"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-brown-muted">{t('tasks.columns.pending')}</span>
            <span className="w-2 h-2 rounded-full bg-sand-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-brown-deep">
              {isLoading ? '...' : counts.todo}
            </span>
            <span className="text-[10px] text-brown-muted font-light">{t('tasks.metrics.awaiting')}</span>
          </div>
        </div>

        {/* In Progress Tasks */}
        <div
          onClick={() => setActiveMobileColumn('in_progress')}
          className="p-3.5 sm:p-4 rounded-sheet bg-canvas-elevated border border-sand-200/80 transition-all cursor-pointer shadow-soft hover:shadow-soft-md"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-brown-muted">{t('tasks.columns.inProgress')}</span>
            <span className="w-2 h-2 rounded-full bg-accent" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-accent">
              {isLoading ? '...' : counts.inProgress}
            </span>
            <span className="text-[10px] text-brown-muted font-light">{t('tasks.metrics.inAction')}</span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div
          onClick={() => setActiveMobileColumn('completed')}
          className="p-3.5 sm:p-4 rounded-sheet bg-canvas-elevated border border-sand-200/80 transition-all cursor-pointer shadow-soft hover:shadow-soft-md"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-brown-muted">{t('tasks.columns.completed')}</span>
            <span className="w-2 h-2 rounded-full bg-sage" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl sm:text-3xl font-medium text-sage">
              {isLoading ? '...' : counts.completed}
            </span>
            <span className="text-[10px] text-brown-muted font-light">{t('tasks.metrics.doneSuccess')}</span>
          </div>
        </div>
      </div>

      {/* 3. Search, View Mode & Filters Toolbar */}
      <div className="bg-canvas-elevated rounded-sheet p-3.5 sm:p-4 border border-sand-200/90 shadow-soft space-y-3">
        {/* View Mode Segmented Switcher: All | Parent Tasks | Subtasks */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-sand-100/80 border border-sand-200/70 w-full sm:w-fit overflow-x-auto">
          {[
            { id: 'all', label: t('tasks.views.all'), count: counts.total },
            { id: 'parents', label: t('tasks.views.parents'), count: counts.parents },
            { id: 'subtasks', label: t('tasks.views.subtasks'), count: counts.subtasks },
          ].map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-canvas-elevated text-brown-deep shadow-soft-sm border border-sand-200/80'
                    : 'text-brown-muted hover:text-brown-deep'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    active ? 'bg-accent-soft text-accent' : 'bg-sand-200/70 text-brown-muted'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input & Mobile Filter Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className={`w-4 h-4 text-sand-400 absolute top-3 ${isRTL ? 'right-3.5' : 'left-3.5'}`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('tasks.searchPlaceholder')}
              className={`w-full py-2 bg-sand-50/70 rounded-xl border border-sand-200 text-xs sm:text-sm text-brown-deep placeholder:text-sand-400 focus:outline-none focus:border-accent transition-colors ${
                isRTL ? 'pr-10 pl-8' : 'pl-10 pr-8'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`absolute top-2.5 text-sand-400 hover:text-brown-deep ${
                  isRTL ? 'left-3' : 'right-3'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className={`md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
              hasActiveFilters
                ? 'bg-accent/10 border-accent/30 text-accent'
                : 'border-sand-200 bg-sand-50/70 text-brown-deep'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t('common.filter') || 'Filter'}</span>
            {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div
          className={`${
            isMobileFilterOpen ? 'flex' : 'hidden md:flex'
          } flex-wrap items-center justify-between gap-3 pt-2 border-t border-sand-100 text-xs`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {/* Priority Filter */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-brown-muted">{t('common.priority')}:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs text-brown-deep focus:outline-none focus:border-accent"
              >
                <option value="all">{t('tasks.allPriorities')}</option>
                <option value="high">{t('common.highPriority')}</option>
                <option value="medium">{t('common.mediumPriority')}</option>
                <option value="low">{t('common.lowPriority')}</option>
              </select>
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-brown-muted">{t('common.date')}:</span>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs text-brown-deep focus:outline-none focus:border-accent"
              >
                <option value="all">{t('tasks.allDates')}</option>
                <option value="today">{t('common.today')}</option>
                <option value="tomorrow">{t('common.tomorrow')}</option>
                <option value="week">{t('tasks.filterWeek')}</option>
                <option value="upcoming">{t('tasks.filterUpcoming')}</option>
                <option value="overdue">{t('common.overdue')}</option>
                <option value="nodate">{t('tasks.noDueDate')}</option>
              </select>
            </div>

            {/* Category Filter */}
            {uniqueCategories.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-brown-muted">{t('common.category')}:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs text-brown-deep focus:outline-none focus:border-accent"
                >
                  <option value="all">{t('tasks.allCategories')}</option>
                  {uniqueCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Sort by */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-brown-muted">{t('tasks.sort.label')}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-sand-200 bg-sand-50/70 text-xs text-brown-deep focus:outline-none focus:border-accent"
              >
                <option value="closest_date">{t('tasks.sort.closestDate')}</option>
                <option value="newest">{t('tasks.sort.newest')}</option>
                <option value="oldest">{t('tasks.sort.oldest')}</option>
                <option value="priority">{t('tasks.sort.priority')}</option>
              </select>
            </div>
          </div>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline font-medium"
            >
              <X className="w-3 h-3" />
              <span>{t('tasks.resetFilters')}</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Mobile Column Switcher (Kanban views only) */}
      {viewMode !== 'subtasks' && (
        <div className="lg:hidden flex rounded-sheet bg-sand-100/80 p-1 border border-sand-200/70">
          {KANBAN_COLUMNS.map((col) => {
            const isActive = activeMobileColumn === col.id;
            const count = columnTasks[col.id]?.length || 0;
            const ColIcon = col.icon;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setActiveMobileColumn(col.id)}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                  isActive
                    ? 'bg-canvas-elevated text-brown-deep shadow-soft'
                    : 'text-brown-muted hover:text-brown-deep'
                }`}
              >
                <ColIcon className="w-3.5 h-3.5" />
                <span>{col.title}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? col.headerBadge : 'bg-sand-200/80 text-brown-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5. Main Content: Subtasks Standalone List OR Kanban Board */}
      {isLoading ? (
        <TaskListSkeleton />
      ) : viewMode === 'subtasks' ? (
        filteredTasks.length === 0 ? (
          <div className="py-14 px-6 rounded-sheet bg-canvas-elevated border border-dashed border-sand-200 text-center space-y-2 shadow-soft">
            <ListTodo className="w-8 h-8 text-sand-400 mx-auto" />
            <h3 className="font-display font-medium text-base text-brown-deep">
              {t('tasks.subtasks.emptySubtasksView')}
            </h3>
            <p className="text-xs text-brown-muted font-light max-w-md mx-auto">
              {t('tasks.subtasks.emptySubtasksViewDesc')}
            </p>
          </div>
        ) : (
          <div className="bg-canvas-elevated rounded-sheet border border-sand-200/90 shadow-soft divide-y divide-sand-100 overflow-hidden">
            {filteredTasks.map((sub) => {
              const subDone = isTaskCompleted(sub);
              const parentTask = getParentTask(tasks, sub);
              const pInfo = priorityLabels[sub.priority] || priorityLabels.medium;
              const formattedDue = formatDueDateTime(sub);
              const subCol = getTaskColumnId(sub);

              return (
                <div
                  key={sub.id}
                  onClick={() => openDetail(sub, 'task')}
                  className="group p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 hover:bg-sand-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskComplete(sub.id);
                      }}
                      className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        subDone
                          ? 'bg-sage border-sage text-white'
                          : 'border-sand-400 hover:border-accent bg-canvas-elevated'
                      }`}
                      title={subDone ? t('tasks.reopenTask') : t('tasks.completeTask')}
                    >
                      {subDone && <Check className="w-3 h-3 stroke-[2.6]" />}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            subDone ? 'line-through text-brown-muted' : 'text-brown-deep group-hover:text-accent'
                          }`}
                        >
                          {sub.title}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${pInfo.color}`}>
                          {pInfo.text}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            subCol === 'completed'
                              ? 'bg-sage/10 text-sage'
                              : subCol === 'in_progress'
                              ? 'bg-accent/10 text-accent'
                              : 'bg-sand-100 text-brown-muted'
                          }`}
                        >
                          {subCol === 'completed'
                            ? t('tasks.columns.completed')
                            : subCol === 'in_progress'
                            ? t('tasks.columns.inProgress')
                            : t('tasks.columns.pending')}
                        </span>
                      </div>

                      {/* Linked Parent Task Clickable Chip + Meta */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-brown-muted">
                        {parentTask && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDetail(parentTask, 'task');
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-soft/70 hover:bg-accent-soft text-accent border border-accent/20 text-[10px] font-medium transition-colors"
                            title={t('tasks.subtasks.openParent')}
                          >
                            <Layers className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[200px] sm:max-w-[300px]">
                              {parentTask.title}
                            </span>
                            <ArrowLeft
                              className={`w-2.5 h-2.5 shrink-0 ${isRTL ? '' : 'rotate-180'}`}
                            />
                          </button>
                        )}

                        {sub.assignee && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-sand-100 text-brown-muted">
                            <User className="w-2.5 h-2.5 text-sand-500" />
                            <span>{sub.assignee}</span>
                          </span>
                        )}

                        {formattedDue && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-brown-muted">
                            <Calendar className="w-3 h-3 text-sand-400" />
                            <span>{formattedDue}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Edit & Delete */}
                  <div className="flex items-center gap-1 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal('task', sub);
                      }}
                      className="p-1.5 text-sand-400 hover:text-brown-deep rounded-lg hover:bg-sand-100 transition-colors"
                      title={t('tasks.subtasks.editSubtask')}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(t('tasks.subtasks.deleteSubtaskConfirm'))) {
                          deleteTask(sub.id);
                        }
                      }}
                      className="p-1.5 text-sand-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title={t('tasks.subtasks.deleteSubtask')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : viewMode === 'parents' && filteredTasks.length === 0 ? (
        <div className="py-14 px-6 rounded-sheet bg-canvas-elevated border border-dashed border-sand-200 text-center space-y-3 shadow-soft">
          <Layers className="w-8 h-8 text-sand-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="font-display font-medium text-base text-brown-deep">
              {t('tasks.subtasks.emptyParentsView')}
            </h3>
            <p className="text-xs text-brown-muted font-light max-w-md mx-auto">
              {t('tasks.subtasks.emptyParentsViewDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openModal('task', { taskType: 'parent' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all shadow-soft"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('tasks.modal.parentTask')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const tasksInCol = columnTasks[col.id] || [];
            const isDragOver = dragOverColumnId === col.id;
            const ColIcon = col.icon;
            const isVisibleOnMobile = activeMobileColumn === col.id;

            return (
              <div
                key={col.id}
                data-kanban-column={col.id}
                onDragOver={(e) => handleDragOverColumn(e, col.id)}
                onDragLeave={(e) => handleDragLeaveColumn(e, col.id)}
                onDrop={(e) => handleDropOnColumn(e, col.id)}
                className={`rounded-sheet border transition-all duration-200 flex flex-col ${
                  isVisibleOnMobile ? 'flex' : 'hidden lg:flex'
                } ${col.columnBg} ${isDragOver ? col.dropHighlight : ''}`}
              >
                {/* Column Header */}
                <div
                  className={`p-3.5 sm:p-4 rounded-t-sheet border-b border-sand-200/70 flex items-center justify-between gap-2 ${col.headerBg}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                    <h3 className="font-display font-medium text-sm sm:text-base text-brown-deep">
                      {col.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-mono font-medium ${col.headerBadge}`}
                    >
                      {tasksInCol.length}
                    </span>
                  </div>

                  {/* Quick Add Button to this Column */}
                  <button
                    type="button"
                    onClick={() => {
                      openModal('task', {
                        status:
                          col.id === 'completed'
                            ? 'completed'
                            : col.id === 'in_progress'
                            ? 'in_progress'
                            : 'todo',
                        completed: col.id === 'completed',
                      });
                    }}
                    className="p-1 text-sand-500 hover:text-brown-deep hover:bg-canvas/80 rounded-lg transition-colors"
                    title={`${t('tasks.addTaskToColumn')}: ${col.title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Column Body: Drop Target & Task Cards */}
                <div className="p-3 sm:p-3.5 flex-1 min-h-[350px] max-h-[calc(100vh-290px)] overflow-y-auto space-y-3">
                  {tasksInCol.length === 0 ? (
                    <div className="h-48 border-2 border-dashed border-sand-200 rounded-sheet flex flex-col items-center justify-center p-4 text-center select-none">
                      <ColIcon className="w-7 h-7 text-sand-300 mb-2 stroke-[1.5]" />
                      <p className="text-xs font-medium text-brown-muted">{col.emptyText}</p>
                      <p className="text-[11px] text-sand-400 font-light mt-1 max-w-[200px] leading-relaxed">
                        {col.emptyHint}
                      </p>
                    </div>
                  ) : (
                    tasksInCol.map((task) => renderKanbanCard(task))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
