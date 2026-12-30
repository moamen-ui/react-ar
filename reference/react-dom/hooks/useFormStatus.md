---
title: useFormStatus
---

<Intro>

`useFormStatus` هو Hook يمنحك معلومات الحالة الخاصة بآخر عملية إرسال لنموذج.

```js
const { pending, data, method, action } = useFormStatus();
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useFormStatus()` {/*use-form-status*/}

يوفّر الـ Hook `useFormStatus` معلومات الحالة الخاصة بآخر عملية إرسال لنموذج.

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

للحصول على معلومات الحالة، يجب عمل render للـ component `Submit` داخل `<form>`. يُرجع الـ Hook معلومات مثل الخاصية (property) <CodeStep step={1}>`pending`</CodeStep> التي تخبرك ما إذا كان النموذج قيد الإرسال حاليًا.

في المثال أعلاه، يستخدم `Submit` هذه المعلومات لتعطيل الضغط على `<button>` أثناء إرسال النموذج.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يقبل `useFormStatus` أي معاملات (parameter).

#### القيمة المُرجعة {/*returns*/}

كائن (object) `status` بالخصائص (property) التالية:

* `pending`: قيمة منطقية (boolean). تكون `true` أثناء إرسال `<form>` الأب (parent) لـ Action أو [تشغيله لـ Transition من `onSubmit`](#display-a-pending-state-with-an-onsubmit-handler). وإلا فتكون `false`.

* `data`: كائن يطبّق [واجهة (interface) `FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) ويحتوي على البيانات التي يرسلها `<form>` الأب. إذا لم تكن هناك عملية إرسال نشطة أو لم يوجد `<form>` أب، فستكون قيمتها `null`.

* `method`: سلسلة نصية (string) تكون إما `'get'` أو `'post'`. وتمثّل ما إذا كان `<form>` الأب يُرسل باستخدام [طريقة HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) من نوع `GET` أو `POST`. افتراضيًا يستخدم `<form>` الطريقة `GET`، ويمكن تحديد الطريقة عبر الخاصية [`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method).

[//]: # (Link to `<form>` documentation. "Read more on the `action` prop on `<form>`.")
* `action`: مرجع إلى الدالة (function) الممرَّرة إلى الـ prop `action` في `<form>` الأب. إذا لم يوجد `<form>` أب، فستكون قيمة الخاصية `null`. وإذا قُدّمت قيمة URI إلى الـ prop `action`، أو لم يُحدَّد الـ prop `action` أصلًا، فستكون قيمة `status.action` هي `null`.

#### محاذير {/*caveats*/}

* يجب استدعاء الـ Hook `useFormStatus` من component يعمل React render له داخل `<form>`.
* لن يُرجع `useFormStatus` سوى معلومات الحالة الخاصة بـ `<form>` أب (parent). ولن يُرجع معلومات الحالة لأي `<form>` يعمل React render له في الـ component نفسه أو في الـ components الأبناء (child).

---

## الاستخدام {/*usage*/}

### عرض حالة الانتظار باستخدام الـ prop `action` {/*display-a-pending-state-during-form-submission*/}
لعرض حالة الانتظار (state) أثناء إرسال نموذج، يمكنك استدعاء الـ Hook `useFormStatus` في component يعمل React render له داخل `<form>` وقراءة الخاصية `pending` المُرجعة.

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

إذا كنت تحتاج إلى معالجة إرسال النموذج في معالج الحدث `onSubmit` بدلًا من تمرير دالة (function) إلى [الـ prop `<form action>`](/reference/react-dom/components/form#handle-form-submission-with-an-action-prop)، فاستدعِ [`event.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault) و[ابدأ Transition](/reference/react/startTransition) في معالج الحدث (event handler) نفسه. عندها يمكن لـ component داخل النموذج استخدام `useFormStatus` لقراءة حالة الانتظار (state) أثناء تشغيل الـ Action.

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

وخلافًا للدالة الممرَّرة إلى الـ prop `<form action>`، فإن معالجة الإرسال بهذه الطريقة [لا تعيد ضبط النموذج تلقائيًا](/reference/react-dom/components/form#other-ways-to-control-form-resets).


<Pitfall>

##### لن يُرجع `useFormStatus` معلومات الحالة لـ `<form>` يعمل React render له في الـ component نفسه. {/*useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component*/}

يُرجع الـ Hook `useFormStatus` معلومات الحالة الخاصة بـ `<form>` أب (parent) فقط، ولا يُرجعها لأي `<form>` يعمل React render له في الـ component نفسه الذي يستدعي الـ Hook، ولا في الـ components الأبناء (child).

```js
function Form() {
  // 🚩 `pending` will never be true
  // useFormStatus does not track the form rendered in this component
  const { pending } = useFormStatus();
  return <form action={submit}></form>;
}
```

بدلًا من ذلك، استدعِ `useFormStatus` من داخل component موجود داخل `<form>`.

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

لن يُرجع `useFormStatus` سوى معلومات الحالة الخاصة بـ `<form>` أب (parent).

إذا لم يكن الـ component الذي يستدعي `useFormStatus` متداخلًا (nested) داخل `<form>`، فستُرجع `status.pending` دائمًا القيمة `false`. تحقق من أن `useFormStatus` يُستدعى في component هو ابن (child) لعنصر (element) `<form>`.

لن يتتبع `useFormStatus` حالة `<form>` يعمل React render له في الـ component نفسه. راجع [المأزق (Pitfall)](#useformstatus-will-not-return-status-information-for-a-form-rendered-in-the-same-component) للمزيد من التفاصيل.
