---
title: use
---

<Intro>

`use` واجهة برمجية في React تتيح لك قراءة مورد أثناء التصيير، مثل [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) أو [السياق (context)](/learn/passing-data-deeply-with-context).

```js
const value = use(resource);
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `use(context)` {/*use-context*/}

استدعِ `use` مع [سياق (context)](/learn/passing-data-deeply-with-context) لقراءة قيمته. وعلى خلاف [`useContext`](/reference/react/useContext)، يمكن استدعاء `use` داخل الحلقات والعبارات الشرطية مثل `if`.

```js
import { use } from 'react';

function Button() {
  const theme = use(ThemeContext);
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage-context)

#### المعاملات {/*context-parameters*/}

* `context`: [سياق](/learn/passing-data-deeply-with-context) أُنشئ بواسطة [`createContext`](/reference/react/createContext).

#### القيمة المُرجعة {/*context-returns*/}

قيمة السياق الخاصة بالسياق الممرَّر، ويحدّدها أقرب مزوّد سياق فوق المكوّن المستدعي. وإذا لم يوجد مزوّد، فالقيمة المُرجعة هي `defaultValue` الممرَّرة إلى [`createContext`](/reference/react/createContext).

#### محاذير {/*context-caveats*/}

* يجب استدعاء `use` داخل مكوّن أو خطّاف.
* قراءة السياق بواسطة `use` غير مدعومة في [مكوّنات الخادم](/reference/rsc/server-components).

---

### `use(promise)` {/*use-promise*/}

استدعِ `use` مع [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) لقراءة قيمته المحلولة. *يُعلَّق* المكوّن المستدعي لـ `use` ما دام الـ Promise قيد الانتظار. ورغم اسمه، فإن `use` ليس خطّافًا. وعلى خلاف الخطّافات، يمكن استدعاؤه داخل الحلقات والعبارات الشرطية مثل `if`.

```js
import { use } from 'react';

function MessageComponent({ messagePromise }) {
  const message = use(messagePromise);
  // ...
```

