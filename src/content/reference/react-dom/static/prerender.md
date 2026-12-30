---
title: prerender
---

<Intro>

يعمل `prerender` render لشجرة React (tree) إلى سلسلة نصية (string) HTML ثابتة باستخدام [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API).

```js
const {prelude, postponed} = await prerender(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

يعتمد هذا الـ API على [Web Streams.](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) في Node.js، استخدم [`prerenderToNodeStream`](/reference/react-dom/static/prerenderToNodeStream) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `prerender(reactNode, options?)` {/*prerender*/}

استدعِ `prerender` لعمل render لتطبيقك إلى HTML ثابت.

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

على العميل (client)، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل الـ HTML الذي ولّده الخادم (server) تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React تريد عمل render لها إلى HTML. على سبيل المثال، عقدة JSX مثل `<App />`. يُتوقع أن تمثل المستند بالكامل، لذا يجب أن يعرض الـ component App الوسم `<html>`.

* `options` **(اختياري)**: كائن (object) يحتوي على خيارات التوليد الثابت.
  * `bootstrapScriptContent` **(اختياري)**: إذا حُدّدت، فستوضع هذه السلسلة النصية (string) في وسم `<script>` مضمّن (inline).
  * `bootstrapScripts` **(اختياري)**: مصفوفة (array) من عناوين URL نصية لوسوم `<script>` التي ستُصدَر في الصفحة. استخدمها لتضمين الـ `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل (client) إطلاقًا.
  * `bootstrapModules` **(اختياري)**: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * `identifierPrefix` **(اختياري)**: بادئة نصية يستخدمها React للمعرّفات التي يولّدها [`useId`.](/reference/react/useId) مفيدة لتجنب التعارض عند استخدام عدة roots في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تُمرَّر إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * `importMap` **(اختياري)**: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين (property) `imports` و `scopes`. يصدره React على هيئة وسم `<script type="importmap">` مضمّن قبل أي سكربتات من نوع module، حتى تتمكن وسوم `<script type="module">` (مثل تلك الناتجة عن `bootstrapModules`) من استخدام محدِّدات الـ modules المجردة (bare module specifiers).
  * `maxHeadersLength` **(اختياري)**: أقصى طول إجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقيسًا بوحدات شيفرة UTF-16. القيمة الافتراضية 2000. وعند بلوغ الحد يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * `namespaceURI` **(اختياري)**: سلسلة نصية تمثل [namespace URI](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذر للـ stream. الافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * `onBrowserBailout` **(اختياري)**: callback يستدعيه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يستلم كائن `Error` يصف الـ render الخاص بالمتصفح فقط وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser`، فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [شاهد كيفية الإبلاغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * `onError` **(اختياري)**: callback يُنفَّذ كلما حدث خطأ في الخادم (server)، سواء كان [قابلًا للتعافي](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-outside-the-shell) أم [غير قابل له.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell) افتراضيًا يستدعي `console.error` فقط. إذا استبدلته من أجل [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToReadableStream#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`. يمكنك أيضًا استخدامه [لتعديل رمز الحالة](/reference/react-dom/server/renderToReadableStream#setting-the-status-code) قبل إصدار الـ shell.
  * `onHeaders` **(اختياري)**: callback يُنفَّذ عندما يحدد React تلميحات الموارد الخاصة بالمستند، مثل preconnect والتحميل المسبق لأوراق الأنماط والخطوط والصور عالية الأولوية. يستلم نسخة من [`Headers`](https://developer.mozilla.org/en-US/docs/Web/API/Headers) تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، فيمكنك إرسالها كترويسة استجابة (response) HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). يستدعيه React حتى عندما لا توجد تلميحات موارد لإرسالها. والحد الأقصى لمحتوى الترويسات هو `maxHeadersLength`.
  * `progressiveChunkSize` **(اختياري)**: عدد البايتات في الجزء (chunk) الواحد. [اقرأ المزيد عن الأسلوب الافتراضي.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  * `signal` **(اختياري)**: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء الـ prerendering](#aborting-prerendering) وعمل render للباقي على العميل.

#### القيمة المُرجعة {/*returns*/}

يُرجع `prerender` Promise:
- إذا نجح الـ render، فسيُحلّ الـ Promise بكائن (object) يحتوي على:
  - `prelude`: [Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) من HTML. يمكنك استخدام هذا الـ stream لإرسال استجابة (response) على أجزاء، أو قراءته كاملًا إلى سلسلة نصية (string).
  - `postponed`: كائن معتم (opaque) serializable إلى JSON، يمكن تمريره إلى [`resume`](/reference/react-dom/server/resume) إذا لم ينتهِ `prerender`. وإلا فهو `null`، ما يعني أن `prelude` يحتوي على كل المحتوى ولا حاجة إلى الاستئناف.
- إذا فشل الـ render، فسيُرفض الـ Promise. [استخدم ذلك لإخراج fallback shell.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند عمل prerender. يجب أن تكون قيم nonce فريدة لكل طلب (request)، وإذا كنت تستخدمها لتأمين تطبيقك بـ [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فسيكون تضمين قيمة nonce في الـ prerender نفسه غير مناسب وغير آمن.

<Note>

### متى يجب أن أستخدم `prerender`؟ {/*when-to-use-prerender*/}

يُستخدم الـ API الثابت `prerender` لتنفيذ SSG، أي التوليد الثابت من جانب الخادم (server). وعلى عكس `renderToString`، ينتظر `prerender` تحميل كل البيانات قبل أن يُحلّ. وهذا يجعله مناسبًا لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي يلزم جلبها باستخدام Suspense. لعمل stream للمحتوى أثناء تحميله، استخدم أحد الـ APIs الخاصة بالـ SSR مع الـ streaming مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `prerender` ثم متابعته لاحقًا بـ `resumeAndPrerender` أو استئنافه بـ `resume` لدعم الـ prerendering الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### عمل render لشجرة React إلى stream من HTML ثابت {/*rendering-a-react-tree-to-a-stream-of-static-html*/}

استدعِ `prerender` لعمل render لشجرة React (tree) إلى HTML ثابت في [Readable Web Stream:](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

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

إلى جانب <CodeStep step={1}>الـ root component</CodeStep>، تحتاج إلى تقديم قائمة بـ <CodeStep step={2}>مسارات `<script>` الأولية (bootstrap)</CodeStep>. يجب أن يُرجع الـ root component لديك **المستند كاملًا بما في ذلك الوسم الجذر `<html>`.**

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

سيحقن React [doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) و<CodeStep step={2}>وسوم `<script>` الأولية</CodeStep> في الـ stream الناتج من HTML:

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

على العميل (client)، يجب أن يعمل سكربتك الأولي hydrate [للمستند `document` كاملًا باستدعاء `hydrateRoot`:](/reference/react-dom/client/hydrateRoot#hydrating-an-entire-document)

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

سيُلحق هذا مستمعي (listener) الأحداث (event) بالـ HTML الثابت الذي ولّده الخادم (server) ويجعله تفاعليًا.

<DeepDive>

#### قراءة مسارات ملفات CSS وJS من مخرجات البناء {/*reading-css-and-js-asset-paths-from-the-build-output*/}

غالبًا ما تُضاف قيمة تجزئة (hash) إلى عناوين الأصول النهائية (مثل ملفات JavaScript وCSS) بعد البناء. فبدلًا من `styles.css` قد تحصل على `styles.123456.css`. تضمن إضافة التجزئة إلى أسماء ملفات الأصول الثابتة أن يكون لكل بناء مختلف من الأصل نفسه اسم ملف مختلف. وهذا مفيد لأنه يتيح لك تفعيل الـ caching طويل الأمد للأصول الثابتة بأمان: فالملف الذي له اسم معين لن يتغير محتواه أبدًا.

لكن إذا لم تعرف عناوين الأصول إلا بعد البناء، فلا سبيل إلى وضعها في الشيفرة المصدرية. فمثلًا، كتابة `"/styles.css"` مباشرةً في JSX كما في السابق لن تنجح. ولإبقائها خارج شيفرتك المصدرية، يمكن للـ root component لديك قراءة أسماء الملفات الفعلية من خريطة تُمرَّر كـ prop:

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

على الخادم (server)، اعمل render لـ `<App assetMap={assetMap} />` ومرّر `assetMap` الذي يحتوي على عناوين الأصول:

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

وبما أن الخادم لديك يعمل الآن render لـ `<App assetMap={assetMap} />`، فعليك عمل render له بـ `assetMap` على العميل (client) أيضًا لتجنب أخطاء الـ hydration. يمكنك عمل serialization لـ `assetMap` وتمريره إلى العميل هكذا:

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

في المثال أعلاه، يضيف الخيار `bootstrapScriptContent` وسم `<script>` مضمّنًا (inline) إضافيًا يضبط المتغير (variable) العام `window.assetMap` على العميل. وهذا يتيح لشيفرة العميل قراءة `assetMap` نفسها:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

يعمل كل من العميل والخادم render لـ `App` بالـ prop `assetMap` نفسه، لذا لا تحدث أخطاء hydration.

</DeepDive>

---

### عمل render لشجرة React إلى سلسلة HTML ثابتة {/*rendering-a-react-tree-to-a-string-of-static-html*/}

استدعِ `prerender` لعمل render لتطبيقك إلى سلسلة نصية (string) HTML ثابتة:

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

سينتج هذا مخرجات HTML الأولية غير التفاعلية للـ components في React. وعلى العميل (client) ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) من أجل عمل *hydrate* لذلك الـ HTML الذي ولّده الخادم (server) وجعله تفاعليًا.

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

تخيّل أن `<Posts />` يحتاج إلى تحميل بعض البيانات، وهو ما يستغرق بعض الوقت. من الأفضل أن تنتظر انتهاء المنشورات ليتضمنها الـ HTML. ولتحقيق ذلك يمكنك استخدام Suspense لعمل suspend على البيانات، وسينتظر `prerender` انتهاء المحتوى الذي يعمل suspend قبل أن يُحلّ بالـ HTML الثابت.

<Note>

لا يحدث الـ suspend أثناء الـ render إلا مع البيانات المقروءة من مصدر [يُفعّل حدّ Suspense (Suspense boundary)](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل Promise يُقرأ باستخدام [`use`](/reference/react/use). لا يكتشف Suspense البيانات المجلوبة داخل Effect أو معالج الحدث (event handler).

</Note>

---

### إلغاء الـ prerendering {/*aborting-prerendering*/}

يمكنك إجبار الـ prerender على "الاستسلام" بعد مهلة زمنية:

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

ستُضمَّن في `prelude` أي حدود Suspense (Suspense boundary) ذات أبناء (child) غير مكتملة بحالة (state) الـ fallback.

يمكن استخدام هذا للـ prerendering الجزئي مع [`resume`](/reference/react-dom/server/resume) أو [`resumeAndPrerender`](/reference/react-dom/static/resumeAndPrerender).

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا يبدأ الـ stream لديّ إلا بعد عمل render للتطبيق بالكامل {/*my-stream-doesnt-start-until-the-entire-app-is-rendered*/}

تنتظر استجابة (response) `prerender` انتهاء الـ render للتطبيق بالكامل، بما في ذلك انتظار حلّ جميع حدود Suspense (Suspense boundary)، قبل أن تُحلّ. وهو مصمم لتوليد المواقع الثابتة (SSG) مسبقًا ولا يدعم عمل stream للمزيد من المحتوى أثناء تحميله.

لعمل stream للمحتوى أثناء تحميله، استخدم API للـ server rendering يدعم الـ streaming مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).
