---
title: resumeAndPrerenderToNodeStream
---

<Intro>

تواصل `resumeAndPrerenderToNodeStream` شجرة (tree) React التي عُمل لها prerender إلى سلسلة HTML ثابتة باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)

```js
const {prelude, postponed} = await resumeAndPrerenderToNodeStream(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

هذا الـ API خاص ببيئة Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات الحافة (edge) الحديثة، فعليها استخدام [`prerender`](/reference/react-dom/static/prerender) بدلًا منه.

</Note>

---

## المرجع {/*reference*/}

### `resumeAndPrerenderToNodeStream(reactNode, postponedState, options?)` {/*resumeandprerendertolnodestream*/}

استدعِ `resumeAndPrerenderToNodeStream` لمواصلة شجرة (tree) React التي عُمل لها prerender إلى سلسلة HTML ثابتة.

```js
import { resumeAndPrerenderToNodeStream } from 'react-dom/static';
import { getPostponedState } from 'storage';

async function handler(request, writable) {
  const postponedState = getPostponedState(request);
  const { prelude } = await resumeAndPrerenderToNodeStream(<App />, JSON.parse(postponedState));
  prelude.pipe(writable);
}
```

في جهة العميل (client)، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي ولّده الخادم (server) تفاعليًا.

[اطّلع على مزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React التي استدعيت بها `prerender` (أو `resumeAndPrerenderToNodeStream` في استدعاء سابق). مثلًا، عنصر (element) JSX مثل `<App />`. يُتوقع أن تمثل المستند كاملًا، لذا يجب أن يعرض الـ component `App` الوسم `<html>`.
* `postponedState`: الكائن (object) المعتم `postpone` الذي أُرجع من [أحد الـ APIs الخاصة بـ prerender](/reference/react-dom/static)، محمّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات الـ streaming.
  * **اختياري** `signal`: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء الـ server rendering](#aborting-server-rendering) وعمل render للباقي في العميل (client).
  * **اختياري** `onBrowserBailout`: callback ينفّذه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يستقبل كائن `Error` يصف الـ render الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: callback يُنفَّذ عند حدوث أي خطأ في الخادم (server)، سواء كان [قابلًا للتعافي](#recovering-from-errors-outside-the-shell) أو [غير قابل له.](#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. وإذا استبدلتها من أجل [تسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.

#### القيمة المُرجعة {/*returns*/}

تُرجع `resumeAndPrerenderToNodeStream` كائن Promise:
- إذا نجح الـ render، فسيُحلّ الـ Promise إلى كائن (object) يحتوي على:
  - `prelude`: [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا الـ stream لإرسال الاستجابة (response) على دفعات، أو قراءته كاملًا في سلسلة نصية (string).
  - `postponed`: كائن serializable بصيغة JSON ومعتم (opaque)، يمكن تمريره إلى [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) أو [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream) إذا أُلغيت `resumeAndPrerenderToNodeStream`.
- إذا فشل الـ render، فسيُرفض الـ Promise. [استخدم ذلك لإخراج fallback shell.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند عمل prerender. يجب أن تكون قيم nonce فريدة لكل طلب (request)، وإذا كنت تستخدمها لتأمين تطبيقك بواسطة [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فليس من المناسب ولا من الآمن تضمين قيمة nonce في الـ prerender نفسه.

<Note>

### متى أستخدم `resumeAndPrerenderToNodeStream`؟ {/*when-to-use-prerender*/}

يُستخدم الـ API الثابت `resumeAndPrerenderToNodeStream` للتوليد الثابت من جهة الخادم (SSG). وعلى عكس `renderToString`، تنتظر `resumeAndPrerenderToNodeStream` تحميل جميع البيانات قبل أن يُحلّ الـ Promise. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولعمل stream للمحتوى أثناء تحميله، استخدم أحد الـ APIs المعتمدة على الـ streaming في الـ SSR مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `resumeAndPrerenderToNodeStream` ثم مواصلتها لاحقًا إما بـ `resumeAndPrerenderToNodeStream` أخرى أو باستئنافها بـ `resume`، لدعم الـ prerender الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### قراءة إضافية {/*further-reading*/}

تعمل `resumeAndPrerenderToNodeStream` بطريقة مشابهة لـ [`prerender`](/reference/react-dom/static/prerender)، لكن يمكن استخدامها لمواصلة عملية prerender بدأت سابقًا وأُلغيت.
لمزيد من المعلومات عن استئناف شجرة (tree) عُمل لها prerender، راجع [توثيق resume](/reference/react-dom/server/resume#resuming-a-prerender).