إذا كان المكوّن المستدعي لـ `use` ملفوفًا داخل حدّ [Suspense](/reference/react/Suspense)، فسيُعرض المحتوى البديل (fallback) ما دام الـ Promise قيد الانتظار. وعندما يُحَل الـ Promise، يُستبدل المحتوى البديل الخاص بـ Suspense بالمكوّنات المصيَّرة باستخدام البيانات التي أرجعها `use`. وإذا رُفض الـ Promise، فسيُعرض المحتوى البديل لأقرب [حدّ خطأ (Error Boundary)](/reference/react/Component#catching-rendering-errors-with-an-error-boundary).

[شاهد المزيد من الأمثلة أدناه.](#usage-promises)

#### المعاملات {/*promise-parameters*/}

* `promise`: [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) تريد قراءة قيمته المحلولة. يجب أن يكون الـ Promise [مخزَّنًا مؤقتًا](#caching-promises-for-client-components) ليُعاد استخدام النسخة نفسها عبر إعادات التصيير.

#### القيمة المُرجعة {/*promise-returns*/}

القيمة المحلولة للـ Promise.

#### محاذير {/*promise-caveats*/}

* يجب استدعاء `use` داخل مكوّن أو خطّاف.
* لا يمكن استدعاء `use` داخل كتلة try-catch. بدلًا من ذلك، لفّ مكوّنك داخل [حدّ خطأ (Error Boundary)](#displaying-an-error-with-an-error-boundary) لالتقاط الخطأ وعرض محتوى بديل.
* يجب أن تكون الـ Promises الممرَّرة إلى `use` مخزَّنة مؤقتًا ليُعاد استخدام نسخة الـ Promise نفسها عبر إعادات التصيير. [اطّلع على تخزين الـ Promises مؤقتًا أدناه.](#caching-promises-for-client-components)
* عند تمرير Promise من مكوّن خادم إلى مكوّن عميل، يجب أن تكون قيمته المحلولة [قابلة للتسلسل (serializable)](/reference/rsc/use-client#serializable-types).

---

### `use(browser())` {/*use-browser*/}

استدعِ `use` مع القيمة التي تُرجعها [`browser`](/reference/react-dom/browser) في مكوّن ينبغي ألّا يُصيَّر إلا في المتصفح:

```js
import { use } from 'react';
import { browser } from 'react-dom';

function BrowserOnly() {
  use(browser('This component requires browser APIs.'));
  return <BrowserContent />;
}
```

أثناء التصيير على الخادم، يُعلَّق المكوّن المستدعي لـ `use(browser())` ويضمّن React المحتوى البديل لأقرب حدّ [`<Suspense>`](/reference/react/Suspense) في HTML. وفي المتصفح، تُرجع `use(browser())` القيمة `undefined`، فيُصيَّر المكوّن بصورة طبيعية.

[اطّلع على مثال أدناه.](#rendering-a-component-only-in-the-browser)

#### المعاملات {/*browser-parameters*/}

* `browserValue`: القيمة التي تُرجعها [`browser`](/reference/react-dom/browser).

#### القيمة المُرجعة {/*browser-returns*/}

تُرجع `use(browser())` القيمة `undefined` في المتصفح.

#### محاذير {/*browser-caveats*/}

* يجب أن يكون المكوّن المستدعي لـ `use(browser())` داخل حدّ `<Suspense>` أثناء التصيير على الخادم. فبدونه يفشل التصيير على الخادم.
* في تطبيق يستخدم مكوّنات الخادم في React، يجب استدعاء `use(browser())` من [مكوّن عميل](/reference/rsc/use-client)، لا من [مكوّن خادم](/reference/rsc/server-components).

---

## الاستخدام (السياق) {/*usage-context*/}

### قراءة السياق باستخدام `use` {/*reading-context-with-use*/}

عندما يُمرَّر [سياق](/learn/passing-data-deeply-with-context) إلى `use`، فإنه يعمل بصورة مشابهة لـ [`useContext`](/reference/react/useContext). وبينما يجب استدعاء `useContext` في المستوى الأعلى من مكوّنك، يمكن استدعاء `use` داخل الشروط مثل `if` والحلقات مثل `for`.

```js [[2, 4, "theme"], [1, 4, "ThemeContext"]]
import { use } from 'react';

function Button() {
  const theme = use(ThemeContext);
  // ...
```

يُرجع `use` <CodeStep step={2}>قيمة السياق</CodeStep> الخاصة بـ<CodeStep step={1}>السياق</CodeStep> الذي مرّرته. ولتحديد قيمة السياق، يبحث React في شجرة المكوّنات ويجد **أقرب مزوّد سياق في الأعلى** لهذا السياق تحديدًا.

لتمرير السياق إلى `Button`، لُفّه هو أو أحد مكوّناته الأب داخل مزوّد السياق المناسب.

```js [[1, 3, "ThemeContext"], [2, 3, "\\"dark\\""], [1, 5, "ThemeContext"]]
function MyPage() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  );
}

function Form() {
  // ... renders buttons inside ...
}
```

لا يهم عدد طبقات المكوّنات بين المزوّد و`Button`. فعندما يستدعي `Button` *في أي مكان* داخل `Form` الدالة `use(ThemeContext)`، سيتلقى `"dark"` قيمةً له.

وعلى خلاف [`useContext`](/reference/react/useContext)، يمكن استدعاء <CodeStep step={2}>`use`</CodeStep> داخل الشروط والحلقات مثل <CodeStep step={1}>`if`</CodeStep>.

```js [[1, 2, "if"], [2, 3, "use"]]
function HorizontalRule({ show }) {
  if (show) {
    const theme = use(ThemeContext);
    return <hr className={theme} />;
  }
  return false;
}
```

يُستدعى <CodeStep step={2}>`use`</CodeStep> من داخل عبارة <CodeStep step={1}>`if`</CodeStep>، مما يتيح لك قراءة القيم من سياق قراءةً شرطية.

<Pitfall>

مثل `useContext`، تبحث `use(context)` دائمًا عن أقرب مزوّد سياق *فوق* المكوّن الذي يستدعيها. فهي تبحث إلى الأعلى و**لا** تأخذ في الاعتبار مزوّدي السياق داخل المكوّن الذي تستدعي منه `use(context)`.

</Pitfall>

<Sandpack>

```js
import { createContext, use } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button show={true}>Sign up</Button>
      <Button show={false}>Log in</Button>
    </Panel>
  );
}

function Panel({ title, children }) {
  const theme = use(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ show, children }) {
  if (show) {
    const theme = use(ThemeContext);
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {children}
      </button>
    );
  }
  return false
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

### قراءة Promise من سياق {/*reading-a-promise-from-context*/}

لمشاركة بيانات غير متزامنة دون تمرير الخصائص عبر طبقات كثيرة (prop drilling)، اضبط Promise قيمةً للسياق، ثم اقرأه بـ `use(context)` وحُلّه بـ `use(promise)`:

```js
import { use } from 'react';
import { UserContext } from './UserContext';

function Profile() {
  const userPromise = use(UserContext);
  const user = use(userPromise);
  return <h1>{user.name}</h1>;
}
```

تتطلب قراءة القيمة استدعاءين لـ `use` لأن قيمة السياق نفسها لا يُنتظَر اكتمالها. راجع [قبل أن تستخدم السياق](/learn/passing-data-deeply-with-context#before-you-use-context) للاطلاع على بدائل ينبغي النظر فيها قبل اللجوء إلى السياق.

لفّ المكوّنات التي تقرأ الـ Promise داخل حدّ [Suspense](/reference/react/Suspense) بحيث تُعلَّق تلك الشجرة الفرعية وحدها ما دام الـ Promise قيد الانتظار. راجع [الاستخدام (Promises)](#usage-promises) أدناه للمزيد عن قراءة الـ Promises باستخدام `use`.

<Pitfall>

عند استخدام هذا النمط مع [مكوّنات الخادم](/reference/rsc/server-components)، فإن إعادة جلب الـ Promise تتطلب إعادة جلب مكوّن الخادم الذي يضبط الـ Promise في السياق. تجنّب ضبط الـ Promise في السياق في مستوى مرتفع من الشجرة، لأن ذلك سيعيد جلب أجزاء كبيرة من التطبيق دون داعٍ.

</Pitfall>

---

## الاستخدام (Promises) {/*usage-promises*/}

### قراءة Promise باستخدام `use` {/*reading-a-promise-with-use*/}

استدعِ `use` مع Promise لقراءة قيمته المحلولة. سيبقى المكوّن [معلَّقًا](/reference/react/Suspense) ما دام الـ Promise قيد الانتظار.

```js [[1, 4, "use(albumsPromise)"]]
import { use } from 'react';

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

لفّ المكوّن الذي يستدعي <CodeStep step={1}>`use`</CodeStep> داخل حدّ [Suspense](/reference/react/Suspense) ليتمكن React من عرض محتوى بديل ما دام الـ Promise قيد الانتظار. ويعرض أقرب حدّ Suspense فوق المكوّن المعلَّق محتواه البديل. وبمجرد أن يُحَل الـ Promise، يقرأ React القيمة بواسطة `use` ويستبدل المحتوى البديل بالمكوّن المصيَّر.

<Recipes titleText="قراءة Promise باستخدام use مقابل الجلب في تأثير (Effect)" titleId="examples-promise">

#### جلب البيانات باستخدام `use` {/*fetching-data-with-use*/}

في هذا المثال، يستدعي `Albums` الدالة `use` مع Promise مخزَّن مؤقتًا. يُعلَّق المكوّن ما دام الـ Promise قيد الانتظار، ويعرض React المحتوى البديل لأقرب Suspense. وتنتقل الـ Promises المرفوضة إلى أقرب [حدّ خطأ (Error Boundary)](/reference/react/Component#catching-rendering-errors-with-an-error-boundary).

<Sandpack>

```js src/App.js active
import { use, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { fetchData } from './data.js';

export default function App() {
  return (
    <ErrorBoundary fallback={<p>Could not fetch albums.</p>}>
      <Suspense fallback={<Loading />}>
        <Albums />
      </Suspense>
    </ErrorBoundary>
  );
}

function Albums() {
  const albums = use(fetchData('/albums'));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }];
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

</Sandpack>

<Solution />

#### جلب البيانات باستخدام `useEffect` {/*fetching-data-with-useeffect*/}

قبل `use`، كان النهج الشائع هو جلب البيانات في تأثير (Effect) وتحديث الحالة عند وصول البيانات. وبالمقارنة مع `use`، يتطلب هذا النهج إدارة حالات التحميل والخطأ يدويًا. لمزيد من التفاصيل عن سبب عدم تشجيع الجلب داخل تأثير، راجع [قد لا تحتاج إلى تأثير (Effect)](/learn/you-might-not-need-an-effect#fetching-data).

<Sandpack>

```js src/App.js active
import { useState, useEffect } from 'react';
import { fetchAlbums } from './data.js';

export default function App() {
  const [albums, setAlbums] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAlbums()
      .then(data => {
        setAlbums(data);
        setIsLoading(false);
      })
      .catch(err => {
        setError(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <h2>Loading...</h2>;
  }

  if (error) {
    return <p>Error: {error.message}</p>;
  }

  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
export async function fetchAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }];
}
```

</Sandpack>

<Solution />

</Recipes>

<Pitfall>

##### يجب أن تكون الـ Promises الممرَّرة إلى `use` مخزَّنة مؤقتًا {/*promises-must-cached*/}

يُعاد إنشاء الـ Promises المنشأة أثناء التصيير مع كل تصيير، مما يجعل React يعرض المحتوى البديل لـ Suspense مرارًا ويمنع ظهور المحتوى.

```js
function Albums() {
  // 🔴 `fetch` creates a new Promise on every render.
  const albums = use(fetch('/albums'));
  // ...
}
```

بدلًا من ذلك، مرّر Promise من ذاكرة تخزين مؤقت، أو من [إطار عمل يدعم Suspense](/reference/react/Suspense#suspense-enabled-frameworks)، أو من مكوّن خادم:

```js
// ✅ fetchData reads the Promise from a cache.
const albums = use(fetchData('/albums'));
```

</Pitfall>

<DeepDive>

#### لماذا يُعاد إنشاء الـ Promises مع كل تصيير؟ {/*why-promises-recreated*/}

[لا يحافظ React على الحالة في عمليات التصيير التي عُلّقت قبل التركيب](/reference/react/Suspense#caveats). وبعد كل تعليق، يعيد React محاولة التصيير من البداية، لذا فإن أي Promise أُنشئ أثناء التصيير يُعاد إنشاؤه.

من الطرق الشائعة التي قد يُعاد بها إنشاء Promise أثناء التصيير دون قصد:

```js
function Albums() {
  // 🔴 `fetch` creates a new Promise on every render.
  const albums = use(fetch('/albums'));

  // 🔴 Uncached `async` function calls create a new Promise on every render.
  const albums = use((async () => {
    const res = await fetch('/albums');
    return res.json();
  })());

  // 🔴 Adding `.then` returns a new Promise on every render,
  // even if `fetchData` is cached.
  const albums = use(fetchData('/albums').then(res => res.json()));
  // ...
}
```

والأفضل أن تُنشأ الـ Promises قبل التصيير، كأن تكون في معالج حدث أو محمّل مسار (route loader) أو مكوّن خادم، ثم تُمرَّر إلى المكوّن الذي يستدعي `use`. فالجلب الكسول أثناء التصيير يؤخّر طلبات الشبكة وقد يُنشئ شلالات (waterfalls).

```js
// ✅ fetchData reads the Promise from a cache.
const albums = use(fetchData('/albums'));
```

</DeepDive>

---

### تخزين الـ Promises مؤقتًا لمكوّنات العميل {/*caching-promises-for-client-components*/}

يجب أن تكون الـ Promises الممرَّرة إلى `use` في مكوّنات العميل مخزَّنة مؤقتًا ليُعاد استخدام نسخة الـ Promise نفسها عبر إعادات التصيير. وإذا أُنشئ Promise جديد مباشرةً أثناء التصيير، فسيعرض React المحتوى البديل لـ Suspense مع كل إعادة تصيير.

```js
// ✅ Cache the Promise so the same one is reused across renders
let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}
```

تُرجع الدالة `fetchData` الـ Promise نفسه في كل مرة تُستدعى فيها مع عنوان URL نفسه. وعندما يتلقى `use` الـ Promise نفسه في إعادة تصيير، فإنه يقرأ القيمة المحلولة بالفعل بصورة متزامنة دون تعليق.

<Note>

تعتمد طريقة تخزين الـ Promises مؤقتًا على إطار العمل الذي تستخدمه مع Suspense. وعادةً توفّر أُطر العمل آليات تخزين مؤقت مدمجة. وإذا كنت لا تستخدم إطار عمل، فيمكنك استخدام ذاكرة تخزين مؤقت بسيطة على مستوى الوحدة (module) مثل الواردة أعلاه، أو [مصدر بيانات يدعم Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary).

</Note>

في المثال أدناه، يؤدي النقر على "Re-render" إلى تحديث الحالة في `App` وتشغيل إعادة تصيير. ولأن `fetchData` تُرجع الـ Promise المخزَّن مؤقتًا نفسه، يقرأ `Albums` القيمة بصورة متزامنة بدلًا من عرض المحتوى البديل لـ Suspense مرة أخرى.

<Sandpack>

```js src/App.js active
import { use, Suspense, useState } from 'react';
import { fetchData } from './data.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Re-render
      </button>
      <p>Render count: {count}</p>
      <Suspense fallback={<p>Loading...</p>}>
        <Albums />
      </Suspense>
    </>
  );
}

function Albums() {
  const albums = use(fetchData('/albums'));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url === '/albums') {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }];
}
```

</Sandpack>

<DeepDive>

#### كيف تنفّذ ذاكرة تخزين مؤقت للـ Promises {/*how-to-implement-a-promise-cache*/}

تخزّن الذاكرة المؤقتة الأساسية الـ Promise بمفتاح هو عنوان URL ليُعاد استخدام النسخة نفسها عبر عمليات التصيير. ولتجنّب المحتويات البديلة غير الضرورية لـ Suspense أيضًا عندما تكون البيانات متاحة بالفعل، يمكنك ضبط الحقلين `status` و`value` (أو `reason`) على الـ Promise. يتحقق React من هذه الحقول عند استدعاء `use`: فإذا كانت `status` تساوي `'fulfilled'`، فإنه يقرأ `value` بصورة متزامنة دون تعليق. وإذا كانت `status` تساوي `'rejected'`، فإنه يرمي `reason`. وإذا كان الحقل مفقودًا أو `'pending'`، فإنه يُعلّق المكوّن.

```js
let cache = new Map();

function fetchData(url) {
  if (!cache.has(url)) {
    const promise = getData(url);
    promise.status = 'pending';
    promise.then(
      value => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      reason => {
        promise.status = 'rejected';
        promise.reason = reason;
      },
    );
    cache.set(url, promise);
  }
  return cache.get(url);
}
```

هذا مفيد أساسًا لمؤلفي المكتبات الذين يبنون طبقات بيانات متوافقة مع Suspense. سيضبط React الحقل `status` بنفسه على الـ Promises التي لا تحتوي عليه، لكن ضبطه بنفسك يتجنّب تصييرًا إضافيًا عندما تكون البيانات متاحة بالفعل.

يشكّل نمط الذاكرة المؤقتة هذا الأساس لـ[إعادة جلب البيانات](#re-fetching-data-in-client-components) (حيث يؤدي تغيير مفتاح الذاكرة المؤقتة إلى جلب جديد) و[التحميل المسبق للبيانات عند التمرير بالمؤشر](#preloading-data-on-hover) (حيث يعني استدعاء `fetchData` مبكرًا أن الـ Promise قد يكون محلولًا بالفعل حين يقرؤه `use`).

</DeepDive>

<Pitfall>

##### لا تتجاوز استدعاء `use` بناءً على ما إذا كان الـ Promise قد استقر بالفعل. {/*conditional-use*/}

على خلاف الخطّافات الأخرى، يمكن استدعاء `use` داخل الشروط والحلقات، لكن يجب دائمًا استدعاؤه للـ Promise نفسه. لا تقرأ `promise.status` أو `promise.value` مباشرةً لتجاوز `use`؛ بل مرّر الـ Promise دائمًا إلى `use` ودع React يتعامل معه.


```js
// 🔴 Don't bypass `use` by reading promise status directly
if (promise.status === 'fulfilled') {
  return promise.value;
}
const value = use(promise);
```

```js
// ✅ Pass the promise to `use` and let React track the promise
const value = use(promise);
```

تجاوز `use` بهذه الطريقة قد يكسر تحسينات Suspense في React وميزات Suspense في React DevTools. يمكنك استدعاء `use(promise)` بصورة شرطية، لكن لا تستدعِ `use(promise)` شرطيًا بناءً على الـ promise نفسه.

</Pitfall>

---

### إعادة جلب البيانات في مكوّنات العميل {/*re-fetching-data-in-client-components*/}

لتحديث البيانات عند عنوان URL نفسه (مثلًا بزر "Refresh")، أبطِل إدخال الذاكرة المؤقتة وابدأ جلبًا جديدًا داخل [`startTransition`](/reference/react/startTransition). خزّن الـ Promise الناتج في الحالة لتشغيل إعادة تصيير. وما دام الـ Promise الجديد قيد الانتظار، يواصل React عرض المحتوى الحالي لأن التحديث داخل انتقال (Transition).

```js
function App() {
  const [albumsPromise, setAlbumsPromise] = useState(fetchData('/albums'));
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/albums'));
    });
  }
  // ...
}
```

تمسح `refetchData` إدخال الذاكرة المؤقتة القديم وتبدأ جلبًا جديدًا عند عنوان URL نفسه. ويؤدي تخزين الـ Promise الناتج في الحالة إلى تشغيل إعادة تصيير داخل الانتقال. وعند إعادة التصيير، يتلقى `Albums` الـ Promise الجديد ويُعلَّق `use` عليه بينما يواصل React عرض المحتوى القديم.

<Sandpack>

```js src/App.js active
import { Suspense, useState, useTransition } from 'react';
import { use } from 'react';
import { fetchData, refetchData } from './data.js';

