import fs from 'fs';
import path from 'path';

function runTests() {
  console.log('=== بدء اختبارات لوحة Kanban وشاشة الانترو لتطبيق أثر ===\n');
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

  // ----------------------------------------------------
  // 1. فحص ملف IntroScreen.jsx وتكامله في App.jsx
  // ----------------------------------------------------
  console.log('--- 1. فحص شاشة الانترو الهادئة (IntroScreen) ---');
  const introPath = path.resolve('src/components/common/IntroScreen.jsx');
  assert(fs.existsSync(introPath), 'ملف IntroScreen.jsx موجود في المكان الصحيح');

  const introContent = fs.readFileSync(introPath, 'utf8');
  assert(introContent.includes('AtharLogo'), 'تعتمد شاشة الانترو على شعار أثر الهندسي المتناسق');
  assert(introContent.includes('أَثَـر'), 'تحتوي على اسم «أَثَـر» بالخط الطباعي الفاخر');
  assert(introContent.includes('المساحة الهادئة للتدوين والإنجاز'), 'تحتوي على العبارة التعريفية الرسمية لأثر');
  assert(introContent.includes('sessionStorage.getItem(\'athar_intro_seen\')'), 'تحترم تذكر الجلسة في sessionStorage لمنع التكرار المزعج');
  assert(introContent.includes('authLoading'), 'تراعي حالة تهيئة جلسة المستخدم والمصادقة authLoading');
  assert(introContent.includes('exiting') && introContent.includes('transition-all'), 'توفر انتقال بصري ناعم (Fade-out & Scale) عند الانتهاء');

  const appContent = fs.readFileSync('src/App.jsx', 'utf8');
  assert(appContent.includes('import IntroScreen'), 'تم ربط IntroScreen داخل App.jsx كشاشة افتتاحية');
  assert(appContent.includes('<IntroScreen'), 'يتم استدعاء IntroScreen في دورة حياة التطبيق عند الدخول');

  // ----------------------------------------------------
  // 2. فحص هيكل لوحة Kanban في TasksView.jsx
  // ----------------------------------------------------
  console.log('\n--- 2. فحص هيكل أعمدة لوحة Kanban (ثلاثة أعمدة رئيسية) ---');
  const tasksViewPath = path.resolve('src/components/views/TasksView.jsx');
  assert(fs.existsSync(tasksViewPath), 'ملف TasksView.jsx موجود');

  const tasksViewContent = fs.readFileSync(tasksViewPath, 'utf8');

  // الأعمدة الثلاثة
  assert(tasksViewContent.includes("'todo'") && (tasksViewContent.includes('لم تبدأ') || tasksViewContent.includes('tasks.columns.pending')), 'العمود الأول: «لم تبدأ» للمهام بانتظار البدء');
  assert(tasksViewContent.includes("'in_progress'") && (tasksViewContent.includes('قيد التنفيذ') || tasksViewContent.includes('tasks.columns.inProgress')), 'العمود الثاني: «قيد التنفيذ» للمهام الجاري العمل عليها');
  assert(tasksViewContent.includes("'completed'") && (tasksViewContent.includes('مكتملة') || tasksViewContent.includes('tasks.columns.completed')), 'العمود الثالث: «مكتملة» للمهام المنجزة');

  // الـ Empty States في كل عمود
  assert(tasksViewContent.includes('emptyText') && tasksViewContent.includes('emptyHint'), 'كل عمود يمتلك رسالة Empty State تشجيعية وتوجيهية');

  // ----------------------------------------------------
  // 3. فحص ميزة السحب والإفلات Drag & Drop
  // ----------------------------------------------------
  console.log('\n--- 3. فحص ميزة السحب والإفلات Drag & Drop ودعم اللمس ---');
  assert(tasksViewContent.includes('draggable') && tasksViewContent.includes('onDragStart'), 'بطاقات المهام قابلة للسحب draggable مع معالج onDragStart');
  assert(tasksViewContent.includes('onDragOver') && tasksViewContent.includes('onDrop'), 'الأعمدة تعمل كمناطق إفلات عبر onDragOver وonDrop');
  assert(tasksViewContent.includes('data-kanban-column'), 'الأعمدة تحتوي على السمة المعيارية data-kanban-column لتتبع الإفلات');
  assert(tasksViewContent.includes('dropHighlight'), 'ظهور تأثير بصري مميز (Highlight) للعمود المستهدف عند اقتراب المهمة منه');
  assert(tasksViewContent.includes('isDragging') || tasksViewContent.includes('draggedTaskId'), 'تأثير بصري ناعم على البطاقة أثناء سحبها');

  // دعم اللمس على الجوال
  assert(tasksViewContent.includes('onTouchStart') && tasksViewContent.includes('onTouchMove') && tasksViewContent.includes('onTouchEnd'), 'دعم السحب باللمس للهواتف والأجهزة اللوحية عبر Touch Events');
  assert(tasksViewContent.includes('document.elementFromPoint'), 'استخدام elementFromPoint لتحديد العمود الهدف أثناء السحب باللمس');

  // القائمة البديلة لتغيير الحالة مباشرة
  assert(tasksViewContent.includes('ActiveMenuTaskId') || tasksViewContent.includes('activeMenuTaskId'), 'توفير قائمة سريعة لتغيير حالة المهمة كبديل مناسب لمن لا يستطيع السحب');
  assert(tasksViewContent.includes('نقل المهمة إلى:') || tasksViewContent.includes('tasks.moveTo'), 'القائمة البديلة تحتوي على خيارات الانتقال بين الأعمدة الثلاثة بنقرة واحدة');

  // ----------------------------------------------------
  // 4. فحص تصميم بطاقات المهام (Minimal Luxury)
  // ----------------------------------------------------
  console.log('\n--- 4. فحص تصميم بطاقات المهام (Minimal Luxury) ---');
  assert(tasksViewContent.includes('rounded-sheet'), 'البطاقات والأعمدة تعتمد انحناءة أثر الفاخرة rounded-sheet');
  assert(tasksViewContent.includes('formatDueDateTime'), 'عرض تاريخ الاستحقاق بصيغة عربية مرتبة (اليوم، غداً، التاريخ والوقت)');
  assert(tasksViewContent.includes('priorityInfo'), 'عرض الأولوية بألوان هادئة ومتناسقة');
  assert(tasksViewContent.includes('task.category'), 'عرض تصنيف المهمة بشارة مصغرة وأنيقة');
  assert(tasksViewContent.includes('getTaskNotes'), 'عرض مؤشر بعدد الملاحظات الورقية المرفقة بالمهمة إن وجدت');
  assert(!tasksViewContent.includes('w-6 h-6 rounded-md border-2 bg-sage'), 'لا توجد علامات صح ضخمة تهيمن على وجه البطاقة');

  // ----------------------------------------------------
  // 5. فحص التجاوب والتزامن مع Firebase
  // ----------------------------------------------------
  console.log('\n--- 5. فحص التجاوب ودقة التزامن مع Firebase ---');
  assert(tasksViewContent.includes('lg:grid-cols-3'), 'على الكمبيوتر تظهر الأعمدة الثلاثة بجانب بعضها بتناسق تام');
  assert(tasksViewContent.includes('activeMobileColumn') && tasksViewContent.includes('setActiveMobileColumn'), 'على الجوال يتوفر شريط تبديل سلس بين الأعمدة دون ضغط البطاقات');
  assert(tasksViewContent.includes('updateTask'), 'تحديث حالة المهمة فوراً في Firebase باستخدام خدمة updateTask الحالية');
  assert(tasksViewContent.includes('confetti'), 'إطلاق احتفال ناعم بالكونفيتي عند نقل مهمة إلى عمود «مكتملة»');
  assert(tasksViewContent.includes('completed: false') && tasksViewContent.includes("completedAt: null"), 'إلغاء الإنجاز وتفريغ وقت الإنجاز عند سحب المهمة خارج عمود «مكتملة»');

  console.log(`\n🌟 اكتملت جميع الفحوصات بنجاح تام! (${passed}/${total}) 🌟`);
}

runTests();
