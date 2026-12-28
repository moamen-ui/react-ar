---
title: واجهات React DOM البرمجية للخادم
---

<Intro>

تتيح لك واجهات `react-dom/server` تصيير مكوّنات React إلى HTML على الخادم. تُستخدم هذه الواجهات على الخادم فقط، في المستوى الأعلى من تطبيقك، لتوليد HTML الأولي. وقد يستدعيها [إطار العمل](/learn/creating-a-react-app#full-stack-frameworks) نيابةً عنك. معظم مكوّناتك لا تحتاج إلى استيرادها أو استخدامها.

</Intro>

---

## واجهات الخادم لتدفقات الويب (Web Streams) {/*server-apis-for-web-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [Web Streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)، ومنها المتصفحات وDeno وبعض بيئات التشغيل الطرفية الحديثة:

* [`renderToReadableStream`](/reference/react-dom/server/renderToReadableStream) يصيّر شجرة React إلى [تدفق ويب قابل للقراءة (Readable Web Stream).](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
* [`resume`](/reference/react-dom/server/resume) يستأنف [`prerender`](/reference/react-dom/static/prerender) إلى [تدفق ويب قابل للقراءة (Readable Web Stream).](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)


<Note>

يتضمن Node.js هذه الدوال أيضًا لأغراض التوافق، لكن لا يُنصح بها بسبب ضعف الأداء. استخدم بدلًا منها [واجهات Node.js المخصصة](#server-apis-for-nodejs-streams).

</Note>
---

## واجهات الخادم لتدفقات Node.js {/*server-apis-for-nodejs-streams*/}

هذه الدوال متاحة فقط في البيئات التي تدعم [تدفقات Node.js:](https://nodejs.org/api/stream.html)

* [`renderToPipeableStream`](/reference/react-dom/server/renderToPipeableStream) يصيّر شجرة React إلى [تدفق Node.js](https://nodejs.org/api/stream.html) قابل للتوصيل (pipeable).
* [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) يستأنف [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) إلى [تدفق Node.js](https://nodejs.org/api/stream.html) قابل للتوصيل (pipeable).

---

## واجهات الخادم القديمة للبيئات غير الداعمة للتدفق {/*legacy-server-apis-for-non-streaming-environments*/}

يمكن استخدام هذه الدوال في البيئات التي لا تدعم التدفقات:

* [`renderToString`](/reference/react-dom/server/renderToString) يصيّر شجرة React إلى سلسلة نصية.
* [`renderToStaticMarkup`](/reference/react-dom/server/renderToStaticMarkup) يصيّر شجرة React غير تفاعلية إلى سلسلة نصية.

وظائفها محدودة مقارنةً بواجهات البثّ.
