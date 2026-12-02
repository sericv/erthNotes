import fs from 'node:fs';
import assert from 'node:assert';

console.log('--- فحص تنظيف واجهة الإعدادات وإعادة تنظيم ربط المساعد الذكي ---');

// 1. Check Sidebar.jsx
const sidebarContent = fs.readFileSync('src/components/layout/Sidebar.jsx', 'utf8');
assert(!sidebarContent.includes('الإعدادات وربط Claude'), 'يجب حذف زر الإعدادات وربط Claude من القائمة الجانبية');
assert(!sidebarContent.includes("openModal('settings')"), 'يجب ألا يحتوي الشريط الجانبي على مشغل الإعدادات');
console.log('1. تم التحقق من حذف زر الإعدادات بالكامل من القائمة الجانبية: OK');

// 2. Check Header.jsx
const headerContent = fs.readFileSync('src/components/layout/Header.jsx', 'utf8');
assert(!headerContent.includes("openModal('settings')"), 'يجب حذف أيقونة الترس والإعدادات من الشريط العلوي');
assert(!headerContent.includes('Settings className'), 'يجب ألا توجد أيقونة Settings في الشريط العلوي');
assert(headerContent.includes("openModal('profile')"), 'يجب أن تبقى صورة الحساب المدخل الرئيسي');
console.log('2. تم التحقق من حذف أيقونة الترس من الشريط العلوي وجعل صورة المستخدم المدخل الوحيد: OK');

// 3. Check SettingsModal.jsx (Removal of Firebase technical clutter)
const settingsContent = fs.readFileSync('src/components/views/SettingsModal.jsx', 'utf8');
assert(!settingsContent.includes('RULES_CODE'), 'يجب حذف كود القواعد RULES_CODE من الإعدادات');
assert(!settingsContent.includes('Firebase Console'), 'يجب حذف روابط Firebase Console');
assert(!settingsContent.includes('Realtime DB'), 'يجب حذف نصوص قاعدة البيانات التقنية');
assert(!settingsContent.includes('بانتظار تفعيل القواعد'), 'يجب حذف رسائل أخطاء القواعد التقنية');
assert(settingsContent.includes('ربط المساعد الذكي'), 'يجب وجود قسم ربط المساعد الذكي');
assert(settingsContent.includes('اربط مساعدك الذكي بأثر'), 'يجب وجود العنوان المطلوب لربط المساعد');
assert(settingsContent.includes('Claude'), 'يجب وجود بطاقة Claude');
assert(settingsContent.includes('طريقة الربط'), 'يجب وجود زر طريقة الربط');
console.log('3. تم التحقق من إزالة كافة تفاصيل Firebase التقنية من الإعدادات وعرض الأقسام المناسبة للمستخدم: OK');

// 4. Check ClaudeConnectModal.jsx
const claudeContent = fs.readFileSync('src/components/common/ClaudeConnectModal.jsx', 'utf8');
assert(claudeContent.includes('https://athar-mcp-server.2falilh2.workers.dev/mcp'), 'يجب وجود رابط خادم أثر MCP');
assert(claudeContent.includes('نسخ الرابط'), 'يجب وجود زر نسخ الرابط');
assert(claudeContent.includes('Add custom connector'), 'يجب وجود خطوات الربط');
assert(claudeContent.includes('متصل') && claudeContent.includes('غير متصل'), 'يجب وجود توضيح حالة الاتصال');
assert(claudeContent.includes('إلغاء الربط'), 'يجب وجود زر إلغاء الربط');
assert(!claudeContent.includes('Authorization: `Bearer'), 'يجب ألا يُطلب أو يُعرض Bearer Token في الواجهة الأساسية');
console.log('4. تم التحقق من إعادة تصميم نافذة ربط Claude وتوفير الخطوات وحالة الاتصال وزر إلغاء الربط: OK');

// 5. Check ProfileModal.jsx
const profileContent = fs.readFileSync('src/components/auth/ProfileModal.jsx', 'utf8');
assert(profileContent.includes('الإعدادات'), 'يجب وجود خيار الإعدادات في الملف الشخصي');
assert(profileContent.includes('ربط المساعد الذكي'), 'يجب توفير إعدادات ربط المساعد الذكي');
assert(profileContent.includes('الخصوصية والبيانات'), 'يجب توفير خيارات الخصوصية');
assert(profileContent.includes('تفضيلات التطبيق'), 'يجب توفير تفضيلات التطبيق');
console.log('5. تم التحقق من دمج الإعدادات داخل الملف الشخصي بسلاسة وتنظيم: OK');

console.log('--- جميع فحوصات تنظيف الإعدادات نجحت بنسبة 100% ---');
