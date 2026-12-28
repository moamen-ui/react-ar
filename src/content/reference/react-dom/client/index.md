---
title: واجهات React DOM البرمجية للعميل
---

<Intro>

تتيح لك واجهات `react-dom/client` البرمجية تصيير مكوّنات React على العميل (في المتصفح). تُستخدم هذه الواجهات عادةً في المستوى الأعلى من تطبيقك لتهيئة شجرة React. وقد يستدعيها [إطار العمل](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم مكوّناتك لا تحتاج إلى استيرادها أو استخدامها.

</Intro>

---

## واجهات العميل {/*client-apis*/}

* تتيح لك [`createRoot`](/reference/react-dom/client/createRoot) إنشاء جذر (root) لعرض مكوّنات React داخل عقدة DOM في المتصفح.
* تتيح لك [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) عرض مكوّنات React داخل عقدة DOM في المتصفح سبق توليد محتوى HTML الخاص بها باستخدام [`react-dom/server`.](/reference/react-dom/server)

---

## دعم المتصفحات {/*browser-support*/}

يدعم React جميع المتصفحات الشائعة، بما فيها Internet Explorer 9 والإصدارات الأحدث. وتحتاج المتصفحات القديمة، مثل IE 9 وIE 10، إلى بعض الحشوات (polyfills).