import { ref, set, update, remove, onValue } from 'firebase/database';
import { database } from '../config/firebase';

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
  const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const payload = {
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
  return { completed: willBeCompleted, completedAt: payload.completedAt };
}

/**
 * Delete a task from Firebase
 */
export async function deleteTask(userId, taskId) {
  const taskRef = ref(database, `users/${userId}/tasks/${taskId}`);
  await remove(taskRef);
}
