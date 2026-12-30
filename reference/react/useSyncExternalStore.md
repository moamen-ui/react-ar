---
title: useSyncExternalStore
---

<Intro>

الـ Hook `useSyncExternalStore` في React يتيح لك عمل subscribe في مخزن خارجي.

```js
const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)` {/*usesyncexternalstore*/}

استدعِ `useSyncExternalStore` في المستوى الأعلى من الـ component لقراءة قيمة من مخزن بيانات خارجي.

```js
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  // ...
}
```

يُرجع الـ Hook لقطة (snapshot) البيانات في المخزن. عليك تمرير دالتين (function) كوسيطين (argument):

1. يجب أن تقوم دالة `subscribe` بعمل subscribe في المخزن وتُرجع دالة تلغي الـ subscription.
2. يجب أن تقرأ دالة `getSnapshot` لقطة من بيانات المخزن.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `subscribe`: دالة (function) تأخذ وسيطًا (argument) واحدًا هو `callback` وتعمل له subscribe في المخزن. عندما يتغير المخزن، يجب أن تستدعي `callback` المُمرَّرة، مما يجعل React يعيد استدعاء `getSnapshot` و(عند الحاجة) يعمل re-render للـ component. ويجب أن تُرجع دالة `subscribe` دالة تنظّف الـ subscription.

