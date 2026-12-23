# جواز السلامة (Safety Passport): نسخة مستقلة

نظام يفتح على أي موبايل أو كمبيوتر بدون Claude.
- **المهندسون / إدارة المشروع:** يدخلون بالبريد وكلمة المرور، ويضيفون العمال والصور والدورات وشهادات TUV، ويطبعون الكروت.
- **الاستشاري / المالك:** يمسح الـQR على الكارت فتفتح صفحة العامل مباشرة، بدون حساب أو تسجيل دخول.

## الملفات
| الملف | الوظيفة |
|---|---|
| `index.html` + `app.js` | الموقع كله (لوحة التحكم + صفحة العامل العامة) |
| `config.js` | رابط Supabase والمفتاح العام |
| `schema.sql` | إنشاء الجداول والحماية ومخزن الصور |
| `categories.sql` | ترقية لقاعدة موجودة: السماح بتصنيفات غير عامل ومشغل |
| `lib/` | مكتبات (QR، PDF، Excel، Supabase) محفوظة محلياً |

## خطوات التشغيل (مرة واحدة)
1. اعمل حساب مجاني على supabase.com ثم **New project** (اختر أقرب منطقة، مثلاً Frankfurt أو Mumbai).
2. من **SQL Editor** الصق محتوى `schema.sql` واضغط **Run**.
3. من **Authentication > Users > Add user** أضف بريد وكلمة مرور لكل مهندس أو مدير مشروع.
4. من **Project Settings > API** انسخ **Project URL** و **anon public key** وضعهم في `config.js`.
5. ارفع المجلد على أي استضافة ملفات ثابتة (GitHub Pages أو Netlify أو استضافة الشركة).

## ملاحظات أمان
- قائمة العمال وأرقام الإقامة لا يراها إلا المسجّلون.
- الزائر يرى عاملاً واحداً فقط بالرمز العشوائي الموجود في الـQR (لا يمكن تخمينه).
- رقم الطوارئ والملاحظات الداخلية لا تظهر في الصفحة العامة.
- حذف العامل يوقف الـQR المطبوع على كارته.

## ملف الإداري (إدخال الدورات بدون النظام)
ابعت للإداري ملف `admin-courses/safety-passport-courses-entry.xlsx`. يعبّي تواريخ الدورات الأساسية، والدورات الأخرى، وشهادات TUV، ويرجعه.
من لوحة التحكم اختار "استيراد Excel" وارفع الملف كما هو: النظام يتعرف عليه تلقائياً ويطابق العمال برقم الموظف، ويحسب تاريخ انتهاء كل دورة من مدة الصلاحية.
الصور: ملف zip، اسم كل صورة رقم الموظف أو رقم الإقامة.

## Photo auto-crop
Worker photos are cropped to face + upper chest (4:5, 400x500) in the browser when uploaded, using MediaPipe Face Detector (`lib/mediapipe/`, Apache-2.0, tasks-vision 0.10 / package 1.5.0, BlazeFace short-range model). Cropped files are stored as `c-<uuid>.jpg`. Admins can re-crop older photos once from Settings > "Crop all photos".

## الحقوق · License
© 2026 Dathin Contracting Co. (شركة داثن للمقاولات). جميع الحقوق محفوظة · All rights reserved. برنامج مملوك، ممنوع النسخ أو التعديل أو إعادة النشر بدون إذن كتابي. Proprietary, see [LICENSE](LICENSE).
