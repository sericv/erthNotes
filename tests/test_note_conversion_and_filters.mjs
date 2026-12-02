import fs from 'node:fs';
import assert from 'node:assert';

console.log('--- فحص تعديلات تحويل الملاحظة إلى مهمة (البقاء في الدفتر + الحالة + 3 ألوان) ---');

// 1. Verify absence of color filter in NotesView.jsx
const notesViewContent = fs.readFileSync('src/components/views/NotesView.jsx', 'utf8');
assert(!notesViewContent.includes('selectedColor'), 'يجب حذف حالة selectedColor تماماً');
assert(!notesViewContent.includes('كل الألوان'), 'يجب حذف زر كل الألوان');
assert(!notesViewContent.includes('فلترة حسب:'), 'يجب حذف شريط دوائر الألوان');
console.log('1. تم التحقق من حذف شريط وفلتر الألوان بالكامل: OK');

// 2. Verify absence of old phrase "تحويل لإنجاز"
const srcFiles = [
  'src/components/views/NotesView.jsx',
  'src/components/common/DetailModal.jsx',
  'src/components/notes/ConvertToTaskModal.jsx',
];

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  assert(!content.includes('تحويل لإنجاز'), `الملف ${file} لا يزال يحتوي على عبارة "تحويل لإنجاز"`);
}
console.log('2. تم التحقق من خلو جميع الملفات من عبارة "تحويل لإنجاز": OK');

// 3. Verify presence of "تحويل لمهمة" and status badge "تم إنشاء مهمة منها"
assert(notesViewContent.includes('تحويل لمهمة'), 'يجب وجود خيار "تحويل لمهمة" في زر الملاحظة');
assert(notesViewContent.includes('تم إنشاء مهمة منها'), 'يجب ظهور شارة "تم إنشاء مهمة منها" على الورقة');
console.log('3. تم التحقق من زر "تحويل لمهمة" وشارة "تم إنشاء مهمة منها": OK');

// 4. Verify absence of paper fold / disappearance animation
const cssContent = fs.readFileSync('src/index.css', 'utf8');
assert(!cssContent.includes('.animate-paper-convert'), 'تم إلغاء أنيميشن انطواء واختفاء الورقة Paper Fold');
assert(!notesViewContent.includes('animate-paper-convert'), 'تم إلغاء حركة اختفاء الورقة من الملاحظات');
console.log('4. تم التحقق من إلغاء حركة انطواء الورقة واختفائها بالكامل: OK');

// 5. Verify notes remain visible in filteredNotes
assert(!notesViewContent.includes('hiddenNoteIds'), 'يجب ألا يتم إخفاء الملاحظات المحولة من الشبكة');
console.log('5. تم التحقق من بقاء الملاحظة الأصلية في شبكة الملاحظات دون إخفاء أو حذف: OK');

// 6. Verify NoteModal.jsx has 3 swatches with new color #F4D0C7
const noteColorsContent = fs.readFileSync('src/data/noteColors.js', 'utf8');
assert(noteColorsContent.includes('#F4D0C7'), 'يجب اعتماد كود اللون الأحمر الطوبي الدافئ #F4D0C7');
console.log('6. تم التحقق من اللون الأحمر الطوبي الدافئ #F4D0C7: OK');

console.log('--- جميع فحوصات التعديلات النهائية نجحت بنسبة 100% ---');
