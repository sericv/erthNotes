import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { getOrCreateUserId, database } from '../config/firebase';
import { ref, set } from 'firebase/database';
import {
  listenToTasks,
  createTask as fbCreateTask,
  updateTask as fbUpdateTask,
  deleteTask as fbDeleteTask,
  toggleTaskComplete as fbToggleTaskComplete
} from '../services/taskService';
import {
  listenToNotes,
  createNote as fbCreateNote,
  updateNote as fbUpdateNote,
  deleteNote as fbDeleteNote,
  togglePinNote as fbTogglePinNote
} from '../services/noteService';
import {
  listenToActivity,
  logActivity as fbLogActivity
} from '../services/activityService';
import { listenToConnectionState } from '../services/connectionService';
import { INSPIRING_QUOTES } from '../data/initialData';

const AtharContext = createContext();

const CACHE_TASKS_KEY = 'athar_cache_tasks_v2';
const CACHE_NOTES_KEY = 'athar_cache_notes_v2';
const CACHE_ACTIVITY_KEY = 'athar_cache_activity_v2';

export function AtharProvider({ children }) {
  const [userId] = useState(() => getOrCreateUserId());

  // Initialize with local cache so data is NEVER lost, even before Firebase loads or if offline
  const [tasks, setTasks] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_TASKS_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_NOTES_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [activity, setActivity] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_ACTIVITY_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  // Connection & Loading state
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [hasPermissionError, setHasPermissionError] = useState(false);

  // Active navigation tab: 'home' | 'tasks' | 'notes' | 'timeline' | 'insights'
  const [activeTab, setActiveTab] = useState('home');

  // Modals state
  const [modalState, setModalState] = useState({
    type: null, // 'task' | 'note' | 'search' | 'settings' | 'detail'
    editingItem: null,
    detailItem: null,
  });

  const [dailyQuoteIndex, setDailyQuoteIndex] = useState(0);

  useEffect(() => {
    const idx = Math.floor(Math.random() * INSPIRING_QUOTES.length);
    setDailyQuoteIndex(idx);
  }, []);

  // Save to local cache helper
  const cacheTasksLocally = (newList) => {
    try {
      localStorage.setItem(CACHE_TASKS_KEY, JSON.stringify(newList));
    } catch {}
  };

  const cacheNotesLocally = (newList) => {
    try {
      localStorage.setItem(CACHE_NOTES_KEY, JSON.stringify(newList));
    } catch {}
  };

  const cacheActivityLocally = (newList) => {
    try {
      localStorage.setItem(CACHE_ACTIVITY_KEY, JSON.stringify(newList));
    } catch {}
  };

  // Show error toast helper
  const showErrorToast = (msg = 'تعذر المزامنة السحابية. تم حفظ التغييرات محليًا في جهازك.') => {
    setErrorMessage(msg);
    setTimeout(() => {
      setErrorMessage(null);
    }, 6000);
  };

  // Sync any local tasks/notes to Firebase when connection/permission succeeds
  const syncLocalItemsToFirebase = async (tasksToSync, notesToSync) => {
    try {
      if (tasksToSync && tasksToSync.length > 0) {
        for (const t of tasksToSync) {
          await set(ref(database, `users/${userId}/tasks/${t.id}`), t);
        }
      }
      if (notesToSync && notesToSync.length > 0) {
        for (const n of notesToSync) {
          await set(ref(database, `users/${userId}/notes/${n.id}`), n);
        }
      }
    } catch (e) {
      console.warn('Auto-sync to Firebase waiting for rules permission:', e);
    }
  };

  // Real-time Firebase listeners setup
  useEffect(() => {
    let tasksLoaded = false;
    let notesLoaded = false;
    let activityLoaded = false;

    const checkAllLoaded = () => {
      if (tasksLoaded && notesLoaded && activityLoaded) {
        setIsLoading(false);
      }
    };

    // Connection listener
    const unsubConnection = listenToConnectionState((online) => {
      setIsOnline(online);
    });

    // Tasks listener
    const unsubTasks = listenToTasks(
      userId,
      (fetchedTasks) => {
        setHasPermissionError(false);
        // If Firebase has tasks, use them and update cache
        if (fetchedTasks.length > 0) {
          setTasks(fetchedTasks);
          cacheTasksLocally(fetchedTasks);
        } else {
          // If Firebase is empty but we have local cached tasks, sync local up to Firebase
          const localCached = JSON.parse(localStorage.getItem(CACHE_TASKS_KEY) || '[]');
          if (localCached.length > 0) {
            syncLocalItemsToFirebase(localCached, null);
          } else {
            setTasks([]);
            cacheTasksLocally([]);
          }
        }
        tasksLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        console.warn('Firebase tasks permission or network error:', err);
        setHasPermissionError(true);
        // Fall back to local cache so user never sees an empty screen or loses data
        const localCached = JSON.parse(localStorage.getItem(CACHE_TASKS_KEY) || '[]');
        setTasks(localCached);
        tasksLoaded = true;
        checkAllLoaded();
      }
    );

    // Notes listener
    const unsubNotes = listenToNotes(
      userId,
      (fetchedNotes) => {
        setHasPermissionError(false);
        if (fetchedNotes.length > 0) {
          setNotes(fetchedNotes);
          cacheNotesLocally(fetchedNotes);
        } else {
          const localCached = JSON.parse(localStorage.getItem(CACHE_NOTES_KEY) || '[]');
          if (localCached.length > 0) {
            syncLocalItemsToFirebase(null, localCached);
          } else {
            setNotes([]);
            cacheNotesLocally([]);
          }
        }
        notesLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        console.warn('Firebase notes permission error:', err);
        setHasPermissionError(true);
        const localCached = JSON.parse(localStorage.getItem(CACHE_NOTES_KEY) || '[]');
        setNotes(localCached);
        notesLoaded = true;
        checkAllLoaded();
      }
    );

    // Activity listener
    const unsubActivity = listenToActivity(
      userId,
      (fetchedActivity) => {
        setActivity(fetchedActivity);
        cacheActivityLocally(fetchedActivity);
        activityLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        const localCached = JSON.parse(localStorage.getItem(CACHE_ACTIVITY_KEY) || '[]');
        setActivity(localCached);
        activityLoaded = true;
        checkAllLoaded();
      }
    );

    return () => {
      if (unsubConnection) unsubConnection();
      if (unsubTasks) unsubTasks();
      if (unsubNotes) unsubNotes();
      if (unsubActivity) unsubActivity();
    };
  }, [userId]);

  // Task Operations (Optimistic: Saves to state & localStorage FIRST, then dispatches to Firebase)
  const addTask = async (taskData) => {
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newTask = {
      id: taskId,
      title: taskData.title || '',
      description: taskData.description || taskData.notes || '',
      notes: taskData.notes || taskData.description || '',
      createdAt: now,
      updatedAt: now,
      dueDate: taskData.dueDate || null,
      dueTime: taskData.dueTime || null,
      priority: taskData.priority || 'medium',
      category: taskData.category || 'عام',
      bucket: taskData.bucket || 'today',
      completed: false,
      completedAt: null,
    };

    // 1. Immediately save locally so data is 100% safe
    setTasks((prev) => {
      const updated = [newTask, ...prev];
      cacheTasksLocally(updated);
      return updated;
    });

    // 2. Dispatch to Firebase in background
    try {
      await fbCreateTask(userId, newTask);
      await fbLogActivity(userId, {
        type: 'task_created',
        title: 'إنشاء مهمة',
        description: newTask.title,
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase write failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast('تم حفظ المهمة في جهازك. لتفعيل المزامنة السحابية يرجى نشر قواعد Firebase.');
    }

    return newTask;
  };

  const updateTask = async (id, taskData) => {
    const now = new Date().toISOString();

    // 1. Update locally
    setTasks((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...taskData, updatedAt: now } : t));
      cacheTasksLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbUpdateTask(userId, id, taskData);
      await fbLogActivity(userId, {
        type: 'task_updated',
        title: 'تعديل مهمة',
        description: taskData.title || 'تم تحديث المهمة',
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase update failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }
  };

  const deleteTask = async (id) => {
    const taskToDelete = tasks.find((t) => t.id === id);

    // 1. Delete locally
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      cacheTasksLocally(updated);
      return updated;
    });

    // 2. Sync deletion to Firebase
    try {
      await fbDeleteTask(userId, id);
      await fbLogActivity(userId, {
        type: 'task_deleted',
        title: 'حذف مهمة',
        description: taskToDelete ? taskToDelete.title : 'تم حذف مهمة',
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase delete failed, deleted locally:', error);
    }
  };

  const toggleTaskComplete = async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const willBeCompleted = !task.completed && task.status !== 'completed';
    const now = new Date().toISOString();

    if (willBeCompleted) {
      try {
        confetti({
          particleCount: 28,
          spread: 45,
          origin: { y: 0.8 },
          colors: ['#A3684E', '#C7B5A0', '#6E8270', '#EAE4DC'],
        });
      } catch {}
    }

    // 1. Toggle locally
    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: willBeCompleted,
              status: willBeCompleted ? 'completed' : 'pending',
              completedAt: willBeCompleted ? now : null,
              updatedAt: now,
            }
          : t
      );
      cacheTasksLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbToggleTaskComplete(userId, id, task.completed || task.status === 'completed');
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase toggle failed, updated locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }
  };

  // Note Operations (Optimistic: Saves to state & localStorage FIRST, then dispatches to Firebase)
  const addNote = async (noteData) => {
    const noteId = `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newNote = {
      id: noteId,
      title: noteData.title || '',
      content: noteData.content || '',
      category: noteData.category || 'عام',
      type: noteData.type || 'text',
      pinned: Boolean(noteData.pinned),
      createdAt: now,
      updatedAt: now,
      linkedTaskId: noteData.linkedTaskId || null,
      items: noteData.items || [],
    };

    // 1. Immediately save locally
    setNotes((prev) => {
      const updated = [newNote, ...prev];
      cacheNotesLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbCreateNote(userId, newNote);
      await fbLogActivity(userId, {
        type: 'note_created',
        title: 'إنشاء ملاحظة',
        description: newNote.title,
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase note create failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast('تم حفظ الملاحظة في جهازك. لتفعيل المزامنة السحابية يرجى نشر قواعد Firebase.');
    }

    return newNote;
  };

  const updateNote = async (id, noteData) => {
    const now = new Date().toISOString();

    // 1. Update locally
    setNotes((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, ...noteData, updatedAt: now } : n));
      cacheNotesLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbUpdateNote(userId, id, noteData);
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase note update failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }
  };

  const deleteNote = async (id) => {
    const noteToDelete = notes.find((n) => n.id === id);

    // 1. Delete locally
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      cacheNotesLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbDeleteNote(userId, id);
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase note delete failed, deleted locally:', error);
    }
  };

  const togglePinNote = async (id) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;

    // 1. Toggle locally
    setNotes((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
      cacheNotesLocally(updated);
      return updated;
    });

    // 2. Sync to Firebase
    try {
      await fbTogglePinNote(userId, id, note.pinned);
    } catch (error) {
      console.warn('Firebase pin toggle failed:', error);
    }
  };

  // Modal controls
  const openModal = (type, item = null) => {
    setModalState({
      type,
      editingItem: item,
      detailItem: null,
    });
  };

  const openDetail = (item, type = 'detail') => {
    setModalState({
      type: 'detail',
      editingItem: null,
      detailItem: { ...item, itemType: type },
    });
  };

  const closeModal = () => {
    setModalState({
      type: null,
      editingItem: null,
      detailItem: null,
    });
  };

  // Computed Real-time Stats
  const completedTasksCount = tasks.filter((t) => t.completed || t.status === 'completed').length;
  const pendingTasksCount = tasks.filter((t) => !t.completed && t.status !== 'completed').length;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter((t) => {
    if (t.bucket === 'today') return true;
    if (t.dueDate) {
      return t.dueDate.startsWith(todayStr);
    }
    return false;
  });

  const todayCompletedCount = todayTasks.filter((t) => t.completed || t.status === 'completed').length;
  const todayPendingCount = todayTasks.filter((t) => !t.completed && t.status !== 'completed').length;

  const uniqueActivityDays = new Set();
  tasks.forEach((t) => {
    if (t.completedAt) uniqueActivityDays.add(t.completedAt.slice(0, 10));
    else if (t.createdAt) uniqueActivityDays.add(t.createdAt.slice(0, 10));
  });
  const activeDaysCount = Math.max(uniqueActivityDays.size, tasks.length > 0 || notes.length > 0 ? 1 : 0);

  const currentQuote = INSPIRING_QUOTES[dailyQuoteIndex] || INSPIRING_QUOTES[0];

  return (
    <AtharContext.Provider
      value={{
        userId,
        tasks,
        notes,
        activity,
        isLoading,
        isOnline,
        errorMessage,
        hasPermissionError,
        activeTab,
        setActiveTab,
        modalState,
        openModal,
        closeModal,
        openDetail,
        // Task operations
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        // Note operations
        addNote,
        updateNote,
        deleteNote,
        togglePinNote,
        // Real Stats
        stats: {
          totalCompleted: completedTasksCount,
          totalPending: pendingTasksCount,
          todayPending: todayPendingCount,
          todayCompleted: todayCompletedCount,
          totalNotes: notes.length,
          activeDaysCount,
        },
        currentQuote,
      }}
    >
      {children}
    </AtharContext.Provider>
  );
}

export function useAthar() {
  const context = useContext(AtharContext);
  if (!context) {
    throw new Error('useAthar must be used within an AtharProvider');
  }
  return context;
}
