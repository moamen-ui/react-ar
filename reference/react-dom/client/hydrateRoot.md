---
title: hydrateRoot
---

<Intro>

تتيح لك `hydrateRoot` عرض الـ components داخل عقدة DOM (DOM node) في المتصفح سبق أن وُلّد محتوى HTML الخاص بها بواسطة [`react-dom/server`.](/reference/react-dom/server)

```js
const root = hydrateRoot(domNode, reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `hydrateRoot(domNode, reactNode, options?)` {/*hydrateroot*/}

استدعِ `hydrateRoot` لـ"ربط" React بشيفرة HTML موجودة سبق أن عمل React render لها في بيئة الخادم (server).

```js
import { hydrateRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = hydrateRoot(domNode, reactNode);
```

سيرتبط React بشيفرة HTML الموجودة داخل `domNode`، ويتولى إدارة DOM الذي بداخلها. وعادةً لا يحتوي التطبيق المبني بالكامل بواسطة React إلا على استدعاء واحد لـ `hydrateRoot` مع الـ root component الخاص به.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `domNode`: [عنصر DOM (DOM element)](https://developer.mozilla.org/en-US/docs/Web/API/Element) عمل React render له بوصفه العنصر الجذر على الخادم (server).

* `reactNode`: "عقدة React" (React node) المستخدمة لعمل render لشيفرة HTML الموجودة. تكون عادةً قطعة JSX مثل `<App />` عُمل لها render باستخدام إحدى دوال `ReactDOM Server` مثل `renderToPipeableStream(<App />)`.

* **اختياري** `options`: كائن (object) يحتوي على خيارات لـ React root هذا.

  * **اختياري** `onCaughtError`: callback يُستدعى عندما يلتقط React خطأً في الـ Error Boundary. يُستدعى مع `error` الذي التقطه الـ Error Boundary، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onUncaughtError`: callback يُستدعى عندما يُرمى خطأ ولا يلتقطه أي Error Boundary. يُستدعى مع `error` الذي رُمي، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onRecoverableError`: callback يُستدعى عندما يتعافى React تلقائيًا من الأخطاء. يُستدعى مع `error` الذي يرميه React، وكائن `errorInfo` يحتوي على `componentStack`. وقد تتضمن بعض الأخطاء القابلة للتعافي السبب الأصلي للخطأ في `error.cause`.
  * **اختياري** `identifierPrefix`: بادئة نصية يستخدمها React للمعرّفات التي تولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة roots في الصفحة نفسها. ويجب أن تكون البادئة نفسها المستخدمة على الخادم.
  * **اختياري** `formState`: حالة النموذج (form state) الناتجة عن إرسال نموذج عالجه [Server Function](/reference/rsc/server-functions). إذا عمل React render للصفحة على الخادم استجابةً لإرسال نموذج يستخدم [`useActionState`](/reference/react/useActionState) مع `permalink`، فمرّر حالة النموذج الناتجة كي تُرجع `useActionState` الحالة المُرسَلة بدلًا من `initialState`. ويجب أن تكون القيمة نفسها التي مُرّرت إلى [الـ renderer الخاص بالخادم](/reference/react-dom/server/renderToPipeableStream#parameters) باسم `formState`. ويمرّرها إطار العمل (framework) لديك عادةً نيابةً عنك.


#### القيمة المُرجعة {/*returns*/}

تُرجع `hydrateRoot` كائنًا (object) فيه دالتان: [`render`](#root-render) و[`unmount`.](#root-unmount)

#### محاذير {/*caveats*/}

* تتوقع `hydrateRoot()` أن يكون المحتوى الناتج من الـ render مطابقًا تمامًا للمحتوى الناتج من الـ render على الخادم (server). يجب أن تعامل أي اختلاف على أنه خطأ برمجي وتصلحه.
* في وضع التطوير، يحذّر React من الاختلافات أثناء الـ hydration. ولا توجد ضمانات بأن تُصحَّح اختلافات السمات (attributes) عند حدوث الاختلاف. وهذا مهم لأسباب تتعلق بالأداء، إذ إن الاختلافات نادرة في معظم التطبيقات، وبالتالي فإن التحقق من كل الترميز سيكون مكلفًا إلى حد لا يمكن تحمّله.
* من المرجح ألا يحتوي تطبيقك إلا على استدعاء واحد لـ `hydrateRoot`. وإذا كنت تستخدم إطار عمل (framework)، فقد يجري هذا الاستدعاء نيابةً عنك.
* إذا كان تطبيقك يعتمد على client rendering ولا توجد شيفرة HTML عُمل لها render مسبقًا، فاستخدام `hydrateRoot()` غير مدعوم. استخدم [`createRoot()`](/reference/react-dom/client/createRoot) بدلًا منها.

---

### `root.render(reactNode)` {/*root-render*/}

استدعِ `root.render` لتحديث الـ component داخل React root سبق عمل hydrate له لعنصر DOM (DOM element) في المتصفح.

```js
root.render(<App />);
```

سيحدّث React الـ component `<App />` في `root` الذي عُمل له hydrate.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*root-render-parameters*/}

* `reactNode`: "عقدة React" (React node) التي تريد تحديثها. تكون عادةً قطعة JSX مثل `<App />`، لكن يمكنك أيضًا تمرير عنصر React (React element) أُنشئ بواسطة [`createElement()`](/reference/react/createElement)، أو سلسلة نصية (string)، أو رقمًا، أو `null`، أو `undefined`.


#### القيمة المُرجعة {/*root-render-returns*/}

تُرجع `root.render` القيمة `undefined`.

#### محاذير {/*root-render-caveats*/}

* إذا استدعيت `root.render` قبل أن ينتهي الـ root من الـ hydration، فسيمسح React محتوى HTML الذي عُمل له render على الخادم (server) ويحوّل الـ root بالكامل إلى client rendering.

---

### `root.unmount()` {/*root-unmount*/}

استدعِ `root.unmount` لإتلاف الشجرة (tree) التي عُمل لها render داخل React root.

```js
root.unmount();
```

لا يحتوي التطبيق المبني بالكامل بواسطة React عادةً على أي استدعاء لـ `root.unmount`.

يفيد ذلك غالبًا عندما يمكن أن تزيل شيفرة أخرى عقدة DOM (DOM node) الخاصة بـ React root لديك (أو أيًّا من أسلافها) من الـ DOM. تخيّل مثلًا لوحة تبويبات مبنية بـ jQuery تزيل التبويبات غير النشطة من الـ DOM. إذا أُزيل تبويب، فسيُزال معه كل ما بداخله (بما في ذلك الـ React roots الموجودة فيه) من الـ DOM أيضًا. عليك أن تخبر React بأن "يتوقف" عن إدارة محتوى الـ root المُزال باستدعاء `root.unmount`. وإلا فلن تنفّذ الـ components داخل الـ root المُزال عملية التنظيف ولن تحرّر الموارد مثل الـ subscriptions.

يؤدي استدعاء `root.unmount` إلى عمل unmount لجميع الـ components في الـ root و"فصل" React عن عقدة DOM الجذرية، بما في ذلك إزالة أي معالجات أحداث (event handler) أو حالة (state) في الشجرة.


#### المعاملات {/*root-unmount-parameters*/}

لا تقبل `root.unmount` أي معاملات (parameter).


#### القيمة المُرجعة {/*root-unmount-returns*/}

تُرجع `root.unmount` القيمة `undefined`.

#### محاذير {/*root-unmount-caveats*/}

* يؤدي استدعاء `root.unmount` إلى عمل unmount لجميع الـ components في الشجرة (tree) و"فصل" React عن عقدة DOM الجذرية (DOM node).

* بعد أن تستدعي `root.unmount` لا يمكنك استدعاء `root.render` مرة أخرى على الـ root. وستؤدي محاولة استدعاء `root.render` على root أُزيل إلى رمي الخطأ "Cannot update an unmounted root".

---

## الاستخدام {/*usage*/}

### الـ hydration لـ HTML الناتج من server rendering {/*hydrating-server-rendered-html*/}

إذا كانت شيفرة HTML لتطبيقك قد وُلّدت بواسطة [`react-dom/server`](/reference/react-dom/server)، فعليك عمل *hydrate* لها على العميل (client).

```js [[1, 3, "document.getElementById('root')"], [2, 3, "<App />"]]
import { hydrateRoot } from 'react-dom/client';

hydrateRoot(document.getElementById('root'), <App />);
```

سيعمل هذا hydrate لشيفرة HTML القادمة من الخادم (server) داخل <CodeStep step={1}>عقدة DOM (DOM node) في المتصفح</CodeStep> باستخدام <CodeStep step={2}>الـ React component</CodeStep> الخاص بتطبيقك. ستفعل ذلك عادةً مرة واحدة عند بدء التشغيل. وإذا كنت تستخدم إطار عمل (framework)، فقد يفعل ذلك خلف الكواليس نيابةً عنك.

لعمل hydrate لتطبيقك، "يربط" React منطق الـ components بشيفرة HTML الأولية المولَّدة من الخادم. يحوّل الـ hydration لقطة (snapshot) HTML الأولية القادمة من الخادم إلى تطبيق تفاعلي بالكامل يعمل في المتصفح.

<Sandpack>

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Hello, world!</h1><button>You clicked me <!-- -->0<!-- --> times</button></div>
```

```js src/index.js active
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(
  document.getElementById('root'),
  <App />
);
```

```js src/App.js
import { useState } from 'react';

export default function App() {
  return (
    <>
      <h1>Hello, world!</h1>
      <Counter />
    </>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      You clicked me {count} times
    </button>
  );
}
```

</Sandpack>

لا ينبغي أن تحتاج إلى استدعاء `hydrateRoot` مرة أخرى أو في أماكن أخرى. فمنذ هذه اللحظة سيدير React شجرة DOM (DOM tree) لتطبيقك. ولتحديث واجهة المستخدم، ستعتمد الـ components لديك بدلًا من ذلك على [استخدام الحالة (state)](/reference/react/useState).

<Pitfall>

يجب أن تنتج شجرة React التي تمرّرها إلى `hydrateRoot` **المخرجات نفسها** التي أنتجتها على الخادم.

وهذا مهم لتجربة المستخدم. سيقضي المستخدم بعض الوقت في النظر إلى شيفرة HTML المولَّدة من الخادم قبل أن تُحمَّل شيفرة JavaScript لديك. يخلق الـ server rendering انطباعًا بأن التطبيق يُحمَّل أسرع بعرض لقطة HTML لمخرجاته. وعرض محتوى مختلف فجأةً يكسر هذا الانطباع. ولهذا يجب أن يطابق ناتج الـ render على الخادم ناتج الـ render الأول على العميل.

من أكثر الأسباب شيوعًا لأخطاء الـ hydration:

* مسافات بيضاء زائدة (مثل الأسطر الجديدة) حول شيفرة HTML التي ولّدها React داخل العقدة الجذرية.
* استخدام فحوصات مثل `typeof window !== 'undefined'` في منطق الـ render.
* استخدام الـ APIs الخاصة بالمتصفح فقط مثل [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) في منطق الـ render.
* عمل render لبيانات مختلفة على الخادم وعلى العميل.

يتعافى React من بعض أخطاء الـ hydration، لكن **عليك إصلاحها كما تصلح بقية الأخطاء البرمجية.** ففي أفضل الأحوال ستؤدي إلى بطء، وفي أسوئها قد تُربط معالجات الأحداث (event handler) بعناصر (element) خاطئة.

</Pitfall>

---

### الـ hydration لمستند كامل {/*hydrating-an-entire-document*/}

يمكن للتطبيقات المبنية بالكامل بواسطة React عمل render للمستند كله بوصفه JSX، بما في ذلك الوسم [`<html>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/html):

```js {3,13}
function App() {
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

لعمل hydrate للمستند كاملًا، مرّر المتغير العام [`document`](https://developer.mozilla.org/en-US/docs/Web/API/Window/document) بوصفه الوسيط (argument) الأول إلى `hydrateRoot`:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

---

### كتم أخطاء اختلاف الـ hydration التي لا مفر منها {/*suppressing-unavoidable-hydration-mismatch-errors*/}

إذا كانت خاصية عنصر (element) واحد أو محتواه النصي مختلفًا حتمًا بين الخادم (server) والعميل (client) (مثل الطابع الزمني)، فيمكنك كتم تحذير اختلاف الـ hydration.

لكتم تحذيرات الـ hydration على عنصر، أضف `suppressHydrationWarning={true}`:

<Sandpack>

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Current Date: <!-- -->01/01/2020</h1></div>
```

```js src/index.js
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document.getElementById('root'), <App />);
```

```js src/App.js active
export default function App() {
  return (
    <h1 suppressHydrationWarning={true}>
      Current Date: {new Date().toLocaleDateString()}
    </h1>
  );
}
```

</Sandpack>

لا يعمل هذا إلا على مستوى واحد من العمق، وهو مخصص ليكون مخرج طوارئ (escape hatch). لا تفرط في استخدامه. ف**لن** يحاول React تصحيح المحتوى النصي المختلف.

---

{/* TODO: Remove this subsection when browser is available in Stable. */}

### التعامل مع اختلاف المحتوى بين العميل والخادم {/*handling-different-client-and-server-content*/}

إذا كنت تحتاج عمدًا إلى عمل render لشيء مختلف على الخادم (server) وعلى العميل (client)، فيمكنك استخدام الـ render على مرحلتين. يمكن للـ components التي تعمل render لشيء مختلف على العميل أن تقرأ [متغير حالة (state variable)](/reference/react/useState) مثل `isClient`، يمكنك ضبطه على `true` داخل [Effect](/reference/react/useEffect):

<Sandpack>

```html public/index.html
<!--
  HTML content inside <div id="root">...</div>
  was generated from App by react-dom/server.
-->
<div id="root"><h1>Is Server</h1></div>
```

```js src/index.js
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document.getElementById('root'), <App />);
```

{/* kind of an edge case, seems fine to use this hack here */}
```js {expectedErrors: {'react-compiler': [7]}} src/App.js active
import { useState, useEffect } from "react";

export default function App() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <h1>
      {isClient ? 'Is Client' : 'Is Server'}
    </h1>
  );
}
```

</Sandpack>

بهذه الطريقة ينتج الـ render الأول المحتوى نفسه الذي أنتجه الخادم، فتُتجنب الاختلافات، لكن ستحدث مرحلة إضافية بشكل متزامن مباشرةً بعد الـ hydration.

استخدم هذا الأسلوب عندما تريد أن يختلف المحتوى الذي يُعمل له render على العميل عن شيفرة HTML الأولية التي عُمل لها render على الخادم.

إذا كان ينبغي أن يعمل React render للـ component في المتصفح فقط، فاستدعِ [`use(browser())`](/reference/react/use#use-browser) بدلًا من انتظار Effect.

<Pitfall>

يجعل هذا الأسلوب الـ hydration أبطأ لأن الـ components لديك مضطرة إلى عمل render مرتين. انتبه إلى تجربة المستخدم على الاتصالات البطيئة. فقد تُحمَّل شيفرة JavaScript بعد الـ render الأول لـ HTML بوقت طويل، لذا فإن عمل render لواجهة مختلفة مباشرةً بعد الـ hydration قد يبدو مزعجًا للمستخدم أيضًا.

</Pitfall>

---

### تحديث الـ root component الذي عُمل له hydrate {/*updating-a-hydrated-root-component*/}

بعد أن ينتهي الـ root من الـ hydration، يمكنك استدعاء [`root.render`](#root-render) لتحديث الـ root component. **وخلافًا لـ [`createRoot`](/reference/react-dom/client/createRoot)، لا تحتاج عادةً إلى ذلك لأن المحتوى الأولي عُمل له render بالفعل على هيئة HTML.**

إذا استدعيت `root.render` في وقت ما بعد الـ hydration، وكان هيكل شجرة (tree) الـ components يطابق ما عُمل له render سابقًا، فسيحافظ React على [الحالة (state).](/learn/preserving-and-resetting-state) لاحظ أنك تستطيع الكتابة في حقل الإدخال، وهذا يعني أن التحديثات الناتجة عن استدعاءات `render` المتكررة كل ثانية في هذا المثال لا تدمّر شيئًا:

<Sandpack>

```html public/index.html
<!--
  All HTML content inside <div id="root">...</div> was
  generated by rendering <App /> with react-dom/server.
