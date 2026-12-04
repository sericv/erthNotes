import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { database } from '../config/firebase';
import { ref, set, get } from 'firebase/database';
import { getLocalDateKey, extractDateKey } from '../utils/dateUtils';
import {
  listenToTasks,
  createTask as fbCreateTask,
  updateTask as fbUpdateTask,
  deleteTask as fbDeleteTask,
  deleteTaskWithSubtasks as fbDeleteTaskWithSubtasks,
  reorderSubtasks as fbReorderSubtasks,
  toggleTaskComplete as fbToggleTaskComplete,
  addTaskNote as fbAddTaskNote,
  updateTaskNote as fbUpdateTaskNote,
  deleteTaskNote as fbDeleteTaskNote,
  getTaskNotes
} from '../services/taskService';
import {
  isParentTask,
  isSubtask,
  isTaskCompleted,
  getSubtasksForParent,
  canManuallyCompleteTask,
  computeParentAutoStatus,
  computeSeparatedTaskStats,
  canUserEditTask,
} from '../utils/taskHierarchy';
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
import {
  subscribeToAuth,
  logoutUser,
  syncUserProfile,
  fetchUserProfile,
  updateUserProfileData,
  updateUserPreferences,
  changeUserPassword,
  deleteUserAccount
} from '../services/authService';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme, THEMES } from '../theme/ThemeContext';
import { listenToConnectionState } from '../services/connectionService';
import {
  listenToReminders,
  listenToNotifications,
  createReminder as fbCreateReminder,
  updateReminder as fbUpdateReminder,
  cancelReminder as fbCancelReminder,
  deleteReminder as fbDeleteReminder,
  markNotificationAsRead as fbMarkNotificationAsRead,
  markAllNotificationsAsRead as fbMarkAllNotificationsAsRead,
  deleteNotification as fbDeleteNotification,
  clearAllNotifications as fbClearAllNotifications,
} from '../services/reminderService';
import {
  subscribeUserToPush,
  unsubscribeUserFromPush,
  sendTestPushNotification,
  getNotificationPermission,
  isPushSupported,
  registerServiceWorker,
} from '../services/pushNotificationService';
import { INSPIRING_QUOTES } from '../data/initialData';
import { normalizeNoteColor, DEFAULT_NOTE_COLOR } from '../data/noteColors';

const AtharContext = createContext();

// Legacy storage keys from previous main_user version
const LEGACY_TASKS_KEY = 'athar_cache_tasks_v2';
const LEGACY_NOTES_KEY = 'athar_cache_notes_v2';
const LEGACY_ACTIVITY_KEY = 'athar_cache_activity_v2';

