---
title: تمرير البيانات بعمق باستخدام الـ context
---

<Intro>

عادةً ما تمرّر المعلومات من الـ component الأب (parent) إلى الـ component الابن (child) عبر الـ props. لكن تمرير الـ props قد يصبح مطوّلًا ومزعجًا إذا اضطررت إلى تمريرها عبر components كثيرة في الوسط، أو إذا احتاجت components كثيرة في تطبيقك إلى المعلومات نفسها. يتيح لك *الـ context* أن يوفّر الـ component الأب بعض المعلومات لأي component في الشجرة (tree) تحته، مهما كان عمقه، دون تمريرها صراحةً عبر الـ props.

</Intro>

<YouWillLearn>

- ما هو الـ "prop drilling"
- كيف تستبدل التمرير المتكرر للـ props بالـ context
- حالات الاستخدام الشائعة للـ context
- البدائل الشائعة للـ context

</YouWillLearn>

## مشكلة تمرير الـ props {/*the-problem-with-passing-props*/}

[تمرير الـ props](/learn/passing-props-to-a-component) طريقة ممتازة لتمرير البيانات صراحةً عبر شجرة (tree) واجهة المستخدم إلى الـ components التي تستخدمها.

لكن تمرير الـ props قد يصبح مطوّلًا ومزعجًا عندما تحتاج إلى تمرير prop ما بعمق في الشجرة، أو إذا احتاجت components كثيرة إلى الـ prop نفسه. فقد يكون أقرب سلف مشترك بعيدًا جدًا عن الـ components التي تحتاج إلى البيانات، وقد يؤدي [رفع الحالة إلى الأعلى (lifting state up)](/learn/sharing-state-between-components) إلى هذا الحد إلى وضع يُسمى "prop drilling".

<DiagramGroup>

<Diagram name="passing_data_lifting_state" height={160} width={608} captionPosition="top" alt="مخطط لشجرة من ثلاثة components. يحتوي الـ component الأب (parent) على فقاعة تمثل قيمة مظلَّلة باللون البنفسجي. تنتقل القيمة إلى كل من الابنين (child)، وكلاهما مظلَّل باللون البنفسجي." >

رفع الحالة إلى الأعلى

</Diagram>
<Diagram name="passing_data_prop_drilling" height={430} width={608} captionPosition="top" alt="مخطط لشجرة من عشر عقد (node)، لكل عقدة ابنان أو أقل. تحتوي العقدة الجذر على فقاعة تمثل قيمة مظلَّلة باللون البنفسجي. تنتقل القيمة إلى الابنين، وكلاهما يمرّر القيمة دون أن يحتويها. يمرّر الابن الأيسر القيمة إلى ابنيه وكلاهما مظلَّل باللون البنفسجي. ويمرّر الابن الأيمن للجذر القيمة إلى أحد ابنيه، وهو الأيمن المظلَّل باللون البنفسجي. ويمرّر ذلك الابن القيمة عبر ابنه الوحيد، الذي يمرّرها بدوره إلى ابنيه، وكلاهما مظلَّل باللون البنفسجي.">

prop drilling

</Diagram>

</DiagramGroup>

ألن يكون رائعًا لو وُجدت طريقة «لنقل» البيانات آنيًا إلى الـ components في الشجرة التي تحتاج إليها دون تمرير الـ props؟ مع ميزة الـ context في React، هذا ممكن!

## الـ context: بديل عن تمرير الـ props {/*context-an-alternative-to-passing-props*/}

يتيح الـ context للـ component الأب (parent) أن يوفّر البيانات للشجرة (tree) الواقعة تحته كلها. وللـ context استخدامات كثيرة. إليك مثالًا واحدًا. تأمّل الـ component `Heading` الذي يقبل `level` لتحديد حجمه:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Heading level={2}>Heading</Heading>
      <Heading level={3}>Sub-heading</Heading>
      <Heading level={4}>Sub-sub-heading</Heading>
      <Heading level={5}>Sub-sub-sub-heading</Heading>
      <Heading level={6}>Sub-sub-sub-sub-heading</Heading>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

