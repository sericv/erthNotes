import { ref, set, update, remove, onValue } from 'firebase/database';
import { database } from '../config/firebase';
import { normalizeNoteColor, DEFAULT_NOTE_COLOR } from '../data/noteColors';
import { cancelRemindersForTarget } from './reminderService';

/**
 * Listen to real-time changes in user's notes
 */
export function listenToNotes(userId, callback, errorCallback) {
  const notesRef = ref(database, `users/${userId}/notes`);
  return onValue(
    notesRef,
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
      // Sort: pinned first, then by updatedAt/createdAt desc
      list.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
      });
      callback(list);
    },
    (error) => {
      console.error('Error fetching notes from Firebase:', error);
      if (errorCallback) errorCallback(error);
    }
  );
}

/**
 * Create a new note in Firebase
 */
export async function createNote(userId, noteData) {
  const noteId = `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const payload = {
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

  const noteRef = ref(database, `users/${userId}/notes/${noteId}`);
  await set(noteRef, payload);
  return payload;
}

/**
 * Update an existing note in Firebase
 */
export async function updateNote(userId, noteId, updates) {
  const now = new Date().toISOString();
  const noteRef = ref(database, `users/${userId}/notes/${noteId}`);
  const payload = {
    ...updates,
    updatedAt: now,
  };
  await update(noteRef, payload);
  return payload;
}

/**
 * Toggle note pinned state
 */
export async function togglePinNote(userId, noteId, currentPinned) {
  const now = new Date().toISOString();
  const noteRef = ref(database, `users/${userId}/notes/${noteId}`);
  const payload = {
    pinned: !currentPinned,
    updatedAt: now,
  };
  await update(noteRef, payload);
}

/**
 * Delete a note from Firebase
 */
export async function deleteNote(userId, noteId) {
  const noteRef = ref(database, `users/${userId}/notes/${noteId}`);
  await remove(noteRef);
  cancelRemindersForTarget(userId, noteId).catch(() => null);
}
