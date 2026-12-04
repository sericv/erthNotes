import { ref, push, onValue, query, limitToLast } from 'firebase/database';
import { database } from '../config/firebase';
import { getLocalDateKey } from '../utils/dateUtils';

/**
 * Listen to real-time changes in user's activity log
 */
export function listenToActivity(userId, callback, errorCallback) {
  const activityRef = ref(database, `users/${userId}/activity`);
  return onValue(
    activityRef,
    (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        callback([]);
        return;
      }
      const list = Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));
      // Sort latest first
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      callback(list);
    },
    (error) => {
      console.error('Error fetching activity from Firebase:', error);
      if (errorCallback) errorCallback(error);
    }
  );
}

/**
 * Log a user activity in Firebase
 */
export async function logActivity(userId, { type, title, description }) {
  try {
    const activityRef = ref(database, `users/${userId}/activity`);
    const now = new Date();
    const payload = {
      type,
      title,
      description: description || '',
      createdAt: now.toISOString(),
      date: getLocalDateKey(now),
      time: now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    };
    await push(activityRef, payload);
    return payload;
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}