* `getSnapshot`: دالة تُرجع لقطة (snapshot) من بيانات المخزن التي يحتاج إليها الـ component. ما دام المخزن لم يتغير، يجب أن تُرجع الاستدعاءات المتكررة لـ `getSnapshot` القيمة نفسها. وإذا تغيّر المخزن واختلفت القيمة المُرجعة (بالمقارنة عبر [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فسيعمل React re-render للـ component.

* **اختياري** `getServerSnapshot`: دالة تُرجع اللقطة الأولية لبيانات المخزن. تُستخدم فقط أثناء الـ server rendering وأثناء الـ hydration للمحتوى الناتج عنه على العميل (client). يجب أن تكون لقطة الخادم (server) نفسها في العميل والخادم، وتُمرَّر عادةً من الخادم إلى العميل بعد عمل serialization لها. وإذا أغفلت هذا الوسيط، فسيرمي الـ render للـ component على الخادم خطأً.

#### القيمة المُرجعة {/*returns*/}

لقطة (snapshot) المخزن الحالية، التي يمكنك استخدامها في منطق الـ render.

#### محاذير {/*caveats*/}

* يجب أن تكون لقطة (snapshot) المخزن التي يُرجعها `getSnapshot` immutable. وإذا كان المخزن الأساسي يحتوي على بيانات قابلة للتعديل، فأرجع لقطة جديدة immutable عندما تتغير البيانات. وإلا فأرجع آخر لقطة محفوظة في الـ cache.

* إذا مُرّرت دالة `subscribe` مختلفة أثناء عمل re-render، فسيعيد React عمل subscribe في المخزن باستخدام دالة `subscribe` الجديدة. يمكنك تجنب ذلك بتعريف `subscribe` خارج الـ component.

* إذا عُدِّلت قيمة المخزن نفسها (mutate) أثناء [تحديث Transition غير حاجب](/reference/react/useTransition)، فسيعود React إلى تنفيذ ذلك التحديث بوصفه حاجبًا. وتحديدًا، مع كل تحديث Transition، سيستدعي React الدالة `getSnapshot` مرة ثانية قبل تطبيق التغييرات على الـ DOM مباشرةً. وإذا أرجعت قيمة مختلفة عن القيمة عند استدعائها أول مرة، فسيعيد React التحديث من البداية، وهذه المرة يطبّقه بوصفه تحديثًا حاجبًا، لضمان أن كل component على الشاشة يعكس النسخة نفسها من المخزن.

* لا يُنصح بعمل _suspend_ للـ render بناءً على قيمة مخزن يُرجعها `useSyncExternalStore`. والسبب أن عمليات تعديل قيمة المخزن الخارجي نفسها (mutation) لا يمكن وسمها بوصفها [تحديثات Transition غير حاجبة](/reference/react/useTransition)، لذلك ستُفعّل أقرب [fallback خاص بـ `Suspense`](/reference/react/Suspense)، فتستبدل المحتوى الذي عُمل له render أصلًا على الشاشة بمؤشر تحميل، وهذا يمثّل عادةً تجربة مستخدم سيئة.

  فمثلًا، الأمثلة التالية غير مستحبة:

  ```js
  const LazyProductDetailPage = lazy(() => import('./ProductDetailPage.js'));

  function ShoppingApp() {
    const selectedProductId = useSyncExternalStore(...);

    // ❌ Calling `use` with a Promise dependent on `selectedProductId`
    const data = use(fetchItem(selectedProductId))

    // ❌ Conditionally rendering a lazy component based on `selectedProductId`
    return selectedProductId != null ? <LazyProductDetailPage /> : <FeaturedProducts />;
  }
  ```

---

## الاستخدام {/*usage*/}

### عمل subscribe في مخزن خارجي {/*subscribing-to-an-external-store*/}

تقرأ معظم الـ components في React بياناتها من [الـ props،](/learn/passing-props-to-a-component) و[الحالة (state)،](/reference/react/useState) و[الـ context.](/reference/react/useContext) لكن أحيانًا يحتاج الـ component إلى قراءة بيانات من مخزن خارج React تتغير مع الوقت. ويشمل ذلك:

* مكتبات إدارة الحالة الخارجية التي تحتفظ بالحالة خارج React.
* الـ APIs الخاصة بالمتصفح التي تكشف قيمة قابلة للتغيير وأحداثًا (event) تتيح عمل subscribe في تغيّراتها.

استدعِ `useSyncExternalStore` في المستوى الأعلى من الـ component لقراءة قيمة من مخزن بيانات خارجي.

```js [[1, 5, "todosStore.subscribe"], [2, 5, "todosStore.getSnapshot"], [3, 5, "todos", 0]]
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  // ...
}
```

يُرجع الـ Hook <CodeStep step={3}>لقطة (snapshot)</CodeStep> بيانات المخزن. عليك تمرير دالتين (function) كوسيطين (argument):

1. يجب أن تقوم <CodeStep step={1}>دالة `subscribe`</CodeStep> بعمل subscribe في المخزن وتُرجع دالة تلغي الـ subscription.
2. يجب أن تقرأ <CodeStep step={2}>دالة `getSnapshot`</CodeStep> لقطة من بيانات المخزن.

سيستخدم React هاتين الدالتين لإبقاء الـ component مرتبطًا بالمخزن عبر الـ subscription وعمل re-render له عند التغيّرات.

فمثلًا، في الـ sandbox أدناه، يُنفَّذ `todosStore` بوصفه مخزنًا خارجيًا يخزّن البيانات خارج React. ويتصل الـ component `TodosApp` بذلك المخزن الخارجي عبر الـ Hook `useSyncExternalStore`.

<Sandpack>

```js
import { useSyncExternalStore } from 'react';
import { todosStore } from './todoStore.js';

export default function TodosApp() {
  const todos = useSyncExternalStore(todosStore.subscribe, todosStore.getSnapshot);
  return (
    <>
      <button onClick={() => todosStore.addTodo()}>Add todo</button>
      <hr />
      <ul>
        {todos.map(todo => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </>
  );
}
```

```js src/todoStore.js
// This is an example of a third-party store
// that you might need to integrate with React.

// If your app is fully built with React,
// we recommend using React state instead.

let nextId = 0;
let todos = [{ id: nextId++, text: 'Todo #1' }];
let listeners = [];

export const todosStore = {
  addTodo() {
    todos = [...todos, { id: nextId++, text: 'Todo #' + nextId }]
    emitChange();
  },
  subscribe(listener) {
    listeners = [...listeners, listener];
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  },
  getSnapshot() {
    return todos;
  }
};

function emitChange() {
  for (let listener of listeners) {
    listener();
  }
}
```

</Sandpack>

<Note>

عندما يكون ذلك ممكنًا، نوصي باستخدام حالة React المدمجة عبر [`useState`](/reference/react/useState) و[`useReducer`](/reference/react/useReducer) بدلًا منه. فالـ API `useSyncExternalStore` مفيد غالبًا عندما تحتاج إلى التكامل مع شيفرة قائمة لا تعتمد على React.

</Note>

---

### عمل subscribe في الـ API الخاص بالمتصفح {/*subscribing-to-a-browser-api*/}

سبب آخر لإضافة `useSyncExternalStore` هو رغبتك في عمل subscribe في قيمة يكشفها المتصفح وتتغير مع الوقت. فمثلًا، افترض أنك تريد أن يعرض الـ component ما إذا كان اتصال الشبكة نشطًا. يكشف المتصفح هذه المعلومة عبر خاصية (property) تسمى [`navigator.onLine`.](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)

يمكن أن تتغير هذه القيمة دون علم React، لذلك ينبغي أن تقرأها باستخدام `useSyncExternalStore`.

```js
import { useSyncExternalStore } from 'react';

function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  // ...
}
```

لتنفيذ دالة `getSnapshot`، اقرأ القيمة الحالية من الـ API الخاص بالمتصفح:

```js
function getSnapshot() {
  return navigator.onLine;
}
```

بعد ذلك عليك تنفيذ دالة `subscribe`. فمثلًا، عندما تتغير `navigator.onLine`، يُطلق المتصفح الحدثين (event) [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) و[`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) على كائن `window`. عليك أن تعمل subscribe للوسيط `callback` في الحدثين المناسبين، ثم تُرجع دالة (function) تنظّف الـ subscriptions:

```js
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

الآن يعرف React كيف يقرأ القيمة من الـ API الخارجي `navigator.onLine` وكيف يعمل subscribe في تغيّراته. افصل جهازك عن الشبكة ولاحظ أن الـ component يعمل re-render استجابةً لذلك:

<Sandpack>

```js
import { useSyncExternalStore } from 'react';

export default function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function getSnapshot() {
  return navigator.onLine;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

</Sandpack>

---

### استخراج المنطق إلى custom Hook {/*extracting-the-logic-to-a-custom-hook*/}

عادةً لن تكتب `useSyncExternalStore` مباشرةً في الـ components. بل ستستدعيه غالبًا من custom Hook خاص بك. وهذا يتيح لك استخدام المخزن الخارجي نفسه من components مختلفة.

فمثلًا، يتتبع الـ custom Hook `useOnlineStatus` هذا ما إذا كانت الشبكة متصلة:

```js {3,6}
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return isOnline;
}

function getSnapshot() {
  // ...
}

function subscribe(callback) {
  // ...
}
```

الآن يمكن لـ components مختلفة أن تستدعي `useOnlineStatus` دون تكرار التنفيذ الأساسي:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  return isOnline;
}

function getSnapshot() {
  return navigator.onLine;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

</Sandpack>

---

### إضافة دعم لـ server rendering {/*adding-support-for-server-rendering*/}

إذا كان تطبيق React لديك يستخدم [الـ server rendering،](/reference/react-dom/server) فستعمل الـ components أيضًا خارج بيئة المتصفح لتوليد HTML الأولي. وهذا يطرح بعض التحديات عند الاتصال بمخزن خارجي:

- إذا كنت تتصل بـ API خاص بالمتصفح فقط، فلن يعمل لأنه غير موجود على الخادم (server).
- إذا كنت تتصل بمخزن بيانات من جهة خارجية، فستحتاج إلى أن تتطابق بياناته بين الخادم والعميل (client).

لحل هذه المشكلات، مرّر دالة `getServerSnapshot` وسيطًا (argument) ثالثًا إلى `useSyncExternalStore`:

```js {4,12-14}
import { useSyncExternalStore } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return isOnline;
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true; // Always show "Online" for server-generated HTML
}

function subscribe(callback) {
  // ...
}
```

تشبه دالة `getServerSnapshot` الدالة `getSnapshot`، لكنها تعمل في حالتين فقط:

- تعمل على الخادم عند توليد HTML.
- تعمل على العميل أثناء [الـ hydration](/reference/react-dom/client/hydrateRoot)، أي عندما يأخذ React شيفرة HTML القادمة من الخادم ويجعلها تفاعلية.

وهذا يتيح لك تقديم قيمة اللقطة (snapshot) الأولية التي ستُستخدم قبل أن يصبح التطبيق تفاعليًا. وإذا لم تكن هناك قيمة أولية ذات معنى للـ server rendering، فأغفل هذا الوسيط من أجل [فرض الـ client rendering.](/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content)

<Note>

تأكد من أن `getServerSnapshot` تُرجع في الـ render الأول على العميل البيانات نفسها تمامًا التي أرجعتها على الخادم. فمثلًا، إذا أرجعت `getServerSnapshot` محتوى مخزن مملوءًا مسبقًا على الخادم، فعليك نقل هذا المحتوى إلى العميل. إحدى الطرق لفعل ذلك هي إصدار وسم `<script>` أثناء الـ server rendering يضبط متغيرًا (variable) عامًا مثل `window.MY_STORE_DATA`، ثم القراءة من هذا المتغير العام على العميل داخل `getServerSnapshot`. ينبغي أن يوفّر مخزنك الخارجي تعليمات حول كيفية فعل ذلك.

</Note>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "The result of `getSnapshot` should be cached" {/*im-getting-an-error-the-result-of-getsnapshot-should-be-cached*/}

يعني هذا الخطأ أن دالة `getSnapshot` تُرجع كائنًا (object) جديدًا في كل مرة تُستدعى، مثل:

```js {2-5}
function getSnapshot() {
  // 🔴 Do not return always different objects from getSnapshot
  return {
    todos: myStore.todos
  };
}
```

سيعمل React re-render للـ component إذا اختلفت القيمة المُرجعة من `getSnapshot` عن المرة السابقة. ولهذا السبب، إذا أرجعت دائمًا قيمة مختلفة، فستدخل في حلقة لا نهائية وسيظهر لك هذا الخطأ.

ينبغي ألا تُرجع دالة `getSnapshot` كائنًا مختلفًا إلا إذا تغيّر شيء فعلًا. وإذا كان مخزنك يحتوي على بيانات immutable، فيمكنك إرجاع تلك البيانات مباشرةً:

```js {2-3}
function getSnapshot() {
  // ✅ You can return immutable data
  return myStore.todos;
}
```

وإذا كانت بيانات مخزنك قابلة للتعديل، فيجب أن تُرجع دالة `getSnapshot` لقطة (snapshot) immutable منها. وهذا يعني أنها *تحتاج* إلى إنشاء كائنات جديدة، لكن ينبغي ألا تفعل ذلك مع كل استدعاء. بل ينبغي أن تحتفظ بآخر لقطة حُسبت، وتُرجع اللقطة نفسها كالمرة السابقة إذا لم تتغير البيانات في المخزن. أما كيف تحدد ما إذا كانت البيانات القابلة للتعديل قد تغيرت فيعتمد على مخزنك القابل للتعديل.

---

### تُستدعى دالة `subscribe` الخاصة بي بعد كل re-render {/*my-subscribe-function-gets-called-after-every-re-render*/}

دالة `subscribe` هذه معرّفة *داخل* الـ component، لذلك تكون مختلفة في كل re-render:

```js {2-5}
function ChatIndicator() {
  // 🚩 Always a different function, so React will resubscribe on every re-render
  function subscribe() {
    // ...
  }

  const isOnline = useSyncExternalStore(subscribe, getSnapshot);

  // ...
}
```

سيعيد React عمل subscribe في مخزنك إذا مرّرت دالة `subscribe` مختلفة بين عمليات الـ re-render. وإذا تسبب ذلك في مشكلات أداء وأردت تجنب إعادة عمل subscribe، فانقل دالة `subscribe` إلى الخارج:

```js {1-4}
// ✅ Always the same function, so React won't need to resubscribe
function subscribe() {
  // ...
}

function ChatIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot);
  // ...
}
```

أو بدلًا من ذلك، غلّف `subscribe` بـ [`useCallback`](/reference/react/useCallback) كي لا يعيد React عمل subscribe إلا عند تغيّر أحد الوسائط (argument):

```js {2-5}
function ChatIndicator({ userId }) {
  // ✅ Same function as long as userId doesn't change
  const subscribe = useCallback(() => {
    // ...
  }, [userId]);

  const isOnline = useSyncExternalStore(subscribe, getSnapshot);

  // ...
}
```