لنفترض أنك تريد أن تكون العناوين المتعددة داخل `Section` الواحد بالحجم نفسه دائمًا:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

حاليًا، تمرّر الـ prop `level` إلى كل `<Heading>` على حدة:

```js
<Section>
  <Heading level={3}>About</Heading>
  <Heading level={3}>Photos</Heading>
  <Heading level={3}>Videos</Heading>
</Section>
```

سيكون جميلًا لو أمكنك تمرير الـ prop `level` إلى الـ component `<Section>` بدلًا من ذلك وحذفه من `<Heading>`. بهذه الطريقة تضمن أن تكون جميع العناوين في القسم نفسه بالحجم نفسه:

```js
<Section level={3}>
  <Heading>About</Heading>
  <Heading>Photos</Heading>
  <Heading>Videos</Heading>
</Section>
```

لكن كيف يعرف الـ component `<Heading>` مستوى أقرب `<Section>` إليه؟ **هذا يتطلب طريقة ما يستطيع بها الابن (child) أن «يطلب» بيانات من مكان ما أعلى منه في الشجرة.**

لا يمكنك فعل ذلك بالـ props وحدها. وهنا يأتي دور الـ context. ستفعل ذلك في ثلاث خطوات:

1. **أنشئ** context. (يمكنك تسميته `LevelContext`، لأنه خاص بمستوى العنوان.)
2. **استخدم** ذلك الـ context في الـ component الذي يحتاج إلى البيانات. (سيستخدم `Heading` الـ context `LevelContext`.)
3. **وفّر** ذلك الـ context من الـ component الذي يحدد البيانات. (سيوفّر `Section` الـ context `LevelContext`.)

يتيح الـ context للـ component الأب، حتى لو كان بعيدًا، أن يوفّر بعض البيانات للشجرة التي بداخله كلها.

<DiagramGroup>

<Diagram name="passing_data_context_close" height={160} width={608} captionPosition="top" alt="مخطط لشجرة من ثلاثة components. يحتوي الـ component الأب على فقاعة تمثل قيمة مظلَّلة باللون البرتقالي تنتقل إلى الابنين، وكلاهما مظلَّل باللون البرتقالي." >

استخدام الـ context مع أبناء قريبين

</Diagram>

<Diagram name="passing_data_context_far" height={430} width={608} captionPosition="top" alt="مخطط لشجرة من عشر عقد (node)، لكل عقدة ابنان أو أقل. تحتوي العقدة الأب الجذر على فقاعة تمثل قيمة مظلَّلة باللون البرتقالي. تنتقل القيمة مباشرةً إلى أربع أوراق وأحد الـ components الوسيطة في الشجرة، وكلها مظلَّلة باللون البرتقالي. أما الـ components الوسيطة الأخرى فليست مظلَّلة.">

استخدام الـ context مع أبناء بعيدين

</Diagram>

</DiagramGroup>

### الخطوة 1: أنشئ الـ context {/*step-1-create-the-context*/}

أولًا، عليك إنشاء الـ context. وستحتاج إلى **تصديره من ملف** لتتمكن الـ components لديك من استخدامه:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading level={1}>Title</Heading>
      <Section>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Heading level={2}>Heading</Heading>
        <Section>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Heading level={3}>Sub-heading</Heading>
          <Section>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
            <Heading level={4}>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
