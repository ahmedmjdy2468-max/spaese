# بوابة الكون (Cosmos Gate)

موسوعة فضائية عربية تفاعلية: خريطة للنظام الشمسي، ومحاكاة ثقب أسود، ومستكشف لأجرام الكون، ومختبر، ومركز مهمات وأخبار، ومعرض صور ناسا.

Arabic RTL interactive space encyclopedia. Static site: Vite, TypeScript, Canvas 2D and WebGL2, with no runtime dependencies.

## التشغيل

يلزم Node.js إصدار 22.12 أو أحدث.

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # يفحص الأنواع ويبني إلى dist/
npm run preview   # يعرض النسخة المبنية
```

`dist/` ملفات ثابتة تعمل على أي استضافة، وفي مجلد فرعي أيضًا.

لتوليد `sitemap.xml` والروابط الأساسية وصورة المشاركة بعنوان كامل، مرّر نطاق الموقع عند البناء:

```bash
SITE_URL=https://example.com npm run build
```

## البنية

- `src/data`: المحتوى العلمي كله مع مراجعه.
- `src/render`: دوال تحوّل البيانات إلى HTML، وتُستخدم وقت البناء وفي المتصفح. `site.ts` يسرد الصفحات كلها.
- `src/app`: سلوك المتصفح. لكل صفحة ملف في `src/app/pages` يُحمّل عند الحاجة.
- `src/styles`: الأنماط.

## خدمات خارجية

لا يحتاج الموقع إلى أي مفتاح سري.

- صورة اليوم والمعرض: خدمة ناسا العامة `science.nasa.gov/wp-json/wp/v2/apod-basic`. أوقفت ناسا الواجهة القديمة `api.nasa.gov/planetary/apod` في ديسمبر 2026.
- البيانات الصحفية: `nasa.gov/wp-json/wp/v2/press-release`.
- موقع محطة الفضاء: `wheretheiss.at`، وعند تعذره يعرض الموقع قيمة محاكاة ويكتب ذلك.

تعمل بقية الموسوعة إن توقفت هذه الخدمات. مصادر الصور وحقوقها في [CREDITS.md](CREDITS.md).
