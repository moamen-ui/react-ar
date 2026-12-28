---
title: resumeAndPrerender
---

<Intro>

تتابع `resumeAndPrerender` تصيير شجرة React مُصيَّرة مسبقًا (prerendered) حتى تنتج سلسلة HTML ثابتة باستخدام [تدفق ويب (Web Stream)](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API).

```js
const {prelude, postponed} = await resumeAndPrerender(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

تعتمد هذه الواجهة (API) على [تدفقات الويب (Web Streams).](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) وفي Node.js، استخدم بدلًا منها [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream).

</Note>

---

## المرجع {/*reference*/}

### `resumeAndPrerender(reactNode, postponedState, options?)` {/*resumeandprerender*/}

استدعِ `resumeAndPrerender` لمتابعة تصيير شجرة React مُصيَّرة مسبقًا حتى تنتج سلسلة HTML ثابتة.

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

على العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي أنشأه الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React التي استدعيت بها `prerender` (أو `resumeAndPrerender` سابقة)، مثل عنصر JSX `<App />`. يُتوقع أن تمثل المستند كاملًا، لذا ينبغي أن يصيّر المكوّن `App` وسم `<html>`.
* `postponedState`: كائن `postpone` المعتم (opaque) الذي أرجعته [إحدى واجهات prerender](/reference/react-dom/static)، محمَّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحتوي على خيارات البثّ.
  * **اختياري** `signal`: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء تصيير الخادم](#aborting-server-rendering) وتصيير الباقي على العميل.
  * **اختياري** `onBrowserBailout`: دالة رد نداء يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك محتوى Suspense البديل (fallback) ليستبدله المتصفح. تتلقى `Error` يصف التصيير الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. إذا مُرِّر سبب إلى `browser` فإنه يتوفر في `error.cause`. افتراضيًا لا يفعل React شيئًا. [شاهد كيف تبلّغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: دالة رد نداء تُستدعى كلما حدث خطأ في الخادم، سواء كان [قابلًا للاسترداد](#recovering-from-errors-outside-the-shell) أم [غير قابل للاسترداد.](#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. إذا استبدلتها لـ[تسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.

#### القيمة المُرجعة {/*returns*/}

تُرجع `prerender` وعدًا (Promise):
- إذا نجح التصيير، يُحَلّ الوعد بكائن يحتوي على:
  - `prelude`: [تدفق ويب](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا التدفق لإرسال الاستجابة على أجزاء، أو قراءته كاملًا في سلسلة نصية.
  - `postponed`: كائن معتم (opaque) قابل للتحويل إلى JSON، يمكن تمريره إلى [`resume`](/reference/react-dom/server/resume) أو [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender) إذا أُلغيت `prerender`.
- إذا فشل التصيير، يُرفض الوعد. [استخدم ذلك لإخراج هيكل بديل (fallback shell).](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند التصيير المسبق. يجب أن تكون قيم nonce فريدة لكل طلب، وإذا كنت تستخدمها لحماية تطبيقك عبر [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فليس من المناسب ولا من الآمن تضمين قيمة nonce في التصيير المسبق نفسه.

<Note>

### متى أستخدم `resumeAndPrerender`؟ {/*when-to-use-prerender*/}

تُستخدم الواجهة الثابتة `resumeAndPrerender` في التوليد الثابت من جهة الخادم (SSG). وعلى عكس `renderToString`، تنتظر `resumeAndPrerender` تحميل جميع البيانات قبل أن تُحَلّ. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولبثّ المحتوى أثناء تحميله، استخدم إحدى واجهات التصيير من جهة الخادم (SSR) المعتمدة على البثّ مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `resumeAndPrerender` ثم متابعتها لاحقًا إما بـ`resumeAndPrerender` أخرى أو باستخدام `resume`، لدعم التصيير المسبق الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### قراءات إضافية {/*further-reading*/}

تعمل `resumeAndPrerender` بطريقة مشابهة لـ[`prerender`](/reference/react-dom/static/prerender)، لكن يمكن استخدامها لمتابعة عملية تصيير مسبق بدأت سابقًا وأُلغيت.
لمزيد من المعلومات حول متابعة شجرة مُصيَّرة مسبقًا، راجع [وثائق resume](/reference/react-dom/server/resume#resuming-a-prerender).
