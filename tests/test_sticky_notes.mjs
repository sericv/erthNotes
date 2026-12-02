import assert from 'node:assert';
import {
  STICKY_NOTE_COLORS,
  DEFAULT_NOTE_COLOR,
  getNoteColorMeta,
  normalizeNoteColor,
} from '../src/data/noteColors.js';

console.log('--- فحص إعدادات وتكامل تجربة أوراق الملاحظات (3 ألوان + اللون الطوبي الدافئ #F4D0C7) ---');

// 1. Check colors length and palette
assert.strictEqual(STICKY_NOTE_COLORS.length, 3, 'يجب أن تتوفر 3 ألوان أساسية فقط');
console.log('1. تم التحقق من تقليص الألوان إلى 3 ألوان أساسية فقط: OK');

const expectedColors = [
  { hex: '#F4D0C7', label: 'أحمر طوبي هادئ' },
  { hex: '#FFF0B8', label: 'أصفر كريمي هادئ' },
  { hex: '#F8F5EF', label: 'أبيض عاجي بسيط' },
];

expectedColors.forEach(({ hex, label }) => {
  const meta = getNoteColorMeta(hex);
  assert(meta, `اللون ${hex} غير موجود`);
  assert.strictEqual(meta.hex.toUpperCase(), hex.toUpperCase(), `تطابق كود اللون ${hex}`);
  assert.strictEqual(meta.label, label, `تطابق تسمية اللون ${hex}`);
  assert(meta.borderHex, `يجب أن يحتوي اللون ${hex} على كود إطار متناسق`);
  assert(meta.shadowColor, `يجب أن يحتوي اللون ${hex} على ظل ناعم متناسق`);
  assert(meta.sublabel, `يجب أن يحتوي اللون ${hex} على وصف توضيحي`);
});
console.log('2. تم التحقق من تطابق أكواد الألوان والخصائص البصرية للألوان الثلاثة: OK');

// 2. Check default color
assert.strictEqual(DEFAULT_NOTE_COLOR, '#FFF0B8', 'اللون الافتراضي يجب أن يكون أصفر كريمي #FFF0B8');
const legacyFallback = getNoteColorMeta(null);
assert.strictEqual(legacyFallback.hex, '#FFF0B8', 'الملاحظات بدون لون ترجع تلقائياً للأصفر الكريمي #FFF0B8');
console.log('3. تم التحقق من اللون الافتراضي الجديد #FFF0B8: OK');

// 3. Check legacy color normalization to #F4D0C7
assert.strictEqual(normalizeNoteColor('#F2D6CE'), '#F4D0C7', 'الوردي/الطوبي السابق يتحول لـ #F4D0C7');
assert.strictEqual(normalizeNoteColor('#F5DDE0'), '#F4D0C7', 'الوردي القديم يتحول لطوبي #F4D0C7');
assert.strictEqual(normalizeNoteColor('#FFF1B8'), '#FFF0B8', 'الأصفر القديم يتحول للأصفر الجديد #FFF0B8');
assert.strictEqual(normalizeNoteColor('#F1E4D2'), '#FFF0B8', 'البيج القديم يتحول للأصفر #FFF0B8');
assert.strictEqual(normalizeNoteColor('#DCEBDD'), '#F8F5EF', 'الأخضر القديم يتحول للعاجي #F8F5EF');
assert.strictEqual(normalizeNoteColor('#DCEAF5'), '#F8F5EF', 'السماوي القديم يتحول للعاجي #F8F5EF');
assert.strictEqual(normalizeNoteColor('#E9E2F4'), '#F8F5EF', 'اللافندر القديم يتحول للعاجي #F8F5EF');
console.log('4. التحويل التلقائي لجميع الألوان القديمة إلى أقرب لون من الألوان الثلاثة: OK');

console.log('--- اكتملت اختبارات الملاحظات بنجاح تام 100% ---');
