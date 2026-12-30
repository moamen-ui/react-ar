---
title: "'use server'"
titleForTitleTag: "الـ directive 'use server'"
---

<RSC>

يُستخدم `'use server'` مع [React Server Components](/reference/rsc/server-components).

</RSC>


<Intro>

يُعلِّم `'use server'` الدوال (function) التي تعمل على جهة الخادم (server) ويمكن استدعاؤها من شيفرة جهة العميل (client).

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `'use server'` {/*use-server*/}

أضف `'use server'` في أعلى متن دالة (function) غير متزامنة (async) لتعليمها على أنها قابلة للاستدعاء من العميل (client). نسمي هذه الدوال [_Server Functions_](/reference/rsc/server-functions).

```js {2}
async function addToCart(data) {
  'use server';
  // ...
}
```

عند استدعاء Server Function في العميل، يُرسَل طلب شبكة (request) إلى الخادم (server) يتضمن نسخة serialized من أي وسائط (argument) مُمرَّرة. وإذا أرجعت الـ Server Function قيمة، فستخضع هذه القيمة لـ serialization وتُرجَع إلى العميل.

بدلًا من تعليم كل دالة على حدة بـ `'use server'`، يمكنك إضافة الـ directive في أعلى الملف لتعليم جميع الصادرات (exports) في ذلك الملف على أنها Server Functions يمكن استخدامها في أي مكان، بما في ذلك استيرادها في شيفرة العميل.

