---
title: useTransition
---

<Intro>

الـ Hook `useTransition` في React يتيح لك عمل render لجزء من واجهة المستخدم في الخلفية.

```js
const [isPending, startTransition] = useTransition()
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useTransition()` {/*usetransition*/}

استدعِ `useTransition` في المستوى الأعلى من الـ component لتعليم بعض تحديثات الحالة (state) على أنها Transitions.

```js
import { useTransition } from 'react';

function TabContainer() {
  const [isPending, startTransition] = useTransition();
  // ...
}
```

[شاهد مزيدًا من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يقبل `useTransition` أي معاملات (parameter).

#### القيمة المُرجعة {/*returns*/}

يُرجع `useTransition` مصفوفة (array) تحتوي على عنصرين بالضبط:

1. المؤشر `isPending` الذي يخبرك هل هناك Transition قيد الانتظار.
2. [الدالة `startTransition`](#starttransition) التي تتيح لك تعليم التحديثات على أنها Transition.

---

### `startTransition(action)` {/*starttransition*/}

تتيح لك الدالة `startTransition` التي يُرجعها `useTransition` تعليم تحديث على أنه Transition.

```js {6,8}
function TabContainer() {
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab);
    });
  }
  // ...
}
```

<Note>
#### تسمى الدوال المستدعاة في `startTransition` «Actions». {/*functions-called-in-starttransition-are-called-actions*/}

تسمى الدالة (function) المُمرَّرة إلى `startTransition` «Action». وبحسب العُرف، ينبغي تسمية أي callback يُستدعى داخل `startTransition` (مثل callback يُمرَّر كـ prop) باسم `action` أو أن يتضمن اللاحقة "Action":

```js {1,9}
function SubmitButton({ submitAction }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await submitAction();
        });
      }}
    >
      Submit
    </button>
  );
}

```

</Note>



#### المعاملات {/*starttransition-parameters*/}

* `action`: دالة (function) تحدّث بعض الحالة (state) باستدعاء واحدة أو أكثر من [دوال الضبط `set`](/reference/react/useState#setstate). يستدعي React الدالة `action` فورًا دون معاملات (parameter)، ويعلّم جميع تحديثات الحالة المجدولة بشكل متزامن أثناء استدعاء الدالة `action` على أنها Transitions. وأي استدعاءات غير متزامنة تُنتظر (await) داخل `action` ستُضمَّن في الـ Transition، لكنها تتطلب حاليًا تغليف أي دوال الضبط `set` تأتي بعد `await` بـ `startTransition` إضافية (راجع [استكشاف الأخطاء وإصلاحها](#react-doesnt-treat-my-state-update-after-await-as-a-transition)). وتحديثات الحالة المعلَّمة على أنها Transitions [لا تحجب الواجهة](#perform-non-blocking-updates-with-actions) و[لا تعرض مؤشرات تحميل غير مرغوبة](#preventing-unwanted-loading-indicators).

#### القيمة المُرجعة {/*starttransition-returns*/}

لا تُرجع `startTransition` أي شيء.

#### محاذير {/*starttransition-caveats*/}

* بما أن `useTransition` هو Hook، فلا يمكن استدعاؤه إلا داخل الـ components أو الـ custom Hooks. وإذا احتجت إلى بدء Transition في مكان آخر (مثلًا من مكتبة بيانات)، فاستدعِ بدلًا منه الدالة المستقلة [`startTransition`](/reference/react/startTransition).

* يمكنك تغليف تحديث في Transition فقط إذا كان لديك وصول إلى دالة الضبط `set` الخاصة بتلك الحالة (state). وإذا أردت بدء Transition استجابةً لـ prop أو لقيمة من custom Hook، فجرّب [`useDeferredValue`](/reference/react/useDeferredValue) بدلًا من ذلك.

* الدالة (function) التي تمررها إلى `startTransition` تُستدعى فورًا، وتُعلَّم جميع تحديثات الحالة التي تحدث أثناء تنفيذها على أنها Transitions. وإذا حاولت إجراء تحديثات للحالة داخل `setTimeout` مثلًا، فلن تُعلَّم على أنها Transitions.

* يجب تغليف أي تحديثات للحالة تأتي بعد أي طلبات (request) غير متزامنة في `startTransition` أخرى لتعليمها على أنها Transitions. هذا قيد معروف سنصلحه في المستقبل (راجع [استكشاف الأخطاء وإصلاحها](#react-doesnt-treat-my-state-update-after-await-as-a-transition)).

* للدالة `startTransition` هوية ثابتة، لذلك سترى غالبًا أنها تُحذف من الـ dependencies الخاصة بالـ Effect، لكن تضمينها لن يتسبب في تشغيل الـ Effect. وإذا سمح لك الـ linter بحذف dependency دون أخطاء، فحذفه آمن. [اعرف المزيد عن إزالة الـ dependencies الخاصة بالـ Effects.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)

* يُقاطَع تحديث الحالة المعلَّم على أنه Transition بتحديثات حالة أخرى. فمثلًا، إذا حدّثت component خاصًا بمخطط بياني داخل Transition، ثم بدأت الكتابة في حقل إدخال بينما المخطط في منتصف عمل re-render، فسيعيد React بدء عمل الـ render على الـ component الخاص بالمخطط بعد معالجة تحديث حقل الإدخال.

* لا يمكن استخدام تحديثات الـ Transition للتحكم في حقول الإدخال النصية.

* إذا كانت هناك عدة Transitions جارية، فإن React يجمعها حاليًا معًا (batching). وهذا قيد قد يُزال في إصدار مستقبلي.

## الاستخدام {/*usage*/}

### إجراء تحديثات لا تحجب الواجهة باستخدام الـ Actions {/*perform-non-blocking-updates-with-actions*/}

استدعِ `useTransition` في أعلى الـ component لإنشاء Actions والوصول إلى حالة (state) الانتظار:

```js [[1, 4, "isPending"], [2, 4, "startTransition"]]
import {useState, useTransition} from 'react';

function CheckoutForm() {
  const [isPending, startTransition] = useTransition();
  // ...
}
```

يُرجع `useTransition` مصفوفة (array) تحتوي على عنصرين بالضبط:

1. <CodeStep step={1}>المؤشر `isPending`</CodeStep> الذي يخبرك هل هناك Transition قيد الانتظار.
2. <CodeStep step={2}>الدالة `startTransition`</CodeStep> التي تتيح لك إنشاء Action.

لبدء Transition، مرر دالة (function) إلى `startTransition` هكذا:

```js
import {useState, useTransition} from 'react';
import {updateQuantity} from './api';

function CheckoutForm() {
  const [isPending, startTransition] = useTransition();
  const [quantity, setQuantity] = useState(1);

  function onSubmit(newQuantity) {
    startTransition(async function () {
      const savedQuantity = await updateQuantity(newQuantity);
      startTransition(() => {
        setQuantity(savedQuantity);
      });
    });
  }
  // ...
}
```

تسمى الدالة المُمرَّرة إلى `startTransition` «Action». يمكنك تحديث الحالة وتنفيذ side effects (اختياريًا) داخل الـ Action، وسيُنجَز العمل في الخلفية دون حجب تفاعلات المستخدم مع الصفحة. ويمكن أن يتضمن الـ Transition عدة Actions، وتبقى واجهتك مستجيبة أثناء سير الـ Transition. فمثلًا، إذا نقر المستخدم تبويبًا ثم غيّر رأيه ونقر تبويبًا آخر، فستُعالَج النقرة الثانية فورًا دون انتظار انتهاء التحديث الأول.

ولإعطاء المستخدم ملاحظات عن الـ Transitions الجارية، تتحول الحالة `isPending` إلى `true` عند أول استدعاء لـ `startTransition`، وتبقى `true` حتى تكتمل جميع الـ Actions وتُعرض الحالة النهائية للمستخدم. تضمن الـ Transitions اكتمال الـ side effects في الـ Actions من أجل [منع مؤشرات التحميل غير المرغوبة](#preventing-unwanted-loading-indicators)، ويمكنك تقديم ملاحظات فورية أثناء سير الـ Transition باستخدام `useOptimistic`.

<Recipes titleText="الفرق بين الـ Actions والتعامل العادي مع الأحداث">

#### تحديث الكمية داخل Action {/*updating-the-quantity-in-an-action*/}

في هذا المثال، تحاكي الدالة `updateQuantity` طلبًا (request) إلى الخادم (server) لتحديث كمية العنصر في السلة. وهذه الدالة (function) *مُبطَأة عمدًا* بحيث يستغرق إتمام الطلب ثانية على الأقل.

حدّث الكمية عدة مرات بسرعة. لاحظ أن حالة (state) الانتظار لـ "Total" تظهر طوال وجود أي طلبات قيد التنفيذ، وأن "Total" لا يتحدث إلا بعد اكتمال الطلب الأخير. ولأن التحديث داخل Action، يمكن الاستمرار في تحديث "quantity" أثناء سير الطلب.

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "beta",
    "react-dom": "beta"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState, useTransition } from "react";
import { updateQuantity } from "./api";
import Item from "./Item";
import Total from "./Total";

export default function App({}) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();

  const updateQuantityAction = async newQuantity => {
    // To access the pending state of a transition,
    // call startTransition again.
    startTransition(async () => {
      const savedQuantity = await updateQuantity(newQuantity);
      startTransition(() => {
        setQuantity(savedQuantity);
      });
    });
  };

  return (
    <div>
      <h1>Checkout</h1>
      <Item action={updateQuantityAction}/>
      <hr />
      <Total quantity={quantity} isPending={isPending} />
    </div>
  );
}
```

```js src/Item.js
import { startTransition } from "react";

export default function Item({action}) {
  function handleChange(event) {
    // To expose an action prop, await the callback in startTransition.
    startTransition(async () => {
      await action(event.target.value);
    })
  }
  return (
    <div className="item">
      <span>Eras Tour Tickets</span>
      <label htmlFor="name">Quantity: </label>
      <input
        type="number"
        onChange={handleChange}
        defaultValue={1}
        min={1}
      />
    </div>
  )
}
```

```js src/Total.js
const intl = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function Total({quantity, isPending}) {
  return (
    <div className="total">
      <span>Total:</span>
      <span>
        {isPending ? "🌀 Updating..." : `${intl.format(quantity * 9999)}`}
      </span>
    </div>
  )
}
```

```js src/api.js
export async function updateQuantity(newQuantity) {
  return new Promise((resolve, reject) => {
    // Simulate a slow network request.
    setTimeout(() => {
      resolve(newQuantity);
    }, 2000);
  });
}
```

```css
.item {
  display: flex;
  align-items: center;
  justify-content: start;
}

.item label {
  flex: 1;
  text-align: right;
}

.item input {
  margin-left: 4px;
  width: 60px;
  padding: 4px;
}

.total {
  height: 50px;
  line-height: 25px;
  display: flex;
  align-content: center;
  justify-content: space-between;
}
```

</Sandpack>

هذا مثال أساسي لتوضيح كيفية عمل الـ Actions، لكنه لا يعالج حالة اكتمال الطلبات بترتيب مختلف. فعند تحديث الكمية عدة مرات، من الممكن أن تنتهي الطلبات السابقة بعد الطلبات اللاحقة، فتتحدث الكمية بترتيب خاطئ. هذا قيد معروف سنصلحه في المستقبل (راجع [استكشاف الأخطاء وإصلاحها](#my-state-updates-in-transitions-are-out-of-order) أدناه).

لحالات الاستخدام الشائعة، يوفّر React تجريدات مدمجة مثل:
- [`useActionState`](/reference/react/useActionState)
- [الـ Actions في `<form>`](/reference/react-dom/components/form)
- [Server Functions](/reference/rsc/server-functions)

تعالج هذه الحلول ترتيب الطلبات نيابةً عنك. وعند استخدام الـ Transitions لبناء custom Hooks أو مكتبات خاصة بك تدير انتقالات الحالة غير المتزامنة، يكون لديك تحكم أكبر في ترتيب الطلبات، لكن عليك معالجته بنفسك.

<Solution />

#### تحديث الكمية بدون Action {/*updating-the-users-name-without-an-action*/}

في هذا المثال، تحاكي الدالة `updateQuantity` أيضًا طلبًا (request) إلى الخادم (server) لتحديث كمية العنصر في السلة. وهذه الدالة (function) *مُبطَأة عمدًا* بحيث يستغرق إتمام الطلب ثانية على الأقل.

حدّث الكمية عدة مرات بسرعة. لاحظ أن حالة (state) الانتظار لـ "Total" تظهر طوال وجود أي طلب قيد التنفيذ، لكن "Total" يتحدث عدة مرات، مرة لكل نقرة على "quantity":

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "beta",
    "react-dom": "beta"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState } from "react";
import { updateQuantity } from "./api";
import Item from "./Item";
import Total from "./Total";

export default function App({}) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, setIsPending] = useState(false);

  const onUpdateQuantity = async newQuantity => {
    // Manually set the isPending State.
    setIsPending(true);
    const savedQuantity = await updateQuantity(newQuantity);
    setIsPending(false);
    setQuantity(savedQuantity);
  };

  return (
    <div>
      <h1>Checkout</h1>
      <Item onUpdateQuantity={onUpdateQuantity}/>
      <hr />
      <Total quantity={quantity} isPending={isPending} />
    </div>
  );
}

```

```js src/Item.js
export default function Item({onUpdateQuantity}) {
  function handleChange(event) {
    onUpdateQuantity(event.target.value);
  }
  return (
    <div className="item">
      <span>Eras Tour Tickets</span>
      <label htmlFor="name">Quantity: </label>
      <input
        type="number"
        onChange={handleChange}
        defaultValue={1}
        min={1}
      />
    </div>
  )
}
```

```js src/Total.js
const intl = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function Total({quantity, isPending}) {
  return (
    <div className="total">
      <span>Total:</span>
      <span>
        {isPending ? "🌀 Updating..." : `${intl.format(quantity * 9999)}`}
      </span>
    </div>
  )
}
```

```js src/api.js
export async function updateQuantity(newQuantity) {
  return new Promise((resolve, reject) => {
    // Simulate a slow network request.
    setTimeout(() => {
      resolve(newQuantity);
    }, 2000);
  });
}
```

```css
.item {
  display: flex;
  align-items: center;
  justify-content: start;
}

.item label {
  flex: 1;
  text-align: right;
}

.item input {
  margin-left: 4px;
  width: 60px;
  padding: 4px;
}

.total {
  height: 50px;
  line-height: 25px;
  display: flex;
  align-content: center;
  justify-content: space-between;
}
```

</Sandpack>

حل شائع لهذه المشكلة هو منع المستخدم من إجراء تغييرات أثناء تحديث الكمية:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "beta",
    "react-dom": "beta"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState, useTransition } from "react";
import { updateQuantity } from "./api";
import Item from "./Item";
import Total from "./Total";

export default function App({}) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, setIsPending] = useState(false);

  const onUpdateQuantity = async event => {
    const newQuantity = event.target.value;
    // Manually set the isPending state.
    setIsPending(true);
    const savedQuantity = await updateQuantity(newQuantity);
    setIsPending(false);
    setQuantity(savedQuantity);
  };

  return (
    <div>
      <h1>Checkout</h1>
      <Item isPending={isPending} onUpdateQuantity={onUpdateQuantity}/>
      <hr />
      <Total quantity={quantity} isPending={isPending} />
    </div>
  );
}

```

```js src/Item.js
export default function Item({isPending, onUpdateQuantity}) {
  return (
    <div className="item">
      <span>Eras Tour Tickets</span>
      <label htmlFor="name">Quantity: </label>
      <input
        type="number"
        disabled={isPending}
        onChange={onUpdateQuantity}
        defaultValue={1}
        min={1}
      />
    </div>
  )
}
```

```js src/Total.js
const intl = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function Total({quantity, isPending}) {
  return (
    <div className="total">
      <span>Total:</span>
      <span>
        {isPending ? "🌀 Updating..." : `${intl.format(quantity * 9999)}`}
      </span>
    </div>
  )
}
```

```js src/api.js
export async function updateQuantity(newQuantity) {
  return new Promise((resolve, reject) => {
    // Simulate a slow network request.
    setTimeout(() => {
      resolve(newQuantity);
    }, 2000);
  });
}
```

```css
.item {
  display: flex;
  align-items: center;
  justify-content: start;
}

.item label {
  flex: 1;
  text-align: right;
}

.item input {
  margin-left: 4px;
  width: 60px;
  padding: 4px;
}

.total {
  height: 50px;
  line-height: 25px;
  display: flex;
  align-content: center;
  justify-content: space-between;
}
```

</Sandpack>

يجعل هذا الحل التطبيق يبدو بطيئًا، لأن على المستخدم الانتظار في كل مرة يحدّث فيها الكمية. ومن الممكن إضافة معالجة أكثر تعقيدًا يدويًا للسماح للمستخدم بالتفاعل مع الواجهة أثناء تحديث الكمية، لكن الـ Actions تعالج هذه الحالة بـ API مدمج بسيط ومباشر.

<Solution />

</Recipes>

---

### إتاحة الـ prop `action` من الـ components {/*exposing-action-props-from-components*/}

يمكنك إتاحة الـ prop `action` من component للسماح للـ component الأب (parent) باستدعاء Action.

فمثلًا، يغلّف هذا الـ component `TabButton` منطق `onClick` الخاص به في الـ prop `action`:

```js {8-12}
export default function TabButton({ action, children, isActive }) {
  const [isPending, startTransition] = useTransition();
  if (isActive) {
    return <b>{children}</b>
  }
  return (
    <button onClick={() => {
      startTransition(async () => {
        // await the action that's passed in.
        // This allows it to be either sync or async.
        await action();
      });
    }}>
      {children}
    </button>
  );
}
```

ولأن الـ component الأب يحدّث حالته (state) داخل `action`، يُعلَّم تحديث الحالة هذا على أنه Transition. وهذا يعني أنه يمكنك النقر على "Posts" ثم النقر فورًا على "Contact" دون أن يُحجب تفاعل المستخدم:

<Sandpack>

```js
import { useState } from 'react';
import TabButton from './TabButton.js';
import AboutTab from './AboutTab.js';
import PostsTab from './PostsTab.js';
import ContactTab from './ContactTab.js';

export default function TabContainer() {
  const [tab, setTab] = useState('about');
  return (
    <>
      <TabButton
        isActive={tab === 'about'}
        action={() => setTab('about')}
      >
        About
      </TabButton>
      <TabButton
        isActive={tab === 'posts'}
        action={() => setTab('posts')}
      >
        Posts (slow)
      </TabButton>
      <TabButton
        isActive={tab === 'contact'}
        action={() => setTab('contact')}
      >
        Contact
      </TabButton>
      <hr />
      {tab === 'about' && <AboutTab />}
      {tab === 'posts' && <PostsTab />}
      {tab === 'contact' && <ContactTab />}
    </>
  );
}
```

```js src/TabButton.js active
import { useTransition } from 'react';

export default function TabButton({ action, children, isActive }) {
  const [isPending, startTransition] = useTransition();
  if (isActive) {
    return <b>{children}</b>
  }
  if (isPending) {
    return <b className="pending">{children}</b>;
  }
  return (
    <button onClick={() => {
      startTransition(async () => {
        // await the action that's passed in.
        // This allows it to be either sync or async.
        await action();
      });
    }}>
      {children}
    </button>
  );
}
```

```js src/AboutTab.js
export default function AboutTab() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/PostsTab.js
import { memo } from 'react';

const PostsTab = memo(function PostsTab() {
  // Log once. The actual slowdown is inside SlowPost.
  console.log('[ARTIFICIALLY SLOW] Rendering 500 <SlowPost />');

  let items = [];
  for (let i = 0; i < 500; i++) {
    items.push(<SlowPost key={i} index={i} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowPost({ index }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Post #{index + 1}
    </li>
  );
}

export default PostsTab;
```

```js src/ContactTab.js
export default function ContactTab() {
  return (
    <>
      <p>
        You can find me online here:
      </p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </>
  );
}
```

```css
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
.items {
  max-height: 300px;
  overflow: auto;
}
```

</Sandpack>

<Note>

عند إتاحة الـ prop `action` من component، ينبغي أن تستخدم `await` معها داخل الـ Transition.

يتيح هذا أن يكون الـ callback `action` متزامنًا أو غير متزامن دون الحاجة إلى `startTransition` إضافية لتغليف `await` داخل الـ Action.

</Note>

---

### عرض حالة بصرية للانتظار {/*displaying-a-pending-visual-state*/}

يمكنك استخدام القيمة المنطقية `isPending` التي يُرجعها `useTransition` لإخبار المستخدم بأن Transition قيد التنفيذ. فمثلًا، يمكن أن تكون لزر التبويب حالة (state) بصرية خاصة بـ "الانتظار":

```js {4-6}
function TabButton({ action, children, isActive }) {
  const [isPending, startTransition] = useTransition();
  // ...
  if (isPending) {
    return <b className="pending">{children}</b>;
  }
  // ...
```

لاحظ كيف أصبحت النقرة على "Posts" أكثر استجابة لأن زر التبويب نفسه يتحدث فورًا:

<Sandpack>

```js
import { useState } from 'react';
import TabButton from './TabButton.js';
import AboutTab from './AboutTab.js';
import PostsTab from './PostsTab.js';
import ContactTab from './ContactTab.js';

export default function TabContainer() {
  const [tab, setTab] = useState('about');
  return (
    <>
      <TabButton
        isActive={tab === 'about'}
        action={() => setTab('about')}
      >
        About
      </TabButton>
      <TabButton
        isActive={tab === 'posts'}
        action={() => setTab('posts')}
      >
        Posts (slow)
      </TabButton>
      <TabButton
        isActive={tab === 'contact'}
        action={() => setTab('contact')}
      >
        Contact
      </TabButton>
      <hr />
      {tab === 'about' && <AboutTab />}
      {tab === 'posts' && <PostsTab />}
      {tab === 'contact' && <ContactTab />}
    </>
  );
}
```

```js src/TabButton.js active
import { useTransition } from 'react';

export default function TabButton({ action, children, isActive }) {
  const [isPending, startTransition] = useTransition();
  if (isActive) {
    return <b>{children}</b>
  }
  if (isPending) {
    return <b className="pending">{children}</b>;
  }
  return (
    <button onClick={() => {
      startTransition(async () => {
        await action();
      });
    }}>
      {children}
    </button>
  );
}
```

```js src/AboutTab.js
export default function AboutTab() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js {expectedErrors: {'react-compiler': [19, 20]}} src/PostsTab.js
import { memo } from 'react';

const PostsTab = memo(function PostsTab() {
  // Log once. The actual slowdown is inside SlowPost.
  console.log('[ARTIFICIALLY SLOW] Rendering 500 <SlowPost />');

  let items = [];
  for (let i = 0; i < 500; i++) {
    items.push(<SlowPost key={i} index={i} />);
  }
  return (
    <ul className="items">
      {items}
    </ul>
  );
});

function SlowPost({ index }) {
  let startTime = performance.now();
  while (performance.now() - startTime < 1) {
    // Do nothing for 1 ms per item to emulate extremely slow code
  }

  return (
    <li className="item">
      Post #{index + 1}
    </li>
  );
}

export default PostsTab;
```

```js src/ContactTab.js
export default function ContactTab() {
  return (
    <>
      <p>
        You can find me online here:
      </p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </>
  );
}
```

```css
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
.items {
  max-height: 300px;
  overflow: auto;
}
```

</Sandpack>

---

### منع مؤشرات التحميل غير المرغوبة {/*preventing-unwanted-loading-indicators*/}

في هذا المثال، يجلب الـ component `PostsTab` بعض البيانات باستخدام [use](/reference/react/use). وعندما تنقر التبويب "Posts"، يعمل الـ component `PostsTab` *suspend*، فيظهر أقرب fallback للتحميل:

<Sandpack>

```js
import { Suspense, useState } from 'react';
import TabButton from './TabButton.js';
import AboutTab from './AboutTab.js';
import PostsTab from './PostsTab.js';
import ContactTab from './ContactTab.js';

export default function TabContainer() {
  const [tab, setTab] = useState('about');
  return (
    <Suspense fallback={<h1>🌀 Loading...</h1>}>
      <TabButton
        isActive={tab === 'about'}
        action={() => setTab('about')}
      >
        About
      </TabButton>
      <TabButton
        isActive={tab === 'posts'}
        action={() => setTab('posts')}
      >
        Posts
      </TabButton>
      <TabButton
        isActive={tab === 'contact'}
        action={() => setTab('contact')}
      >
        Contact
      </TabButton>
      <hr />
      {tab === 'about' && <AboutTab />}
      {tab === 'posts' && <PostsTab />}
      {tab === 'contact' && <ContactTab />}
    </Suspense>
  );
}
```

```js src/TabButton.js
export default function TabButton({ action, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }
  return (
    <button onClick={() => {
      action();
    }}>
      {children}
    </button>
  );
}
```

```js src/AboutTab.js hidden
export default function AboutTab() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/PostsTab.js hidden
import {use} from 'react';
import { fetchData } from './data.js';

function PostsTab() {
  const posts = use(fetchData('/posts'));
  return (
    <ul className="items">
      {posts.map(post =>
        <Post key={post.id} title={post.title} />
      )}
    </ul>
  );
}

function Post({ title }) {
  return (
    <li className="item">
      {title}
    </li>
  );
}

export default PostsTab;
```

```js src/ContactTab.js hidden
export default function ContactTab() {
  return (
    <>
      <p>
        You can find me online here:
      </p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </>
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
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 500; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

</Sandpack>

إخفاء حاوية التبويب كلها لعرض مؤشر تحميل يؤدي إلى تجربة مستخدم مزعجة. وإذا أضفت `useTransition` إلى `TabButton`، فيمكنك بدلًا من ذلك عرض حالة (state) الانتظار في زر التبويب.

لاحظ أن النقر على "Posts" لم يعد يستبدل حاوية التبويب كلها بمؤشر دوّار:

<Sandpack>

```js
import { Suspense, useState } from 'react';
import TabButton from './TabButton.js';
import AboutTab from './AboutTab.js';
import PostsTab from './PostsTab.js';
import ContactTab from './ContactTab.js';

export default function TabContainer() {
  const [tab, setTab] = useState('about');
  return (
    <Suspense fallback={<h1>🌀 Loading...</h1>}>
      <TabButton
        isActive={tab === 'about'}
        action={() => setTab('about')}
      >
        About
      </TabButton>
      <TabButton
        isActive={tab === 'posts'}
        action={() => setTab('posts')}
      >
        Posts
      </TabButton>
      <TabButton
        isActive={tab === 'contact'}
        action={() => setTab('contact')}
      >
        Contact
      </TabButton>
      <hr />
      {tab === 'about' && <AboutTab />}
      {tab === 'posts' && <PostsTab />}
      {tab === 'contact' && <ContactTab />}
    </Suspense>
  );
}
```

```js src/TabButton.js active
import { useTransition } from 'react';

export default function TabButton({ action, children, isActive }) {
  const [isPending, startTransition] = useTransition();
  if (isActive) {
    return <b>{children}</b>
  }
  if (isPending) {
    return <b className="pending">{children}</b>;
  }
  return (
    <button onClick={() => {
      startTransition(async () => {
        await action();
      });
    }}>
      {children}
    </button>
  );
}
```

```js src/AboutTab.js hidden
export default function AboutTab() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/PostsTab.js hidden
import {use} from 'react';
import { fetchData } from './data.js';

function PostsTab() {
  const posts = use(fetchData('/posts'));
  return (
    <ul className="items">
      {posts.map(post =>
        <Post key={post.id} title={post.title} />
      )}
    </ul>
  );
}

function Post({ title }) {
  return (
    <li className="item">
      {title}
    </li>
  );
}

export default PostsTab;
```

```js src/ContactTab.js hidden
export default function ContactTab() {
  return (
    <>
      <p>
        You can find me online here:
      </p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </>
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
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 500; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

</Sandpack>

[اقرأ المزيد عن استخدام الـ Transitions مع Suspense.](/reference/react/Suspense#preventing-already-revealed-content-from-hiding)

<Note>

"تنتظر" الـ Transitions فقط بالقدر الكافي لتجنب إخفاء المحتوى *الذي ظهر بالفعل* (مثل حاوية التبويب). ولو كان في تبويب Posts [حدّ `<Suspense>` متداخل،](/reference/react/Suspense#revealing-nested-content-as-it-loads) فلن "ينتظره" الـ Transition.

</Note>

---

### بناء router يدعم Suspense {/*building-a-suspense-enabled-router*/}

إذا كنت تبني إطار عمل (framework) لـ React أو router، فنوصي بتعليم التنقلات بين الصفحات على أنها Transitions.

```js {3,6,8}
function Router() {
  const [page, setPage] = useState('/');
  const [isPending, startTransition] = useTransition();

  function navigate(url) {
    startTransition(() => {
      setPage(url);
    });
  }
  // ...
```

نوصي بذلك لثلاثة أسباب:

- [الـ Transitions قابلة للمقاطعة،](#perform-non-blocking-updates-with-actions) مما يتيح للمستخدم الانتقال بعيدًا دون انتظار اكتمال الـ re-render.
- [الـ Transitions تمنع مؤشرات التحميل غير المرغوبة،](#preventing-unwanted-loading-indicators) مما يجنّب المستخدم القفزات المزعجة أثناء التنقل.
- [الـ Transitions تنتظر جميع الـ Actions المعلّقة،](#perform-non-blocking-updates-with-actions) مما يتيح للمستخدم انتظار اكتمال الـ side effects قبل عرض الصفحة الجديدة.

هذا مثال مبسّط لـ router يستخدم الـ Transitions في التنقلات.

<Sandpack>

```js src/App.js
import { Suspense, useState, useTransition } from 'react';
import IndexPage from './IndexPage.js';
import ArtistPage from './ArtistPage.js';
import Layout from './Layout.js';

export default function App() {
  return (
    <Suspense fallback={<BigSpinner />}>
      <Router />
    </Suspense>
  );
}

function Router() {
  const [page, setPage] = useState('/');
  const [isPending, startTransition] = useTransition();

  function navigate(url) {
    startTransition(() => {
      setPage(url);
    });
  }

  let content;
  if (page === '/') {
    content = (
      <IndexPage navigate={navigate} />
    );
  } else if (page === '/the-beatles') {
    content = (
      <ArtistPage
        artist={{
          id: 'the-beatles',
          name: 'The Beatles',
        }}
      />
    );
  }
  return (
    <Layout isPending={isPending}>
      {content}
    </Layout>
  );
}

function BigSpinner() {
  return <h2>🌀 Loading...</h2>;
}
```

```js src/Layout.js
export default function Layout({ children, isPending }) {
  return (
    <div className="layout">
      <section className="header" style={{
        opacity: isPending ? 0.7 : 1
      }}>
        Music Browser
      </section>
      <main>
        {children}
      </main>
    </div>
  );
}
```

```js src/IndexPage.js
export default function IndexPage({ navigate }) {
  return (
    <button onClick={() => navigate('/the-beatles')}>
      Open The Beatles artist page
    </button>
  );
}
```

```js src/ArtistPage.js
import { Suspense } from 'react';
import Albums from './Albums.js';
import Biography from './Biography.js';
import Panel from './Panel.js';

export default function ArtistPage({ artist }) {
  return (
    <>
      <h1>{artist.name}</h1>
      <Biography artistId={artist.id} />
      <Suspense fallback={<AlbumsGlimmer />}>
        <Panel>
          <Albums artistId={artist.id} />
        </Panel>
      </Suspense>
    </>
  );
}

function AlbumsGlimmer() {
  return (
    <div className="glimmer-panel">
      <div className="glimmer-line" />
      <div className="glimmer-line" />
      <div className="glimmer-line" />
    </div>
  );
}
```

```js src/Albums.js
import {use} from 'react';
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

```js src/Biography.js
import {use} from 'react';
import { fetchData } from './data.js';

export default function Biography({ artistId }) {
  const bio = use(fetchData(`/${artistId}/bio`));
  return (
    <section>
      <p className="bio">{bio}</p>
    </section>
  );
}
```

```js src/Panel.js
export default function Panel({ children }) {
  return (
    <section className="panel">
      {children}
    </section>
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
  if (url === '/the-beatles/albums') {
    return await getAlbums();
  } else if (url === '/the-beatles/bio') {
    return await getBio();
  } else {
    throw Error('Not implemented');
  }
}

async function getBio() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 500);
  });

  return `The Beatles were an English rock band,
    formed in Liverpool in 1960, that comprised
    John Lennon, Paul McCartney, George Harrison
    and Ringo Starr.`;
}

async function getAlbums() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 3000);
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
  }, {
    id: 8,
    title: 'Sgt. Pepper\'s Lonely Hearts Club Band',
    year: 1967
  }, {
    id: 7,
    title: 'Revolver',
    year: 1966
  }, {
    id: 6,
    title: 'Rubber Soul',
    year: 1965
  }, {
    id: 5,
    title: 'Help!',
    year: 1965
  }, {
    id: 4,
    title: 'Beatles For Sale',
    year: 1964
  }, {
    id: 3,
    title: 'A Hard Day\'s Night',
    year: 1964
  }, {
    id: 2,
    title: 'With The Beatles',
    year: 1963
  }, {
    id: 1,
    title: 'Please Please Me',
    year: 1963
  }];
}
```

```css
main {
  min-height: 200px;
  padding: 10px;
}

.layout {
  border: 1px solid black;
}

.header {
  background: #222;
  padding: 10px;
  text-align: center;
  color: white;
}

.bio { font-style: italic; }

.panel {
  border: 1px solid #aaa;
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-panel {
  border: 1px dashed #aaa;
  background: linear-gradient(90deg, rgba(221,221,221,1) 0%, rgba(255,255,255,1) 100%);
  border-radius: 6px;
  margin-top: 20px;
  padding: 10px;
}

.glimmer-line {
  display: block;
  width: 60%;
  height: 20px;
  margin: 10px;
  border-radius: 4px;
  background: #f0f0f0;
}
```

</Sandpack>

<Note>

من المتوقع أن تغلّف الـ routers [التي تدعم Suspense](/reference/react/Suspense) تحديثات التنقل في Transitions افتراضيًا.

</Note>

---

### عرض خطأ للمستخدمين باستخدام Error Boundary {/*displaying-an-error-to-users-with-error-boundary*/}

إذا رمت دالة (function) مُمرَّرة إلى `startTransition` خطأً أو أرجعت promise مرفوضًا، فيمكنك عرض خطأ للمستخدم باستخدام [Error Boundary](/reference/react/Component#catching-rendering-errors-with-an-error-boundary). ولاستخدام الـ Error Boundary، غلّف الـ component الذي تستدعي فيه `useTransition` بـ Error Boundary. وبمجرد أن تفشل الدالة المُمرَّرة إلى `startTransition`، سيُعرض الـ fallback الخاص بالـ Error Boundary.

<Sandpack>

```js src/AddCommentContainer.js active
import { useTransition } from "react";
import { ErrorBoundary } from "react-error-boundary";

export function AddCommentContainer() {
  return (
    <ErrorBoundary fallback={<p>⚠️Something went wrong</p>}>
      <AddCommentButton />
    </ErrorBoundary>
  );
}

function addComment(comment) {
  // For demonstration purposes to show Error Boundary
  if (comment == null) {
    throw new Error("Example Error: An error thrown to trigger error boundary");
  }
}

function AddCommentButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() => {
        startTransition(() => {
          // Intentionally not passing a comment
          // so error gets thrown
          addComment();
        });
      }}
    >
      Add comment
    </button>
  );
}
```

```js src/App.js hidden
import { AddCommentContainer } from "./AddCommentContainer.js";

export default function App() {
  return <AddCommentContainer />;
}
```

```js src/index.js hidden
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.0.0-rc-3edc000d-20240926",
    "react-dom": "19.0.0-rc-3edc000d-20240926",
    "react-scripts": "^5.0.0",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```
</Sandpack>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تحديث حقل إدخال داخل Transition لا يعمل {/*updating-an-input-in-a-transition-doesnt-work*/}

لا يمكنك استخدام Transition لمتغير حالة (state variable) يتحكم في حقل إدخال:

```js {4,10}
const [text, setText] = useState('');
// ...
function handleChange(e) {
  // ❌ Can't use Transitions for controlled input state
  startTransition(() => {
    setText(e.target.value);
  });
}
// ...
return <input value={text} onChange={handleChange} />;
```

والسبب أن الـ Transitions لا تحجب الواجهة، بينما ينبغي أن يحدث تحديث حقل الإدخال استجابةً لحدث (event) التغيير بشكل متزامن. وإذا أردت تشغيل Transition استجابةً للكتابة، فلديك خياران:

1. يمكنك التصريح بمتغيّري حالة منفصلين: أحدهما لحالة حقل الإدخال (التي تتحدث دائمًا بشكل متزامن)، والآخر تحدّثه داخل Transition. وهذا يتيح لك التحكم في حقل الإدخال بالحالة المتزامنة، وتمرير متغير حالة الـ Transition (الذي "سيتأخر" عن حقل الإدخال) إلى بقية منطق الـ render.
2. أو يمكنك استخدام متغير حالة واحد وإضافة [`useDeferredValue`](/reference/react/useDeferredValue) الذي سيتأخر عن القيمة الحقيقية. وسيؤدي إلى عمليات re-render لا تحجب الواجهة "للّحاق" بالقيمة الجديدة تلقائيًا.

---

### React لا يعامل تحديث الحالة لدي على أنه Transition {/*react-doesnt-treat-my-state-update-as-a-transition*/}

عندما تغلّف تحديث حالة (state) في Transition، تأكد من أنه يحدث *أثناء* استدعاء `startTransition`:

```js
startTransition(() => {
  // ✅ Setting state *during* startTransition call
  setPage('/about');
});
```

يمكن أن تكون الدالة (function) التي تمررها إلى `startTransition` متزامنة أو غير متزامنة. لكن التحديثات المجدولة داخل callback `setTimeout` لا تُعلَّم على أنها Transitions:

```js
startTransition(() => {
  // ❌ Setting state *after* startTransition call
  setTimeout(() => {
    setPage('/about');
  }, 1000);
});
```

وبدلًا من ذلك، يمكنك فعل هذا:

```js
setTimeout(() => {
  startTransition(() => {
    // ✅ Setting state *during* startTransition call
    setPage('/about');
  });
}, 1000);
```

---

### React لا يعامل تحديث الحالة بعد `await` على أنه Transition {/*react-doesnt-treat-my-state-update-after-await-as-a-transition*/}

عندما تستخدم `await` داخل دالة `startTransition`، فإن تحديثات الحالة (state) التي تحدث بعد `await` لا تُعلَّم على أنها Transitions. يجب تغليف تحديثات الحالة بعد كل `await` في استدعاء `startTransition`:

```js
startTransition(async () => {
  await someAsyncFunction();
  // ❌ Not using startTransition after await
  setPage('/about');
});
```

أما هذا فيعمل:

```js
startTransition(async () => {
  await someAsyncFunction();
  // ✅ Using startTransition *after* await
  startTransition(() => {
    setPage('/about');
  });
});
```

هذا قيد في JavaScript بسبب فقدان React نطاق (scope) الـ async context. وفي المستقبل، عندما يتوفر [AsyncContext](https://github.com/tc39/proposal-async-context)، سيُزال هذا القيد.

---

### أريد استدعاء `useTransition` من خارج component {/*i-want-to-call-usetransition-from-outside-a-component*/}

لا يمكنك استدعاء `useTransition` خارج component لأنه Hook. وفي هذه الحالة، يمكن للدالة المستقلة [`startTransition`](/reference/react/startTransition) تعليم تحديثات الحالة (state) على أنها Transitions. لكنها لا توفّر المؤشر `isPending`. ولأن الدالة (function) المستقلة غير مرتبطة بـ component، لا يستطيع الـ Error Boundary معالجة الأخطاء الصادرة من الـ Transition الخاص بها.

---

### الدالة التي أمررها إلى `startTransition` تُنفَّذ فورًا {/*the-function-i-pass-to-starttransition-executes-immediately*/}

إذا شغّلت هذه الشيفرة، فستطبع 1 ثم 2 ثم 3:

```js {1,3,6}
console.log(1);
startTransition(() => {
  console.log(2);
  setPage('/about');
});
console.log(3);
```

**من المتوقع أن تطبع 1 ثم 2 ثم 3.** فالدالة (function) التي تمررها إلى `startTransition` لا يُؤخَّر تنفيذها. وعلى خلاف `setTimeout` في المتصفح، لا يُشغَّل الـ callback لاحقًا. ينفّذ React دالتك فورًا، لكن أي تحديثات للحالة (state) مجدولة *أثناء تشغيلها* تُعلَّم على أنها Transitions. ويمكنك تخيّل أنها تعمل هكذا:

```js
// A simplified version of how React works

let isInsideTransition = false;

function startTransition(scope) {
  isInsideTransition = true;
  scope();
  isInsideTransition = false;
}

function setState() {
  if (isInsideTransition) {
    // ... schedule a Transition state update ...
  } else {
    // ... schedule an urgent state update ...
  }
}
```

### تحديثات الحالة في الـ Transitions تحدث بترتيب خاطئ {/*my-state-updates-in-transitions-are-out-of-order*/}

إذا استخدمت `await` داخل `startTransition`، فقد ترى التحديثات تحدث بترتيب خاطئ.

في هذا المثال، تحاكي الدالة `updateQuantity` طلبًا (request) إلى الخادم (server) لتحديث كمية العنصر في السلة. وهذه الدالة (function) *تُرجع عمدًا كل طلب ثانٍ بعد الطلب الذي سبقه* لمحاكاة حالات التسابق (race condition) في طلبات الشبكة.

جرّب تحديث الكمية مرة واحدة، ثم حدّثها عدة مرات بسرعة. قد ترى إجماليًا غير صحيح:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "beta",
    "react-dom": "beta"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState, useTransition } from "react";
import { updateQuantity } from "./api";
import Item from "./Item";
import Total from "./Total";

export default function App({}) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  // Store the actual quantity in separate state to show the mismatch.
  const [clientQuantity, setClientQuantity] = useState(1);

  const updateQuantityAction = newQuantity => {
    setClientQuantity(newQuantity);

    // Access the pending state of the transition,
    // by wrapping in startTransition again.
    startTransition(async () => {
      const savedQuantity = await updateQuantity(newQuantity);
      startTransition(() => {
        setQuantity(savedQuantity);
      });
    });
  };

  return (
    <div>
      <h1>Checkout</h1>
      <Item action={updateQuantityAction}/>
      <hr />
      <Total clientQuantity={clientQuantity} savedQuantity={quantity} isPending={isPending} />
    </div>
  );
}

```

```js src/Item.js
import {startTransition} from 'react';

export default function Item({action}) {
  function handleChange(e) {
    // Update the quantity in an Action.
    startTransition(async () => {
      await action(e.target.value);
    });
  }
  return (
    <div className="item">
      <span>Eras Tour Tickets</span>
      <label htmlFor="name">Quantity: </label>
      <input
        type="number"
        onChange={handleChange}
        defaultValue={1}
        min={1}
      />
    </div>
  )
}
```

```js src/Total.js
const intl = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function Total({ clientQuantity, savedQuantity, isPending }) {
  return (
    <div className="total">
      <span>Total:</span>
      <div>
        <div>
          {isPending
            ? "🌀 Updating..."
            : `${intl.format(savedQuantity * 9999)}`}
        </div>
        <div className="error">
          {!isPending &&
            clientQuantity !== savedQuantity &&
            `Wrong total, expected: ${intl.format(clientQuantity * 9999)}`}
        </div>
      </div>
    </div>
  );
}
```

```js src/api.js
let firstRequest = true;
export async function updateQuantity(newName) {
  return new Promise((resolve, reject) => {
    if (firstRequest === true) {
      firstRequest = false;
      setTimeout(() => {
        firstRequest = true;
        resolve(newName);
        // Simulate every other request being slower
      }, 1000);
    } else {
      setTimeout(() => {
        resolve(newName);
      }, 50);
    }
  });
}
```

```css
.item {
  display: flex;
  align-items: center;
  justify-content: start;
}

.item label {
  flex: 1;
  text-align: right;
}

.item input {
  margin-left: 4px;
  width: 60px;
  padding: 4px;
}

.total {
  height: 50px;
  line-height: 25px;
  display: flex;
  align-content: center;
  justify-content: space-between;
}

.total div {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.error {
  color: red;
}
```

</Sandpack>


عند النقر عدة مرات، من الممكن أن تنتهي الطلبات السابقة بعد الطلبات اللاحقة. وعندما يحدث ذلك، لا توجد لدى React حاليًا طريقة لمعرفة الترتيب المقصود. والسبب أن التحديثات تُجدول بشكل غير متزامن، ويفقد React سياق الترتيب عبر الحد غير المتزامن.

وهذا متوقع، لأن الـ Actions داخل Transition لا تضمن ترتيب التنفيذ. ولحالات الاستخدام الشائعة، يوفّر React تجريدات أعلى مستوى مثل [`useActionState`](/reference/react/useActionState) و[الـ Actions في `<form>`](/reference/react-dom/components/form) التي تعالج الترتيب نيابةً عنك. أما لحالات الاستخدام المتقدمة، فستحتاج إلى تنفيذ منطق قائمة الانتظار (queue) والإلغاء الخاص بك لمعالجة ذلك.


مثال على `useActionState` يعالج ترتيب التنفيذ:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "beta",
    "react-dom": "beta"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js src/App.js
import { useState, useActionState } from "react";
import { updateQuantity } from "./api";
import Item from "./Item";
import Total from "./Total";

export default function App({}) {
  // Store the actual quantity in separate state to show the mismatch.
  const [clientQuantity, setClientQuantity] = useState(1);
  const [quantity, updateQuantityAction, isPending] = useActionState(
    async (prevState, payload) => {
      setClientQuantity(payload);
      const savedQuantity = await updateQuantity(payload);
      return savedQuantity; // Return the new quantity to update the state
    },
    1 // Initial quantity
  );

  return (
    <div>
      <h1>Checkout</h1>
      <Item action={updateQuantityAction}/>
      <hr />
      <Total clientQuantity={clientQuantity} savedQuantity={quantity} isPending={isPending} />
    </div>
  );
}

```

```js src/Item.js
import {startTransition} from 'react';

export default function Item({action}) {
  function handleChange(e) {
    // Update the quantity in an Action.
    startTransition(() => {
      action(e.target.value);
    });
  }
  return (
    <div className="item">
      <span>Eras Tour Tickets</span>
      <label htmlFor="name">Quantity: </label>
      <input
        type="number"
        onChange={handleChange}
        defaultValue={1}
        min={1}
      />
    </div>
  )
}
```

```js src/Total.js
const intl = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

export default function Total({ clientQuantity, savedQuantity, isPending }) {
  return (
    <div className="total">
      <span>Total:</span>
      <div>
        <div>
          {isPending
            ? "🌀 Updating..."
            : `${intl.format(savedQuantity * 9999)}`}
        </div>
        <div className="error">
          {!isPending &&
            clientQuantity !== savedQuantity &&
            `Wrong total, expected: ${intl.format(clientQuantity * 9999)}`}
        </div>
      </div>
    </div>
  );
}
```

```js src/api.js
let firstRequest = true;
export async function updateQuantity(newName) {
  return new Promise((resolve, reject) => {
    if (firstRequest === true) {
      firstRequest = false;
      setTimeout(() => {
        firstRequest = true;
        resolve(newName);
        // Simulate every other request being slower
      }, 1000);
    } else {
      setTimeout(() => {
        resolve(newName);
      }, 50);
    }
  });
}
```

```css
.item {
  display: flex;
  align-items: center;
  justify-content: start;
}

.item label {
  flex: 1;
  text-align: right;
}

.item input {
  margin-left: 4px;
  width: 60px;
  padding: 4px;
}

.total {
  height: 50px;
  line-height: 25px;
  display: flex;
  align-content: center;
  justify-content: space-between;
}

.total div {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.error {
  color: red;
}
```

</Sandpack>
