---
title: renderToReadableStream
---

<Intro>

تصيّر `renderToReadableStream` شجرة React إلى [تدفق ويب قابل للقراءة (Readable Web Stream).](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js
const stream = await renderToReadableStream(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

تعتمد هذه الواجهة (API) على [تدفقات الويب (Web Streams).](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) وفي Node.js استخدم [`renderToPipeableStream`](/reference/react-dom/server/renderToPipeableStream) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `renderToReadableStream(reactNode, options?)` {/*rendertoreadablestream*/}

استدعِ `renderToReadableStream` لتصيير شجرة React على هيئة HTML داخل [تدفق ويب قابل للقراءة.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js
import { renderToReadableStream } from 'react-dom/server';

async function handler(request) {
  const stream = await renderToReadableStream(<App />, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
```

على العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML المُنشأ على الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML، مثل عنصر JSX من قبيل `<App />`. يُتوقع أن تمثّل المستند كاملًا، لذا ينبغي أن يصيّر المكوّن `App` الوسم `<html>`.

* `options` **اختياري**: كائن يحتوي على خيارات البثّ.
  * `bootstrapScriptContent` **اختياري**: إذا حُدد، توضع هذه السلسلة النصية داخل وسم `<script>` مضمَّن.
  * `bootstrapScripts` **اختياري**: مصفوفة من عناوين URL نصية لوسوم `<script>` التي تُصدَر في الصفحة. استخدمها لتضمين `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل إطلاقًا.
  * `bootstrapModules` **اختياري**: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * `formState` **اختياري**: حالة النموذج الناتجة عن إرسال نموذج عولج بواسطة [دالة خادم (Server Function)](/reference/rsc/server-functions). إذا صُيّرت الصفحة استجابةً لإرسال نموذج يستخدم [`useActionState`](/reference/react/useActionState) مع `permalink`، فمرّر حالة النموذج الناتجة ليضمّنها React في HTML من أجل الترطيب (hydration). يجب تمرير القيمة نفسها إلى [`hydrateRoot`](/reference/react-dom/client/hydrateRoot#parameters) على العميل. وعادةً يتولى إطار العمل تمريرها.
  * `identifierPrefix` **اختياري**: بادئة نصية يستخدمها React للمعرّفات التي تولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة جذور في الصفحة نفسها. يجب أن تكون البادئة نفسها التي تُمرَّر إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * `importMap` **اختياري**: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين `imports` و`scopes`. يصدره React على هيئة وسم `<script type="importmap">` مضمَّن قبل أي سكربتات وحدات، بحيث تستطيع وسوم `<script type="module">` (مثل تلك الناتجة عن `bootstrapModules`) استخدام محددات الوحدات المجردة (bare module specifiers). <CanaryBadge /> وعند ضبط `nonce`، يُطبَّق أيضًا على سكربت import map.
  * `maxHeadersLength` **اختياري**: الحد الأقصى للطول الإجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقيسًا بوحدات شيفرة UTF-16. القيمة الافتراضية 2000. وعند بلوغ الحد، يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * `namespaceURI` **اختياري**: سلسلة نصية تمثل [عنوان URI لمساحة الأسماء](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذرية للتدفق. الافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * `nonce` **اختياري**: سلسلة [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) للسماح بالسكربتات وفق [`script-src` في Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src). ولاستخدام قيم nonce مختلفة للسكربتات والأنماط، مرّر كائنًا فيه الخاصيتان `script` و`style` بدلًا من ذلك.
  * `onBrowserBailout` **اختياري**: دالة استدعاء (callback) يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك محتوى Suspense البديل (fallback) ليستبدله المتصفح. تستقبل `Error` يصف التصيير الذي يجري في المتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرِّر سبب إلى `browser`، فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن التصيير في المتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * `onError` **اختياري**: دالة استدعاء تُستدعى عند حدوث أي خطأ في الخادم، سواء كان [قابلًا للتعافي منه](#recovering-from-errors-outside-the-shell) أو [غير قابل لذلك.](#recovering-from-errors-inside-the-shell) افتراضيًا تستدعي `console.error` فقط. وإذا استبدلتها لـ [تسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك لا تزال تستدعي `console.error`. ويمكنك أيضًا استخدامها لـ [ضبط رمز الحالة](#setting-the-status-code) قبل إصدار الهيكل (shell).
  * `onHeaders` **اختياري**: دالة استدعاء تُستدعى عندما يحدد React تلميحات الموارد للمستند، مثل preconnect والتحميل المسبق لأوراق الأنماط والخطوط والصور عالية الأولوية. تستقبل نسخة من [`Headers`](https://developer.mozilla.org/en-US/docs/Web/API/Headers) تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، ليمكنك إرسالها كترويسة استجابة HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). يستدعيها React حتى عندما لا توجد تلميحات موارد لإرسالها. ويُحدّ محتوى الترويسة بالخيار `maxHeadersLength`.
  * `progressiveChunkSize` **اختياري**: عدد البايتات في الجزء الواحد (chunk). [اقرأ المزيد عن الأسلوب الافتراضي.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)
  * `signal` **اختياري**: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء التصيير على الخادم](#aborting-server-rendering) وتصيير الباقي على العميل.


#### القيمة المُرجعة {/*returns*/}

تُرجع `renderToReadableStream` وعدًا (Promise):

- إذا نجح تصيير [الهيكل (shell)](#specifying-what-goes-into-the-shell)، يُحَلّ الوعد بـ [تدفق ويب قابل للقراءة.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
- إذا فشل تصيير الهيكل، يُرفض الوعد. [استخدم ذلك لإخراج هيكل بديل (fallback shell).](#recovering-from-errors-inside-the-shell)

للتدفق المُرجَع خاصية إضافية:

* `allReady`: وعد يُحَلّ عند اكتمال التصيير كله، بما في ذلك [الهيكل](#specifying-what-goes-into-the-shell) وكل [المحتوى](#streaming-more-content-as-it-loads) الإضافي. يمكنك استخدام `await stream.allReady` قبل إرجاع الاستجابة [لمحركات الزحف والتوليد الثابت.](#waiting-for-all-content-to-load-for-crawlers-and-static-generation) وإذا فعلت ذلك فلن تحصل على تحميل تدريجي، وسيحتوي التدفق على HTML النهائي.

---

## الاستخدام {/*usage*/}

### تصيير شجرة React على هيئة HTML إلى تدفق ويب قابل للقراءة {/*rendering-a-react-tree-as-html-to-a-readable-web-stream*/}

استدعِ `renderToReadableStream` لتصيير شجرة React على هيئة HTML داخل [تدفق ويب قابل للقراءة:](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js [[1, 4, "<App />"], [2, 5, "['/main.js']"]]
import { renderToReadableStream } from 'react-dom/server';

async function handler(request) {
  const stream = await renderToReadableStream(<App />, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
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

سيربط هذا مستمعي الأحداث بـ HTML المُنشأ على الخادم ويجعله تفاعليًا.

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

async function handler(request) {
  const stream = await renderToReadableStream(<App assetMap={assetMap} />, {
    bootstrapScripts: [assetMap['/main.js']]
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
```

وبما أن خادمك يصيّر الآن `<App assetMap={assetMap} />`، فعليك تصييره مع `assetMap` على العميل أيضًا لتجنب أخطاء الترطيب. يمكنك تحويل `assetMap` إلى سلسلة نصية وتمريره إلى العميل هكذا:

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

async function handler(request) {
  const stream = await renderToReadableStream(<App assetMap={assetMap} />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['/main.js']],
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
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

### بثّ مزيد من المحتوى أثناء تحميله {/*streaming-more-content-as-it-loads*/}

يتيح البثّ للمستخدم أن يبدأ برؤية المحتوى حتى قبل تحميل جميع البيانات على الخادم. فمثلًا، لنفترض صفحة ملف شخصي تعرض غلافًا وشريطًا جانبيًا فيه الأصدقاء والصور، وقائمة منشورات:

```js
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Sidebar>
        <Friends />
        <Photos />
      </Sidebar>
      <Posts />
    </ProfileLayout>
  );
}
```

تخيّل أن تحميل بيانات `<Posts />` يستغرق وقتًا. من الأفضل أن تعرض على المستخدم بقية محتوى صفحة الملف الشخصي دون انتظار المنشورات. ولتحقيق ذلك، [غلّف `Posts` بحدّ `<Suspense>`:](/reference/react/Suspense#displaying-a-fallback-while-content-is-loading)

```js {9,11}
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

يخبر هذا React أن يبدأ بثّ HTML قبل أن تحمّل `Posts` بياناتها. سيرسل React أولًا HTML الخاص بالمحتوى البديل (fallback) للتحميل (`PostsGlimmer`)، ثم عندما تنتهي `Posts` من تحميل بياناتها، سيرسل React بقية HTML مع وسم `<script>` مضمَّن يستبدل المحتوى البديل بذلك HTML. من منظور المستخدم، ستظهر الصفحة أولًا مع `PostsGlimmer`، ثم تحلّ `Posts` محلّه لاحقًا.

ويمكنك أيضًا [وضع حدود `<Suspense>` بعضها داخل بعض](/reference/react/Suspense#revealing-nested-content-as-it-loads) للحصول على تسلسل تحميل أدق:

```js {5,13}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<BigSpinner />}>
        <Sidebar>
          <Friends />
          <Photos />
        </Sidebar>
        <Suspense fallback={<PostsGlimmer />}>
          <Posts />
        </Suspense>
      </Suspense>
    </ProfileLayout>
  );
}
```


في هذا المثال، يستطيع React بدء بثّ الصفحة في وقت أبكر. فلا يلزم أن ينتهي تصيير سوى `ProfileLayout` و`ProfileCover` أولًا، لأنهما غير مغلَّفين بأي حدّ `<Suspense>`. أما إذا احتاجت `Sidebar` أو `Friends` أو `Photos` إلى تحميل بعض البيانات، فسيرسل React HTML المحتوى البديل `BigSpinner` بدلًا منها. ثم، كلما توفرت بيانات أكثر، يستمر ظهور مزيد من المحتوى حتى يصبح كله مرئيًا.

لا ينتظر البثّ تحميل React نفسه في المتصفح، ولا أن يصبح تطبيقك تفاعليًا. فسيظهر محتوى HTML القادم من الخادم تدريجيًا قبل تحميل أي وسم `<script>`.

[اقرأ المزيد عن كيفية عمل بثّ HTML.](https://github.com/reactwg/react-18/discussions/37)

<Note>

لا يُعلَّق التصيير إلا عند قراءة بيانات من مصدر [يفعّل حدّ Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل وعد يُقرأ عبر [`use`](/reference/react/use). ولا يكتشف Suspense البيانات المجلوبة داخل تأثير (Effect) أو معالج حدث.

</Note>

---

### تحديد ما يدخل في الهيكل {/*specifying-what-goes-into-the-shell*/}

يسمى الجزء من تطبيقك الواقع خارج أي حدّ `<Suspense>` *الهيكل (shell):*

```js {3-5,13,14}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<BigSpinner />}>
        <Sidebar>
          <Friends />
          <Photos />
        </Sidebar>
        <Suspense fallback={<PostsGlimmer />}>
          <Posts />
        </Suspense>
      </Suspense>
    </ProfileLayout>
  );
}
```

وهو يحدد أبكر حالة تحميل قد يراها المستخدم:

```js {3-5,13
<ProfileLayout>
  <ProfileCover />
  <BigSpinner />
</ProfileLayout>
```

إذا غلّفت التطبيق كله بحدّ `<Suspense>` في الجذر، فلن يحتوي الهيكل إلا على ذلك المؤشر الدوّار. لكن هذه ليست تجربة مستخدم مريحة، فرؤية مؤشر دوّار كبير على الشاشة قد تبدو أبطأ وأكثر إزعاجًا من الانتظار قليلًا ثم رؤية التخطيط الحقيقي. ولهذا ستحرص عادةً على وضع حدود `<Suspense>` بحيث يبدو الهيكل *مختصرًا لكنه مكتمل*، أي كهيكل عظمي لتخطيط الصفحة كلها.

سيُحَلّ الاستدعاء غير المتزامن لـ `renderToReadableStream` إلى `stream` بمجرد تصيير الهيكل بالكامل. وعادةً ستبدأ البثّ عندها بإنشاء استجابة وإرجاعها مع هذا `stream`:

```js {5}
async function handler(request) {
  const stream = await renderToReadableStream(<App />, {
    bootstrapScripts: ['/main.js']
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
```

وعند إرجاع `stream`، قد تكون المكوّنات داخل حدود `<Suspense>` المتداخلة لا تزال تحمّل بياناتها.

---

### تسجيل الأعطال على الخادم {/*logging-crashes-on-the-server*/}

افتراضيًا، تُسجَّل جميع الأخطاء على الخادم في وحدة التحكم (console). ويمكنك تجاوز هذا السلوك لتسجيل تقارير الأعطال:

```js {4-7}
async function handler(request) {
  const stream = await renderToReadableStream(<App />, {
    bootstrapScripts: ['/main.js'],
    onError(error) {
      console.error(error);
      logServerCrashReport(error);
    }
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/html' },
  });
}
```

إذا قدّمت تنفيذًا مخصصًا لـ `onError`، فلا تنسَ تسجيل الأخطاء في وحدة التحكم أيضًا كما في المثال أعلاه.

---

### التعافي من الأخطاء داخل الهيكل {/*recovering-from-errors-inside-the-shell*/}

في هذا المثال، يحتوي الهيكل على `ProfileLayout` و`ProfileCover` و`PostsGlimmer`:

```js {3-5,7-8}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

إذا وقع خطأ أثناء تصيير هذه المكوّنات، فلن يكون لدى React أي HTML ذي معنى يرسله إلى العميل. غلّف استدعاء `renderToReadableStream` بـ `try...catch` لإرسال HTML بديل لا يعتمد على التصيير على الخادم كملاذ أخير:

```js {2,13-18}
async function handler(request) {
  try {
    const stream = await renderToReadableStream(<App />, {
      bootstrapScripts: ['/main.js'],
      onError(error) {
        console.error(error);
        logServerCrashReport(error);
      }
    });
    return new Response(stream, {
      headers: { 'content-type': 'text/html' },
    });
  } catch (error) {
    return new Response('<h1>Something went wrong</h1>', {
      status: 500,
      headers: { 'content-type': 'text/html' },
    });
  }
}
```

إذا وقع خطأ أثناء توليد الهيكل، فسيُستدعى كل من `onError` وكتلة `catch`. استخدم `onError` للإبلاغ عن الأخطاء، واستخدم كتلة `catch` لإرسال مستند HTML البديل. ولا يلزم أن يكون HTML البديل صفحة خطأ، بل يمكنك تضمين هيكل بديل يصيّر تطبيقك على العميل فقط.

---

### التعافي من الأخطاء خارج الهيكل {/*recovering-from-errors-outside-the-shell*/}

في هذا المثال، المكوّن `<Posts />` مغلَّف بـ `<Suspense>` لذا فهو *ليس* جزءًا من الهيكل:

```js {6}
function ProfilePage() {
  return (
    <ProfileLayout>
      <ProfileCover />
      <Suspense fallback={<PostsGlimmer />}>
        <Posts />
      </Suspense>
    </ProfileLayout>
  );
}
```

إذا حدث خطأ في المكوّن `Posts` أو في أي مكان داخله، فسيحاول React [التعافي منه:](/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content)

1. سيُصدر في HTML المحتوى البديل للتحميل الخاص بأقرب حدّ `<Suspense>` (`PostsGlimmer`).
2. سيتوقف عن محاولة تصيير محتوى `Posts` على الخادم.
3. وعندما تُحمَّل شيفرة JavaScript على العميل، سيعيد React *محاولة* تصيير `Posts` على العميل.

إذا فشلت إعادة محاولة تصيير `Posts` على العميل *أيضًا*، فسيرمي React الخطأ على العميل. وكما في جميع الأخطاء المرمية أثناء التصيير، يحدد [أقرب حدّ خطأ أب](/reference/react/Component#static-getderivedstatefromerror) كيفية عرض الخطأ للمستخدم. عمليًا، يعني هذا أن المستخدم سيرى مؤشر تحميل إلى أن يتأكد أن الخطأ غير قابل للتعافي.

وإذا نجحت إعادة محاولة تصيير `Posts` على العميل، فسيُستبدل المحتوى البديل للتحميل القادم من الخادم بناتج التصيير على العميل. ولن يعرف المستخدم أنه حدث خطأ على الخادم. لكن دالة الاستدعاء `onError` على الخادم ودوال [`onRecoverableError`](/reference/react-dom/client/hydrateRoot#hydrateroot) على العميل ستُستدعى لتتلقى إشعارًا بالخطأ.

---

### ضبط رمز الحالة {/*setting-the-status-code*/}

يفرض البثّ مفاضلة. فأنت تريد بدء بثّ الصفحة في أبكر وقت ممكن ليرى المستخدم المحتوى مبكرًا. لكن بمجرد أن يبدأ البثّ، لا يعود بإمكانك ضبط رمز حالة الاستجابة.

وبـ [تقسيم تطبيقك](#specifying-what-goes-into-the-shell) إلى الهيكل (فوق جميع حدود `<Suspense>`) وبقية المحتوى، تكون قد حللت جزءًا من هذه المشكلة. فإذا حدث خطأ في الهيكل، ستعمل كتلة `catch` فتتيح لك ضبط رمز حالة الخطأ. وإلا فأنت تعلم أن التطبيق قد يتعافى على العميل، فيمكنك إرسال «OK».

```js {11}
async function handler(request) {
  try {
    const stream = await renderToReadableStream(<App />, {
      bootstrapScripts: ['/main.js'],
      onError(error) {
        console.error(error);
        logServerCrashReport(error);
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  } catch (error) {
    return new Response('<h1>Something went wrong</h1>', {
      status: 500,
      headers: { 'content-type': 'text/html' },
    });
  }
}
```

وإذا رمى مكوّن *خارج* الهيكل (أي داخل حدّ `<Suspense>`) خطأً، فلن يتوقف React عن التصيير. وهذا يعني أن دالة الاستدعاء `onError` ستُستدعى، لكن شيفرتك ستواصل العمل دون دخول كتلة `catch`. والسبب أن React سيحاول التعافي من ذلك الخطأ على العميل، [كما هو موضح أعلاه.](#recovering-from-errors-outside-the-shell)

لكن إن شئت، يمكنك استغلال حدوث خطأ ما لضبط رمز الحالة:

```js {3,7,13}
async function handler(request) {
  try {
    let didError = false;
    const stream = await renderToReadableStream(<App />, {
      bootstrapScripts: ['/main.js'],
      onError(error) {
        didError = true;
        console.error(error);
        logServerCrashReport(error);
      }
    });
    return new Response(stream, {
      status: didError ? 500 : 200,
      headers: { 'content-type': 'text/html' },
    });
  } catch (error) {
    return new Response('<h1>Something went wrong</h1>', {
      status: 500,
      headers: { 'content-type': 'text/html' },
    });
  }
}
```

لن يلتقط هذا إلا الأخطاء الواقعة خارج الهيكل التي حدثت أثناء توليد محتوى الهيكل الأولي، فهو ليس شاملًا. وإذا كانت معرفة حدوث خطأ في محتوى معين أمرًا حاسمًا، فيمكنك نقله إلى الهيكل.

---

### معالجة الأخطاء المختلفة بطرق مختلفة {/*handling-different-errors-in-different-ways*/}

يمكنك [إنشاء أصناف فرعية خاصة بك من `Error`](https://javascript.info/custom-errors) واستخدام العامل [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) لمعرفة أي خطأ رُمي. فمثلًا، يمكنك تعريف `NotFoundError` مخصص ورميه من مكوّنك. ثم يمكنك حفظ الخطأ في `onError` وتنفيذ إجراء مختلف قبل إرجاع الاستجابة بحسب نوع الخطأ:

```js {2-3,5-15,22,28,33}
async function handler(request) {
  let didError = false;
  let caughtError = null;

  function getStatusCode() {
    if (didError) {
      if (caughtError instanceof NotFoundError) {
        return 404;
      } else {
        return 500;
      }
    } else {
      return 200;
    }
  }

  try {
    const stream = await renderToReadableStream(<App />, {
      bootstrapScripts: ['/main.js'],
      onError(error) {
        didError = true;
        caughtError = error;
        console.error(error);
        logServerCrashReport(error);
      }
    });
    return new Response(stream, {
      status: getStatusCode(),
      headers: { 'content-type': 'text/html' },
    });
  } catch (error) {
    return new Response('<h1>Something went wrong</h1>', {
      status: getStatusCode(),
      headers: { 'content-type': 'text/html' },
    });
  }
}
```

تذكّر أنه بعد إصدار الهيكل وبدء البثّ، لا يمكنك تغيير رمز الحالة.

---

### انتظار تحميل كل المحتوى لمحركات الزحف والتوليد الثابت {/*waiting-for-all-content-to-load-for-crawlers-and-static-generation*/}

يوفّر البثّ تجربة مستخدم أفضل لأن المستخدم يرى المحتوى كلما توفّر.

لكن عندما يزور محرك زحف (crawler) صفحتك، أو إذا كنت تولّد الصفحات وقت البناء، فقد تريد ترك المحتوى كله يُحمَّل أولًا ثم إنتاج مخرجات HTML النهائية بدلًا من كشفه تدريجيًا.

يمكنك انتظار تحميل كل المحتوى باستخدام `await` على الوعد `stream.allReady`:

```js {12-15}
async function handler(request) {
  try {
    let didError = false;
    const stream = await renderToReadableStream(<App />, {
      bootstrapScripts: ['/main.js'],
      onError(error) {
        didError = true;
        console.error(error);
        logServerCrashReport(error);
      }
    });
    let isCrawler = // ... depends on your bot detection strategy ...
    if (isCrawler) {
      await stream.allReady;
    }
    return new Response(stream, {
      status: didError ? 500 : 200,
      headers: { 'content-type': 'text/html' },
    });
  } catch (error) {
    return new Response('<h1>Something went wrong</h1>', {
      status: 500,
      headers: { 'content-type': 'text/html' },
    });
  }
}
```

سيحصل الزائر العادي على تدفق من المحتوى المحمَّل تدريجيًا. أما محرك الزحف فسيتلقى مخرجات HTML النهائية بعد تحميل جميع البيانات. لكن هذا يعني أيضًا أن محرك الزحف سيضطر إلى انتظار *كل* البيانات، وقد يكون بعضها بطيء التحميل أو يفشل. وبحسب تطبيقك، يمكنك اختيار إرسال الهيكل إلى محركات الزحف أيضًا.

---

### إلغاء التصيير على الخادم {/*aborting-server-rendering*/}

يمكنك إجبار التصيير على الخادم على «الاستسلام» بعد مهلة زمنية:

```js {3,4-6,9}
async function handler(request) {
  try {
    const controller = new AbortController();
    setTimeout(() => {
      controller.abort();
    }, 10000);

    const stream = await renderToReadableStream(<App />, {
      signal: controller.signal,
      bootstrapScripts: ['/main.js'],
      onError(error) {
        didError = true;
        console.error(error);
        logServerCrashReport(error);
      }
    });
    // ...
```

سيرسل React ما تبقى من المحتوى البديل للتحميل على هيئة HTML، وسيحاول تصيير الباقي على العميل.
