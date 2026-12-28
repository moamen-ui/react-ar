---
title: resumeToPipeableStream
---

<Intro>

يبثّ `resumeToPipeableStream` شجرة React مُصيَّرة مسبقًا إلى [دفق Node.js](https://nodejs.org/api/stream.html) قابل للتوصيل (pipeable).

```js
const {pipe, abort} = await resumeToPipeableStream(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

هذه الواجهة خاصة بـ Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات الحافة (edge) الحديثة، فينبغي أن تستخدم [`resume`](/reference/react-dom/server/resume) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `resumeToPipeableStream(node, postponed, options?)` {/*resume-to-pipeable-stream*/}

استدعِ `resumeToPipeableStream` لاستئناف تصيير شجرة React مُصيَّرة مسبقًا على هيئة HTML إلى [دفق Node.js.](https://nodejs.org/api/stream.html#writable-streams)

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

* `reactNode`: عقدة React التي استدعيت بها `prerender`. مثل عنصر JSX كـ `<App />`. يُتوقع أن تمثّل المستند بأكمله، لذا ينبغي أن يصيّر المكوّن `App` الوسم `<html>`.
* `postponedState`: كائن `postpone` المعتم المُرجَع من [واجهة prerender](/reference/react-dom/static)، محمّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات البثّ.
  * **اختياري** `nonce`: سلسلة [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) للسماح بالسكربتات وفق [`script-src` في Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src).
  * **اختياري** `onAllReady`: دالة استدعاء تُنفَّذ عند اكتمال التصيير كله، بما في ذلك الهيكل (shell) وكل المحتوى الإضافي. يمكنك استدعاء `pipe` هنا بدلًا من `onShellReady` لبرامج الزحف (crawlers) والتوليد الساكن. سيحتوي الدفق على HTML النهائي.
  * **اختياري** `onBrowserBailout`: دالة استدعاء يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك المحتوى البديل (fallback) الخاص بـ Suspense ليستبدله المتصفح. تستقبل `Error` يصف التصيير الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: دالة استدعاء تُنفَّذ كلما حدث خطأ في الخادم، سواء كان [قابلًا للاسترداد](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-outside-the-shell) أم [غير قابل له.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. وإذا استبدلتها من أجل [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToReadableStream#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.
  * **اختياري** `onShellReady`: دالة استدعاء تُنفَّذ فور اكتمال [الهيكل (shell).](#specifying-what-goes-into-the-shell) يمكنك استدعاء `pipe` هنا لبدء البثّ. سيبثّ React [المحتوى الإضافي](#streaming-more-content-as-it-loads) بعد الهيكل، مع وسوم `<script>` المضمّنة التي تستبدل المحتوى البديل (fallback) في HTML بالمحتوى الفعلي.
  * **اختياري** `onShellError`: دالة استدعاء تُنفَّذ إذا حدث خطأ أثناء تصيير الهيكل. تستقبل الخطأ وسيطًا. لم تُصدَر أي بايتات من الدفق بعد، ولن تُستدعى `onShellReady` ولا `onAllReady`، لذا يمكنك [إخراج هيكل HTML بديل](#recovering-from-errors-inside-the-shell) أو استخدام المقدمة (prelude).


#### القيمة المُرجعة {/*returns*/}

يُرجع `resumeToPipeableStream` كائنًا له دالتان:

* `pipe` يُخرج HTML إلى [دفق Node.js قابل للكتابة (Writable)](https://nodejs.org/api/stream.html#writable-streams) المُمرَّر. استدعِ `pipe` في `onShellReady` إذا أردت تفعيل البثّ، أو في `onAllReady` لبرامج الزحف والتوليد الساكن.
* `abort` يتيح لك [إيقاف تصيير الخادم](#aborting-server-rendering) وتصيير الباقي على العميل.

#### محاذير {/*caveats*/}

- لا يقبل `resumeToPipeableStream` الخيارات `bootstrapScripts` أو `bootstrapScriptContent` أو `bootstrapModules`. بدلًا من ذلك، عليك تمرير هذه الخيارات إلى استدعاء `prerender` الذي ينتج `postponedState`. ويمكنك أيضًا حقن محتوى الإقلاع (bootstrap) يدويًا في الدفق القابل للكتابة.
- لا يقبل `resumeToPipeableStream` الخيار `identifierPrefix` لأن البادئة يجب أن تكون نفسها في `prerender` و`resumeToPipeableStream`.
- بما أنه لا يمكن تقديم `nonce` إلى prerender، فلا ينبغي أن تقدّم `nonce` إلى `resumeToPipeableStream` إلا إذا كنت لا تقدّم سكربتات إلى prerender.
- يعيد `resumeToPipeableStream` التصيير من الجذر حتى يجد مكوّنًا لم يُصيَّر مسبقًا بالكامل. ولا يُتخطّى كليًا إلا المكوّنات التي اكتمل تصييرها المسبق بالكامل (المكوّن وأبناؤه).

## الاستخدام {/*usage*/}

### قراءة إضافية {/*further-reading*/}

يتصرف الاستئناف مثل `renderToReadableStream`. وللاطلاع على المزيد من الأمثلة، راجع [قسم الاستخدام في `renderToReadableStream`](/reference/react-dom/server/renderToReadableStream#usage).
يتضمن [قسم الاستخدام في `prerender`](/reference/react-dom/static/prerender#usage) أمثلة على كيفية استخدام `prerenderToNodeStream` تحديدًا.
