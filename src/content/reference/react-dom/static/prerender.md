---
title: prerender
---

<Intro>

يصيّر `prerender` شجرة React إلى سلسلة HTML ثابتة باستخدام [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API).

```js
const {prelude, postponed} = await prerender(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

تعتمد هذه الواجهة (API) على [Web Streams.](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) في Node.js، استخدم [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `prerender(reactNode, options?)` {/*prerender*/}

استدعِ `prerender` لتصيير تطبيقك إلى HTML ثابت.

```js
import { prerender } from 'react-dom/static';

async function handler(request, response) {
  const {prelude} = await prerender(<App />, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(prelude, {
    headers: { 'content-type': 'text/html' },
  });
}
```

على العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل الـ HTML الذي ولّده الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML. على سبيل المثال، عقدة JSX مثل `<App />`. يُتوقع أن تمثل المستند بالكامل، لذا يجب أن يصيّر المكوّن App الوسم `<html>`.

* `options` **(اختياري)**: كائن يحتوي على خيارات التوليد الثابت.
  * `bootstrapScriptContent` **(اختياري)**: إذا حُدّدت، فستوضع هذه السلسلة النصية في وسم `<script>` مضمّن.
  * `bootstrapScripts` **(اختياري)**: مصفوفة من عناوين URL نصية لوسوم `<script>` التي ستُصدَر في الصفحة. استخدمها لتضمين الـ `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل إطلاقًا.
  * `bootstrapModules` **(اختياري)**: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * `identifierPrefix` **(اختياري)**: بادئة نصية يستخدمها React للمعرّفات التي يولّدها [`useId`.](/reference/react/useId) مفيدة لتجنب التعارض عند استخدام عدة جذور في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تُمرَّر إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * `importMap` **(اختياري)**: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين `imports` و `scopes`. يصدره React على هيئة وسم `<script type="importmap">` مضمّن قبل أي سكربتات وحدات (module)، حتى تتمكن وسوم `<script type="module">` (مثل تلك الناتجة عن `bootstrapModules`) من استخدام محدِّدات الوحدات المجردة (bare module specifiers).
  * `maxHeadersLength` **(اختياري)**: أقصى طول إجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقيسًا بوحدات شيفرة UTF-16. القيمة الافتراضية 2000. وعند بلوغ الحد يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * `namespaceURI` **(اختياري)**: سلسلة نصية تمثل [namespace URI](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذر للبث. الافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * `onBrowserBailout` **(اختياري)**: دالة رد نداء يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك المحتوى البديل (fallback) لـ Suspense ليستبدله المتصفح. تستلم كائن `Error` يصف التصيير الخاص بالمتصفح فقط وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser`، فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [شاهد كيفية الإبلاغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * `onError` **(اختياري)**: دالة رد نداء تُستدعى كلما حدث خطأ في الخادم، سواء كان [قابلًا للتعافي](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-outside-the-shell) أم [غير قابل له.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي هذه الدالة `console.error` فقط. إذا استبدلتها من أجل [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToReadableStream#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`. يمكنك أيضًا استخدامها [لتعديل رمز الحالة](/reference/react-dom/server/renderToReadableStream#setting-the-status-code) قبل إصدار الغلاف (shell).
  * `onHeaders` **(اختياري)**: دالة رد نداء تُستدعى عندما يحدد React تلميحات الموارد الخاصة بالمستند، مثل preconnect والتحميل المسبق لأوراق الأنماط والخطوط والصور عالية الأولوية. تستلم نسخة من [`Headers`](https://developer.mozilla.org/en-US/docs/Web/API/Headers) تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، فيمكنك إرسالها كترويسة استجابة HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). يستدعيها React حتى عندما لا توجد تلميحات موارد لإرسالها. والحد الأقصى لمحتوى الترويسات هو `maxHeadersLength`.
  * `progressiveChunkSize` **(اختياري)**: عدد البايتات في الجزء (chunk) الواحد. [اقرأ المزيد عن الأسلوب الافتراضي.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  * `signal` **(اختياري)**: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء التصيير المسبق](#aborting-prerendering) وتصيير الباقي على العميل.

#### القيمة المُرجعة {/*returns*/}

يُرجع `prerender` وعدًا (Promise):
- إذا نجح التصيير، فسيُحلّ الوعد بكائن يحتوي على:
  - `prelude`: [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا البث لإرسال استجابة على أجزاء، أو قراءته كاملًا إلى سلسلة نصية.
  - `postponed`: كائن معتم (opaque) قابل للتسلسل إلى JSON، يمكن تمريره إلى [`resume`](/reference/react-dom/server/resume) إذا لم ينتهِ `prerender`. وإلا فهو `null`، ما يعني أن `prelude` يحتوي على كل المحتوى ولا حاجة إلى الاستئناف.
- إذا فشل التصيير، فسيُرفض الوعد. [استخدم ذلك لإخراج غلاف بديل (fallback shell).](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند التصيير المسبق. يجب أن تكون قيم nonce فريدة لكل طلب، وإذا كنت تستخدمها لتأمين تطبيقك بـ [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فسيكون تضمين قيمة nonce في التصيير المسبق نفسه غير مناسب وغير آمن.

<Note>

### متى يجب أن أستخدم `prerender`؟ {/*when-to-use-prerender*/}

تُستخدم الواجهة الثابتة `prerender` للتوليد الثابت من جانب الخادم (SSG). وعلى عكس `renderToString`، ينتظر `prerender` تحميل كل البيانات قبل أن يُحلّ. وهذا يجعله مناسبًا لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي يلزم جلبها باستخدام Suspense. لبثّ المحتوى أثناء تحميله، استخدم واجهة للتصيير من جانب الخادم (SSR) تدعم البثّ مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `prerender` ثم متابعته لاحقًا بـ `resumeAndPrerender` أو استئنافه بـ `resume` لدعم التصيير المسبق الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### تصيير شجرة React إلى بثّ HTML ثابت {/*rendering-a-react-tree-to-a-stream-of-static-html*/}

استدعِ `prerender` لتصيير شجرة React إلى HTML ثابت في [Readable Web Stream:](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js [[1, 4, "<App />"], [2, 5, "['/main.js']"]]
import { prerender } from 'react-dom/static';

async function handler(request) {
  const {prelude} = await prerender(<App />, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(prelude, {
    headers: { 'content-type': 'text/html' },
  });
}
```

إلى جانب <CodeStep step={1}>المكوّن الجذر</CodeStep>، تحتاج إلى تقديم قائمة بـ <CodeStep step={2}>مسارات `<script>` الأولية (bootstrap)</CodeStep>. يجب أن يُرجع مكوّنك الجذر **المستند كاملًا بما في ذلك الوسم الجذر `<html>`.**

على سبيل المثال، قد يبدو هكذا:

```js [[1, 1, "App"]]
export default function App() {
  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="stylesheet" href="/styles.css"></link>
        <title>My app</title>
      </head>
      <body>
        <Router />
      </body>
    </html>
  );
}
```

سيحقن React [doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) و<CodeStep step={2}>وسوم `<script>` الأولية</CodeStep> في بثّ HTML الناتج:

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

على العميل، يجب أن يتولى سكربتك الأولي [ترطيب (hydrate) المستند `document` كاملًا باستدعاء `hydrateRoot`:](/reference/react-dom/client/hydrateRoot#hydrating-an-entire-document)

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

سيُلحق هذا مستمعي الأحداث بالـ HTML الثابت الذي ولّده الخادم ويجعله تفاعليًا.

<DeepDive>

#### قراءة مسارات ملفات CSS وJS من مخرجات البناء {/*reading-css-and-js-asset-paths-from-the-build-output*/}

غالبًا ما تُضاف قيمة تجزئة (hash) إلى عناوين الأصول النهائية (مثل ملفات JavaScript وCSS) بعد البناء. فبدلًا من `styles.css` قد تحصل على `styles.123456.css`. تضمن إضافة التجزئة إلى أسماء ملفات الأصول الثابتة أن يكون لكل بناء مختلف من الأصل نفسه اسم ملف مختلف. وهذا مفيد لأنه يتيح لك تفعيل التخزين المؤقت طويل الأمد للأصول الثابتة بأمان: فالملف الذي له اسم معين لن يتغير محتواه أبدًا.

لكن إذا لم تعرف عناوين الأصول إلا بعد البناء، فلا سبيل إلى وضعها في الشيفرة المصدرية. فمثلًا، كتابة `"/styles.css"` مباشرةً في JSX كما في السابق لن تنجح. ولإبقائها خارج شيفرتك المصدرية، يمكن لمكوّنك الجذر قراءة أسماء الملفات الفعلية من خريطة تُمرَّر كخاصية (prop):

```js {1,6}
export default function App({ assetMap }) {
  return (
    <html>
      <head>
        <title>My app</title>
        <link rel="stylesheet" href={assetMap['styles.css']}></link>
      </head>
      ...
    </html>
  );
}
```

على الخادم، صيّر `<App assetMap={assetMap} />` ومرّر `assetMap` الذي يحتوي على عناوين الأصول:

```js {1-5,8,9}
// You'd need to get this JSON from your build tooling, e.g. read it from the build output.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

async function handler(request) {
  const {prelude} = await prerender(<App assetMap={assetMap} />, {
    bootstrapScripts: [assetMap['/main.js']]
  });
  return new Response(prelude, {
    headers: { 'content-type': 'text/html' },
  });
}
```

وبما أن خادمك يصيّر الآن `<App assetMap={assetMap} />`، فعليك تصييره بـ `assetMap` على العميل أيضًا لتجنب أخطاء الترطيب (hydration). يمكنك تحويل `assetMap` إلى سلسلة وتمريره إلى العميل هكذا:

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

async function handler(request) {
  const {prelude} = await prerender(<App assetMap={assetMap} />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['/main.js']],
  });
  return new Response(prelude, {
    headers: { 'content-type': 'text/html' },
  });
}
```

في المثال أعلاه، يضيف الخيار `bootstrapScriptContent` وسم `<script>` مضمّنًا إضافيًا يضبط المتغير العام `window.assetMap` على العميل. وهذا يتيح لشيفرة العميل قراءة `assetMap` نفسها:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

يصيّر كل من العميل والخادم `App` بالخاصية `assetMap` نفسها، لذا لا تحدث أخطاء ترطيب.

</DeepDive>

---

### تصيير شجرة React إلى سلسلة HTML ثابتة {/*rendering-a-react-tree-to-a-string-of-static-html*/}

استدعِ `prerender` لتصيير تطبيقك إلى سلسلة HTML ثابتة:

```js
import { prerender } from 'react-dom/static';

async function renderToString() {
  const {prelude} = await prerender(<App />, {
    bootstrapScripts: ['/main.js']
  });

  const reader = prelude.getReader();
  let content = '';
  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      return content;
    }
    content += Buffer.from(value).toString('utf8');
  }
}
```

سينتج هذا مخرجات HTML الأولية غير التفاعلية لمكوّنات React. وعلى العميل ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) من أجل *ترطيب* ذلك الـ HTML الذي ولّده الخادم وجعله تفاعليًا.

---

### انتظار تحميل كل البيانات {/*waiting-for-all-data-to-load*/}

ينتظر `prerender` تحميل كل البيانات قبل أن ينهي توليد HTML الثابت ويُحلّ. فمثلًا، لنأخذ صفحة ملف شخصي تعرض غلافًا وشريطًا جانبيًا فيه أصدقاء وصور وقائمة منشورات:

```js
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Sidebar>
        <Friends />
        <Photos />
      </Sidebar>
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

تخيّل أن `<Posts />` يحتاج إلى تحميل بعض البيانات، وهو ما يستغرق بعض الوقت. من الأفضل أن تنتظر انتهاء المنشورات ليتضمنها الـ HTML. ولتحقيق ذلك يمكنك استخدام Suspense للتعليق على البيانات، وسينتظر `prerender` انتهاء المحتوى المعلّق قبل أن يُحلّ بالـ HTML الثابت.

<Note>

لا يحدث التعليق أثناء التصيير إلا مع البيانات المقروءة من مصدر [يُفعّل حدّ Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل وعد (Promise) يُقرأ باستخدام [`use`](/reference/react/use). لا يكتشف Suspense البيانات المجلوبة داخل تأثير (Effect) أو معالج حدث.

</Note>

---

### إلغاء التصيير المسبق {/*aborting-prerendering*/}

يمكنك إجبار التصيير المسبق على "الاستسلام" بعد مهلة زمنية:

```js {2-5,11}
async function renderToString() {
  const controller = new AbortController();
  setTimeout(() => {
    controller.abort()
  }, 10000);

  try {
    // the prelude will contain all the HTML that was prerendered
    // before the controller aborted.
    const {prelude} = await prerender(<App />, {
      signal: controller.signal,
    });
    //...
```

ستُضمَّن في `prelude` أي حدود Suspense ذات أبناء غير مكتملة بحالتها البديلة (fallback).

يمكن استخدام هذا للتصيير المسبق الجزئي مع [`resume`](/reference/react-dom/server/resume) أو [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender).

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا يبدأ البثّ لديّ إلا بعد تصيير التطبيق بالكامل {/*my-stream-doesnt-start-until-the-entire-app-is-rendered*/}

تنتظر استجابة `prerender` انتهاء تصيير التطبيق بالكامل، بما في ذلك انتظار حلّ جميع حدود Suspense، قبل أن تُحلّ. وهو مصمم للتوليد الثابت للمواقع (SSG) مسبقًا ولا يدعم بثّ المزيد من المحتوى أثناء تحميله.

لبثّ المحتوى أثناء تحميله، استخدم واجهة للتصيير من جانب الخادم تدعم البثّ مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).
