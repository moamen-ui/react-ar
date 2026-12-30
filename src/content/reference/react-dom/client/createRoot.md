---
title: createRoot
---

<Intro>

تتيح لك `createRoot` إنشاء root لعرض الـ components في React داخل عقدة DOM (DOM node) في المتصفح.

```js
const root = createRoot(domNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createRoot(domNode, options?)` {/*createroot*/}

استدعِ `createRoot` لإنشاء root في React لعرض المحتوى داخل عنصر DOM (DOM element) في المتصفح.

```js
import { createRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = createRoot(domNode);
```

سينشئ React root لـ `domNode`، ويتولى إدارة DOM الذي بداخله. بعد إنشاء الـ root، عليك استدعاء [`root.render`](#root-render) لعرض الـ component في React داخله:

```js
root.render(<App />);
```

عادةً لا يحتوي التطبيق المبني بالكامل بواسطة React إلا على استدعاء واحد لـ `createRoot` من أجل الـ root component الخاص به. أما الصفحة التي تستخدم "لمسات" من React في أجزاء منها، فقد تحتوي على أي عدد لازم من الـ roots المنفصلة.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `domNode`: [عنصر DOM (DOM element).](https://developer.mozilla.org/en-US/docs/Web/API/Element) سينشئ React root لعنصر DOM هذا ويتيح لك استدعاء دوال (function) على الـ root، مثل `render` لعرض محتوى React الناتج عن الـ render.

* **اختياري** `options`: كائن (object) يحتوي على خيارات لـ React root هذا.

  * **اختياري** `onCaughtError`: callback يُستدعى عندما يلتقط React خطأً في Error Boundary. يُستدعى مع `error` الذي التقطه الـ Error Boundary، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onUncaughtError`: callback يُستدعى عندما يُرمى خطأ ولا يلتقطه أي Error Boundary. يُستدعى مع `error` الذي رُمي، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onRecoverableError`: callback يُستدعى عندما يتعافى React تلقائيًا من الأخطاء. يُستدعى مع `error` الذي يرميه React، وكائن `errorInfo` يحتوي على `componentStack`. وقد تتضمن بعض الأخطاء القابلة للتعافي السبب الأصلي للخطأ في `error.cause`.
  * **اختياري** `identifierPrefix`: بادئة نصية (string) يستخدمها React للمعرّفات التي يولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة roots في الصفحة نفسها.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createRoot` كائنًا (object) يتضمن [`render`](#root-render) و[`unmount`.](#root-unmount)

#### محاذير {/*caveats*/}
* إذا كان تطبيقك يعتمد على الـ server rendering، فاستخدام `createRoot()` غير مدعوم. استخدم [`hydrateRoot()`](/reference/react-dom/client/hydrateRoot) بدلًا منها.
* من المرجح ألا يحتوي تطبيقك إلا على استدعاء واحد لـ `createRoot`. وإذا كنت تستخدم إطار عمل (framework)، فقد يجري هذا الاستدعاء نيابةً عنك.
* عندما تريد عمل render لقطعة JSX في جزء مختلف من شجرة DOM (DOM tree) ليس ابنًا (child) للـ component (على سبيل المثال، نافذة حوار (modal) أو تلميح (tooltip))، استخدم [`createPortal`](/reference/react-dom/createPortal) بدلًا من `createRoot`.

---

### `root.render(reactNode)` {/*root-render*/}

استدعِ `root.render` لعرض قطعة من [JSX](/learn/writing-markup-with-jsx) "عقدة React" (React node) داخل عقدة DOM (DOM node) في المتصفح الخاصة بالـ root في React.

```js
root.render(<App />);
```

سيعرض React الـ component `<App />` في `root`، ويتولى إدارة DOM الذي بداخله.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*root-render-parameters*/}

* `reactNode`: *عقدة React* (React node) التي تريد عرضها. تكون عادةً قطعة JSX مثل `<App />`، لكن يمكنك أيضًا تمرير عنصر React (React element) أُنشئ بواسطة [`createElement()`](/reference/react/createElement)، أو سلسلة نصية (string)، أو رقم، أو `null`، أو `undefined`.


#### القيمة المُرجعة {/*root-render-returns*/}

تُرجع `root.render` القيمة `undefined`.

#### محاذير {/*root-render-caveats*/}

* في المرة الأولى التي تستدعي فيها `root.render`، سيمسح React كل محتوى HTML الموجود داخل الـ root في React قبل عمل render لـ React component فيه.

* إذا كانت عقدة DOM (DOM node) الخاصة بالـ root لديك تحتوي على شيفرة HTML ولّدها React على الخادم (server) أو أثناء البناء، فاستخدم [`hydrateRoot()`](/reference/react-dom/client/hydrateRoot) بدلًا منها، فهي تربط معالجات الأحداث (event handler) بشيفرة HTML الموجودة.

* إذا استدعيت `render` على الـ root نفسه أكثر من مرة، فسيحدّث React شجرة DOM (DOM tree) حسب الحاجة لتعكس أحدث JSX مرّرته. سيقرر React أي أجزاء DOM يمكن إعادة استخدامها وأيها يحتاج إلى إعادة إنشاء عن طريق ["مطابقتها"](/learn/preserving-and-resetting-state) مع الشجرة التي سبق عمل render لها. استدعاء `render` على الـ root نفسه مرة أخرى يشبه استدعاء [دالة `set`](/reference/react/useState#setstate) في الـ root component: يتجنب React تحديثات DOM غير الضرورية.

* رغم أن الـ render متزامن (synchronous) بعد أن يبدأ، فإن `root.render(...)` ليست كذلك. هذا يعني أن الشيفرة التي تلي `root.render()` قد تُنفَّذ قبل إطلاق أي Effects (`useLayoutEffect` و`useEffect`) خاصة بذلك الـ render. لا بأس بذلك عادةً، ونادرًا ما يحتاج إلى تعديل. وفي الحالات النادرة التي يهم فيها توقيت الـ Effects، يمكنك تغليف `root.render(...)` بـ [`flushSync`](/reference/react-dom/flushSync) لضمان تنفيذ الـ render الأول بشكل متزامن بالكامل.

  ```js
  const root = createRoot(document.getElementById('root'));
  root.render(<App />);
  // 🚩 The HTML will not include the rendered <App /> yet:
  console.log(document.body.innerHTML);
  ```

---

### `root.unmount()` {/*root-unmount*/}

استدعِ `root.unmount` لإتلاف شجرة (tree) عمل React render لها داخل root في React.

```js
root.unmount();
```

لا يحتوي التطبيق المبني بالكامل بواسطة React عادةً على أي استدعاء لـ `root.unmount`.

يفيد ذلك غالبًا عندما يمكن أن تزيل شيفرة أخرى عقدة DOM (DOM node) الخاصة بـ root في React لديك (أو أيًّا من أسلافها) من الـ DOM. تخيّل مثلًا لوحة تبويبات مبنية بـ jQuery تزيل التبويبات غير النشطة من الـ DOM. إذا أُزيل تبويب، فسيُزال معه كل ما بداخله (بما في ذلك الـ roots في React الموجودة فيه) من الـ DOM أيضًا. في هذه الحالة، عليك أن تخبر React بأن "يتوقف" عن إدارة محتوى الـ root المُزال باستدعاء `root.unmount`. وإلا فلن تعرف الـ components داخل الـ root المُزال أن عليها تنفيذ التنظيف وتحرير الموارد العامة مثل الـ subscriptions.

يؤدي استدعاء `root.unmount` إلى عمل React unmount لجميع الـ components في الـ root و"فصل" React عن عقدة DOM الجذرية، بما في ذلك إزالة أي معالجات أحداث (event handler) أو حالة (state) في الشجرة.


#### المعاملات {/*root-unmount-parameters*/}

لا تقبل `root.unmount` أي معاملات (parameter).


#### القيمة المُرجعة {/*root-unmount-returns*/}

تُرجع `root.unmount` القيمة `undefined`.

#### محاذير {/*root-unmount-caveats*/}

* يؤدي استدعاء `root.unmount` إلى عمل React unmount لجميع الـ components في الشجرة (tree) و"فصل" React عن عقدة DOM (DOM node) الجذرية.

* بعد أن تستدعي `root.unmount` لا يمكنك استدعاء `root.render` مرة أخرى على الـ root نفسه. وستؤدي محاولة استدعاء `root.render` على root سبق عمل unmount له إلى رمي الخطأ "Cannot update an unmounted root". ومع ذلك، يمكنك إنشاء root جديد لعقدة DOM نفسها بعد عمل unmount للـ root السابق لتلك العقدة.

---

## الاستخدام {/*usage*/}

### عمل render لتطبيق مبني بالكامل بواسطة React {/*rendering-an-app-fully-built-with-react*/}

إذا كان تطبيقك مبنيًا بالكامل بواسطة React، فأنشئ root واحدًا لتطبيقك بأكمله.

```js [[1, 3, "document.getElementById('root')"], [2, 4, "<App />"]]
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

عادةً لا تحتاج إلى تنفيذ هذه الشيفرة إلا مرة واحدة عند بدء التشغيل. وستقوم بما يلي:

1. العثور على <CodeStep step={1}>عقدة DOM (DOM node) في المتصفح</CodeStep> المعرَّفة في ملف HTML لديك.
2. عرض <CodeStep step={2}>الـ component في React</CodeStep> الخاص بتطبيقك داخلها.

<Sandpack>

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <!-- This is the DOM node -->
    <div id="root"></div>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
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

**إذا كان تطبيقك مبنيًا بالكامل بواسطة React، فلا ينبغي أن تحتاج إلى إنشاء المزيد من الـ roots، أو إلى استدعاء [`root.render`](#root-render) مرة أخرى.**

فمنذ هذه اللحظة، سيدير React شجرة DOM (DOM tree) لتطبيقك بأكمله. ولإضافة المزيد من الـ components، [ضعها متداخلة (nested) داخل الـ component `App`.](/learn/importing-and-exporting-components) عندما تحتاج إلى تحديث واجهة المستخدم، يمكن لكل component من الـ components فعل ذلك عن طريق [استخدام الحالة (state).](/reference/react/useState) وعندما تحتاج إلى عرض محتوى إضافي مثل نافذة حوار أو تلميح خارج عقدة DOM، [اعرضه باستخدام portal.](/reference/react-dom/createPortal)

<Note>

عندما تكون شيفرة HTML لديك فارغة، يرى المستخدم صفحة فارغة إلى أن تُحمَّل شيفرة JavaScript الخاصة بالتطبيق وتعمل:

```html
<div id="root"></div>
```

قد يبدو هذا بطيئًا جدًا! لحل هذه المشكلة، يمكنك توليد شيفرة HTML الأولية من الـ components لديك [على الخادم (server) أو أثناء البناء.](/reference/react-dom/server) عندئذٍ يمكن لزوارك قراءة النص ورؤية الصور والنقر على الروابط قبل تحميل أي شيفرة JavaScript. نوصي [باستخدام إطار عمل (framework)](/learn/creating-a-react-app#full-stack-frameworks) يجري هذا التحسين تلقائيًا. وبحسب وقت تنفيذه، يُسمّى هذا *server-side rendering (SSR)* أو *توليد المواقع الثابتة (SSG).*

</Note>

<Pitfall>

**يجب على التطبيقات التي تستخدم الـ server rendering أو التوليد الثابت استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) بدلًا من `createRoot`.** عندئذٍ سيعمل React *hydrate* (أي إعادة استخدام) لعقد DOM (DOM node) الواردة من شيفرة HTML لديك بدلًا من إتلافها وإعادة إنشائها.

</Pitfall>

---

### عمل render لصفحة مبنية جزئيًا بواسطة React {/*rendering-a-page-partially-built-with-react*/}

إذا كانت صفحتك [غير مبنية بالكامل بواسطة React](/learn/add-react-to-an-existing-project#using-react-for-a-part-of-your-existing-page)، فيمكنك استدعاء `createRoot` عدة مرات لإنشاء root لكل جزء في المستوى الأعلى من واجهة المستخدم يديره React. ويمكنك عرض محتوى مختلف في كل root باستدعاء [`root.render`.](#root-render)

هنا، يعمل React render لاثنين من الـ components المختلفة داخل عقدتي DOM (DOM node) معرَّفتين في الملف `index.html`:

<Sandpack>

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <nav id="navigation"></nav>
    <main>
      <p>This paragraph is not rendered by React (open index.html to verify).</p>
      <section id="comments"></section>
    </main>
  </body>
</html>
```

```js src/index.js active
import './styles.css';
import { createRoot } from 'react-dom/client';
import { Comments, Navigation } from './Components.js';

const navDomNode = document.getElementById('navigation');
const navRoot = createRoot(navDomNode);
navRoot.render(<Navigation />);

const commentDomNode = document.getElementById('comments');
const commentRoot = createRoot(commentDomNode);
commentRoot.render(<Comments />);
```

```js src/Components.js
export function Navigation() {
  return (
    <ul>
      <NavLink href="/">Home</NavLink>
      <NavLink href="/about">About</NavLink>
    </ul>
  );
}

function NavLink({ href, children }) {
  return (
    <li>
      <a href={href}>{children}</a>
    </li>
  );
}

export function Comments() {
  return (
    <>
      <h2>Comments</h2>
      <Comment text="Hello!" author="Sophie" />
      <Comment text="How are you?" author="Sunil" />
    </>
  );
}

function Comment({ text, author }) {
  return (
    <p>{text} — <i>{author}</i></p>
  );
}
```

```css
nav ul { padding: 0; margin: 0; }
nav ul li { display: inline-block; margin-right: 20px; }
```

</Sandpack>

يمكنك أيضًا إنشاء عقدة DOM جديدة باستخدام [`document.createElement()`](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement) وإضافتها إلى المستند يدويًا.

```js
const domNode = document.createElement('div');
const root = createRoot(domNode);
root.render(<Comment />);
document.body.appendChild(domNode); // You can add it anywhere in the document
```

لإزالة شجرة React (tree) من عقدة DOM وتنظيف جميع الموارد التي تستخدمها، استدعِ [`root.unmount`.](#root-unmount)

```js
root.unmount();
```

يفيد ذلك غالبًا إذا كانت الـ components في React لديك داخل تطبيق مكتوب بإطار عمل (framework) مختلف.

---

### تحديث الـ root component {/*updating-a-root-component*/}

يمكنك استدعاء `render` أكثر من مرة على الـ root نفسه. وما دام هيكل شجرة (tree) الـ components يطابق ما سبق عمل render له، فسيحافظ React على [الحالة (state).](/learn/preserving-and-resetting-state) لاحظ أنك تستطيع الكتابة في حقل الإدخال، وهذا يعني أن التحديثات الناتجة عن استدعاءات `render` المتكررة كل ثانية في هذا المثال لا تدمّر شيئًا:

<Sandpack>

```js src/index.js active
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.js';

const root = createRoot(document.getElementById('root'));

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

من غير الشائع استدعاء `render` عدة مرات. وبدلًا من ذلك، ستلجأ الـ components لديك عادةً إلى [تحديث الحالة](/reference/react/useState).

### تسجيل الأخطاء في الإنتاج {/*error-logging-in-production*/}

افتراضيًا، يسجّل React جميع الأخطاء في وحدة التحكم (console). ولتنفيذ نظام الإبلاغ عن الأخطاء الخاص بك، يمكنك تقديم دوال (function) معالجة الأخطاء الاختيارية ضمن خيارات الـ root: `onUncaughtError` و`onCaughtError` و`onRecoverableError`:

```js [[1, 6, "onCaughtError"], [2, 6, "error", 1], [3, 6, "errorInfo"], [4, 10, "componentStack", 15]]
import { createRoot } from "react-dom/client";
import { reportCaughtError } from "./reportError";

const container = document.getElementById("root");
const root = createRoot(container, {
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
import { createRoot } from "react-dom/client";
import App from "./App.js";
import {
  onCaughtErrorProd,
  onRecoverableErrorProd,
  onUncaughtErrorProd,
} from "./reportError";

const container = document.getElementById("root");
const root = createRoot(container, {
  // Keep in mind to remove these options in development to leverage
  // React's default handlers or implement your own overlay for development.
  // The handlers are only specified unconditionally here for demonstration purposes.
  onCaughtError: onCaughtErrorProd,
  onRecoverableError: onRecoverableErrorProd,
  onUncaughtError: onUncaughtErrorProd,
});
root.render(<App />);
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

</Sandpack>

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أنشأت root، لكن لا يُعرض أي شيء {/*ive-created-a-root-but-nothing-is-displayed*/}

تأكد من أنك لم تنسَ عمل *render* لتطبيقك فعليًا داخل الـ root:

```js {5}
import { createRoot } from 'react-dom/client';
import App from './App.js';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

لن يُعرض أي شيء إلى أن تفعل ذلك.

---

### يظهر لي الخطأ: "You passed a second argument to root.render" {/*im-getting-an-error-you-passed-a-second-argument-to-root-render*/}

من الأخطاء الشائعة تمرير خيارات `createRoot` إلى `root.render(...)`:

<ConsoleBlock level="error">

Warning: You passed a second argument to root.render(...) but it only accepts one argument.

</ConsoleBlock>

لإصلاح ذلك، مرّر خيارات الـ root إلى `createRoot(...)`، وليس إلى `root.render(...)`:
```js {2,5}
// 🚩 Wrong: root.render only takes one argument.
root.render(App, {onUncaughtError});

// ✅ Correct: pass options to createRoot.
const root = createRoot(container, {onUncaughtError});
root.render(<App />);
```

---

### يظهر لي الخطأ: "Target container is not a DOM element" {/*im-getting-an-error-target-container-is-not-a-dom-element*/}

يعني هذا الخطأ أن ما تمرّره إلى `createRoot` ليس عقدة DOM (DOM node).

إذا لم تكن متأكدًا مما يحدث، فجرّب طباعته في وحدة التحكم (console):

```js {2}
const domNode = document.getElementById('root');
console.log(domNode); // ???
const root = createRoot(domNode);
root.render(<App />);
```

على سبيل المثال، إذا كانت قيمة `domNode` هي `null`، فهذا يعني أن [`getElementById`](https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementById) أرجعت `null`. يحدث هذا إذا لم تكن في المستند عقدة لها المعرّف (ID) المحدد وقت استدعائك. وقد يكون لذلك عدة أسباب:

1. قد يختلف المعرّف الذي تبحث عنه عن المعرّف الذي استخدمته في ملف HTML. تحقق من الأخطاء الإملائية!
2. لا يستطيع وسم `<script>` الخاص بالـ bundle لديك أن "يرى" أي عقد DOM تظهر *بعده* في HTML.

ومن الطرق الشائعة الأخرى لظهور هذا الخطأ كتابة `createRoot(<App />)` بدلًا من `createRoot(domNode)`.

---

### يظهر لي الخطأ: "Functions are not valid as a React child." {/*im-getting-an-error-functions-are-not-valid-as-a-react-child*/}

يعني هذا الخطأ أن ما تمرّره إلى `root.render` ليس React component.

قد يحدث هذا إذا استدعيت `root.render` مع `Component` بدلًا من `<Component />`:

```js {2,5}
// 🚩 Wrong: App is a function, not a Component.
root.render(App);

// ✅ Correct: <App /> is a component.
root.render(<App />);
```

أو إذا مرّرت دالة (function) إلى `root.render` بدلًا من نتيجة استدعائها:

```js {2,5}
// 🚩 Wrong: createApp is a function, not a component.
root.render(createApp);

// ✅ Correct: call createApp to return a component.
root.render(createApp());
```

---

### يُعاد إنشاء شيفرة HTML الناتجة عن الـ server rendering من الصفر {/*my-server-rendered-html-gets-re-created-from-scratch*/}

إذا كان تطبيقك يعتمد على الـ server rendering ويتضمن شيفرة HTML الأولية التي ولّدها React، فقد تلاحظ أن إنشاء root واستدعاء `root.render` يحذف كل شيفرة HTML هذه، ثم يعيد إنشاء جميع عقد DOM (DOM node) من الصفر. قد يكون ذلك أبطأ، كما يعيد ضبط التركيز ومواضع التمرير، وقد يُفقد مدخلات المستخدم الأخرى.

يجب أن تستخدم التطبيقات التي تعتمد على الـ server rendering [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) بدلًا من `createRoot`:

```js {1,4-7}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(
  document.getElementById('root'),
  <App />
);
```

لاحظ أن الـ API الخاص بها مختلف. وعلى وجه الخصوص، لن يكون هناك عادةً أي استدعاء لاحق لـ `root.render`.