export function AtharProvider({ children }) {
  // Localization & Theme integration
  const languageContext = useLanguage();
  const themeContext = useTheme();

  const { language, setLanguage, dir, isRTL, t, formatDate, formatTime } = languageContext;
  const { theme, setTheme, isDark, isLight, isClassic } = themeContext;

  // Authentication & Profile States
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Active User ID
  const userId = currentUser ? currentUser.uid : null;

  // Real-time Data States
  const [tasks, setTasks] = useState([]);
  const tasksRef = useRef([]);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);
  const [notes, setNotes] = useState([]);
  const [activity, setActivity] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [pushPermission, setPushPermission] = useState(getNotificationPermission());

  // Connection & Loading States
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [hasPermissionError, setHasPermissionError] = useState(false);

  // Legacy data migration helpers
  const [hasLegacyData, setHasLegacyData] = useState(false);
  const [legacyMigrationStatus, setLegacyMigrationStatus] = useState('');

  // Active Navigation Tab: 'home' | 'tasks' | 'notes' | 'timeline' | 'insights' | 'settings'
  const [activeTab, setActiveTab] = useState('home');

  // Modals Management
  const [modalState, setModalState] = useState({
    type: null, // 'task' | 'note' | 'search' | 'settings' | 'detail' | 'profile' | 'auth'
    editingItem: null,
    detailItem: null,
  });

  const [dailyQuoteIndex, setDailyQuoteIndex] = useState(0);

  useEffect(() => {
    const idx = Math.floor(Math.random() * INSPIRING_QUOTES.length);
    setDailyQuoteIndex(idx);
  }, []);

  // Per-user cache keys
  const getTasksCacheKey = (uid) => `athar_cache_tasks_${uid}`;
  const getNotesCacheKey = (uid) => `athar_cache_notes_${uid}`;
  const getActivityCacheKey = (uid) => `athar_cache_activity_${uid}`;

  const cacheTasksLocally = (uid, newList) => {
    if (!uid) return;
    try {
      localStorage.setItem(getTasksCacheKey(uid), JSON.stringify(newList));
    } catch {}
  };

  const cacheNotesLocally = (uid, newList) => {
    if (!uid) return;
    try {
      localStorage.setItem(getNotesCacheKey(uid), JSON.stringify(newList));
    } catch {}
  };

  const cacheActivityLocally = (uid, newList) => {
    if (!uid) return;
    try {
      localStorage.setItem(getActivityCacheKey(uid), JSON.stringify(newList));
    } catch {}
  };

  // Toast message helper
  const showErrorToast = (msg = 'تعذر المزامنة السحابية. تم حفظ التغييرات محليًا في جهازك.') => {
    setErrorMessage(msg);
    setTimeout(() => {
      setErrorMessage(null);
    }, 6000);
  };

  // Check if legacy data exists in browser
  const detectLegacyData = () => {
    try {
      const rawTasks = localStorage.getItem(LEGACY_TASKS_KEY);
      const rawNotes = localStorage.getItem(LEGACY_NOTES_KEY);
      const parsedTasks = rawTasks ? JSON.parse(rawTasks) : [];
      const parsedNotes = rawNotes ? JSON.parse(rawNotes) : [];
      if (parsedTasks.length > 0 || parsedNotes.length > 0) {
        setHasLegacyData(true);
      }
    } catch {
      setHasLegacyData(false);
    }
  };

  // Safe migration from legacy data to current user
  const migrateLegacyData = async () => {
    if (!userId) return;
    setLegacyMigrationStatus('جارٍ فحص ونقل البيانات...');

    try {
      let legacyTasks = [];
      let legacyNotes = [];

      // 1. Check local legacy storage
      try {
        const rawT = localStorage.getItem(LEGACY_TASKS_KEY);
        const rawN = localStorage.getItem(LEGACY_NOTES_KEY);
        if (rawT) legacyTasks = JSON.parse(rawT);
        if (rawN) legacyNotes = JSON.parse(rawN);
      } catch (e) {
        console.warn('Local legacy read error:', e);
      }

      // 2. Also attempt to read from users/main_user in Firebase if available
      try {
        const remoteTasksSnap = await get(ref(database, 'users/main_user/tasks'));
        if (remoteTasksSnap.exists()) {
          const remoteObj = remoteTasksSnap.val();
          const remoteArr = Object.keys(remoteObj).map((k) => ({ id: k, ...remoteObj[k] }));
          // Merge avoiding duplicate IDs
          const existingIds = new Set(legacyTasks.map((t) => t.id));
          remoteArr.forEach((rt) => {
            if (!existingIds.has(rt.id)) legacyTasks.push(rt);
          });
        }

        const remoteNotesSnap = await get(ref(database, 'users/main_user/notes'));
        if (remoteNotesSnap.exists()) {
          const remoteObj = remoteNotesSnap.val();
          const remoteArr = Object.keys(remoteObj).map((k) => ({ id: k, ...remoteObj[k] }));
          const existingIds = new Set(legacyNotes.map((n) => n.id));
          remoteArr.forEach((rn) => {
            if (!existingIds.has(rn.id)) legacyNotes.push(rn);
          });
        }
      } catch (e) {
        console.warn('Remote main_user read failed (likely restricted by rules, using local):', e);
      }

      if (legacyTasks.length === 0 && legacyNotes.length === 0) {
        setLegacyMigrationStatus('لم يتم العثور على بيانات سابقة لنقلها.');
        return;
      }

      // 3. Upload tasks to current user in Firebase
      for (const t of legacyTasks) {
        await set(ref(database, `users/${userId}/tasks/${t.id}`), t);
      }

      // 4. Upload notes to current user in Firebase
      for (const n of legacyNotes) {
        await set(ref(database, `users/${userId}/notes/${n.id}`), n);
      }

      // 5. Merge locally with current state
      setTasks((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const added = legacyTasks.filter((item) => !existingIds.has(item.id));
        const merged = [...added, ...prev];
        cacheTasksLocally(userId, merged);
        return merged;
      });

      setNotes((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const added = legacyNotes.filter((item) => !existingIds.has(item.id));
        const merged = [...added, ...prev];
        cacheNotesLocally(userId, merged);
        return merged;
      });

      // Preserve legacy data as a safe backup before removing the prompt
      try {
        localStorage.setItem('athar_legacy_backup_transferred', JSON.stringify({ legacyTasks, legacyNotes }));
        // Clear the old cache keys so prompt won't repeat
        localStorage.removeItem(LEGACY_TASKS_KEY);
        localStorage.removeItem(LEGACY_NOTES_KEY);
      } catch {}

      setHasLegacyData(false);
      setLegacyMigrationStatus(`تم نقل ${legacyTasks.length} مهمة و ${legacyNotes.length} ملاحظة بنجاح إلى حسابك!`);
    } catch (err) {
      console.error('Migration error:', err);
      setLegacyMigrationStatus('تعذر نقل البيانات حالياً، يرجى إعادة المحاولة.');
    }
  };

  // Monitor Firebase Connection state
  useEffect(() => {
    const unsubConnection = listenToConnectionState((online) => {
      setIsOnline(online);
    });
    return () => {
      if (unsubConnection) unsubConnection();
    };
  }, []);

  // Listen to Authentication State
  useEffect(() => {
    detectLegacyData();

    const unsubAuth = subscribeToAuth(async (user) => {
      if (user) {
        setCurrentUser(user);
        // Load initial cached data for this specific user
        try {
          const cachedT = localStorage.getItem(getTasksCacheKey(user.uid));
          const cachedN = localStorage.getItem(getNotesCacheKey(user.uid));
          const cachedA = localStorage.getItem(getActivityCacheKey(user.uid));
          if (cachedT) setTasks(JSON.parse(cachedT));
          if (cachedN) setNotes(JSON.parse(cachedN));
          if (cachedA) setActivity(JSON.parse(cachedA));
        } catch (e) {
          console.warn('User cache read error:', e);
        }

        // Fetch & sync user profile
        try {
          const profile = await syncUserProfile(user);
          setUserProfile(profile);

          // Restore preferences if saved in remote profile
          if (profile?.preferences?.theme && profile.preferences.theme !== theme) {
            setTheme(profile.preferences.theme);
          }
          if (profile?.preferences?.language && profile.preferences.language !== language) {
            setLanguage(profile.preferences.language);
          }
        } catch (e) {
          console.warn('Profile sync warning:', e);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setTasks([]);
        setNotes([]);
        setActivity([]);
        setReminders([]);
        setNotifications([]);
        setIsLoading(false);
      }

      setAuthLoading(false);
    });

    return () => {
      if (unsubAuth) unsubAuth();
    };
  }, []);

  // Real-time Database Listeners for Authenticated User
  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    let tasksLoaded = false;
    let notesLoaded = false;
    let activityLoaded = false;

    const checkAllLoaded = () => {
      if (tasksLoaded && notesLoaded && activityLoaded) {
        setIsLoading(false);
      }
    };

    // 1. Tasks Listener
    const unsubTasks = listenToTasks(
      userId,
      (fetchedTasks) => {
        setHasPermissionError(false);
        setTasks(fetchedTasks);
        cacheTasksLocally(userId, fetchedTasks);
        tasksLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        console.warn('Firebase tasks permission or network error:', err);
        setHasPermissionError(true);
        // Fallback to local cache
        try {
          const cached = localStorage.getItem(getTasksCacheKey(userId));
          if (cached) setTasks(JSON.parse(cached));
        } catch {}
        tasksLoaded = true;
        checkAllLoaded();
      }
    );

    // 2. Notes Listener
    const unsubNotes = listenToNotes(
      userId,
      (fetchedNotes) => {
        setHasPermissionError(false);
        setNotes(fetchedNotes);
        cacheNotesLocally(userId, fetchedNotes);
        notesLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        console.warn('Firebase notes permission error:', err);
        setHasPermissionError(true);
        try {
          const cached = localStorage.getItem(getNotesCacheKey(userId));
          if (cached) setNotes(JSON.parse(cached));
        } catch {}
        notesLoaded = true;
        checkAllLoaded();
      }
    );

    // 3. Activity Listener
    const unsubActivity = listenToActivity(
      userId,
      (fetchedActivity) => {
        setActivity(fetchedActivity);
        cacheActivityLocally(userId, fetchedActivity);
        activityLoaded = true;
        checkAllLoaded();
      },
      (err) => {
        try {
          const cached = localStorage.getItem(getActivityCacheKey(userId));
          if (cached) setActivity(JSON.parse(cached));
        } catch {}
        activityLoaded = true;
        checkAllLoaded();
      }
    );

    // 4. Reminders Listener
    const unsubReminders = listenToReminders(userId, (fetchedReminders) => {
      setReminders(fetchedReminders);
    });

    // 5. In-App Notifications Listener
    const unsubNotifs = listenToNotifications(userId, (fetchedNotifs) => {
      setNotifications(fetchedNotifs);
    });

    return () => {
      if (unsubTasks) unsubTasks();
      if (unsubNotes) unsubNotes();
      if (unsubActivity) unsubActivity();
      if (unsubReminders) unsubReminders();
      if (unsubNotifs) unsubNotifs();
    };
  }, [userId]);

  // Register service worker quietly on startup if supported
  useEffect(() => {
    if (isPushSupported()) {
      registerServiceWorker().catch(() => null);
    }
  }, []);

  // Handle background notifications clicked via Service Worker postMessage
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const handleSwMessage = (event) => {
        if (event.data?.type === 'ATHAR_NOTIFICATION_CLICK') {
          const { targetId, targetType } = event.data.data || {};
          if (targetType === 'task' && targetId) {
            const foundTask = tasks.find((t) => t.id === targetId);
            if (foundTask) openDetail(foundTask, 'task');
          } else if (targetType === 'note' && targetId) {
            const foundNote = notes.find((n) => n.id === targetId);
            if (foundNote) openDetail(foundNote, 'note');
          }
        }
      };
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    }
  }, [tasks, notes]);

  // Sign Out Handler
  const handleSignOut = async () => {
    try {
      await logoutUser();
      setActiveTab('home');
      setModalState({ type: null, editingItem: null, detailItem: null });
    } catch (err) {
      showErrorToast('حدث خطأ أثناء تسجيل الخروج.');
    }
  };

  const handleUpdateProfile = async (displayName, photoURL) => {
    try {
      const updated = await updateUserProfileData(displayName, photoURL);
      if (updated) {
        setUserProfile(updated);
      }
      return updated;
    } catch (err) {
      showErrorToast(err.message || 'فشل تحديث البيانات الشخصية.');
      throw err;
    }
  };

  const handleChangePassword = async (newPassword) => {
    try {
      return await changeUserPassword(newPassword);
    } catch (err) {
      showErrorToast(err.message || 'فشل تغيير كلمة المرور.');
      throw err;
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUserAccount();
      await handleSignOut();
      return true;
    } catch (err) {
      showErrorToast(err.message || 'فشل حذف الحساب. قد يتطلب ذلك تسجيل الدخول مجدداً.');
      throw err;
    }
  };

  // Permission check helper (personal & shared workspace aware)
  const canEditTask = (task) => canUserEditTask(task, userId);

  // Reconcile a parent task's status automatically based on its subtasks
  const reconcileParentStatus = async (parentId, nextTasksList) => {
    if (!userId || !parentId) return;
    const parentTask = nextTasksList.find((item) => item.id === parentId);
    if (!parentTask || !isParentTask(parentTask)) return;

    const subtasks = getSubtasksForParent(nextTasksList, parentId);
    const now = new Date().toISOString();
    const autoUpdate = computeParentAutoStatus(parentTask, subtasks, now);
    if (!autoUpdate) return;

    if (autoUpdate.completed) {
      try {
        confetti({
          particleCount: 28,
          spread: 45,
          origin: { y: 0.8 },
          colors: ['#A3684E', '#C7B5A0', '#6E8270', '#EAE4DC'],
        });
      } catch {}
    }

    setTasks((prev) => {
      const updated = prev.map((item) =>
        item.id === parentId ? { ...item, ...autoUpdate, updatedAt: now } : item
      );
      tasksRef.current = updated;
      cacheTasksLocally(userId, updated);
      return updated;
    });

    try {
      await fbUpdateTask(userId, parentId, autoUpdate);
    } catch (err) {
      console.warn('Firebase parent auto-status sync failed, preserved locally:', err);
    }
  };

  // Task Operations (Optimistic UI + Firebase dispatch)
  const addTask = async (taskData) => {
    if (!userId) return null;
    const currentTasks = tasksRef.current;

    // Enforce 1-level hierarchy: cannot create a subtask inside another subtask
    const resolvedParentId = taskData.parentId || null;
    if (resolvedParentId) {
      const parentTask = currentTasks.find((item) => item.id === resolvedParentId);
      if (parentTask && isSubtask(parentTask)) {
        showErrorToast(t('tasks.subtasks.noNestedSubtasks'));
        return null;
      }
      if (parentTask && !canEditTask(parentTask)) {
        showErrorToast(t('tasks.subtasks.noPermission'));
        return null;
      }
    }

    const taskId = taskData.id || `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const isCompleted = Boolean(taskData.completed || taskData.status === 'completed');
    const resolvedStatus = isCompleted
      ? 'completed'
      : taskData.status === 'in_progress'
      ? 'in_progress'
      : taskData.status === 'todo'
      ? 'todo'
      : 'pending';

    const resolvedTaskType = resolvedParentId
      ? 'subtask'
      : taskData.taskType === 'parent'
      ? 'parent'
      : 'regular';

    const existingSiblingCount = resolvedParentId
      ? getSubtasksForParent(currentTasks, resolvedParentId).length
      : 0;

    const newTask = {
      id: taskId,
      title: taskData.title || '',
      description: taskData.description || taskData.notes || '',
      notes: taskData.notes || taskData.description || '',
      createdAt: taskData.createdAt || now,
      updatedAt: now,
      dueDate: taskData.dueDate || null,
      dueTime: taskData.dueTime || null,
      priority: taskData.priority || 'medium',
      category: taskData.category || 'عام',
      bucket: taskData.bucket || 'today',
      completed: isCompleted,
      status: resolvedStatus,
      completedAt: isCompleted ? (taskData.completedAt || now) : null,
      sourceNoteId: taskData.sourceNoteId || null,
      sourceNoteTitle: taskData.sourceNoteTitle || null,
      taskType: resolvedTaskType,
      parentId: resolvedParentId,
      order: typeof taskData.order === 'number' ? taskData.order : existingSiblingCount,
      assignee: taskData.assignee || null,
      ...(taskData.workspaceId ? { workspaceId: taskData.workspaceId } : {}),
      ...(taskData.ownerId ? { ownerId: taskData.ownerId } : {}),
    };

    // Build initial subtasks if creating a parent task with inline subtasks
    const initialSubtasksList =
      resolvedTaskType === 'parent' && Array.isArray(taskData.initialSubtasks)
        ? taskData.initialSubtasks
            .filter((s) => s && s.title && s.title.trim())
            .map((s, idx) => {
              const subId = `task_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
              const subCompleted = Boolean(s.completed || s.status === 'completed');
              const subStatus = subCompleted
                ? 'completed'
                : s.status === 'in_progress'
                ? 'in_progress'
                : 'todo';
              return {
                id: subId,
                title: s.title.trim(),
                description: (s.description || s.notes || '').trim(),
                notes: (s.notes || s.description || '').trim(),
                createdAt: now,
                updatedAt: now,
                dueDate: s.dueDate || null,
                dueTime: s.dueTime || null,
                priority: s.priority || 'medium',
                category: s.category || newTask.category,
                bucket: s.dueDate ? 'today' : 'someday',
                completed: subCompleted,
                status: subStatus,
                completedAt: subCompleted ? now : null,
                sourceNoteId: null,
                sourceNoteTitle: null,
                taskType: 'subtask',
                parentId: taskId,
                order: idx,
                assignee: s.assignee || null,
                ...(newTask.workspaceId ? { workspaceId: newTask.workspaceId } : {}),
              };
            })
        : [];

    // Recompute parent initial status if initial subtasks were provided
    let finalParentTask = newTask;
    if (initialSubtasksList.length > 0) {
      const autoStatus = computeParentAutoStatus(newTask, initialSubtasksList, now);
      if (autoStatus) {
        finalParentTask = { ...newTask, ...autoStatus };
      }
    }

    const itemsToAdd = [finalParentTask, ...initialSubtasksList];
    const nextTasksList = [...itemsToAdd, ...currentTasks];

    // Save locally first
    setTasks(() => {
      tasksRef.current = nextTasksList;
      cacheTasksLocally(userId, nextTasksList);
      return nextTasksList;
    });

    // Sync with Firebase
    try {
      await fbCreateTask(userId, finalParentTask);
      for (const sub of initialSubtasksList) {
        await fbCreateTask(userId, sub);
      }
      await fbLogActivity(userId, {
        type: finalParentTask.completed ? 'task_completed' : 'task_created',
        title: finalParentTask.completed ? 'إنجاز مهمة' : 'إنشاء مهمة',
        description: finalParentTask.title,
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase write failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast('تم حفظ المهمة في جهازك، وستتم مزامنتها تلقائيًا.');
    }

    // If a subtask was added to an existing parent, reconcile parent status
    if (resolvedParentId) {
      await reconcileParentStatus(resolvedParentId, nextTasksList);
    }

    return finalParentTask;
  };

  // Convert an existing note into a task (pending or completed) without altering or deleting the note
  const convertNoteToTask = async (note, options = {}) => {
    if (!userId || !note) return null;

    const opts = typeof options === 'string' ? { title: options } : options;
    const isCompleted = opts.status === 'completed';
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const fallbackTitle =
      note.title && note.title.trim()
        ? note.title.trim()
        : note.content && note.content.trim()
        ? note.content.trim().split('\n')[0].trim()
        : 'مهمة جديدة';

    const finalTitle = opts.title && opts.title.trim() ? opts.title.trim() : fallbackTitle;

    const newTask = {
      id: taskId,
      title: finalTitle,
      description: note.content || '',
      notes: note.content || '',
      createdAt: now,
      updatedAt: now,
      dueDate: getLocalDateKey(new Date()),
      priority: 'medium',
      category: note.category || 'عام',
      bucket: 'today',
      completed: isCompleted,
      status: isCompleted ? 'completed' : 'pending',
      completedAt: isCompleted ? now : null,
      sourceNoteId: note.id,
      sourceNoteTitle: note.title || finalTitle,
    };

    // 1. Optimistically update local tasks
    setTasks((prev) => {
      const updated = [newTask, ...prev];
      cacheTasksLocally(userId, updated);
      return updated;
    });

    // 2. Sync with Firebase
    try {
      await fbCreateTask(userId, newTask);
      await fbLogActivity(userId, {
        type: isCompleted ? 'task_completed' : 'task_created',
        title: isCompleted ? 'إنجاز من ملاحظة' : 'مهمة من ملاحظة',
        description: newTask.title,
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase convertNoteToTask failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast('تم تسجيل المهمة محلياً وسيتم مزامنتها تلقائياً.');
    }

    return newTask;
  };

  const convertNoteToCompletedTask = async (note, customTitle) => {
    return convertNoteToTask(note, { title: customTitle, status: 'completed' });
  };

  const updateTask = async (id, taskData) => {
    if (!userId) return { blocked: true };
    const currentTasks = tasksRef.current;
    const existingTask = currentTasks.find((item) => item.id === id);

    if (existingTask && !canEditTask(existingTask)) {
      showErrorToast(t('tasks.subtasks.noPermission'));
      return { blocked: true };
    }

    // Prevent manually completing a parent task if any subtask is incomplete
    const attemptingComplete =
      taskData.completed === true || taskData.status === 'completed';
    if (existingTask && attemptingComplete) {
      const check = canManuallyCompleteTask(existingTask, currentTasks);
      if (!check.allowed) {
        showErrorToast(t('tasks.subtasks.cannotCompleteParentWithPending'));
        return { blocked: true, reason: check.reason };
      }
    }

    const now = new Date().toISOString();
    const nextTasksList = currentTasks.map((item) =>
      item.id === id ? { ...item, ...taskData, updatedAt: now } : item
    );

    setTasks(() => {
      tasksRef.current = nextTasksList;
      cacheTasksLocally(userId, nextTasksList);
      return nextTasksList;
    });

    try {
      await fbUpdateTask(userId, id, taskData);
      await fbLogActivity(userId, {
        type: 'task_updated',
        title: 'تعديل مهمة',
        description: taskData.title || existingTask?.title || 'تم تحديث المهمة',
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase update failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }

    // If a subtask's completion/status changed, reconcile parent task automatically
    if (
      existingTask &&
      existingTask.parentId &&
      (taskData.status !== undefined || taskData.completed !== undefined)
    ) {
      await reconcileParentStatus(existingTask.parentId, nextTasksList);
    }

    return { blocked: false };
  };

  const deleteTask = async (id) => {
    if (!userId) return;
    const currentTasks = tasksRef.current;
    const taskToDelete = currentTasks.find((item) => item.id === id);
    if (taskToDelete && !canEditTask(taskToDelete)) {
      showErrorToast(t('tasks.subtasks.noPermission'));
      return;
    }

    // If deleting a parent task, cascade-delete all its subtasks too
    const childSubtasks =
      taskToDelete && isParentTask(taskToDelete)
        ? getSubtasksForParent(currentTasks, id)
        : [];
    const childIds = childSubtasks.map((s) => s.id);
    const idsToRemove = new Set([id, ...childIds]);

    const nextTasksList = currentTasks.filter((item) => !idsToRemove.has(item.id));

    setTasks(() => {
      tasksRef.current = nextTasksList;
      cacheTasksLocally(userId, nextTasksList);
      return nextTasksList;
    });

    try {
      if (childIds.length > 0) {
        await fbDeleteTaskWithSubtasks(userId, id, childIds);
      } else {
        await fbDeleteTask(userId, id);
      }
      await fbLogActivity(userId, {
        type: 'task_deleted',
        title: 'حذف مهمة',
        description: taskToDelete ? taskToDelete.title : 'تم حذف مهمة',
      });
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase delete failed, deleted locally:', error);
    }

    // If a subtask was deleted, recalculate its parent's status & progress
    if (taskToDelete && taskToDelete.parentId) {
      await reconcileParentStatus(taskToDelete.parentId, nextTasksList);
    }
  };

  const toggleTaskComplete = async (id) => {
    if (!userId) return { blocked: true };
    const currentTasks = tasksRef.current;
    const task = currentTasks.find((item) => item.id === id);
    if (!task) return { blocked: true };

    if (!canEditTask(task)) {
      showErrorToast(t('tasks.subtasks.noPermission'));
      return { blocked: true };
    }

    const willBeCompleted = !isTaskCompleted(task);

    // Block manually completing a parent task with incomplete subtasks
    if (willBeCompleted) {
      const check = canManuallyCompleteTask(task, currentTasks);
      if (!check.allowed) {
        showErrorToast(t('tasks.subtasks.cannotCompleteParentWithPending'));
        return { blocked: true, reason: check.reason };
      }
    }

    const now = new Date().toISOString();

    if (willBeCompleted && !isSubtask(task)) {
      try {
        confetti({
          particleCount: 28,
          spread: 45,
          origin: { y: 0.8 },
          colors: ['#A3684E', '#C7B5A0', '#6E8270', '#EAE4DC'],
        });
      } catch {}
    }

    const nextStatus = willBeCompleted ? 'completed' : 'todo';
    const nextTasksList = currentTasks.map((item) =>
      item.id === id
        ? {
            ...item,
            completed: willBeCompleted,
            status: nextStatus,
            completedAt: willBeCompleted ? now : null,
            updatedAt: now,
          }
        : item
    );

    setTasks(() => {
      tasksRef.current = nextTasksList;
      cacheTasksLocally(userId, nextTasksList);
      return nextTasksList;
    });

    try {
      await fbToggleTaskComplete(userId, id, isTaskCompleted(task));
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase toggle failed, updated locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }

    // Automatically reconcile parent task status when toggling a subtask
    if (task.parentId) {
      await reconcileParentStatus(task.parentId, nextTasksList);
    }

    return { blocked: false, completed: willBeCompleted };
  };

  const reorderSubtasks = async (parentId, orderedSubtaskIds) => {
    if (!userId || !parentId || !Array.isArray(orderedSubtaskIds) || orderedSubtaskIds.length === 0) {
      return;
    }
    const now = new Date().toISOString();
    const orderMap = new Map(orderedSubtaskIds.map((sid, idx) => [sid, idx]));

    setTasks((prev) => {
      const updated = prev.map((item) =>
        orderMap.has(item.id)
          ? { ...item, order: orderMap.get(item.id), updatedAt: now }
          : item
      );
      tasksRef.current = updated;
      cacheTasksLocally(userId, updated);
      return updated;
    });

    try {
      await fbReorderSubtasks(userId, orderedSubtaskIds);
    } catch (err) {
      console.warn('Firebase reorderSubtasks failed, preserved locally:', err);
    }
  };

  // Task Sticky Note Operations (Specific to individual tasks)
  const addTaskNote = async (taskId, content) => {
    if (!taskId || !content.trim()) return null;
    const noteId = `tnote_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const notePayload = {
      id: noteId,
      content: content.trim(),
      createdAt: now,
      updatedAt: now,
    };

    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id !== taskId) return t;
        const currentTaskNotes = t.taskNotes || {};
        return {
          ...t,
          taskNotes: {
            ...currentTaskNotes,
            [noteId]: notePayload,
          },
          updatedAt: now,
        };
      });
      if (userId) cacheTasksLocally(userId, updated);
      return updated;
    });

    if (userId) {
      try {
        await fbAddTaskNote(userId, taskId, content);
      } catch (err) {
        console.warn('Firebase addTaskNote failed, saved locally:', err);
      }
    }

    return notePayload;
  };

  const updateTaskNote = async (taskId, noteId, content) => {
    if (!taskId || !noteId || !content.trim()) return;
    const now = new Date().toISOString();

    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id !== taskId) return t;
        const currentTaskNotes = { ...(t.taskNotes || {}) };
        if (currentTaskNotes[noteId]) {
          currentTaskNotes[noteId] = {
            ...currentTaskNotes[noteId],
            content: content.trim(),
            updatedAt: now,
          };
        }
        return {
          ...t,
          taskNotes: currentTaskNotes,
          updatedAt: now,
        };
      });
      if (userId) cacheTasksLocally(userId, updated);
      return updated;
    });

    if (userId) {
      try {
        await fbUpdateTaskNote(userId, taskId, noteId, content);
      } catch (err) {
        console.warn('Firebase updateTaskNote failed, saved locally:', err);
      }
    }
  };

  const deleteTaskNote = async (taskId, noteId) => {
    if (!taskId || !noteId) return;
    const now = new Date().toISOString();

    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id !== taskId) return t;
        const currentTaskNotes = { ...(t.taskNotes || {}) };
        delete currentTaskNotes[noteId];
        return {
          ...t,
          taskNotes: currentTaskNotes,
          updatedAt: now,
        };
      });
      if (userId) cacheTasksLocally(userId, updated);
      return updated;
    });

    if (userId) {
      try {
        await fbDeleteTaskNote(userId, taskId, noteId);
      } catch (err) {
        console.warn('Firebase deleteTaskNote failed, saved locally:', err);
      }
    }
  };

  // Note Operations (Optimistic UI + Firebase dispatch)
  const addNote = async (noteData) => {
    if (!userId) return null;
    const noteId = `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newNote = {
      id: noteId,
      title: noteData.title || '',
      content: noteData.content || '',
      category: noteData.category || 'عام',
      type: noteData.type || 'text',
      pinned: Boolean(noteData.pinned),
      color: normalizeNoteColor(noteData.color),
      createdAt: now,
      updatedAt: now,
      linkedTaskId: noteData.linkedTaskId || null,
      items: noteData.items || [],
    };

    setNotes((prev) => {
      const updated = [newNote, ...prev];
      cacheNotesLocally(userId, updated);
      return updated;
    });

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
      showErrorToast('تم حفظ الملاحظة في جهازك، وستتم مزامنتها تلقائيًا.');
    }

    return newNote;
  };

  const updateNote = async (id, noteData) => {
    if (!userId) return;
    const now = new Date().toISOString();
    const sanitized = {
      ...noteData,
      ...(noteData.color ? { color: normalizeNoteColor(noteData.color) } : {}),
      updatedAt: now,
    };

    setNotes((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, ...sanitized } : n));
      cacheNotesLocally(userId, updated);
      return updated;
    });

    try {
      await fbUpdateNote(userId, id, sanitized);
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase note update failed, preserved locally:', error);
      setHasPermissionError(true);
      showErrorToast();
    }
  };

  const deleteNote = async (id) => {
    if (!userId) return;
    const noteToDelete = notes.find((n) => n.id === id);

    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      cacheNotesLocally(userId, updated);
      return updated;
    });

    try {
      await fbDeleteNote(userId, id);
      setHasPermissionError(false);
    } catch (error) {
      console.warn('Firebase note delete failed, deleted locally:', error);
    }
  };

  const togglePinNote = async (id) => {
    if (!userId) return;
    const note = notes.find((n) => n.id === id);
    if (!note) return;

    setNotes((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
      cacheNotesLocally(userId, updated);
      return updated;
    });

    try {
      await fbTogglePinNote(userId, id, note.pinned);
    } catch (error) {
      console.warn('Firebase pin toggle failed:', error);
    }
  };

  // Modal controls
  const openModal = (type, item = null) => {
    if (type === 'settings') {
      setActiveTab('settings');
      return;
    }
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

  // Computed Real-time Stats (top-level tasks separated from subtasks to avoid double-counting)
  const separatedStats = computeSeparatedTaskStats(tasks);
  const completedTasksCount = separatedStats.completedTopLevel;
  const pendingTasksCount = separatedStats.pendingTopLevel;

  const todayStr = getLocalDateKey(new Date());
  const todayTasks = tasks.filter((t) => {
    if (isSubtask(t)) return false;
    if (t.bucket === 'today') return true;
    if (t.dueDate) {
      return extractDateKey(t.dueDate) === todayStr;
    }
    return false;
  });

  const todayCompletedCount = todayTasks.filter((t) => t.completed || t.status === 'completed').length;
  const todayPendingCount = todayTasks.filter((t) => !t.completed && t.status !== 'completed').length;

  const uniqueActivityDays = new Set();
  tasks.forEach((t) => {
    if (t.completedAt) uniqueActivityDays.add(extractDateKey(t.completedAt));
    else if (t.createdAt) uniqueActivityDays.add(extractDateKey(t.createdAt));
  });
  const activeDaysCount = Math.max(uniqueActivityDays.size, tasks.length > 0 || notes.length > 0 ? 1 : 0);

  // Reminders and Push Notification operations
  const saveReminder = async (reminderData) => {
    if (!userId) return null;
    if (reminderData.id) {
      return await fbUpdateReminder(userId, reminderData.id, reminderData);
    } else {
      return await fbCreateReminder(userId, reminderData);
    }
  };

  const cancelReminder = async (reminderId) => {
    if (!userId || !reminderId) return;
    await fbCancelReminder(userId, reminderId);
  };

  const deleteReminder = async (reminderId) => {
    if (!userId || !reminderId) return;
    await fbDeleteReminder(userId, reminderId);
  };

  const markNotificationRead = async (notifId) => {
    if (!userId || !notifId) return;
    await fbMarkNotificationAsRead(userId, notifId);
  };

  const markAllNotificationsRead = async () => {
    if (!userId) return;
    await fbMarkAllNotificationsAsRead(userId);
  };

  const deleteNotificationItem = async (notifId) => {
    if (!userId || !notifId) return;
    await fbDeleteNotification(userId, notifId);
  };

  const clearAllNotificationsItems = async () => {
    if (!userId) return;
    await fbClearAllNotifications(userId);
  };

  const enablePush = async () => {
    const sub = await subscribeUserToPush(currentUser);
    setPushPermission(getNotificationPermission());
    return sub;
  };

  const disablePush = async () => {
    const ok = await unsubscribeUserFromPush(currentUser);
    setPushPermission(getNotificationPermission());
    return ok;
  };

  const testPush = async () => {
    return await sendTestPushNotification(currentUser);
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const currentQuote = INSPIRING_QUOTES[dailyQuoteIndex] || INSPIRING_QUOTES[0];

  const updateTheme = async (newTheme) => {
    setTheme(newTheme);
    if (currentUser) {
      try {
        await updateUserPreferences({ theme: newTheme });
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const updateLanguage = async (newLang) => {
    setLanguage(newLang);
    if (currentUser) {
      try {
        await updateUserPreferences({ language: newLang });
      } catch (e) {
        console.warn(e);
      }
    }
  };

  return (
    <AtharContext.Provider
      value={{
        // Localization & Direction
        language,
        setLanguage: updateLanguage,
        dir,
        isRTL,
        t,
        formatDate,
        formatTime,
        // Theme System
        theme,
        setTheme: updateTheme,
        isDark,
        isLight,
        isClassic,
        THEMES,
        userId,
        currentUser,
        userProfile,
        authLoading,
        handleSignOut,
        handleUpdateProfile,
        handleChangePassword,
        handleDeleteAccount,
        hasLegacyData,
        migrateLegacyData,
        legacyMigrationStatus,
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
        reorderSubtasks,
        canEditTask,
        showErrorToast,
        // Task Sticky Notes operations
        addTaskNote,
        updateTaskNote,
        deleteTaskNote,
        getTaskNotes,
        // Note operations
        addNote,
        updateNote,
        deleteNote,
        togglePinNote,
        convertNoteToTask,
        convertNoteToCompletedTask,
        // Real Stats
        stats: {
          totalCompleted: completedTasksCount,
          totalPending: pendingTasksCount,
          todayPending: todayPendingCount,
          todayCompleted: todayCompletedCount,
          totalNotes: notes.length,
          activeDaysCount,
          totalParents: separatedStats.totalParents,
          completedParents: separatedStats.completedParents,
          subtasksTotal: separatedStats.totalSubtasks,
          subtasksCompleted: separatedStats.completedSubtasks,
          subtasksPending: separatedStats.pendingSubtasks,
        },
        currentQuote,
        // Reminders & Push Notifications
        reminders,
        notifications,
        unreadNotificationsCount,
        pushPermission,
        saveReminder,
        cancelReminder,
        deleteReminder,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotificationItem,
        clearAllNotificationsItems,
        enablePush,
        disablePush,
        testPush,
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
