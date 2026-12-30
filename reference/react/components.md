---
title: "الـ components المدمجة في React"
---

<Intro>

يوفر React بعض الـ components المدمجة التي يمكنك استخدامها في JSX.

</Intro>

---

## الـ components المدمجة {/*built-in-components*/}

* [`<Fragment>`](/reference/react/Fragment)، ويُكتب أيضًا بالشكل `<>...</>`، يتيح لك تجميع عدة عقد (node) JSX معًا.
* [`<Profiler>`](/reference/react/Profiler) يتيح لك قياس أداء الـ render لشجرة (tree) React برمجيًا.
* [`<Suspense>`](/reference/react/Suspense) يتيح لك عرض الـ fallback أثناء تحميل الـ components الأبناء (child).
* [`<StrictMode>`](/reference/react/StrictMode) يفعّل فحوصات إضافية خاصة بالتطوير فقط تساعدك على اكتشاف الأخطاء مبكرًا.
* [`<Activity>`](/reference/react/Activity) يتيح لك إخفاء واجهة المستخدم والحالة (state) الداخلية لأبنائه واستعادتهما.
* [`<ViewTransition>`](/reference/react/ViewTransition) يتيح لك تحريك شجرة الـ components باستخدام الـ Transitions وSuspense.

---

## الـ components الخاصة بك {/*your-own-components*/}

يمكنك أيضًا [تعريف الـ components الخاصة بك](/learn/your-first-component) كدوال (function) JavaScript.
