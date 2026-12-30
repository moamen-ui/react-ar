---
title: Children
---

<Pitfall>

استخدام `Children` غير شائع وقد يؤدي إلى شيفرة هشّة. [اطّلع على البدائل الشائعة.](#alternatives)

</Pitfall>

<Intro>

تتيح لك `Children` التعامل مع شيفرة JSX التي استقبلتها كـ [prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) وتحويلها.

```js
const mappedChildren = Children.map(children, child =>
  <div className="Row">
    {child}
  </div>
);

```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `Children.count(children)` {/*children-count*/}

استدعِ `Children.count(children)` لعدّ الأبناء (child) في بنية البيانات `children`.

```js src/RowList.js active
import { Children } from 'react';

function RowList({ children }) {
  return (
    <>
      <h1>Total rows: {Children.count(children)}</h1>
      ...
    </>
  );
}
```

[شاهد المزيد من الأمثلة أدناه.](#counting-children)

#### المعاملات {/*children-count-parameters*/}

* `children`: قيمة [الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) التي استقبلها الـ component.

#### القيمة المُرجعة {/*children-count-returns*/}

عدد العقد (node) داخل هذه `children`.

#### محاذير {/*children-count-caveats*/}

- تُحسب العقد (node) الفارغة (`null` و`undefined` والقيم المنطقية) والنصوص والأرقام و[عناصر (element) React](/reference/react/createElement) كل منها عقدةً مستقلة. أما المصفوفات (array) فلا تُحسب عقدةً مستقلة، بل يُحسب أبناؤها. **لا يتعمق المرور أكثر من عناصر React:** فلا يعمل React render لها، ولا يُمرّ على أبنائها. ولا يُمرّ على [الأجزاء (Fragments)](/reference/react/Fragment).

---

### `Children.forEach(children, fn, thisArg?)` {/*children-foreach*/}

استدعِ `Children.forEach(children, fn, thisArg?)` لتشغيل شيفرة ما على كل ابن (child) في بنية البيانات `children`.

```js src/RowList.js active
import { Children } from 'react';

function SeparatorList({ children }) {
  const result = [];
  Children.forEach(children, (child, index) => {
    result.push(child);
    result.push(<hr key={index} />);
  });
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#running-some-code-for-each-child)

#### المعاملات {/*children-foreach-parameters*/}

* `children`: قيمة [الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) التي استقبلها الـ component.
* `fn`: الدالة (function) التي تريد تشغيلها على كل ابن (child)، وهي تشبه الـ callback الذي تُمرّره إلى [الدالة `forEach` للمصفوفات (array)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach). ستُستدعى مع الابن كوسيط (argument) أول وفهرسه كوسيط ثانٍ. يبدأ الفهرس من `0` ويزداد في كل استدعاء.
* **اختياري** `thisArg`: [القيمة `this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) التي ستُستدعى بها الدالة `fn`. إذا حُذفت فهي `undefined`.

#### القيمة المُرجعة {/*children-foreach-returns*/}

تُرجع `Children.forEach` القيمة `undefined`.

#### محاذير {/*children-foreach-caveats*/}

- تُحسب العقد (node) الفارغة (`null` و`undefined` والقيم المنطقية) والنصوص والأرقام و[عناصر (element) React](/reference/react/createElement) كل منها عقدةً مستقلة. أما المصفوفات (array) فلا تُحسب عقدةً مستقلة، بل يُحسب أبناؤها. **لا يتعمق المرور أكثر من عناصر React:** فلا يعمل React render لها، ولا يُمرّ على أبنائها. ولا يُمرّ على [الأجزاء (Fragments)](/reference/react/Fragment).

---

### `Children.map(children, fn, thisArg?)` {/*children-map*/}

استدعِ `Children.map(children, fn, thisArg?)` لتحويل كل ابن (child) في بنية البيانات `children` وإسقاطه على قيمة جديدة.

```js src/RowList.js active
import { Children } from 'react';

function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

[شاهد المزيد من الأمثلة أدناه.](#transforming-children)

#### المعاملات {/*children-map-parameters*/}

* `children`: قيمة [الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) التي استقبلها الـ component.
* `fn`: دالة التحويل (function)، وهي تشبه الـ callback الذي تُمرّره إلى [الدالة `map` للمصفوفات (array)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map). ستُستدعى مع الابن (child) كوسيط (argument) أول وفهرسه كوسيط ثانٍ. يبدأ الفهرس من `0` ويزداد في كل استدعاء. عليك أن تُرجع من هذه الدالة عقدة (node) React، وقد تكون عقدة فارغة (`null` أو `undefined` أو قيمة منطقية)، أو نصًا، أو رقمًا، أو عنصر (element) React، أو مصفوفة من عقد React الأخرى.
* **اختياري** `thisArg`: [القيمة `this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) التي ستُستدعى بها الدالة `fn`. إذا حُذفت فهي `undefined`.