-->
<div id="root"><h1>Hello, world! <!-- -->0</h1><input placeholder="Type something here"/></div>
```

```js src/index.js active
import { hydrateRoot } from 'react-dom/client';
import './styles.css';
import App from './App.js';

const root = hydrateRoot(
  document.getElementById('root'),
  <App counter={0} />
);

let i = 0;
setInterval(() => {
  root.render(<App counter={i} />);
  i++;
}, 1000);
```

```js src/App.js
export default function App({counter}) {
  return (
    <>
      <h1>Hello, world! {counter}</h1>
      <input placeholder="Type something here" />
    </>
  );
}
```

</Sandpack>

من غير المعتاد استدعاء [`root.render`](#root-render) على root عُمل له hydrate. وبدلًا من ذلك، ستلجأ عادةً إلى [تحديث الحالة](/reference/react/useState) داخل أحد الـ components.

### تسجيل الأخطاء في الإنتاج {/*error-logging-in-production*/}

افتراضيًا، يسجّل React جميع الأخطاء في وحدة التحكم (console). ولتنفيذ نظام الإبلاغ عن الأخطاء الخاص بك، يمكنك تقديم دوال (function) معالجة الأخطاء الاختيارية ضمن خيارات الـ root: `onUncaughtError` و`onCaughtError` و`onRecoverableError`:

```js [[1, 7, "onCaughtError"], [2, 7, "error", 1], [3, 7, "errorInfo"], [4, 11, "componentStack", 15]]
import { hydrateRoot } from "react-dom/client";
import App from "./App.js";
import { reportCaughtError } from "./reportError";

