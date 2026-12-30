---
title: resumeAndPrerender
---

<Intro>

تتابع `resumeAndPrerender` شجرة (tree) React التي عُمل لها prerender حتى تنتج سلسلة HTML ثابتة باستخدام [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API).

```js
const {prelude, postponed} = await resumeAndPrerender(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

يعتمد هذا الـ API على [Web Streams.](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) وفي Node.js، استخدم بدلًا منه [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream).

</Note>

---

## المرجع {/*reference*/}

### `resumeAndPrerender(reactNode, postponedState, options?)` {/*resumeandprerender*/}

استدعِ `resumeAndPrerender` لمتابعة شجرة (tree) React التي عُمل لها prerender حتى تنتج سلسلة HTML ثابتة.

```js
import { resumeAndPrerender } from 'react-dom/static';
import { getPostponedState } from 'storage';

async function handler(request, response) {
  const postponedState = getPostponedState(request);
  const { prelude } = await resumeAndPrerender(<App />, postponedState, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(prelude, {
    headers: { 'content-type': 'text/html' },
  });
}
```

على العميل (client)، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي أنشأه الخادم (server) تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React التي استدعيت بها `prerender` (أو `resumeAndPrerender` سابقة)، مثل عنصر (element) JSX `<App />`. يُتوقع أن تمثل المستند كاملًا، لذا ينبغي أن يعرض الـ component `App` وسم `<html>`.
* `postponedState`: كائن (object) `postpone` المعتم (opaque) الذي أرجعته [أحد الـ APIs الخاصة بـ prerender](/reference/react-dom/static)، محمَّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات الـ streaming.
  * **اختياري** `signal`: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء الـ server rendering](#aborting-server-rendering) وعمل render للباقي على العميل (client).
  * **اختياري** `onBrowserBailout`: callback يستدعيه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يتلقى `Error` يصف الـ render الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. إذا مُرِّر سبب إلى `browser` فإنه يتوفر في `error.cause`. افتراضيًا لا يفعل React شيئًا. [شاهد كيف تبلّغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: callback يُستدعى كلما حدث خطأ في الخادم (server)، سواء كان [قابلًا للاسترداد](#recovering-from-errors-outside-the-shell) أم [غير قابل للاسترداد.](#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. إذا استبدلتها لـ[تسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.

#### القيمة المُرجعة {/*returns*/}

تُرجع `prerender` كائن Promise:
- إذا نجح الـ render، يُحَلّ الـ Promise بكائن (object) يحتوي على:
  - `prelude`: [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا الـ stream لإرسال الاستجابة (response) على أجزاء، أو قراءته كاملًا في سلسلة نصية (string).
  - `postponed`: كائن serializable بصيغة JSON ومعتم (opaque)، يمكن تمريره إلى [`resume`](/reference/react-dom/server/resume) أو [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender) إذا أُلغيت `prerender`.
- إذا فشل الـ render، يُرفض الـ Promise. [استخدم ذلك لإخراج fallback shell.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند عمل prerender. يجب أن تكون قيم nonce فريدة لكل طلب (request)، وإذا كنت تستخدمها لحماية تطبيقك عبر [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فليس من المناسب ولا من الآمن تضمين قيمة nonce في الـ prerender نفسه.

<Note>

### متى أستخدم `resumeAndPrerender`؟ {/*when-to-use-prerender*/}

يُستخدم الـ API الثابت `resumeAndPrerender` في التوليد الثابت من جهة الخادم (SSG). وعلى عكس `renderToString`، تنتظر `resumeAndPrerender` تحميل جميع البيانات قبل أن تُحَلّ. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولعمل stream للمحتوى أثناء تحميله، استخدم أحد الـ APIs المعتمدة على الـ streaming في الـ SSR مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `resumeAndPrerender` ثم متابعتها لاحقًا إما بـ`resumeAndPrerender` أخرى أو باستخدام `resume`، لدعم الـ prerender الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### قراءات إضافية {/*further-reading*/}

تعمل `resumeAndPrerender` بطريقة مشابهة لـ[`prerender`](/reference/react-dom/static/prerender)، لكن يمكن استخدامها لمتابعة عملية prerender بدأت سابقًا وأُلغيت.
لمزيد من المعلومات حول متابعة شجرة (tree) عُمل لها prerender، راجع [وثائق resume](/reference/react-dom/server/resume#resuming-a-prerender).
