---
title: createElement
---

<Intro>

تتيح لك `createElement` إنشاء عنصر (element) React. وهي بديل عن كتابة [JSX.](/learn/writing-markup-with-jsx)

```js
const element = createElement(type, props, ...children)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createElement(type, props, ...children)` {/*createelement*/}

استدعِ `createElement` لإنشاء عنصر (element) React بالقيم المعطاة لـ `type` و`props` و`children`.

```js
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello'
  );
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `type`: يجب أن يكون الوسيط `type` نوع component في React صالحًا. فقد يكون مثلًا سلسلة نصية (string) لاسم وسم (مثل `'div'` أو `'span'`)، أو component في React (دالة (function)، أو صنف (class)، أو component خاص مثل [`Fragment`](/reference/react/Fragment)).

* `props`: يجب أن يكون الوسيط `props` كائنًا (object) أو `null`. إذا مررت `null` فسيُعامل معاملة الكائن الفارغ. سينشئ React عنصرًا (element) تطابق الـ props الخاصة به ما مررته في `props`. لاحظ أن `ref` و`key` في كائن `props` خاصّان، ولن يكونا متاحين كـ `element.props.ref` و`element.props.key` في `element` المُرجَع. بل سيكونان متاحين كـ `element.ref` و`element.key`.

* `...children` **اختياري**: صفر أو أكثر من العقد (node) الابنة (child). يمكن أن تكون أي عقد React، بما في ذلك عناصر React، والسلاسل النصية، والأرقام، و[الـ portals](/reference/react-dom/createPortal)، والعقد الفارغة (`null` و`undefined` و`true` و`false`)، ومصفوفات (array) عقد React.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createElement` كائنًا (object) لعنصر (element) React له بضع خصائص (property):

* `type`: قيمة `type` التي مررتها.
* `props`: قيمة `props` التي مررتها باستثناء `ref` و`key`.
* `ref`: قيمة `ref` التي مررتها. وإن لم تمررها فهي `null`.
* `key`: قيمة `key` التي مررتها، محوّلة إلى سلسلة نصية (string). وإن لم تمررها فهي `null`.

عادةً ستُرجع العنصر من الـ component أو تجعله ابنًا (child) لعنصر آخر. ومع أنه يمكنك قراءة خصائص العنصر، فمن الأفضل التعامل مع كل عنصر على أنه معتم (opaque) بعد إنشائه، وألا تفعل به سوى عمل render له.

#### محاذير {/*caveats*/}

