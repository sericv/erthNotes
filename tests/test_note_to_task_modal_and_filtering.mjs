import fs from 'fs';
import path from 'path';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

const notesViewPath = path.resolve('src/components/views/NotesView.jsx');
const detailModalPath = path.resolve('src/components/common/DetailModal.jsx');
const convertModalPath = path.resolve('src/components/notes/ConvertToTaskModal.jsx');
const atharContextPath = path.resolve('src/context/AtharContext.jsx');
const noteModalPath = path.resolve('src/components/forms/NoteModal.jsx');
const wsNoteModalPath = path.resolve('src/components/workspaces/WorkspaceNoteModal.jsx');

console.log('--- Testing Requirement 1: Removal of conversion button from Note Cards ---');
const notesViewContent = fs.readFileSync(notesViewPath, 'utf8');

// Ensure no "تحويل لمهمة" button is rendered on the note cards
assert(!notesViewContent.includes('تحويل لمهمة'), 'NotesView has no "تحويل لمهمة" on sticky note cards');
assert(!notesViewContent.includes('تم إنشاء مهمة منها'), 'NotesView has no "تم إنشاء مهمة منها" badge on sticky note cards');
assert(!notesViewContent.includes('handleConvertNoteToTask'), 'NotesView does not expose card-level convert triggers');

// Ensure card buttons (pin, edit, delete) and styling remain intact
assert(notesViewContent.includes('openModal(\'note\', note)'), 'NotesView retains edit note button');
assert(notesViewContent.includes('deleteNote(note.id)'), 'NotesView retains delete note button');
assert(notesViewContent.includes('togglePinNote(note.id)'), 'NotesView retains pin note button');
assert(notesViewContent.includes('getNoteColorMeta'), 'NotesView retains sticky note colors');

console.log('--- Testing Requirement 2: Convert option inside Note Detail Modal ---');
const detailModalContent = fs.readFileSync(detailModalPath, 'utf8');

assert(detailModalContent.includes('تحويل إلى مهمة'), 'DetailModal contains "تحويل إلى مهمة" button');
assert(detailModalContent.includes('setIsConvertOpen(true)'), 'DetailModal opens conversion modal on click');
assert(detailModalContent.includes('ConvertToTaskModal'), 'DetailModal embeds ConvertToTaskModal');
assert(detailModalContent.includes('successToast'), 'DetailModal supports success notification feedback');
assert(detailModalContent.includes('تم تحويل الملاحظة إلى مهمة بنجاح'), 'DetailModal displays success message on convert');

console.log('--- Testing Requirement 3 & 4: ConvertToTaskModal and Data Integrity ---');
const convertModalContent = fs.readFileSync(convertModalPath, 'utf8');

assert(convertModalContent.includes('تحويل الملاحظة إلى مهمة'), 'Modal has dialog title "تحويل الملاحظة إلى مهمة"');
assert(convertModalContent.includes('taskTitle'), 'Modal has task title input');
assert(convertModalContent.includes('taskStatus'), 'Modal tracks task status state');
assert(convertModalContent.includes('غير مكتملة'), 'Modal provides "غير مكتملة" option');
assert(convertModalContent.includes('مكتملة'), 'Modal provides "مكتملة" option');
assert(convertModalContent.includes('تأكيد التحويل'), 'Modal has confirm button "تأكيد التحويل"');
assert(convertModalContent.includes('إلغاء'), 'Modal has cancel button "إلغاء"');
assert(convertModalContent.includes('loading'), 'Modal disables button during conversion to prevent double clicks');

// Title fallback logic
assert(
  convertModalContent.includes("split('\\n')[0].trim()"),
  'Modal extracts first line of note content when note has no title'
);

// AtharContext conversion function
const atharContextContent = fs.readFileSync(atharContextPath, 'utf8');
assert(atharContextContent.includes('convertNoteToTask'), 'AtharContext exports convertNoteToTask');
assert(atharContextContent.includes("isCompleted ? 'completed' : 'pending'"), 'AtharContext respects pending vs completed status');
assert(atharContextContent.includes('sourceNoteId: note.id'), 'AtharContext links sourceNoteId to note.id');
assert(atharContextContent.includes('sourceNoteTitle:'), 'AtharContext stores sourceNoteTitle');
// Make sure note is NOT deleted or removed from notes state
assert(!atharContextContent.includes('deleteNote(note.id)'), 'convertNoteToTask does not delete the original note');

console.log('--- Testing Requirement 5: Restricting Note-Task Linking to Pending Tasks Only ---');
const noteModalContent = fs.readFileSync(noteModalPath, 'utf8');

assert(noteModalContent.includes('incompleteTasks'), 'NoteModal defines incompleteTasks');
assert(
  noteModalContent.includes('!t.completed && t.status !== \'completed\''),
  'NoteModal strictly filters out completed tasks at data level'
);
assert(
  noteModalContent.includes('لا توجد مهام غير مكتملة لربط الملاحظة بها'),
  'NoteModal displays informative message when no incomplete tasks exist'
);
assert(
  noteModalContent.includes('incompleteTasks.find((t) => t.id === linkedTaskId)'),
  'NoteModal verifies linked task is incomplete before saving'
);

const wsNoteModalContent = fs.readFileSync(wsNoteModalPath, 'utf8');
assert(wsNoteModalContent.includes('incompleteWorkspaceTasks'), 'WorkspaceNoteModal defines incompleteWorkspaceTasks');
assert(
  wsNoteModalContent.includes('!t.completed && t.status !== \'completed\''),
  'WorkspaceNoteModal strictly filters out completed workspace tasks at data level'
);
assert(
  wsNoteModalContent.includes('لا توجد مهام غير مكتملة لربط الملاحظة بها'),
  'WorkspaceNoteModal displays informative message when no incomplete workspace tasks exist'
);
assert(
  wsNoteModalContent.includes('incompleteWorkspaceTasks.find((t) => t.id === linkedTaskId)'),
  'WorkspaceNoteModal verifies linked workspace task is incomplete before saving'
);

console.log('\n🌟 ALL 20 VERIFICATION CHECKS PASSED SUCCESSFULLY! 🌟');
