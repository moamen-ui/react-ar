---
title: cloneElement
---

<Pitfall>

استخدام `cloneElement` غير شائع وقد يؤدي إلى شيفرة هشّة. [اطّلع على البدائل الشائعة.](#alternatives)

</Pitfall>

<Intro>

تتيح لك `cloneElement` إنشاء عنصر (element) React جديد انطلاقًا من عنصر آخر.

```js
const clonedElement = cloneElement(element, props, ...children)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `cloneElement(element, props, ...children)` {/*cloneelement*/}

استدعِ `cloneElement` لإنشاء عنصر (element) React مبنيّ على `element`، لكن بـ props و`children` مختلفة:

```js
import { cloneElement } from 'react';

// ...
const clonedElement = cloneElement(
  <Row title="Cabbage">
    Hello
  </Row>,
  { isHighlighted: true },
  'Goodbye'
);

console.log(clonedElement); // <Row title="Cabbage" isHighlighted={true}>Goodbye</Row>
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `element`: يجب أن يكون الوسيط `element` عنصر (element) React صالحًا. فمثلًا، قد يكون عقدة (node) JSX مثل `<Something />`، أو نتيجة استدعاء [`createElement`](/reference/react/createElement)، أو نتيجة استدعاء `cloneElement` آخر.

* `props`: يجب أن يكون الوسيط `props` كائنًا (object) أو `null`. إذا مرّرت `null`، فسيحتفظ العنصر المستنسخ بكل `element.props` الأصلية. وإلا، فسيفضّل العنصر المُرجَع، لكل prop في الكائن `props`، القيمةَ الواردة من `props` على القيمة الواردة من `element.props`. وتُملأ بقية الـ props من `element.props` الأصلية. وإذا مرّرت `props.key` أو `props.ref`، فستحلّان محل الأصليتين.

* **اختياري** `...children`: صفر أو أكثر من العُقد الابنة (child). يمكن أن تكون أي عُقد React، ومنها عناصر React والسلاسل النصية (string) والأرقام و[الـ portals](/reference/react-dom/createPortal) والعُقد الفارغة (`null` و`undefined` و`true` و`false`) ومصفوفات (array) عُقد React. وإذا لم تمرّر أي وسائط `...children`، فستُحفظ `element.props.children` الأصلية.

#### القيمة المُرجعة {/*returns*/}

تُرجع `cloneElement` كائن (object) عنصر (element) React له بعض الخصائص (property):

* `type`: مثل `element.type`.
* `props`: نتيجة الدمج السطحي بين `element.props` والـ `props` التي مرّرتها لتحلّ محلها.
* `ref`: قيمة `element.ref` الأصلية، ما لم تُستبدل بـ `props.ref`.
* `key`: قيمة `element.key` الأصلية، ما لم تُستبدل بـ `props.key`.

عادةً ستُرجع العنصر من الـ component الخاص بك أو تجعله ابنًا (child) لعنصر آخر. ورغم أنه يمكنك قراءة خصائص العنصر، فالأفضل أن تتعامل مع كل عنصر بعد إنشائه على أنه معتم (opaque)، وألّا تفعل به سوى عمل render له.

#### محاذير {/*caveats*/}

* استنساخ عنصر (element) **لا يعدّل العنصر الأصلي.**

* لا ينبغي أن **تمرّر الـ children كوسائط (argument) متعددة إلى `cloneElement` إلا إذا كانت كلها معروفة مسبقًا وثابتة،** مثل `cloneElement(element, null, child1, child2, child3)`. أما إذا كانت الـ children ديناميكية، فمرّر المصفوفة (array) كاملة وسيطًا ثالثًا: `cloneElement(element, null, listItems)`. وهذا يضمن أن يحذّرك React من [غياب `key`](/learn/rendering-lists#keeping-list-items-in-order-with-key) في أي قوائم ديناميكية. أما القوائم الثابتة فلا حاجة إلى ذلك فيها لأنها لا يُعاد ترتيبها أبدًا.

* تجعل `cloneElement` تتبّع تدفق البيانات أصعب، لذا **جرّب [البدائل](#alternatives) بدلًا منها.**

---

## الاستخدام {/*usage*/}

### استبدال الـ props لعنصر {/*overriding-props-of-an-element*/}

لاستبدال الـ props الخاصة بـ <CodeStep step={1}>عنصر (element) React</CodeStep> ما، مرّره إلى `cloneElement` مع <CodeStep step={2}>الـ props التي تريد استبدالها</CodeStep>:

```js [[1, 5, "<Row title=\\"Cabbage\\" />"], [2, 6, "{ isHighlighted: true }"], [3, 4, "clonedElement"]]
import { cloneElement } from 'react';

// ...
const clonedElement = cloneElement(
  <Row title="Cabbage" />,
  { isHighlighted: true }
);
```

هنا، سيكون <CodeStep step={3}>العنصر المستنسخ</CodeStep> الناتج هو `<Row title="Cabbage" isHighlighted={true} />`.

**لنتتبّع مثالًا لنرى متى تكون مفيدة.**

تخيّل component اسمه `List` يعرض [`children`](/learn/passing-props-to-a-component#passing-jsx-as-children) الخاصة به على شكل قائمة من الصفوف القابلة للتحديد، مع زر "Next" يغيّر الصف المحدد. يحتاج الـ component `List` إلى عرض الصف `Row` المحدد بشكل مختلف، لذا يستنسخ كل ابن `<Row>` تلقّاه، ويضيف إليه الـ prop الإضافي `isHighlighted: true` أو `isHighlighted: false`:

```js {6-8}
export default function List({ children }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {Children.map(children, (child, index) =>
        cloneElement(child, {
          isHighlighted: index === selectedIndex
        })
      )}
```

لنفترض أن JSX الأصلي الذي يتلقاه `List` يبدو هكذا:

```js {2-4}
<List>
  <Row title="Cabbage" />
  <Row title="Garlic" />
  <Row title="Apple" />
</List>
```

باستنساخ الـ children، يستطيع `List` تمرير معلومات إضافية إلى كل `Row` بداخله. وتبدو النتيجة هكذا:

```js {4,8,12}
<List>
  <Row
    title="Cabbage"
    isHighlighted={true}
  />
  <Row
    title="Garlic"
    isHighlighted={false}
  />
  <Row
    title="Apple"
    isHighlighted={false}
  />
</List>
```

لاحظ كيف يؤدي الضغط على "Next" إلى تحديث حالة (state) `List` وتمييز صف مختلف:

<Sandpack>

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List>
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
        />
      )}
    </List>
  );
}
```

```js src/List.js active
import { Children, cloneElement, useState } from 'react';

