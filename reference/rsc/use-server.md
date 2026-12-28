---
title: "'use server'"
titleForTitleTag: "توجيه 'use server'"
---

<RSC>

يُستخدم `'use server'` مع [مكوّنات خادم React (React Server Components)](/reference/rsc/server-components).

</RSC>


<Intro>

يُعلِّم `'use server'` الدوال التي تعمل على جهة الخادم ويمكن استدعاؤها من شيفرة جهة العميل.

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `'use server'` {/*use-server*/}

أضف `'use server'` في أعلى متن دالة غير متزامنة (async) لتعليمها على أنها قابلة للاستدعاء من العميل. نسمي هذه الدوال [_دوال الخادم (Server Functions)_](/reference/rsc/server-functions).

```js {2}
async function addToCart(data) {
  'use server';
  // ...
}
```

عند استدعاء دالة خادم في العميل، يُرسَل طلب شبكة إلى الخادم يتضمن نسخة مُسلسَلة من أي وسائط مُمرَّرة. وإذا أرجعت دالة الخادم قيمة، فستُسلسَل هذه القيمة وتُرجَع إلى العميل.

بدلًا من تعليم كل دالة على حدة بـ `'use server'`، يمكنك إضافة التوجيه (directive) في أعلى الملف لتعليم جميع الصادرات (exports) في ذلك الملف على أنها دوال خادم يمكن استخدامها في أي مكان، بما في ذلك استيرادها في شيفرة العميل.

