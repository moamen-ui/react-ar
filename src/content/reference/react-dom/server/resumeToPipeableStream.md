---
title: resumeToPipeableStream
---

<Intro>

يعمل `resumeToPipeableStream` stream لشجرة React (tree) التي عُمل لها prerender إلى [Node.js Stream](https://nodejs.org/api/stream.html) قابل للتوصيل (pipeable).

```js
const {pipe, abort} = await resumeToPipeableStream(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

هذا الـ API خاص بـ Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات التشغيل (runtime) الحديثة على الحافة (edge)، فينبغي أن تستخدم [`resume`](/reference/react-dom/server/resume) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `resumeToPipeableStream(node, postponed, options?)` {/*resume-to-pipeable-stream*/}

استدعِ `resumeToPipeableStream` لاستئناف عمل render لشجرة React (tree) التي عُمل لها prerender، على هيئة HTML إلى [Node.js Stream.](https://nodejs.org/api/stream.html#writable-streams)

```js
import { resumeToPipeableStream } from 'react-dom/server';
import {getPostponedState} from './storage';

async function handler(request, response) {
  const postponed = await getPostponedState(request);
  const {pipe} = resumeToPipeableStream(<App />, postponed, {
    onShellReady: () => {
      pipe(response);
    }
  });
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React التي استدعيت بها `prerender`. مثل عنصر (element) JSX كـ `<App />`. يُتوقع أن تمثّل المستند بأكمله، لذا ينبغي أن يعرض الـ component `App` الوسم `<html>`.
* `postponedState`: كائن (object) `postpone` المعتم المُرجَع من [الـ API الخاص بـ prerender](/reference/react-dom/static)، محمّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات الـ streaming.
  * **اختياري** `nonce`: سلسلة نصية (string) [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) للسماح بالسكربتات وفق [`script-src` في Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src).
  * **اختياري** `onAllReady`: callback يُنفَّذ عند اكتمال الـ render كله، بما في ذلك الـ shell وكل المحتوى الإضافي. يمكنك استدعاء `pipe` هنا بدلًا من `onShellReady` لبرامج الزحف (crawlers) والتوليد الساكن. سيحتوي الـ stream على HTML النهائي.
  * **اختياري** `onBrowserBailout`: callback يستدعيه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يستقبل `Error` يصف الـ render الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: callback يُنفَّذ كلما حدث خطأ في الخادم (server)، سواء كان [قابلًا للاسترداد](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-outside-the-shell) أم [غير قابل له.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell) افتراضيًا يستدعي `console.error` فقط. وإذا استبدلته من أجل [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToReadableStream#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.
  * **اختياري** `onShellReady`: callback يُنفَّذ فور اكتمال [الـ shell.](#specifying-what-goes-into-the-shell) يمكنك استدعاء `pipe` هنا لبدء الـ streaming. سيعمل React stream لـ[المحتوى الإضافي](#streaming-more-content-as-it-loads) بعد الـ shell، مع وسوم `<script>` المضمّنة (inline) التي تستبدل الـ fallbacks الخاصة بالتحميل في HTML بالمحتوى الفعلي.
  * **اختياري** `onShellError`: callback يُنفَّذ إذا حدث خطأ أثناء عمل render للـ shell. يستقبل الخطأ وسيطًا (argument). لم تُصدَر أي بايتات من الـ stream بعد، ولن تُستدعى `onShellReady` ولا `onAllReady`، لذا يمكنك [إخراج fallback HTML shell](#recovering-from-errors-inside-the-shell) أو استخدام المقدمة (prelude).


#### القيمة المُرجعة {/*returns*/}

يُرجع `resumeToPipeableStream` كائنًا (object) له دالتان (function):

* `pipe` يُخرج HTML إلى [Node.js Stream قابل للكتابة (Writable)](https://nodejs.org/api/stream.html#writable-streams) المُمرَّر. استدعِ `pipe` في `onShellReady` إذا أردت تفعيل الـ streaming، أو في `onAllReady` لبرامج الزحف والتوليد الساكن.
* `abort` يتيح لك [إيقاف الـ server rendering](#aborting-server-rendering) وعمل render للباقي على العميل (client).

#### محاذير {/*caveats*/}

- لا يقبل `resumeToPipeableStream` الخيارات `bootstrapScripts` أو `bootstrapScriptContent` أو `bootstrapModules`. بدلًا من ذلك، عليك تمرير هذه الخيارات إلى استدعاء `prerender` الذي ينتج `postponedState`. ويمكنك أيضًا حقن محتوى الإقلاع (bootstrap) يدويًا في الـ stream القابل للكتابة.
- لا يقبل `resumeToPipeableStream` الخيار `identifierPrefix` لأن البادئة يجب أن تكون نفسها في `prerender` و`resumeToPipeableStream`.
- بما أنه لا يمكن تقديم `nonce` إلى prerender، فلا ينبغي أن تقدّم `nonce` إلى `resumeToPipeableStream` إلا إذا كنت لا تقدّم سكربتات إلى prerender.
- يعمل `resumeToPipeableStream` re-render من الجذر (root) حتى يجد component لم يُعمل له prerender بالكامل. ولا يُتخطّى كليًا إلا الـ components التي اكتمل لها prerender بالكامل، أي الـ component وأبناؤه (child).

## الاستخدام {/*usage*/}

### قراءة إضافية {/*further-reading*/}

يتصرف الاستئناف مثل `renderToReadableStream`. وللاطلاع على المزيد من الأمثلة، راجع [قسم الاستخدام في `renderToReadableStream`](/reference/react-dom/server/renderToReadableStream#usage).
يتضمن [قسم الاستخدام في `prerender`](/reference/react-dom/static/prerender#usage) أمثلة على كيفية استخدام `prerenderToNodeStream` تحديدًا.