export default function List({ children }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {Children.map(children, (child, index) =>
        cloneElement(child, {
          isHighlighted: index === selectedIndex
        })
      )}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % Children.count(children)
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

</Sandpack>

وخلاصة القول، استنسخ `List` عناصر `<Row />` التي تلقّاها وأضاف إليها prop إضافيًا.

<Pitfall>

استنساخ الـ children يجعل من الصعب معرفة كيف تتدفق البيانات عبر تطبيقك. جرّب أحد [البدائل.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

### تمرير البيانات باستخدام الـ render prop {/*passing-data-with-a-render-prop*/}

بدلًا من استخدام `cloneElement`، فكّر في قبول *render prop* مثل `renderItem`. هنا يتلقى `List` الـ prop `renderItem`. ويستدعي `List` الدالة `renderItem` لكل عنصر ويمرّر `isHighlighted` وسيطًا (argument):

```js {1,7}
export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return renderItem(item, isHighlighted);
      })}
```

يُسمّى الـ prop `renderItem` "render prop" لأنه prop يحدّد كيفية عمل render لشيء ما. فمثلًا، يمكنك تمرير دالة `renderItem` تعرض `<Row>` بالقيمة المعطاة لـ `isHighlighted`:

```js {3,7}
<List
  items={products}
  renderItem={(product, isHighlighted) =>
    <Row
      key={product.id}
      title={product.title}
      isHighlighted={isHighlighted}
    />
  }
/>
```

والنتيجة النهائية هي نفسها كما في `cloneElement`:

```js {4,8,12}
<List>
  <Row
    title="Cabbage"
    isHighlighted={true}
  />
  <Row
    title="Garlic"
    isHighlighted={false}
  />
  <Row
    title="Apple"
    isHighlighted={false}
  />
</List>
```

لكن يمكنك هنا تتبّع مصدر قيمة `isHighlighted` بوضوح.

<Sandpack>

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List
      items={products}
      renderItem={(product, isHighlighted) =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={isHighlighted}
        />
      }
    />
  );
}
```

```js src/List.js active
import { useState } from 'react';

export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return renderItem(item, isHighlighted);
      })}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % items.length
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

</Sandpack>

يُفضَّل هذا النمط على `cloneElement` لأنه أكثر وضوحًا.

---

### تمرير البيانات عبر الـ context {/*passing-data-through-context*/}

بديل آخر لـ `cloneElement` هو [تمرير البيانات عبر الـ context.](/learn/passing-data-deeply-with-context)


فمثلًا، يمكنك استدعاء [`createContext`](/reference/react/createContext) لتعريف `HighlightContext`:

```js
export const HighlightContext = createContext(false);
```

