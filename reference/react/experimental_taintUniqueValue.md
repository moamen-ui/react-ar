---
title: experimental_taintUniqueValue
version: experimental
---

<Experimental>

**هذا الـ API تجريبي (experimental) وغير متاح بعد في إصدار مستقر من React.**

يمكنك تجربته بترقية الـ packages الخاصة بـ React إلى أحدث إصدار تجريبي:

- `react@experimental`
- `react-dom@experimental`
- `eslint-plugin-react-hooks@experimental`

قد تحتوي الإصدارات التجريبية من React على أخطاء. لا تستخدمها في بيئة الإنتاج.

هذا الـ API متاح فقط داخل [React Server Components](/reference/rsc/use-client).

</Experimental>


<Intro>

تتيح لك `taintUniqueValue` منع تمرير القيم الفريدة، مثل كلمات المرور أو المفاتيح أو الرموز (tokens)، إلى الـ Client Components.

```js
taintUniqueValue(errMessage, lifetime, value)
```

لمنع تمرير كائن (object) يحتوي على بيانات حساسة، راجع [`taintObjectReference`](/reference/react/experimental_taintObjectReference).

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `taintUniqueValue(message, lifetime, value)` {/*taintuniquevalue*/}

استدعِ `taintUniqueValue` مع كلمة مرور أو رمز أو مفتاح أو قيمة تجزئة (hash) لتسجّلها لدى React على أنها شيء لا يُسمح بتمريره إلى العميل (client) كما هو:

```js
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass secret keys to the client.',
  process,
  process.env.SECRET_KEY
);
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `message`: الرسالة التي تريد عرضها إذا مُرِّرت `value` إلى الـ Client Component. تُعرض هذه الرسالة ضمن الخطأ الذي يُرمى عند تمرير `value` إلى الـ Client Component.

* `lifetime`: أي كائن (object) يحدد المدة التي تبقى فيها `value` موسومة بالتلوّث (tainted). يُمنع إرسال `value` إلى أي Client Component ما دام هذا الكائن موجودًا. فمثلًا، تمرير `globalThis` يحجب القيمة طوال عمر التطبيق. وعادةً ما يكون `lifetime` كائنًا تحتوي خصائصه (property) على `value`.

* `value`: سلسلة نصية (string) أو bigint أو TypedArray. يجب أن تكون `value` تسلسلًا فريدًا من المحارف أو البايتات ذا إنتروبيا (entropy) عالية، مثل رمز تشفيري (cryptographic token) أو مفتاح خاص أو قيمة تجزئة أو كلمة مرور طويلة. سيُمنع إرسال `value` إلى أي Client Component.

#### القيمة المُرجعة {/*returns*/}

تُرجع `experimental_taintUniqueValue` القيمة `undefined`.

#### محاذير {/*caveats*/}

* قد يؤدي اشتقاق قيم جديدة من قيم موسومة بالتلوّث إلى إضعاف الحماية. فالقيم الجديدة الناتجة عن تحويل القيمة الموسومة إلى أحرف كبيرة، أو دمج سلاسل (string) موسومة في سلسلة أكبر، أو تحويلها إلى base64، أو اقتطاع جزء منها، أو غير ذلك من التحويلات المشابهة، لا تكون موسومة ما لم تستدعِ `taintUniqueValue` صراحةً على هذه القيم الجديدة.
* لا تستخدم `taintUniqueValue` لحماية القيم ذات الإنتروبيا المنخفضة مثل أرقام PIN أو أرقام الهواتف. فإذا كانت أي قيمة في الطلب (request) خاضعة لتحكم مهاجم، فيمكنه استنتاج القيمة الموسومة بتعداد جميع القيم الممكنة للسر.

---

## الاستخدام {/*usage*/}

### منع تمرير رمز إلى الـ Client Components {/*prevent-a-token-from-being-passed-to-client-components*/}

لضمان ألا تُمرَّر المعلومات الحساسة، مثل كلمات المرور أو رموز الجلسات أو غيرها من القيم الفريدة، إلى الـ Client Components عن غير قصد، توفّر الدالة `taintUniqueValue` طبقة حماية. فعندما تكون القيمة موسومة، تؤدي أي محاولة لتمريرها إلى الـ Client Component إلى خطأ.

يحدد الوسيط `lifetime` المدة التي تبقى فيها القيمة موسومة. وللقيم التي ينبغي أن تبقى موسومة إلى أجل غير محدد، يمكن استخدام كائنات (object) مثل [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis) أو `process` وسيطًا (argument) لـ `lifetime`. فعمر هذه الكائنات يمتد طوال مدة تشغيل تطبيقك.

```js
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass a user password to the client.',
  globalThis,
  process.env.SECRET_KEY
);
```

إذا كان عمر القيمة الموسومة مرتبطًا بكائن، فينبغي أن يكون `lifetime` هو الكائن الذي يحتوي القيمة. وهذا يضمن بقاء القيمة الموسومة محمية طوال عمر الكائن الذي يحتويها.

```js
import {experimental_taintUniqueValue} from 'react';