* يجب أن **تتعامل مع عناصر (element) React والـ props الخاصة بها على أنها [immutable](https://en.wikipedia.org/wiki/Immutable_object)** وألا تغيّر محتواها أبدًا بعد إنشائها. في بيئة التطوير، سيقوم React بـ[تجميد](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) العنصر المُرجَع وخاصيته `props` تجميدًا سطحيًا لفرض ذلك.

* عند استخدام JSX، **يجب أن تبدأ الوسم بحرف كبير لعمل render للـ component المخصص الخاص بك.** أي أن `<Something />` يكافئ `createElement(Something)`، أما `<something />` (بحرف صغير) فيكافئ `createElement('something')`، لاحظ أنها سلسلة نصية (string)، لذا ستُعامل على أنها وسم HTML مدمج.

* ينبغي ألا **تمرر الـ children كوسائط (argument) متعددة إلى `createElement` إلا إذا كانت كلها معروفة مسبقًا وثابتة،** مثل `createElement('h1', {}, child1, child2, child3)`. أما إذا كانت الـ children ديناميكية، فمرر المصفوفة (array) كاملة وسيطًا ثالثًا: `createElement('ul', {}, listItems)`. هذا يضمن أن يحذّرك React [من غياب `key`](/learn/rendering-lists#keeping-list-items-in-order-with-key) في أي قوائم ديناميكية. أما في القوائم الثابتة فلا حاجة لذلك لأنها لا يُعاد ترتيبها أبدًا.

---

## الاستخدام {/*usage*/}

### إنشاء عنصر بدون JSX {/*creating-an-element-without-jsx*/}

إذا كنت لا تحب [JSX](/learn/writing-markup-with-jsx) أو لا يمكنك استخدامه في مشروعك، فيمكنك استخدام `createElement` بديلًا عنه.

لإنشاء عنصر (element) بدون JSX، استدعِ `createElement` مع <CodeStep step={1}>نوع (type)</CodeStep> و<CodeStep step={2}>props</CodeStep> و<CodeStep step={3}>children</CodeStep>:

```js [[1, 5, "'h1'"], [2, 6, "{ className: 'greeting' }"], [3, 7, "'Hello ',"], [3, 8, "createElement('i', null, name),"], [3, 9, "'. Welcome!'"]]
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello ',
    createElement('i', null, name),
    '. Welcome!'
  );
}
```

الـ <CodeStep step={3}>children</CodeStep> اختيارية، ويمكنك تمرير ما تحتاجه منها (في المثال أعلاه ثلاث children). ستعرض هذه الشيفرة عنوان `<h1>` يحتوي على تحية. وللمقارنة، إليك المثال نفسه مكتوبًا بـ JSX:

```js [[1, 3, "h1"], [2, 3, "className=\\"greeting\\""], [3, 4, "Hello <i>{name}</i>. Welcome!"], [1, 5, "h1"]]
function Greeting({ name }) {
  return (
    <h1 className="greeting">
      Hello <i>{name}</i>. Welcome!
    </h1>
  );
}
```

لعمل render للـ component في React، مرر دالة (function) مثل `Greeting` بوصفها <CodeStep step={1}>النوع</CodeStep> بدلًا من سلسلة نصية (string) مثل `'h1'`:

```js [[1, 2, "Greeting"], [2, 2, "{ name: 'Taylor' }"]]
export default function App() {
  return createElement(Greeting, { name: 'Taylor' });
}
```

وبـ JSX سيبدو هكذا:

```js [[1, 2, "Greeting"], [2, 2, "name=\\"Taylor\\""]]
export default function App() {
  return <Greeting name="Taylor" />;
}
```

إليك مثالًا كاملًا مكتوبًا بـ `createElement`:

<Sandpack>

```js
import { createElement } from 'react';

function Greeting({ name }) {
  return createElement(
    'h1',
    { className: 'greeting' },
    'Hello ',
    createElement('i', null, name),
    '. Welcome!'
  );
}

export default function App() {
  return createElement(
    Greeting,
    { name: 'Taylor' }
  );
}
```

```css
.greeting {
  color: darkgreen;
  font-family: Georgia;
}
```

</Sandpack>

وهذا هو المثال نفسه مكتوبًا باستخدام JSX:

<Sandpack>

```js
function Greeting({ name }) {
  return (
    <h1 className="greeting">
      Hello <i>{name}</i>. Welcome!
    </h1>
  );
}

export default function App() {
  return <Greeting name="Taylor" />;
}
```

```css
.greeting {
  color: darkgreen;
  font-family: Georgia;
}
```

</Sandpack>

كلا الأسلوبين مقبول، لذا يمكنك استخدام ما تفضّله في مشروعك. الميزة الرئيسية لـ JSX مقارنةً بـ `createElement` هي سهولة معرفة وسم الإغلاق المقابل لكل وسم فتح.

<DeepDive>

#### ما هو عنصر React بالضبط؟ {/*what-is-a-react-element-exactly*/}

العنصر (element) وصف خفيف لجزء من واجهة المستخدم. فمثلًا، كلٌّ من `<Greeting name="Taylor" />` و`createElement(Greeting, { name: 'Taylor' })` ينتج كائنًا (object) كهذا:

```js
// Slightly simplified
{
  type: Greeting,
  props: {
    name: 'Taylor'
  },
  key: null,
  ref: null,
}
```

**لاحظ أن إنشاء هذا الكائن لا يعمل render للـ component `Greeting` ولا ينشئ أي عناصر DOM.**

عنصر React أشبه بوصف، أي تعليمة لـ React ليعمل render للـ component `Greeting` لاحقًا. وبإرجاع هذا الكائن من الـ component `App` تخبر React بما يفعله بعد ذلك.

إنشاء العناصر رخيص للغاية، فلا حاجة لمحاولة تحسينه أو تجنّبه.

</DeepDive>
