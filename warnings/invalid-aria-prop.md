---
title: تحذير prop غير صالح في ARIA
---

يظهر هذا التحذير إذا حاولت عمل render لعنصر DOM (element) بـ prop من الشكل `aria-*` غير موجود في [مواصفة](https://www.w3.org/TR/wai-aria-1.1/#states_and_properties) ARIA (Accessible Rich Internet Application) الصادرة عن مبادرة الوصول إلى الويب (WAI).

1. إذا كنت ترى أنك تستخدم prop صالحًا، فتحقق من الإملاء بعناية. كثيرًا ما تُكتب `aria-labelledby` و`aria-activedescendant` بشكل خاطئ.

2. إذا كتبت `aria-role`، فربما كنت تقصد `role`.

3. وإلا، فإذا كنت تستخدم أحدث إصدار من React DOM وتأكدت أنك تستخدم اسم خاصية (property) صالحًا مذكورًا في مواصفة ARIA، فيُرجى [الإبلاغ عن خطأ](https://github.com/react/react/issues/new/choose).