export async function getUser(id) {
  const user = await db`SELECT * FROM users WHERE id = ${id}`;
  experimental_taintUniqueValue(
    'Do not pass a user session token to the client.',
    user,
    user.session.token
  );
  return user;
}
```

في هذا المثال، يُستخدم الكائن `user` وسيطًا لـ `lifetime`. وإذا خُزّن هذا الكائن في الـ cache العام أو أمكن الوصول إليه من طلب (request) آخر، يبقى رمز الجلسة موسومًا.

<Pitfall>

**لا تعتمد على الوسم وحده لتحقيق الأمان.** فوسم القيمة لا يحجب كل القيم المشتقة الممكنة. فمثلًا، إنشاء قيمة جديدة بتحويل سلسلة (string) موسومة إلى أحرف كبيرة لن يجعل القيمة الجديدة موسومة.


```js
import {experimental_taintUniqueValue} from 'react';

const password = 'correct horse battery staple';

experimental_taintUniqueValue(
  'Do not pass the password to the client.',
  globalThis,
  password
);

const uppercasePassword = password.toUpperCase() // `uppercasePassword` is not tainted
```

في هذا المثال، الثابت `password` موسوم. ثم يُستخدم `password` لإنشاء قيمة جديدة `uppercasePassword` باستدعاء `toUpperCase` عليه. القيمة الجديدة `uppercasePassword` ليست موسومة.

وهناك طرق مشابهة لاشتقاق قيم جديدة من قيم موسومة، مثل دمجها في سلسلة أكبر أو تحويلها إلى base64 أو إرجاع جزء منها، وكلها تنتج قيمًا غير موسومة.

يحمي الوسم فقط من الأخطاء البسيطة، كتمرير القيم السرية إلى العميل (client) صراحةً. أما الأخطاء في استدعاء `taintUniqueValue`، مثل استخدام مخزن عام خارج React دون كائن `lifetime` المناسب، فقد تجعل القيمة الموسومة تفقد وسمها. الوسم طبقة حماية واحدة؛ والتطبيق الآمن يعتمد على طبقات حماية متعددة، وAPIs مصممة جيدًا، وأنماط عزل.

</Pitfall>

<DeepDive>

#### استخدام `server-only` و`taintUniqueValue` لمنع تسريب الأسرار {/*using-server-only-and-taintuniquevalue-to-prevent-leaking-secrets*/}

إذا كنت تشغّل بيئة Server Components تصل إلى مفاتيح خاصة أو كلمات مرور، مثل كلمات مرور قواعد البيانات، فعليك الحرص على ألا تُمرَّر إلى الـ Client Component.

```js
export async function Dashboard(props) {
  // DO NOT DO THIS
  return <Overview password={process.env.API_PASSWORD} />;
}
```

```js
"use client";

import {useEffect} from '...'

export async function Overview({ password }) {
  useEffect(() => {
    const headers = { Authorization: password };
    fetch(url, { headers }).then(...);
  }, [password]);
  ...
}
```

سيسرّب هذا المثال رمز الـ API السري إلى العميل (client). وإذا أمكن استخدام رمز الـ API هذا للوصول إلى بيانات لا ينبغي لهذا المستخدم الوصول إليها، فقد يؤدي ذلك إلى تسرّب للبيانات.

[comment]: <> (TODO: Link to `server-only` docs once they are written)

والأفضل أن تُعزل أسرار كهذه في ملف مساعد واحد لا تستطيع استيراده سوى أدوات البيانات الموثوقة على الخادم (server). ويمكن أيضًا تمييز هذا الملف بـ [`server-only`](https://www.npmjs.com/package/server-only) لضمان ألا يُستورد على العميل.

```js
import "server-only";

export function fetchAPI(url) {
  const headers = { Authorization: process.env.API_PASSWORD };
  return fetch(url, { headers });
}
```

أحيانًا تقع أخطاء أثناء إعادة الهيكلة (refactoring)، وقد لا يعرف جميع زملائك بهذا الأمر.
وللحماية من وقوع هذه الأخطاء لاحقًا، يمكننا وسم كلمة المرور الفعلية «بالتلوّث»:

```js
import "server-only";
import {experimental_taintUniqueValue} from 'react';

experimental_taintUniqueValue(
  'Do not pass the API token password to the client. ' +
    'Instead do all fetches on the server.'
  process,
  process.env.API_PASSWORD
);
```

الآن، كلما حاول أي شخص تمرير كلمة المرور هذه إلى الـ Client Component، أو إرسالها إلى الـ Client Component عبر Server Function، سيُرمى خطأ بالرسالة التي حددتها عند استدعاء `taintUniqueValue`.

</DeepDive>

---
