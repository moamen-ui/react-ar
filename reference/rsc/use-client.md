---
title: "'use client'"
titleForTitleTag: "الـ directive 'use client'"
---

<RSC>

`'use client'` مخصص للاستخدام مع [React Server Components](/reference/rsc/server-components).

</RSC>


<Intro>

يتيح لك `'use client'` تحديد الشيفرة التي تعمل على العميل (client).

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `'use client'` {/*use-client*/}

أضف `'use client'` في أعلى الملف لتحديد الـ module والـ transitive dependencies الخاصة به على أنها شيفرة عميل (client).

```js {1}
'use client';

import { useState } from 'react';
import { formatDate } from './formatters';
import Button from './button';

export default function RichTextEditor({ timestamp, text }) {
  const date = formatDate(timestamp);
  // ...
  const editButton = <Button />;
  // ...
}
```

عندما يُستورد ملف مُعلَّم بـ `'use client'` من الـ Server Component، ستعامل [الـ bundlers المتوافقة](/learn/creating-a-react-app#full-stack-frameworks) استيراد الـ module على أنه حدّ فاصل بين الشيفرة التي تعمل على الخادم (server) والشيفرة التي تعمل على العميل.

وبما أن `formatDate` و`Button` من الـ dependencies الخاصة بـ `RichTextEditor`، فسيُقيَّمان على العميل أيضًا، سواء احتوت الـ modules الخاصة بهما على directive `'use client'` أم لا. لاحظ أن الـ module الواحد قد يُقيَّم على الخادم عند استيراده من شيفرة الخادم، وعلى العميل عند استيراده من شيفرة العميل.

#### محاذير {/*caveats*/}

* يجب أن يكون `'use client'` في بداية الملف تمامًا، فوق أي استيرادات أو شيفرة أخرى (التعليقات مسموحة). ويجب كتابته بين علامتي اقتباس مفردتين أو مزدوجتين، وليس بين علامتي backtick.
* عندما يُستورد module `'use client'` من module آخر يعمل له React render على العميل (client)، لا يكون للـ directive أي تأثير.
* عندما يحتوي module الخاص بـ component على directive `'use client'`، فإن أي استخدام لهذا الـ component يكون Client Component بالتأكيد. لكن يمكن أن يُقيَّم الـ component على العميل حتى لو لم يحتوِ على directive `'use client'`.
	* يُعدّ استخدام الـ component Client Component إذا كان معرَّفًا في module يحتوي على directive `'use client'`، أو إذا كان transitive dependency لـ module يحتوي على directive `'use client'`. وفيما عدا ذلك يكون Server Component.
* الشيفرة المُعلَّمة للتقييم على العميل ليست مقتصرة على الـ components. فكل الشيفرة التي تنتمي إلى الشجرة الفرعية (subtree) لـ Client modules تُرسل إلى العميل الذي يشغّلها.
* عندما يستورد module يُقيَّم على الخادم (server) قيمًا من module `'use client'`، يجب أن تكون هذه القيم إما React component أو [قيم props serializable مدعومة](#passing-props-from-server-to-client-components) حتى يمكن تمريرها إلى Client Component. وأي استخدام آخر سيرمي استثناءً.

### كيف يحدد `'use client'` شيفرة العميل {/*how-use-client-marks-client-code*/}

في تطبيق React، تُقسَّم الـ components غالبًا إلى ملفات منفصلة، أو [modules](/learn/importing-and-exporting-components#exporting-and-importing-a-component).

في التطبيقات التي تستخدم React Server Components، يعمل React render للتطبيق على الخادم (server) افتراضيًا. ويُدخل `'use client'` حدًّا فاصلًا بين الخادم والعميل (client) في [شجرة (tree) الـ dependencies الخاصة بالـ modules](/learn/understanding-your-ui-as-a-tree#the-module-dependency-tree)، فينشئ فعليًا شجرة فرعية من Client modules.

ولتوضيح ذلك أكثر، لنأخذ تطبيق React Server Components التالي.

<Sandpack>

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/InspirationGenerator.js
'use client';

import { useState } from 'react';
import inspirations from './inspirations';
import FancyText from './FancyText';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = useState(0);
  const quote = inspirations[index];
  const next = () => setIndex((index + 1) % inspirations.length);

  return (
    <>
      <p>Your inspirational quote is:</p>
      <FancyText text={quote} />
      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/inspirations.js
export default [
  "Don’t let yesterday take up too much of today.” — Will Rogers",
  "Ambition is putting a ladder against the sky.",
  "A joy that's shared is a joy made double.",
];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
```

</Sandpack>

في شجرة الـ dependencies الخاصة بالـ modules لتطبيق المثال هذا، يحدد الـ directive `'use client'` في `InspirationGenerator.js` ذلك الـ module وكل الـ transitive dependencies الخاصة به على أنها Client modules. فالشجرة الفرعية التي تبدأ من `InspirationGenerator.js` أصبحت الآن مُعلَّمة كـ Client modules.

<Diagram name="use_client_module_dependency" height={250} width={545} alt="رسم شجري تمثل عقدته (node) العليا الـ module 'App.js'. للـ module 'App.js' ثلاثة أبناء (child): 'Copyright.js' و'FancyText.js' و'InspirationGenerator.js'. وللـ module 'InspirationGenerator.js' ابنان: 'FancyText.js' و'inspirations.js'. العقد الواقعة تحت 'InspirationGenerator.js' وهي معها لها خلفية صفراء للدلالة على أن الـ render لهذا الرسم الفرعي يتم على العميل بسبب الـ directive 'use client' في 'InspirationGenerator.js'.">
يقسّم `'use client'` شجرة الـ dependencies الخاصة بالـ modules في تطبيق React Server Components، فيحدد أن عمل render لـ `InspirationGenerator.js` وكل الـ dependencies الخاصة به يتم على العميل.
</Diagram>

أثناء الـ render، سيعمل إطار العمل (framework) render للـ component الجذر على الخادم ويواصل عبر [شجرة الـ render](/learn/understanding-your-ui-as-a-tree#the-render-tree)، مع الامتناع عن تقييم أي شيفرة مستوردة من شيفرة مُعلَّمة للعميل.

ثم يُرسل إلى العميل الجزء الذي يعمل له render على الخادم من شجرة الـ render. وبعد أن ينزّل العميل شيفرته، يكمل عمل render لبقية الشجرة.

<Diagram name="use_client_render_tree" height={250} width={500} alt="رسم شجري تمثل كل عقدة فيه component، وأبناؤها هي الـ components الابنة. العقدة العليا اسمها 'App' ولها ابنان من الـ components هما 'InspirationGenerator' و'FancyText'. ولـ 'InspirationGenerator' ابنان من الـ components هما 'FancyText' و'Copyright'. كلٌّ من 'InspirationGenerator' والـ component الابن 'FancyText' مُعلَّم بأنه يعمل له render على العميل.">
شجرة الـ render لتطبيق React Server Components. الـ component `InspirationGenerator` والـ component الابن `FancyText` هما components مُصدَّرة من شيفرة مُعلَّمة للعميل، ويُعدّان Client Components.
</Diagram>

نقدّم التعريفين التاليين:

* **Client Components** هي الـ components في شجرة الـ render التي يعمل لها render على العميل.
* **Server Components** هي الـ components في شجرة الـ render التي يعمل لها render على الخادم.

وبتتبّع تطبيق المثال، فإن `App` و`FancyText` و`Copyright` كلها يعمل لها render على الخادم وتُعدّ Server Components. وبما أن `InspirationGenerator.js` والـ transitive dependencies الخاصة به مُعلَّمة كشيفرة عميل، فإن الـ component `InspirationGenerator` والـ component الابن `FancyText` هما Client Components.

<DeepDive>
#### كيف يكون `FancyText` Server Component وهو أيضًا Client Component؟ {/*how-is-fancytext-both-a-server-and-a-client-component*/}

وفق التعريفين السابقين، فإن الـ component `FancyText` هو Server Component وهو أيضًا Client Component، فكيف يكون ذلك؟

أولًا، لنوضّح أن مصطلح «component» ليس دقيقًا جدًا. وهذان مجرد معنيين يمكن أن يُفهم بهما «component»:

1. قد يشير «component» إلى **تعريف الـ component**. وفي معظم الحالات سيكون دالة (function).

```js
// This is a definition of a component
function MyComponent() {
  return <p>My Component</p>
}
```

2. وقد يشير «component» أيضًا إلى **استخدام الـ component** لتعريفه.
```js
import MyComponent from './MyComponent';

function App() {
  // This is a usage of a component
  return <MyComponent />;
}
```

غالبًا لا يهمّ عدم الدقة هذا عند شرح المفاهيم، لكنه مهم في هذه الحالة.

عندما نتحدث عن Server Components أو Client Components، فإننا نقصد استخدامات الـ components.

* إذا كان الـ component معرَّفًا في module يحتوي على directive `'use client'`، أو كان مستوردًا ومستدعًى داخل Client Component، فإن استخدام الـ component يكون Client Component.
* وفيما عدا ذلك، يكون استخدام الـ component Server Component.


<Diagram name="use_client_render_tree" height={150} width={450} alt="رسم شجري تمثل كل عقدة (node) فيه component، وأبناؤها (child) هي الـ components الابنة. العقدة العليا اسمها 'App' ولها ابنان من الـ components هما 'InspirationGenerator' و'FancyText'. ولـ 'InspirationGenerator' ابنان من الـ components هما 'FancyText' و'Copyright'. كلٌّ من 'InspirationGenerator' والـ component الابن 'FancyText' مُعلَّم بأنه يعمل له render على العميل (client).">توضح شجرة (tree) الـ render استخدامات الـ components.</Diagram>

نعود إلى سؤال `FancyText`. نلاحظ أن تعريف الـ component _لا_ يحتوي على directive `'use client'`، وأن له استخدامين.

استخدام `FancyText` كابن لـ `App` يجعل ذلك الاستخدام Server Component. أما عندما يُستورد `FancyText` ويُستدعى تحت `InspirationGenerator`، فإن ذلك الاستخدام يكون Client Component، لأن `InspirationGenerator` يحتوي على directive `'use client'`.

وهذا يعني أن تعريف الـ component `FancyText` سيُقيَّم على الخادم (server)، وسينزّله العميل أيضًا لعمل render لاستخدامه كـ Client Component.

</DeepDive>

<DeepDive>

#### لماذا يكون `Copyright` Server Component؟ {/*why-is-copyright-a-server-component*/}

بما أن `Copyright` يعمل له render كابن (child) للـ Client Component `InspirationGenerator`، فقد تستغرب أنه Server Component.

تذكّر أن `'use client'` يحدد الحدّ الفاصل بين شيفرة الخادم (server) وشيفرة العميل (client) على _شجرة (tree) الـ dependencies الخاصة بالـ modules_، وليس على شجرة الـ render.

<Diagram name="use_client_module_dependency" height={200} width={500} alt="رسم شجري تمثل عقدته (node) العليا الـ module 'App.js'. للـ module 'App.js' ثلاثة أبناء: 'Copyright.js' و'FancyText.js' و'InspirationGenerator.js'. وللـ module 'InspirationGenerator.js' ابنان: 'FancyText.js' و'inspirations.js'. العقد الواقعة تحت 'InspirationGenerator.js' وهي معها لها خلفية صفراء للدلالة على أن الـ render لهذا الرسم الفرعي يتم على العميل بسبب الـ directive 'use client' في 'InspirationGenerator.js'.">
يحدد `'use client'` الحدّ الفاصل بين شيفرة الخادم وشيفرة العميل على شجرة الـ dependencies الخاصة بالـ modules.
</Diagram>

في شجرة الـ dependencies الخاصة بالـ modules، نرى أن `App.js` يستورد `Copyright` من الـ module `Copyright.js` ويستدعيه. وبما أن `Copyright.js` لا يحتوي على directive `'use client'`، فإن استخدام الـ component يعمل له render على الخادم. ويعمل render لـ `App` على الخادم لأنه الـ root component.

يمكن لـ Client Components عمل render لـ Server Components لأنه يمكنك تمرير JSX كـ props. وفي هذه الحالة يستقبل `InspirationGenerator` الـ component `Copyright` على أنه [children](/learn/passing-props-to-a-component#passing-jsx-as-children). غير أن الـ module `InspirationGenerator` لا يستورد الـ module `Copyright` مباشرةً ولا يستدعي الـ component، فكل ذلك يتم في `App`. بل إن الـ component `Copyright` يُنفَّذ بالكامل قبل أن يبدأ `InspirationGenerator` في عمل render.

والخلاصة أن علاقة الأب (parent) والابن في الـ render بين الـ components لا تضمن بيئة الـ render نفسها.

</DeepDive>

### متى تستخدم `'use client'` {/*when-to-use-use-client*/}

باستخدام `'use client'` يمكنك تحديد متى تكون الـ components Client Components. وبما أن Server Components هي الافتراضية، فهذه نظرة موجزة على مزايا Server Components وحدودها لتحدد متى تحتاج إلى تعليم شيء ما على أنه يعمل له render على العميل (client).

للتبسيط، نتحدث عن Server Components، لكن المبادئ نفسها تنطبق على كل الشيفرة في تطبيقك التي تعمل على الخادم (server).

#### مزايا Server Components {/*advantages*/}
* يمكن لـ Server Components تقليل كمية الشيفرة التي يستقبلها العميل (client) ويشغّلها. فالـ Client modules وحدها هي التي تدخل في الـ bundle ويقيّمها العميل.
* تستفيد Server Components من عملها على الخادم (server). إذ يمكنها الوصول إلى نظام الملفات المحلي، وقد تحصل على زمن استجابة منخفض عند جلب البيانات وإرسال طلبات الشبكة (request).

#### حدود Server Components {/*limitations*/}
* لا تدعم Server Components التفاعل، لأن معالجات الأحداث (event handler) يجب أن يسجّلها العميل (client) ويُطلقها.
	* فمثلًا، لا يمكن تعريف معالجات الأحداث مثل `onClick` إلا في Client Components.
* لا تستطيع Server Components استخدام معظم الـ Hooks.
	* عندما يعمل React render لـ Server Components، يكون ناتجها في جوهره قائمة بالـ components ليعمل العميل render لها. ولا تبقى Server Components في الذاكرة بعد الـ render، ولا يمكن أن تكون لها حالة (state) خاصة بها.

### أنواع serializable تُرجعها Server Components {/*serializable-types*/}

كما في أي تطبيق React، تمرّر الـ components الآباء (parent) البيانات إلى الـ components الابنة (child). وبما أن الـ render لها يتم في بيئات مختلفة، فإن تمرير البيانات من Server Component إلى Client Component يتطلب عناية إضافية.

يجب أن تكون قيم الـ props المُمرَّرة من Server Component إلى Client Component serializable.

تشمل الـ props الـ serializable:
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
* [الكائنات (object)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) البسيطة: تلك المنشأة بـ [مهيِّئات الكائنات (object initializers)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer)، وخصائصها (property) serializable
* الدوال (function) التي هي [Server Functions](/reference/rsc/server-functions)
* عناصر (element) Client Component أو Server Component (JSX)
* [Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

وبوجه خاص، هذه الأنواع غير مدعومة:
* [الدوال](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function) غير المُصدَّرة من modules مُعلَّمة للعميل (client) أو غير المُعلَّمة بـ [`'use server'`](/reference/rsc/use-server)
* [الأصناف (Class)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
* الكائنات التي هي نُسخ من أي صنف (عدا الأصناف المدمجة المذكورة) أو الكائنات ذات [نموذج أولي فارغ (null prototype)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object#null-prototype_objects)
* الرموز (Symbols) غير المسجَّلة عالميًا، مثل `Symbol('my new symbol')`


## الاستخدام {/*usage*/}

### البناء مع التفاعل والحالة {/*building-with-interactivity-and-state*/}

<Sandpack>

```js src/App.js
'use client';

import { useState } from 'react';

export default function Counter({initialValue = 0}) {
  const [countValue, setCountValue] = useState(initialValue);
  const increment = () => setCountValue(countValue + 1);
  const decrement = () => setCountValue(countValue - 1);
  return (
    <>
      <h2>Count Value: {countValue}</h2>
      <button onClick={increment}>+1</button>
      <button onClick={decrement}>-1</button>
    </>
  );
}
```

</Sandpack>

بما أن `Counter` يحتاج إلى الـ Hook `useState` ومعالجات الأحداث (event handler) لزيادة القيمة أو إنقاصها، فيجب أن يكون هذا الـ component Client Component، وسيحتاج إلى directive `'use client'` في أعلاه.

في المقابل، لا يلزم أن يكون الـ component الذي يعرض واجهة بلا تفاعل Client Component.

```js
import { readFile } from 'node:fs/promises';
import Counter from './Counter';

export default async function CounterContainer() {
  const initialValue = await readFile('/path/to/counter_value');
  return <Counter initialValue={initialValue} />
}
```

فمثلًا، الـ component الأب (parent) لـ `Counter`، وهو `CounterContainer`، لا يحتاج إلى `'use client'` لأنه غير تفاعلي ولا يستخدم الحالة (state). وبالإضافة إلى ذلك، يجب أن يكون `CounterContainer` Server Component لأنه يقرأ من نظام الملفات المحلي على الخادم (server)، وهذا ممكن في Server Component فقط.

وهناك أيضًا components لا تستخدم أي ميزات خاصة بالخادم أو بالعميل (client)، ويمكن أن تكون محايدة تجاه مكان عمل render لها. وفي مثالنا السابق، `FancyText` من هذه الـ components.

```js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

في هذه الحالة لا نضيف directive `'use client'`، فيُرسل _ناتج_ `FancyText` (وليس شيفرته المصدرية) إلى المتصفح عند الإشارة إليه من Server Component. وكما رأينا في مثال تطبيق Inspirations السابق، يُستخدم `FancyText` كـ Server Component أو كـ Client Component، بحسب المكان الذي يُستورد فيه ويُستخدم.

لكن إذا كان ناتج HTML لـ `FancyText` كبيرًا مقارنةً بشيفرته المصدرية (بما فيها الـ dependencies)، فقد يكون أكثر كفاءة إجباره على أن يكون دائمًا Client Component. والـ components التي تُرجع سلسلة نصية (string) طويلة لمسار SVG إحدى الحالات التي قد يكون فيها إجبار الـ component على أن يكون Client Component أكثر كفاءة.

### استخدام الـ APIs الخاصة بالعميل {/*using-client-apis*/}

قد يستخدم تطبيق React الـ APIs الخاصة بالعميل (client)، مثل الـ APIs الخاصة بالمتصفح لتخزين الويب، ومعالجة الصوت والفيديو، وعتاد الجهاز، وغيرها من [الـ APIs](https://developer.mozilla.org/en-US/docs/Web/API).

في هذا المثال، يستخدم الـ component [الـ DOM APIs](https://developer.mozilla.org/en-US/docs/Glossary/DOM) للتعامل مع العنصر (element) [`canvas`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/canvas). وبما أن هذه الـ APIs متاحة في المتصفح فقط، فيجب تعليمه على أنه Client Component.

```js
'use client';

import {useRef, useEffect} from 'react';

export default function Circle() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    context.reset();
    context.beginPath();
    context.arc(100, 75, 50, 0, 2 * Math.PI);
    context.stroke();
  });
  return <canvas ref={ref} />;
}
```

### استخدام المكتبات الخارجية {/*using-third-party-libraries*/}

غالبًا ما تستعين في تطبيق React بمكتبات خارجية للتعامل مع أنماط الواجهة أو المنطق الشائعة.

قد تعتمد هذه المكتبات على الـ Hooks الخاصة بالـ components أو على الـ APIs الخاصة بالعميل (client). ويجب أن تعمل على العميل الـ components الخارجية التي تستخدم أيًّا من الـ APIs التالية في React:
* [createContext](/reference/react/createContext)
* الـ Hooks الخاصة بـ [`react`](/reference/react/hooks) و[`react-dom`](/reference/react-dom/hooks)، باستثناء [`use`](/reference/react/use) و[`useId`](/reference/react/useId)
* [forwardRef](/reference/react/forwardRef)
* [memo](/reference/react/memo)
* [startTransition](/reference/react/startTransition)
* إذا كانت تستخدم الـ APIs الخاصة بالعميل، مثل إدراج DOM أو عروض المنصة الأصلية (native platform views)

وإذا كانت هذه المكتبات قد حُدِّثت لتتوافق مع React Server Components، فستتضمن علامات `'use client'` الخاصة بها، مما يتيح لك استخدامها مباشرةً من Server Components. أما إذا لم تُحدَّث المكتبة، أو إذا كان الـ component يحتاج إلى props مثل معالجات الأحداث (event handler) التي لا يمكن تحديدها إلا على العميل، فقد تحتاج إلى إضافة ملف Client Component خاص بك بين الـ Client Component الخارجي والـ Server Component الذي تريد استخدامه فيه.

[TODO]: <> (Troubleshooting - need use-cases)