export default function Heading({ level, children }) {
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js active
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

الوسيط (argument) الوحيد لـ `createContext` هو القيمة _الافتراضية_. هنا يشير `1` إلى أكبر مستوى للعناوين، لكن يمكنك تمرير أي نوع من القيم (حتى كائن (object)). ستعرف أهمية القيمة الافتراضية في الخطوة التالية.

### الخطوة 2: استخدم الـ context {/*step-2-use-the-context*/}

استورد الـ Hook `useContext` من React واستورد الـ context:

```js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';
```

حاليًا، يقرأ الـ component `Heading` الـ prop `level` من الـ props:

```js
export default function Heading({ level, children }) {
  // ...
}
```

بدلًا من ذلك، احذف الـ prop `level` واقرأ القيمة من الـ context الذي استوردته للتو، `LevelContext`:

```js {2}
export default function Heading({ children }) {
  const level = useContext(LevelContext);
  // ...
}
```

`useContext` هو Hook. وكما هي الحال مع `useState` و`useReducer`، لا يمكنك استدعاء الـ Hook إلا مباشرةً داخل الـ component في React (وليس داخل الحلقات أو الشروط). **يخبر `useContext` React أن الـ component `Heading` يريد قراءة `LevelContext`.**

وبما أن الـ component `Heading` لم يعد يملك الـ prop `level`، فلم تعد بحاجة إلى تمرير الـ prop `level` إلى `Heading` في JSX هكذا:

```js
<Section>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
</Section>
```

حدّث JSX بحيث يستقبله `Section` بدلًا من ذلك:

```jsx
<Section level={4}>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
</Section>
```

للتذكير، هذا هو الترميز (markup) الذي كنت تحاول جعله يعمل:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

لاحظ أن هذا المثال لا يعمل تمامًا بعد! فجميع العناوين بالحجم نفسه لأنه **رغم أنك *تستخدم* الـ context، فإنك لم *توفّره* بعد.** React لا يعرف من أين يحصل عليه!

إذا لم توفّر الـ context، فسيستخدم React القيمة الافتراضية التي حددتها في الخطوة السابقة. في هذا المثال، حددت `1` وسيطًا (argument) لـ `createContext`، لذا يُرجع `useContext(LevelContext)` القيمة `1`، فتصبح كل تلك العناوين `<h1>`. لنصلح هذه المشكلة بأن يوفّر كل `Section` الـ context الخاص به.

### الخطوة 3: وفّر الـ context {/*step-3-provide-the-context*/}

يعرض الـ component `Section` حاليًا الـ children الخاصة به:

```js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

**غلّفها بـ context provider** لتوفّر لها `LevelContext`:

```js {1,6,8}
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

يخبر هذا React: «إذا طلب أي component داخل هذا `<Section>` الـ `LevelContext`، فأعطه هذا `level`.» وسيستخدم الـ component قيمة أقرب `<LevelContext>` فوقه في شجرة (tree) واجهة المستخدم.

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section level={1}>
      <Heading>Title</Heading>
      <Section level={2}>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section level={3}>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section level={4}>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { LevelContext } from './LevelContext.js';

export default function Section({ level, children }) {
  return (
    <section className="section">
      <LevelContext value={level}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(1);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

النتيجة هي نفسها نتيجة الشيفرة الأصلية، لكنك لم تحتج إلى تمرير الـ prop `level` إلى كل component `Heading`! بل «يستنتج» مستوى عنوانه بسؤال أقرب `Section` فوقه:

1. تمرّر الـ prop `level` إلى `<Section>`.
2. يغلّف `Section` الـ children الخاصة به بـ `<LevelContext value={level}>`.
3. يسأل `Heading` عن أقرب قيمة لـ `LevelContext` فوقه باستخدام `useContext(LevelContext)`.

## استخدام الـ context وتوفيره من الـ component نفسه {/*using-and-providing-context-from-the-same-component*/}

حاليًا، لا يزال عليك تحديد `level` لكل قسم يدويًا:

```js
export default function Page() {
  return (
    <Section level={1}>
      ...
      <Section level={2}>
        ...
        <Section level={3}>
          ...
```

وبما أن الـ context يتيح لك قراءة المعلومات من component أعلى، يمكن لكل `Section` أن يقرأ `level` من `Section` الذي فوقه، ويمرّر `level + 1` للأسفل تلقائيًا. إليك كيف يمكنك فعل ذلك:

```js src/Section.js {5,8}
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

بهذا التغيير، لا تحتاج إلى تمرير الـ prop `level` *لا* إلى `<Section>` *ولا* إلى `<Heading>`:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function Page() {
  return (
    <Section>
      <Heading>Title</Heading>
      <Section>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Heading>Heading</Heading>
        <Section>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Heading>Sub-heading</Heading>
          <Section>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
            <Heading>Sub-sub-heading</Heading>
          </Section>
        </Section>
      </Section>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children }) {
  const level = useContext(LevelContext);
  return (
    <section className="section">
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}
```

</Sandpack>

الآن يقرأ كل من `Heading` و`Section` الـ `LevelContext` ليعرفا مدى «عمقهما». ويغلّف `Section` الـ children الخاصة به بـ `LevelContext` ليحدد أن كل ما بداخله في مستوى «أعمق».

<Note>

يستخدم هذا المثال مستويات العناوين لأنها تُظهر بصريًا كيف يمكن للـ components المتداخلة (nested) تجاوز الـ context. لكن الـ context مفيد في حالات استخدام كثيرة أخرى أيضًا. يمكنك تمرير أي معلومات تحتاج إليها الشجرة (tree) الفرعية كلها: سمة الألوان الحالية، والمستخدم المسجّل دخوله حاليًا، وهكذا.

</Note>

## يمرّ الـ context عبر الـ components الوسيطة {/*context-passes-through-intermediate-components*/}

يمكنك إدراج أي عدد تشاء من الـ components بين الـ component الذي يوفّر الـ context والـ component الذي يستخدمه. ويشمل ذلك الـ components المدمجة مثل `<div>` والـ components التي قد تبنيها بنفسك.

في هذا المثال، يُعرض الـ component `Post` نفسه (ذو الحد المتقطع) في مستويي تداخل مختلفين. لاحظ أن `<Heading>` بداخله يحصل على مستواه تلقائيًا من أقرب `<Section>`:

<Sandpack>

```js
import Heading from './Heading.js';
import Section from './Section.js';

export default function ProfilePage() {
  return (
    <Section>
      <Heading>My Profile</Heading>
      <Post
        title="Hello traveller!"
        body="Read about my adventures."
      />
      <AllPosts />
    </Section>
  );
}

function AllPosts() {
  return (
    <Section>
      <Heading>Posts</Heading>
      <RecentPosts />
    </Section>
  );
}

function RecentPosts() {
  return (
    <Section>
      <Heading>Recent Posts</Heading>
      <Post
        title="Flavors of Lisbon"
        body="...those pastéis de nata!"
      />
      <Post
        title="Buenos Aires in the rhythm of tango"
        body="I loved it!"
      />
    </Section>
  );
}

function Post({ title, body }) {
  return (
    <Section isFancy={true}>
      <Heading>
        {title}
      </Heading>
      <p><i>{body}</i></p>
    </Section>
  );
}
```

```js src/Section.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Section({ children, isFancy }) {
  const level = useContext(LevelContext);
  return (
    <section className={
      'section ' +
      (isFancy ? 'fancy' : '')
    }>
      <LevelContext value={level + 1}>
        {children}
      </LevelContext>
    </section>
  );
}
```

```js src/Heading.js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';

export default function Heading({ children }) {
  const level = useContext(LevelContext);
  switch (level) {
    case 0:
      throw Error('Heading must be inside a Section!');
    case 1:
      return <h1>{children}</h1>;
    case 2:
      return <h2>{children}</h2>;
    case 3:
      return <h3>{children}</h3>;
    case 4:
      return <h4>{children}</h4>;
    case 5:
      return <h5>{children}</h5>;
    case 6:
      return <h6>{children}</h6>;
    default:
      throw Error('Unknown level: ' + level);
  }
}
```

```js src/LevelContext.js
import { createContext } from 'react';

export const LevelContext = createContext(0);
```

```css
.section {
  padding: 10px;
  margin: 5px;
  border-radius: 5px;
  border: 1px solid #aaa;
}

.fancy {
  border: 4px dashed pink;
}
```

</Sandpack>

لم تفعل شيئًا خاصًا لكي يعمل هذا. فالـ component `Section` يحدد الـ context للشجرة (tree) داخله، لذا يمكنك إدراج `<Heading>` في أي مكان وسيكون بالحجم الصحيح. جرّب ذلك في الـ sandbox أعلاه!

**يتيح لك الـ context كتابة components «تتكيف مع محيطها» وتعرض نفسها بشكل مختلف بحسب _المكان_ (أو بعبارة أخرى، _الـ context_) الذي تُعرض فيه.**

قد تذكّرك طريقة عمل الـ context بـ [وراثة خصائص (property) CSS.](https://developer.mozilla.org/en-US/docs/Web/CSS/inheritance) ففي CSS، يمكنك تحديد `color: blue` لعنصر (element) `<div>`، وسترث أي عقدة DOM (DOM node) بداخله، مهما كان عمقها، ذلك اللون ما لم تتجاوزه عقدة DOM أخرى في الوسط بـ `color: green`. وبالمثل، في React، الطريقة الوحيدة لتجاوز context قادم من الأعلى هي تغليف الـ children بـ context provider بقيمة مختلفة.

وفي CSS، لا تتجاوز الخصائص المختلفة مثل `color` و`background-color` بعضها بعضًا. يمكنك ضبط `color` لكل عناصر `<div>` على الأحمر دون التأثير في `background-color`. وبالمثل، **لا تتجاوز الـ contexts المختلفة في React بعضها بعضًا.** فكل context تنشئه بـ `createContext()` منفصل تمامًا عن غيره، ويربط بين الـ components التي تستخدم *ذلك الـ context بعينه* أو توفّره. ويمكن لـ component واحد استخدام contexts مختلفة كثيرة أو توفيرها دون مشكلة.

## قبل أن تستخدم الـ context {/*before-you-use-context*/}

استخدام الـ context مغرٍ جدًا! لكن هذا يعني أيضًا أنه من السهل جدًا الإفراط في استخدامه. **مجرد حاجتك إلى تمرير بعض الـ props عبر عدة مستويات لا يعني أن عليك وضع تلك المعلومات في الـ context.**

إليك بعض البدائل التي ينبغي أن تفكر فيها قبل استخدام الـ context:

1. **ابدأ بـ [تمرير الـ props.](/learn/passing-props-to-a-component)** إذا كانت الـ components لديك غير بسيطة، فليس غريبًا أن تمرّر اثني عشر prop عبر اثني عشر component. قد يبدو ذلك مرهقًا، لكنه يوضّح تمامًا أي الـ components تستخدم أي بيانات! وسيسعد من يصون شيفرتك بأنك جعلت تدفق البيانات صريحًا عبر الـ props.
2. **استخرج الـ components و[مرّر JSX بوصفه `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) إليها.** إذا كنت تمرّر بعض البيانات عبر طبقات كثيرة من الـ components الوسيطة التي لا تستخدم تلك البيانات (وتمررها للأسفل فقط)، فهذا يعني غالبًا أنك نسيت استخراج بعض الـ components في الطريق. فمثلًا، ربما تمرّر props بيانات مثل `posts` إلى components بصرية لا تستخدمها مباشرةً، مثل `<Layout posts={posts} />`. بدلًا من ذلك، اجعل `Layout` يستقبل `children` كـ prop، واعرض `<Layout><Posts posts={posts} /></Layout>`. يقلّل هذا عدد الطبقات بين الـ component الذي يحدد البيانات والـ component الذي يحتاج إليها.

إذا لم ينجح أي من هذين الأسلوبين معك، ففكّر في الـ context.

## حالات استخدام الـ context {/*use-cases-for-context*/}

* **السمات (Theming):** إذا كان تطبيقك يتيح للمستخدم تغيير مظهره (مثل الوضع الداكن)، يمكنك وضع context provider في أعلى تطبيقك، واستخدام ذلك الـ context في الـ components التي تحتاج إلى ضبط مظهرها المرئي.
* **الحساب الحالي:** قد تحتاج components كثيرة إلى معرفة المستخدم المسجّل دخوله حاليًا. ووضعه في الـ context يجعل قراءته في أي مكان من الشجرة (tree) مريحة. وتتيح بعض التطبيقات أيضًا العمل بعدة حسابات في الوقت نفسه (مثل كتابة تعليق بوصفك مستخدمًا آخر). في هذه الحالات، قد يكون من المريح تغليف جزء من واجهة المستخدم بـ provider متداخل (nested) بقيمة مختلفة للحساب الحالي.
* **الـ routing:** تستخدم معظم حلول الـ routing الـ context داخليًا لحفظ المسار الحالي. وبهذه الطريقة «يعرف» كل رابط ما إذا كان نشطًا أم لا. وإذا بنيت router خاصًا بك، فقد ترغب في فعل ذلك أيضًا.
* **إدارة الحالة:** مع نمو تطبيقك، قد ينتهي بك الأمر بكثير من الحالة (state) قرب أعلى التطبيق. وقد ترغب components بعيدة كثيرة في الأسفل في تغييرها. ومن الشائع [استخدام reducer مع الـ context](/learn/scaling-up-with-reducer-and-context) لإدارة الحالة المعقدة وتمريرها إلى الـ components البعيدة دون عناء كبير.

الـ context غير مقصور على القيم الثابتة. فإذا مرّرت قيمة مختلفة في الـ render التالي، فسيحدّث React جميع الـ components التي تقرؤها في الأسفل! ولهذا يُستخدم الـ context غالبًا مع الحالة.

وبوجه عام، إذا احتاجت components بعيدة في أجزاء مختلفة من الشجرة إلى معلومة ما، فهذا مؤشر جيد على أن الـ context سيفيدك.

<Recap>

* يتيح الـ context للـ component أن يوفّر بعض المعلومات للشجرة الواقعة تحته كلها.
* لتمرير context:
  1. أنشئه وصدّره باستخدام `export const MyContext = createContext(defaultValue)`.
  2. مرّره إلى الـ Hook `useContext(MyContext)` لقراءته في أي component ابن (child)، مهما كان عمقه.
  3. غلّف الـ children بـ `<MyContext value={...}>` لتوفيره من component أب (parent).
* يمرّ الـ context عبر أي components في الوسط.
* يتيح لك الـ context كتابة components «تتكيف مع محيطها».
* قبل أن تستخدم الـ context، جرّب تمرير الـ props أو تمرير JSX بوصفه `children`.

</Recap>

<Challenges>

#### استبدل prop drilling بالـ context {/*replace-prop-drilling-with-context*/}

في هذا المثال، يؤدي تبديل خانة الاختيار إلى تغيير الـ prop `imageSize` الممرَّر إلى كل `<PlaceImage>`. وحالة (state) خانة الاختيار محفوظة في الـ component `App` في المستوى الأعلى، لكن كل `<PlaceImage>` يحتاج إلى معرفتها.

حاليًا، يمرّر `App` الـ prop `imageSize` إلى `List`، الذي يمرره إلى كل `Place`، الذي يمرره إلى `PlaceImage`. احذف الـ prop `imageSize`، ومرّره بدلًا من ذلك من الـ component `App` مباشرةً إلى `PlaceImage`.

يمكنك تعريف الـ context في `Context.js`.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List imageSize={imageSize} />
    </>
  )
}

function List({ imageSize }) {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place
        place={place}
        imageSize={imageSize}
      />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place, imageSize }) {
  return (
    <>
      <PlaceImage
        place={place}
        imageSize={imageSize}
      />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place, imageSize }) {
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js

```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people."',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

</Sandpack>

<Solution>

احذف الـ prop `imageSize` من جميع الـ components.

أنشئ `ImageSizeContext` وصدّره من `Context.js`. ثم غلّف `List` بـ `<ImageSizeContext value={imageSize}>` لتمرير القيمة للأسفل، واستخدم `useContext(ImageSizeContext)` لقراءتها في `PlaceImage`:

<Sandpack>

```js src/App.js
import { useState, useContext } from 'react';
import { places } from './data.js';
import { getImageUrl } from './utils.js';
import { ImageSizeContext } from './Context.js';

export default function App() {
  const [isLarge, setIsLarge] = useState(false);
  const imageSize = isLarge ? 150 : 100;
  return (
    <ImageSizeContext
      value={imageSize}
    >
      <label>
        <input
          type="checkbox"
          checked={isLarge}
          onChange={e => {
            setIsLarge(e.target.checked);
          }}
        />
        Use large images
      </label>
      <hr />
      <List />
    </ImageSizeContext>
  )
}

function List() {
  const listItems = places.map(place =>
    <li key={place.id}>
      <Place place={place} />
    </li>
  );
  return <ul>{listItems}</ul>;
}

function Place({ place }) {
  return (
    <>
      <PlaceImage place={place} />
      <p>
        <b>{place.name}</b>
        {': ' + place.description}
      </p>
    </>
  );
}

function PlaceImage({ place }) {
  const imageSize = useContext(ImageSizeContext);
  return (
    <img
      src={getImageUrl(place)}
      alt={place.name}
      width={imageSize}
      height={imageSize}
    />
  );
}
```

```js src/Context.js
import { createContext } from 'react';

export const ImageSizeContext = createContext(500);
```

```js src/data.js
export const places = [{
  id: 0,
  name: 'Bo-Kaap in Cape Town, South Africa',
  description: 'The tradition of choosing bright colors for houses began in the late 20th century.',
  imageId: 'K9HVAGH'
}, {
  id: 1,
  name: 'Rainbow Village in Taichung, Taiwan',
  description: 'To save the houses from demolition, Huang Yung-Fu, a local resident, painted all 1,200 of them in 1924.',
  imageId: '9EAYZrt'
}, {
  id: 2,
  name: 'Macromural de Pachuca, Mexico',
  description: 'One of the largest murals in the world covering homes in a hillside neighborhood.',
  imageId: 'DgXHVwu'
}, {
  id: 3,
  name: 'Selarón Staircase in Rio de Janeiro, Brazil',
  description: 'This landmark was created by Jorge Selarón, a Chilean-born artist, as a "tribute to the Brazilian people".',
  imageId: 'aeO3rpI'
}, {
  id: 4,
  name: 'Burano, Italy',
  description: 'The houses are painted following a specific color system dating back to 16th century.',
  imageId: 'kxsph5C'
}, {
  id: 5,
  name: 'Chefchaouen, Marocco',
  description: 'There are a few theories on why the houses are painted blue, including that the color repels mosquitos or that it symbolizes sky and heaven.',
  imageId: 'rTqKo46'
}, {
  id: 6,
  name: 'Gamcheon Culture Village in Busan, South Korea',
  description: 'In 2009, the village was converted into a cultural hub by painting the houses and featuring exhibitions and art installations.',
  imageId: 'ZfQOOzf'
}];
```

```js src/utils.js
export function getImageUrl(place) {
  return (
    'https://react.dev/images/docs/scientists/' +
    place.imageId +
    'l.jpg'
  );
}
```

```css
ul { list-style-type: none; padding: 0px 10px; }
li {
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  align-items: center;
}
```

</Sandpack>

لاحظ أن الـ components في الوسط لم تعد بحاجة إلى تمرير `imageSize`.

</Solution>

</Challenges>
