import { ref, set, update, remove, onValue } from 'firebase/database';
import { database } from '../config/firebase';
import { cancelRemindersForTarget } from './reminderService';

/**
 * Listen to real-time changes in user's tasks
 */
export function listenToTasks(userId, callback, errorCallback) {
  const tasksRef = ref(database, `users/${userId}/tasks`);
  return onValue(
    tasksRef,
    (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        callback([]);
        return;
      }
      // Convert object map to array
      const list = Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));
      // Sort: pending first, then by createdAt desc
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      callback(list);
    },
    (error) => {
      console.error('Error fetching tasks from Firebase:', error);
      if (errorCallback) errorCallback(error);
    }
  );
}

/**
 * Create a new task in Firebase
 */
export async function createTask(userId, taskData) {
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

  const resolvedParentId = taskData.parentId || null;
  const resolvedTaskType = resolvedParentId
    ? 'subtask'
    : taskData.taskType === 'parent'
    ? 'parent'
    : 'regular';

  const payload = {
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
    order: typeof taskData.order === 'number' ? taskData.order : 0,
    assignee: taskData.assignee || null,
    ...(taskData.workspaceId ? { workspaceId: taskData.workspaceId } : {}),
    ...(taskData.ownerId ? { ownerId: taskData.ownerId } : {}),
  };

  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await set(taskRef, payload);
  return payload;
}

/**
 * Update an existing task in Firebase
 */
export async function updateTask(userId, taskId, updates) {
  const now = new Date().toISOString();
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  const payload = {
    ...updates,
    updatedAt: now,
  };
  await update(taskRef, payload);
  return payload;
}

/**
 * Toggle task completion in Firebase
 */
export async function toggleTaskComplete(userId, taskId, currentStatus) {
  const now = new Date().toISOString();
  const willBeCompleted = !currentStatus;
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);

  const payload = {
    completed: willBeCompleted,
    status: willBeCompleted ? 'completed' : 'pending',
    completedAt: willBeCompleted ? now : null,
    updatedAt: now,
  };

  await update(taskRef, payload);

  // Auto-cancel scheduled reminders if task is completed
  if (willBeCompleted) {
    cancelRemindersForTarget(userId, taskId).catch(() => null);
  }

  return { completed: willBeCompleted, completedAt: payload.completedAt };
}

/**
 * Delete a task from Firebase
 */
export async function deleteTask(userId, taskId) {
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await remove(taskRef);
  cancelRemindersForTarget(userId, taskId).catch(() => null);
}

/**
 * Atomically delete a parent task together with all its subtasks from Firebase
 */
export async function deleteTaskWithSubtasks(userId, taskId, subtaskIds = []) {
  const tasksRef = ref(database, `users/${userId}/tasks`);
  const multiUpdate = { [taskId]: null };
  subtaskIds.forEach((sid) => {
    if (sid) multiUpdate[sid] = null;
  });
  await update(tasksRef, multiUpdate);
  cancelRemindersForTarget(userId, taskId).catch(() => null);
  subtaskIds.forEach((sid) => {
    if (sid) cancelRemindersForTarget(userId, sid).catch(() => null);
  });
}

/**
 * Batch-update subtask order values in Firebase
 */
export async function reorderSubtasks(userId, orderedSubtaskIds = []) {
  if (!orderedSubtaskIds.length) return;
  const now = new Date().toISOString();
  const tasksRef = ref(database, `users/${userId}/tasks`);
  const multiUpdate = {};
  orderedSubtaskIds.forEach((sid, index) => {
    if (sid) {
      multiUpdate[`${sid}/order`] = index;
      multiUpdate[`${sid}/updatedAt`] = now;
    }
  });
  await update(tasksRef, multiUpdate);
}

/**
 * Helper to get a cleanly sorted array of notes attached to a task
 */
export function getTaskNotes(task) {
  if (!task) return [];
  if (Array.isArray(task.taskNotes)) return task.taskNotes;
  if (task.taskNotes && typeof task.taskNotes === 'object') {
    return Object.keys(task.taskNotes)
      .map((key) => ({
        id: key,
        ...task.taskNotes[key],
      }))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
  return [];
}

/**
 * Add a sticky/paper note to a specific task
 */
export async function addTaskNote(userId, taskId, content) {
  const noteId = `tnote_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const notePayload = {
    id: noteId,
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };

  const noteRef = ref(database, `users/${userId}/tasks/${taskId}/taskNotes/${noteId}`);
  await set(noteRef, notePayload);

  // Touch task updatedAt
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await update(taskRef, { updatedAt: now });

  return notePayload;
}

/**
 * Update an existing task sticky note
 */
export async function updateTaskNote(userId, taskId, noteId, content) {
  const now = new Date().toISOString();
  const noteRef = ref(database, `users/${userId}/tasks/${taskId}/taskNotes/${noteId}`);
  const updates = {
    content: content.trim(),
    updatedAt: now,
  };

  await update(noteRef, updates);

  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await update(taskRef, { updatedAt: now });

  return updates;
}

/**
 * Delete a sticky note from a task
 */
export async function deleteTaskNote(userId, taskId, noteId) {
  const noteRef = ref(database, `users/${userId}/tasks/${taskId}/taskNotes/${noteId}`);
  await remove(noteRef);

  const now = new Date().toISOString();
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await update(taskRef, { updatedAt: now });
}