export default function App() {
  const [albumsPromise, setAlbumsPromise] = useState(
    () => fetchData('/the-beatles/albums')
  );
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/the-beatles/albums'));
    });
  }

  return (
    <>
      <button
        onClick={handleRefresh}
        disabled={isPending}
      >
        {isPending ? 'Refreshing...' : 'Refresh'}
      </button>
      <div style={{ opacity: isPending ? 0.6 : 1 }}>
        <Suspense fallback={<Loading />}>
          <Albums albumsPromise={albumsPromise} />
        </Suspense>
      </div>
    </>
  );
}

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

export function refetchData(url) {
  cache.delete(url);
  return fetchData(url);
}

async function getData(url) {
  if (url.startsWith('/the-beatles/albums')) {
    return await getAlbums();
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });

  return [{
    id: 13,
    title: 'Let It Be',
    year: 1970
  }, {
    id: 12,
    title: 'Abbey Road',
    year: 1969
  }, {
    id: 11,
    title: 'Yellow Submarine',
    year: 1969
  }, {
    id: 10,
    title: 'The Beatles',
    year: 1968
  }, {
    id: 9,
    title: 'Magical Mystery Tour',
    year: 1967
  }];
}
```

```css
button { margin-bottom: 10px; }
```

</Sandpack>

<Note>

عادةً توفّر أُطر العمل التي تدعم Suspense آليات تخزين مؤقت وإبطال خاصة بها. والذاكرة المؤقتة المخصصة أعلاه مفيدة لفهم النمط، لكن عمليًا فضّل حل جلب البيانات الذي يوفّره إطار عملك.

</Note>

---

### التحميل المسبق للبيانات عند التمرير بالمؤشر {/*preloading-data-on-hover*/}

يمكنك بدء تحميل البيانات قبل الحاجة إليها باستدعاء `fetchData` أثناء حدث التمرير بالمؤشر (hover). وبما أن `fetchData` تخزّن الـ Promise مؤقتًا، فقد تكون البيانات متاحة بالفعل حين ينقر المستخدم. وإذا كان الـ Promise قد حُلّ حين يقرؤه `use`، فإن React يصيّر المكوّن فورًا دون عرض محتوى بديل لـ Suspense.

```js
<button
  onMouseEnter={() => fetchData(`/${id}/albums`)}
  onClick={() => {
    startTransition(() => {
      setArtistId(id);
    });
  }}
