---
title: الـ Directives
---

<RSC>

الـ directives مخصصة للاستخدام في [الـ Server Components في React](/reference/rsc/server-components).

</RSC>

<Intro>

تقدّم الـ directives تعليمات إلى [الـ bundlers المتوافقة مع الـ Server Components في React](/learn/creating-a-react-app#full-stack-frameworks).

</Intro>

---

## الـ directives في الشيفرة المصدرية {/*source-code-directives*/}

* [`'use client'`](/reference/rsc/use-client) يتيح لك تحديد الشيفرة التي تعمل على العميل (client).
* [`'use server'`](/reference/rsc/use-server) يَسِم دوال (function) جانب الخادم (server) التي يمكن استدعاؤها من شيفرة جانب العميل.
