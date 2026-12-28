---
title: واجهات React DOM الثابتة
---

<Intro>

تتيح لك واجهات `react-dom/static` توليد HTML ثابت لمكوّنات React. وظائفها محدودة مقارنةً بواجهات البثّ. وقد يستدعيها [إطار العمل](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم مكوّناتك لا تحتاج إلى استيرادها أو استخدامها.

</Intro>

---

## الواجهات الثابتة لتدفقات الويب (Web Streams) {/*static-apis-for-web-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، ومنها المتصفحات وDeno وبعض بيئات التشغيل الحديثة على الحافة (edge):

* تصيّر [`prerender`](/reference/react-dom/static/prerender) شجرة React إلى HTML ثابت باستخدام [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
* تواصل [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender) تصيير شجرة React التي صُيّرت مسبقًا إلى HTML ثابت باستخدام [Readable Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream).

تتضمن Node.js هذه الدوال أيضًا لأغراض التوافق، لكننا لا ننصح باستخدامها بسبب ضعف الأداء. استخدم بدلًا منها [الواجهات المخصصة لـ Node.js](#static-apis-for-nodejs-streams).

---

## الواجهات الثابتة لتدفقات Node.js (Node.js Streams) {/*static-apis-for-nodejs-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [Node.js Streams](https://nodejs.org/api/stream.html):

* تصيّر [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) شجرة React إلى HTML ثابت باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)
* تواصل [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream) تصيير شجرة React التي صُيّرت مسبقًا إلى HTML ثابت باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)
