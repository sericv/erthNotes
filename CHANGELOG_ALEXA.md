# سجل التغييرات — تكامل Amazon Alexa وإصلاحات الأمان في سير (SAIR)

## مستودع الواجهة الأمامية (`Notes` — الفرع `feat/alexa-integration`)
- **الأمان وقواعد قاعدة البيانات:**
  - حفظ نسخة احتياطية في `database.rules.backup.json`.
  - تشديد `database.rules.json`: إغلاق القراءة/الكتابة العامة على `reminders_queue`، إزالة استثناء `main_user`، تشديد قواعد `userWorkspaces`/`workspaceInvitations`/`workspaceJoinRequests`/`workspaceTasks`/`workspaceNotes`، وإضافة عقدة `oauth` مقفلة على الخادم فقط.
- **إصلاحات الأخطاء:**
  - `src/services/authService.js`: إصلاح `syncUserProfile` باستخدام `update` والحفاظ على `preferences`، وحماية `deleteUserAccount` من الحذف الجزئي للبيانات وتنظيف `reminders_queue`.
  - `src/utils/dateUtils.js`: توحيد حساب التاريخ المحلي (بدلاً من `toISOString().slice(0, 10)`) في `AtharContext.jsx`، `HomeView.jsx`، `TasksView.jsx`، `TaskModal.jsx`، `activityService.js`، و`weeklyReportData.js`.
  - `src/context/AtharContext.jsx`: تفريغ `reminders` و`notifications` عند تسجيل الخروج.
  - `src/services/reminderService.js`: مزامنة تحديث وحذف التذكيرات مع `reminders_queue` والـ Worker.
- **ربط Amazon Alexa وملفات المهارة والوثائق:**
  - إضافة صفحة الموافقة والربط `src/components/auth/AlexaAuthorizeView.jsx` وربطها في `src/App.jsx` على `/oauth/alexa`.
  - إضافة قسم "مساعد سير الصوتي (Amazon Alexa)" وزر إلغاء الربط في `src/components/views/SettingsView.jsx`.
  - إضافة حزمة مهارة Alexa (`alexa-skill/skill.json`, `alexa-skill/interactionModels/custom/ar-SA.json`, `alexa-skill/accountLinking.json`) والوثائق (`docs/ALEXA_API.md`, `docs/ALEXA_VOICE_COMMANDS.md`, `docs/ALEXA_SETUP_AND_DEPLOY.md`).

## مستودع Cloudflare Worker (`athar-mcp-server`)
- **طبقة Firebase Service Account:** إضافة `src/database/firebaseAuth.ts` لتوليد رموز Google OAuth2 (RS256 عبر Web Crypto API) المتوافقة مع Cloudflare Workers، وتحديث `FirebaseClient` و`ReminderService` لدعم `access_token`.
- **تشديد OAuth 2.0 والأمان:**
  - إصلاح ثغرة التحقق من توقيع `refresh_token` في `src/auth/oauth.ts` (استخدام `verifyHmacJwt` بدلاً من فك التشفير غير الموثّق).
  - التحقق من Firebase ID Tokens عبر Google Identity Toolkit في الإنتاج داخل `src/auth/verifier.ts`.
  - إضافة `src/middleware/rateLimit.ts` وتطبيقه على `/oauth/*` و`/api/*`.
  - حماية `/api/reminders/process-due` بـ `CRON_SECRET`.
- **الخدمات الموحدة ومهارة Alexa (`ar-SA`):**
  - إضافة `src/utils/riyadhTime.ts` (توقيت `Asia/Riyadh` + تطبيع النصوص العربية).
  - إضافة `src/services/sairService.ts` و`src/routes/sairApi.ts` لجميع نقاط المهام والملاحظات والتذكيرات والملخصات وإلغاء ربط Alexa.
  - إضافة `src/alexa/` (`types.ts`, `verifier.ts`, `remindersApi.ts`, `speech.ts`, `handler.ts`) وربط `POST /api/alexa`.
  - إضافة 12 اختباراً شاملاً في `tests/alexa.test.ts` (الإجمالي: 39 اختباراً ناجحاً).
