# دليل التشغيل والإعداد والنشر — تكامل SAIR مع Amazon Alexa

## 1. المتغيرات والأسرار المطلوبة في Cloudflare Worker (`athar-mcp-server`)

يجب إضافة الأسرار التالية عبر أداة Wrangler **بدون وضعها في Git**:

```bash
cd C:\Users\huawei\Desktop\Projects\athar-mcp-server

# 1. مفتاح حساب خدمة Firebase (JSON) — ضروري لقراءة/كتابة RTDB بعد تشديد قواعد الأمان
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_KEY

# 2. سر توقيع رموز OAuth (يُفضّل تدويره كسر مشفّر بدل القيمة الافتراضية في wrangler.toml)
npx wrangler secret put OAUTH_JWT_SECRET

# 3. معرّف مهارة Alexa للتحقق الصارم من الطلبات (اختياري لكن موصى به في الإنتاج)
npx wrangler secret put ALEXA_SKILL_ID

# 4. سر حماية نقطة تشغيل التذكيرات اليدوية /api/reminders/process-due (اختياري)
npx wrangler secret put CRON_SECRET
```

## 2. نشر قواعد Firebase Realtime Database الآمنة

1. تم حفظ نسخة احتياطية من القواعد السابقة في `database.rules.backup.json`.
2. **مهم:** أضف `FIREBASE_SERVICE_ACCOUNT_KEY` إلى Cloudflare Worker أولاً حتى يتمكن Cron التذكيرات وAlexa وMCP من الوصول إلى RTDB بصلاحية الخادم.
3. بعد إضافة السر، انشر القواعد الجديدة:
```bash
firebase deploy --only database --project shasha-37224
```

## 3. إعداد Alexa Developer Console (لمهارة SAIR Assistant)

1. افتح [Alexa Developer Console](https://developer.amazon.com/alexa/console/ask) واختر مهارة **SAIR Assistant**.
2. **Interaction Model -> JSON Editor:** الصق محتوى الملف `alexa-skill/interactionModels/custom/ar-SA.json` ثم اضغط **Save Model** ثم **Build Model**.
3. **Endpoint:**
   - اختر **HTTPS**.
   - **Default Region:** `https://athar-mcp-server.2falilh2.workers.dev/api/alexa`
   - **SSL Certificate:** `My development endpoint is a sub-domain of a domain that has a wildcard certificate from a certificate authority`
4. **Permissions:** فعّل خيار **Reminders** (`alexa::alerts:reminders:skill:readwrite`).
5. **Account Linking:**
   - فعّل `Do you allow users to create an account or link to an existing account with you?`
   - **Auth Code Grant**
   - **Web Authorization URI:** `https://athar-mcp-server.2falilh2.workers.dev/oauth/authorize` (أو صفحة سير على Vercel: `https://<YOUR-DOMAIN>/oauth/alexa`)
   - **Access Token URI:** `https://athar-mcp-server.2falilh2.workers.dev/oauth/token`
   - **Your Client ID:** `alexa-sair-skill`
   - **Your Secret:** نفس قيمة `OAUTH_CLIENT_SECRET` المضبوطة في Cloudflare Secrets
   - **Scope:** `tasks`, `notes`, `reminders`, `insights`
6. احفظ الإعدادات ثم افتح تطبيق **Amazon Alexa** على جوالك -> **Skills & Games -> Your Skills -> Dev -> SAIR Assistant -> Settings -> Link Account** وسجّل دخولك بحسابك في سير.

## 4. التشغيل والاختبار محلياً

```bash
# اختبارات وبناء Worker
cd C:\Users\huawei\Desktop\Projects\athar-mcp-server
npm test
npm run build
npx wrangler deploy

# بناء الواجهة الأمامية (SAIR)
cd C:\Users\huawei\Desktop\Projects\Notes
npm run build
```
