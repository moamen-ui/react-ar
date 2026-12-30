---
title: الـ APIs الخاصة بالعميل في React DOM
---

<Intro>

تتيح لك الـ APIs في `react-dom/client` عمل render للـ components في React على العميل (client) (في المتصفح). تُستخدم هذه الـ APIs عادةً في المستوى الأعلى من تطبيقك لتهيئة شجرة React (tree). وقد يستدعيها [إطار العمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم الـ components لا تحتاج إلى استيراد هذه الـ APIs أو استخدامها.

</Intro>

---

## الـ APIs الخاصة بالعميل {/*client-apis*/}

* تتيح لك [`createRoot`](/reference/react-dom/client/createRoot) إنشاء root لعرض الـ components داخل عقدة DOM (DOM node) في المتصفح.
* تتيح لك [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) عرض الـ components داخل عقدة DOM في المتصفح سبق توليد محتوى HTML الخاص بها باستخدام [`react-dom/server`.](/reference/react-dom/server)

---

## دعم المتصفحات {/*browser-support*/}

يدعم React جميع المتصفحات الشائعة، بما فيها Internet Explorer 9 والإصدارات الأحدث. وتحتاج المتصفحات القديمة، مثل IE 9 وIE 10، إلى بعض الـ polyfills.