>
```

في هذا المثال، يؤدي التمرير بالمؤشر فوق زر فنان إلى بدء جلب ألبوماته في الخلفية. ودون التمرير أولًا، يعرض النقر محتوى بديلًا للتحميل. جرّب التمرير بالمؤشر فوق زر لحظة قبل النقر لترى الفرق.

<Sandpack>

```js src/App.js active
import { Suspense, useState, useTransition } from 'react';
import Albums from './Albums.js';
import { fetchData } from './data.js';

export default function App() {
  const [artistId, setArtistId] = useState('the-beatles');
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <div>
        {['the-beatles', 'led-zeppelin', 'pink-floyd'].map(id => (
          <button
            key={id}
            onMouseEnter={() => {
              fetchData(`/${id}/albums`);
            }}
            onClick={() => {
              startTransition(() => {
                setArtistId(id);
              });
            }}
          >
            {id === 'the-beatles' ? 'The Beatles' :
             id === 'led-zeppelin' ? 'Led Zeppelin' :
             'Pink Floyd'}
          </button>
        ))}
      </div>
      <Suspense key={artistId} fallback={<Loading />}>
        <Albums artistId={artistId} />
      </Suspense>
    </>
  );
}

function Loading() {
  return <h2>Loading...</h2>;
}
```

```js src/Albums.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Albums({ artistId }) {
  const albums = use(fetchData(`/${artistId}/albums`));
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    const promise = getData(url);
    // Set status fields so React can read the value
    // synchronously if the Promise resolves before
    // `use` is called (e.g. when preloading on hover).
    promise.status = 'pending';
    promise.then(
      value => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      reason => {
        promise.status = 'rejected';
        promise.reason = reason;
      },
    );
    cache.set(url, promise);
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/the-beatles/albums')) {
    return await getAlbums('the-beatles');
  } else if (url.startsWith('/led-zeppelin/albums')) {
    return await getAlbums('led-zeppelin');
  } else if (url.startsWith('/pink-floyd/albums')) {
    return await getAlbums('pink-floyd');
  } else {
    throw Error('Not implemented');
  }
}