#### محاذير {/*caveats*/}
* يجب أن يكون `'use server'` في بداية الدالة أو الوحدة تمامًا، فوق أي شيفرة أخرى بما فيها عبارات الاستيراد (يُسمح بالتعليقات فوق التوجيهات). ويجب كتابته بعلامات اقتباس مفردة أو مزدوجة، لا بعلامات الاقتباس المائلة (backticks).
* لا يمكن استخدام `'use server'` إلا في الملفات التي تعمل على جهة الخادم. ويمكن تمرير دوال الخادم الناتجة إلى مكوّنات العميل عبر الخصائص (props). راجع [الأنواع المدعومة للتسلسل](#serializable-parameters-and-return-values).
* لاستيراد دوال خادم من [شيفرة العميل](/reference/rsc/use-client)، يجب استخدام التوجيه على مستوى الوحدة.
* ولأن استدعاءات الشبكة التي تجري في الخلفية غير متزامنة دائمًا، لا يمكن استخدام `'use server'` إلا مع الدوال غير المتزامنة (async).
* تعامل دائمًا مع وسائط دوال الخادم على أنها مدخلات غير موثوقة، وتحقق من الصلاحيات قبل أي تعديل. راجع [اعتبارات الأمان](#security).
* ينبغي استدعاء دوال الخادم داخل [انتقال (Transition)](/reference/react/useTransition). أما دوال الخادم المُمرَّرة إلى [`<form action>`](/reference/react-dom/components/form#props) أو [`formAction`](/reference/react-dom/components/input#props) فتُستدعى تلقائيًا داخل انتقال.
* صُممت دوال الخادم للتعديلات التي تحدّث الحالة على جهة الخادم، ولا يُنصح بها لجلب البيانات. وبناءً على ذلك، تعالج أطر العمل التي تنفّذ دوال الخادم عادةً إجراءً واحدًا في كل مرة، وليست لديها طريقة لحفظ القيمة المُرجعة في ذاكرة التخزين المؤقت.

### اعتبارات الأمان {/*security*/}

وسائط دوال الخادم يتحكم فيها العميل بالكامل. لذلك، حفاظًا على الأمان، تعامل معها دائمًا على أنها مدخلات غير موثوقة، وتأكد من التحقق من صحة الوسائط وتهريبها (escape) بما يناسب.

في أي دالة خادم، تأكد من التحقق من أن المستخدم المسجَّل دخوله مسموح له بتنفيذ ذلك الإجراء.

<Wip>

لمنع إرسال بيانات حساسة من دالة خادم، توجد واجهات taint تجريبية تمنع تمرير قيم وكائنات فريدة إلى شيفرة العميل.

راجع [experimental_taintUniqueValue](/reference/react/experimental_taintUniqueValue) و[experimental_taintObjectReference](/reference/react/experimental_taintObjectReference).

</Wip>

### الوسائط والقيم المُرجعة القابلة للتسلسل {/*serializable-parameters-and-return-values*/}

بما أن شيفرة العميل تستدعي دالة الخادم عبر الشبكة، يجب أن تكون أي وسائط مُمرَّرة قابلة للتسلسل (serializable).

هذه هي الأنواع المدعومة لوسائط دالة الخادم:

* القيم الأولية (Primitives)
	* [string](https://developer.mozilla.org/en-US/docs/Glossary/String)
	* [number](https://developer.mozilla.org/en-US/docs/Glossary/Number)
	* [bigint](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
	* [boolean](https://developer.mozilla.org/en-US/docs/Glossary/Boolean)
	* [undefined](https://developer.mozilla.org/en-US/docs/Glossary/Undefined)
	* [null](https://developer.mozilla.org/en-US/docs/Glossary/Null)
	* [symbol](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol)، ويقتصر الدعم على الرموز المسجَّلة في سجل Symbol العام عبر [`Symbol.for`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for)
* الكائنات القابلة للتكرار (Iterables) التي تحتوي على قيم قابلة للتسلسل
	* [String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
	* [Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
	* [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
	* [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
	* [TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray) و[ArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)
* [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
* نسخ [FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)
* [كائنات](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) عادية: التي أُنشئت بـ [مُهيِّئات الكائنات](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer) وخصائصها قابلة للتسلسل
* الدوال التي هي دوال خادم
* [Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

ومن الأنواع غير المدعومة تحديدًا:
* عناصر React، أو [JSX](/learn/writing-markup-with-jsx)
* الدوال، بما فيها دوال المكوّنات أو أي دالة أخرى ليست دالة خادم
* [الأصناف (Classes)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
* الكائنات التي هي نسخ من أي صنف (عدا الأصناف المدمجة المذكورة) أو الكائنات ذات [نموذج أولي فارغ (null prototype)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects)
* الرموز (Symbols) غير المسجَّلة عالميًا، مثل `Symbol('my new symbol')`
* الأحداث القادمة من معالجات الأحداث


القيم المُرجعة المدعومة القابلة للتسلسل هي نفسها [الخصائص القابلة للتسلسل](/reference/rsc/use-client#serializable-types) لمكوّن عميل يقع على الحد.


## الاستخدام {/*usage*/}

### دوال الخادم في النماذج {/*server-functions-in-forms*/}

أكثر حالات استخدام دوال الخادم شيوعًا هي استدعاء دوال تعدّل البيانات. في المتصفح، يُعدّ [عنصر النموذج في HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form) الأسلوب التقليدي ليرسل المستخدم تعديلًا. ومع مكوّنات خادم React، يقدّم React دعمًا من الدرجة الأولى لدوال الخادم بوصفها إجراءات (Actions) في [النماذج](/reference/react-dom/components/form).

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

في هذا المثال، `requestUsername` هي دالة خادم مُمرَّرة إلى `<form>`. وعندما يرسل المستخدم هذا النموذج، يُرسَل طلب شبكة إلى دالة الخادم `requestUsername`. وعند استدعاء دالة خادم في نموذج، يمرر React كائن <CodeStep step={1}>[FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)</CodeStep> الخاص بالنموذج وسيطًا أول إلى دالة الخادم.

وبتمرير دالة خادم إلى `action` الخاص بالنموذج، يستطيع React [تحسين النموذج تدريجيًا (progressive enhancement)](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement). وهذا يعني أنه يمكن إرسال النماذج قبل تحميل حزمة JavaScript.

#### التعامل مع القيم المُرجعة في النماذج {/*handling-return-values*/}

في نموذج طلب اسم المستخدم، قد لا يكون اسم المستخدم متاحًا. ينبغي أن تخبرنا `requestUsername` ما إذا كان الطلب قد فشل أم لا.

لتحديث واجهة المستخدم بناءً على نتيجة دالة خادم مع دعم التحسين التدريجي، استخدم [`useActionState`](/reference/react/useActionState).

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

لاحظ أن `useActionState`، مثل معظم الخطّافات (Hooks)، لا يمكن استدعاؤه إلا في <CodeStep step={1}>[شيفرة العميل](/reference/rsc/use-client)</CodeStep>.

### استدعاء دالة خادم خارج `<form>` {/*calling-a-server-function-outside-of-form*/}

دوال الخادم هي نقاط نهاية مكشوفة على الخادم ويمكن استدعاؤها في أي مكان في شيفرة العميل.

عند استخدام دالة خادم خارج [نموذج](/reference/react-dom/components/form)، استدعِها داخل [انتقال (Transition)](/reference/react/useTransition)، فيتيح لك ذلك عرض مؤشر تحميل، وإظهار [التحديثات المتفائلة للحالة](/reference/react/useOptimistic)، والتعامل مع الأخطاء غير المتوقعة. أما النماذج فتغلّف دوال الخادم تلقائيًا داخل انتقالات.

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

لقراءة القيمة المُرجعة من دالة خادم، ستحتاج إلى استخدام `await` مع الوعد (promise) المُرجَع.
