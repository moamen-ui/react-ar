---
title: useFormStatus
---

<Intro>

`useFormStatus` خطّاف (Hook) يمنحك معلومات الحالة الخاصة بآخر عملية إرسال لنموذج.

```js
const { pending, data, method, action } = useFormStatus();
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useFormStatus()` {/*use-form-status*/}

يوفّر الخطّاف `useFormStatus` معلومات الحالة الخاصة بآخر عملية إرسال لنموذج.

```js {5},[[1, 6, "status.pending"]]
import { useFormStatus } from "react-dom";
import action from './actions';

function Submit() {
  const status = useFormStatus();
  return <button disabled={status.pending}>Submit</button>
}

export default function App() {
  return (
    <form action={action}>
      <Submit />
    </form>
  );
}
```

للحصول على معلومات الحالة، يجب تصيير المكوّن `Submit` داخل `<form>`. يُرجع الخطّاف معلومات مثل الخاصية <CodeStep step={1}>`pending`</CodeStep> التي تخبرك ما إذا كان النموذج قيد الإرسال حاليًا.

في المثال أعلاه، يستخدم `Submit` هذه المعلومات لتعطيل الضغط على `<button>` أثناء إرسال النموذج.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يقبل `useFormStatus` أي معاملات.

#### القيمة المُرجعة {/*returns*/}

كائن `status` بالخصائص التالية:

