import { ref, set, update, remove, onValue, get } from 'firebase/database';
import { database, auth } from '../config/firebase.js';
import { WORKER_BASE_URL } from './pushNotificationService.js';

/**
 * Generate a unique reminder ID.
 */
export function generateReminderId() {
  return `rem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Calculate preset reminder date-time strings:
 * - 'hour': 1 hour from now
 * - 'today_evening': today at 20:00 (or +2 hours if already past 19:00)
 * - 'tomorrow_morning': tomorrow at 09:00
 */
export function getPresetDateTime(preset) {
  const now = new Date();

  switch (preset) {
    case 'hour': {
      const target = new Date(now.getTime() + 60 * 60 * 1000);
      return target.toISOString();
    }
    case 'today_evening': {
      const evening = new Date(now);
      evening.setHours(20, 0, 0, 0);
      if (evening <= now) {
        // If already past 8 PM, set to 2 hours from now
        evening.setTime(now.getTime() + 2 * 60 * 60 * 1000);
      }
      return evening.toISOString();
    }
    case 'tomorrow_morning': {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      return tomorrow.toISOString();
    }
    default:
      return null;
  }
}

/**
 * Format ISO datetime for human-friendly display (supports 'ar' and 'en').
 */
export function formatReminderDateTime(isoString, lang = 'ar') {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isTomorrow =
      date.getDate() === tomorrow.getDate() &&
      date.getMonth() === tomorrow.getMonth() &&
      date.getFullYear() === tomorrow.getFullYear();

    const locale = lang === 'en' ? 'en-US' : 'ar-SA';
    const timeFormatter = new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const timeStr = timeFormatter.format(date);

    if (lang === 'en') {
      if (isToday) {
        return `Today at ${timeStr}`;
      }
      if (isTomorrow) {
        return `Tomorrow at ${timeStr}`;
      }
      const dateFormatter = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        weekday: 'short',
      });
      return `${dateFormatter.format(date)} at ${timeStr}`;
    }

    if (isToday) {
      return `اليوم عند ${timeStr}`;
    }
    if (isTomorrow) {
      return `غداً عند ${timeStr}`;
    }

    const dateFormatter = new Intl.DateTimeFormat('ar-SA', {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    });
    return `${dateFormatter.format(date)} عند ${timeStr}`;
  } catch {
    return isoString;
  }
}

/**
 * Create a new reminder in Firebase and queue it on the server.
 */
export async function createReminder(userId, reminderData) {
  if (!userId) throw new Error('معرّف المستخدم مطلوب لإنشاء التذكير.');

  const reminderId = reminderData.id || generateReminderId();
  const now = new Date().toISOString();

  const dueAt = reminderData.dueAt;
  if (!dueAt || new Date(dueAt).getTime() <= Date.now()) {
    throw new Error('وقت التذكير يجب أن يكون في المستقبل.');
  }

  const payload = {
    id: reminderId,
    userId,
    targetType: reminderData.targetType || 'task', // 'task' | 'note'
    targetId: reminderData.targetId || null,
    title: reminderData.title || 'تذكير سير',
    body: reminderData.body || '',
    dueAt,
    preset: reminderData.preset || 'custom',
    status: 'scheduled', // 'scheduled' | 'sent' | 'cancelled'
    scope: 'personal',
    createdAt: now,
    updatedAt: now,
  };

  // 1. Save in user's reminders list
  const userReminderRef = ref(database, `users/${userId}/reminders/${reminderId}`);
  await set(userReminderRef, payload);

  // 2. Index in the server queue for instant processing
  const queueRef = ref(database, `reminders_queue/${reminderId}`);
  await set(queueRef, {
    reminderId,
    userId,
    dueAt,
    targetType: payload.targetType,
    targetId: payload.targetId,
    title: payload.title,
    body: payload.body,
    scope: payload.scope,
    createdAt: now,
  });

  // 3. Inform backend worker if user is authenticated
  try {
    const user = auth.currentUser;
    if (user) {
      const idToken = await user.getIdToken();
      fetch(`${WORKER_BASE_URL}/api/reminders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      }).catch(() => null);
    }
  } catch (err) {
    console.warn('[ReminderService] Non-critical worker sync notice:', err);
  }

  return payload;
}

/**
 * Update an existing reminder (e.g. change time or title).
 */
export async function updateReminder(userId, reminderId, updates) {
  if (!userId || !reminderId) return;
  const now = new Date().toISOString();

  const userReminderRef = ref(database, `users/${userId}/reminders/${reminderId}`);
  const payload = {
    ...updates,
    updatedAt: now,
  };
  await update(userReminderRef, payload);

  // Keep reminders_queue and Worker synchronized for status or content updates
  const queueRef = ref(database, `reminders_queue/${reminderId}`);
  if (updates.status === 'cancelled' || updates.status === 'sent') {
    await remove(queueRef).catch(() => null);
    try {
      const user = auth.currentUser;
      if (user) {
        const idToken = await user.getIdToken();
        fetch(`${WORKER_BASE_URL}/api/reminders/${reminderId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        }).catch(() => null);
      }
    } catch {}
  } else if (updates.dueAt || updates.title || updates.body || updates.status === 'scheduled') {
    const queueUpdates = { updatedAt: now, userId };
    if (updates.dueAt) queueUpdates.dueAt = updates.dueAt;
    if (updates.title) queueUpdates.title = updates.title;
    if (updates.body) queueUpdates.body = updates.body;
    if (updates.status) queueUpdates.status = updates.status;
    await update(queueRef, queueUpdates).catch(() => null);
    try {
      const user = auth.currentUser;
      if (user) {
        const idToken = await user.getIdToken();
        fetch(`${WORKER_BASE_URL}/api/reminders/${reminderId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify(payload),
        }).catch(() => null);
      }
    } catch {}
  }

  return payload;
}

