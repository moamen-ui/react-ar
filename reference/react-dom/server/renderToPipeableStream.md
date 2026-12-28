---
title: renderToPipeableStream
---

<Intro>

تصيّر `renderToPipeableStream` شجرة React إلى [تدفق Node.js](https://nodejs.org/api/stream.html) قابل للتوجيه (pipeable).

```js
const { pipe, abort } = renderToPipeableStream(reactNode, options?)
```

</Intro>

<InlineToc />

<Note>

هذه الواجهة خاصة بـ Node.js. أما البيئات التي تدعم [Web Streams،](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) مثل Deno وبيئات التشغيل الحديثة على الحافة (edge)، فينبغي أن تستخدم [`renderToReadableStream`](/reference/react-dom/server/renderToReadableStream) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `renderToPipeableStream(reactNode, options?)` {/*rendertopipeablestream*/}

استدعِ `renderToPipeableStream` لتصيير شجرة React على شكل HTML إلى [تدفق Node.js.](https://nodejs.org/api/stream.html#writable-streams)

```js
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  }
});
```

على العميل، استدعِ [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) لجعل HTML الذي أنشأه الخادم تفاعليًا.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة React تريد تصييرها إلى HTML. على سبيل المثال، عنصر JSX مثل `<App />`. ويُتوقع أن تمثّل المستند بأكمله، ولذلك ينبغي أن يصيّر المكوّن `App` الوسم `<html>`.

* **اختياري** `options`: كائن يحتوي على خيارات البثّ.
  * **اختياري** `bootstrapScriptContent`: إذا حُدّد، فسيوضع هذا النص داخل وسم `<script>` مضمَّن.
  * **اختياري** `bootstrapScripts`: مصفوفة من عناوين URL نصية لوسوم `<script>` التي ستُصدَر في الصفحة. استخدمها لتضمين `<script>` الذي يستدعي [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot) واحذفها إذا كنت لا تريد تشغيل React على العميل إطلاقًا.
  * **اختياري** `bootstrapModules`: مثل `bootstrapScripts`، لكنها تُصدر [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) بدلًا منها.
  * **اختياري** `formState`: حالة النموذج الناتجة عن إرسال نموذج عالجته [دالة خادم (Server Function)](/reference/rsc/server-functions). إذا صُيّرت الصفحة استجابةً لإرسال نموذج يستخدم [`useActionState`](/reference/react/useActionState) مع `permalink`، فمرّر حالة النموذج الناتجة ليضمّنها React في HTML من أجل الترطيب (hydration). ويجب تمرير القيمة نفسها إلى [`hydrateRoot`](/reference/react-dom/client/hydrateRoot#parameters) على العميل. وعادةً يمرّر إطار العمل هذه القيمة نيابةً عنك.
  * **اختياري** `identifierPrefix`: بادئة نصية يستخدمها React للمعرّفات التي تنشئها [`useId`.](/reference/react/useId) تفيد لتجنب التعارض عند استخدام عدة جذور في الصفحة نفسها. ويجب أن تكون هي نفس البادئة الممرَّرة إلى [`hydrateRoot`.](/reference/react-dom/client/hydrateRoot#parameters)
  * **اختياري** `importMap`: كائن [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap) يحتوي على الخاصيتين `imports` و`scopes`. يُصدره React على شكل وسم `<script type="importmap">` مضمَّن قبل أي سكربتات وحدات، لتتمكن وسوم `<script type="module">` (مثلًا من `bootstrapModules`) من استخدام معرّفات وحدات مجردة. <CanaryBadge /> وعند ضبط `nonce` يُطبَّق أيضًا على سكربت import map.
  * **اختياري** `maxHeadersLength`: الحد الأقصى للطول الإجمالي لمحتوى الترويسات الممرَّر إلى `onHeaders`، مقاسًا بوحدات شيفرة UTF-16. والقيمة الافتراضية 2000. وبعد بلوغ هذا الحد يتوقف React عن إضافة تلميحات الموارد إلى الترويسات.
  * **اختياري** `namespaceURI`: نص يمثّل [عنوان URI لفضاء الأسماء](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS#important_namespace_uris) الجذري للتدفق. والافتراضي هو HTML العادي. مرّر `'http://www.w3.org/2000/svg'` لـ SVG أو `'http://www.w3.org/1998/Math/MathML'` لـ MathML.
  * **اختياري** `nonce`: نص [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) للسماح بالسكربتات وفق [`script-src` في Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src). ولاستخدام قيم nonce مختلفة للسكربتات والأنماط، مرّر بدلًا من ذلك كائنًا يحتوي على الخاصيتين `script` و`style`.
  * **اختياري** `onAllReady`: دالة استدعاء تُنفَّذ عند اكتمال كل التصيير، بما في ذلك [الهيكل (shell)](#specifying-what-goes-into-the-shell) وجميع [المحتويات](#streaming-more-content-as-it-loads) الإضافية. يمكنك استخدامها بدلًا من `onShellReady` [للزواحف والتوليد الثابت.](#waiting-for-all-content-to-load-for-crawlers-and-static-generation) وإذا بدأت البثّ هنا فلن تحصل على أي تحميل تدريجي. وسيحتوي التدفق على HTML النهائي.
  * **اختياري** `onBrowserBailout`: دالة استدعاء يستدعيها React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك محتوى Suspense بديل (fallback) ليستبدله المتصفح. تستقبل `Error` يصف التصيير الخاص بالمتصفح فقط، وكائن `errorInfo` يحتوي على `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. وافتراضيًا لا يفعل React شيئًا. [اطّلع على كيفية الإبلاغ عن التصيير الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: دالة استدعاء تُنفَّذ كلما حدث خطأ في الخادم، سواء كان [قابلًا للتعافي](#recovering-from-errors-outside-the-shell) أو [غير قابل له.](#recovering-from-errors-inside-the-shell) وافتراضيًا تستدعي فقط `console.error`. وإذا استبدلتها [لتسجيل تقارير الأعطال،](#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`. ويمكنك أيضًا استخدامها [لتعديل رمز الحالة](#setting-the-status-code) قبل إصدار الهيكل.
  * **اختياري** `onHeaders`: دالة استدعاء تُنفَّذ عندما يحدد React تلميحات الموارد للمستند، مثل الاتصالات المسبقة (preconnects) والتحميلات المسبقة لأوراق الأنماط والخطوط والصور عالية الأولوية. تستقبل كائنًا فيه الخاصية `Link` التي تحتوي على قيمة [ترويسة `Link`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/link) المقابلة، لتتمكن من إرسالها كترويسة استجابة HTTP أو كاستجابة [103 Early Hints](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/103). ويستدعيها React حتى عندما لا توجد تلميحات موارد لإرسالها. ويُحدَّد حجم محتوى الترويسة بالخيار `maxHeadersLength`.
  * **اختياري** `onShellReady`: دالة استدعاء تُنفَّذ مباشرةً بعد تصيير [الهيكل الأولي.](#specifying-what-goes-into-the-shell) يمكنك هنا [ضبط رمز الحالة](#setting-the-status-code) واستدعاء `pipe` لبدء البثّ. وسيبثّ React [المحتوى الإضافي](#streaming-more-content-as-it-loads) بعد الهيكل، مع وسوم `<script>` المضمَّنة التي تستبدل المحتوى البديل (fallback) للتحميل في HTML بالمحتوى الفعلي.
  * **اختياري** `onShellError`: دالة استدعاء تُنفَّذ إذا حدث خطأ أثناء تصيير الهيكل الأولي. تستقبل الخطأ كوسيط. لم تُصدَر أي بايتات من التدفق بعد، ولن تُستدعى `onShellReady` ولا `onAllReady`، ولذلك يمكنك [إخراج هيكل HTML بديل.](#recovering-from-errors-inside-the-shell)
  * **اختياري** `progressiveChunkSize`: عدد البايتات في القطعة (chunk) الواحدة. [اقرأ المزيد عن القاعدة الاستدلالية الافتراضية.](https://github.com/react/react/blob/14c2be8dac2d5482fda8a0906a31d239df8551fc/packages/react-server/src/ReactFizzServer.js#L210-L225)


#### القيمة المُرجعة {/*returns*/}

تُرجع `renderToPipeableStream` كائنًا فيه دالتان:

* `pipe` تُخرج HTML إلى [تدفق Node.js قابل للكتابة (Writable)](https://nodejs.org/api/stream.html#writable-streams) الذي تمرّره. استدعِ `pipe` داخل `onShellReady` إذا أردت تفعيل البثّ، أو داخل `onAllReady` للزواحف والتوليد الثابت.
* `abort` تتيح لك [إلغاء التصيير على الخادم](#aborting-server-rendering) وتصيير الباقي على العميل.

---

## الاستخدام {/*usage*/}

### تصيير شجرة React على شكل HTML إلى تدفق Node.js {/*rendering-a-react-tree-as-html-to-a-nodejs-stream*/}

استدعِ `renderToPipeableStream` لتصيير شجرة React على شكل HTML إلى [تدفق Node.js:](https://nodejs.org/api/stream.html#writable-streams)

```js [[1, 5, "<App />"], [2, 6, "['/main.js']"]]
import { renderToPipeableStream } from 'react-dom/server';

// The route handler syntax depends on your backend framework
app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App />, {
    bootstrapScripts: ['/main.js'],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

إلى جانب <CodeStep step={1}>المكوّن الجذر</CodeStep>، عليك تقديم قائمة <CodeStep step={2}>بمسارات `<script>` الخاصة بالإقلاع (bootstrap)</CodeStep>. ينبغي أن يُرجع مكوّنك الجذر **المستند بأكمله بما فيه الوسم الجذر `<html>`.**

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

سيحقن React [الـ doctype](https://developer.mozilla.org/en-US/docs/Glossary/Doctype) و<CodeStep step={2}>وسوم `<script>` الخاصة بالإقلاع</CodeStep> في تدفق HTML الناتج:

```html [[2, 5, "/main.js"]]
<!DOCTYPE html>
<html>
  <!-- ... HTML from your components ... -->
</html>
<script src="/main.js" async=""></script>
```

على العميل، ينبغي لسكربت الإقلاع لديك [ترطيب (hydrate) `document` بأكمله باستدعاء `hydrateRoot`:](/reference/react-dom/client/hydrateRoot#hydrating-an-entire-document)

```js [[1, 4, "<App />"]]
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

سيُرفق هذا مستمعي الأحداث بـ HTML الذي أنشأه الخادم ويجعله تفاعليًا.

<DeepDive>

#### قراءة مسارات أصول CSS وJS من مخرجات البناء {/*reading-css-and-js-asset-paths-from-the-build-output*/}

كثيرًا ما تُضاف تجزئة (hash) إلى عناوين URL النهائية للأصول (مثل ملفات JavaScript وCSS) بعد البناء. فمثلًا، بدلًا من `styles.css` قد تحصل على `styles.123456.css`. وتضمن إضافة التجزئة إلى أسماء ملفات الأصول الثابتة أن يكون لكل بناء مختلف من الأصل نفسه اسم ملف مختلف. وهذا مفيد لأنه يتيح لك تفعيل التخزين المؤقت طويل الأمد للأصول الثابتة بأمان: فالملف الذي له اسم معين لن يتغير محتواه أبدًا.

لكن إذا كنت لا تعرف عناوين URL للأصول إلا بعد البناء، فلا سبيل إلى وضعها في الشيفرة المصدرية. فمثلًا، كتابة `"/styles.css"` مباشرةً في JSX كما في السابق لن تعمل. ولإبقائها خارج شيفرتك المصدرية، يمكن لمكوّنك الجذر قراءة أسماء الملفات الحقيقية من خريطة تُمرَّر كخاصية:

```js {1,6}
export default function App({ assetMap }) {
  return (
    <html>
      <head>
        ...
        <link rel="stylesheet" href={assetMap['styles.css']}></link>
        ...
      </head>
      ...
    </html>
  );
}
```

على الخادم، صيّر `<App assetMap={assetMap} />` ومرّر `assetMap` الذي يحتوي على عناوين URL للأصول:

```js {1-5,8,9}
// You'd need to get this JSON from your build tooling, e.g. read it from the build output.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App assetMap={assetMap} />, {
    bootstrapScripts: [assetMap['main.js']],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

ولأن خادمك أصبح يصيّر `<App assetMap={assetMap} />`، فعليك تصييره مع `assetMap` على العميل أيضًا لتجنب أخطاء الترطيب. يمكنك تحويل `assetMap` إلى نص وتمريره إلى العميل هكذا:

```js {9-10}
// You'd need to get this JSON from your build tooling.
const assetMap = {
  'styles.css': '/styles.123456.css',
  'main.js': '/main.123456.js'
};

app.use('/', (request, response) => {
  const { pipe } = renderToPipeableStream(<App assetMap={assetMap} />, {
    // Careful: It's safe to stringify() this because this data isn't user-generated.
    bootstrapScriptContent: `window.assetMap = ${JSON.stringify(assetMap)};`,
    bootstrapScripts: [assetMap['main.js']],
    onShellReady() {
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  });
});
```

في المثال أعلاه، يضيف الخيار `bootstrapScriptContent` وسم `<script>` مضمَّنًا إضافيًا يضبط المتغير العام `window.assetMap` على العميل. يتيح هذا لشيفرة العميل قراءة `assetMap` نفسه:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App assetMap={window.assetMap} />);
```

يصيّر كلٌّ من العميل والخادم `App` بالخاصية `assetMap` نفسها، فلا تحدث أخطاء ترطيب.

</DeepDive>

---

### بثّ المزيد من المحتوى أثناء تحميله {/*streaming-more-content-as-it-loads*/}

يتيح البثّ للمستخدم أن يبدأ برؤية المحتوى حتى قبل أن تُحمَّل كل البيانات على الخادم. فمثلًا، تأمّل صفحة ملف شخصي تعرض غلافًا وشريطًا جانبيًا فيه الأصدقاء والصور وقائمة منشورات:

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

تخيّل أن تحميل بيانات `<Posts />` يستغرق بعض الوقت. من الأفضل أن تعرض على المستخدم بقية محتوى صفحة الملف الشخصي دون انتظار المنشورات. ولفعل ذلك، [لُفّ `Posts` داخل حدّ `<Suspense>`:](/reference/react/Suspense#displaying-a-fallback-while-content-is-loading)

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

يخبر هذا React بأن يبدأ بثّ HTML قبل أن يحمّل `Posts` بياناته. وسيرسل React أولًا HTML الخاص بالمحتوى البديل للتحميل (`PostsGlimmer`)، ثم عندما ينتهي `Posts` من تحميل بياناته سيرسل React بقية HTML مع وسم `<script>` مضمَّن يستبدل المحتوى البديل للتحميل بـ HTML ذاك. ومن منظور المستخدم، ستظهر الصفحة أولًا مع `PostsGlimmer`، ثم يحلّ محلّه `Posts` لاحقًا.

ويمكنك أيضًا [وضع حدود `<Suspense>` متداخلة](/reference/react/Suspense#revealing-nested-content-as-it-loads) لإنشاء تسلسل تحميل أدق:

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

في هذا المثال، يستطيع React بدء بثّ الصفحة في وقت أبكر. فلا يجب أن ينتهي تصييره أولًا سوى `ProfileLayout` و`ProfileCover` لأنهما غير ملفوفين بأي حدّ `<Suspense>`. أما إذا احتاج `Sidebar` أو `Friends` أو `Photos` إلى تحميل بعض البيانات، فسيرسل React بدلًا من ذلك HTML الخاص بالمحتوى البديل `BigSpinner`. ثم كلما توفرت بيانات أكثر، سيستمر كشف مزيد من المحتوى حتى يصبح كله مرئيًا.

لا ينتظر البثّ تحميل React نفسه في المتصفح، ولا أن يصبح تطبيقك تفاعليًا. فسيُكشف محتوى HTML القادم من الخادم تدريجيًا قبل تحميل أي من وسوم `<script>`.

[اقرأ المزيد عن كيفية عمل بثّ HTML.](https://github.com/reactwg/react-18/discussions/37)

<Note>

لا يُعلَّق (suspend) المكوّن أثناء التصيير إلا عند قراءة بيانات من مصدر [يفعّل حدّ Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل Promise يُقرأ باستخدام [`use`](/reference/react/use). ولا يكتشف Suspense البيانات المجلوبة داخل تأثير (Effect) أو معالج حدث.

</Note>

---

### تحديد ما يدخل في الهيكل {/*specifying-what-goes-into-the-shell*/}

يسمى الجزء من تطبيقك الواقع خارج أي حدود `<Suspense>` *الهيكل (shell):*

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

إذا لففت التطبيق كله بحدّ `<Suspense>` عند الجذر، فلن يحتوي الهيكل إلا على ذلك المؤشر الدوّار. لكن هذه ليست تجربة مستخدم ممتعة، لأن رؤية مؤشر دوّار كبير على الشاشة قد تبدو أبطأ وأكثر إزعاجًا من انتظار وقت أطول قليلًا ثم رؤية التخطيط الحقيقي. ولهذا ستحتاج عادةً إلى وضع حدود `<Suspense>` بحيث يبدو الهيكل *بسيطًا لكنه مكتمل*، كأنه هيكل عظمي لتخطيط الصفحة كاملةً.

تُنفَّذ دالة الاستدعاء `onShellReady` عندما يكتمل تصيير الهيكل بأكمله. وعادةً ستبدأ البثّ عندها:

```js {3-6}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  }
});
```

وحين تُنفَّذ `onShellReady`، قد تكون المكوّنات داخل حدود `<Suspense>` المتداخلة ما زالت تحمّل بياناتها.

---

### تسجيل الأعطال على الخادم {/*logging-crashes-on-the-server*/}

افتراضيًا، تُسجَّل جميع الأخطاء على الخادم في وحدة التحكم (console). ويمكنك تغيير هذا السلوك لتسجيل تقارير الأعطال:

```js {7-10}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

إذا قدّمت تنفيذًا مخصصًا لـ `onError`، فلا تنسَ أن تسجّل الأخطاء أيضًا في وحدة التحكم كما في المثال أعلاه.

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

إذا حدث خطأ أثناء تصيير هذه المكوّنات، فلن يكون لدى React أي HTML ذي معنى ليرسله إلى العميل. أعد تعريف `onShellError` لترسل HTML بديلًا لا يعتمد على التصيير على الخادم كملاذ أخير:

```js {7-11}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

إذا حدث خطأ أثناء إنشاء الهيكل، فستُنفَّذ `onError` و`onShellError` معًا. استخدم `onError` للإبلاغ عن الأخطاء، واستخدم `onShellError` لإرسال مستند HTML البديل. ولا يلزم أن يكون HTML البديل صفحة خطأ. بل يمكنك أن تضمّن هيكلًا بديلًا يصيّر تطبيقك على العميل فقط.

---

### التعافي من الأخطاء خارج الهيكل {/*recovering-from-errors-outside-the-shell*/}

في هذا المثال، المكوّن `<Posts />` ملفوف بـ `<Suspense>` ولذلك فهو *ليس* جزءًا من الهيكل:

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

إذا حدث خطأ في المكوّن `Posts` أو في مكان ما داخله، فسيحاول React [التعافي منه:](/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content)

1. سيُصدر المحتوى البديل للتحميل الخاص بأقرب حدّ `<Suspense>` (`PostsGlimmer`) في HTML.
2. «سيتخلى» عن محاولة تصيير محتوى `Posts` على الخادم.
3. عندما تُحمَّل شيفرة JavaScript على العميل، سيعيد React *محاولة* تصيير `Posts` على العميل.

وإذا فشلت إعادة محاولة تصيير `Posts` على العميل *أيضًا*، فسيرمي React الخطأ على العميل. وكما هو الحال مع جميع الأخطاء المرمية أثناء التصيير، فإن [أقرب حدّ خطأ (Error Boundary) أب](/reference/react/Component#static-getderivedstatefromerror) هو الذي يحدد كيفية عرض الخطأ للمستخدم. عمليًا، يعني هذا أن المستخدم سيرى مؤشر تحميل إلى أن يتأكد أن الخطأ غير قابل للتعافي.

أما إذا نجحت إعادة محاولة تصيير `Posts` على العميل، فسيُستبدل المحتوى البديل للتحميل القادم من الخادم بمخرجات تصيير العميل. ولن يعرف المستخدم أنه حدث خطأ في الخادم. لكن دالة الاستدعاء `onError` على الخادم ودوال الاستدعاء [`onRecoverableError`](/reference/react-dom/client/hydrateRoot#hydrateroot) على العميل ستُنفَّذ لتتلقى إشعارًا بالخطأ.

---

### ضبط رمز الحالة {/*setting-the-status-code*/}

يفرض البثّ مفاضلة. فأنت تريد أن تبدأ بثّ الصفحة في أبكر وقت ممكن ليرى المستخدم المحتوى مبكرًا. لكن بمجرد أن تبدأ البثّ، لا يمكنك بعد ذلك ضبط رمز حالة الاستجابة.

بـ[تقسيم تطبيقك](#specifying-what-goes-into-the-shell) إلى الهيكل (فوق جميع حدود `<Suspense>`) وبقية المحتوى، تكون قد حللت جزءًا من هذه المشكلة. فإذا حدث خطأ في الهيكل، فستحصل على دالة الاستدعاء `onShellError` التي تتيح لك ضبط رمز حالة الخطأ. وإلا فأنت تعلم أن التطبيق قد يتعافى على العميل، فيمكنك إرسال "OK".

```js {4}
const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = 200;
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    console.error(error);
    logServerCrashReport(error);
  }
});
```

إذا رمى مكوّن *خارج* الهيكل (أي داخل حدّ `<Suspense>`) خطأً، فلن يتوقف React عن التصيير. أي أن دالة الاستدعاء `onError` ستُنفَّذ، لكنك ستحصل على `onShellReady` بدلًا من `onShellError`. وذلك لأن React سيحاول التعافي من ذلك الخطأ على العميل، [كما هو موضح أعلاه.](#recovering-from-errors-outside-the-shell)

لكن إن أردت، يمكنك استغلال حدوث خطأ في شيء ما لضبط رمز الحالة:

```js {1,6,16}
let didError = false;

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = didError ? 500 : 200;
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    didError = true;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

سيلتقط هذا فقط الأخطاء الواقعة خارج الهيكل التي حدثت أثناء إنشاء محتوى الهيكل الأولي، فهو ليس شاملًا. وإذا كانت معرفة حدوث خطأ في محتوى معين أمرًا حاسمًا، فيمكنك نقله إلى الهيكل.

---

### معالجة الأخطاء المختلفة بطرق مختلفة {/*handling-different-errors-in-different-ways*/}

يمكنك [إنشاء أصناف فرعية خاصة بك من `Error`](https://javascript.info/custom-errors) واستخدام العامل [`instanceof`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) لمعرفة أي خطأ رُمي. فمثلًا، يمكنك تعريف `NotFoundError` مخصص ورميه من مكوّنك. عندئذٍ يمكن لدوال الاستدعاء `onError` و`onShellReady` و`onShellError` أن تفعل أشياء مختلفة بحسب نوع الخطأ:

```js {2,4-14,19,24,30}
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

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    response.statusCode = getStatusCode();
    response.setHeader('content-type', 'text/html');
    pipe(response);
  },
  onShellError(error) {
   response.statusCode = getStatusCode();
   response.setHeader('content-type', 'text/html');
   response.send('<h1>Something went wrong</h1>');
  },
  onError(error) {
    didError = true;
    caughtError = error;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

تذكّر أنك بمجرد إصدار الهيكل وبدء البثّ، لا يمكنك تغيير رمز الحالة.

---

### انتظار تحميل كل المحتوى للزواحف والتوليد الثابت {/*waiting-for-all-content-to-load-for-crawlers-and-static-generation*/}

يقدّم البثّ تجربة مستخدم أفضل لأن المستخدم يرى المحتوى كلما أصبح متاحًا.

لكن عندما يزور زاحف (crawler) صفحتك، أو إذا كنت تولّد الصفحات وقت البناء، فقد تفضّل أن تدع كل المحتوى يُحمَّل أولًا ثم تنتج مخرجات HTML النهائية بدلًا من كشفها تدريجيًا.

يمكنك انتظار تحميل كل المحتوى باستخدام دالة الاستدعاء `onAllReady`:


```js {2,7,11,18-24}
let didError = false;
let isCrawler = // ... depends on your bot detection strategy ...

const { pipe } = renderToPipeableStream(<App />, {
  bootstrapScripts: ['/main.js'],
  onShellReady() {
    if (!isCrawler) {
      response.statusCode = didError ? 500 : 200;
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  },
  onShellError(error) {
    response.statusCode = 500;
    response.setHeader('content-type', 'text/html');
    response.send('<h1>Something went wrong</h1>');
  },
  onAllReady() {
    if (isCrawler) {
      response.statusCode = didError ? 500 : 200;
      response.setHeader('content-type', 'text/html');
      pipe(response);
    }
  },
  onError(error) {
    didError = true;
    console.error(error);
    logServerCrashReport(error);
  }
});
```

سيحصل الزائر العادي على تدفق من المحتوى المحمَّل تدريجيًا. أما الزاحف فسيستقبل مخرجات HTML النهائية بعد تحميل جميع البيانات. لكن هذا يعني أيضًا أن الزاحف سينتظر *جميع* البيانات، وقد يكون بعضها بطيئًا في التحميل أو يحدث فيه خطأ. وبحسب تطبيقك، يمكنك أن تختار إرسال الهيكل إلى الزواحف أيضًا.

---

### إلغاء التصيير على الخادم {/*aborting-server-rendering*/}

يمكنك إجبار التصيير على الخادم على «الاستسلام» بعد مهلة زمنية:

```js {1,5-7}
const { pipe, abort } = renderToPipeableStream(<App />, {
  // ...
});

setTimeout(() => {
  abort();
}, 10000);
```

سيرسل React ما تبقّى من المحتويات البديلة للتحميل على شكل HTML، وسيحاول تصيير الباقي على العميل.
