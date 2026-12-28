---
title: prerenderToNodeStream
---

<Intro>

تصيّر `prerenderToNodeStream` شجرة React إلى سلسلة HTML ثابتة باستخدام [تدفق Node.js (Stream).](https://nodejs.org/api/stream.html)

```js
const {prelude, postponed} = await prerenderToNodeStream(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

هذه الواجهة (API) خاصة ببيئة Node.js. أما البيئات التي تدعم [تدفقات الويب (Web Streams)،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات الحافة (edge) الحديثة، فينبغي أن تستخدم [`prerender`](/reference/react-dom/static/prerender) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `prerenderToNodeStream(reactNode, options?)` {/*prerender*/}

استدعِ `prerenderToNodeStream` لتصيير تطبيقك إلى HTML ثابت.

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

على العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML المُنشأ على الخادم تفاعليًا.

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML، مثل عقدة JSX من قبيل `<App />`. يُتوقع أن تمثّل المستند كاملًا، لذا ينبغي أن يصيّر المكوّن App الوسم `<html>`.

* `options` **اختياري**: كائن يحتوي على خيارات التوليد الثابت.
  * `bootstrapScriptContent` **اختياري**: إذا حُدد، توضع هذه السلسلة النصية داخل وسم `<script>` مضمَّن.
  * `bootstrapScripts` **اختياري**: مصفوفة من عناوين URL نصية لوسوم `<script>` التي تُصدَر في الصفحة. استخدمها لتضمين `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل إطلاقًا.
  * `bootstrapModules` **اختياري**: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * `identifierPrefix` **اختياري**: بادئة نصية يستخدمها React للمعرّفات التي تولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة جذور في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تُمرَّر إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * `importMap` **اختياري**: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين `imports` و`scopes`. يصدره React على هيئة وسم `<script type="importmap">` مضمَّن قبل أي سكربتات وحدات، بحيث تستطيع وسوم `<script type="module">` (مثل تلك الناتجة عن `bootstrapModules`) استخدام محددات الوحدات المجردة (bare module specifiers).
  * `maxHeadersLength` **اختياري**: الحد الأقصى للطول الإجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقيسًا بوحدات شيفرة UTF-16. القيمة الافتراضية 2000. وعند بلوغ الحد، يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * `namespaceURI` **اختياري**: سلسلة نصية تمثل [عنوان URI لمساحة الأسماء](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذرية للتدفق. الافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * `onBrowserBailout` **اختياري**: دالة رد نداء يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك محتوى Suspense البديل (fallback) ليستبدله المتصفح. تستقبل `Error` يصف التصيير الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرِّر سبب إلى `browser`، فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * `onError` **اختياري**: دالة رد نداء تُستدعى عند حدوث أي خطأ في الخادم، سواء كان [قابلًا للاسترداد](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-outside-the-shell) أو [غير قابل له.](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. وإذا استبدلتها لـ [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToPipeableStream#logging-crashes-on-the-server) فتأكد من أنك لا تزال تستدعي `console.error`. ويمكنك أيضًا استخدامها لـ [ضبط رمز الحالة](/reference/react-dom/server/renderToPipeableStream#setting-the-status-code) قبل إصدار الهيكل (shell).
  * `onHeaders` **اختياري**: دالة رد نداء تُستدعى عندما يحدد React تلميحات الموارد للمستند، مثل preconnect والتحميل المسبق لأوراق الأنماط والخطوط والصور عالية الأولوية. تستقبل كائنًا فيه الخاصية `Link` التي تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، ليمكنك إرسالها كترويسة استجابة HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). يستدعيها React حتى عندما لا توجد تلميحات موارد لإرسالها. ويُحدّ محتوى الترويسة بالخيار `maxHeadersLength`.
  * `progressiveChunkSize` **اختياري**: عدد البايتات في الجزء الواحد (chunk). [اقرأ المزيد عن الأسلوب الافتراضي.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  * `signal` **اختياري**: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء التصيير المسبق](#aborting-prerendering) وتصيير الباقي على العميل.

#### القيمة المُرجعة {/*returns*/}

تُرجع `prerenderToNodeStream` وعدًا (Promise):
- إذا نجح التصيير، يُحَلّ الوعد بكائن يحتوي على:
  - `prelude`: [تدفق Node.js](https://nodejs.org/api/stream.html) من HTML. يمكنك استخدام هذا التدفق لإرسال الاستجابة على أجزاء، أو قراءة التدفق كاملًا في سلسلة نصية.
  - `postponed`: كائن معتم قابل للتسلسل إلى JSON، يمكن تمريره إلى [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) إذا لم تكتمل `prerenderToNodeStream`. وإلا فهو `null`، ما يدل على أن `prelude` يحتوي على كل المحتوى ولا حاجة إلى الاستئناف.
- إذا فشل التصيير، يُرفض الوعد. [استخدم ذلك لإخراج هيكل بديل (fallback shell).](/reference/react-dom/server/renderToPipeableStream#recovering-from-errors-inside-the-shell)

#### محاذير {/*caveats*/}

الخيار `nonce` غير متاح عند التصيير المسبق. يجب أن تكون قيم nonce فريدة لكل طلب، وإذا كنت تستخدمها لتأمين تطبيقك عبر [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) فمن غير المناسب ولا الآمن تضمين قيمة nonce في التصيير المسبق نفسه.

<Note>

### متى أستخدم `prerenderToNodeStream`؟ {/*when-to-use-prerender*/}

تُستخدم الواجهة الثابتة `prerenderToNodeStream` للتوليد الثابت من جهة الخادم (SSG). وعلى عكس `renderToString`، تنتظر `prerenderToNodeStream` تحميل جميع البيانات قبل أن تُحَلّ. وهذا يجعلها مناسبة لتوليد HTML ثابت لصفحة كاملة، بما في ذلك البيانات التي تُجلب باستخدام Suspense. ولبثّ المحتوى أثناء تحميله، استخدم واجهة تصيير من جهة الخادم (SSR) بالبث مثل [renderToReadableStream](/reference/react-dom/server/renderToReadableStream).

يمكن إلغاء `prerenderToNodeStream` ثم استئنافها لاحقًا عبر `resumeToPipeableStream` لدعم التصيير المسبق الجزئي.

</Note>

---

## الاستخدام {/*usage*/}

### تصيير شجرة React إلى تدفق HTML ثابت {/*rendering-a-react-tree-to-a-stream-of-static-html*/}

استدعِ `prerenderToNodeStream` لتصيير شجرة React إلى HTML ثابت داخل [تدفق Node.js](https://nodejs.org/api/stream.html):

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

إلى جانب <CodeStep step={1}>المكوّن الجذر</CodeStep>، عليك تقديم قائمة بـ <CodeStep step={2}>مسارات وسوم `<script>` التمهيدية</CodeStep>. ينبغي أن يُرجع مكوّنك الجذر **المستند كاملًا بما في ذلك الوسم الجذر `<html>`.**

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

سيحقن React [الإعلان doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) و<CodeStep step={2}>وسوم `<script>` التمهيدية</CodeStep> في تدفق HTML الناتج:

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

على العميل، ينبغي أن يقوم سكربتك التمهيدي بـ [ترطيب (hydrate) المستند `document` كاملًا باستدعاء `hydrateRoot`:](/reference/react-dom/client/hydrateRoot#hydrating-an-entire-document)

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

سيربط هذا مستمعي الأحداث بـ HTML الثابت المُنشأ على الخادم ويجعله تفاعليًا.

<DeepDive>

#### قراءة مسارات أصول CSS وJS من مخرجات البناء {/*reading-css-and-js-asset-paths-from-the-build-output*/}

غالبًا ما تُضاف قيمة تجزئة (hash) إلى عناوين الأصول النهائية (مثل ملفات JavaScript وCSS) بعد البناء. فبدلًا من `styles.css` قد تحصل على `styles.123456.css`. تضمن إضافة التجزئة إلى أسماء ملفات الأصول الثابتة أن يكون لكل بناء مختلف من الأصل نفسه اسم ملف مختلف. وهذا مفيد لأنه يتيح لك تفعيل التخزين المؤقت طويل الأمد للأصول الثابتة بأمان: فالملف الذي يحمل اسمًا معينًا لن يتغير محتواه أبدًا.

لكن إذا كنت لا تعرف عناوين الأصول إلا بعد البناء، فلا سبيل إلى وضعها في الشيفرة المصدرية. فمثلًا، كتابة `"/styles.css"` مباشرةً في JSX كما فعلنا سابقًا لن تنجح. ولإبقائها خارج شيفرتك المصدرية، يمكن لمكوّنك الجذر قراءة أسماء الملفات الحقيقية من خريطة تُمرَّر كخاصية:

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

app.use('/', async (request, response) => {
  const { prelude } = await prerenderToNodeStream(<App />, {
    bootstrapScripts: [assetMap['/main.js']]
  });

  response.setHeader('Content-Type', 'text/html');
  prelude.pipe(response);
});
```

وبما أن خادمك يصيّر الآن `<App assetMap={assetMap} />`، فعليك تصييره مع `assetMap` على العميل أيضًا لتجنب أخطاء الترطيب. يمكنك تحويل `assetMap` إلى سلسلة وتمريره إلى العميل هكذا:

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

في المثال أعلاه، يضيف الخيار `bootstrapScriptContent` وسم `<script>` مضمَّنًا إضافيًا يضبط المتغير العام `window.assetMap` على العميل. وهذا يتيح لشيفرة العميل قراءة `assetMap` نفسه:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

يصيّر كل من العميل والخادم `App` بالخاصية `assetMap` نفسها، لذا لا تظهر أخطاء ترطيب.

</DeepDive>

---

### تصيير شجرة React إلى سلسلة HTML ثابتة {/*rendering-a-react-tree-to-a-string-of-static-html*/}

استدعِ `prerenderToNodeStream` لتصيير تطبيقك إلى سلسلة HTML ثابتة:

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

سيُنتج هذا مخرجات HTML الأولية غير التفاعلية لمكوّنات React. وعلى العميل، ستحتاج إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لـ*ترطيب* HTML المُنشأ على الخادم وجعله تفاعليًا.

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

تخيّل أن `<Posts />` يحتاج إلى تحميل بعض البيانات، وهذا يستغرق وقتًا. من الأفضل أن تنتظر اكتمال المنشورات ليشملها HTML. ولتحقيق ذلك، يمكنك استخدام Suspense لتعليق التصيير إلى أن تتوفر البيانات، وستنتظر `prerenderToNodeStream` اكتمال المحتوى المعلَّق قبل أن تُحَلّ إلى HTML الثابت.

<Note>

لا يُعلَّق التصيير إلا عند قراءة بيانات من مصدر [يفعّل حدّ Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل وعد يُقرأ عبر [`use`](/reference/react/use). ولا يكتشف Suspense البيانات المجلوبة داخل تأثير (Effect) أو معالج حدث.

</Note>

---

### إلغاء التصيير المسبق {/*aborting-prerendering*/}

يمكنك إجبار التصيير المسبق على «الاستسلام» بعد مهلة زمنية:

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

ستُضمَّن أي حدود Suspense ذات أبناء غير مكتملين في `prelude` بحالة المحتوى البديل (fallback).

ويمكن استخدام هذا للتصيير المسبق الجزئي مع [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) أو [`resumeAndPrerenderToNodeStream`](/reference/react-dom/static/resumeAndPrerenderToNodeStream).

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا يبدأ التدفق عندي إلا بعد تصيير التطبيق بالكامل {/*my-stream-doesnt-start-until-the-entire-app-is-rendered*/}

تنتظر استجابة `prerenderToNodeStream` حتى ينتهي تصيير التطبيق بالكامل، بما في ذلك انتظار حل جميع حدود Suspense، قبل أن تُحَلّ. وقد صُمّمت للتوليد الثابت للمواقع (SSG) مسبقًا، ولا تدعم بثّ مزيد من المحتوى أثناء تحميله.

ولبثّ المحتوى أثناء تحميله، استخدم واجهة تصيير على الخادم بالبث مثل [renderToPipeableStream](/reference/react-dom/server/renderToPipeableStream).
