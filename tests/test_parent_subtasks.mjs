import assert from 'node:assert/strict';
import {
  isParentTask,
  isSubtask,
  isRegularTask,
  canAddSubtaskTo,
  getSubtasksForParent,
  getParentTask,
  getParentProgress,
  canManuallyCompleteTask,
  computeParentAutoStatus,
  computeSeparatedTaskStats,
  canUserEditTask,
} from '../src/utils/taskHierarchy.js';
import ar from '../src/i18n/translations/ar.js';
import en from '../src/i18n/translations/en.js';

// 1. Legacy compatibility
const legacyTask = { id: 'legacy_1', title: 'Old task', status: 'pending', completed: false };
assert.equal(isRegularTask(legacyTask), true);
assert.equal(isParentTask(legacyTask), false);
assert.equal(isSubtask(legacyTask), false);
assert.equal(canAddSubtaskTo(legacyTask), false);

// 2. Parent & Subtask classification + strict 1-level hierarchy
const parent = { id: 'p1', title: 'Launch Product', taskType: 'parent', parentId: null, status: 'todo', completed: false };
const sub1 = { id: 's1', title: 'Design', taskType: 'subtask', parentId: 'p1', status: 'completed', completed: true, order: 1 };
const sub2 = { id: 's2', title: 'Build', taskType: 'subtask', parentId: 'p1', status: 'todo', completed: false, order: 0 };
const sub3 = { id: 's3', title: 'QA', taskType: 'subtask', parentId: 'p1', status: 'completed', completed: true, order: 2 };

assert.equal(isParentTask(parent), true);
assert.equal(canAddSubtaskTo(parent), true);
assert.equal(isSubtask(sub1), true);
assert.equal(canAddSubtaskTo(sub1), false, 'Must block nested subtasks');

const allTasks = [legacyTask, parent, sub1, sub2, sub3];

// 3. Subtask ordering & lookup
const orderedSubs = getSubtasksForParent(allTasks, 'p1');
assert.deepEqual(orderedSubs.map((s) => s.id), ['s2', 's1', 's3']);
assert.equal(getParentTask(allTasks, sub1)?.id, 'p1');

// 4. Progress calculation (and no fake progress when empty)
const emptyParent = { id: 'p_empty', title: 'Empty Parent', taskType: 'parent', parentId: null, status: 'todo', completed: false };
const emptyProgress = getParentProgress([...allTasks, emptyParent], 'p_empty');
assert.equal(emptyProgress.hasSubtasks, false);
assert.equal(emptyProgress.percentage, 0);

const progress = getParentProgress(allTasks, 'p1');
assert.equal(progress.hasSubtasks, true);
assert.equal(progress.completed, 2);
assert.equal(progress.total, 3);
assert.equal(progress.percentage, 67);

// 5. Block manual completion of parent with incomplete subtasks
const manualCheckBlocked = canManuallyCompleteTask(parent, allTasks);
assert.equal(manualCheckBlocked.allowed, false);
assert.equal(manualCheckBlocked.reason, 'incomplete_subtasks');

// 6. Auto-complete parent when all subtasks complete
const allDoneSubs = [sub1, { ...sub2, status: 'completed', completed: true }, sub3];
const autoDone = computeParentAutoStatus(parent, allDoneSubs, '2026-12-02T10:00:00.000Z');
assert.equal(autoDone.status, 'completed');
assert.equal(autoDone.completed, true);

// 7. Reopen parent to in_progress when one subtask is reopened
const completedParent = { ...parent, status: 'completed', completed: true };
const reopenedStatus = computeParentAutoStatus(completedParent, [sub1, sub2, sub3]);
assert.equal(reopenedStatus.status, 'in_progress');
assert.equal(reopenedStatus.completed, false);

// 8. Deleting the only incomplete subtask completes the parent
const afterDeleteSubs = [sub1, sub3];
const afterDeleteStatus = computeParentAutoStatus(parent, afterDeleteSubs);
assert.equal(afterDeleteStatus.status, 'completed');
assert.equal(afterDeleteStatus.completed, true);

// 9. Stats separation (no double-counting subtasks)
const stats = computeSeparatedTaskStats(allTasks);
assert.equal(stats.totalTopLevel, 2, 'Only legacyTask + parent should be counted as top-level');
assert.equal(stats.totalParents, 1);
assert.equal(stats.totalRegular, 1);
assert.equal(stats.totalSubtasks, 3);
assert.equal(stats.completedSubtasks, 2);
assert.equal(stats.pendingSubtasks, 1);

// 10. Shared workspace permission enforcement
const sharedSub = {
  ...sub1,
  workspaceId: 'ws_1',
  ownerId: 'owner_uid',
  allowedEditors: ['member_uid'],
};
assert.equal(canUserEditTask(sharedSub, 'owner_uid', 'owner'), true);
assert.equal(canUserEditTask(sharedSub, 'member_uid', 'member'), true);
assert.equal(canUserEditTask(sharedSub, 'viewer_uid', 'viewer'), false);
assert.equal(canUserEditTask(sharedSub, 'stranger_uid', 'member'), false);

// 11. Arabic & English translations parity
assert.ok(ar.tasks.views.parents && en.tasks.views.parents);
assert.ok(ar.tasks.views.subtasks && en.tasks.views.subtasks);
assert.ok(ar.tasks.subtasks.progressSummary && en.tasks.subtasks.progressSummary);
assert.ok(ar.tasks.subtasks.cannotCompleteParentWithPending && en.tasks.subtasks.cannotCompleteParentWithPending);
assert.ok(ar.tasks.subtasks.deleteParentConfirm && en.tasks.subtasks.deleteParentConfirm);

console.log('ALL PARENT/SUBTASK TESTS PASSED (11/11)');
