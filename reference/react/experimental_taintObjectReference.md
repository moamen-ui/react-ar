---
title: experimental_taintObjectReference
version: experimental
---

<Experimental>

**هذا الـ API تجريبي (experimental) وليس متاحًا بعد في نسخة مستقرة من React.**

يمكنك تجربته بترقية الـ packages الخاصة بـ React إلى أحدث نسخة تجريبية:

- `react@experimental`
- `react-dom@experimental`
- `eslint-plugin-react-hooks@experimental`

قد تحتوي النسخ التجريبية من React على أخطاء. لا تستخدمها في بيئة الإنتاج.

هذا الـ API متاح فقط داخل React Server Components.

</Experimental>


<Intro>

تتيح لك `taintObjectReference` منع تمرير نسخة محددة من كائن (object)، مثل كائن `user`، إلى الـ Client Component.

```js
experimental_taintObjectReference(message, object);
```

لمنع تمرير مفتاح أو تجزئة (hash) أو رمز (token)، راجع [`taintUniqueValue`](/reference/react/experimental_taintUniqueValue).

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `taintObjectReference(message, object)` {/*taintobjectreference*/}

استدعِ `taintObjectReference` مع كائن (object) لتسجيله لدى React على أنه شيء لا يجوز تمريره إلى العميل (client) كما هو:

```js
import {experimental_taintObjectReference} from 'react';

experimental_taintObjectReference(
  'Do not pass ALL environment variables to the client.',
  process.env
);
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `message`: الرسالة التي تريد عرضها إذا مُرّر الكائن (object) إلى الـ Client Component. ستظهر هذه الرسالة ضمن الخطأ الذي يُرمى عند تمرير الكائن إلى الـ Client Component.

* `object`: الكائن المراد وسمه (tainting). يمكن تمرير الدوال (function) ونسخ الأصناف (class) إلى `taintObjectReference` بوصفها `object`. فالدوال والأصناف ممنوعة أصلًا من التمرير إلى الـ Client Components، لكن رسالة الخطأ الافتراضية في React ستُستبدل بما حدّدته في `message`. وعندما تُمرَّر نسخة محددة من مصفوفة محددة النوع (Typed Array) إلى `taintObjectReference` بوصفها `object`، فلن تُوسَم أي نسخ أخرى من هذه المصفوفة.

#### القيمة المُرجعة {/*returns*/}

تُرجع `experimental_taintObjectReference` القيمة `undefined`.

#### محاذير {/*caveats*/}

- إعادة إنشاء كائن (object) موسوم أو نسخه تنتج كائنًا جديدًا غير موسوم قد يحتوي على بيانات حساسة. فمثلًا، إذا كان لديك كائن `user` موسوم، فإن `const userInfo = {name: user.name, ssn: user.ssn}` أو `{...user}` ستنشئ كائنات جديدة غير موسومة. إن `taintObjectReference` تحمي فقط من الأخطاء البسيطة، أي عندما يُمرَّر الكائن إلى الـ Client Component دون تغيير.

<Pitfall>

**لا تعتمد على الوسم وحده لتحقيق الأمان.** فوسم كائن لا يمنع تسرّب كل القيم المشتقة الممكنة. فمثلًا، نسخ كائن موسوم ينتج كائنًا جديدًا غير موسوم. واستخدام بيانات من كائن موسوم (مثل `{secret: taintedObj.secret}`) ينتج قيمة أو كائنًا جديدًا غير موسوم. الوسم طبقة حماية واحدة؛ والتطبيق الآمن تكون له طبقات حماية متعددة، وAPIs مصمَّمة جيدًا، وأنماط عزل.

</Pitfall>

---

## الاستخدام {/*usage*/}

### منع وصول بيانات المستخدم إلى العميل عن غير قصد {/*prevent-user-data-from-unintentionally-reaching-the-client*/}

لا ينبغي أن يقبل الـ Client Component كائنات (object) تحمل بيانات حساسة. والأفضل ألّا تكشف دوال (function) جلب البيانات بيانات لا يحق للمستخدم الحالي الوصول إليها. لكن تحدث أخطاء أحيانًا أثناء إعادة الهيكلة (refactoring). وللحماية من حدوث هذه الأخطاء لاحقًا، يمكننا وسم كائن المستخدم في الـ API الخاص بالبيانات لدينا.

```js
import {experimental_taintObjectReference} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintObjectReference(
    'Do not pass the entire user object to the client. ' +
      'Instead, pick off the specific properties you need for this use case.',
    user,
  );
  return user;
}
```

الآن، كلما حاول أي شخص تمرير هذا الكائن إلى الـ Client Component، سيُرمى خطأ يحمل الرسالة التي مُرّرت.

<DeepDive>

#### الحماية من التسرّب أثناء جلب البيانات {/*protecting-against-leaks-in-data-fetching*/}

إذا كنت تشغّل بيئة Server Components تملك صلاحية الوصول إلى بيانات حساسة، فعليك الحذر من تمرير الكائنات (object) كما هي:

```js
// api.js
export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  return user;
}
```

```js
import { getUser } from 'api.js';
import { InfoCard } from 'components.js';

export async function Profile(props) {
  const user = await getUser(props.userId);
  // DO NOT DO THIS
  return <InfoCard user={user} />;
}
```

```js
// components.js
"use client";

export async function InfoCard({ user }) {
  return <div>{user.name}</div>;
}
```

والأفضل ألّا تكشف `getUser` بيانات لا يحق للمستخدم الحالي الوصول إليها. ولمنع تمرير كائن `user` إلى الـ Client Component لاحقًا، يمكننا وسم كائن المستخدم:


```js
// api.js
import {experimental_taintObjectReference} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintObjectReference(
    'Do not pass the entire user object to the client. ' +
      'Instead, pick off the specific properties you need for this use case.',
    user,
  );
  return user;
}
```

الآن، إذا حاول أي شخص تمرير كائن `user` إلى الـ Client Component، سيُرمى خطأ يحمل الرسالة التي مُرّرت.

</DeepDive>