async function getAlbums(artistId) {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 800);
  });

  if (artistId === 'the-beatles') {
    return [{
      id: 13,
      title: 'Let It Be',
      year: 1970
    }, {
      id: 12,
      title: 'Abbey Road',
      year: 1969
    }, {
      id: 11,
      title: 'Yellow Submarine',
      year: 1969
    }];
  } else if (artistId === 'led-zeppelin') {
    return [{
      id: 10,
      title: 'Coda',
      year: 1982
    }, {
      id: 9,
      title: 'In Through the Out Door',
      year: 1979
    }, {
      id: 8,
      title: 'Presence',
      year: 1976
    }];
  } else {
    return [{
      id: 7,
      title: 'The Wall',
      year: 1979
    }, {
      id: 6,
      title: 'Animals',
      year: 1977
    }, {
      id: 5,
      title: 'Wish You Were Here',
      year: 1975
    }];
  }
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

---

### بثّ البيانات من الخادم إلى العميل {/*streaming-data-from-server-to-client*/}

يمكن بثّ البيانات من الخادم إلى العميل بتمرير Promise كخاصية (prop) من مكوّن خادم إلى مكوّن عميل.

```js
import { fetchMessage } from './lib.js';
import { Message } from './message.js';

export default function App() {
  const messagePromise = fetchMessage();
  return (
    <Suspense fallback={<p>waiting for message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

ثم يأخذ مكوّن العميل الـ Promise الذي تلقاه كخاصية ويمرّره إلى واجهة `use`. وهذا يتيح لمكوّن العميل قراءة القيمة من الـ Promise الذي أنشأه مكوّن الخادم في الأصل.

```js
// message.js
'use client';

