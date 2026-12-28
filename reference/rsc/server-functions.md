---
title: دوال الخادم (Server Functions)
---

<RSC>

دوال الخادم مخصصة للاستخدام في [مكوّنات خادم React](/reference/rsc/server-components).

**ملاحظة:** حتى سبتمبر 2024، كنا نسمّي جميع دوال الخادم "Server Actions". إذا مُرّرت دالة خادم إلى خاصية action، أو استُدعيت من داخل إجراء (action)، فهي Server Action، لكن ليست كل دوال الخادم من نوع Server Actions. وقد حُدّثت التسمية في هذا التوثيق لتعكس أن دوال الخادم يمكن استخدامها لأغراض متعددة.

</RSC>

<Intro>

تتيح دوال الخادم لمكوّنات العميل استدعاء دوال غير متزامنة تُنفَّذ على الخادم.

</Intro>

<InlineToc />

<Note>

#### كيف أبني دعمًا لدوال الخادم؟ {/*how-do-i-build-support-for-server-functions*/}

دوال الخادم في React 19 مستقرة ولن تنكسر بين الإصدارات الفرعية، لكن الواجهات البرمجية الداخلية المستخدمة لتنفيذها في أداة تحزيم أو إطار عمل يدعم مكوّنات خادم React لا تتبع semver، وقد تنكسر بين الإصدارات الفرعية في React 19.x.

لدعم دوال الخادم بصفتك أداة تحزيم أو إطار عمل، نوصي بتثبيت إصدار محدد من React، أو باستخدام إصدار Canary. وسنواصل العمل مع أدوات التحزيم وأطر العمل لتحقيق استقرار الواجهات البرمجية المستخدمة في تنفيذ دوال الخادم في المستقبل.

</Note>

عندما تُعرَّف دالة خادم بالتوجيه (directive) [`"use server"`](/reference/rsc/use-server)، ينشئ إطار العمل تلقائيًا مرجعًا (reference) إلى دالة الخادم، ويمرره إلى مكوّن العميل. وعند استدعاء هذه الدالة على العميل، يرسل React طلبًا إلى الخادم لتنفيذ الدالة، ثم يُرجع النتيجة.

يمكن إنشاء دوال الخادم في مكوّنات الخادم وتمريرها خصائص (props) إلى مكوّنات العميل، أو يمكن استيرادها واستخدامها في مكوّنات العميل.

## الاستخدام {/*usage*/}

### إنشاء دالة خادم في مكوّن خادم {/*creating-a-server-function-from-a-server-component*/}

يمكن لمكوّنات الخادم تعريف دوال الخادم بالتوجيه `"use server"`:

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

عندما يصيّر React مكوّن الخادم `EmptyNote`، ينشئ مرجعًا إلى الدالة `createNoteAction`، ويمرر هذا المرجع إلى مكوّن العميل `Button`. وعند النقر على الزر، يرسل React طلبًا إلى الخادم لتنفيذ الدالة `createNoteAction` باستخدام المرجع المقدَّم:

```js {5}
"use client";

export default function Button({onClick}) {
  console.log(onClick);
  // {$$typeof: Symbol.for("react.server.reference"), $$id: 'createNoteAction'}
  return <button onClick={() => onClick()}>Create Empty Note</button>;
}
```

لمزيد من التفاصيل، راجع توثيق [`"use server"`](/reference/rsc/use-server).

### استيراد دالة خادم إلى مكوّن عميل {/*importing-server-functions-from-client-components*/}

يمكن لمكوّنات العميل استيراد دوال الخادم من الملفات التي تستخدم التوجيه `"use server"`:

```js [[1, 4, "createNote"]]
// actions.js
"use server";

export async function createNote() {
  await db.notes.create();
}
```

عندما تبني أداة التحزيم مكوّن العميل `EmptyNote`، تنشئ مرجعًا إلى الدالة `createNote` داخل الحزمة. وعند النقر على `button`، يرسل React طلبًا إلى الخادم لتنفيذ الدالة `createNote` باستخدام المرجع المقدَّم:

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

### استدعاء دالة خادم من إجراء (Action) {/*server-functions-with-actions*/}

يمكن استدعاء دوال الخادم من الإجراءات (Actions) على العميل:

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

يتيح لك هذا الوصول إلى الحالة `isPending` لدالة الخادم عبر تغليفها في إجراء على العميل.

لمزيد من التفاصيل، راجع توثيق [استدعاء دالة خادم خارج `<form>`](/reference/rsc/use-server#calling-a-server-function-outside-of-form).

### تمرير دالة خادم إلى الخاصية `action` في `<form>` {/*using-server-functions-with-form-actions*/}

تعمل دوال الخادم مع ميزات النماذج الجديدة في React 19.

مرّر دالة خادم إلى الخاصية `action` في `<form>` لإرسال النموذج إلى الخادم. يمرر React الكائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المُرسَل إلى دالة الخادم وسيطًا أول:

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

عندما تنجح دالة الخادم الممرَّرة إلى الخاصية `action` في `<form>`، يعيد React تلقائيًا ضبط الحقول غير المتحكَّم بها في النموذج. ويمكن للمستخدمين إرسال النموذج قبل تحميل حزمة JavaScript الخاصة به. استخدم `useActionState` للوصول إلى حالة الانتظار الخاصة بالإجراء وآخر قيمة أرجعها.

لمزيد من التفاصيل، راجع توثيق [دوال الخادم في النماذج](/reference/rsc/use-server#server-functions-in-forms).

### استدعاء دالة خادم باستخدام `useActionState` {/*server-functions-with-use-action-state*/}

استدعِ دالة خادم باستخدام `useActionState` للوصول إلى حالة الانتظار الخاصة بالإجراء وآخر قيمة أرجعها. تستقبل دالة الخادم الحالة السابقة وسيطًا أول، والكائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المُرسَل وسيطًا ثانيًا. وتصبح القيمة التي تُرجعها هي الحالة التالية:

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

عندما تكون الدالة الممرَّرة إلى `useActionState` دالة خادم، يمكن للمستخدمين إرسال النموذج قبل اكتمال الترطيب (hydration). ويمكن لـ React عرض القيمة التي أرجعتها دالة الخادم قبل تحميل JavaScript.

لمزيد من التفاصيل، راجع توثيق [`useActionState`](/reference/react/useActionState).

للاحتفاظ بالقيم المُرسَلة، أو للتحكم في وقت إعادة ضبط النموذج، راجع [الحفاظ على قيم النموذج بعد إجراء](/reference/react-dom/components/form#preserve-form-values-after-an-action).

### دعم التحسين التدريجي باستخدام `useActionState` {/*progressive-enhancement-with-useactionstate*/}

تدعم دوال الخادم أيضًا التحسين التدريجي (progressive enhancement) عبر الوسيط الثالث في `useActionState`.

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

إذا مرّرت <CodeStep step={2}>`permalink`</CodeStep> إلى `useActionState`، ينتقل المتصفح إلى ذلك العنوان عند إرسال النموذج قبل تحميل حزمة JavaScript. وفي الصفحة الوجهة، صيّر مكوّن النموذج نفسه مع دالة الخادم نفسها و`permalink` نفسه، ليتمكن React من تمرير الحالة المُرجَعة إليه.

لمزيد من التفاصيل، راجع توثيق [`useActionState`](/reference/react/useActionState).
