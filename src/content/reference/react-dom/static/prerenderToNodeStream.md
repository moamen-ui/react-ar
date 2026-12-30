---
title: prerenderToNodeStream
---

<Intro>

تعمل `prerenderToNodeStream` render لشجرة React (tree) إلى سلسلة نصية (string) HTML ثابتة باستخدام [Node.js Stream.](https://nodejs.org/api/stream.html)

```js
const {prelude, postponed} = await prerenderToNodeStream(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

هذا الـ API خاص ببيئة Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات التشغيل (runtime) الحديثة على الحافة (edge)، فينبغي أن تستخدم [`prerender`](/reference/react-dom/static/prerender) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `prerenderToNodeStream(reactNode, options?)` {/*prerender*/}

استدعِ `prerenderToNodeStream` لعمل render لتطبيقك إلى HTML ثابت.

```js
import { prerenderToNodeStream } from 'react-dom/static';

// The route handler syntax depends on your backend framework
app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js'],
  });

  response.setHeader('Content-Type', 'text/plain');
  prelude.pipe(response);
});
```

على العميل (client)، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML المُنشأ على الخادم (server) تفاعليًا.

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React تريد عمل render لها إلى HTML، مثل عقدة JSX من قبيل `<App />`. يُتوقع أن تمثّل المستند كاملًا، لذا ينبغي أن يعرض الـ component App الوسم `<html>`.

* `options` **اختياري**: كائن (object) يحتوي على خيارات التوليد الثابت.
  * `bootstrapScriptContent` **اختياري**: إذا حُدد، توضع هذه السلسلة النصية (string) داخل وسم `<script>` مضمَّن (inline).
  * `bootstrapScripts` **اختياري**: مصفوفة (array) من عناوين URL نصية لوسوم `<script>` التي تُصدَر في الصفحة. استخدمها لتضمين `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل (client) إطلاقًا.
  * `bootstrapModules` **اختياري**: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * `identifierPrefix` **اختياري**: بادئة نصية يستخدمها React للمعرّفات التي تولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة roots في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تُمرَّر إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * `importMap` **اختياري**: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين (property) `imports` و`scopes`. يصدره React على هيئة وسم `<script type="importmap">` مضمَّن قبل أي سكربتات من نوع module، بحيث تستطيع وسوم `<script type="module">` (مثل تلك الناتجة عن `bootstrapModules`) استخدام محددات الـ modules المجردة (bare module specifiers).
  * `maxHeadersLength` **اختياري**: الحد الأقصى للطول الإجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقيسًا بوحدات شيفرة UTF-16. القيمة الافتراضية 2000. وعند بلوغ الحد، يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * `namespaceURI` **اختياري**: سلسلة نصية تمثل [عنوان URI لمساحة الأسماء](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذرية للـ stream. الافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * `onBrowserBailout` **اختياري**: callback يستدعيه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يستقبل `Error` يصف الـ render الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرِّر سبب إلى `browser`، فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * `onError` **اختياري**: callback يُنفَّذ عند حدوث أي خطأ في الخادم (server)، سواء كان [قابلًا للاسترداد](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-outside-the-shell) أو [غير قابل له.](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-inside-the-shell) افتراضيًا يستدعي `console.error` فقط. وإذا استبدلته لـ [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToPipeableStream#logging-crashes-on-the-server) فتأكد من أنك لا تزال تستدعي `console.error`. ويمكنك أيضًا استخدامه لـ [ضبط رمز الحالة](/reference/react-dom/server/renderToPipeableStream#setting-the-status-code) قبل إصدار الـ shell.
  * `onHeaders` **اختياري**: callback يُنفَّذ عندما يحدد React تلميحات الموارد للمستند، مثل preconnect والتحميل المسبق لأوراق الأنماط والخطوط والصور عالية الأولوية. يستقبل كائنًا فيه الخاصية `Link` التي تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، فيمكنك إرسالها كترويسة استجابة (response) HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). يستدعيه React حتى عندما لا توجد تلميحات موارد لإرسالها. ويُحدّ محتوى الترويسة بالخيار `maxHeadersLength`.
  * `progressiveChunkSize` **اختياري**: عدد البايتات في الجزء الواحد (chunk). [اقرأ المزيد عن الأسلوب الافتراضي.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  * `signal` **اختياري**: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء الـ prerendering](#aborting-prerendering) وعمل render للباقي على العميل.

#### القيمة المُرجعة {/*returns*/}

تُرجع `prerenderToNodeStream` Promise:
- إذا نجح الـ render، يُحَلّ الـ Promise بكائن (object) يحتوي على:
  - `prelude`: [Node.js Stream](https://nodejs.org/api/stream.html) من HTML. يمكنك استخدام هذا الـ stream لإرسال الاستجابة (response) على أجزاء، أو قراءة الـ stream كاملًا في سلسلة نصية (string).
  - `postponed`: كائن معتم (opaque) serializable إلى JSON، يمكن تمريره إلى [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) إذا لم تكتمل `prerenderToNodeStream`. وإلا فهو `null`، ما يدل على أن `prelude` يحتوي على كل المحتوى ولا حاجة إلى الاستئناف.
- إذا فشل الـ render، يُرفض الـ Promise. [استخدم ذلك لإخراج fallback shell.](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند عمل prerender. يجب أن تكون قيم nonce فريدة لكل طلب (request)، وإذا كنت تستخدمها لتأمين تطبيقك عبر [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فمن غير المناسب ولا الآمن تضمين قيمة nonce في الـ prerender نفسه.

<Note>

### متى أستخدم `prerenderToNodeStream`؟ {/*when-to-use-prerender*/}

يُستخدم الـ API الثابت `prerenderToNodeStream` لتنفيذ SSG، أي التوليد الثابت من جهة الخادم (server). وعلى عكس `renderToString`، تنتظر `prerenderToNodeStream` تحميل جميع البيانات قبل أن تُحَلّ. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولعمل stream للمحتوى أثناء تحميله، استخدم أحد الـ APIs الخاصة بالـ SSR مع الـ streaming مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `prerenderToNodeStream` ثم استئنافها لاحقًا عبر `resumeToPipeableStream` لدعم الـ prerendering الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### عمل render لشجرة React إلى stream من HTML ثابت {/*rendering-a-react-tree-to-a-stream-of-static-html*/}

استدعِ `prerenderToNodeStream` لعمل render لشجرة React (tree) إلى HTML ثابت داخل [Node.js Stream](https://nodejs.org/api/stream.html):

```js [[1, 5, "<App />"], [2, 6, "['/main.js']"]]
import { prerenderToNodeStream } from 'react-dom/static';

// The route handler syntax depends on your backend framework
app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js'],
  });

  response.setHeader('Content-Type', 'text/plain');
  prelude.pipe(response);
});
```

إلى جانب <CodeStep step={1}>الـ root component</CodeStep>، عليك تقديم قائمة بـ <CodeStep step={2}>مسارات وسوم `<script>` التمهيدية</CodeStep>. ينبغي أن يُرجع الـ root component لديك **المستند كاملًا بما في ذلك الوسم الجذر `<html>`.**

فمثلًا، قد يبدو هكذا:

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

سيحقن React [الإعلان doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) و<CodeStep step={2}>وسوم `<script>` التمهيدية</CodeStep> في الـ stream الناتج من HTML:

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

على العميل (client)، ينبغي أن يعمل سكربتك التمهيدي hydrate [للمستند `document` كاملًا باستدعاء `hydrateRoot`:](/reference/react-dom/client/hydrateRoot#hydrating-an-entire-document)

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

سيربط هذا مستمعي (listener) الأحداث (event) بـ HTML الثابت المُنشأ على الخادم (server) ويجعله تفاعليًا.

<DeepDive>

#### قراءة مسارات أصول CSS وJS من مخرجات البناء {/*reading-css-and-js-asset-paths-from-the-build-output*/}

غالبًا ما تُضاف قيمة تجزئة (hash) إلى عناوين الأصول النهائية (مثل ملفات JavaScript وCSS) بعد البناء. فبدلًا من `styles.css` قد تحصل على `styles.123456.css`. تضمن إضافة التجزئة إلى أسماء ملفات الأصول الثابتة أن يكون لكل بناء مختلف من الأصل نفسه اسم ملف مختلف. وهذا مفيد لأنه يتيح لك تفعيل الـ caching طويل الأمد للأصول الثابتة بأمان: فالملف الذي يحمل اسمًا معينًا لن يتغير محتواه أبدًا.

لكن إذا كنت لا تعرف عناوين الأصول إلا بعد البناء، فلا سبيل إلى وضعها في الشيفرة المصدرية. فمثلًا، كتابة `"/styles.css"` مباشرةً في JSX كما فعلنا سابقًا لن تنجح. ولإبقائها خارج شيفرتك المصدرية، يمكن للـ root component لديك قراءة أسماء الملفات الحقيقية من خريطة تُمرَّر كـ prop:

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

app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: [assetMap['/main.js']]
  });

  response.setHeader('Content-Type', 'text/html');
  prelude.pipe(response);
});
```

وبما أن الخادم لديك يعمل الآن render لـ `<App assetMap={assetMap} />`، فعليك عمل render له مع `assetMap` على العميل (client) أيضًا لتجنب أخطاء الـ hydration. يمكنك عمل serialization لـ `assetMap` وتمريره إلى العميل هكذا:

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['/main.js']],
  });

  response.setHeader('Content-Type', 'text/html');
  prelude.pipe(response);
});
```

في المثال أعلاه، يضيف الخيار `bootstrapScriptContent` وسم `<script>` مضمَّنًا (inline) إضافيًا يضبط المتغير (variable) العام `window.assetMap` على العميل. وهذا يتيح لشيفرة العميل قراءة `assetMap` نفسه:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

يعمل كل من العميل والخادم render لـ `App` بالـ prop `assetMap` نفسه، لذا لا تظهر أخطاء hydration.

</DeepDive>

---

### عمل render لشجرة React إلى سلسلة HTML ثابتة {/*rendering-a-react-tree-to-a-string-of-static-html*/}

استدعِ `prerenderToNodeStream` لعمل render لتطبيقك إلى سلسلة نصية (string) HTML ثابتة:

```js
import { prerenderToNodeStream } from 'react-dom/static';

async function renderToString() {
  const {prelude} = await prerenderToNodeStream(<App />, {
    bootstrapScripts: ['/main.js']
  });

  return new Promise((resolve, reject) => {
    let data = '';
    prelude.on('data', chunk => {
      data += chunk;
    });
    prelude.on('end', () => resolve(data));
    prelude.on('error', reject);
  });
}
```

سيُنتج هذا مخرجات HTML الأولية غير التفاعلية للـ components في React. وعلى العميل (client)، ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لعمل *hydrate* لـ HTML المُنشأ على الخادم (server) وجعله تفاعليًا.

---

### انتظار تحميل جميع البيانات {/*waiting-for-all-data-to-load*/}

تنتظر `prerenderToNodeStream` تحميل جميع البيانات قبل أن تنهي توليد HTML الثابت وتُحَلّ. فمثلًا، لنفترض صفحة ملف شخصي تعرض غلافًا وشريطًا جانبيًا فيه الأصدقاء والصور، وقائمة منشورات:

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

تخيّل أن `<Posts />` يحتاج إلى تحميل بعض البيانات، وهذا يستغرق وقتًا. من الأفضل أن تنتظر اكتمال المنشورات ليشملها HTML. ولتحقيق ذلك، يمكنك استخدام Suspense لعمل suspend إلى أن تتوفر البيانات، وستنتظر `prerenderToNodeStream` اكتمال المحتوى الذي يعمل suspend قبل أن تُحَلّ إلى HTML الثابت.

<Note>

لا يحدث الـ suspend إلا عند قراءة بيانات من مصدر [يفعّل حدّ Suspense (Suspense boundary)](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل Promise يُقرأ عبر [`use`](/reference/react/use). ولا يكتشف Suspense البيانات المجلوبة داخل Effect أو معالج الحدث (event handler).

</Note>

---

### إلغاء الـ prerendering {/*aborting-prerendering*/}

يمكنك إجبار الـ prerender على «الاستسلام» بعد مهلة زمنية:

```js {2-5,11}
async function renderToString() {
  const controller = new AbortController();
  setTimeout(() => {
    controller.abort()
  }, 10000);

  try {
    // the prelude will contain all the HTML that was prerendered
    // before the controller aborted.
    const {prelude} = await prerenderToNodeStream(<App />, {
      signal: controller.signal,
    });
    //...
```

ستُضمَّن أي حدود Suspense (Suspense boundary) ذات أبناء (child) غير مكتملين في `prelude` بحالة (state) الـ fallback.

ويمكن استخدام هذا للـ prerendering الجزئي مع [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) أو [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream).

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا يبدأ الـ stream عندي إلا بعد عمل render للتطبيق بالكامل {/*my-stream-doesnt-start-until-the-entire-app-is-rendered*/}

تنتظر استجابة (response) `prerenderToNodeStream` حتى ينتهي الـ render للتطبيق بالكامل، بما في ذلك انتظار حل جميع حدود Suspense (Suspense boundary)، قبل أن تُحَلّ. وقد صُمّمت لتوليد المواقع الثابتة (SSG) مسبقًا، ولا تدعم عمل stream لمزيد من المحتوى أثناء تحميله.

ولعمل stream للمحتوى أثناء تحميله، استخدم API للـ server rendering يدعم الـ streaming مثل [renderToPipeableStream](/reference/react-dom/server/renderToPipeableStream).
