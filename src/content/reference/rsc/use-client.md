---
title: "'use client'"
titleForTitleTag: "توجيه 'use client'"
---

<RSC>

`'use client'` مخصص للاستخدام مع [مكوّنات خادم React (React Server Components)](/reference/rsc/server-components).

</RSC>


<Intro>

يتيح لك `'use client'` تحديد الشيفرة التي تعمل على العميل.

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `'use client'` {/*use-client*/}

أضف `'use client'` في أعلى الملف لتحديد الوحدة وتبعياتها المتعدّية (transitive dependencies) على أنها شيفرة عميل.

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

عندما يُستورد ملف مُعلَّم بـ `'use client'` من مكوّن خادم، ستعامل [أدوات التحزيم المتوافقة](/learn/creating-a-react-app#full-stack-frameworks) استيراد الوحدة على أنه حدّ فاصل بين الشيفرة التي تعمل على الخادم والشيفرة التي تعمل على العميل.

وبما أن `formatDate` و`Button` من تبعيات `RichTextEditor`، فسيُقيَّمان على العميل أيضًا، سواء احتوت وحداتهما على توجيه `'use client'` أم لا. لاحظ أن الوحدة الواحدة قد تُقيَّم على الخادم عند استيرادها من شيفرة الخادم، وعلى العميل عند استيرادها من شيفرة العميل.

#### محاذير {/*caveats*/}

* يجب أن يكون `'use client'` في بداية الملف تمامًا، فوق أي استيرادات أو شيفرة أخرى (التعليقات مسموحة). ويجب كتابته بين علامتي اقتباس مفردتين أو مزدوجتين، وليس بين علامتي backtick.
* عندما تُستورد وحدة `'use client'` من وحدة أخرى مصيَّرة على العميل، لا يكون للتوجيه أي تأثير.
* عندما تحتوي وحدة مكوّن على توجيه `'use client'`، فإن أي استخدام لذلك المكوّن يكون مكوّن عميل بالتأكيد. لكن يمكن أن يُقيَّم المكوّن على العميل حتى لو لم يحتوِ على توجيه `'use client'`.
	* يُعدّ استخدام المكوّن مكوّن عميل إذا كان معرَّفًا في وحدة تحتوي على توجيه `'use client'`، أو إذا كان تبعية متعدّية لوحدة تحتوي على توجيه `'use client'`. وفيما عدا ذلك يكون مكوّن خادم.
* الشيفرة المُعلَّمة للتقييم على العميل ليست مقتصرة على المكوّنات. فكل الشيفرة التي تنتمي إلى الشجرة الفرعية لوحدات العميل تُرسل إلى العميل الذي يشغّلها.
* عندما تستورد وحدة تُقيَّم على الخادم قيمًا من وحدة `'use client'`، يجب أن تكون هذه القيم إما مكوّن React أو [قيم خصائص (props) مدعومة قابلة للتسلسل](#passing-props-from-server-to-client-components) حتى يمكن تمريرها إلى مكوّن عميل. وأي استخدام آخر سيرمي استثناءً.

### كيف يحدد `'use client'` شيفرة العميل {/*how-use-client-marks-client-code*/}

في تطبيق React، تُقسَّم المكوّنات غالبًا إلى ملفات منفصلة، أو [وحدات (modules)](/learn/importing-and-exporting-components#exporting-and-importing-a-component).

في التطبيقات التي تستخدم مكوّنات خادم React، يُصيَّر التطبيق على الخادم افتراضيًا. ويُدخل `'use client'` حدًّا فاصلًا بين الخادم والعميل في [شجرة تبعيات الوحدات](/learn/understanding-your-ui-as-a-tree#the-module-dependency-tree)، فينشئ فعليًا شجرة فرعية من وحدات العميل.

ولتوضيح ذلك أكثر، لنأخذ تطبيق مكوّنات خادم React التالي.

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

في شجرة تبعيات الوحدات لتطبيق المثال هذا، يحدد التوجيه `'use client'` في `InspirationGenerator.js` تلك الوحدة وكل تبعياتها المتعدّية على أنها وحدات عميل. فالشجرة الفرعية التي تبدأ من `InspirationGenerator.js` أصبحت الآن مُعلَّمة كوحدات عميل.

<Diagram name="use_client_module_dependency" height={250} width={545} alt="رسم شجري تمثل عقدته العليا الوحدة 'App.js'. للوحدة 'App.js' ثلاثة أبناء: 'Copyright.js' و'FancyText.js' و'InspirationGenerator.js'. وللوحدة 'InspirationGenerator.js' ابنان: 'FancyText.js' و'inspirations.js'. العقد الواقعة تحت 'InspirationGenerator.js' وهي معها لها خلفية صفراء للدلالة على أن هذا الرسم الفرعي يُصيَّر على العميل بسبب التوجيه 'use client' في 'InspirationGenerator.js'.">
يقسّم `'use client'` شجرة تبعيات الوحدات في تطبيق مكوّنات خادم React، فيحدد `InspirationGenerator.js` وكل تبعياته على أنها تُصيَّر على العميل.
</Diagram>

أثناء التصيير، سيصيّر إطار العمل المكوّن الجذر على الخادم ويواصل عبر [شجرة التصيير](/learn/understanding-your-ui-as-a-tree#the-render-tree)، مع الامتناع عن تقييم أي شيفرة مستوردة من شيفرة مُعلَّمة للعميل.

ثم يُرسل الجزء المصيَّر على الخادم من شجرة التصيير إلى العميل. وبعد أن ينزّل العميل شيفرته، يكمل تصيير بقية الشجرة.

<Diagram name="use_client_render_tree" height={250} width={500} alt="رسم شجري تمثل كل عقدة فيه مكوّنًا وأبناؤها مكوّنات ابنة. العقدة العليا اسمها 'App' ولها مكوّنان ابنان هما 'InspirationGenerator' و'FancyText'. ولـ 'InspirationGenerator' مكوّنان ابنان هما 'FancyText' و'Copyright'. كلٌّ من 'InspirationGenerator' ومكوّنه الابن 'FancyText' مُعلَّم بأنه يُصيَّر على العميل.">
شجرة التصيير لتطبيق مكوّنات خادم React. المكوّن `InspirationGenerator` ومكوّنه الابن `FancyText` مكوّنان مُصدَّران من شيفرة مُعلَّمة للعميل، ويُعدّان مكوّني عميل.
</Diagram>

نقدّم التعريفين التاليين:

* **مكوّنات العميل (Client Components)** هي المكوّنات في شجرة التصيير التي تُصيَّر على العميل.
* **مكوّنات الخادم (Server Components)** هي المكوّنات في شجرة التصيير التي تُصيَّر على الخادم.

وبتتبّع تطبيق المثال، فإن `App` و`FancyText` و`Copyright` كلها تُصيَّر على الخادم وتُعدّ مكوّنات خادم. وبما أن `InspirationGenerator.js` وتبعياته المتعدّية مُعلَّمة كشيفرة عميل، فإن المكوّن `InspirationGenerator` ومكوّنه الابن `FancyText` مكوّنا عميل.

<DeepDive>
#### كيف يكون `FancyText` مكوّن خادم ومكوّن عميل معًا؟ {/*how-is-fancytext-both-a-server-and-a-client-component*/}

وفق التعريفين السابقين، فإن المكوّن `FancyText` مكوّن خادم ومكوّن عميل في آن واحد، فكيف يكون ذلك؟

أولًا، لنوضّح أن مصطلح «المكوّن» ليس دقيقًا جدًا. وهذان مجرد معنيين يمكن أن يُفهم بهما «المكوّن»:

1. قد يشير «المكوّن» إلى **تعريف المكوّن**. وفي معظم الحالات سيكون دالة.

```js
// This is a definition of a component
function MyComponent() {
  return <p>My Component</p>
}
```

2. وقد يشير «المكوّن» أيضًا إلى **استخدام المكوّن** لتعريفه.
```js
import MyComponent from './MyComponent';

function App() {
  // This is a usage of a component
  return <MyComponent />;
}
```

غالبًا لا يهمّ عدم الدقة هذا عند شرح المفاهيم، لكنه مهم في هذه الحالة.

عندما نتحدث عن مكوّنات الخادم أو العميل، فإننا نقصد استخدامات المكوّنات.

* إذا كان المكوّن معرَّفًا في وحدة تحتوي على توجيه `'use client'`، أو كان مستوردًا ومستدعًى داخل مكوّن عميل، فإن استخدام المكوّن يكون مكوّن عميل.
* وفيما عدا ذلك، يكون استخدام المكوّن مكوّن خادم.


<Diagram name="use_client_render_tree" height={150} width={450} alt="رسم شجري تمثل كل عقدة فيه مكوّنًا وأبناؤها مكوّنات ابنة. العقدة العليا اسمها 'App' ولها مكوّنان ابنان هما 'InspirationGenerator' و'FancyText'. ولـ 'InspirationGenerator' مكوّنان ابنان هما 'FancyText' و'Copyright'. كلٌّ من 'InspirationGenerator' ومكوّنه الابن 'FancyText' مُعلَّم بأنه يُصيَّر على العميل.">توضح شجرة التصيير استخدامات المكوّنات.</Diagram>

نعود إلى سؤال `FancyText`. نلاحظ أن تعريف المكوّن _لا_ يحتوي على توجيه `'use client'`، وأن له استخدامين.

استخدام `FancyText` كابن لـ `App` يجعل ذلك الاستخدام مكوّن خادم. أما عندما يُستورد `FancyText` ويُستدعى تحت `InspirationGenerator`، فإن ذلك الاستخدام يكون مكوّن عميل، لأن `InspirationGenerator` يحتوي على توجيه `'use client'`.

وهذا يعني أن تعريف المكوّن `FancyText` سيُقيَّم على الخادم، وسينزّله العميل أيضًا لتصيير استخدامه كمكوّن عميل.

</DeepDive>

<DeepDive>

#### لماذا يكون `Copyright` مكوّن خادم؟ {/*why-is-copyright-a-server-component*/}

بما أن `Copyright` يُصيَّر كابن لمكوّن العميل `InspirationGenerator`، فقد تستغرب أنه مكوّن خادم.

تذكّر أن `'use client'` يحدد الحدّ الفاصل بين شيفرة الخادم وشيفرة العميل على _شجرة تبعيات الوحدات_، وليس على شجرة التصيير.

<Diagram name="use_client_module_dependency" height={200} width={500} alt="رسم شجري تمثل عقدته العليا الوحدة 'App.js'. للوحدة 'App.js' ثلاثة أبناء: 'Copyright.js' و'FancyText.js' و'InspirationGenerator.js'. وللوحدة 'InspirationGenerator.js' ابنان: 'FancyText.js' و'inspirations.js'. العقد الواقعة تحت 'InspirationGenerator.js' وهي معها لها خلفية صفراء للدلالة على أن هذا الرسم الفرعي يُصيَّر على العميل بسبب التوجيه 'use client' في 'InspirationGenerator.js'.">
يحدد `'use client'` الحدّ الفاصل بين شيفرة الخادم وشيفرة العميل على شجرة تبعيات الوحدات.
</Diagram>

في شجرة تبعيات الوحدات، نرى أن `App.js` يستورد `Copyright` من الوحدة `Copyright.js` ويستدعيه. وبما أن `Copyright.js` لا يحتوي على توجيه `'use client'`، فإن استخدام المكوّن يُصيَّر على الخادم. ويُصيَّر `App` على الخادم لأنه المكوّن الجذر.

يمكن لمكوّنات العميل تصيير مكوّنات الخادم لأنه يمكنك تمرير JSX كخصائص. وفي هذه الحالة يستقبل `InspirationGenerator` المكوّن `Copyright` على أنه [children](/learn/passing-props-to-a-component#passing-jsx-as-children). غير أن وحدة `InspirationGenerator` لا تستورد وحدة `Copyright` مباشرةً ولا تستدعي المكوّن، فكل ذلك يتم في `App`. بل إن المكوّن `Copyright` يُنفَّذ بالكامل قبل أن يبدأ `InspirationGenerator` بالتصيير.

والخلاصة أن علاقة الأب والابن في التصيير بين المكوّنات لا تضمن بيئة التصيير نفسها.

</DeepDive>

### متى تستخدم `'use client'` {/*when-to-use-use-client*/}

باستخدام `'use client'` يمكنك تحديد متى تكون المكوّنات مكوّنات عميل. وبما أن مكوّنات الخادم هي الافتراضية، فهذه نظرة موجزة على مزايا مكوّنات الخادم وحدودها لتحدد متى تحتاج إلى تعليم شيء ما على أنه يُصيَّر على العميل.

للتبسيط، نتحدث عن مكوّنات الخادم، لكن المبادئ نفسها تنطبق على كل الشيفرة في تطبيقك التي تعمل على الخادم.

#### مزايا مكوّنات الخادم {/*advantages*/}
* يمكن لمكوّنات الخادم تقليل كمية الشيفرة التي يستقبلها العميل ويشغّلها. فوحدات العميل وحدها هي التي تُحزَّم ويقيّمها العميل.
* تستفيد مكوّنات الخادم من عملها على الخادم. إذ يمكنها الوصول إلى نظام الملفات المحلي، وقد تحصل على زمن استجابة منخفض عند جلب البيانات وإرسال طلبات الشبكة.

#### حدود مكوّنات الخادم {/*limitations*/}
* لا تدعم مكوّنات الخادم التفاعل، لأن معالجات الأحداث يجب أن يسجّلها العميل ويُطلقها.
	* فمثلًا، لا يمكن تعريف معالجات الأحداث مثل `onClick` إلا في مكوّنات العميل.
* لا تستطيع مكوّنات الخادم استخدام معظم الخطّافات (Hooks).
	* عندما تُصيَّر مكوّنات الخادم، يكون ناتجها في جوهره قائمة بالمكوّنات ليصيّرها العميل. ولا تبقى مكوّنات الخادم في الذاكرة بعد التصيير، ولا يمكن أن تكون لها حالة خاصة بها.

### الأنواع القابلة للتسلسل التي تُرجعها مكوّنات الخادم {/*serializable-types*/}

كما في أي تطبيق React، تمرّر المكوّنات الآباء البيانات إلى المكوّنات الابنة. وبما أنها تُصيَّر في بيئات مختلفة، فإن تمرير البيانات من مكوّن خادم إلى مكوّن عميل يتطلب عناية إضافية.

يجب أن تكون قيم الخصائص المُمرَّرة من مكوّن خادم إلى مكوّن عميل قابلة للتسلسل (serializable).

تشمل الخصائص القابلة للتسلسل:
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
* [الكائنات](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object) البسيطة: تلك المنشأة بـ [مهيِّئات الكائنات (object initializers)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer)، وخصائصها قابلة للتسلسل
* الدوال التي هي [دوال خادم](/reference/rsc/server-functions)
* عناصر مكوّنات العميل أو الخادم (JSX)
* [Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

وبوجه خاص، هذه الأنواع غير مدعومة:
* [الدوال](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function) غير المُصدَّرة من وحدات مُعلَّمة للعميل أو غير المُعلَّمة بـ [`'use server'`](/reference/rsc/use-server)
* [الأصناف (Classes)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Classes_in_JavaScript)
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

بما أن `Counter` يحتاج إلى الخطّاف `useState` ومعالجات الأحداث لزيادة القيمة أو إنقاصها، فيجب أن يكون هذا المكوّن مكوّن عميل، وسيحتاج إلى توجيه `'use client'` في أعلاه.

في المقابل، لا يلزم أن يكون المكوّن الذي يصيّر واجهة بلا تفاعل مكوّن عميل.

```js
import { readFile } from 'node:fs/promises';
import Counter from './Counter';

export default async function CounterContainer() {
  const initialValue = await readFile('/path/to/counter_value');
  return <Counter initialValue={initialValue} />
}
```

فمثلًا، المكوّن الأب لـ `Counter`، وهو `CounterContainer`، لا يحتاج إلى `'use client'` لأنه غير تفاعلي ولا يستخدم الحالة. وبالإضافة إلى ذلك، يجب أن يكون `CounterContainer` مكوّن خادم لأنه يقرأ من نظام الملفات المحلي على الخادم، وهذا ممكن في مكوّن الخادم فقط.

وهناك أيضًا مكوّنات لا تستخدم أي ميزات خاصة بالخادم أو بالعميل، ويمكن أن تكون محايدة تجاه مكان تصييرها. وفي مثالنا السابق، `FancyText` من هذه المكوّنات.

```js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

في هذه الحالة لا نضيف توجيه `'use client'`، فيُرسل _ناتج_ `FancyText` (وليس شيفرته المصدرية) إلى المتصفح عند الإشارة إليه من مكوّن خادم. وكما رأينا في مثال تطبيق Inspirations السابق، يُستخدم `FancyText` كمكوّن خادم أو كمكوّن عميل، بحسب المكان الذي يُستورد فيه ويُستخدم.

لكن إذا كان ناتج HTML لـ `FancyText` كبيرًا مقارنةً بشيفرته المصدرية (بما فيها التبعيات)، فقد يكون أكثر كفاءة إجباره على أن يكون دائمًا مكوّن عميل. والمكوّنات التي تُرجع سلسلة نصية طويلة لمسار SVG إحدى الحالات التي قد يكون فيها إجبار المكوّن على أن يكون مكوّن عميل أكثر كفاءة.

### استخدام واجهات العميل البرمجية {/*using-client-apis*/}

قد يستخدم تطبيق React واجهات برمجية خاصة بالعميل، مثل واجهات المتصفح لتخزين الويب، ومعالجة الصوت والفيديو، وعتاد الجهاز، وغيرها من [الواجهات](https://developer.mozilla.org/en-US/docs/Web/API).

في هذا المثال، يستخدم المكوّن [واجهات DOM البرمجية](https://developer.mozilla.org/en-US/docs/Glossary/DOM) للتعامل مع العنصر [`canvas`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/canvas). وبما أن هذه الواجهات متاحة في المتصفح فقط، فيجب تعليمه على أنه مكوّن عميل.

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

قد تعتمد هذه المكتبات على خطّافات المكوّنات أو على واجهات العميل البرمجية. ويجب أن تعمل على العميل المكوّنات الخارجية التي تستخدم أيًّا من واجهات React التالية:
* [createContext](/reference/react/createContext)
* خطّافات [`react`](/reference/react/hooks) و[`react-dom`](/reference/react-dom/hooks)، باستثناء [`use`](/reference/react/use) و[`useId`](/reference/react/useId)
* [forwardRef](/reference/react/forwardRef)
* [memo](/reference/react/memo)
* [startTransition](/reference/react/startTransition)
* إذا كانت تستخدم واجهات العميل البرمجية، مثل إدراج DOM أو عروض المنصة الأصلية (native platform views)

وإذا كانت هذه المكتبات قد حُدِّثت لتتوافق مع مكوّنات خادم React، فستتضمن علامات `'use client'` الخاصة بها، مما يتيح لك استخدامها مباشرةً من مكوّنات الخادم. أما إذا لم تُحدَّث المكتبة، أو إذا كان المكوّن يحتاج إلى خصائص مثل معالجات الأحداث التي لا يمكن تحديدها إلا على العميل، فقد تحتاج إلى إضافة ملف مكوّن عميل خاص بك بين مكوّن العميل الخارجي ومكوّن الخادم الذي تريد استخدامه فيه.

[TODO]: <> (Troubleshooting - need use-cases)
