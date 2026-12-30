---
title: lazy
---

<Intro>

تتيح لك `lazy` تأجيل تحميل شيفرة الـ component إلى حين عمل render له للمرة الأولى.

```js
const SomeComponent = lazy(load)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `lazy(load)` {/*lazy*/}

استدعِ `lazy` خارج الـ components لتعريف component في React يُحمَّل بطريقة lazy:

```js
import { lazy } from 'react';

const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `load`: دالة (function) تُرجع [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) أو كائنًا (object) آخر *قابلًا للانتظار (thenable)*، أي كائنًا شبيهًا بالـ Promise له دالة `then`. لن يستدعي React الدالة `load` إلا عند أول محاولة لعمل render للـ component المُرجَع. وبعد أن يستدعي React الدالة `load` أول مرة، سينتظر حتى يُحَلّ الـ Promise، ثم يعمل render لقيمة `.default` في القيمة المحلولة بوصفها component في React. يُخزَّن كلٌّ من الـ Promise المُرجَع والقيمة التي يُحَلّ بها في الـ cache، لذا لن يستدعي React الدالة `load` أكثر من مرة. وإذا رُفض الـ Promise، فسيرمي React (`throw`) سبب الرفض ليعالجه أقرب Error Boundary.

#### القيمة المُرجعة {/*returns*/}

تُرجع `lazy` component في React يمكنك عمل render له في شجرتك (tree). وما دامت شيفرة الـ lazy component قيد التحميل، فإن محاولة عمل render له ستجعله يعمل *suspend.* استخدم [`<Suspense>`](/reference/react/Suspense) لعرض مؤشر تحميل أثناء ذلك.

---

### الدالة `load` {/*load*/}

#### المعاملات {/*load-parameters*/}

لا تستقبل `load` أي معاملات (parameter).

#### القيمة المُرجعة {/*load-returns*/}

عليك أن تُرجع [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) أو كائنًا (object) آخر *قابلًا للانتظار (thenable)*، أي كائنًا شبيهًا بالـ Promise له دالة `then`. ويجب أن يُحَلّ في النهاية إلى كائن تكون خاصيته (property) `.default` نوع (type) component صالحًا في React، مثل دالة (function)، أو component [`memo`](/reference/react/memo)، أو component [`forwardRef`](/reference/react/forwardRef).

---

## الاستخدام {/*usage*/}

### تحميل الـ components بطريقة lazy باستخدام Suspense {/*suspense-for-code-splitting*/}

عادةً تستورد الـ components باستخدام التصريح الثابت [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import):

```js
import MarkdownPreview from './MarkdownPreview.js';
```

ولتأجيل تحميل شيفرة هذا الـ component إلى حين عمل render له للمرة الأولى، استبدل هذا الاستيراد بما يلي:

```js
import { lazy } from 'react';

const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
```

تعتمد هذه الشيفرة على [`import()` الديناميكي،](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) وقد يتطلب ذلك دعمًا من الـ bundler أو إطار العمل (framework) لديك. ويشترط استخدام هذا النمط أن يكون الـ lazy component الذي تستورده مُصدَّرًا بوصفه التصدير الافتراضي (`default`).

بما أن شيفرة الـ component أصبحت تُحمَّل عند الطلب، فعليك أيضًا تحديد ما يجب عرضه أثناء تحميلها. يمكنك ذلك بلفّ الـ lazy component أو أي component أب (parent) له بحدّ [`<Suspense>`](/reference/react/Suspense):

```js {1,4}
<Suspense fallback={<Loading />}>
  <h2>Preview</h2>
  <MarkdownPreview />
</Suspense>
```

في هذا المثال، لن تُحمَّل شيفرة `MarkdownPreview` إلا عند محاولة عمل render له. وإذا لم يكن `MarkdownPreview` قد حُمِّل بعد، فسيظهر `Loading` مكانه. جرّب تحديد مربع الاختيار:

<Sandpack>

```js src/App.js
import { useState, Suspense, lazy } from 'react';
import Loading from './Loading.js';

const MarkdownPreview = lazy(() => delayForDemo(import('./MarkdownPreview.js')));

export default function MarkdownEditor() {
  const [showPreview, setShowPreview] = useState(false);
  const [markdown, setMarkdown] = useState('Hello, **world**!');
  return (
    <>
      <textarea value={markdown} onChange={e => setMarkdown(e.target.value)} />
      <label>
        <input type="checkbox" checked={showPreview} onChange={e => setShowPreview(e.target.checked)} />
        Show preview
      </label>
      <hr />
      {showPreview && (
        <Suspense fallback={<Loading />}>
          <h2>Preview</h2>
          <MarkdownPreview markdown={markdown} />
        </Suspense>
      )}
    </>
  );
}

// Add a fixed delay so you can see the loading state
function delayForDemo(promise) {
  return new Promise(resolve => {
    setTimeout(resolve, 2000);
  }).then(() => promise);
}
```

```js src/Loading.js
export default function Loading() {
  return <p><i>Loading...</i></p>;
}
```

```js src/MarkdownPreview.js
import { Remarkable } from 'remarkable';

const md = new Remarkable();

export default function MarkdownPreview({ markdown }) {
  return (
    <div
      className="content"
      dangerouslySetInnerHTML={{__html: md.render(markdown)}}
    />
  );
}
```

```json package.json hidden
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
label {
  display: block;
}

input, textarea {
  margin-bottom: 10px;
}

body {
  min-height: 200px;
}
```

</Sandpack>

يُحمَّل هذا العرض مع تأخير مصطنع. وفي المرة التالية التي تلغي فيها تحديد المربع ثم تحدده، سيكون `Preview` محفوظًا في الـ cache، فلن تظهر حالة (state) التحميل. ولرؤية حالة التحميل مجددًا، انقر "Reset" في الـ sandbox.

[اعرف المزيد عن إدارة حالات التحميل باستخدام Suspense.](/reference/react/Suspense)

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### يُعاد ضبط حالة الـ component الخاص بـ `lazy` لديّ بشكل غير متوقع {/*my-lazy-components-state-gets-reset-unexpectedly*/}

لا تعرّف الـ components الخاصة بـ `lazy` *داخل* components أخرى:

```js {4-5}
import { lazy } from 'react';

function Editor() {
  // 🔴 Bad: This will cause all state to be reset on re-renders
  const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
  // ...
}
```

بدلًا من ذلك، عرّفها دائمًا في المستوى الأعلى من الـ module:

```js {3-4}
import { lazy } from 'react';

// ✅ Good: Declare lazy components outside of your components
const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));

function Editor() {
  // ...
}
```
