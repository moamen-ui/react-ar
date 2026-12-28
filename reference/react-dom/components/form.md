---
title: "<form>"
---

<Intro>

يتيح لك [مكوّن `<form>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) إنشاء عناصر تحكم تفاعلية لإرسال المعلومات.

```js
<form action={search}>
    <input name="query" />
    <button type="submit">Search</button>
</form>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<form>` {/*form*/}

لإنشاء عناصر تحكم تفاعلية لإرسال المعلومات، صيّر [مكوّن `<form>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form).

```js
<form action={search}>
    <input name="query" />
    <button type="submit">Search</button>
</form>
```

[شاهد مزيدًا من الأمثلة أدناه.](#usage)

#### الخصائص {/*props*/}

يدعم `<form>` جميع [خصائص العناصر الشائعة (props).](/reference/react-dom/components/common#common-props)

* [`action`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#action): سلسلة نصية تحتوي على عنوان URL، أو دالة. إذا مررت عنوان URL، فسيتصرف النموذج مثل نموذج HTML القياسي. وإذا مررت دالة، فهي التي تعالج الإرسال. راجع [التعامل مع إرسال النموذج باستخدام الخاصية action](#handle-form-submission-with-an-action-prop).
  * إذا مررت دالة إلى `action`، فسينفّذها React داخل [انتقال (Transition)](/reference/react/useTransition) وفق [نمط خاصية Action](/reference/react/useTransition#exposing-action-props-from-components).
  * يمكن أن تكون الدالة غير متزامنة. يستدعيها React بوسيط واحد يحتوي على [بيانات النموذج](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المرسَل.
  * الخاصية `formAction` على `<button>` أو `<input type="submit">` أو `<input type="image">` تتجاوز هذا `action`.
* [`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method): سلسلة نصية تحدد طريقة HTTP المستخدمة عندما يكون `action` عنوان URL. والقيمة الافتراضية `get`.
* `onSubmit`: دالة [معالج حدث `Event`](/reference/react-dom/components/common#react-event-object). تعمل عند إرسال النموذج. راجع [التعامل مع إرسال النموذج باستخدام معالج حدث](#handle-form-submission-with-an-event-handler).

#### محاذير {/*caveats*/}

* إذا مررت دالة إلى `action` أو `formAction`، فستكون طريقة HTTP هي `POST` بغض النظر عن قيمة الخاصية `method`.
* إذا مررت دالة إلى `action` أو `formAction`، فسيعيد React ضبط جميع عناصر الحقول [غير المتحكَّم بها](/reference/react-dom/components/input#reading-the-input-values-when-submitting-a-form) بعد نجاح الـ Action. راجع [الحفاظ على قيم النموذج بعد Action](#preserve-form-values-after-an-action).

---

## الاستخدام {/*usage*/}

### التعامل مع إرسال النموذج باستخدام معالج حدث {/*handle-form-submission-with-an-event-handler*/}

مرر دالة إلى معالج الحدث `onSubmit` لتنفيذ شيفرة عند إرسال النموذج. افتراضيًا يرسل المتصفح بيانات النموذج إلى عنوان URL الحالي ويحدّث الصفحة. واستدعاء [`e.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) في معالج الحدث يتجاوز هذا السلوك.

وإذا مررت دالة إلى `action` أيضًا، فسينفّذها React بعد `onSubmit` ما لم يستدعِ `onSubmit` الدالة `e.preventDefault()`.

<Sandpack>

```js src/App.js
export default function Search() {
  function handleSubmit(e) {
    // Prevent the browser from reloading the page
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const query = formData.get('query');
    alert(`You searched for '${query}'`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="query" />
      <button type="submit">Search</button>
    </form>
  );
}
```

</Sandpack>

<Note>

يعمل `onSubmit` في كل إصدارات React ويمنحك وصولًا مباشرًا إلى [حدث الإرسال](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event). ابتداءً من React 19، أصبحت [الخاصية `action`](#handle-form-submission-with-an-action-prop) هي الواجهة المفضلة لإرسال النماذج. ومع `action`، ينفّذ React الإرسال داخل [انتقال (Transition)](/reference/react/useTransition) ويدير حالة الانتظار والتزامن بين عدة عمليات إرسال. ويمكنك أيضًا استخدام التحديثات المتفائلة وحدود الأخطاء (Error Boundaries) و[دوال الخادم](/reference/rsc/server-functions).

</Note>

---

### التعامل مع إرسال النموذج باستخدام الخاصية action {/*handle-form-submission-with-an-action-prop*/}

مرر دالة إلى الخاصية `action` لتنفيذها عند إرسال النموذج. يستدعي React الدالة بكائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) يحتوي على قيم كل حقل إدخال له السمة `name`. ويمكن أن تكون حقول الإدخال لديك [غير متحكَّم بها](/reference/react-dom/components/input#reading-the-input-values-when-submitting-a-form). فلا تحتاج إلى أزواج `value`/`onChange` ولا إلى معالج `onSubmit` ولا إلى `e.preventDefault()`.

عندما تمرر دالة إلى `action`، فإن React:

* ينفّذ الدالة داخل [انتقال (Transition)](/reference/react/useTransition).
* يتيح حالة الانتظار للمكوّنات الأبناء عبر [`useFormStatus`](/reference/react-dom/hooks/useFormStatus).
* ينشر أي أخطاء إلى أقرب حدّ خطأ (Error Boundary).
* يعيد ضبط الحقول غير المتحكَّم بها في النموذج عندما تنجح الدالة. وللاحتفاظ بقيمها، راجع [الحفاظ على قيم النموذج بعد Action](#preserve-form-values-after-an-action).

وإذا عالجت الإرسال يدويًا، فيمكنك [طلب سلوك إعادة الضبط نفسه باستخدام `requestFormReset`](/reference/react-dom/requestFormReset#requesting-a-reset-in-a-custom-form-action).

ولأن الـ Action ينفَّذ داخل انتقال، يمكنك أيضًا استخدام [`useActionState`](/reference/react/useActionState) لإدارة حالة النموذج و[`useOptimistic`](/reference/react/useOptimistic) لواجهة مستخدم متفائلة. أما بالنسبة إلى [دوال الخادم](/reference/rsc/server-functions) والتحسين التدريجي، فراجع [التعامل مع إرسال النموذج باستخدام دالة خادم](#handle-form-submission-with-a-server-function).

<Sandpack>

```js src/App.js
export default function Search() {
  function search(formData) {
    const query = formData.get('query');
    alert(`You searched for '${query}'`);
  }
  return (
    <form action={search}>
      <input name="query" />
      <button type="submit">Search</button>
    </form>
  );
}
```

</Sandpack>

---

### التعامل مع إرسال النموذج باستخدام دالة خادم {/*handle-form-submission-with-a-server-function*/}

يمكن للخاصية `action` في `<form>` أن تشغّل دالة خادم (دالة معلَّمة بـ [`'use server'`](/reference/rsc/use-server)) عندما يرسل المستخدم النموذج. ويمكن للمستخدمين إرسال ذلك النموذج قبل تحميل JavaScript أو عندما تكون JavaScript معطّلة. وهذا يطابق سلوك النماذج عندما تمرر عنوان URL إلى `action`.

يستدعي React دالة الخادم بكائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) الخاص بالنموذج، ويتضمن كل حقل إدخال له السمة `name`. ولتمرير بيانات إضافية، مثل معرّف قادم من الخصائص (props)، راجع [تمرير بيانات إضافية إلى Action](#passing-extra-data-to-an-action).

```jsx
import { addComment } from './actions.js';

function CommentForm() {
  return (
    <form action={addComment}>
      <textarea name="comment" />
      <button type="submit">Comment</button>
    </form>
  );
}
```

```js
// actions.js
'use server';

export async function addComment(formData) {
  const comment = formData.get('comment');
  // ...
}
```

<DeepDive>

#### تمرير بيانات إضافية إلى Action {/*passing-extra-data-to-an-action*/}

يستقبل الـ Action كائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المرسَل. ولتضمين بيانات لم يُدخلها المستخدم، مثل معرّف قادم من الخصائص، استخدم أحد هذه الأساليب:

* **الحقول المخفية** تضيف القيمة إلى `FormData`. تظهر القيمة في HTML، ويُرجع `formData.get` سلسلة نصية. ويمكن للمستخدمين إرسال النموذج قبل تحميل JavaScript.
* **الربط باستخدام `bind`** يمرر القيمة وسيطًا إلى دالة الخادم، قبل `formData`. يحتفظ الوسيط بنوعه، فيبقى الرقم رقمًا. ويجب أن يكون [قابلًا للتسلسل](/reference/rsc/use-server#serializable-parameters-and-return-values). ويمكن للمستخدمين إرسال النموذج قبل تحميل JavaScript.
* **دالة داخل المكوّن** تقرأ الخصائص والحالة مباشرةً. تعمل بعد تحميل JavaScript، ثم تستدعي دالة خادم بتلك القيم.

يرسل العميل قيم الحقول المخفية والوسائط المربوطة. تحقق على الخادم من أن المستخدم المسجَّل دخوله مسموح له بتنفيذ الـ Action. راجع [اعتبارات الأمان](/reference/rsc/use-server#security).

#### الحقول المخفية {/*passing-extra-data-hidden-fields*/}

في مكوّن خادم، صيّر `<input type="hidden">` له `name` و`value`. وسيضمّن React تلك القيمة في `FormData` المُمرَّر إلى الـ Action.

```jsx
// Server Component
import { updateCart } from './lib.js';

function AddToCart({ productId }) {
  async function addToCart(formData) {
    'use server';
    await updateCart(formData.get('productId'));
  }
  return (
    <form action={addToCart}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

يضمّن React قيمتي `name` و`value` لزر الإرسال في `FormData` عندما يرسل ذلك الزر النموذج.

#### الربط باستخدام `bind` {/*passing-extra-data-bind*/}

في مكوّن خادم، استدعِ [`bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) على دالة الخادم ومرر الدالة المربوطة إلى `action`. مرر `null` وسيطًا أول إلى `bind`. وكل وسيط بعد `null` يأتي قبل الوسيط `formData` الذي يمرره React عند إرسال النموذج.

```jsx
// Server Component
import { updateCart } from './lib.js';

function AddToCart({ productId }) {
  async function addToCart(productId, formData) {
    'use server';
    await updateCart(productId);
  }
  const addProductToCart = addToCart.bind(null, productId);
  return (
    <form action={addProductToCart}>
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

عند إرسال النموذج، يستدعي React الدالة `addProductToCart(formData)`، التي تستدعي بدورها `addToCart(productId, formData)`.

وإذا استخدمت أيضًا [`useActionState`](/reference/react/useActionState)، فستستقبل دالة الخادم `productId` ثم `previousState` ثم `formData` بهذا الترتيب. عرّف تلك الدالة في ملف منفصل واربطها من مكوّن العميل.

#### دالة داخل المكوّن {/*passing-extra-data-function*/}

عرّف الدالة المُمرَّرة إلى `action` في مكوّن العميل لتتمكن من قراءة خصائص المكوّن أو حالته. تمرر تلك الدالة هذه القيم إلى دالة خادم.

```jsx
// AddToCart.js
'use client';

import { updateCart } from './actions.js';

function AddToCart({ productId }) {
  async function addToCart(formData) {
    await updateCart(productId, formData);
  }
  return (
    <form action={addToCart}>
      <button type="submit">Add to Cart</button>
    </form>
  );
}
```

```js
// actions.js
'use server';

export async function updateCart(productId, formData) {
  // ...
}
```

ولأن `addToCart` تعمل في المتصفح، يجب أن تُحمَّل شيفرة JavaScript الخاصة بالمكوّن قبل أن يصبح إرسال النموذج ممكنًا.

</DeepDive>

---

### عرض حالة الانتظار أثناء إرسال النموذج {/*display-a-pending-state-during-form-submission*/}

لعرض حالة انتظار أثناء إرسال النموذج، يمكنك استدعاء الخطّاف (Hook) [`useFormStatus`](/reference/react-dom/hooks/useFormStatus) في مكوّن مصيَّر داخل `<form>` وقراءة الخاصية `pending` التي يُرجعها.

هنا نستخدم الخاصية `pending` للإشارة إلى أن النموذج قيد الإرسال.

<Sandpack>

```js src/App.js
import { useFormStatus } from 'react-dom';
import { submitForm } from './actions.js';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

function Form({ action }) {
  return (
    <form action={action}>
      <Submit />
    </form>
  );
}

export default function App() {
  return <Form action={submitForm} />;
}
```

```js src/actions.js hidden
export async function submitForm(formData) {
  await new Promise((res) => setTimeout(res, 1000));
}
```

</Sandpack>

لمعرفة المزيد عن الخطّاف `useFormStatus`، راجع [وثائق المرجع](/reference/react-dom/hooks/useFormStatus).

---

### تحديث بيانات النموذج تحديثًا متفائلًا {/*optimistically-updating-form-data*/}

يوفّر الخطّاف [`useOptimistic`](/reference/react/useOptimistic) طريقة لتحديث واجهة المستخدم تحديثًا متفائلًا قبل اكتمال عملية في الخلفية، مثل طلب شبكة. وفي سياق النماذج، تساعد هذه التقنية على جعل التطبيقات أكثر استجابة. فعندما يرسل المستخدم نموذجًا، بدلًا من انتظار استجابة الخادم لإظهار التغييرات، تُحدَّث الواجهة فورًا بالنتيجة المتوقعة.

فمثلًا، عندما يكتب المستخدم رسالة في النموذج وينقر الزر "Send"، يتيح الخطّاف `useOptimistic` ظهور الرسالة فورًا في القائمة مع تسمية "Sending..."، حتى قبل أن تُرسل الرسالة فعليًا إلى الخادم. يعطي هذا الأسلوب "المتفائل" انطباعًا بالسرعة والاستجابة. ثم يحاول النموذج إرسال الرسالة فعليًا في الخلفية. وبمجرد أن يؤكد الخادم استلام الرسالة، تُزال تسمية "Sending...".

<Sandpack>

```js src/App.js
import { startTransition, useOptimistic, useState, useRef } from 'react';
import { deliverMessage } from './actions.js';

function Thread({ messages, sendMessage }) {
  const formRef = useRef(null);
  async function formAction(formData) {
    addOptimisticMessage(formData.get('message'));
    formRef.current.reset();
    await sendMessage(formData);
  }
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMessage) => [
      ...state,
      {
        text: newMessage,
        sending: true
      }
    ]
  );

  return (
    <>
      {optimisticMessages.map((message, index) => (
        <div key={index}>
          {message.text}
          {!!message.sending && <small> (Sending...)</small>}
        </div>
      ))}
      <form action={formAction} ref={formRef}>
        <input type="text" name="message" placeholder="Hello!" />
        <button type="submit">Send</button>
      </form>
    </>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    { text: 'Hello there!', sending: false, key: 1 }
  ]);
  async function sendMessage(formData) {
    const sentMessage = await deliverMessage(formData.get('message'));
    startTransition(() => {
      setMessages((messages) => [...messages, { text: sentMessage }]);
    });
  }
  return <Thread messages={messages} sendMessage={sendMessage} />;
}
```

```js src/actions.js
export async function deliverMessage(message) {
  // Simulate a message delivery delay
  await new Promise((res) => setTimeout(res, 1000));
  return message;
}
```

</Sandpack>

لمعرفة المزيد عن الخطّاف `useOptimistic`، راجع [وثائق المرجع](/reference/react/useOptimistic).

---

### التعامل مع أخطاء إرسال النموذج {/*handling-form-submission-errors*/}

للتعامل مع الأخطاء التي ترميها دالة مُمرَّرة إلى الخاصية `action` في `<form>`، غلّف النموذج بـ [حدّ خطأ (Error Boundary)](/reference/react/Component#catching-rendering-errors-with-an-error-boundary). يعرض React المحتوى البديل (fallback) للحدّ عندما ترمي الدالة خطأً.

<Sandpack>

```js src/App.js
import { ErrorBoundary } from 'react-error-boundary';

export default function Search() {
  function search() {
    throw new Error('search error');
  }
  return (
    <ErrorBoundary
      fallback={<p>There was an error while submitting the form</p>}
    >
      <form action={search}>
        <input name="query" />
        <button type="submit">Search</button>
      </form>
    </ErrorBoundary>
  );
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "react-error-boundary": "4.0.3"
  },
  "main": "/index.js"
}
```

</Sandpack>

#### التعامل مع أخطاء إرسال النموذج قبل تحميل JavaScript {/*display-a-form-submission-error-without-javascript*/}

يتطلب عرض رسالة خطأ إرسال النموذج قبل تحميل حزمة JavaScript، من أجل التحسين التدريجي، ما يلي:

1. أن يُصيَّر `<form>` بواسطة [مكوّن عميل](/reference/rsc/use-client)
1. أن تكون الدالة المُمرَّرة إلى الخاصية `action` في `<form>` [دالة خادم](/reference/rsc/server-functions)
1. أن يُستخدم الخطّاف [`useActionState`](/reference/react/useActionState) لعرض رسالة الخطأ

عرّف دالة الخادم في ملف منفصل مع التوجيه (directive) [`'use server'`](/reference/rsc/use-server). تستقبل الحالة السابقة ثم `FormData` المرسَل:

```js
// actions.js
'use server';

import { signUpNewUser } from './api.js';

export async function signup(previousState, formData) {
  const email = formData.get('email');
  try {
    await signUpNewUser(email);
    return null;
  } catch (error) {
    return error.message;
  }
}
```

في مكوّن عميل، مرر دالة الخادم إلى `useActionState`. ومرر الـ Action المُرجَع إلى الخاصية `action` للنموذج وصيّر الحالة المُرجَعة:

```js
// Signup.js
'use client';

import { useActionState } from 'react';
import { signup } from './actions.js';

export default function Signup() {
  const [message, signupAction] = useActionState(signup, null);
  return (
    <form action={signupAction}>
      <label htmlFor="email">Email: </label>
      <input name="email" id="email" placeholder="react@example.com" />
      <button>Sign up</button>
      {message && <p>{message}</p>}
    </form>
  );
}
```

وإذا أُرسل النموذج قبل تحميل JavaScript، فسيضمّن React رسالة الخطأ التي أرجعتها دالة الخادم في الاستجابة المصيَّرة على الخادم.

---

### الحفاظ على قيم النموذج بعد Action {/*preserve-form-values-after-an-action*/}

عندما تكتمل دالة مُمرَّرة إلى `action` أو `formAction` دون أن ترمي خطأً، يعيد React ضبط [الحقول غير المتحكَّم بها](/reference/react-dom/components/input#reading-the-input-values-when-submitting-a-form) في النموذج. وقد ترغب في الاحتفاظ بالقيم المرسَلة بعد حفظ التعديلات، أو عندما يُرجع الـ Action [خطأ تحقق](/reference/react/useActionState#displaying-validation-errors-and-preserving-form-values).

للحفاظ على تلك القيم، يمكنك تخزينها باستخدام [`useState`](/reference/react/useState) وتمريرها إلى [`defaultValue`](/reference/react-dom/components/input#providing-an-initial-value-for-an-input) لكل حقل. حدّث الحالة عندما ينتهي الـ Action. يطبّق React القيم الافتراضية المحدَّثة قبل إعادة ضبط النموذج، فتحتفظ الحقول بتلك القيم.

جرّب تغيير العنوان والنقر على **Save**. في هذا المثال، يعرض [`useFormStatus`](/reference/react-dom/hooks/useFormStatus) "Saving..." أثناء طلب محاكى مدته ثانية واحدة. ثم تحدّث `setTitle` العنوان المحفوظ وتُبقيه في حقل الإدخال.

<Sandpack>

```js src/App.js
import { startTransition, useState } from 'react';
import SaveButton from './SaveButton.js';

export default function EditForm() {
  const [title, setTitle] = useState('My draft');

  async function saveAction(formData) {
    await new Promise((res) => setTimeout(res, 1000));
    startTransition(() => {
      setTitle(formData.get('title'));
    });
  }

  return (
    <form action={saveAction}>
      <input name="title" defaultValue={title} />
      <SaveButton />
      <p>Saved title: {title}</p>
    </form>
  );
}
```

```js src/SaveButton.js hidden
import { useFormStatus } from 'react-dom';

export default function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save'}
    </button>
  );
}
```

</Sandpack>

يحتاج استدعاء `setTitle` [بعد `await`](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition) إلى استدعاء [`startTransition`](/reference/react/startTransition) آخر لتعليمه على أنه تحديث انتقال.

ويمكن لـ `saveAction` أيضًا استدعاء [دالة خادم](/reference/rsc/server-functions) وتخزين قيمتها المُرجَعة:

```js
// actions.js
'use server';

import { saveTitle } from './api.js';

export async function submitTitle(formData) {
  const title = formData.get('title');
  await saveTitle(title);
  return title;
}
```

أضف [`'use client'`](/reference/rsc/use-client) في أعلى ملف المكوّن، واستورد `submitTitle`، واستبدل `saveAction`. ويبقى باقي النموذج كما هو:

```js
import { submitTitle } from './actions.js';

async function saveAction(formData) {
  const savedTitle = await submitTitle(formData);
  startTransition(() => {
    setTitle(savedTitle);
  });
}
```

#### الحفاظ على قيم النموذج قبل تحميل JavaScript {/*preserving-form-values-before-javascript-loads*/}

مع [`useActionState`](/reference/react/useActionState)، يستطيع React عرض القيمة التي تُرجعها [دالة خادم](/reference/rsc/server-functions) قبل اكتمال الترطيب (hydration). ويمكن للنموذج استخدام تلك القيم قيمًا افتراضية جديدة. وفي [مكوّن عميل](/reference/rsc/use-client)، يستقبل `useActionState` دالة الخادم ويُرجع Action للخاصية `action` في النموذج.

راجع [التعامل مع أخطاء إرسال النموذج قبل تحميل JavaScript](#display-a-form-submission-error-without-javascript) للاطلاع على السلوك نفسه مع الأخطاء.

تستقبل دالة الخادم الحالة السابقة ثم `FormData` المرسَل. وفي هذا المثال، تحفظ `updateTitle` العنوان وتُرجع `{ title }` الذي يصبح الحالة الجديدة. وتمرير `state.title` إلى `defaultValue` يحافظ على العنوان المحفوظ بعد إعادة الضبط:

```js
// actions.js
'use server';

import { saveTitle } from './api.js';

export async function updateTitle(previousState, formData) {
  const title = formData.get('title');
  await saveTitle(title);
  return { title };
}
```

```js
// EditForm.js
'use client';

import { useActionState } from 'react';
import { updateTitle } from './actions.js';

export default function EditForm() {
  const [state, updateTitleAction, isPending] = useActionState(updateTitle, {
    title: 'My draft',
  });

  return (
    <form action={updateTitleAction}>
      <input name="title" defaultValue={state.title} />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

<DeepDive>

#### طرق أخرى للتحكم في إعادة ضبط النموذج {/*other-ways-to-control-form-resets*/}

تحتفظ الأمثلة أعلاه بكل قيمة مرسَلة عن طريق تخزينها قبل إعادة الضبط. ويمكنك أيضًا اختيار القيم التي تبقى، أو وقت تنفيذ إعادة الضبط:

* **احتفظ بالقيم فقط عند فشل التحقق.** أرجع شكل الحالة نفسه من كل عملية إرسال. عند فشل التحقق، ضمّن `FormData` المرسَل واقرأ كل حقل بـ `state.submitted?.get('title') ?? ''`. وعند نجاح التحقق، اضبط ذلك `FormData` على `null` لتمسح إعادة الضبط تلك الحقول. يعرض [`useActionState`](/reference/react/useActionState#displaying-validation-errors-and-preserving-form-values) هذا النمط.

* **تجاوز إعادة الضبط باستخدام `onSubmit`.** عالج الإرسال في `onSubmit`، واستدعِ `e.preventDefault()`، ونفّذ الـ Action داخل [`startTransition`](/reference/react/useTransition). ولأن `action` الخاص بالنموذج لا يعمل، لا يعيد React ضبط النموذج.

* **أعد الضبط في لحظة محددة.** استدعِ الدالة [`reset()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/reset) الخاصة بعنصر النموذج لإعادة ضبط الحقول غير المتحكَّم بها إلى قيمها الافتراضية فورًا. ولجدولة إعادة ضبط ضمن Action أو انتقال، استدعِ [`requestFormReset`](/reference/react-dom/requestFormReset) من `react-dom` بدلًا من ذلك.

* **أعد ضبط النموذج وحالة المكوّن معًا.** غيّر [`key`](/learn/preserving-and-resetting-state#resetting-a-form-with-a-key) للمكوّن الذي يصيّر النموذج. يعيد React إنشاء المكوّن وDOM الخاص به، فيُعاد ضبط الحقول وأي حالة محلية.

</DeepDive>

---

### التعامل مع أنواع إرسال متعددة {/*handling-multiple-submission-types*/}

يمكن أن يحتوي النموذج على أكثر من زر إرسال، يشغّل كل منها Action مختلفًا. الزر الذي ليس له `formAction` يشغّل `action` الخاص بالنموذج؛ والزر الذي له `formAction` يشغّل الـ Action الخاص به بدلًا من ذلك. فمثلًا، ينشر النموذج أدناه مقالًا افتراضيًا، لكن زر **Save draft** فيه يخزّن المحتوى الحالي دون نشره. ويستخدم [`useActionState`](/reference/react/useActionState) للحفاظ على المسودة المحفوظة:

<Sandpack>

```js src/App.js
import { useActionState } from 'react';

export default function ArticleForm() {
  // Preserve the saved draft after submission
  const [formState, dispatchFormState] = useActionState((state, payload) => {
    const content = payload.data.get('content');
    switch (payload.type) {
      case 'save':
        alert(`Your draft of '${content}' was saved!`);
        return payload.data;
      case 'publish':
        alert(`'${content}' was published!`);
        return new FormData();
      default:
        return state;
    }
  }, new FormData());

  function publish(formData) {
    dispatchFormState({
      type: 'publish',
      data: formData,
    });
  }

  function save(formData) {
    dispatchFormState({
      type: 'save',
      data: formData,
    });
  }

  return (
    <form action={publish}>
      <textarea
        name="content"
        rows={4}
        cols={40}
        defaultValue={formState?.get('content') || ''}
      />
      <br />
      <button type="submit" name="button" value="submit">Publish</button>
      <button formAction={save}>Save draft</button>
    </form>
  );
}
```

</Sandpack>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### حقول النموذج تُمسح بعد الإرسال {/*my-form-fields-are-cleared-after-submission*/}

عندما تنجح دالة مُمرَّرة إلى `action` أو `formAction`، يعيد React ضبط الحقول غير المتحكَّم بها في النموذج إلى قيمها الافتراضية. فتصبح الحقول النصية التي ليس لها `defaultValue` فارغة. وإرجاع خطأ تحقق بدلًا من رمي خطأ يطلق إعادة الضبط هذه أيضًا.

للاحتفاظ بقيمة مرسَلة، خزّنها في الحالة ومررها إلى `defaultValue` للحقل. راجع [الحفاظ على قيم النموذج بعد Action](#preserve-form-values-after-an-action) للاطلاع على أمثلة، أو [الحفاظ على القيم عند فشل التحقق](/reference/react/useActionState#displaying-validation-errors-and-preserving-form-values).
