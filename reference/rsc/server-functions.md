---
title: Server Functions
---

<RSC>

الـ Server Functions مخصصة للاستخدام في [الـ Server Components في React](/reference/rsc/server-components).

**ملاحظة:** حتى سبتمبر 2024، كنا نسمّي جميع الـ Server Functions "Server Actions". إذا مُرِّر Server Function إلى prop من نوع action، أو استُدعي من داخل Action، فهو Server Action، لكن ليست كل الـ Server Functions من نوع Server Actions. وقد حُدّثت التسمية في هذا التوثيق لتعكس أن الـ Server Functions يمكن استخدامها لأغراض متعددة.

</RSC>

<Intro>

تتيح الـ Server Functions للـ Client Components استدعاء دوال (function) غير متزامنة (async) تُنفَّذ على الخادم (server).

</Intro>

<InlineToc />

<Note>

#### كيف أبني دعمًا للـ Server Functions؟ {/*how-do-i-build-support-for-server-functions*/}

الـ Server Functions في React 19 مستقرة ولن تنكسر بين الإصدارات الفرعية، لكن الـ APIs الداخلية المستخدمة لتنفيذها في bundler أو إطار عمل (framework) يدعم الـ Server Components لا تتبع semver، وقد تنكسر بين الإصدارات الفرعية في React 19.x.

لدعم الـ Server Functions بصفتك bundler أو إطار عمل، نوصي بتثبيت إصدار محدد من React، أو باستخدام إصدار Canary. وسنواصل العمل مع الـ bundlers وأطر العمل لتحقيق استقرار الـ APIs المستخدمة في تنفيذ الـ Server Functions في المستقبل.

</Note>

عندما يُعرَّف Server Function بالـ directive [`"use server"`](/reference/rsc/use-server)، ينشئ إطار العمل تلقائيًا مرجعًا (reference) إلى الـ Server Function، ويمرره إلى الـ Client Component. وعند استدعاء هذه الدالة (function) على العميل (client)، يرسل React طلبًا (request) إلى الخادم (server) لتنفيذ الدالة، ثم يُرجع النتيجة.

يمكن إنشاء الـ Server Functions في الـ Server Components وتمريرها كـ props إلى الـ Client Components، أو يمكن استيرادها واستخدامها في الـ Client Components.

## الاستخدام {/*usage*/}

### إنشاء Server Function في Server Component {/*creating-a-server-function-from-a-server-component*/}

يمكن للـ Server Components تعريف الـ Server Functions بالـ directive `"use server"`:

```js [[2, 7, "'use server'"], [1, 5, "createNoteAction"], [1, 12, "createNoteAction"]]
// Server Component
import Button from './Button';

function EmptyNote() {
  async function createNoteAction() {
    // Server Function
    'use server';

    await db.notes.create();
  }

  return <Button onClick={createNoteAction} />;
}
```

عندما يعمل React render للـ Server Component `EmptyNote`، ينشئ مرجعًا إلى الدالة `createNoteAction`، ويمرر هذا المرجع إلى الـ Client Component `Button`. وعند النقر على الزر، يرسل React طلبًا (request) إلى الخادم (server) لتنفيذ الدالة `createNoteAction` باستخدام المرجع المقدَّم:

```js {5}
"use client";

export default function Button({onClick}) {
  console.log(onClick);
  // {$$typeof: Symbol.for("react.server.reference"), $$id: 'createNoteAction'}
  return <button onClick={() => onClick()}>Create Empty Note</button>;
}
```

لمزيد من التفاصيل، راجع توثيق [`"use server"`](/reference/rsc/use-server).

### استيراد Server Function إلى Client Component {/*importing-server-functions-from-client-components*/}

يمكن للـ Client Components استيراد الـ Server Functions من الملفات التي تستخدم الـ directive `"use server"`:

```js [[1, 4, "createNote"]]
// actions.js
"use server";

export async function createNote() {
  await db.notes.create();
}
```

عندما يبني الـ bundler الـ Client Component `EmptyNote`، ينشئ مرجعًا إلى الدالة `createNote` داخل الـ bundle. وعند النقر على `button`، يرسل React طلبًا (request) إلى الخادم (server) لتنفيذ الدالة `createNote` باستخدام المرجع المقدَّم:

```js [[1, 4, "createNote"], [1, 7, "createNote"], [1, 9, "createNote"]]
// EmptyNote.js
"use client";

import {createNote} from './actions';

function EmptyNote() {
  console.log(createNote);
  // {$$typeof: Symbol.for("react.server.reference"), $$id: 'createNote'}
  return <button onClick={() => createNote()}>Create Empty Note</button>;
}
```

لمزيد من التفاصيل، راجع توثيق [`"use server"`](/reference/rsc/use-server).

### استدعاء Server Function من Action {/*server-functions-with-actions*/}

يمكن استدعاء الـ Server Functions من الـ Actions على العميل (client):

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(name) {
  if (!name) {
    return {error: 'Name is required'};
  }
  await db.users.updateName(name);
  return {error: null};
}
```

```js [[1, 5, "updateName"], [1, 15, "updateName"], [2, 13, "submitAction"], [2, 28, "submitAction"]]
// UpdateName.js
"use client";