* `pending`: قيمة منطقية (boolean). تكون `true` أثناء إرسال `<form>` الأب لإجراء (Action) أو [تشغيله لانتقال (Transition) من `onSubmit`](#display-a-pending-state-with-an-onsubmit-handler). وإلا فتكون `false`.

* `data`: كائن يطبّق [واجهة `FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) ويحتوي على البيانات التي يرسلها `<form>` الأب. إذا لم تكن هناك عملية إرسال نشطة أو لم يوجد `<form>` أب، فستكون قيمتها `null`.

* `method`: قيمة نصية تكون إما `'get'` أو `'post'`. وتمثّل ما إذا كان `<form>` الأب يُرسل باستخدام [طريقة HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) من نوع `GET` أو `POST`. افتراضيًا يستخدم `<form>` الطريقة `GET`، ويمكن تحديد الطريقة عبر الخاصية [`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method).

[//]: # (Link to `<form>` documentation. "Read more on the `action` prop on `<form>`.")
* `action`: مرجع إلى الدالة الممرَّرة إلى الخاصية `action` في `<form>` الأب. إذا لم يوجد `<form>` أب، فستكون قيمة الخاصية `null`. وإذا قُدّمت قيمة URI إلى الخاصية `action`، أو لم تُحدَّد الخاصية `action` أصلًا، فستكون قيمة `status.action` هي `null`.

#### محاذير {/*caveats*/}

* يجب استدعاء الخطّاف `useFormStatus` من مكوّن مُصيَّر داخل `<form>`.
* لن يُرجع `useFormStatus` سوى معلومات الحالة الخاصة بـ `<form>` أب. ولن يُرجع معلومات الحالة لأي `<form>` مُصيَّر في المكوّن نفسه أو في المكوّنات الابنة.

---

## الاستخدام {/*usage*/}

### عرض حالة الانتظار باستخدام الخاصية `action` {/*display-a-pending-state-during-form-submission*/}
لعرض حالة الانتظار أثناء إرسال نموذج، يمكنك استدعاء الخطّاف `useFormStatus` في مكوّن مُصيَّر داخل `<form>` وقراءة الخاصية `pending` المُرجعة.

هنا نستخدم الخاصية `pending` للإشارة إلى أن النموذج قيد الإرسال.

<Sandpack>

```js src/App.js
import { useFormStatus } from "react-dom";
import { submitForm } from "./actions.js";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Submitting..." : "Submit"}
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
export async function submitForm(query) {
    await new Promise((res) => setTimeout(res, 1000));
}
```
</Sandpack>

---

### عرض حالة الانتظار باستخدام معالج `onSubmit` {/*display-a-pending-state-with-an-onsubmit-handler*/}

إذا كنت تحتاج إلى معالجة إرسال النموذج في معالج الحدث `onSubmit` بدلًا من تمرير دالة إلى [الخاصية `<form action>`](/reference/react-dom/components/form#handle-form-submission-with-an-action-prop)، فاستدعِ [`event.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) و[ابدأ انتقالًا (Transition)](/reference/react/startTransition) في معالج الحدث نفسه. عندها يمكن لمكوّن داخل النموذج استخدام `useFormStatus` لقراءة حالة الانتظار أثناء تشغيل الإجراء (Action).

<Sandpack>

```js src/App.js
import { startTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { submitForm } from './submitForm.js';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type='submit' disabled={pending}>
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

function Form({ submitAction }) {
  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      await submitAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name='query' />
      <SubmitButton />
    </form>
  );
}

export default function App() {
  async function submitAction(formData) {
    await submitForm(formData);
  }

  return <Form submitAction={submitAction} />;
}
```

```js src/submitForm.js hidden
export async function submitForm(formData) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
```

</Sandpack>

وخلافًا للدالة الممرَّرة إلى الخاصية `<form action>`، فإن معالجة الإرسال بهذه الطريقة [لا تعيد ضبط النموذج تلقائيًا](/reference/react-dom/components/form#other-ways-to-control-form-resets).


<Pitfall>

##### لن يُرجع `useFormStatus` معلومات الحالة لـ `<form>` مُصيَّر في المكوّن نفسه. {/*useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component*/}

يُرجع الخطّاف `useFormStatus` معلومات الحالة الخاصة بـ `<form>` أب فقط، ولا يُرجعها لأي `<form>` مُصيَّر في المكوّن نفسه الذي يستدعي الخطّاف، ولا في المكوّنات الابنة.

```js
function Form() {
  // 🚩 `pending` will never be true
  // useFormStatus does not track the form rendered in this component
  const { pending } = useFormStatus();
  return <form action={submit}></form>;
}
```

بدلًا من ذلك، استدعِ `useFormStatus` من داخل مكوّن موجود داخل `<form>`.

```js
function Submit() {
  // ✅ `pending` will be derived from the form that wraps the Submit component
  const { pending } = useFormStatus();
  return <button disabled={pending}>...</button>;
}

function Form() {
  // This is the <form> `useFormStatus` tracks
  return (
    <form action={submit}>
      <Submit />
    </form>
  );
}
```

</Pitfall>

### قراءة بيانات النموذج المُرسَلة {/*read-form-data-being-submitted*/}

يمكنك استخدام الخاصية `data` في معلومات الحالة المُرجعة من `useFormStatus` لعرض البيانات التي يرسلها المستخدم.

هنا لدينا نموذج يمكن للمستخدمين من خلاله طلب اسم مستخدم. يمكننا استخدام `useFormStatus` لعرض رسالة حالة مؤقتة تؤكد اسم المستخدم الذي طلبوه.

<Sandpack>

```js src/UsernameForm.js active
import {useState, useMemo, useRef} from 'react';
import {useFormStatus} from 'react-dom';

export default function UsernameForm() {
  const {pending, data} = useFormStatus();

  return (
    <div>
      <h3>Request a Username: </h3>
      <input type="text" name="username" disabled={pending}/>
      <button type="submit" disabled={pending}>
        Submit
      </button>
      <br />
      <p>{data ? `Requesting ${data?.get("username")}...`: ''}</p>
    </div>
  );
}
```

```js src/App.js
import UsernameForm from './UsernameForm';
import { submitForm } from "./actions.js";
import {useRef} from 'react';

export default function App() {
  const ref = useRef(null);
  return (
    <form ref={ref} action={async (formData) => {
      await submitForm(formData);
      ref.current.reset();
    }}>
      <UsernameForm />
    </form>
  );
}
```

```js src/actions.js hidden
export async function submitForm(query) {
    await new Promise((res) => setTimeout(res, 2000));
}
```

```css
p {
    height: 14px;
    padding: 0;
    margin: 2px 0 0 0 ;
    font-size: 14px
}

button {
    margin-left: 2px;
}

```

</Sandpack>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### القيمة `status.pending` لا تكون `true` أبدًا {/*pending-is-never-true*/}

لن يُرجع `useFormStatus` سوى معلومات الحالة الخاصة بـ `<form>` أب.

إذا لم يكن المكوّن الذي يستدعي `useFormStatus` متداخلًا داخل `<form>`، فستُرجع `status.pending` دائمًا القيمة `false`. تحقق من أن `useFormStatus` يُستدعى في مكوّن هو ابن لعنصر `<form>`.

لن يتتبع `useFormStatus` حالة `<form>` مُصيَّر في المكوّن نفسه. راجع [المأزق (Pitfall)](#useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component) للمزيد من التفاصيل.
