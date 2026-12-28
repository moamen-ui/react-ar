---
title: resumeAndPrerenderToNodeStream
---

<Intro>

تواصل `resumeAndPrerenderToNodeStream` تصيير شجرة React المُصيَّرة مسبقًا إلى سلسلة HTML ثابتة باستخدام [تدفق Node.js (Node.js Stream).](https://nodejs.org/api/stream.html)

```js
const {prelude, postponed} = await resumeAndPrerenderToNodeStream(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

هذه الواجهة خاصة ببيئة Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات الحافة (edge) الحديثة، فعليها استخدام [`prerender`](/reference/react-dom/static/prerender) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `resumeAndPrerenderToNodeStream(reactNode, postponedState, options?)` {/*resumeandprerendertolnodestream*/}

استدعِ `resumeAndPrerenderToNodeStream` لمواصلة تصيير شجرة React المُصيَّرة مسبقًا إلى سلسلة HTML ثابتة.

```js
import { resumeAndPrerenderToNodeStream } from 'react-dom/static';
import { getPostponedState } from 'storage';

async function handler(request, writable) {
  const postponedState = getPostponedState(request);
  const { prelude } = await resumeAndPrerenderToNodeStream(<App />, JSON.parse(postponedState));
  prelude.pipe(writable);
}
```

في جهة العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي ولّده الخادم تفاعليًا.

[اطّلع على مزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React التي استدعيت بها `prerender` (أو `resumeAndPrerenderToNodeStream` في استدعاء سابق). مثلًا، عنصر JSX مثل `<App />`. يُتوقع أن تمثل المستند كاملًا، لذا يجب أن يصيّر المكوّن `App` الوسم `<html>`.
* `postponedState`: الكائن المعتم `postpone` الذي أُرجع من [واجهة التصيير المسبق](/reference/react-dom/static)، محمّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات البثّ.
  * **اختياري** `signal`: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء التصيير على الخادم](#aborting-server-rendering) وتصيير الباقي في العميل.
  * **اختياري** `onBrowserBailout`: دالة استدعاء ينفّذها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك المحتوى البديل (fallback) لـ Suspense ليستبدله المتصفح. تستقبل كائن `Error` يصف التصيير الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: دالة استدعاء تُنفَّذ عند حدوث أي خطأ في الخادم، سواء كان [قابلًا للتعافي](#recovering-from-errors-outside-the-shell) أو [غير قابل له.](#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. وإذا استبدلتها من أجل [تسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.

#### القيمة المُرجعة {/*returns*/}

تُرجع `resumeAndPrerenderToNodeStream` وعدًا (Promise):
- إذا نجح التصيير، فسيُحلّ الوعد إلى كائن يحتوي على:
  - `prelude`: [تدفق ويب (Web Stream)](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا التدفق لإرسال الاستجابة على دفعات، أو قراءته كاملًا في سلسلة نصية.
  - `postponed`: كائن معتم قابل للتحويل إلى JSON، يمكن تمريره إلى [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) أو [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream) إذا أُلغيت `resumeAndPrerenderToNodeStream`.
- إذا فشل التصيير، فسيُرفض الوعد. [استخدم ذلك لإخراج غلاف بديل.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند التصيير المسبق. يجب أن تكون قيم nonce فريدة لكل طلب، وإذا كنت تستخدمها لتأمين تطبيقك بواسطة [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فليس من المناسب ولا من الآمن تضمين قيمة nonce في التصيير المسبق نفسه.

<Note>

### متى أستخدم `resumeAndPrerenderToNodeStream`؟ {/*when-to-use-prerender*/}

تُستخدم واجهة `resumeAndPrerenderToNodeStream` الثابتة للتوليد الثابت من جهة الخادم (SSG). وعلى عكس `renderToString`، تنتظر `resumeAndPrerenderToNodeStream` تحميل جميع البيانات قبل أن يُحلّ الوعد. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولبثّ المحتوى أثناء تحميله، استخدم واجهة تصيير من جهة الخادم (SSR) تعتمد البثّ مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `resumeAndPrerenderToNodeStream` ثم مواصلتها لاحقًا إما بـ `resumeAndPrerenderToNodeStream` أخرى أو باستئنافها بـ `resume`، لدعم التصيير المسبق الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### قراءة إضافية {/*further-reading*/}

تعمل `resumeAndPrerenderToNodeStream` بطريقة مشابهة لـ [`prerender`](/reference/react-dom/static/prerender)، لكن يمكن استخدامها لمواصلة عملية تصيير مسبق بدأت سابقًا وأُلغيت.
لمزيد من المعلومات عن استئناف شجرة مُصيَّرة مسبقًا، راجع [توثيق resume](/reference/react-dom/server/resume#resuming-a-prerender).
