---
title: الـ APIs الثابتة في React DOM
---

<Intro>

تتيح لك الـ APIs في `react-dom/static` توليد HTML ثابت للـ components في React. وظائفها محدودة مقارنةً بالـ APIs الخاصة بالـ streaming. وقد يستدعيها [إطار العمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم الـ components لديك لا تحتاج إلى استيرادها أو استخدامها.

</Intro>

---

## الـ APIs الثابتة لـ Web Streams {/*static-apis-for-web-streams*/}

هذه الدوال (function) متاحة فقط في البيئات التي تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، ومنها المتصفحات وDeno وبعض بيئات التشغيل (runtime) الحديثة على الحافة (edge):

* تعمل [`prerender`](/reference/react-dom/static/prerender) render لشجرة React (tree) إلى HTML ثابت باستخدام [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
* تواصل [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender) عمل render لشجرة React التي عُمل لها prerender إلى HTML ثابت باستخدام [Readable Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream).

تتضمن Node.js هذه الدوال أيضًا لأغراض التوافق، لكننا لا ننصح باستخدامها بسبب ضعف الأداء. استخدم بدلًا منها [الـ APIs المخصصة لـ Node.js](#static-apis-for-nodejs-streams).

---

## الـ APIs الثابتة لـ Node.js Streams {/*static-apis-for-nodejs-streams*/}

هذه الدوال (function) متاحة فقط في البيئات التي تدعم [Node.js Streams](https://nodejs.org/api/stream.html):

* تعمل [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) render لشجرة React (tree) إلى HTML ثابت باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)
* تواصل [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream) عمل render لشجرة React التي عُمل لها prerender إلى HTML ثابت باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)