const container = document.getElementById("root");
const root = hydrateRoot(container, <App />, {
  onCaughtError: (error, errorInfo) => {
    if (error.message !== "Known error") {
      reportCaughtError({
        error,
        componentStack: errorInfo.componentStack,
      });
    }
  },
});
```

الخيار <CodeStep step={1}>onCaughtError</CodeStep> دالة تُستدعى بوسيطين (argument):

1. الخطأ <CodeStep step={2}>error</CodeStep> الذي رُمي.
2. كائن (object) <CodeStep step={3}>errorInfo</CodeStep> يحتوي على <CodeStep step={4}>componentStack</CodeStep> الخاص بالخطأ.

وباستخدامه مع `onUncaughtError` و`onRecoverableError`، يمكنك تنفيذ نظام الإبلاغ عن الأخطاء الخاص بك:

<Sandpack>

```js src/reportError.js
function reportError({ type, error, errorInfo }) {
  // The specific implementation is up to you.
  // `console.error()` is only used for demonstration purposes.
  console.error(type, error, "Component Stack: ");
  console.error("Component Stack: ", errorInfo.componentStack);
}

export function onCaughtErrorProd(error, errorInfo) {
  if (error.message !== "Known error") {
    reportError({ type: "Caught", error, errorInfo });
  }
}

