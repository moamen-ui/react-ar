---
title: resume
---

<Intro>

تعمل `resume` stream لشجرة (tree) React سبق عمل prerender لها إلى [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js
const stream = await resume(reactNode, postponedState, options?)
```

</Intro>

<InlineToc />

<Note>

يعتمد هذا الـ API على [Web Streams.](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) أما في Node.js فاستخدم [`resumeToPipeableStream`](/reference/react-dom/server/resumeToPipeableStream) بدلًا منها.

</Note>

---

## المرجع {/*reference*/}

### `resume(node, postponedState, options?)` {/*resume*/}

استدعِ `resume` لاستئناف عمل render لشجرة (tree) React سبق عمل prerender لها على هيئة HTML إلى [Readable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)

```js
import { resume } from 'react-dom/server';
import {getPostponedState} from './storage';

async function handler(request, writable) {
  const postponed = await getPostponedState(request);
  const resumeStream = await resume(<App />, postponed);
  return resumeStream.pipeTo(writable)
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reactNode`: عقدة (node) React التي استدعيت بها `prerender`. على سبيل المثال، عنصر (element) JSX مثل `<App />`. ويُتوقع أن تمثّل المستند كاملًا، لذا ينبغي أن يعرض الـ component `App` الوسم `<html>`.
* `postponedState`: كائن (object) `postpone` المبهم الذي أرجعته [إحدى الـ APIs الخاصة بالـ prerender](/reference/react-dom/static)، محمّلًا من المكان الذي خزّنته فيه (مثل redis أو ملف أو S3).
* **اختياري** `options`: كائن يحوي خيارات الـ streaming.
  * **اختياري** `nonce`: سلسلة نصية (string) [`nonce`](http://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#nonce) للسماح بالسكربتات وفق [`script-src` في Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src).
  * **اختياري** `signal`: [إشارة إلغاء (abort signal)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) تتيح لك [إلغاء الـ server rendering](#aborting-server-rendering) وعمل render للباقي على العميل (client).
  * **اختياري** `onBrowserBailout`: callback يستدعيه React عندما يتعافى من [`browser()`](/reference/react-dom/browser) بترك الـ fallback الخاص بـ Suspense ليستبدله المتصفح. يستقبل كائن `Error` يصف الـ render الخاص بالمتصفح فقط، وكائن `errorInfo` يحوي `componentStack`. وإذا مُرّر سبب إلى `browser` فهو متاح في `error.cause`. افتراضيًا لا يفعل React شيئًا. [تعرّف على كيفية الإبلاغ عن الـ render الخاص بالمتصفح فقط.](/reference/react-dom/browser#reporting-browser-only-rendering-on-the-server)
  * **اختياري** `onError`: callback يُنفَّذ كلما حدث خطأ في الخادم (server)، سواء كان [قابلًا للاسترداد](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-outside-the-shell) أم [غير قابل له.](/reference/react-dom/server/renderToReadableStream#recovering-from-errors-inside-the-shell) افتراضيًا يستدعي `console.error` فقط. وإذا استبدلته من أجل [تسجيل تقارير الأعطال،](/reference/react-dom/server/renderToReadableStream#logging-crashes-on-the-server) فتأكد من أنك ما زلت تستدعي `console.error`.


#### القيمة المُرجعة {/*returns*/}

تُرجع `resume` Promise:

- إذا أنتجت `resume` [الـ shell](/reference/react-dom/server/renderToReadableStream#specifying-what-goes-into-the-shell) بنجاح، فسيُحَلّ الـ Promise بـ [Readable Web Stream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream) يمكن تمريره إلى [Writable Web Stream.](https://developer.mozilla.org/en-US/docs/Web/API/WritableStream)
- وإذا حدث خطأ في الـ shell، فسيُرفض الـ Promise مع ذلك الخطأ.

يملك الـ stream المُرجَع خاصية (property) إضافية:

* `allReady`: Promise يُحَلّ عند اكتمال كل الـ render. يمكنك استخدام `await stream.allReady` قبل إرجاع الاستجابة (response) [لزواحف محركات البحث والتوليد الثابت.](/reference/react-dom/server/renderToReadableStream#waiting-for-all-content-to-load-for-crawlers-and-static-generation) وإذا فعلت ذلك فلن تحصل على تحميل تدريجي، وسيحتوي الـ stream على HTML النهائي.

#### محاذير {/*caveats*/}

- لا تقبل `resume` الخيارات `bootstrapScripts` أو `bootstrapScriptContent` أو `bootstrapModules`. بل عليك تمرير هذه الخيارات إلى استدعاء `prerender` الذي يولّد `postponedState`. ويمكنك أيضًا حقن محتوى التمهيد (bootstrap) يدويًا في الـ stream القابل للكتابة.
- لا تقبل `resume` الخيار `identifierPrefix` لأن البادئة يجب أن تكون نفسها في `prerender` و`resume` كليهما.
- بما أن `nonce` لا يمكن تمريره إلى prerender، فينبغي ألا تمرره إلى `resume` إلا إذا كنت لا تمرر سكربتات إلى prerender.
- تعيد `resume` عمل render من الـ root حتى تجد component لم يكتمل عمل prerender له. ولا تُتخطّى كليًا إلا الـ components التي اكتمل عمل prerender لها بالكامل، أي التي انتهى الـ prerender لها ولأبنائها (child).

## الاستخدام {/*usage*/}

### استئناف prerender {/*resuming-a-prerender*/}

<Sandpack>

```js src/App.js hidden
```

```html public/index.html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>
  <iframe id="container"></iframe>
</body>
</html>
```

```js src/index.js
import {
  flushReadableStreamToFrame,
  getUser,
  Postponed,
  sleep,
} from "./demo-helpers";
import { StrictMode, Suspense, use, useEffect } from "react";
import { prerender } from "react-dom/static";
import { resume } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";

function Header() {
  return <header>Me and my descendants can be prerendered</header>;
}

const { promise: cookies, resolve: resolveCookies } = Promise.withResolvers();

function Main() {
  const { sessionID } = use(cookies);
  const user = getUser(sessionID);

  useEffect(() => {
    console.log("reached interactivity!");
  }, []);

  return (
    <main>
      Hello, {user.name}!
      <button onClick={() => console.log("hydrated!")}>
        Clicking me requires hydration.
      </button>
    </main>
  );
}

function Shell({ children }) {
  // In a real app, this is where you would put your html and body.
  // We're just using tags here we can include in an existing body for demonstration purposes
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}

function App() {
  return (
    <Shell>
      <Suspense fallback="loading header">
        <Header />
      </Suspense>
      <Suspense fallback="loading main">
        <Main />
      </Suspense>
    </Shell>
  );
}

async function main(frame) {
  // Layer 1
  const controller = new AbortController();
  const prerenderedApp = prerender(<App />, {
    signal: controller.signal,
    onError(error) {
      if (error instanceof Postponed) {
      } else {
        console.error(error);
      }
    },
  });
  // We're immediately aborting in a macrotask.
  // Any data fetching that's not available synchronously, or in a microtask, will not have finished.
  setTimeout(() => {
    controller.abort(new Postponed());
  });

  const { prelude, postponed } = await prerenderedApp;
  await flushReadableStreamToFrame(prelude, frame);

  // Layer 2
  // Just waiting here for demonstration purposes.
  // In a real app, the prelude and postponed state would've been serialized in Layer 1 and Layer would deserialize them.
  // The prelude content could be flushed immediately as plain HTML while
  // React is continuing to render from where the prerender left off.
  await sleep(2000);

  // You would get the cookies from the incoming HTTP request
  resolveCookies({ sessionID: "abc" });

  const stream = await resume(<App />, postponed);

  await flushReadableStreamToFrame(stream, frame);

  // Layer 3
  // Just waiting here for demonstration purposes.
  await sleep(2000);

  hydrateRoot(frame.contentWindow.document, <App />);
}

main(document.getElementById("container"));

```

```js src/demo-helpers.js
export async function flushReadableStreamToFrame(readable, frame) {
  const document = frame.contentWindow.document;
  const decoder = new TextDecoder();
  const reader = readable.getReader();

  while (true) {
    const {done, value} = await reader.read();
    if (done) {
      break;
    }
    const partialHTML = decoder.decode(value, {stream: true});
    document.write(partialHTML);
  }

  document.write(decoder.decode());
}

// This doesn't need to be an error.
// You can use any other means to check if an error during prerender was
// from an intentional abort or a real error.
export class Postponed extends Error {}

// We're just hardcoding a session here.
export function getUser(sessionID) {
  return {
    name: "Alice",
  };
}

export function sleep(timeoutMS) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, timeoutMS);
  });
}
```

</Sandpack>

### قراءات إضافية {/*further-reading*/}

يتصرف الاستئناف مثل `renderToReadableStream`. وللمزيد من الأمثلة، اطلع على [قسم الاستخدام في `renderToReadableStream`](/reference/react-dom/server/renderToReadableStream#usage).
يتضمن [قسم الاستخدام في `prerender`](/reference/react-dom/static/prerender#usage) أمثلة على استخدام `prerender` تحديدًا.
