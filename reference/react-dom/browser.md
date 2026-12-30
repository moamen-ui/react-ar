---
title: browser
---

<Intro>

تتيح لك `browser` وسم الـ component على أنه خاص بالمتصفح فقط أثناء الـ server rendering.

```js
use(browser(reason?))
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `browser(reason?)` {/*browser*/}

استدعِ `browser` داخل [`use`](/reference/react/use) لوسم الـ component على أنه خاص بالمتصفح فقط أثناء الـ server rendering:

```js
import { use } from 'react';
import { browser } from 'react-dom';

function BrowserOnly() {
  use(browser('This component requires browser APIs.'));
  return <BrowserContent />;
}
```

أثناء الـ server rendering، توقف `use(browser())` عمل render للـ component وتترك مكانه الـ fallback الخاص بأقرب حدّ [`<Suspense>`](/reference/react/Suspense). وفي المتصفح، تُرجع `use(browser())` القيمة `undefined`، فيعمل React render للـ component بشكل طبيعي.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reason` **(اختياري)**: سلسلة نصية (string) أو دالة (function) تشرح سبب حاجة المحتوى إلى عمل render له في المتصفح. تصبح السلسلة النصية أو القيمة التي تُرجعها الدالة هي `cause` للكائن `Error` الممرَّر إلى [`onBrowserBailout`](#reporting-browser-only-rendering-on-the-server). يستدعي React دالة السبب في كل مرة يصادف فيها الـ server renderer القيمة التي أرجعتها `browser`، ولا يستدعيها في المتصفح. وإذا كان إنشاء السبب مكلفًا، فمرّر دالة مثل `() => new Error(...)`.

#### القيمة المُرجعة {/*returns*/}

تُرجع `browser` قيمة معتمة (opaque) يمكنك تمريرها إلى `use` داخل الـ component، أو استخدامها سببًا عند [إلغاء الـ server render](#aborting-pending-server-rendering-for-the-browser). وفي المتصفح، يؤدي تمرير هذه القيمة إلى `use` إلى إرجاع `undefined`.

#### محاذير {/*caveats*/}

* يجب أن تكون `use(browser())` داخل حدّ `<Suspense>` أثناء الـ server rendering. فبدونه يفشل الـ server render.
* يجب استدعاء `use(browser())` من [Client Component](/reference/rsc/use-client) لا من [Server Component](/reference/rsc/server-components).
* استدعاء `browser()` وحده ليس له أي أثر. ولوسم الـ component على أنه خاص بالمتصفح فقط، مرّر القيمة التي أرجعتها `browser` إلى `use`. ولا ترمِها (throw).

---

## الاستخدام {/*usage*/}

### عمل render للمحتوى في المتصفح فقط {/*rendering-content-only-in-the-browser*/}

استدعِ `browser` داخل `use` في الـ component الذي ينبغي عمل render له في المتصفح فقط:

يمكنك استخدام ذلك بدلًا من فحص `typeof window`، أو انتظار [`Effect`](/reference/react/useEffect) لضبط حالة (state) الـ mount، أو استخدام خيار في إطار العمل (framework) لتعطيل الـ server rendering.

انقر **Reload** لترى الـ fallback الخاص بالتحميل في HTML الأولي. وبعد الـ hydration، يعرض React المسودة المحمَّلة من `localStorage`.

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

<Note>

يجب استدعاء `use(browser())` من Client Component. وإذا كان إطار العمل لديك يستخدم الـ Server Components افتراضيًا، فأضف الـ directive [`'use client'`](/reference/rsc/use-client) إلى ذلك الملف، أو انقل الاستدعاء إلى Client Component ابن (child):

```js {1}
'use client';

import { use, useState } from 'react';
import { browser } from 'react-dom';

export default function SavedDraft() {
  use(browser('The saved draft is stored in localStorage.'));
  const [draft] = useState(() => localStorage.getItem('draft') ?? '');
  return <DraftEditor initialDraft={draft} />;
}
```

</Note>

---

### الـ render الشرطي على الخادم {/*conditionally-rendering-on-the-server*/}

مثل بقية استدعاءات [`use`](/reference/react/use)، يمكن استدعاء `use(browser())` داخل عبارة شرطية أو بعد إرجاع مبكر. وهذا يتيح لـ component أو custom Hook أن يمتنع عن الـ server rendering بناءً على شرط، مثل قيمة إحدى الـ props.

فمثلًا، يقبل الـ Hook `useTimeZone` هذا قيمة افتراضية اختيارية. وعند تمريرها، يعرض React القيمة الافتراضية في HTML الأولي وفي المتصفح. وبدون قيمة افتراضية، يعمل الـ component suspend أثناء الـ server rendering، ثم يعرض المنطقة الزمنية المحلية للجهاز في المتصفح.

انقر **Reload** لترى الـ fallback الخاص بالتحميل قبل ظهور المنطقة الزمنية للمستخدم.

<Sandpack>

```js src/App.js
import { Suspense } from 'react';
import { useTimeZone } from './useTimeZone.js';

function TimeZone({label, defaultTimeZone}) {
  const timeZone = useTimeZone(defaultTimeZone);
  return <p>{label}: <strong>{timeZone}</strong></p>;
}

export default function App() {
  return (
    <>
      <h1>Event details</h1>
      <TimeZone
        label="Event time zone"
        defaultTimeZone="America/New_York"
      />
      <Suspense fallback={<p>Loading your time zone...</p>}>
        <TimeZone label="Your time zone" />
      </Suspense>
    </>
  );
}
```

```js src/useTimeZone.js active
import { use } from 'react';
import { browser } from 'react-dom';

export function useTimeZone(defaultTimeZone) {
  if (defaultTimeZone !== undefined) {
    return defaultTimeZone;
  }

  use(browser('No default time zone was provided.'));
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
```

```js src/Document.js hidden
import App from './App.js';

export default function Document() {
  return (
    <html lang="en">
      <head>
        <title>Event details</title>
        <style>{`
          h1 { font-size: 24px; margin-top: 0; }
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
  <title>Conditional browser rendering</title>
</head>
<body>
  <iframe id="preview" title="Rendered page"></iframe>
</body>
</html>
```

```css src/styles.css hidden
iframe {
  width: 100%;
  height: 240px;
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

يمكنك تطبيق نمط مشابه لتجنّب الـ server rendering بشكل شرطي عند استخدام مكتبة لجلب البيانات تدعم Suspense:

```js {3}
function useBrowserQuery(query, options) {
  if (options.initialData === undefined) {
    use(browser('useBrowserQuery: No initial data was provided.'));
  }

  return useQuery(query, options);
}

function ProductDetails({ productId, initialData }) {
  const product = useBrowserQuery(`/api/products/${productId}`, {
    initialData,
  });

  return <h1>{product.name}</h1>;
}
```

مع `initialData`، يعمل React render للـ component إلى HTML على الخادم (server). وبدونها، يترك React الـ fallback الخاص بأقرب حدّ [`<Suspense>`](/reference/react/Suspense) في HTML. وفي المتصفح، يمكن لـ `useQuery` جلب البيانات أو قراءتها من الـ cache لدى العميل (client) كالمعتاد.

---

### الإبلاغ عن الـ render الخاص بالمتصفح على الخادم {/*reporting-browser-only-rendering-on-the-server*/}

مرّر الـ callback `onBrowserBailout` إلى الـ server renderer للإبلاغ عن الـ render الخاص بالمتصفح فقط. وعندما يترك React الـ fallback الخاص بـ Suspense للمتصفح، فإنه لا يستدعي الـ callback `onError` الخاص بالـ server renderer، ولا الـ callback [`onRecoverableError` الخاص بـ `hydrateRoot`](/reference/react-dom/client/hydrateRoot#error-logging-in-production). ويمرّر هذا المثال أيضًا سببًا، وهو متاح بوصفه `cause` للخطأ المُبلَّغ عنه:

```js
import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';
import { renderToPipeableStream } from 'react-dom/server';

function SavedDraft() {
  use(browser(() => new Error('The saved draft is stored in localStorage.')));
  const [draft] = useState(() => localStorage.getItem('draft') ?? '');
  return <DraftEditor initialDraft={draft} />;
}

function App() {
  return (
    <Suspense fallback={<p>Loading saved draft...</p>}>
      <SavedDraft />
    </Suspense>
  );
}

const { pipe } = renderToPipeableStream(<App />, {
  onShellReady() {
    pipe(response);
  },
  onBrowserBailout(error, errorInfo) {
    logBrowserBailout(error, errorInfo);
  }
});
```

تستقبل `onBrowserBailout` وسيطين (argument):

1. كائن `Error` يصف الـ render الخاص بالمتصفح فقط. وإذا مرّرت سببًا إلى `browser`، فهو متاح بوصفه `cause` لهذا الخطأ.
2. كائن `errorInfo` يحتوي على `componentStack` يبيّن مكان حدوث الـ render الخاص بالمتصفح فقط.

يمكن لدالة (function) السبب أن تُرجع أي قيمة. أرجِع `Error` جديدًا لتمنح السبب تتبّع المكدس (stack) الخاص به دون إنشاء `Error` في المتصفح. ولا يعمل React serialize للسبب في HTML.

وإذا لم يوجد حدّ Suspense يوفّر الـ fallback، يفشل الـ server render. ويبلّغ React عن الفشل عبر الـ error callbacks المعتادة في الـ renderer بدلًا من `onBrowserBailout`.

---

### إلغاء الـ server rendering المعلّق لصالح المتصفح {/*aborting-pending-server-rendering-for-the-browser*/}

إذا استدعيت إحدى الـ APIs الخاصة بالـ server rendering مباشرةً، فيمكنك التوقف عن انتظار المحتوى المعلّق وترك المتصفح يُكمل عمل الـ render له. مرّر القيمة التي أرجعتها `browser` سببًا عند إلغاء الـ server render. عندها يترك React حدود Suspense المعلّقة في حالة (state) الـ fallback، ويعمل render لمحتواها في المتصفح:

```js {1,8}
import { browser } from 'react-dom';
import { renderToPipeableStream } from 'react-dom/server';

const { pipe, abort } = renderToPipeableStream(<App />, {
  onShellReady() {
    pipe(response);
    setTimeout(() => {
      abort(browser('The server render timed out.'));
    }, 10000);
  }
});
```

سبب الإلغاء الذي تنتجه `browser` لا يستدعي الـ callback `onError` الخاص بالـ server renderer ولا الـ callback `onRecoverableError` الخاص بـ `hydrateRoot`. وبدلًا من ذلك، يبلّغ الـ server renderer عن كل حدّ Suspense جرى التعافي منه إلى `onBrowserBailout`.

وفي الـ APIs الخاصة بالـ server rendering التي تقبل [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)، مرّر `browser()` سببًا إلى [`AbortController.abort`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort).
