/**
 * Builds the weekly-report task rows from the app's real task objects.
 *
 * Data model (Firebase Realtime DB, users/{uid}/tasks/{id}) — discovered from
 * src/services/taskService.js and AtharContext:
 *   title, description, notes, createdAt, updatedAt,
 *   dueDate (ISO, e.g. 2026-10-25T18:00:00), dueTime,
 *   completed (bool), completedAt (ISO|null), status ('completed'|'pending').
 *
 * There is no dedicated "report date" field, so we use the safest compatible
 * choice: a task counts as achieved within the range when its completion date
 * (completedAt) falls inside it. For completed tasks lacking completedAt we fall
 * back to dueDate, then createdAt, so legacy records are never silently dropped.
 */

function dateKey(task) {
  const raw = task.completedAt || task.dueDate || task.createdAt;
  if (!raw) return null;
  // Normalise to yyyy-mm-dd (local calendar day of the stored ISO string).
  return String(raw).slice(0, 10);
}

/**
 * @param {Array} tasks        raw tasks from context (already synced from Firebase)
 * @param {string} startDate   yyyy-mm-dd (inclusive)
 * @param {string} endDate     yyyy-mm-dd (inclusive)
 * @returns {Array<{main:string, notes:string}>} ordered rows for the report
 */
export function buildReportRows(tasks, startDate, endDate) {
  if (!Array.isArray(tasks)) return [];

  const inRange = tasks.filter((t) => {
    const isDone = t.completed || t.status === 'completed';
    if (!isDone) return false; // "المهام المنجزة" = completed tasks only
    const key = dateKey(t);
    if (!key) return false;
    return key >= startDate && key <= endDate; // inclusive both ends
  });

  // Oldest completion first for a natural weekly reading order.
  inRange.sort((a, b) => {
    const ka = dateKey(a) || '';
    const kb = dateKey(b) || '';
    return ka.localeCompare(kb);
  });

  return inRange.map((t) => ({
    main: (t.title || '').trim(),
    notes: (t.notes || t.description || '').trim(),
  }));
}