export function onUncaughtErrorProd(error, errorInfo) {
  reportError({ type: "Uncaught", error, errorInfo });
}

export function onRecoverableErrorProd(error, errorInfo) {
  reportError({ type: "Recoverable", error, errorInfo });
}
```

```js src/index.js active
import { hydrateRoot } from "react-dom/client";
import App from "./App.js";
import {
  onCaughtErrorProd,
  onRecoverableErrorProd,
  onUncaughtErrorProd,
} from "./reportError";

const container = document.getElementById("root");
hydrateRoot(container, <App />, {
  // Keep in mind to remove these options in development to leverage
  // React's default handlers or implement your own overlay for development.
  // The handlers are only specified unconditionally here for demonstration purposes.
  onCaughtError: onCaughtErrorProd,
  onRecoverableError: onRecoverableErrorProd,
  onUncaughtError: onUncaughtErrorProd,
});
```

```js src/App.js
import { Component, useState } from "react";

function Boom() {
  foo.bar = "baz";
}

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }
    return this.props.children;
  }
}

export default function App() {
  const [triggerUncaughtError, settriggerUncaughtError] = useState(false);
  const [triggerCaughtError, setTriggerCaughtError] = useState(false);

  return (
    <>
      <button onClick={() => settriggerUncaughtError(true)}>
        Trigger uncaught error
      </button>
      {triggerUncaughtError && <Boom />}
      <button onClick={() => setTriggerCaughtError(true)}>
        Trigger caught error
      </button>
      {triggerCaughtError && (
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      )}
    </>
  );
}
```

```html public/index.html hidden
<!DOCTYPE html>
<html>
<head>
  <title>My app</title>
</head>
<body>
<!--
  Purposefully using HTML content that differs from the server-rendered content to trigger recoverable errors.
-->
<div id="root">Server content before hydration.</div>
</body>
</html>
```
</Sandpack>

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}


### يظهر لي خطأ: "You passed a second argument to root.render" {/*im-getting-an-error-you-passed-a-second-argument-to-root-render*/}

من الأخطاء الشائعة تمرير خيارات `hydrateRoot` إلى `root.render(...)`:

<ConsoleBlock level="error">

Warning: You passed a second argument to root.render(...) but it only accepts one argument.

</ConsoleBlock>

للإصلاح، مرّر خيارات الـ root إلى `hydrateRoot(...)` وليس إلى `root.render(...)`:
```js {2,5}
// 🚩 Wrong: root.render only takes one argument.
root.render(App, {onUncaughtError});

// ✅ Correct: pass options to createRoot.
const root = hydrateRoot(container, <App />, {onUncaughtError});
```