/**
 * Cancel a reminder.
 */
export async function cancelReminder(userId, reminderId) {
  if (!userId || !reminderId) return;

  const now = new Date().toISOString();
  const userReminderRef = ref(database, `users/${userId}/reminders/${reminderId}`);
  await update(userReminderRef, {
    status: 'cancelled',
    cancelledAt: now,
    updatedAt: now,
  });

  // Remove from server queue
  const queueRef = ref(database, `reminders_queue/${reminderId}`);
  await remove(queueRef).catch(() => null);

  // Notify worker
  try {
    const user = auth.currentUser;
    if (user) {
      const idToken = await user.getIdToken();
      fetch(`${WORKER_BASE_URL}/api/reminders/${reminderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      }).catch(() => null);
    }
  } catch {}
}

/**
 * Delete a reminder permanently.
 */
export async function deleteReminder(userId, reminderId) {
  if (!userId || !reminderId) return;

  const userReminderRef = ref(database, `users/${userId}/reminders/${reminderId}`);
  await remove(userReminderRef);

  const queueRef = ref(database, `reminders_queue/${reminderId}`);
  await remove(queueRef).catch(() => null);

  // Notify worker so deleted reminder is cleaned server-side as well
  try {
    const user = auth.currentUser;
    if (user) {
      const idToken = await user.getIdToken();
      fetch(`${WORKER_BASE_URL}/api/reminders/${reminderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      }).catch(() => null);
    }
  } catch {}
}

/**
 * Automatically cancel/delete reminders associated with a specific task or note.
 * Useful when a task is completed or deleted.
 */
export async function cancelRemindersForTarget(userId, targetId) {
  if (!userId || !targetId) return;

  try {
    const remindersRef = ref(database, `users/${userId}/reminders`);
    const snapshot = await get(remindersRef);
    if (!snapshot.exists()) return;

    const data = snapshot.val();
    for (const [remId, rem] of Object.entries(data)) {
      if (rem.targetId === targetId && rem.status === 'scheduled') {
        await cancelReminder(userId, remId);
      }
    }
  } catch (err) {
    console.warn('[ReminderService] Error cancelling target reminders:', err);
  }
}

/**
 * Listen in real-time to user's reminders.
 */
export function listenToReminders(userId, callback) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  const remindersRef = ref(database, `users/${userId}/reminders`);
  return onValue(remindersRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      callback([]);
      return;
    }
    const list = Object.keys(data).map((key) => ({
      id: key,
      ...data[key],
    }));
    // Sort by dueAt ascending for upcoming
    list.sort((a, b) => new Date(a.dueAt || 0) - new Date(b.dueAt || 0));
    callback(list);
  });
}

/**
 * Listen in real-time to user's in-app notifications.
 */
export function listenToNotifications(userId, callback) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  const notifsRef = ref(database, `users/${userId}/notifications`);
  return onValue(notifsRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      callback([]);
      return;
    }
    const list = Object.keys(data).map((key) => ({
      id: key,
      ...data[key],
    }));
    // Sort by createdAt desc (newest first)
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    callback(list);
  });
}

/**
 * Mark a single in-app notification as read.
 */
export async function markNotificationAsRead(userId, notificationId) {
  if (!userId || !notificationId) return;
  const notifRef = ref(database, `users/${userId}/notifications/${notificationId}`);
  await update(notifRef, { read: true, readAt: new Date().toISOString() });
}

/**
 * Mark all notifications as read.
 */
export async function markAllNotificationsAsRead(userId) {
  if (!userId) return;
  const notifsRef = ref(database, `users/${userId}/notifications`);
  const snap = await get(notifsRef);
  if (!snap.exists()) return;

  const data = snap.val();
  const updates = {};
  const now = new Date().toISOString();
  for (const key of Object.keys(data)) {
    if (!data[key].read) {
      updates[`${key}/read`] = true;
      updates[`${key}/readAt`] = now;
    }
  }
  if (Object.keys(updates).length > 0) {
    await update(notifsRef, updates);
  }
}

/**
 * Delete a single notification.
 */
export async function deleteNotification(userId, notificationId) {
  if (!userId || !notificationId) return;
  const notifRef = ref(database, `users/${userId}/notifications/${notificationId}`);
  await remove(notifRef);
}

/**
 * Clear all notifications.
 */
export async function clearAllNotifications(userId) {
  if (!userId) return;
  const notifsRef = ref(database, `users/${userId}/notifications`);
  await remove(notifsRef);
}
