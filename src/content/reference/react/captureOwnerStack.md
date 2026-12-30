---
title: captureOwnerStack
---

<Intro>

تقرأ `captureOwnerStack` الـ owner stack الحالي أثناء التطوير، وتُرجعه سلسلة نصية (string) إن كان متاحًا.

```js
const stack = captureOwnerStack();
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `captureOwnerStack()` {/*captureownerstack*/}

استدعِ `captureOwnerStack` للحصول على الـ owner stack الحالي.

```js {5,5}
import * as React from 'react';

function Component() {
  if (process.env.NODE_ENV !== 'production') {
    const ownerStack = React.captureOwnerStack();
    console.log(ownerStack);
  }
}
```

#### المعاملات {/*parameters*/}

لا تأخذ `captureOwnerStack` أي معاملات (parameter).

#### القيمة المُرجعة {/*returns*/}

تُرجع `captureOwnerStack` القيمة `string | null`.

تتوفر الـ owner stacks في:
- عمل render للـ component
- الـ Effects (مثل `useEffect`)
- معالجات الأحداث (event handler) في React (مثل `<button onClick={...} />`)
- معالجات الأخطاء في React (خيارات [الـ root في React](/reference/react-dom/client/createRoot#parameters) وهي `onCaughtError` و`onRecoverableError` و`onUncaughtError`)

إذا لم يتوفر أي owner stack، تُرجع الدالة `null` (انظر [استكشاف الأخطاء وإصلاحها: الـ owner stack هو `null`](#the-owner-stack-is-null)).

#### محاذير {/*caveats*/}

- الـ owner stacks متاحة أثناء التطوير فقط. وستُرجع `captureOwnerStack` دائمًا `null` خارج بيئة التطوير.

<DeepDive>

#### الـ owner stack مقابل الـ component stack {/*owner-stack-vs-component-stack*/}

يختلف الـ owner stack عن الـ component stack المتاح في معالجات الأخطاء في React، مثل [`errorInfo.componentStack` في `onUncaughtError`](/reference/react-dom/client/hydrateRoot#error-logging-in-production).

فلننظر مثلًا إلى الشيفرة التالية:

<Sandpack>

```js src/App.js
import {Suspense} from 'react';

function SubComponent({disabled}) {
  if (disabled) {
    throw new Error('disabled');
  }
}

export function Component({label}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <SubComponent key={label} disabled={label === 'disabled'} />
    </fieldset>
  );
}

function Navigation() {
  return null;
}

export default function App({children}) {
  return (
    <Suspense fallback="loading...">
      <main>
        <Navigation />
        {children}
      </main>
    </Suspense>
  );
}
```

```js src/index.js
import {captureOwnerStack} from 'react';
import {createRoot} from 'react-dom/client';
import App, {Component} from './App.js';
import './styles.css';

createRoot(document.createElement('div'), {
  onUncaughtError: (error, errorInfo) => {
    // The stacks are logged instead of showing them in the UI directly to
    // highlight that browsers will apply sourcemaps to the logged stacks.
    // Note that sourcemapping is only applied in the real browser console not
    // in the fake one displayed on this page.
    // Press "fork" to be able to view the sourcemapped stack in a real console.
    console.log(errorInfo.componentStack);
    console.log(captureOwnerStack());
  },
}).render(
  <App>
    <Component label="disabled" />
  </App>
);
```

```html public/index.html hidden
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Document</title>
  </head>
  <body>
    <p>Check the console output.</p>
  </body>
</html>
```

</Sandpack>

سيرمي `SubComponent` خطأً.
وسيكون الـ component stack لذلك الخطأ:

```
at SubComponent
at fieldset
at Component
at main
at React.Suspense
at App
```

أما الـ owner stack فلن يتضمن سوى:

```
at Component
```

لا يُعدّ `App` ولا الـ DOM components (مثل `fieldset`) مالكين في هذا الـ owner stack، لأنها لم تساهم في «إنشاء» العقدة (node) التي تحتوي على `SubComponent`. فقد اكتفى `App` والـ DOM components بتمرير العقدة. إذ عرض `App` العقدة `children` فقط، بخلاف `Component` الذي أنشأ عقدة تحتوي على `SubComponent` عبر `<SubComponent />`.

أما `Navigation` و`legend` فلا يظهران في الـ owner stack إطلاقًا، لأنهما مجرد شقيقين (sibling) للعقدة التي تحتوي على `<SubComponent />`.

ويُحذف `SubComponent` لأنه جزء من الـ call stack أصلًا.

</DeepDive>

## الاستخدام {/*usage*/}

### تحسين شاشة أخطاء مخصصة {/*enhance-a-custom-error-overlay*/}

```js [[1, 5, "console.error"], [4, 7, "captureOwnerStack"]]
import { captureOwnerStack } from "react";
import { instrumentedConsoleError } from "./errorOverlay";