import { use } from 'react';

export function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}
```
ولأن `Message` ملفوف داخل حدّ [Suspense](/reference/react/Suspense)، سيُعرض المحتوى البديل إلى أن يُحَل الـ Promise. وعندما يُحَل الـ Promise، ستقرأ واجهة `use` القيمة وسيحلّ المكوّن `Message` محل المحتوى البديل لـ Suspense.

<Sandpack>

```js src/message.js active
"use client";

import { use, Suspense } from "react";

function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}

export function MessageContainer({ messagePromise }) {
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

```js src/App.js hidden
import { useState } from "react";
import { MessageContainer } from "./message.js";

function fetchMessage() {
  return new Promise((resolve) => setTimeout(resolve, 1000, "⚛️"));
}

export default function App() {
  const [messagePromise, setMessagePromise] = useState(null);
  const [show, setShow] = useState(false);
  function download() {
    setMessagePromise(fetchMessage());
    setShow(true);
  }

  if (show) {
    return <MessageContainer messagePromise={messagePromise} />;
  } else {
    return <button onClick={download}>Download message</button>;
  }
}
```

```js src/index.js hidden
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

// TODO: update this example to use
// the Codesandbox Server Component
// demo environment once it is created
import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

</Sandpack>

<DeepDive>

#### هل أحلّ الـ Promise في مكوّن خادم أم مكوّن عميل؟ {/*resolve-promise-in-server-or-client-component*/}

إذا كان لديك Promise، فعليك في مرحلة ما فكّه لقراءة قيمته. تفكّه بـ `await` في مكوّن الخادم، وبـ `use` في مكوّن العميل.

وعادةً يكون أبسط خيار هو استخدام `await` على الـ Promise حيث تنشئه. يُعلَّق مكوّن الخادم إلى أن تصبح البيانات جاهزة، وينتظر كل ما تحته أيضًا:

```js
// Server Component
export default async function App() {
  const messageContent = await fetchMessage();
  return <Message messageContent={messageContent} />;
}
```

لكن لا يلزمك فكّه فورًا. يمكنك تمرير الـ Promise إلى الأسفل كخاصية، وفكّه في مستوى أعمق من الشجرة. سيظل المكوّن الذي يقرأ الـ Promise معلَّقًا، لكن ذلك الجزء من الشجرة وحده ينتظر البيانات. لفّ ذلك المكوّن داخل حدّ [`<Suspense>`](/reference/react/Suspense) لعرض محتوى بديل بينما تُصيَّر بقية الصفحة فورًا.

فمثلًا، يمكن لمكوّن خادم أعمق أن يستخدم `await` على الـ Promise الذي يتلقاه:

```js
import { Suspense } from 'react';

// Server Component
export default function App() {
  const messagePromise = fetchMessage();
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}

// Server Component
async function Message({ messagePromise }) {
  const messageContent = await messagePromise;
  return <p>{messageContent}</p>;
}
```

أو، في ملف منفصل، يمكن لمكوّن عميل فكّ الـ Promise نفسه بـ `use`:

```js
// Client Component
'use client';

import { use } from 'react';

export function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>{messageContent}</p>;
}
```

يعمل تمرير الـ Promise إلى الأسفل بالطريقة نفسها في الحالتين. فكلاهما يُعلَّق حيث يُقرأ الـ Promise، وكلاهما يحرّر الواجهة الموجودة فوقه. والفرق الوحيد أن مكوّنات العميل لا تستطيع استخدام `await` أثناء التصيير، لذا تفكّ الـ Promise بـ `use`. وحالة شائعة لذلك هي المحتوى التفاعلي مثل النوافذ المنبثقة (popovers) وتلميحات الأدوات (tooltips)، حيث لا تُطلب البيانات إلا بعد التمرير بالمؤشر أو النقر.

راجع [إظهار المحتوى معًا دفعة واحدة](/reference/react/Suspense#revealing-content-together-at-once) للاطلاع على إرشادات حول مواضع حدود Suspense.

</DeepDive>

---

### عرض خطأ باستخدام حدّ خطأ (Error Boundary) {/*displaying-an-error-with-an-error-boundary*/}

إذا رُفض الـ Promise الممرَّر إلى `use`، ينتقل الخطأ إلى أقرب [حدّ خطأ (Error Boundary)](/reference/react/Component#catching-rendering-errors-with-an-error-boundary). لفّ المكوّن الذي يستدعي `use` داخل حدّ خطأ لعرض محتوى بديل عند رفض الـ Promise.

في المثال أدناه، تفشل `fetchData` في المحاولة الأولى (reject) وتنجح عند إعادة المحاولة. يلتقط حدّ الخطأ الرفض ويعرض محتوى بديلًا مع زر "Try again".

<Sandpack>

```js src/App.js active
import { use, Suspense, useState, startTransition } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { fetchData, refetchData } from "./data.js";

