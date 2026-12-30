---
title: useActionState
---

<Intro>

الـ Hook `useActionState` في React يتيح لك تحديث الحالة (state) مع الـ side effects باستخدام [الـ Actions](/reference/react/useTransition#functions-called-in-starttransition-are-called-actions).

```js
const [state, dispatchAction, isPending] = useActionState(reducerAction, initialState, permalink?);
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useActionState(reducerAction, initialState, permalink?)` {/*useactionstate*/}

استدعِ `useActionState` في المستوى الأعلى من الـ component لإنشاء حالة (state) تمثّل نتيجة Action.

```js
import { useActionState } from 'react';

function reducerAction(previousState, actionPayload) {
  // ...
}

function MyCart({initialState}) {
  const [state, dispatchAction, isPending] = useActionState(reducerAction, initialState);
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reducerAction`: الدالة (function) التي تُستدعى عند تشغيل الـ Action. وعند استدعائها تستقبل الحالة (state) السابقة (وهي في البداية `initialState` التي قدّمتها، ثم القيمة التي أرجعتها في الاستدعاء السابق) وسيطًا (argument) أول، يليها `actionPayload` الممرَّر إلى `dispatchAction`.
* `initialState`: القيمة التي تريد أن تكون عليها الحالة في البداية. يتجاهل React هذا الوسيط بعد استدعاء `dispatchAction` للمرة الأولى.
* **اختياري** `permalink`: سلسلة نصية (string) تحتوي على عنوان URL الفريد للصفحة التي يعدّلها هذا النموذج.
  * يُستخدم في الصفحات التي تعتمد [React Server Components](/reference/rsc/server-components) مع التحسين التدريجي (progressive enhancement).
  * إذا كانت `reducerAction` [Server Function](/reference/rsc/server-functions) وأُرسل النموذج قبل تحميل JavaScript bundle، فسينتقل المتصفح إلى عنوان permalink المحدد بدلًا من عنوان الصفحة الحالية.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useActionState` مصفوفة (array) تحتوي على ثلاث قيم بالضبط:

1. الحالة (state) الحالية. وأثناء الـ render الأول تطابق `initialState` التي مرّرتها. وبعد استدعاء `dispatchAction`، تطابق القيمة التي أرجعتها `reducerAction`.
2. دالة `dispatchAction` التي تستدعيها داخل [الـ Actions](/reference/react/useTransition#functions-called-in-starttransition-are-called-actions).
3. العلامة `isPending` التي تخبرك إن كانت هناك Actions عملتَ لها dispatch لهذا الـ Hook ما تزال معلّقة.

#### محاذير {/*caveats*/}

* يُعد `useActionState` من الـ Hooks، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الحالة (state) إليه.
* يضع React الاستدعاءات المتعددة لـ `dispatchAction` في قائمة انتظار (queue) وينفّذها بالتسلسل. ويستقبل كل استدعاء لـ `reducerAction` نتيجة الاستدعاء السابق.
* لدالة `dispatchAction` هوية ثابتة، لذلك سترى غالبًا أنها تُحذف من الـ dependencies الخاصة بالـ Effect، لكن تضمينها لن يؤدي إلى تشغيل الـ Effect. وإذا سمح لك الـ linter بحذف dependency دون أخطاء، فحذفها آمن. [اعرف المزيد عن إزالة الـ dependencies الخاصة بالـ Effects.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)
* عند استخدام الخيار `permalink`، تأكد من عمل render لـ component النموذج نفسه في الصفحة الوجهة (بما في ذلك `reducerAction` و`permalink` نفسيهما) كي يعرف React كيف يمرّر الحالة. وبمجرد أن تصبح الصفحة تفاعلية، لا يكون لهذا المعامل (parameter) أي أثر.
* عند استخدام الـ Server Functions، يجب أن تكون `initialState` [serializable](/reference/rsc/use-server#serializable-parameters-and-return-values) (قيم مثل الكائنات (object) العادية والمصفوفات (array) والنصوص والأرقام).
* إذا رمت `dispatchAction` خطأً، يلغي React كل الـ actions التي في قائمة الانتظار ويعرض أقرب [Error Boundary](/reference/react/Component#catching-rendering-errors-with-an-error-boundary).
* إذا كانت هناك عدة Actions جارية، يجمّعها React معًا (batching). وهذا قيد قد يُزال في إصدار مستقبلي.

<Note>

يجب استدعاء `dispatchAction` من داخل Action.

يمكنك تغليفها بـ[`startTransition`](/reference/react/startTransition)، أو تمريرها إلى [Action prop](/reference/react/useTransition#exposing-action-props-from-components). أما الاستدعاءات خارج هذا النطاق فلن تُعامَل على أنها جزء من الـ Transition، وسيجري [تسجيل خطأ](#async-function-outside-transition) في وضع التطوير.

</Note>

---

### دالة `reducerAction` {/*reduceraction*/}

تستقبل الدالة `reducerAction` الممرَّرة إلى `useActionState` الحالة (state) السابقة وتُرجع حالة جديدة.

وعلى خلاف الـ reducers في `useReducer`، يمكن أن تكون `reducerAction` غير متزامنة (async) وأن تنفّذ side effects:

```js
async function reducerAction(previousState, actionPayload) {
  const newState = await post(actionPayload);
  return newState;
}
```

في كل مرة تستدعي فيها `dispatchAction`، يستدعي React الدالة `reducerAction` مع `actionPayload`. وسينفّذ الـ reducer side effects مثل إرسال البيانات، ثم يُرجع الحالة الجديدة. وإذا استُدعيت `dispatchAction` عدة مرات، يضعها React في قائمة انتظار (queue) وينفّذها بالترتيب، بحيث تُمرَّر نتيجة الاستدعاء السابق بوصفها `previousState` للاستدعاء الحالي.

#### المعاملات {/*reduceraction-parameters*/}

* `previousState`: الحالة (state) الأخيرة. وهي في البداية تساوي `initialState`. وبعد أول استدعاء لـ `dispatchAction`، تساوي آخر حالة أُرجعت.
* **اختياري** `actionPayload`: الوسيط (argument) الممرَّر إلى `dispatchAction`. ويمكن أن يكون قيمة من أي نوع (type). وعلى غرار أعراف `useReducer`، يكون عادةً كائنًا (object) له خاصية `type` تحدّده، وخصائص (property) أخرى اختيارية تحمل معلومات إضافية.

#### القيمة المُرجعة {/*reduceraction-returns*/}

تُرجع `reducerAction` الحالة (state) الجديدة، وتطلق Transition لعمل re-render بتلك الحالة.

#### محاذير {/*reduceraction-caveats*/}

* يمكن أن تكون `reducerAction` متزامنة أو غير متزامنة. ويمكنها تنفيذ إجراءات متزامنة مثل عرض إشعار، أو إجراءات غير متزامنة مثل إرسال تحديثات إلى خادم (server).
* لا تُستدعى `reducerAction` مرتين في `<StrictMode>` لأنها مصمَّمة لتسمح بالـ side effects.
* يجب أن يطابق نوع القيمة التي تُرجعها `reducerAction` نوع `initialState`. وإذا استنتج TypeScript وجود عدم تطابق، فقد تحتاج إلى توضيح نوع الحالة (state) صراحةً.
* إذا ضبطت الحالة بعد `await` داخل `reducerAction`، فتحتاج حاليًا إلى تغليف تحديث الحالة بـ`startTransition` إضافية. راجع توثيق [startTransition](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition) لمزيد من المعلومات.
* عند استخدام الـ Server Functions، يجب أن يكون `actionPayload` [serializable](/reference/rsc/use-server#serializable-parameters-and-return-values) (قيم مثل الكائنات (object) العادية والمصفوفات (array) والنصوص والأرقام).

<DeepDive>

#### لماذا تُسمّى `reducerAction`؟ {/*why-is-it-called-reduceraction*/}

تُسمّى الدالة (function) الممرَّرة إلى `useActionState` *reducer action* لأنها:

- *تختزل* الحالة (state) السابقة إلى حالة جديدة، مثل `useReducer`.
- *Action*، إذ تُستدعى داخل Transition ويمكنها تنفيذ side effects.

من الناحية المفاهيمية، `useActionState` يشبه `useReducer`، لكن يمكنك تنفيذ side effects داخل الـ reducer.

</DeepDive>

---

## الاستخدام {/*usage*/}

### إضافة حالة إلى Action {/*adding-state-to-an-action*/}

استدعِ `useActionState` في المستوى الأعلى من الـ component لإنشاء حالة (state) تمثّل نتيجة Action.

```js [[1, 7, "count"], [2, 7, "dispatchAction"], [3, 7, "isPending"]]
import { useActionState } from 'react';

async function addToCartAction(prevCount) {
  // ...
}
function Counter() {
  const [count, dispatchAction, isPending] = useActionState(addToCartAction, 0);

  // ...
}
```

يُرجع `useActionState` مصفوفة (array) تحتوي على ثلاثة عناصر بالضبط:

1. <CodeStep step={1}>الحالة الحالية</CodeStep>، وتكون في البداية مساوية للحالة الابتدائية التي قدّمتها.
2. <CodeStep step={2}>الـ action dispatcher</CodeStep> الذي يتيح لك تشغيل `reducerAction`.
3. <CodeStep step={3}>حالة الانتظار</CodeStep> التي تخبرك إن كان الـ Action قيد التنفيذ.

ولاستدعاء `addToCartAction`، استدعِ <CodeStep step={2}>الـ action dispatcher</CodeStep>. سيضع React استدعاءات `addToCartAction` في قائمة انتظار (queue) مع العدد السابق.

<Sandpack>

```js src/App.js
import { useActionState, startTransition } from 'react';
import { addToCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(async (prevCount) => {
    return await addToCart(prevCount)
  }, 0);

  function handleClick() {
    startTransition(() => {
      dispatchAction();
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span>Qty: {count}</span>
      </div>
      <div className="row">
        <button onClick={handleClick}>Add Ticket{isPending ? ' 🌀' : '  '}</button>
      </div>
      <hr />
      <Total quantity={count} />
    </div>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>{formatter.format(quantity * 9999)}</span>
    </div>
  );
}
```

```js src/api.js
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.row button {
  margin-left: auto;
  min-width: 150px;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}

button {
  padding: 8px 16px;
  cursor: pointer;
}
```

</Sandpack>

في كل مرة تنقر فيها "Add Ticket"، يضع React استدعاءً لـ `addToCartAction` في قائمة الانتظار. ويعرض React حالة الانتظار إلى أن تُضاف كل التذاكر، ثم يعمل re-render بالحالة النهائية.

<DeepDive>

#### كيف تعمل قائمة الانتظار في `useActionState` {/*how-useactionstate-queuing-works*/}

جرّب النقر على "Add Ticket" عدة مرات. في كل نقرة يُوضع `addToCartAction` جديد في قائمة الانتظار (queue). وبما أن هناك تأخيرًا مصطنعًا مدته ثانية واحدة، فإن 4 نقرات ستستغرق نحو 4 ثوانٍ لتكتمل.

**هذا مقصود في تصميم `useActionState`.**

علينا انتظار النتيجة السابقة لـ `addToCartAction` كي نمرّر `prevCount` إلى الاستدعاء التالي لها. وهذا يعني أن على React انتظار انتهاء الـ Action السابق قبل استدعاء الـ Action التالي.

يمكنك عادةً حل ذلك باستخدام [`useOptimistic` معه](/reference/react/useActionState#using-with-useoptimistic)، لكن في الحالات الأكثر تعقيدًا قد تفكّر في [إلغاء الـ actions التي في قائمة الانتظار](#cancelling-queued-actions) أو في عدم استخدام `useActionState`.

</DeepDive>

---

### استخدام عدة أنواع من الـ Actions {/*using-multiple-action-types*/}

للتعامل مع عدة أنواع (type)، يمكنك تمرير وسيط (argument) إلى `dispatchAction`.

جرت العادة أن يُكتب ذلك على شكل عبارة `switch`. ففي كل حالة (case) من `switch`، احسب حالة (state) تالية وأرجعها. ويمكن أن يكون للوسيط أي شكل، لكن من الشائع تمرير كائنات (object) لها خاصية `type` تحدد الـ action.

<Sandpack>

```js src/App.js
import { useActionState, startTransition } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function handleAdd() {
    startTransition(() => {
      dispatchAction({ type: 'ADD' });
    });
  }

  function handleRemove() {
    startTransition(() => {
      dispatchAction({ type: 'REMOVE' });
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="qty">{isPending ? '🌀' : count}</span>
          <span className="buttons">
            <button onClick={handleAdd}>▲</button>
            <button onClick={handleRemove}>▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={count} isPending={isPending}/>
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

</Sandpack>

عندما تنقر لزيادة الكمية أو إنقاصها، يحدث dispatch لـ `"ADD"` أو `"REMOVE"`. وفي `reducerAction` تُستدعى الـ APIs المختلفة لتحديث الكمية.

في هذا المثال، نستخدم حالة الانتظار الخاصة بالـ Actions لاستبدال الكمية والإجمالي معًا. وإذا أردت تقديم استجابة فورية، مثل تحديث الكمية فورًا، فيمكنك استخدام `useOptimistic`.

<DeepDive>

#### ما الفرق بين `useActionState` و`useReducer`؟ {/*useactionstate-vs-usereducer*/}

قد تلاحظ أن هذا المثال يشبه `useReducer` كثيرًا، لكن لكل منهما غرضًا مختلفًا:

- **استخدم `useReducer`** لإدارة حالة (state) واجهتك. ويجب أن يكون الـ reducer نقيًّا (pure).
- **استخدم `useActionState`** لإدارة حالة الـ Actions. ويمكن للـ reducer تنفيذ side effects.

يمكنك اعتبار `useActionState` بمثابة `useReducer` للـ side effects الناتجة عن الـ Actions التي يجريها المستخدم. وبما أنه يحسب الـ Action التالي بناءً على الـ Action السابق، فعليه [ترتيب الاستدعاءات بالتسلسل](/reference/react/useActionState#how-useactionstate-queuing-works). وإذا أردت تنفيذ الـ Actions بالتوازي، فاستخدم `useState` و`useTransition` مباشرةً.

</DeepDive>

---

### الاستخدام مع `useOptimistic` {/*using-with-useoptimistic*/}

يمكنك الجمع بين `useActionState` و[`useOptimistic`](/reference/react/useOptimistic) لعرض استجابة فورية في الواجهة:

<Sandpack>

```js src/App.js
import { useActionState, startTransition, useOptimistic } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);
  const [optimisticCount, setOptimisticCount] = useOptimistic(count);

  function handleAdd() {
    startTransition(() => {
      setOptimisticCount(c => c + 1);
      dispatchAction({ type: 'ADD' });
    });
  }

  function handleRemove() {
    startTransition(() => {
      setOptimisticCount(c => c - 1);
      dispatchAction({ type: 'REMOVE' });
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="pending">{isPending && '🌀'}</span>
          <span className="qty">{optimisticCount}</span>
          <span className="buttons">
            <button onClick={handleAdd}>▲</button>
            <button onClick={handleRemove}>▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={optimisticCount} isPending={isPending}/>
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>{isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}</span>
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

</Sandpack>

تحدّث `setOptimisticCount` الكمية فورًا، وتضع `dispatchAction()` الدالة `updateCartAction` في قائمة الانتظار (queue). ويظهر مؤشر انتظار على الكمية والإجمالي معًا ليعرف المستخدم أن تحديثه ما يزال قيد التطبيق.

---

### الاستخدام مع الـ Action props {/*using-with-action-props*/}

عندما تمرّر الدالة `dispatchAction` إلى component يوفّر [Action prop](/reference/react/useTransition#exposing-action-props-from-components)، فلا حاجة إلى استدعاء `startTransition` أو `useOptimistic` بنفسك.

يوضح هذا المثال استخدام الـ props `increaseAction` و`decreaseAction` في الـ component QuantityStepper:

<Sandpack>

```js src/App.js
import { useActionState } from 'react';
import { addToCart, removeFromCart } from './api';
import QuantityStepper from './QuantityStepper';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function addAction() {
    dispatchAction({type: 'ADD'});
  }

  function removeAction() {
    dispatchAction({type: 'REMOVE'});
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <QuantityStepper
          value={count}
          increaseAction={addAction}
          decreaseAction={removeAction}
        />
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/QuantityStepper.js
import { startTransition, useOptimistic } from 'react';

export default function QuantityStepper({value, increaseAction, decreaseAction}) {
  const [optimisticValue, setOptimisticValue] = useOptimistic(value);
  const isPending = value !== optimisticValue;
  function handleIncrease() {
    startTransition(async () => {
      setOptimisticValue(c => c + 1);
      await increaseAction();
    });
  }

  function handleDecrease() {
    startTransition(async () => {
      setOptimisticValue(c => Math.max(0, c - 1));
      await decreaseAction();
    });
  }

  return (
    <span className="stepper">
      <span className="pending">{isPending && '🌀'}</span>
      <span className="qty">{optimisticValue}</span>
      <span className="buttons">
        <button onClick={handleIncrease}>▲</button>
        <button onClick={handleDecrease}>▼</button>
      </span>
    </span>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

</Sandpack>

بما أن `<QuantityStepper>` يدعم الـ Transitions وحالة (state) الانتظار والتحديث المتفائل (optimistic) للعدد، فكل ما عليك هو إخبار الـ Action بـ_ما_ الذي يجب تغييره، ويتولى الـ component أمر _كيفية_ تغييره.

---

### إلغاء الـ actions التي في قائمة الانتظار {/*cancelling-queued-actions*/}

يمكنك استخدام `AbortController` لإلغاء الـ Actions المعلّقة:

<Sandpack>

```js src/App.js
import { useActionState, useRef } from 'react';
import { addToCart, removeFromCart } from './api';
import QuantityStepper from './QuantityStepper';
import Total from './Total';

export default function Checkout() {
  const abortRef = useRef(null);
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);

  function addAction() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    dispatchAction({ type: 'ADD', signal: abortRef.current.signal });
  }

  function removeAction() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    dispatchAction({ type: 'REMOVE', signal: abortRef.current.signal });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <QuantityStepper
          value={count}
          increaseAction={addAction}
          decreaseAction={removeAction}
        />
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </div>
  );
}

async function updateCartAction(prevCount, actionPayload) {
  switch (actionPayload.type) {
    case 'ADD': {
      try {
        return await addToCart(prevCount, { signal: actionPayload.signal });
      } catch (e) {
        return prevCount + 1;
      }
    }
    case 'REMOVE': {
      try {
        return await removeFromCart(prevCount, { signal: actionPayload.signal });
      } catch (e) {
        return Math.max(0, prevCount - 1);
      }
    }
  }
  return prevCount;
}
```

```js src/QuantityStepper.js
import { startTransition, useOptimistic } from 'react';

export default function QuantityStepper({value, increaseAction, decreaseAction}) {
  const [optimisticValue, setOptimisticValue] = useOptimistic(value);
  const isPending = value !== optimisticValue;
  function handleIncrease() {
    startTransition(async () => {
      setOptimisticValue(c => c + 1);
      await increaseAction();
    });
  }

  function handleDecrease() {
    startTransition(async () => {
      setOptimisticValue(c => Math.max(0, c - 1));
      await decreaseAction();
    });
  }

  return (
          <span className="stepper">
      <span className="pending">{isPending && '🌀'}</span>
      <span className="qty">{optimisticValue}</span>
      <span className="buttons">
        <button onClick={handleIncrease}>▲</button>
        <button onClick={handleDecrease}>▼</button>
      </span>
    </span>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
class AbortError extends Error {
  name = 'AbortError';
  constructor(message = 'The operation was aborted') {
    super(message);
  }
}

function sleep(ms, signal) {
  if (!signal) return new Promise((resolve) => setTimeout(resolve, ms));
  if (signal.aborted) return Promise.reject(new AbortError());

  return new Promise((resolve, reject) => {
    const id = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(id);
      reject(new AbortError());
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}
export async function addToCart(count, opts) {
  await sleep(1000, opts?.signal);
  return count + 1;
}

export async function removeFromCart(count, opts) {
  await sleep(1000, opts?.signal);
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

</Sandpack>

جرّب النقر على الزيادة أو النقصان عدة مرات، ولاحظ أن الإجمالي يُحدَّث خلال ثانية واحدة مهما بلغ عدد النقرات. ويعمل ذلك لأنه يستخدم `AbortController` لـ"إكمال" الـ Action السابق كي يتابع الـ Action التالي.

<Pitfall>

إلغاء الـ Action ليس آمنًا دائمًا.

فمثلًا، إذا كان الـ Action ينفّذ تعديلًا (mutation) مثل الكتابة في قاعدة بيانات، فإن إلغاء طلب (request) الشبكة لا يتراجع عن التغيير الذي حدث على الخادم (server). ولهذا لا يلغي `useActionState` الـ Actions افتراضيًا. فهو آمن فقط عندما تعرف أن الـ side effect يمكن تجاهله أو إعادة محاولته بأمان.

</Pitfall>

---

### الاستخدام مع الـ Action props في `<form>` {/*use-with-a-form*/}

يمكنك تمرير الدالة `dispatchAction` بوصفها الـ prop `action` إلى `<form>`.

وعند استخدامها بهذه الطريقة، يغلّف React الإرسال تلقائيًا بـ Transition، فلا حاجة إلى استدعاء `startTransition` بنفسك. وتستقبل `reducerAction` الحالة (state) السابقة و`FormData` المُرسَلة:

<Sandpack>

```js src/App.js
import { useActionState, useOptimistic } from 'react';
import { addToCart, removeFromCart } from './api';
import Total from './Total';

export default function Checkout() {
  const [count, dispatchAction, isPending] = useActionState(updateCartAction, 0);
  const [optimisticCount, setOptimisticCount] = useOptimistic(count);

  async function formAction(formData) {
    const type = formData.get('type');
    if (type === 'ADD') {
      setOptimisticCount(c => c + 1);
    } else {
      setOptimisticCount(c => Math.max(0, c - 1));
    }
    return dispatchAction(formData);
  }

  return (
    <form action={formAction} className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span className="stepper">
          <span className="pending">{isPending && '🌀'}</span>
          <span className="qty">{optimisticCount}</span>
          <span className="buttons">
            <button type="submit" name="type" value="ADD">▲</button>
            <button type="submit" name="type" value="REMOVE">▼</button>
          </span>
        </span>
      </div>
      <hr />
      <Total quantity={count} isPending={isPending} />
    </form>
  );
}

async function updateCartAction(prevCount, formData) {
  const type = formData.get('type');
  switch (type) {
    case 'ADD': {
      return await addToCart(prevCount);
    }
    case 'REMOVE': {
      return await removeFromCart(prevCount);
    }
  }
  return prevCount;
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return count + 1;
}

export async function removeFromCart(count) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.max(0, count - 1);
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stepper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty {
  min-width: 20px;
  text-align: center;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.buttons button {
  padding: 0 8px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
}

.pending {
  width: 20px;
  text-align: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}
```

</Sandpack>

في هذا المثال، عندما ينقر المستخدم على أسهم عدّاد الكمية، يرسل الزر النموذج، فيستدعي `useActionState` الدالة `updateCartAction` مع بيانات النموذج. ويستخدم المثال `useOptimistic` لعرض الكمية الجديدة فورًا بينما يؤكد الخادم (server) التحديث.

#### عرض أخطاء التحقق والحفاظ على قيم النموذج {/*displaying-validation-errors-and-preserving-form-values*/}

أرجِع أخطاء التحقق والقيم المُرسَلة من الـ Action لعرض الخطأ دون مسح الحقول المتأثرة. جرّب إرسال اسم أقل من ثلاثة أحرف:

<Sandpack>

```js src/App.js active
import { useActionState } from 'react';
import { updateName } from './api.js';

const initialState = {
  error: null,
  submitted: null,
};

export default function UpdateName() {
  const [state, submitAction, isPending] = useActionState(
    updateName,
    initialState
  );

  return (
    <form action={submitAction}>
      <label>
        Name:{' '}
        <input
          name="name"
          defaultValue={state.submitted?.get('name') ?? ''}
          disabled={isPending}
        />
      </label>
      <button type="submit" disabled={isPending}>Save</button>
      {state.error && <p>{state.error}</p>}
    </form>
  );
}
```

```js src/api.js
export async function updateName(previousState, formData) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  const name = formData.get('name');
  if (typeof name !== 'string' || name.trim().length < 3) {
    return {
      error: 'Name must be at least three characters long',
      submitted: formData,
    };
  }
  return {
    error: null,
    submitted: null,
  };
}
```

</Sandpack>

عندما يفشل التحقق، تُرجع `updateName` خطأً مع `FormData` المُرسَلة. ويستخدم الـ component الاسم المُرسَل بوصفه `defaultValue` الجديدة للحقل، فتحافظ عليه إعادة الضبط التلقائية للنموذج في React. وعندما ينجح التحقق، تكون `submitted` مساوية لـ `null`، فتمسح إعادة الضبط التلقائية الحقل.

<RSC>

يشغّل المثال أعلاه `updateName` في المتصفح. ولعرض الخطأ والحفاظ على الاسم المُرسَل قبل تحميل JavaScript، اجعل `updateName` [Server Function](/reference/rsc/server-functions). وواصل تمرير `submitAction` إلى الـ prop `action` للنموذج. عندها يستطيع React عرض القيمة التي تُرجعها الـ Server Function قبل اكتمال الـ hydration. راجع [الحفاظ على قيم النموذج قبل تحميل JavaScript](/reference/react-dom/components/form#preserving-form-values-before-javascript-loads) لمعرفة الإعداد. وفي الصفحات ذات المحتوى الديناميكي، يمكنك أيضًا استخدام المعامل (parameter) الاختياري [`permalink`](#parameters) للتحسين التدريجي.

</RSC>

---

### التعامل مع الأخطاء {/*handling-errors*/}

هناك طريقتان للتعامل مع الأخطاء في `useActionState`.

بالنسبة إلى الأخطاء المعروفة، مثل أخطاء التحقق "الكمية غير متوفرة" القادمة من الـ backend، يمكنك إرجاعها ضمن حالة (state) `reducerAction` وعرضها في الواجهة.

أما الأخطاء غير المعروفة، مثل `undefined is not a function`، فيمكنك رمي خطأ. وسيلغي React كل الـ Actions التي في قائمة الانتظار (queue) ويعرض أقرب [Error Boundary](/reference/react/Component#catching-rendering-errors-with-an-error-boundary) عن طريق إعادة رمي الخطأ من الـ Hook `useActionState`.

<Sandpack>

```js src/App.js
import {useActionState, startTransition} from 'react';
import {ErrorBoundary} from 'react-error-boundary';
import {addToCart} from './api';
import Total from './Total';

function Checkout() {
  const [state, dispatchAction, isPending] = useActionState(
    async (prevState, quantity) => {
      const result = await addToCart(prevState.count, quantity);
      if (result.error) {
        // Return the error from the API as state
        return {...prevState, error: `Could not add quantity ${quantity}: ${result.error}`};
      }

      if (!isPending) {
        // Clear the error state for the first dispatch.
        return {count: result.count, error: null};
      }

      // Return the new count, and any errors that happened.
      return {count: result.count, error: prevState.error};


    },
    {
      count: 0,
      error: null,
    }
  );

  function handleAdd(quantity) {
    startTransition(() => {
      dispatchAction(quantity);
    });
  }

  return (
    <div className="checkout">
      <h2>Checkout</h2>
      <div className="row">
        <span>Eras Tour Tickets</span>
        <span>
          {isPending && '🌀 '}Qty: {state.count}
        </span>
      </div>
      <div className="buttons">
        <button onClick={() => handleAdd(1)}>Add 1</button>
        <button onClick={() => handleAdd(10)}>Add 10</button>
        <button onClick={() => handleAdd(NaN)}>Add NaN</button>
      </div>
      {state.error && <div className="error">{state.error}</div>}
      <hr />
      <Total quantity={state.count} isPending={isPending} />
    </div>
  );
}



export default function App() {
  return (
    <ErrorBoundary
      fallbackRender={({resetErrorBoundary}) => (
        <div className="checkout">
          <h2>Something went wrong</h2>
          <p>The action could not be completed.</p>
          <button onClick={resetErrorBoundary}>Try again</button>
        </div>
      )}>
      <Checkout />
    </ErrorBoundary>
  );
}
```

```js src/Total.js
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
});

export default function Total({quantity, isPending}) {
  return (
    <div className="row total">
      <span>Total</span>
      <span>
        {isPending ? '🌀 Updating...' : formatter.format(quantity * 9999)}
      </span>
    </div>
  );
}
```

```js src/api.js hidden
export async function addToCart(count, quantity) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  if (quantity > 5) {
    return {error: 'Quantity not available'};
  } else if (isNaN(quantity)) {
    throw new Error('Quantity must be a number');
  }
  return {count: count + quantity};
}
```

```css
.checkout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: system-ui;
}

.checkout h2 {
  margin: 0 0 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total {
  font-weight: bold;
}

hr {
  width: 100%;
  border: none;
  border-top: 1px solid #ccc;
  margin: 4px 0;
}

button {
  padding: 8px 16px;
  cursor: pointer;
}

.buttons {
  display: flex;
  gap: 8px;
}

.error {
  color: red;
  font-size: 14px;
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

في هذا المثال، يحاكي "Add 10" الـ API الذي يُرجع خطأ تحقق، تخزّنه `updateCartAction` في الحالة وتعرضه في موضعه. أما "Add NaN" فينتج عددًا غير صالح، فترمي `updateCartAction` خطأً ينتشر عبر `useActionState` إلى `ErrorBoundary` ويعرض واجهة لإعادة الضبط.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### العلامة `isPending` لا تُحدَّث {/*ispending-not-updating*/}

إذا كنت تستدعي `dispatchAction` يدويًا (لا عبر Action prop)، فتأكد من تغليف الاستدعاء بـ[`startTransition`](/reference/react/startTransition):

```js
import { useActionState, startTransition } from 'react';

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAction, null);

  function handleClick() {
    // ✅ Correct: wrap in startTransition
    startTransition(() => {
      dispatchAction();
    });
  }

  // ...
}
```

وعندما تُمرَّر `dispatchAction` إلى Action prop، يغلّفها React تلقائيًا بـ Transition.

---

### الـ Action الخاص بي لا يستطيع قراءة بيانات النموذج {/*action-cannot-read-form-data*/}

عند استخدام `useActionState`، تستقبل `reducerAction` وسيطًا (argument) إضافيًا في موضع الوسيط الأول، وهو الحالة (state) السابقة أو الابتدائية. ولذلك تكون بيانات النموذج المُرسَلة وسيطها الثاني لا الأول.

```js {2,7}
// Without useActionState
function action(formData) {
  const name = formData.get('name');
}

// With useActionState
function action(prevState, formData) {
  const name = formData.get('name');
}
```

---

### يجري تخطّي الـ actions الخاصة بي {/*actions-skipped*/}

إذا استدعيت `dispatchAction` عدة مرات ولم يعمل بعضها، فقد يكون السبب أن استدعاءً سابقًا لـ `dispatchAction` رمى خطأً.

عندما ترمي `reducerAction` خطأً، يتخطى React كل استدعاءات `dispatchAction` التي في قائمة الانتظار (queue) بعدها.

وللتعامل مع ذلك، التقط الأخطاء داخل `reducerAction` وأرجِع حالة (state) خطأ بدلًا من رميه:

```js
async function myReducerAction(prevState, data) {
  try {
    const result = await submitData(data);
    return { success: true, data: result };
  } catch (error) {
    // ✅ Return error state instead of throwing
    return { success: false, error: error.message };
  }
}
```

---

### لا يُعاد ضبط حالتي {/*reset-state*/}

لا يوفّر `useActionState` دالة (function) مدمجة لإعادة الضبط. ولإعادة ضبط الحالة (state)، يمكنك تصميم `reducerAction` بحيث تتعامل مع إشارة إعادة الضبط:

```js
const initialState = { name: '', error: null };

async function formAction(prevState, payload) {
  // Handle reset
  if (payload === null) {
    return initialState;
  }
  // Normal action logic
  const result = await submitData(payload);
  return result;
}

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(formAction, initialState);

  function handleReset() {
    startTransition(() => {
      dispatchAction(null); // Pass null to trigger reset
    });
  }

  // ...
}
```

وبدلًا من ذلك، يمكنك إضافة الـ prop `key` إلى الـ component الذي يستخدم `useActionState` لإجباره على عمل remount بحالة جديدة، أو استخدام الـ prop `action` في `<form>`، فهو يعيد الضبط تلقائيًا بعد الإرسال.

---

### تظهر لي رسالة خطأ: "An async function with useActionState was called outside of a transition." {/*async-function-outside-transition*/}

من الأخطاء الشائعة نسيان استدعاء `dispatchAction` من داخل Transition:

<ConsoleBlockMulti>

<ConsoleLogLine level="error">

An async function with useActionState was called outside of a transition. This is likely not what you intended (for example, isPending will not update correctly). Either call the returned function inside startTransition, or pass it to an `action` or `formAction` prop.

</ConsoleLogLine>

</ConsoleBlockMulti>

يحدث هذا الخطأ لأن `dispatchAction` يجب أن تعمل داخل Transition:

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  function handleClick() {
    // ❌ Wrong: calling dispatchAction outside a Transition
    dispatchAction();
  }

  // ...
}
```

ولإصلاحه، غلّف الاستدعاء بـ[`startTransition`](/reference/react/startTransition):

```js
import { useActionState, startTransition } from 'react';

function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  function handleClick() {
    // ✅ Correct: wrap in startTransition
    startTransition(() => {
      dispatchAction();
    });
  }

  // ...
}
```

أو مرّر `dispatchAction` إلى Action prop، فيكون استدعاؤها داخل Transition:

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAsyncAction, null);

  // ✅ Correct: action prop wraps in a Transition for you
  return <Button action={dispatchAction}>...</Button>;
}
```

---

### تظهر لي رسالة خطأ: "Cannot update action state while rendering" {/*cannot-update-during-render*/}

لا يمكنك استدعاء `dispatchAction` أثناء الـ render:

<ConsoleBlock level="error">

Cannot update action state while rendering.

</ConsoleBlock>

يسبّب هذا حلقة لا نهائية، لأن استدعاء `dispatchAction` يجدول تحديثًا للحالة (state)، فيؤدي إلى re-render، فيستدعي `dispatchAction` مرة أخرى.

```js
function MyComponent() {
  const [state, dispatchAction, isPending] = useActionState(myAction, null);

  // ❌ Wrong: calling dispatchAction during render
  dispatchAction();

  // ...
}
```

ولإصلاح ذلك، لا تستدعِ `dispatchAction` إلا استجابةً لأحداث (event) المستخدم (مثل إرسال النماذج أو النقر على الأزرار).
