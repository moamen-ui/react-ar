---
title: hydrateRoot
---

<Intro>

تتيح لك `hydrateRoot` عرض مكوّنات React داخل عقدة DOM في المتصفح سبق أن وُلّد محتوى HTML الخاص بها بواسطة [`react-dom/server`.](/reference/react-dom/server)

```js
const root = hydrateRoot(domNode, reactNode, options?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `hydrateRoot(domNode, reactNode, options?)` {/*hydrateroot*/}

استدعِ `hydrateRoot` لـ"ربط" React بشيفرة HTML موجودة صُيّرت مسبقًا بواسطة React في بيئة الخادم.

```js
import { hydrateRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = hydrateRoot(domNode, reactNode);
```

سيرتبط React بشيفرة HTML الموجودة داخل `domNode`، ويتولى إدارة DOM الذي بداخلها. وعادةً لا يحتوي التطبيق المبني بالكامل بواسطة React إلا على استدعاء واحد لـ `hydrateRoot` مع مكوّنه الجذر.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `domNode`: [عنصر DOM](https://developer.mozilla.org/en-US/docs/Web/API/Element) صُيّر بوصفه العنصر الجذر على الخادم.

* `reactNode`: "عقدة React" المستخدمة لتصيير شيفرة HTML الموجودة. تكون عادةً قطعة JSX مثل `<App />` صُيّرت باستخدام إحدى دوال `ReactDOM Server` مثل `renderToPipeableStream(<App />)`.

* **اختياري** `options`: كائن يحتوي على خيارات لجذر React هذا.

  * **اختياري** `onCaughtError`: دالة مرتدة تُستدعى عندما يلتقط React خطأً في حدّ الخطأ (Error Boundary). تُستدعى مع `error` الذي التقطه حدّ الخطأ، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onUncaughtError`: دالة مرتدة تُستدعى عندما يُرمى خطأ ولا يلتقطه أي حدّ خطأ. تُستدعى مع `error` الذي رُمي، وكائن `errorInfo` يحتوي على `componentStack`.
  * **اختياري** `onRecoverableError`: دالة مرتدة تُستدعى عندما يتعافى React تلقائيًا من الأخطاء. تُستدعى مع `error` الذي يرميه React، وكائن `errorInfo` يحتوي على `componentStack`. وقد تتضمن بعض الأخطاء القابلة للتعافي السبب الأصلي للخطأ في `error.cause`.
  * **اختياري** `identifierPrefix`: بادئة نصية يستخدمها React للمعرّفات التي تولّدها [`useId`.](/reference/react/useId) وهي مفيدة لتجنب التعارض عند استخدام عدة جذور في الصفحة نفسها. ويجب أن تكون البادئة نفسها المستخدمة على الخادم.
  * **اختياري** `formState`: حالة النموذج الناتجة عن إرسال نموذج عالجته [دالة خادم (Server Function)](/reference/rsc/server-functions). إذا صُيّرت الصفحة على الخادم استجابةً لإرسال نموذج يستخدم [`useActionState`](/reference/react/useActionState) مع `permalink`، فمرّر حالة النموذج الناتجة كي تُرجع `useActionState` الحالة المُرسَلة بدلًا من `initialState`. ويجب أن تكون القيمة نفسها التي مُرّرت إلى [مصيّر الخادم](/reference/react-dom/server/renderToPipeableStream#parameters) باسم `formState`. ويمرّرها إطار العمل لديك عادةً نيابةً عنك.


#### القيمة المُرجعة {/*returns*/}

تُرجع `hydrateRoot` كائنًا فيه دالتان: [`render`](#root-render) و[`unmount`.](#root-unmount)

#### محاذير {/*caveats*/}

* تتوقع `hydrateRoot()` أن يكون المحتوى المصيَّر مطابقًا تمامًا للمحتوى المصيَّر على الخادم. يجب أن تعامل أي اختلاف على أنه خطأ برمجي وتصلحه.
* في وضع التطوير، يحذّر React من الاختلافات أثناء الترطيب (hydration). ولا توجد ضمانات بأن تُصحَّح اختلافات الخصائص (attributes) عند حدوث الاختلاف. وهذا مهم لأسباب تتعلق بالأداء، إذ إن الاختلافات نادرة في معظم التطبيقات، وبالتالي فإن التحقق من كل الترميز سيكون مكلفًا إلى حد لا يمكن تحمّله.
* من المرجح ألا يحتوي تطبيقك إلا على استدعاء واحد لـ `hydrateRoot`. وإذا كنت تستخدم إطار عمل، فقد يجري هذا الاستدعاء نيابةً عنك.
* إذا كان تطبيقك مصيَّرًا على العميل ولا توجد شيفرة HTML مصيَّرة مسبقًا، فاستخدام `hydrateRoot()` غير مدعوم. استخدم [`createRoot()`](/reference/react-dom/client/createRoot) بدلًا منها.

---

### `root.render(reactNode)` {/*root-render*/}

استدعِ `root.render` لتحديث مكوّن React داخل جذر React مُرطَّب لعنصر DOM في المتصفح.

```js
root.render(<App />);
```

سيحدّث React المكوّن `<App />` في `root` المُرطَّب.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*root-render-parameters*/}

* `reactNode`: "عقدة React" التي تريد تحديثها. تكون عادةً قطعة JSX مثل `<App />`، لكن يمكنك أيضًا تمرير عنصر React أُنشئ بواسطة [`createElement()`](/reference/react/createElement)، أو سلسلة نصية، أو رقمًا، أو `null`، أو `undefined`.


#### القيمة المُرجعة {/*root-render-returns*/}

تُرجع `root.render` القيمة `undefined`.

#### محاذير {/*root-render-caveats*/}

* إذا استدعيت `root.render` قبل أن ينتهي الجذر من الترطيب، فسيمسح React محتوى HTML المصيَّر على الخادم ويحوّل الجذر بالكامل إلى التصيير على العميل.

---

### `root.unmount()` {/*root-unmount*/}

استدعِ `root.unmount` لإتلاف شجرة مصيَّرة داخل جذر React.

```js
root.unmount();
```

لا يحتوي التطبيق المبني بالكامل بواسطة React عادةً على أي استدعاء لـ `root.unmount`.

يفيد ذلك غالبًا عندما يمكن أن تزيل شيفرة أخرى عقدة DOM الخاصة بجذر React لديك (أو أيًّا من أسلافها) من DOM. تخيّل مثلًا لوحة تبويبات مبنية بـ jQuery تزيل التبويبات غير النشطة من DOM. إذا أُزيل تبويب، فسيُزال معه كل ما بداخله (بما في ذلك جذور React الموجودة فيه) من DOM أيضًا. عليك أن تخبر React بأن "يتوقف" عن إدارة محتوى الجذر المُزال باستدعاء `root.unmount`. وإلا فلن تنفّذ المكوّنات داخل الجذر المُزال عملية التنظيف ولن تحرّر الموارد مثل الاشتراكات.

يؤدي استدعاء `root.unmount` إلى إزالة (unmount) جميع المكوّنات في الجذر و"فصل" React عن عقدة DOM الجذرية، بما في ذلك إزالة أي معالجات أحداث أو حالة في الشجرة.


#### المعاملات {/*root-unmount-parameters*/}

لا تقبل `root.unmount` أي معاملات.


#### القيمة المُرجعة {/*root-unmount-returns*/}

تُرجع `root.unmount` القيمة `undefined`.

#### محاذير {/*root-unmount-caveats*/}

* يؤدي استدعاء `root.unmount` إلى إزالة جميع المكوّنات في الشجرة و"فصل" React عن عقدة DOM الجذرية.

* بعد أن تستدعي `root.unmount` لا يمكنك استدعاء `root.render` مرة أخرى على الجذر. وستؤدي محاولة استدعاء `root.render` على جذر أُزيل إلى رمي الخطأ "Cannot update an unmounted root".

---

## الاستخدام {/*usage*/}

### ترطيب HTML المصيَّر على الخادم {/*hydrating-server-rendered-html*/}

إذا كانت شيفرة HTML لتطبيقك قد وُلّدت بواسطة [`react-dom/server`](/reference/react-dom/server)، فعليك *ترطيبها* (hydrate) على العميل.

```js [[1, 3, "document.getElementById('root')"], [2, 3, "<App />"]]
import { hydrateRoot } from 'react-dom/client';

hydrateRoot(document.getElementById('root'), <App />);
```

سيرطّب هذا شيفرة HTML القادمة من الخادم داخل <CodeStep step={1}>عقدة DOM في المتصفح</CodeStep> باستخدام <CodeStep step={2}>مكوّن React</CodeStep> الخاص بتطبيقك. ستفعل ذلك عادةً مرة واحدة عند بدء التشغيل. وإذا كنت تستخدم إطار عمل، فقد يفعل ذلك خلف الكواليس نيابةً عنك.

لترطيب تطبيقك، "يربط" React منطق مكوّناتك بشيفرة HTML الأولية المولَّدة من الخادم. يحوّل الترطيب لقطة HTML الأولية القادمة من الخادم إلى تطبيق تفاعلي بالكامل يعمل في المتصفح.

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

لا ينبغي أن تحتاج إلى استدعاء `hydrateRoot` مرة أخرى أو في أماكن أخرى. فمنذ هذه اللحظة سيدير React شجرة DOM لتطبيقك. ولتحديث واجهة المستخدم، ستعتمد مكوّناتك بدلًا من ذلك على [استخدام الحالة](/reference/react/useState).

<Pitfall>

يجب أن تنتج شجرة React التي تمرّرها إلى `hydrateRoot` **المخرجات نفسها** التي أنتجتها على الخادم.

وهذا مهم لتجربة المستخدم. سيقضي المستخدم بعض الوقت في النظر إلى شيفرة HTML المولَّدة من الخادم قبل أن تُحمَّل شيفرة JavaScript لديك. يخلق التصيير على الخادم انطباعًا بأن التطبيق يُحمَّل أسرع بعرض لقطة HTML لمخرجاته. وعرض محتوى مختلف فجأةً يكسر هذا الانطباع. ولهذا يجب أن يطابق ناتج التصيير على الخادم ناتج التصيير الأول على العميل.

من أكثر الأسباب شيوعًا لأخطاء الترطيب:

* مسافات بيضاء زائدة (مثل الأسطر الجديدة) حول شيفرة HTML التي ولّدها React داخل العقدة الجذرية.
* استخدام فحوصات مثل `typeof window !== 'undefined'` في منطق التصيير.
* استخدام واجهات برمجية خاصة بالمتصفح فقط مثل [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) في منطق التصيير.
* تصيير بيانات مختلفة على الخادم وعلى العميل.

يتعافى React من بعض أخطاء الترطيب، لكن **عليك إصلاحها كما تصلح بقية الأخطاء البرمجية.** ففي أفضل الأحوال ستؤدي إلى بطء، وفي أسوئها قد تُربط معالجات الأحداث بعناصر خاطئة.

</Pitfall>

---

### ترطيب مستند كامل {/*hydrating-an-entire-document*/}

يمكن للتطبيقات المبنية بالكامل بواسطة React تصيير المستند كله بوصفه JSX، بما في ذلك الوسم [`<html>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/html):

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

لترطيب المستند كاملًا، مرّر المتغير العام [`document`](https://developer.mozilla.org/en-US/docs/Web/API/Window/document) بوصفه الوسيط الأول إلى `hydrateRoot`:

```js {4}
import { hydrateRoot } from 'react-dom/client';
import App from './App.js';

hydrateRoot(document, <App />);
```

---

### كتم أخطاء اختلاف الترطيب التي لا مفر منها {/*suppressing-unavoidable-hydration-mismatch-errors*/}

إذا كانت خاصية عنصر واحد أو محتواه النصي مختلفًا حتمًا بين الخادم والعميل (مثل الطابع الزمني)، فيمكنك كتم تحذير اختلاف الترطيب.

لكتم تحذيرات الترطيب على عنصر، أضف `suppressHydrationWarning={true}`:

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

لا يعمل هذا إلا على مستوى واحد من العمق، وهو مخصص ليكون مخرج طوارئ. لا تفرط في استخدامه. ف**لن** يحاول React تصحيح المحتوى النصي المختلف.

---

{/* TODO: Remove this subsection when browser is available in Stable. */}

### التعامل مع اختلاف المحتوى بين العميل والخادم {/*handling-different-client-and-server-content*/}

إذا كنت تحتاج عمدًا إلى تصيير شيء مختلف على الخادم وعلى العميل، فيمكنك استخدام التصيير على مرحلتين. يمكن للمكوّنات التي تصيّر شيئًا مختلفًا على العميل أن تقرأ [متغير حالة](/reference/react/useState) مثل `isClient`، يمكنك ضبطه على `true` داخل [تأثير (Effect)](/reference/react/useEffect):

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

بهذه الطريقة يصيّر التصيير الأول المحتوى نفسه الذي صيّره الخادم، فتُتجنب الاختلافات، لكن ستحدث مرحلة إضافية بشكل متزامن مباشرةً بعد الترطيب.

استخدم هذا الأسلوب عندما تريد أن يختلف المحتوى المصيَّر على العميل عن شيفرة HTML الأولية المصيَّرة على الخادم.

إذا كان ينبغي أن يُصيَّر مكوّن في المتصفح فقط، فاستدعِ [`use(browser())`](/reference/react/use#use-browser) بدلًا من انتظار تأثير.

<Pitfall>

يجعل هذا الأسلوب الترطيب أبطأ لأن مكوّناتك مضطرة إلى التصيير مرتين. انتبه إلى تجربة المستخدم على الاتصالات البطيئة. فقد تُحمَّل شيفرة JavaScript بعد تصيير HTML الأولي بوقت طويل، لذا فإن تصيير واجهة مختلفة مباشرةً بعد الترطيب قد يبدو مزعجًا للمستخدم أيضًا.

</Pitfall>

---

### تحديث مكوّن جذر مُرطَّب {/*updating-a-hydrated-root-component*/}

بعد أن ينتهي الجذر من الترطيب، يمكنك استدعاء [`root.render`](#root-render) لتحديث مكوّن React الجذر. **وخلافًا لـ [`createRoot`](/reference/react-dom/client/createRoot)، لا تحتاج عادةً إلى ذلك لأن المحتوى الأولي صُيّر بالفعل على هيئة HTML.**

إذا استدعيت `root.render` في وقت ما بعد الترطيب، وكان هيكل شجرة المكوّنات يطابق ما صُيّر سابقًا، فسيحافظ React على [الحالة.](/learn/preserving-and-resetting-state) لاحظ أنك تستطيع الكتابة في حقل الإدخال، وهذا يعني أن التحديثات الناتجة عن استدعاءات `render` المتكررة كل ثانية في هذا المثال لا تدمّر شيئًا:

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

من غير المعتاد استدعاء [`root.render`](#root-render) على جذر مُرطَّب. وبدلًا من ذلك، ستلجأ عادةً إلى [تحديث الحالة](/reference/react/useState) داخل أحد المكوّنات.

### تسجيل الأخطاء في الإنتاج {/*error-logging-in-production*/}

افتراضيًا، يسجّل React جميع الأخطاء في وحدة التحكم (console). ولتنفيذ نظام الإبلاغ عن الأخطاء الخاص بك، يمكنك تقديم دوال معالجة الأخطاء الاختيارية ضمن خيارات الجذر: `onUncaughtError` و`onCaughtError` و`onRecoverableError`:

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

الخيار <CodeStep step={1}>onCaughtError</CodeStep> دالة تُستدعى بوسيطين:

1. الخطأ <CodeStep step={2}>error</CodeStep> الذي رُمي.
2. كائن <CodeStep step={3}>errorInfo</CodeStep> يحتوي على <CodeStep step={4}>componentStack</CodeStep> الخاص بالخطأ.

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

للإصلاح، مرّر خيارات الجذر إلى `hydrateRoot(...)` وليس إلى `root.render(...)`:
```js {2,5}
// 🚩 Wrong: root.render only takes one argument.
root.render(App, {onUncaughtError});

// ✅ Correct: pass options to createRoot.
const root = hydrateRoot(container, <App />, {onUncaughtError});
```
