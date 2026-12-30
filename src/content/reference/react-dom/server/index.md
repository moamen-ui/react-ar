---
title: الـ APIs الخاصة بالخادم في React DOM
---

<Intro>

تتيح لك الـ APIs في `react-dom/server` عمل server rendering للـ components في React إلى HTML. تُستخدم هذه الـ APIs على الخادم (server) فقط، في المستوى الأعلى من تطبيقك، لتوليد HTML الأولي. وقد يستدعيها [إطار العمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم الـ components لديك لا تحتاج إلى استيرادها أو استخدامها.

</Intro>

---

## الـ APIs الخاصة بالخادم لـ Web Streams {/*server-apis-for-web-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، ومنها المتصفحات وDeno وبعض بيئات التشغيل (runtime) الطرفية الحديثة:

* [`renderToReadableStream`](/reference/react-dom/server/renderToReadableStream) يعمل render لشجرة (tree) React إلى [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
* [`resume`](/reference/react-dom/server/resume) يستأنف [`prerender`](/reference/react-dom/static/prerender) إلى [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)


<Note>

يتضمن Node.js هذه الدوال أيضًا لأغراض التوافق، لكن لا يُنصح بها بسبب ضعف الأداء. استخدم بدلًا منها [الـ APIs المخصصة لـ Node.js](#server-apis-for-nodejs-streams).

</Note>
---

## الـ APIs الخاصة بالخادم لـ Node.js Streams {/*server-apis-for-nodejs-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [Node.js Streams:](https://nodejs.org/api/stream.html)

* [`renderToPipeableStream`](/reference/react-dom/server/renderToPipeableStream) يعمل render لشجرة (tree) React إلى [Node.js Stream](https://nodejs.org/api/stream.html) قابل للتوصيل (pipeable).
* [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) يستأنف [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) إلى [Node.js Stream](https://nodejs.org/api/stream.html) قابل للتوصيل.

---

## الـ APIs القديمة الخاصة بالخادم للبيئات غير الداعمة للـ streaming {/*legacy-server-apis-for-non-streaming-environments*/}

يمكن استخدام هذه الدوال في البيئات التي لا تدعم الـ streams:

* [`renderToString`](/reference/react-dom/server/renderToString) يعمل render لشجرة (tree) React إلى سلسلة نصية (string).
* [`renderToStaticMarkup`](/reference/react-dom/server/renderToStaticMarkup) يعمل render لشجرة React غير تفاعلية إلى سلسلة نصية.

وظائفها محدودة مقارنةً بالـ APIs الخاصة بالـ streaming.
