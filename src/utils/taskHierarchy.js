/**
 * Pure hierarchy, progress, status reconciliation, and statistics utilities
 * for Parent Tasks and Subtasks in Saeer.
 *
 * Hierarchy depth is strictly 1 level:
 *   Parent Task (taskType: 'parent', parentId: null)
 *     └── Subtask (taskType: 'subtask', parentId: parent.id)
 *
 * Legacy tasks without taskType/parentId are treated as 'regular' tasks.
 */

export function isSubtask(task) {
  if (!task) return false;
  return Boolean(task.parentId) || task.taskType === 'subtask';
}

export function isParentTask(task) {
  if (!task) return false;
  return !isSubtask(task) && task.taskType === 'parent';
}

export function isRegularTask(task) {
  if (!task) return false;
  return !isParentTask(task) && !isSubtask(task);
}

export function isTaskCompleted(task) {
  if (!task) return false;
  return Boolean(task.completed || task.status === 'completed');
}

export function canAddSubtaskTo(task) {
  if (!task) return false;
  return isParentTask(task) && !isSubtask(task);
}

/**
 * Returns all subtasks belonging to a parent task, sorted by `order` asc, then `createdAt` asc.
 */
export function getSubtasksForParent(tasks, parentId) {
  if (!Array.isArray(tasks) || !parentId) return [];
  return tasks
    .filter((t) => t && t.parentId === parentId)
    .sort((a, b) => {
      const orderA = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
      const orderB = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
}

/**
 * Finds the parent task for a given subtask.
 */
export function getParentTask(tasks, subtask) {
  if (!Array.isArray(tasks) || !subtask || !subtask.parentId) return null;
  return tasks.find((t) => t.id === subtask.parentId) || null;
}

/**
 * Calculates completion progress for a parent task based strictly on its subtasks.
 * When there are no subtasks, `hasSubtasks` is false so UI hides progress bar.
 */
export function getParentProgress(tasks, parentId) {
  const subtasks = getSubtasksForParent(tasks, parentId);
  const total = subtasks.length;
  if (total === 0) {
    return {
      total: 0,
      completed: 0,
      remaining: 0,
      percentage: 0,
      hasSubtasks: false,
    };
  }
  const completed = subtasks.filter(isTaskCompleted).length;
  const remaining = total - completed;
  const percentage = Math.round((completed / total) * 100);
  return {
    total,
    completed,
    remaining,
    percentage,
    hasSubtasks: true,
  };
}

/**
 * Determines whether a task can be manually marked as completed.
 * Parent tasks with incomplete subtasks CANNOT be manually completed.
 */
export function canManuallyCompleteTask(task, tasks) {
  if (!task) return { allowed: false, reason: 'not_found' };
  if (isParentTask(task)) {
    const progress = getParentProgress(tasks, task.id);
    if (progress.hasSubtasks && progress.remaining > 0) {
      return {
        allowed: false,
        reason: 'incomplete_subtasks',
        remaining: progress.remaining,
        total: progress.total,
      };
    }
  }
  return { allowed: true };
}

/**
 * Computes the automatic status update for a parent task after any change to its subtasks
 * (create, toggle, status edit, or delete).
 *
 * Rules:
 * - If no subtasks exist: returns null (keep parent's current status; do not fabricate progress).
 * - If ALL subtasks are completed: parent becomes 'completed' (completed: true).
 * - If parent was 'completed' and at least one subtask is incomplete: parent becomes 'in_progress' (completed: false).
 * - If at least one subtask is completed or 'in_progress' and parent was 'todo'/'pending': parent becomes 'in_progress'.
 * - If NO subtasks are completed: parent is never 'completed' (stays 'in_progress' if already in_progress, otherwise 'todo').
 */
export function computeParentAutoStatus(parentTask, subtasks, nowIso = new Date().toISOString()) {
  if (!parentTask || !Array.isArray(subtasks) || subtasks.length === 0) {
    return null;
  }

  const total = subtasks.length;
  const completedCount = subtasks.filter(isTaskCompleted).length;
  const hasAnyInProgress = subtasks.some(
    (s) => s.status === 'in_progress' || s.status === 'in-progress'
  );
  const parentWasCompleted = isTaskCompleted(parentTask);

  if (completedCount === total) {
    if (parentWasCompleted && parentTask.status === 'completed') return null;
    return {
      status: 'completed',
      completed: true,
      completedAt: parentTask.completedAt || nowIso,
    };
  }

  // Not all subtasks are completed -> parent MUST NOT be completed
  if (parentWasCompleted) {
    return {
      status: 'in_progress',
      completed: false,
      completedAt: null,
    };
  }

  // Some progress has started -> promote parent from todo/pending to in_progress
  if ((completedCount > 0 || hasAnyInProgress) && parentTask.status !== 'in_progress') {
    return {
      status: 'in_progress',
      completed: false,
      completedAt: null,
    };
  }

  // Zero subtasks completed and none in progress -> keep todo if not already in_progress
  if (completedCount === 0 && !hasAnyInProgress && parentTask.completed) {
    return {
      status: 'todo',
      completed: false,
      completedAt: null,
    };
  }

  return null;
}

/**
 * Checks whether the current user is allowed to edit a task (supports personal and shared workspaces).
 */
export function canUserEditTask(task, currentUserId, workspaceRole = null) {
  if (!task || !currentUserId) return false;
  // Shared workspace role enforcement if provided
  if (task.workspaceId) {
    if (workspaceRole === 'viewer' || workspaceRole === 'read_only') {
      return false;
    }
    if (Array.isArray(task.allowedEditors) && task.allowedEditors.length > 0) {
      return (
        task.ownerId === currentUserId ||
        task.allowedEditors.includes(currentUserId) ||
        workspaceRole === 'owner' ||
        workspaceRole === 'admin'
      );
    }
  }
  return true;
}

/**
 * Separates top-level task statistics from subtask statistics to prevent double-counting.
 */
export function computeSeparatedTaskStats(tasks) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const topLevel = safeTasks.filter((t) => !isSubtask(t));
  const parents = topLevel.filter(isParentTask);
  const regular = topLevel.filter(isRegularTask);
  const subtasks = safeTasks.filter(isSubtask);

  const completedTopLevel = topLevel.filter(isTaskCompleted).length;
  const pendingTopLevel = topLevel.length - completedTopLevel;

  const completedParents = parents.filter(isTaskCompleted).length;
  const completedSubtasks = subtasks.filter(isTaskCompleted).length;
  const pendingSubtasks = subtasks.length - completedSubtasks;

  return {
    totalTopLevel: topLevel.length,
    completedTopLevel,
    pendingTopLevel,
    totalParents: parents.length,
    completedParents,
    totalRegular: regular.length,
    totalSubtasks: subtasks.length,
    completedSubtasks,
    pendingSubtasks,
  };
}