#### القيمة المُرجعة {/*children-map-returns*/}

إذا كانت `children` تساوي `null` أو `undefined`، فتُرجع القيمة نفسها.

وإلا فتُرجع مصفوفة (array) مسطّحة تتألف من العقد (node) التي أرجعتها من الدالة `fn`. وتحتوي المصفوفة المُرجعة على جميع العقد التي أرجعتها عدا `null` و`undefined`.

#### محاذير {/*children-map-caveats*/}

- تُحسب العقد (node) الفارغة (`null` و`undefined` والقيم المنطقية) والنصوص والأرقام و[عناصر (element) React](/reference/react/createElement) كل منها عقدةً مستقلة. أما المصفوفات (array) فلا تُحسب عقدةً مستقلة، بل يُحسب أبناؤها. **لا يتعمق المرور أكثر من عناصر React:** فلا يعمل React render لها، ولا يُمرّ على أبنائها. ولا يُمرّ على [الأجزاء (Fragments)](/reference/react/Fragment).

- إذا أرجعت من `fn` عنصرًا أو مصفوفة عناصر لها مفاتيح (key)، **فستُدمج مفاتيح العناصر المُرجعة تلقائيًا مع مفتاح العنصر الأصلي المقابل من `children`.** وعندما تُرجع عدة عناصر من `fn` في مصفوفة، يكفي أن تكون مفاتيحها فريدة محليًا فيما بينها.

---

### `Children.only(children)` {/*children-only*/}


استدعِ `Children.only(children)` للتأكد من أن `children` تمثّل عنصر (element) React واحدًا.

```js
function Box({ children }) {
  const element = Children.only(children);
  // ...
```

#### المعاملات {/*children-only-parameters*/}

* `children`: قيمة [الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) التي استقبلها الـ component.

#### القيمة المُرجعة {/*children-only-returns*/}

إذا كانت `children` [عنصرًا (element) صالحًا،](/reference/react/isValidElement) فتُرجع ذلك العنصر.

وإلا فترمي خطأً.

#### محاذير {/*children-only-caveats*/}

- تَرمي هذه الدالة خطأً دائمًا **إذا مرّرت مصفوفة (array) مثل القيمة المُرجعة من `Children.map` على أنها `children`.** وبعبارة أخرى، هي تفرض أن تكون `children` عنصر (element) React واحدًا، لا مصفوفة تحتوي على عنصر واحد.

---

### `Children.toArray(children)` {/*children-toarray*/}

استدعِ `Children.toArray(children)` لإنشاء مصفوفة (array) من بنية البيانات `children`.

```js src/ReversedList.js active
import { Children } from 'react';

export default function ReversedList({ children }) {
  const result = Children.toArray(children);
  result.reverse();
  // ...
```

#### المعاملات {/*children-toarray-parameters*/}

* `children`: قيمة [الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) التي استقبلها الـ component.

#### القيمة المُرجعة {/*children-toarray-returns*/}

تُرجع مصفوفة (array) مسطّحة من العناصر (element) الموجودة في `children`.

#### محاذير {/*children-toarray-caveats*/}

- تُحذف العقد (node) الفارغة (`null` و`undefined` والقيم المنطقية) من المصفوفة (array) المُرجعة. **وتُحسب مفاتيح (key) العناصر (element) المُرجعة من مفاتيح العناصر الأصلية ومستوى تداخلها وموضعها.** يضمن هذا ألّا يؤدي تسطيح المصفوفة إلى تغيّر في السلوك.

---