#### محاذير {/*caveats*/}
* يجب أن يكون `'use server'` في بداية الدالة (function) أو الـ module تمامًا، فوق أي شيفرة أخرى بما فيها عبارات الاستيراد (يُسمح بالتعليقات فوق الـ directives). ويجب كتابته بعلامات اقتباس مفردة أو مزدوجة، لا بعلامات الاقتباس المائلة (backticks).
* لا يمكن استخدام `'use server'` إلا في الملفات التي تعمل على جهة الخادم (server). ويمكن تمرير Server Functions الناتجة إلى Client Components عبر الـ props. راجع [الأنواع المدعومة للـ serialization](#serializable-parameters-and-return-values).
* لاستيراد Server Function من [شيفرة العميل (client)](/reference/rsc/use-client)، يجب استخدام الـ directive على مستوى الـ module.
* ولأن استدعاءات الشبكة التي تجري في الخلفية غير متزامنة دائمًا، لا يمكن استخدام `'use server'` إلا مع الدوال غير المتزامنة (async).
* تعامل دائمًا مع وسائط (argument) Server Functions على أنها مدخلات غير موثوقة، وتحقق من الصلاحيات قبل أي تعديل. راجع [اعتبارات الأمان](#security).
* ينبغي استدعاء Server Functions داخل [Transition](/reference/react/useTransition). أما Server Functions المُمرَّرة إلى [`<form action>`](/reference/react-dom/components/form#props) أو [`formAction`](/reference/react-dom/components/input#props) فتُستدعى تلقائيًا داخل Transition.
* صُممت Server Functions للتعديلات التي تحدّث الحالة (state) على جهة الخادم، ولا يُنصح بها لجلب البيانات. وبناءً على ذلك، تعالج أطر العمل (framework) التي تنفّذ Server Functions عادةً action واحدًا في كل مرة، وليست لديها طريقة لحفظ القيمة المُرجعة في الـ cache.

### اعتبارات الأمان {/*security*/}

وسائط (argument) Server Functions يتحكم فيها العميل (client) بالكامل. لذلك، حفاظًا على الأمان، تعامل معها دائمًا على أنها مدخلات غير موثوقة، وتأكد من التحقق من صحة الوسائط وتهريبها (escape) بما يناسب.

في أي Server Function، تأكد من التحقق من أن المستخدم المسجَّل دخوله مسموح له بتنفيذ ذلك الإجراء.

<Wip>

لمنع إرسال بيانات حساسة من Server Function، توجد APIs تجريبية (experimental) لـ taint تمنع تمرير قيم وكائنات (object) فريدة إلى شيفرة العميل.

راجع [experimental_taintUniqueValue](/reference/react/experimental_taintUniqueValue) و[experimental_taintObjectReference](/reference/react/experimental_taintObjectReference).

</Wip>

### الوسائط والقيم المُرجعة الـ serializable {/*serializable-parameters-and-return-values*/}

بما أن شيفرة العميل (client) تستدعي الـ Server Function عبر الشبكة، يجب أن تكون أي وسائط (argument) مُمرَّرة serializable.

هذه هي الأنواع المدعومة لوسائط الـ Server Function:

* القيم الأولية (Primitives)
	* [string](https://developer.mozilla.org/en-US/docs/Glossary/String)
	* [number](https://developer.mozilla.org/en-US/docs/Glossary/Number)
	* [bigint](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
	* [boolean](https://developer.mozilla.org/en-US/docs/Glossary/Boolean)
	* [undefined](https://developer.mozilla.org/en-US/docs/Glossary/Undefined)
	* [null](https://developer.mozilla.org/en-US/docs/Glossary/Null)
	* [symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol)، ويقتصر الدعم على الرموز المسجَّلة في سجل Symbol العام عبر [`Symbol.for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for)
* الكائنات القابلة للتكرار (Iterables) التي تحتوي على قيم serializable
	* [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
	* [Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
	* [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
	* [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
	* [TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray) و[ArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)
* [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
* نسخ [FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)
* [كائنات (object)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) عادية: التي أُنشئت بـ [مُهيِّئات الكائنات](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer) وخصائصها (property) serializable
* الدوال (function) التي هي Server Functions
* [Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

ومن الأنواع غير المدعومة تحديدًا:
* عناصر (element) React، أو [JSX](/learn/writing-markup-with-jsx)
* الدوال، بما فيها دوال الـ components أو أي دالة أخرى ليست Server Function
* [الأصناف (Class)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
* الكائنات التي هي نسخ من أي صنف (عدا الأصناف المدمجة المذكورة) أو الكائنات ذات [نموذج أولي فارغ (null prototype)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects)
* الرموز (Symbols) غير المسجَّلة عالميًا، مثل `Symbol('my new symbol')`
* الأحداث (event) القادمة من معالجات الأحداث (event handler)


القيم المُرجعة الـ serializable المدعومة هي نفسها [الـ props الـ serializable](/reference/rsc/use-client#serializable-types) لـ Client Component يقع على الحد.


## الاستخدام {/*usage*/}

### الـ Server Functions في النماذج {/*server-functions-in-forms*/}

أكثر حالات استخدام Server Functions شيوعًا هي استدعاء دوال (function) تعدّل البيانات. في المتصفح، يُعدّ [عنصر (element) النموذج في HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) الأسلوب التقليدي ليرسل المستخدم تعديلًا. ومع React Server Components، يقدّم React دعمًا من الدرجة الأولى لـ Server Functions بوصفها Actions في [النماذج](/reference/react-dom/components/form).

هذا نموذج يتيح للمستخدم طلب اسم مستخدم.

```js [[1, 3, "formData"]]
// App.js

async function requestUsername(formData) {
  'use server';
  const username = formData.get('username');
  // ...
}

export default function App() {
  return (
    <form action={requestUsername}>
      <input type="text" name="username" />
      <button type="submit">Request</button>
    </form>
  );
}
```

في هذا المثال، `requestUsername` هي Server Function مُمرَّرة إلى `<form>`. وعندما يرسل المستخدم هذا النموذج، يُرسَل طلب شبكة (request) إلى الـ Server Function `requestUsername`. وعند استدعاء Server Function في نموذج، يمرر React كائن (object) <CodeStep step={1}>[FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)</CodeStep> الخاص بالنموذج وسيطًا (argument) أول إلى الـ Server Function.

وبتمرير Server Function إلى `action` الخاص بالنموذج، يستطيع React [تحسين النموذج تدريجيًا (progressive enhancement)](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement). وهذا يعني أنه يمكن إرسال النماذج قبل تحميل الـ bundle الخاص بـ JavaScript.

#### التعامل مع القيم المُرجعة في النماذج {/*handling-return-values*/}

في نموذج طلب (request) اسم المستخدم، قد لا يكون اسم المستخدم متاحًا. ينبغي أن تخبرنا `requestUsername` ما إذا كان الطلب قد فشل أم لا.

لتحديث واجهة المستخدم بناءً على نتيجة Server Function مع دعم التحسين التدريجي، استخدم [`useActionState`](/reference/react/useActionState).

```js
// requestUsername.js
'use server';

export default async function requestUsername(prevState, formData) {
  const username = formData.get('username');
  if (canRequest(username)) {
    // ...
    return 'successful';
  }
  return 'failed';
}
```

```js {4,8}, [[2, 2, "'use client'"]]
// UsernameForm.js
'use client';

import { useActionState } from 'react';
import requestUsername from './requestUsername';

function UsernameForm() {
  const [state, action] = useActionState(requestUsername, null, 'n/a');

  return (
    <>
      <form action={action}>
        <input type="text" name="username" />
        <button type="submit">Request</button>
      </form>
      <p>Last submission request returned: {state}</p>
    </>
  );
}
```

لاحظ أن `useActionState`، مثل معظم الـ Hooks، لا يمكن استدعاؤه إلا في <CodeStep step={1}>[شيفرة العميل (client)](/reference/rsc/use-client)</CodeStep>.

### استدعاء Server Function خارج `<form>` {/*calling-a-server-function-outside-of-form*/}

الـ Server Functions هي نقاط نهاية مكشوفة على الخادم (server) ويمكن استدعاؤها في أي مكان في شيفرة العميل (client).

عند استخدام Server Function خارج [نموذج](/reference/react-dom/components/form)، استدعِها داخل [Transition](/reference/react/useTransition)، فيتيح لك ذلك عرض مؤشر تحميل، وإظهار [التحديثات المتفائلة للحالة (state)](/reference/react/useOptimistic)، والتعامل مع الأخطاء غير المتوقعة. أما النماذج فتغلّف Server Functions تلقائيًا داخل Transitions.

```js {9-14}
import incrementLike from './actions';
import { useState, useTransition } from 'react';

function LikeButton() {
  const [isPending, startTransition] = useTransition();
  const [likeCount, setLikeCount] = useState(0);

  const onClick = () => {
    startTransition(async () => {
      const currentCount = await incrementLike();
      startTransition(() => {
        setLikeCount(currentCount);
      });
    });
  };

  return (
    <>
      <p>Total Likes: {likeCount}</p>
      <button onClick={onClick} disabled={isPending}>Like</button>
    </>
  );
}
```

```js
// actions.js
'use server';

let likeCount = 0;
export default async function incrementLike() {
  likeCount++;
  return likeCount;
}
```

لقراءة القيمة المُرجعة من Server Function، ستحتاج إلى استخدام `await` مع الـ promise المُرجَع.
