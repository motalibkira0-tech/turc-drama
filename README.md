# دراما تركية | Turc Drama

مشروع موقع عربي متكامل للمسلسلات التركية (Next.js 14 + TypeScript + Tailwind + Prisma + PostgreSQL + TMDB API).

## ما الذي تم تجهيزه بالفعل في المشروع

- ✅ ربط TMDB API الحقيقي (الكود جاهز ويجلب المسلسلات/المواسم/الحلقات/الممثلين/الصور/التقييمات).
- ✅ ملف `.env.local` تم إنشاؤه محليًا ووضع مفتاح TMDB الذي أعطيتني إياه داخله.
- ✅ ملف `.env.example` جاهز (بدون مفاتيح حقيقية) لرفعه إلى GitHub.
- ✅ `.gitignore` يمنع رفع `.env` و`.env.local`.
- ✅ نظام مزامنة تلقائي عبر Cron endpoint: `/api/cron/sync-all` + مسارات منفصلة.
- ✅ لوحة إدارة: تسجيل دخول، إدارة المسلسلات، المقالات، الإعدادات، سجل المزامنة.
- ✅ صفحات: الرئيسية، تفاصيل مسلسل، صفحة حلقة، بحث، جدول عرض، مفضلة، مقالات، صفحات قانونية.
- ✅ SEO: sitemap, robots, metadata, OpenGraph.

## مهم جدًا (أمان المفتاح)
- **لا ترفع `.env.local` إلى GitHub أبدًا.**
- المفتاح الموجود محليًا هو للاستخدام على جهازك/الخادم فقط.
- على Netlify ستضع المفتاح في إعدادات Environment Variables (شرح أدناه).

## حالة اختبار TMDB من طرفي
تم اختبار المفتاح الذي أعطيتهني عبر TMDB API ونجح الاتصال، وتمت إعادة نتائج لمسلسلات تركية (مثال: البيانات تعود بشكل طبيعي). هذا يؤكد أن المفتاح يعمل.

> حالة المشروع: تم تثبيت الحزم، وإنشاء جداول قاعدة البيانات، ومزامنة بيانات حقيقية من TMDB، ونجح `npm run build` محليًا.

---

# خطوات التنفيذ للمبتدئ (من البداية للنهاية)

## الخطوة 1: تثبيت البرامج المطلوبة على الكمبيوتر (Windows)

1. **Node.js (LTS)**: حمّل وثبّت من https://nodejs.org (اختر LTS).
   - بعد التثبيت أعد فتح PowerShell.
   - تأكد:
   ```powershell
   node -v
   npm -v
   ```
2. **Git**: حمّل من https://git-scm.com/download/win وثبّت الإعدادات الافتراضية.
   - تأكد:
   ```powershell
   git --version
   ```
3. **VS Code (اختياري لكن مفيد)**: https://code.visualstudio.com

## الخطوة 2: فتح مجلد المشروع

المشروع موجود هنا:
`C:\Users\techr\OneDrive\Documents\Projet par défaut`

افتح PowerShell داخل المجلد:
```powershell
cd "C:\Users\techr\OneDrive\Documents\Projet par défaut"
```

## الخطوة 3: تثبيت مكتبات المشروع

```powershell
npm install
```
(إذا ظهر تحذير بسيط تجاهله، المهم أن تنتهي بدون أخطاء قاتلة.)

## الخطوة 4: إعداد ملف البيئة المحلي (.env.local)

أنا أنشأت لك ملف `.env.local` بالفعل ووضعّت فيه مفتاح TMDB.
افتح الملف وتأكد من هذه القيم:

- `TMDB_API_KEY="YOUR_TMDB_API_KEY"` (ضع مفتاحك الخاص)
- `NEXT_PUBLIC_SITE_URL="http://localhost:3000"` (للتجربة المحلية)
- `DATABASE_URL` (لازم تضبطه بعد إنشاء قاعدة بيانات - الخطوة 5)
- `AUTH_SECRET` غيّره لنص عشوائي طويل (32+ حرف)
- `CRON_SECRET` غيّره لنص عشوائي طويل