const originalConsoleError = console.error;
console.error = function patchedConsoleError(...args) {
  originalConsoleError.apply(console, args);
  const ownerStack = captureOwnerStack();
  onConsoleError({
    // Keep in mind that in a real application, console.error can be
    // called with multiple arguments which you should account for.
    consoleMessage: args[0],
    ownerStack,
  });
};
```

إذا كنت تعترض استدعاءات <CodeStep step={1}>`console.error`</CodeStep> لإبرازها في شاشة الأخطاء، فيمكنك استدعاء <CodeStep step={2}>`captureOwnerStack`</CodeStep> لتضمين الـ owner stack.

<Sandpack>

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

h1 {
  margin-top: 0;
  font-size: 22px;
}

h2 {
  margin-top: 0;
  font-size: 20px;
}

code {
  font-size: 1.2em;
}

ul {
  padding-inline-start: 20px;
}

label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }

#error-dialog {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: white;
  padding: 15px;
  opacity: 0.9;
  text-wrap: wrap;
  overflow: scroll;
}

.text-red {
  color: red;
}

.-mb-20 {
  margin-bottom: -20px;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-10 {
  margin-bottom: 10px;
}

pre {
  text-wrap: wrap;
}

pre.nowrap {
  text-wrap: nowrap;
}

.hidden {
 display: none;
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
  Error dialog in raw HTML
  since an error in the React app may crash.
-->
<div id="error-dialog" class="hidden">
  <h1 id="error-title" class="text-red">Error</h1>
  <p>
    <pre id="error-body"></pre>
  </p>
  <h2 class="-mb-20">Owner Stack:</h4>
  <pre id="error-owner-stack" class="nowrap"></pre>
  <button
    id="error-close"
    class="mb-10"
    onclick="document.getElementById('error-dialog').classList.add('hidden')"
  >
    Close
  </button>
</div>
<!-- This is the DOM node -->
<div id="root"></div>
</body>
</html>

```

```js src/errorOverlay.js

export function onConsoleError({ consoleMessage, ownerStack }) {
  const errorDialog = document.getElementById("error-dialog");
  const errorBody = document.getElementById("error-body");
  const errorOwnerStack = document.getElementById("error-owner-stack");

  // Display console.error() message
  errorBody.innerText = consoleMessage;

  // Display owner stack
  errorOwnerStack.innerText = ownerStack;

  // Show the dialog
  errorDialog.classList.remove("hidden");
}
```

```js src/index.js active
import { captureOwnerStack } from "react";
import { createRoot } from "react-dom/client";
import App from './App';
import { onConsoleError } from "./errorOverlay";
import './styles.css';

const originalConsoleError = console.error;
console.error = function patchedConsoleError(...args) {
  originalConsoleError.apply(console, args);
  const ownerStack = captureOwnerStack();
  onConsoleError({
    // Keep in mind that in a real application, console.error can be
    // called with multiple arguments which you should account for.
    consoleMessage: args[0],
    ownerStack,
  });
};

const container = document.getElementById("root");
createRoot(container).render(<App />);
```

```js src/App.js
function Component() {
  return <button onClick={() => console.error('Some console error')}>Trigger console.error()</button>;
}

export default function App() {
  return <Component />;
}
```

</Sandpack>

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ owner stack هو `null` {/*the-owner-stack-is-null*/}

حدث استدعاء `captureOwnerStack` خارج دالة (function) يتحكم بها React، مثلًا داخل callback الخاص بـ `setTimeout`، أو بعد استدعاء `fetch`، أو داخل معالج حدث (event handler) DOM مخصص. أثناء الـ render، وفي الـ Effects، ومعالجات الأحداث في React، ومعالجات الأخطاء في React (مثل `hydrateRoot#options.onCaughtError`) يجب أن تكون الـ owner stacks متاحة.

في المثال أدناه، سيؤدي النقر على الزر إلى تسجيل owner stack فارغ، لأن `captureOwnerStack` استُدعيت داخل معالج حدث DOM مخصص. يجب التقاط الـ owner stack في وقت أبكر، مثلًا بنقل استدعاء `captureOwnerStack` إلى جسم الـ Effect.
<Sandpack>

```js
import {captureOwnerStack, useEffect} from 'react';

export default function App() {
  useEffect(() => {
    // Should call `captureOwnerStack` here.
    function handleEvent() {
      // Calling it in a custom DOM event handler is too late.
      // The Owner Stack will be `null` at this point.
      console.log('Owner Stack: ', captureOwnerStack());
    }

    document.addEventListener('click', handleEvent);

    return () => {
      document.removeEventListener('click', handleEvent);
    }
  })

  return <button>Click me to see that Owner Stacks are not available in custom DOM event handlers</button>;
}
```

</Sandpack>

### `captureOwnerStack` غير متاحة {/*captureownerstack-is-not-available*/}

تُصدَّر `captureOwnerStack` في نسخ التطوير فقط، وستكون `undefined` في نسخ الإنتاج. إذا استُخدمت `captureOwnerStack` في ملفات يُعمل لها bundle للإنتاج وللتطوير معًا، فعليك الوصول إليها بشكل شرطي من استيراد مساحة أسماء (namespace import).

```js
// Don't use named imports of `captureOwnerStack` in files that are bundled for development and production.
import {captureOwnerStack} from 'react';
// Use a namespace import instead and access `captureOwnerStack` conditionally.
import * as React from 'react';

if (process.env.NODE_ENV !== 'production') {
  const ownerStack = React.captureOwnerStack();
  console.log('Owner Stack', ownerStack);
}
```