export default function App() {
  const [albumsPromise, setAlbumsPromise] = useState(
    () => fetchData('/the-beatles/albums')
  );

  function handleRetry() {
    startTransition(() => {
      setAlbumsPromise(refetchData('/the-beatles/albums'));
    });
  }

  return (
    <ErrorBoundary
      resetKeys={[albumsPromise]}
      fallbackRender={() => (
        <>
          <p>⚠️ Something went wrong loading the albums.</p>
          <button onClick={handleRetry}>Try again</button>
        </>
      )}
    >
      <Suspense fallback={<p>Loading...</p>}>
        <Albums albumsPromise={albumsPromise} />
      </Suspense>
    </ErrorBoundary>
  );
}

function Albums({ albumsPromise }) {
  const albums = use(albumsPromise);
  return (
    <ul>
      {albums.map(album => (
        <li key={album.id}>
          {album.title} ({album.year})
        </li>
      ))}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();
let retried = false;

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

export function refetchData(url) {
  cache.delete(url);
  retried = true;
  return fetchData(url);
}

async function getData(url) {
  // Add a fake delay to make the loading state visible.
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (url === '/the-beatles/albums') {
    // Fail the first attempt to demonstrate the Error Boundary,
    // then succeed on retry.
    if (!retried) {
      throw new Error('Example Error: Failed to fetch albums');
    }
    return [{
      id: 13,
      title: 'Let It Be',
      year: 1970
    }, {
      id: 12,
      title: 'Abbey Road',
      year: 1969
    }, {
      id: 11,
      title: 'Yellow Submarine',
      year: 1969
    }, {
      id: 10,
      title: 'The Beatles',
      year: 1968
    }];
  }
  throw new Error('Not implemented');
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0",
    "react-dom": "19.0.0",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```
</Sandpack>

---

## الاستخدام (المتصفح) {/*usage-browser*/}

### تصيير مكوّن في المتصفح فقط {/*rendering-a-component-only-in-the-browser*/}

مرّر القيمة التي تُرجعها [`browser`](/reference/react-dom/browser) إلى `use` داخل مكوّن ينبغي ألّا يُصيَّر إلا في المتصفح.

انقر **Reload** لترى المحتوى البديل للتحميل في HTML الأولي. وبعد الترطيب (hydration)، يعرض React المسودة المحمَّلة من `localStorage`.

<Sandpack>

```js src/App.js active
import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';

function SavedDraft() {
  use(browser('The draft is stored in localStorage.'));
  const [draft, setDraft] = useState(
    () => localStorage.getItem('draft') ?? ''
  );

  function handleChange(event) {
    const nextDraft = event.target.value;
    setDraft(nextDraft);
    localStorage.setItem('draft', nextDraft);
  }

  return (
    <label>
      Draft:
      <textarea
        value={draft}
        onChange={handleChange}
        rows={4}
        cols={30}
      />
    </label>
  );
}

export default function App() {
  return (
    <>
      <h1>Saved draft</h1>
      <Suspense fallback={<p>Loading draft...</p>}>
        <SavedDraft />
      </Suspense>
    </>
  );
}
```

```js src/Document.js hidden
import App from './App.js';

export default function Document() {
  return (
    <html lang="en">
      <head>
        <title>Saved draft</title>
        <style>{`
          h1 { font-size: 24px; margin-top: 0; }
          label, textarea { display: block; }
          textarea { margin-top: 5px; }
        `}</style>
      </head>
      <body>
        <App />
      </body>
    </html>
  );
}
```

```js src/index.js hidden
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server';
import Document from './Document.js';
import { flushReadableStreamToFrame } from './demo-helpers.js';
import './styles.css';

async function main(frame) {
  const stream = await renderToReadableStream(<Document />);
  await flushReadableStreamToFrame(stream, frame);

  // Wait so both the fallback and hydrated content are visible.
  await new Promise(resolve => setTimeout(resolve, 1200));
  hydrateRoot(frame.contentDocument, <Document />);
}

main(document.getElementById('preview'));
```

```js src/demo-helpers.js hidden
export async function flushReadableStreamToFrame(readable, frame) {
  const doc = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    doc.write(decoder.decode(value, {stream: true}));
  }

  doc.write(decoder.decode());
  doc.close();
}
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Browser-only rendering</title>
</head>
<body>
  <iframe id="preview" title="Rendered page"></iframe>
</body>
</html>
```

```css src/styles.css hidden
iframe {
  width: 100%;
  height: 160px;
  border: 0;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

أثناء التصيير على الخادم، تُعلّق `use(browser())` المكوّن ويضمّن React المحتوى البديل لأقرب حدّ Suspense في HTML. وفي المتصفح، تُرجع `use(browser())` القيمة `undefined` وتُصيَّر المسودة المحفوظة بصورة طبيعية.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "Suspense Exception: This is not a real error!" {/*suspense-exception-error*/}

أنت تستدعي `use` داخل كتلة try-catch. يرمي `use` استثناءً داخليًا ليتكامل مع Suspense، لذا لا يمكن لفّه داخل try-catch. بدلًا من ذلك، لفّ المكوّن الذي يستدعي `use` داخل [حدّ خطأ (Error Boundary)](#displaying-an-error-with-an-error-boundary) للتعامل مع الأخطاء.

```jsx
function Albums({ albumsPromise }) {
  try {
    // ❌ Don't wrap `use` in try-catch
    const albums = use(albumsPromise);
  } catch (e) {
    return <p>Error</p>;
  }
  // ...
```

بدلًا من ذلك، لفّ المكوّن داخل حدّ خطأ:

```jsx
function Albums({ albumsPromise }) {
  // ✅ Call `use` without try-catch
  const albums = use(albumsPromise);
  // ...
```

```jsx
// ✅ Use an Error Boundary to handle errors
<ErrorBoundary fallback={<p>Error</p>}>
  <Albums albumsPromise={albumsPromise} />
</ErrorBoundary>
```

---

### يظهر لي التحذير: "A component was suspended by an uncached promise" {/*uncached-promise-error*/}

الـ Promise الممرَّر إلى `use` غير مخزَّن مؤقتًا، لذا لا يستطيع React إعادة استخدامه عبر إعادات التصيير.

يحدث هذا عادةً عند استدعاء `fetch` أو دالة `async` مباشرةً أثناء التصيير:

```js
function Albums() {
  // 🔴 This creates a new Promise on every render
  const albums = use(fetch('/albums'));
  // ...
}
```

لإصلاح ذلك، خزّن الـ Promise مؤقتًا ليُعاد استخدام النسخة نفسها:

```js
// ✅ fetchData returns the same Promise for the same URL
const albums = use(fetchData('/albums'));
```

راجع [تخزين الـ Promises مؤقتًا لمكوّنات العميل](#caching-promises-for-client-components) لمزيد من التفاصيل.