لتوليد أسرار عشوائية (إذا كان openssl متوفرًا):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
نفّذ الأمر مرتين: مرة لـ `AUTH_SECRET` ومرة لـ `CRON_SECRET` وضع الناتج في `.env.local`.

## الخطوة 5: إنشاء قاعدة بيانات PostgreSQL مجانية (Neon) - موصى به

1. ادخل إلى https://neon.tech وأنشئ حسابًا مجانيًا.
2. أنشئ مشروع جديد (Project) واختر PostgreSQL.
3. من لوحة Neon انسخ **Connection string** (يبدأ بـ `postgresql://...`).
4. الصقه في `.env.local` مكان `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
   ```

> بديل: Supabase (https://supabase.com) مجاني أيضًا. خذ رابط Postgres connection string وضعه في `DATABASE_URL`.

## الخطوة 6: إنشاء جداول قاعدة البيانات

```powershell
npm run db:push
```
هذا ينشئ الجداول في قاعدة البيانات (Series, Episode, Season, Cast, Article, AdminUser, SyncLog...).

## الخطوة 7: إنشاء حساب المدير (لوحة التحكم)

في PowerShell (نفس نافذة المشروع):
```powershell
$env:ADMIN_EMAIL="youremail@example.com"
$env:ADMIN_PASSWORD="StrongPassword123!"
$env:ADMIN_NAME="مدير الموقع"
npm run db:seed-admin
```
غيّر الإيميل وكلمة المرور لقيمك الخاصة (لا تستخدم كلمة ضعيفة).

## الخطوة 8: تشغيل الموقع محليًا

```powershell
npm run dev
```
ثم افتح المتصفح:
- الموقع: http://localhost:3000
- لوحة الإدارة: http://localhost:3000/admin/login

## الخطوة 9: جلب بيانات المسلسلات التركية من TMDB (مهم أول مرة)

بعد تسجيل الدخول للوحة الإدارة:
1. ادخل إلى صفحة **المزامنة**: http://localhost:3000/admin/sync
2. اضغط زر مزامنة المسلسلات/تشغيل المزامنة.

أو من Terminal:
```powershell
npm run sync:series
npm run sync:episodes
```
(للمزامنة الكاملة)
```powershell
npm run sync:all
```

> قد يستغرق الأمر دقائق حسب عدد المسلسلات والاتصال. ستظهر المسلسلات والبوسترات والحلقات تلقائيًا.

## الخطوة 10: التأكد أن TMDB يعمل

- افتح الصفحة الرئيسية: يجب أن تظهر مسلسلات تركية حقيقية.
- افتح أي مسلسل: ستجد البوستر، الخلفية، القصة، التقييم، الممثلين، المواسم/الحلقات (حسب ما توفره TMDB).
- صفحة البحث `/search` تعمل بالعربية/التركية/الإنجليزية.

إذا لم تظهر بيانات:
- تأكد أن `TMDB_API_KEY` صحيح في `.env.local`
- تأكد أن قاعدة البيانات متصلة و`npm run db:push` تم بنجاح
- شغّل `npm run sync:series` وشاهد هل هناك خطأ

---

# النشر على الإنترنت مجانًا (Netlify) + نطاق *.netlify.app

> المشروع مهيأ لـ Netlify عبر `netlify.toml` و`@netlify/plugin-nextjs` (يدعم Next.js App Router وMiddleware وAPI Routes).

## الخطوة 11: إنشاء حساب GitHub ورفع المشروع

1. أنشئ حساب على https://github.com
2. أنشئ مستودع جديد (New repository) باسم `turc-drama` (اجعله Private أو Public كما تريد).
3. في PowerShell داخل مجلد المشروع:

```powershell
git init
git add .
git commit -m "Initial commit - Turc Drama"
git branch -M main
git remote add origin https://github.com/USERNAME/turc-drama.git
git push -u origin main
```

استبدل `USERNAME` باسم حسابك.

> تأكد قبل الرفع أن `.env.local` لم يُضاف. الأمر `git status` يجب ألا يظهره.

## الخطوة 12: إنشاء حساب Netlify وربط GitHub

1. ادخل إلى https://app.netlify.com وسجّل الدخول بحساب GitHub.
2. اضغط **Add new site → Import an existing project → Deploy with GitHub**.
3. اسمح لـ Netlify بالوصول إلى مستودع `turc-drama` واختره.

## الخطوة 13: اسم الموقع (النطاق المجاني)

في صفحة إعدادات النشر:
- **Site name**: `turc-drama` (أو اسم متاح قريب مثل `turc-drama-ar`)
- الرابط النهائي: `https://turc-drama.netlify.app` (أو الاسم الذي تقبله Netlify)
- **Branch to deploy**: `main`
- إعدادات البناء تُقرأ تلقائيًا من `netlify.toml`:
  - Build command: `npm run build`
  - Publish directory: `.next`
  - Plugin: `@netlify/plugin-nextjs`

## الخطوة 14: إضافة متغيرات البيئة في Netlify (مهم جدًا)

في Netlify: **Site configuration → Environment variables** (أو قبل Deploy في نفس الصفحة)
أضف المتغيرات التالية (واحدًا واحدًا):

| Name | Value | ملاحظة |
|---|---|---|
| `DATABASE_URL` | رابط Neon/Postgres | نفس رابط قاعدة البيانات |
| `TMDB_API_KEY` | مفتاح TMDB الخاص بك | سري، لا تضعه في الكود |
| `NEXT_PUBLIC_SITE_URL` | `https://turc-drama.netlify.app` | رابط موقعك النهائي |
| `AUTH_SECRET` | قيمة عشوائية طويلة | سر جلسات الأدمن (نفس قيمة `.env.local`) |
| `CRON_SECRET` | قيمة عشوائية طويلة | لحماية روابط cron (نفس قيمة `.env.local`) |

**أين أضع مفتاح TMDB على Netlify بالضبط؟**
- Netlify Dashboard → موقعك → **Site configuration** → **Environment variables**
- Key: `TMDB_API_KEY` / Value: مفتاح TMDB
- اضغط **Save** ثم **Trigger a new deploy** (أو انشر بعد إضافة المتغيرات مباشرة).

بهذا الشكل المفتاح يبقى على الخادم ولا يظهر للزوار ولا يُرفع إلى GitHub.

## الخطوة 15: النشر (Deploy)

- اضغط **Deploy site** في Netlify.
- انتظر اكتمال البناء (Build + Deploy).
- افتح الرابط: `https://turc-drama.netlify.app` (أو الاسم الذي حصلت عليه).

## الخطوة 16: تهيئة قاعدة البيانات بعد النشر

إذا استخدمت نفس قاعدة بيانات Neon:
- الجداول تكون موجودة إذا نفذت `npm run db:push` مسبقًا، وحساب الأدمن جاهز أيضًا.
- إذا لا، شغّل محليًا مع `DATABASE_URL` الخاص بالإنتاج:
```powershell
npm run db:push
```

ثم أنشئ حساب الأدمن على قاعدة الإنتاج:
```powershell
$env:ADMIN_EMAIL="youremail@example.com"
$env:ADMIN_PASSWORD="StrongPassword123!"
$env:ADMIN_NAME="Admin"
npm run db:seed-admin
```

## الخطوة 17: تشغيل أول مزامنة على الموقع المنشور

بعد النشر:
1. ادخل `https://turc-drama.netlify.app/admin/login`
2. سجّل دخولك
3. اذهب إلى `/admin/sync` واضغط مزامنة

هذا سيجلب المسلسلات التركية الحقيقية من TMDB ويخزنها في قاعدة البيانات.

## الخطوة 18: التحديث التلقائي بعد النشر (GitHub Actions)

مزامنة Netlify عبر `/api/cron/sync-all` تتجاوز مهلة دوال Netlify المجانية (~30 ثانية)، لذلك التحديث التلقائي يعمل عبر **GitHub Actions** باستخدام نفس سكربتات المزامنة (بدون حد زمني قصير):

1. افتح المستودع على GitHub → **Settings → Secrets and variables → Actions**
2. أضف سرّين (Secrets) جديدين:
   - `TMDB_API_KEY` = مفتاح TMDB
   - `DATABASE_URL` = رابط Neon
3. اذهب إلى تبويب **Actions** → اختر **Daily TMDB Sync** → **Run workflow** لتشغيل أول مزامنة تجريبية ومتابعة نجاحها.
4. المهمة مجدولة يوميًا الساعة 03:00 UTC تلقائيًا (الملف `.github/workflows/sync.yml`).
5. أوقف/احذف أي مهمة قديمة في cron-job.org كانت تستدعي `/api/cron/sync-all` على Netlify.

بهذا سيتم تحديث الموقع تلقائيًا حتى وأنت نائم.

---

# أين تضع كل شيء (ملخص سريع)

- مفتاح TMDB محليًا: `.env.local` → `TMDB_API_KEY=...` (موجود بالفعل)
- مفتاح TMDB على Netlify: Site configuration → Environment variables → `TMDB_API_KEY`
- رابط قاعدة البيانات: `DATABASE_URL` في `.env.local` وNetlify
- أسرار الجلسات/الكرون: `AUTH_SECRET`, `CRON_SECRET`
- لا ترفع أبدًا: `.env.local` أو `.env`

# أوامر Terminal بالترتيب (نسخ/لصق)

```powershell
cd "C:\Users\techr\OneDrive\Documents\Projet par défaut"
npm install
# (عدّل .env.local وضع DATABASE_URL و AUTH_SECRET و CRON_SECRET)
npm run db:push
$env:ADMIN_EMAIL="youremail@example.com"
$env:ADMIN_PASSWORD="StrongPassword123!"
$env:ADMIN_NAME="مدير الموقع"
npm run db:seed-admin
npm run dev
# في نافذة أخرى بعد تشغيل dev (أو أوقفه مؤقتًا):
npm run sync:series
```

للنشر:
```powershell
git init
git add .
git commit -m "Initial commit - Turc Drama"
git branch -M main
git remote add origin https://github.com/USERNAME/turc-drama.git
git push -u origin main
```

# حل مشاكل شائعة

- **npm غير معروف**: ثبّت Node.js وأعد فتح PowerShell.
- **خطأ Prisma / DATABASE_URL**: تأكد أن رابط Neon صحيح وينتهي بـ `sslmode=require`.
- **لا تظهر مسلسلات**: شغّل المزامنة من `/admin/sync` أو `npm run sync:series`.
- **Unauthorized في cron**: تأكد من header `Authorization: Bearer <CRON_SECRET>`.
- **Build فشل على Netlify**: تأكد من إضافة كل Environment Variables ثم Trigger a new deploy، وراجع سجل البناء.
- **الاسم turc-drama.netlify.app غير متاح**: اختر اسم موقع قريب (مثل `turc-drama-ar`) من Site configuration → Change site name.

# ملاحظة قانونية مهمة (TMDB)
- هذا المنتج يستخدم TMDB API لكنه غير معتمد من TMDB.
- يجب إبقاء إسناد TMDB في الموقع (موجود في الفوتر).
- الاستخدام التجاري قد يتطلب مراجعة شروط TMDB/الترخيص.
- لا تستضف حلقات فيديو محمية بحقوق النشر بدون ترخيص.

---
تم تجهيز المشروع ليكون جاهزًا للربط الحقيقي بـ TMDB والنشر على Netlify. الخطوات التي تحتاج منك تنفيذها فعليًا: ربط GitHub بـ Netlify، إضافة المتغيرات البيئية، ثم Deploy وتفعيل Cron.
