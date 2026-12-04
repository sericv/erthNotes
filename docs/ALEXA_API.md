# توثيق واجهة برمجة التطبيقات (SAIR API & OAuth 2.0 & Alexa Fulfillment)

**الرابط الأساسي (Base URL):** `https://athar-mcp-server.2falilh2.workers.dev`  
**المنطقة الزمنية الافتراضية للحسابات والملخصات:** `Asia/Riyadh` (`UTC+3`)  
**الحماية:** جميع نقاط `/api/*` (ما عدا `/api/push/vapid-public-key` و`/api/alexa`) تتطلب `Authorization: Bearer <token>` (OAuth Access Token أو Firebase ID Token). كما يطبّق الخادم Rate Limiting (30 طلب/دقيقة على `/oauth/*` و120 طلب/دقيقة على `/api/*`).

> **ملاحظة حول المواعيد:** لا يوجد حالياً كيان مستقل للمواعيد في قاعدة البيانات؛ يتم التعامل مع المهام التي تحتوي على `dueDate`/`dueTime` والتذكيرات (`reminders`) بوصفها المواعيد والاستحقاقات.

---

## 1. المصادقة وربط الحساب (OAuth 2.0)

| المسار | الطريقة | الوصف |
|---|---|---|
| `/oauth/authorize` | `GET / POST` | صفحة التفويض أو إصدار `authorization_code` عبر `id_token` (JSON) أو البريد وكلمة المرور. يدعم `state` و`PKCE (S256)`. |
| `/oauth/token` | `POST` | استبدال `authorization_code` أو `refresh_token` بـ `access_token` (صالح لمدة ساعة) و`refresh_token` مُدوَّر (صالح 60 يوماً) مع التحقق التشفيري الكامل من التوقيع. |
| `/oauth/revoke` | `POST` | إبطال رمز وصول أو تحديث (RFC 7009). |
| `/api/alexa/unlink` | `POST` | إبطال جميع رموز Alexa الخاصة بالمستخدم الحالي فورياً (يتطلب Firebase ID Token). |
| `/.well-known/oauth-authorization-server` | `GET` | بيانات اكتشاف خادم OAuth 2.0 (RFC 8414). |

---

## 2. واجهة المهام (`/api/tasks`)

| المسار | الطريقة | الوصف |
|---|---|---|
| `/api/tasks` | `GET` | جلب المهام مع فلاتر `status`, `priority`, `bucket`, `search`. |
| `/api/tasks/today` | `GET` | مهام اليوم غير المكتملة بتوقيت `Asia/Riyadh`. |
| `/api/tasks/overdue` | `GET` | المهام المتأخرة بتوقيت `Asia/Riyadh`. |
| `/api/tasks/upcoming?days=7` | `GET` | المهام القادمة خلال `N` يوماً (افتراضياً 7). |
| `/api/tasks/completed?limit=20` | `GET` | أحدث المهام المكتملة. |
| `/api/tasks/search?q=...` | `GET` | بحث ذكي بالعربية مع تطبيع الحروف (الهمزات، التاء المربوطة، الألف المقصورة). |
| `/api/tasks` | `POST` | إنشاء مهمة جديدة (`title`, `description`, `priority`, `dueDate`, `dueTime`, `category`, `bucket`). |
| `/api/tasks/:id` | `GET / PATCH / DELETE` | قراءة أو تعديل أو حذف مهمة (الحذف يتطلب `?confirm=true`). |
| `/api/tasks/:id/complete` | `POST` | إكمال مهمة وإلغاء تذكيراتها تلقائياً. |
| `/api/tasks/:id/reopen` | `POST` | إعادة فتح مهمة مكتملة. |
| `/api/tasks/:id/subtasks` | `GET / POST` | قراءة المهام الفرعية لمهمة رئيسية أو إنشاء مهمة فرعية جديدة. |

---

## 3. واجهة الملاحظات (`/api/notes`)

| المسار | الطريقة | الوصف |
|---|---|---|
| `/api/notes` | `GET / POST` | جلب جميع الملاحظات أو إنشاء ملاحظة جديدة. |
| `/api/notes/latest?limit=10` | `GET` | أحدث الملاحظات (المثبتة أولاً). |
| `/api/notes/search?q=...` | `GET` | بحث ذكي بالعربية في العنوان والمحتوى. |
| `/api/notes/linked/:taskId` | `GET` | جلب الملاحظات المرتبطة بمهمة محددة. |
| `/api/notes/:id` | `GET / PATCH / DELETE` | قراءة أو تعديل أو حذف ملاحظة (الحذف يتطلب `?confirm=true`). |
| `/api/notes/:id/convert-to-task` | `POST` | تحويل ملاحظة إلى مهمة. |

---

## 4. واجهة التذكيرات والملخصات

| المسار | الطريقة | الوصف |
|---|---|---|
| `/api/reminders` | `GET / POST` | جلب التذكيرات أو إنشاء تذكير جديد (مع منع التكرار تلقائياً). |
| `/api/reminders/today` | `GET` | تذكيرات اليوم المجدولة بتوقيت `Asia/Riyadh`. |
| `/api/reminders/upcoming` | `GET` | جميع التذكيرات القادمة المجدولة. |
| `/api/reminders/:id` | `PATCH / DELETE` | تعديل أو إلغاء تذكير وتحديث `reminders_queue`. |
| `/api/summary/daily` | `GET` | ملخص يومي شامل (مهام اليوم، المنجز اليوم، المتأخرة، عالية الأولوية، التذكيرات القادمة). |
| `/api/summary/weekly` | `GET` | ملخص أسبوعي (آخر 7 أيام بتوقيت الرياض + نسبة الإنجاز). |

---

## 5. نقطة Amazon Alexa Fulfillment

- **Endpoint:** `POST /api/alexa`
- **التحقق:** يفحص صحة هيكل طلب Alexa، حداثة الطابع الزمني (±150 ثانية)، مطابقة `ALEXA_SKILL_ID` عند ضبطه، وصحة `SignatureCertChainUrl`.
- **المصادقة:** يستخرج `accessToken` من `session.user.accessToken` ويتحقق من توقيعه لاستخراج `uid` حصرياً من الخادم. عند عدم الربط أو انتهاء الصلاحية يُعيد بطاقة `LinkAccount`.