## الاستخدام {/*usage*/}

### تحويل الأبناء {/*transforming-children*/}

لتحويل شيفرة JSX الخاصة بالأبناء (child) التي [يستقبلها الـ component كـ prop `children`،](/learn/passing-props-to-a-component#passing-jsx-as-children) استدعِ `Children.map`:

```js {6,10}
import { Children } from 'react';

function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

في المثال أعلاه، يلفّ `RowList` كل ابن يستقبله داخل حاوية `<div className="Row">`. فمثلًا، لنفترض أن الـ component الأب (parent) يمرّر ثلاثة وسوم `<p>` كـ prop `children` إلى `RowList`:

```js
<RowList>
  <p>This is the first item.</p>
  <p>This is the second item.</p>
  <p>This is the third item.</p>
</RowList>
```

عندئذٍ، مع تنفيذ `RowList` أعلاه، ستبدو نتيجة الـ render النهائية هكذا:

```js
<div className="RowList">
  <div className="Row">
    <p>This is the first item.</p>
  </div>
  <div className="Row">
    <p>This is the second item.</p>
  </div>
  <div className="Row">
    <p>This is the third item.</p>
  </div>
</div>
```

تشبه `Children.map` [تحويل المصفوفات (array) باستخدام `map()`.](/learn/rendering-lists) والفرق هو أن بنية البيانات `children` تُعدّ *معتمة (opaque).* أي أنه حتى لو كانت أحيانًا مصفوفة، فلا ينبغي أن تفترض أنها مصفوفة أو أي نوع (type) بيانات محدد آخر. ولهذا عليك استخدام `Children.map` إذا احتجت إلى تحويلها.

<Sandpack>

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </RowList>
  );
}
```

```js src/RowList.js active
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

<DeepDive>

#### لماذا لا يكون الـ prop children مصفوفة دائمًا؟ {/*why-is-the-children-prop-not-always-an-array*/}

في React يُعدّ الـ prop `children` بنية بيانات *معتمة.* أي أنه لا ينبغي أن تعتمد على كيفية بنائها. ولتحويل الأبناء (child) أو تصفيتهم أو عدّهم، ينبغي أن تستخدم دوال `Children`.

عمليًا، كثيرًا ما تُمثَّل بنية البيانات `children` داخليًا على شكل مصفوفة (array). لكن إذا كان هناك ابن واحد فقط، فلن ينشئ React مصفوفة إضافية، لأن ذلك سيؤدي إلى عبء غير ضروري على الذاكرة. وما دمت تستخدم دوال `Children` بدلًا من فحص الـ prop `children` مباشرةً، فلن تتعطل شيفرتك حتى لو غيّر React طريقة تنفيذ بنية البيانات فعليًا.

وحتى عندما تكون `children` مصفوفة، فإن لـ `Children.map` سلوكًا خاصًا مفيدًا. فمثلًا، تدمج `Children.map` [المفاتيح (key)](/learn/rendering-lists#keeping-list-items-in-order-with-key) في العناصر (element) المُرجعة مع المفاتيح في `children` التي مرّرتها إليها. يضمن هذا ألّا «يفقد» أبناء JSX الأصليون مفاتيحهم حتى لو لُفّوا كما في المثال أعلاه.

</DeepDive>

<Pitfall>

لا تتضمن بنية البيانات `children` **مخرجات الـ render** للـ components التي تمرّرها كـ JSX. في المثال أدناه، تحتوي `children` التي يستقبلها `RowList` على عنصرين فقط لا ثلاثة:

1. `<p>This is the first item.</p>`
2. `<MoreRows />`

ولهذا لا يُنشأ في هذا المثال سوى غلافي صفين:

<Sandpack>

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <MoreRows />
    </RowList>
  );
}

function MoreRows() {
  return (
    <>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </>
  );
}
```

```js src/RowList.js
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

**لا توجد طريقة للحصول على مخرجات الـ render لـ component داخلي** مثل `<MoreRows />` عند التعامل مع `children`. ولهذا [فمن الأفضل عادةً استخدام أحد الحلول البديلة.](#alternatives)

</Pitfall>

---

### تشغيل شيفرة على كل ابن {/*running-some-code-for-each-child*/}

استدعِ `Children.forEach` للمرور على كل ابن (child) في بنية البيانات `children`. وهي لا تُرجع أي قيمة وتشبه [الدالة `forEach` للمصفوفات (array).](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach) يمكنك استخدامها لتشغيل منطق مخصص مثل بناء مصفوفتك الخاصة.

<Sandpack>

```js
import SeparatorList from './SeparatorList.js';

export default function App() {
  return (
    <SeparatorList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </SeparatorList>
  );
}
```

```js src/SeparatorList.js active
import { Children } from 'react';

export default function SeparatorList({ children }) {
  const result = [];
  Children.forEach(children, (child, index) => {
    result.push(child);
    result.push(<hr key={index} />);
  });
  result.pop(); // Remove the last separator
  return result;
}
```

</Sandpack>

<Pitfall>

كما ذُكر سابقًا، لا توجد طريقة للحصول على مخرجات الـ render لـ component داخلي عند التعامل مع `children`. ولهذا [فمن الأفضل عادةً استخدام أحد الحلول البديلة.](#alternatives)

</Pitfall>

---

### عدّ الأبناء {/*counting-children*/}

استدعِ `Children.count(children)` لحساب عدد الأبناء (child).

<Sandpack>

```js
import RowList from './RowList.js';

export default function App() {
  return (
    <RowList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </RowList>
  );
}
```

```js src/RowList.js active
import { Children } from 'react';

export default function RowList({ children }) {
  return (
    <div className="RowList">
      <h1 className="RowListHeader">
        Total rows: {Children.count(children)}
      </h1>
      {Children.map(children, child =>
        <div className="Row">
          {child}
        </div>
      )}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.RowListHeader {
  padding-top: 5px;
  font-size: 25px;
  font-weight: bold;
  text-align: center;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

<Pitfall>

كما ذُكر سابقًا، لا توجد طريقة للحصول على مخرجات الـ render لـ component داخلي عند التعامل مع `children`. ولهذا [فمن الأفضل عادةً استخدام أحد الحلول البديلة.](#alternatives)

</Pitfall>

---

### تحويل الأبناء إلى مصفوفة {/*converting-children-to-an-array*/}

استدعِ `Children.toArray(children)` لتحويل بنية البيانات `children` إلى مصفوفة (array) JavaScript عادية. يتيح لك هذا التعامل مع المصفوفة باستخدام دوال المصفوفات المدمجة مثل [`filter`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) أو [`sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) أو [`reverse`.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse)

<Sandpack>

```js
import ReversedList from './ReversedList.js';

export default function App() {
  return (
    <ReversedList>
      <p>This is the first item.</p>
      <p>This is the second item.</p>
      <p>This is the third item.</p>
    </ReversedList>
  );
}
```

```js src/ReversedList.js active
import { Children } from 'react';

export default function ReversedList({ children }) {
  const result = Children.toArray(children);
  result.reverse();
  return result;
}
```

</Sandpack>

<Pitfall>

كما ذُكر سابقًا، لا توجد طريقة للحصول على مخرجات الـ render لـ component داخلي عند التعامل مع `children`. ولهذا [فمن الأفضل عادةً استخدام أحد الحلول البديلة.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

<Note>

يصف هذا القسم بدائل للـ API `Children` (بحرف `C` كبير) التي تُستورد هكذا:

```js
import { Children } from 'react';
```

لا تخلط بينه وبين [استخدام الـ prop `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) (بحرف `c` صغير)، فهذا أمر جيد ومشجَّع عليه.

</Note>

### إتاحة عدة components {/*exposing-multiple-components*/}

كثيرًا ما يؤدي التعامل مع الأبناء (child) بدوال `Children` إلى شيفرة هشّة. فعندما تمرّر أبناءً إلى component في JSX، فأنت لا تتوقع عادةً أن يتعامل الـ component مع كل ابن على حدة أو يحوّله.

حاول تجنب استخدام دوال `Children` متى أمكن. فمثلًا، إذا أردت أن يُلفّ كل ابن من أبناء `RowList` داخل `<div className="Row">`، فصدّر الـ component `Row`، ولُفّ كل صف فيه يدويًا هكذا:

<Sandpack>

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList>
      <Row>
        <p>This is the first item.</p>
      </Row>
      <Row>
        <p>This is the second item.</p>
      </Row>
      <Row>
        <p>This is the third item.</p>
      </Row>
    </RowList>
  );
}
```

```js src/RowList.js
export function RowList({ children }) {
  return (
    <div className="RowList">
      {children}
    </div>
  );
}

export function Row({ children }) {
  return (
    <div className="Row">
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

على خلاف استخدام `Children.map`، لا يلفّ هذا الأسلوب كل ابن تلقائيًا. **لكن لهذا الأسلوب ميزة مهمة مقارنةً بـ[المثال السابق الذي يستخدم `Children.map`](#transforming-children) لأنه يعمل حتى لو واصلت استخراج مزيد من الـ components.** فمثلًا، ما زال يعمل إذا استخرجت الـ component `MoreRows`:

<Sandpack>

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList>
      <Row>
        <p>This is the first item.</p>
      </Row>
      <MoreRows />
    </RowList>
  );
}

function MoreRows() {
  return (
    <>
      <Row>
        <p>This is the second item.</p>
      </Row>
      <Row>
        <p>This is the third item.</p>
      </Row>
    </>
  );
}
```

```js src/RowList.js
export function RowList({ children }) {
  return (
    <div className="RowList">
      {children}
    </div>
  );
}

export function Row({ children }) {
  return (
    <div className="Row">
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

لن يعمل هذا مع `Children.map` لأنها ستعدّ `<MoreRows />` ابنًا واحدًا (وصفًا واحدًا).

---

### قبول مصفوفة كائنات كـ prop {/*accepting-an-array-of-objects-as-a-prop*/}

يمكنك أيضًا تمرير مصفوفة (array) صراحةً كـ prop. فمثلًا، يقبل `RowList` هذا مصفوفة `rows` كـ prop:

<Sandpack>

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList rows={[
      { id: 'first', content: <p>This is the first item.</p> },
      { id: 'second', content: <p>This is the second item.</p> },
      { id: 'third', content: <p>This is the third item.</p> }
    ]} />
  );
}
```

```js src/RowList.js
export function RowList({ rows }) {
  return (
    <div className="RowList">
      {rows.map(row => (
        <div className="Row" key={row.id}>
          {row.content}
        </div>
      ))}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}
```

</Sandpack>

ولأن `rows` مصفوفة JavaScript عادية، يستطيع الـ component `RowList` استخدام دوال المصفوفات المدمجة عليها مثل [`map`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map).

يفيد هذا النمط بشكل خاص عندما تريد تمرير مزيد من المعلومات كبيانات منظَّمة مع الأبناء (child). في المثال أدناه، يستقبل الـ component `TabSwitcher` مصفوفة كائنات (object) كـ prop `tabs`:

<Sandpack>

```js
import TabSwitcher from './TabSwitcher.js';

export default function App() {
  return (
    <TabSwitcher tabs={[
      {
        id: 'first',
        header: 'First',
        content: <p>This is the first item.</p>
      },
      {
        id: 'second',
        header: 'Second',
        content: <p>This is the second item.</p>
      },
      {
        id: 'third',
        header: 'Third',
        content: <p>This is the third item.</p>
      }
    ]} />
  );
}
```

```js src/TabSwitcher.js
import { useState } from 'react';

export default function TabSwitcher({ tabs }) {
  const [selectedId, setSelectedId] = useState(tabs[0].id);
  const selectedTab = tabs.find(tab => tab.id === selectedId);
  return (
    <>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setSelectedId(tab.id)}
        >
          {tab.header}
        </button>
      ))}
      <hr />
      <div key={selectedId}>
        <h3>{selectedTab.header}</h3>
        {selectedTab.content}
      </div>
    </>
  );
}
```

</Sandpack>

على خلاف تمرير الأبناء كـ JSX، يتيح لك هذا الأسلوب ربط بيانات إضافية مثل `header` بكل عنصر. ولأنك تتعامل مع `tabs` مباشرةً وهي مصفوفة، فلا تحتاج إلى دوال `Children`.

---

### استدعاء render prop لتخصيص الـ render {/*calling-a-render-prop-to-customize-rendering*/}

بدلًا من إنتاج JSX لكل عنصر على حدة، يمكنك أيضًا تمرير دالة (function) تُرجع JSX واستدعاؤها عند الحاجة. في هذا المثال، يمرّر الـ component `App` دالة `renderContent` إلى الـ component `TabSwitcher`. ويستدعي `TabSwitcher` الدالة `renderContent` للتبويب المحدد فقط:

<Sandpack>

```js
import TabSwitcher from './TabSwitcher.js';

export default function App() {
  return (
    <TabSwitcher
      tabIds={['first', 'second', 'third']}
      getHeader={tabId => {
        return tabId[0].toUpperCase() + tabId.slice(1);
      }}
      renderContent={tabId => {
        return <p>This is the {tabId} item.</p>;
      }}
    />
  );
}
```

```js src/TabSwitcher.js
import { useState } from 'react';

export default function TabSwitcher({ tabIds, getHeader, renderContent }) {
  const [selectedId, setSelectedId] = useState(tabIds[0]);
  return (
    <>
      {tabIds.map((tabId) => (
        <button
          key={tabId}
          onClick={() => setSelectedId(tabId)}
        >
          {getHeader(tabId)}
        </button>
      ))}
      <hr />
      <div key={selectedId}>
        <h3>{getHeader(selectedId)}</h3>
        {renderContent(selectedId)}
      </div>
    </>
  );
}
```

</Sandpack>

يسمى أي prop مثل `renderContent` *render prop* لأنه prop يحدد كيفية عمل render لجزء من واجهة المستخدم. لكن ليس فيه ما هو خاص: فهو prop عادي صادف أنه دالة.

والـ render props دوال، فيمكنك تمرير معلومات إليها. فمثلًا، يمرّر هذا الـ component `RowList` قيمتي `id` و`index` لكل صف إلى الـ render prop `renderRow`، الذي يستخدم `index` لإبراز الصفوف الزوجية:

<Sandpack>

```js
import { RowList, Row } from './RowList.js';

export default function App() {
  return (
    <RowList
      rowIds={['first', 'second', 'third']}
      renderRow={(id, index) => {
        return (
          <Row isHighlighted={index % 2 === 0}>
            <p>This is the {id} item.</p>
          </Row>
        );
      }}
    />
  );
}
```

```js src/RowList.js
import { Fragment } from 'react';

export function RowList({ rowIds, renderRow }) {
  return (
    <div className="RowList">
      <h1 className="RowListHeader">
        Total rows: {rowIds.length}
      </h1>
      {rowIds.map((rowId, index) =>
        <Fragment key={rowId}>
          {renderRow(rowId, index)}
        </Fragment>
      )}
    </div>
  );
}

export function Row({ children, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {children}
    </div>
  );
}
```

```css
.RowList {
  display: flex;
  flex-direction: column;
  border: 2px solid grey;
  padding: 5px;
}

.RowListHeader {
  padding-top: 5px;
  font-size: 25px;
  font-weight: bold;
  text-align: center;
}

.Row {
  border: 2px dashed black;
  padding: 5px;
  margin: 5px;
}

.RowHighlighted {
  background: #ffa;
}
```

</Sandpack>

هذا مثال آخر على كيفية تعاون الـ component الأب (parent) والـ components الأبناء (child) دون التعامل مع الأبناء مباشرةً.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أمرّر component مخصصًا، لكن دوال `Children` لا تُظهر نتيجة الـ render الخاصة به {/*i-pass-a-custom-component-but-the-children-methods-dont-show-its-render-result*/}

لنفترض أنك مرّرت ابنين (child) إلى `RowList` هكذا:

```js
<RowList>
  <p>First item</p>
  <MoreRows />
</RowList>
```

إذا استدعيت `Children.count(children)` داخل `RowList` فستحصل على `2`. وحتى لو كان `MoreRows` يعرض عشرة عناصر مختلفة، أو أرجع `null`، فستبقى `Children.count(children)` تساوي `2`. فمن منظور `RowList`، هو «يرى» فقط شيفرة JSX التي استقبلها. ولا «يرى» الأجزاء الداخلية للـ component `MoreRows`.

يجعل هذا القيد استخراج الـ components صعبًا. ولهذا تُفضَّل [البدائل](#alternatives) على استخدام `Children`.