import {useState, useTransition} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [name, setName] = useState('');
  const [error, setError] = useState(null);

  const [isPending, startTransition] = useTransition();

  function submitAction() {
    startTransition(async () => {
      const {error} = await updateName(name);
      // State updates after await aren't automatically marked as Transitions,
      // so wrap them in another startTransition.
      startTransition(() => {
        setError(error);
        if (!error) {
          setName('');
        }
      });
    });
  }

  return (
    <form action={submitAction}>
      <input
        type="text"
        name="name"
        value={name}
        onChange={event => setName(event.target.value)}
        disabled={isPending}
      />
      {error && <span>Failed: {error}</span>}
    </form>
  );
}
```

يتيح لك هذا الوصول إلى الحالة `isPending` للـ Server Function عبر تغليفه في Action على العميل.

لمزيد من التفاصيل، راجع توثيق [استدعاء Server Function خارج `<form>`](/reference/rsc/use-server#calling-a-server-function-outside-of-form).

### تمرير Server Function إلى الـ prop `action` في `<form>` {/*using-server-functions-with-form-actions*/}

تعمل الـ Server Functions مع ميزات النماذج الجديدة في React 19.

مرّر Server Function إلى الـ prop `action` في `<form>` لإرسال النموذج إلى الخادم (server). يمرر React الكائن (object) [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المُرسَل إلى الـ Server Function وسيطًا (argument) أول:

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(formData) {
  const name = formData.get('name');
  if (typeof name !== 'string' || !name) {
    throw new Error('Name is required');
  }
  await db.users.updateName(name);
}
```

```js [[1, 4, "updateName"], [1, 8, "updateName"]]
// UpdateName.js
"use client";

import {updateName} from './actions';

function UpdateName() {
  return (
    <form action={updateName}>
      <input type="text" name="name" />
    </form>
  );
}
```

عندما ينجح الـ Server Function الممرَّر إلى الـ prop `action` في `<form>`، يعيد React تلقائيًا ضبط الحقول غير المتحكَّم بها (uncontrolled) في النموذج. ويمكن للمستخدمين إرسال النموذج قبل تحميل الـ bundle الخاص بـ JavaScript. استخدم `useActionState` للوصول إلى حالة (state) الانتظار الخاصة بالـ Action وآخر قيمة أرجعها.

لمزيد من التفاصيل، راجع توثيق [الـ Server Functions في النماذج](/reference/rsc/use-server#server-functions-in-forms).

### استدعاء Server Function باستخدام `useActionState` {/*server-functions-with-use-action-state*/}

استدعِ Server Function باستخدام `useActionState` للوصول إلى حالة الانتظار الخاصة بالـ Action وآخر قيمة أرجعها. يستقبل الـ Server Function الحالة (state) السابقة وسيطًا (argument) أول، والكائن (object) [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المُرسَل وسيطًا ثانيًا. وتصبح القيمة التي يُرجعها هي الحالة التالية:

```js [[1, 4, "updateName"]]
// actions.js
"use server";

export async function updateName(previousState, formData) {
  const name = formData.get('name');
  if (typeof name !== 'string' || !name) {
    return {error: 'Name is required'};
  }
  await db.users.updateName(name);
  return {error: null};
}
```

```js [[1, 5, "updateName"], [1, 8, "updateName"], [2, 8, "submitAction"], [2, 11, "submitAction"]]
// UpdateName.js
"use client";

import {useActionState} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [state, submitAction, isPending] = useActionState(updateName, {error: null});

  return (
    <form action={submitAction}>
      <input type="text" name="name" disabled={isPending} />
      {state.error && <span>Failed: {state.error}</span>}
    </form>
  );
}
```

عندما تكون الدالة (function) الممرَّرة إلى `useActionState` Server Function، يمكن للمستخدمين إرسال النموذج قبل اكتمال الـ hydration. ويمكن لـ React عرض القيمة التي أرجعها الـ Server Function قبل تحميل JavaScript.

لمزيد من التفاصيل، راجع توثيق [`useActionState`](/reference/react/useActionState).

للاحتفاظ بالقيم المُرسَلة، أو للتحكم في وقت إعادة ضبط النموذج، راجع [الحفاظ على قيم النموذج بعد Action](/reference/react-dom/components/form#preserve-form-values-after-an-action).

### دعم التحسين التدريجي باستخدام `useActionState` {/*progressive-enhancement-with-useactionstate*/}

تدعم الـ Server Functions أيضًا التحسين التدريجي (progressive enhancement) عبر الوسيط (argument) الثالث في `useActionState`.

```js [[1, 5, "updateName"], [1, 8, "updateName"], [2, 8, "/name/update"], [3, 8, "submitAction"], [3, 11, "submitAction"]]
// UpdateName.js
"use client";

import {useActionState} from 'react';
import {updateName} from './actions';

function UpdateName() {
  const [, submitAction] = useActionState(updateName, {error: null}, `/name/update`);

  return (
    <form action={submitAction}>
      ...
    </form>
  );
}
```

إذا مرّرت <CodeStep step={2}>`permalink`</CodeStep> إلى `useActionState`، ينتقل المتصفح إلى ذلك العنوان عند إرسال النموذج قبل تحميل الـ bundle الخاص بـ JavaScript. وفي الصفحة الوجهة، اعرض الـ component الخاص بالنموذج نفسه مع الـ Server Function نفسه و`permalink` نفسه، ليتمكن React من تمرير الحالة (state) المُرجَعة إليه.

لمزيد من التفاصيل، راجع توثيق [`useActionState`](/reference/react/useActionState).
