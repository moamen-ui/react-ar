---
title: "مكوّنات React المدمجة"
---

<Intro>

يوفر React بعض المكوّنات المدمجة التي يمكنك استخدامها في JSX.

</Intro>

---

## المكوّنات المدمجة {/*built-in-components*/}

* [`<Fragment>`](/reference/react/Fragment)، ويُكتب أيضًا بالشكل `<>...</>`، يتيح لك تجميع عدة عقد JSX معًا.
* [`<Profiler>`](/reference/react/Profiler) يتيح لك قياس أداء تصيير شجرة React برمجيًا.
* [`<Suspense>`](/reference/react/Suspense) يتيح لك عرض محتوى بديل (fallback) أثناء تحميل المكوّنات الأبناء.
* [`<StrictMode>`](/reference/react/StrictMode) يفعّل فحوصات إضافية خاصة بالتطوير فقط تساعدك على اكتشاف الأخطاء مبكرًا.
* [`<Activity>`](/reference/react/Activity) يتيح لك إخفاء واجهة المستخدم والحالة الداخلية لأبنائه واستعادتهما.
* [`<ViewTransition>`](/reference/react/ViewTransition) يتيح لك تحريك شجرة مكوّنات باستخدام الانتقالات (Transitions) وSuspense.

---

## مكوّناتك الخاصة {/*your-own-components*/}

يمكنك أيضًا [تعريف مكوّناتك الخاصة](/learn/your-first-component) كدوال JavaScript.