يمكن للـ component `List` أن يلفّ كل عنصر يعرضه داخل الـ provider الخاص بـ `HighlightContext`:

```js {8,10}
export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return (
          <HighlightContext key={item.id} value={isHighlighted}>
            {renderItem(item)}
          </HighlightContext>
        );
      })}
```

بهذا الأسلوب، لا يحتاج `Row` إلى تلقّي الـ prop `isHighlighted` إطلاقًا. بل يقرأ الـ context:

```js src/Row.js {2}
export default function Row({ title }) {
  const isHighlighted = useContext(HighlightContext);
  // ...
```

وهذا يتيح للـ component المستدعي ألّا يعرف أمر تمرير `isHighlighted` إلى `<Row>` ولا يشغل باله به:

```js {4}
<List
  items={products}
  renderItem={product =>
    <Row title={product.title} />
  }
/>
```

وبدلًا من ذلك، ينسّق `List` و`Row` منطق التمييز عبر الـ context.

<Sandpack>

```js
import List from './List.js';
import Row from './Row.js';
import { products } from './data.js';

export default function App() {
  return (
    <List
      items={products}
      renderItem={(product) =>
        <Row title={product.title} />
      }
    />
  );
}
```

```js src/List.js active
import { useState } from 'react';
import { HighlightContext } from './HighlightContext.js';

export default function List({ items, renderItem }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div className="List">
      {items.map((item, index) => {
        const isHighlighted = index === selectedIndex;
        return (
          <HighlightContext
            key={item.id}
            value={isHighlighted}
          >
            {renderItem(item)}
          </HighlightContext>
        );
      })}
      <hr />
      <button onClick={() => {
        setSelectedIndex(i =>
          (i + 1) % items.length
        );
      }}>
        Next
      </button>
    </div>
  );
}
```

```js src/Row.js
import { useContext } from 'react';
import { HighlightContext } from './HighlightContext.js';

export default function Row({ title }) {
  const isHighlighted = useContext(HighlightContext);
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/HighlightContext.js
import { createContext } from 'react';

export const HighlightContext = createContext(false);
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

</Sandpack>

[اقرأ المزيد عن تمرير البيانات عبر الـ context.](/reference/react/useContext#passing-data-deeply-into-the-tree)

---

### استخراج المنطق إلى custom Hook {/*extracting-logic-into-a-custom-hook*/}

نهج آخر يمكنك تجربته هو استخراج المنطق "غير البصري" إلى الـ Hook الخاص بك، واستخدام المعلومات التي يُرجعها الـ Hook لتحديد ما يُعرض. فمثلًا، يمكنك كتابة custom Hook `useList` هكذا:

```js
import { useState } from 'react';

export default function useList(items) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  function onNext() {
    setSelectedIndex(i =>
      (i + 1) % items.length
    );
  }

  const selected = items[selectedIndex];
  return [selected, onNext];
}
```

ثم يمكنك استخدامه هكذا:

```js {2,9,13}
export default function App() {
  const [selected, onNext] = useList(products);
  return (
    <div className="List">
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={selected === product}
        />
      )}
      <hr />
      <button onClick={onNext}>
        Next
      </button>
    </div>
  );
}
```

تدفق البيانات هنا صريح، لكن الحالة (state) موجودة داخل الـ custom Hook `useList` الذي يمكنك استخدامه من أي component:

<Sandpack>

```js
import Row from './Row.js';
import useList from './useList.js';
import { products } from './data.js';

export default function App() {
  const [selected, onNext] = useList(products);
  return (
    <div className="List">
      {products.map(product =>
        <Row
          key={product.id}
          title={product.title}
          isHighlighted={selected === product}
        />
      )}
      <hr />
      <button onClick={onNext}>
        Next
      </button>
    </div>
  );
}
```

```js src/useList.js
import { useState } from 'react';

export default function useList(items) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  function onNext() {
    setSelectedIndex(i =>
      (i + 1) % items.length
    );
  }

  const selected = items[selectedIndex];
  return [selected, onNext];
}
```

```js src/Row.js
export default function Row({ title, isHighlighted }) {
  return (
    <div className={[
      'Row',
      isHighlighted ? 'RowHighlighted' : ''
    ].join(' ')}>
      {title}
    </div>
  );
}
```

```js src/data.js
export const products = [
  { title: 'Cabbage', id: 1 },
  { title: 'Garlic', id: 2 },
  { title: 'Apple', id: 3 },
];
```

```css
.List {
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

.RowHighlighted {
  background: #ffa;
}

button {
  height: 40px;
  font-size: 20px;
}
```

</Sandpack>

هذا النهج مفيد بشكل خاص إذا أردت إعادة استخدام هذا المنطق بين components مختلفة.
