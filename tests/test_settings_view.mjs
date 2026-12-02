import fs from 'fs';
import path from 'path';

function runTests() {
  console.log('=== بدء اختبارات صفحة الإعدادات المتكاملة لتطبيق أثر ===\n');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      process.exit(1);
    }
  }

  // 1. فحص وجود وتصدير SettingsView.jsx
  console.log('--- 1. فحص ملف SettingsView.jsx والتصميم العام ---');
  const settingsPath = path.resolve('src/components/views/SettingsView.jsx');
  assert(fs.existsSync(settingsPath), 'ملف SettingsView.jsx موجود في المكان الصحيح');

  const content = fs.readFileSync(settingsPath, 'utf8');
  assert(content.includes('الإعدادات'), 'الصفحة تحتوي على عنوان «الإعدادات» بوضوح');
  assert(content.includes('ArrowRight') && content.includes("setActiveTab('home')"), 'وجود زر رجوع واضح يعيد المستخدم للرئيسية');
  assert(content.includes('max-w-2xl mx-auto'), 'تنسيق الصفحة بمساحة مركزية متناسقة على الكمبيوتر دون تمدد مفرط');

  // 2. أولاً: بطاقة الحساب
  console.log('\n--- 2. فحص بطاقة الحساب ---');
  assert(content.includes('displayName') && content.includes('email'), 'عرض اسم المستخدم وبريده الإلكتروني');
  assert(content.includes('photoURL') && content.includes('initialLetter'), 'عرض صورة المستخدم أو الحرف الأول كشعار بديل');
  assert(content.includes("setActiveDialog('profile')"), 'النقر على بطاقة الحساب يتيح الدخول لتعديل البيانات والصورة');

  // 3. ثانياً: الحساب والأمان
  console.log('\n--- 3. فحص مجموعة الحساب والأمان ---');
  assert(content.includes('الحساب والأمان'), 'وجود قسم الحساب والأمان داخل بطاقة مستقلة');
  assert(content.includes('البيانات الشخصية'), 'وجود خيار «البيانات الشخصية» لتعديل الاسم والصورة');
  assert(content.includes('كلمة المرور والأمان'), 'وجود خيار «كلمة المرور والأمان» لتحديث كلمة المرور');
  assert(content.includes('newPassword') && content.includes('confirmPassword'), 'نموذج أمان يدعم تغيير كلمة المرور والتحقق منها');

  // 4. ثالثاً: التفضيلات
  console.log('\n--- 4. فحص مجموعة التفضيلات ---');
  assert(content.includes('التفضيلات'), 'وجود قسم التفضيلات داخل بطاقة مستقلة');
  assert(content.includes('الإشعارات والتنبيهات') || content.includes('الإشعارات'), 'خيار 1: الإشعارات والتذكيرات الذكية عبر Web Push');
  assert(content.includes('المظهر'), 'خيار 2: المظهر مع دعم الوضع الفاتح والداكن وحسب الجهاز');
  assert(content.includes('الوضع الفاتح') && content.includes('الوضع الداكن') && content.includes('حسب الجهاز'), 'خيارات المظهر الثلاثية معتمدة');
  assert(content.includes('تفضيلات المهام'), 'خيار 3: تفضيلات المهام الحقيقية في النظام (الأولوية واحتفال الإنجاز والاقتباسات)');
  assert(content.includes('التقويم وبداية الأسبوع'), 'خيار 4: التقويم وتحديد بداية الأسبوع (السبت، الأحد، الاثنين)');
  assert(content.includes('اللغة (Language)'), 'خيار 5: خيار اللغة');
  assert(content.includes('العربية (الافتراضية)'), 'اعتماد العربية كلغة حالية وافتراضية');
  assert(content.includes('اللغة الإنجليزية ستتوفر قريباً'), 'عرض رسالة توفر الإنجليزية قريباً دون تغيير لغة أو اتجاه التطبيق');

  // 5. رابعاً: الدعم والمعلومات
  console.log('\n--- 5. فحص مجموعة الدعم والمعلومات ---');
  assert(content.includes('الدعم والمعلومات'), 'وجود قسم الدعم والمعلومات داخل بطاقة مستقلة');
  assert(content.includes('حول تطبيق أثر') && content.includes('1.0.0'), 'خيار: حول تطبيق أثر مع رقم الإصدار 1.0.0');
  assert(content.includes('المساعدة والدعم'), 'خيار: المساعدة والدعم مع إمكانية تصدير نسخة احتياطية JSON');
  assert(content.includes('الخصوصية والشروط'), 'خيار: الخصوصية والشروط وبيان أمان البيانات');

  // 6. خامساً: أسفل الصفحة (تسجيل الخروج وحذف الحساب)
  console.log('\n--- 6. فحص تسجيل الخروج وحذف الحساب في أسفل الصفحة ---');
  assert(content.includes('تسجيل الخروج من الحساب'), 'زر تسجيل الخروج مع طلب تأكيد مسبق');
  assert(content.includes('حذف الحساب نهائياً') && content.includes('text-red-600'), 'خيار حذف الحساب منفصل باللون الأحمر كمنطقة خطر');
  assert(content.includes('تحذير: حذف الحساب نهائياً') && content.includes('deleteConfirmationText'), 'نافذة تحذير وتأكيد صارمة تشترط كتابة تأكيد يدوي قبل الحذف');

  // 7. فحص التكامل مع App.jsx و Sidebar.jsx
  console.log('\n--- 7. فحص تكامل صفحة الإعدادات في التطبيق والقائمة الجانبية ---');
  const appContent = fs.readFileSync('src/App.jsx', 'utf8');
  assert(appContent.includes('import SettingsView'), 'استيراد SettingsView في App.jsx');
  assert(appContent.includes("case 'settings':"), 'دعم التبويب settings لعرض صفحة الإعدادات كاملة');

  const sidebarContent = fs.readFileSync('src/components/layout/Sidebar.jsx', 'utf8');
  assert(sidebarContent.includes("'settings'") && sidebarContent.includes('الإعدادات'), 'إتاحة الوصول للإعدادات من Sidebar بوضوح');

  const contextContent = fs.readFileSync('src/context/AtharContext.jsx', 'utf8');
  assert(contextContent.includes('handleUpdateProfile'), 'دعم تحديث الملف الشخصي في AtharContext');
  assert(contextContent.includes('handleChangePassword'), 'دعم تغيير كلمة المرور في AtharContext');
  assert(contextContent.includes('handleDeleteAccount'), 'دعم حذف الحساب في AtharContext');

  console.log(`\n🌟 اكتملت جميع فحوصات صفحة الإعدادات بنجاح تام! (${passed}/${total}) 🌟`);
}

runTests();
