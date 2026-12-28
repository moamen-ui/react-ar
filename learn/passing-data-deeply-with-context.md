---
title: تمرير البيانات بعمق باستخدام السياق
---

<Intro>

عادةً ما تمرّر المعلومات من المكوّن الأب إلى المكوّن الابن عبر الخصائص (props). لكن تمرير الخصائص قد يصبح مطوّلًا ومزعجًا إذا اضطررت إلى تمريرها عبر مكوّنات كثيرة في الوسط، أو إذا احتاجت مكوّنات كثيرة في تطبيقك إلى المعلومات نفسها. يتيح لك *السياق (context)* أن يوفّر المكوّن الأب بعض المعلومات لأي مكوّن في الشجرة تحته، مهما كان عمقه، دون تمريرها صراحةً عبر الخصائص.

</Intro>

<YouWillLearn>

- ما هو «حفر الخصائص» (prop drilling)
- كيف تستبدل التمرير المتكرر للخصائص بالسياق
- حالات الاستخدام الشائعة للسياق
- البدائل الشائعة للسياق

</YouWillLearn>

## مشكلة تمرير الخصائص {/*the-problem-with-passing-props*/}

[تمرير الخصائص](/learn/passing-props-to-a-component) طريقة ممتازة لتمرير البيانات صراحةً عبر شجرة واجهة المستخدم إلى المكوّنات التي تستخدمها.

لكن تمرير الخصائص قد يصبح مطوّلًا ومزعجًا عندما تحتاج إلى تمرير خاصية ما بعمق في الشجرة، أو إذا احتاجت مكوّنات كثيرة إلى الخاصية نفسها. فقد يكون أقرب سلف مشترك بعيدًا جدًا عن المكوّنات التي تحتاج إلى البيانات، وقد يؤدي [رفع الحالة للأعلى](/learn/sharing-state-between-components) إلى هذا الحد إلى وضع يُسمى «حفر الخصائص» (prop drilling).

<DiagramGroup>

<Diagram name="passing_data_lifting_state" height={160} width={608} captionPosition="top" alt="مخطط لشجرة من ثلاثة مكوّنات. يحتوي المكوّن الأب على فقاعة تمثل قيمة مظلَّلة باللون البنفسجي. تنتقل القيمة إلى كل من الابنين، وكلاهما مظلَّل باللون البنفسجي." >

رفع الحالة للأعلى

</Diagram>
<Diagram name="passing_data_prop_drilling" height={430} width={608} captionPosition="top" alt="مخطط لشجرة من عشر عقد، لكل عقدة ابنان أو أقل. تحتوي العقدة الجذر على فقاعة تمثل قيمة مظلَّلة باللون البنفسجي. تنتقل القيمة إلى الابنين، وكلاهما يمرّر القيمة دون أن يحتويها. يمرّر الابن الأيسر القيمة إلى ابنيه وكلاهما مظلَّل باللون البنفسجي. ويمرّر الابن الأيمن للجذر القيمة إلى أحد ابنيه، وهو الأيمن المظلَّل باللون البنفسجي. ويمرّر ذلك الابن القيمة عبر ابنه الوحيد، الذي يمرّرها بدوره إلى ابنيه، وكلاهما مظلَّل باللون البنفسجي.">

حفر الخصائص

</Diagram>

</DiagramGroup>

ألن يكون رائعًا لو وُجدت طريقة «لنقل» البيانات آنيًا إلى المكوّنات في الشجرة التي تحتاج إليها دون تمرير الخصائص؟ مع ميزة السياق في React، هذا ممكن!

## السياق: بديل عن تمرير الخصائص {/*context-an-alternative-to-passing-props*/}

يتيح السياق للمكوّن الأب أن يوفّر البيانات للشجرة الواقعة تحته كلها. وللسياق استخدامات كثيرة. إليك مثالًا واحدًا. تأمّل المكوّن `Heading` الذي يقبل `level` لتحديد حجمه:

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

حاليًا، تمرّر الخاصية `level` إلى كل `<Heading>` على حدة:

```js
<Section>
  <Heading level={3}>About</Heading>
  <Heading level={3}>Photos</Heading>
  <Heading level={3}>Videos</Heading>
</Section>
```

سيكون جميلًا لو أمكنك تمرير الخاصية `level` إلى المكوّن `<Section>` بدلًا من ذلك وحذفها من `<Heading>`. بهذه الطريقة تضمن أن تكون جميع العناوين في القسم نفسه بالحجم نفسه:

```js
<Section level={3}>
  <Heading>About</Heading>
  <Heading>Photos</Heading>
  <Heading>Videos</Heading>
</Section>
```

لكن كيف يعرف المكوّن `<Heading>` مستوى أقرب `<Section>` إليه؟ **هذا يتطلب طريقة ما يستطيع بها الابن أن «يطلب» بيانات من مكان ما أعلى منه في الشجرة.**

لا يمكنك فعل ذلك بالخصائص وحدها. وهنا يأتي دور السياق. ستفعل ذلك في ثلاث خطوات:

1. **أنشئ** سياقًا. (يمكنك تسميته `LevelContext`، لأنه خاص بمستوى العنوان.)
2. **استخدم** ذلك السياق في المكوّن الذي يحتاج إلى البيانات. (سيستخدم `Heading` السياق `LevelContext`.)
3. **وفّر** ذلك السياق من المكوّن الذي يحدد البيانات. (سيوفّر `Section` السياق `LevelContext`.)

يتيح السياق للمكوّن الأب، حتى لو كان بعيدًا، أن يوفّر بعض البيانات للشجرة التي بداخله كلها.

<DiagramGroup>

<Diagram name="passing_data_context_close" height={160} width={608} captionPosition="top" alt="مخطط لشجرة من ثلاثة مكوّنات. يحتوي المكوّن الأب على فقاعة تمثل قيمة مظلَّلة باللون البرتقالي تنتقل إلى الابنين، وكلاهما مظلَّل باللون البرتقالي." >

استخدام السياق مع أبناء قريبين

</Diagram>

<Diagram name="passing_data_context_far" height={430} width={608} captionPosition="top" alt="مخطط لشجرة من عشر عقد، لكل عقدة ابنان أو أقل. تحتوي العقدة الأب الجذر على فقاعة تمثل قيمة مظلَّلة باللون البرتقالي. تنتقل القيمة مباشرةً إلى أربع أوراق ومكوّن وسيط واحد في الشجرة، وكلها مظلَّلة باللون البرتقالي. أما المكوّنات الوسيطة الأخرى فليست مظلَّلة.">

استخدام السياق مع أبناء بعيدين

</Diagram>

</DiagramGroup>

### الخطوة 1: أنشئ السياق {/*step-1-create-the-context*/}

أولًا، عليك إنشاء السياق. وستحتاج إلى **تصديره من ملف** لتتمكن مكوّناتك من استخدامه:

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

الوسيط الوحيد لـ `createContext` هو القيمة _الافتراضية_. هنا يشير `1` إلى أكبر مستوى للعناوين، لكن يمكنك تمرير أي نوع من القيم (حتى كائن). ستعرف أهمية القيمة الافتراضية في الخطوة التالية.

### الخطوة 2: استخدم السياق {/*step-2-use-the-context*/}

استورد الخطّاف `useContext` من React واستورد السياق الخاص بك:

```js
import { useContext } from 'react';
import { LevelContext } from './LevelContext.js';
```

حاليًا، يقرأ المكوّن `Heading` الخاصية `level` من الخصائص:

```js
export default function Heading({ level, children }) {
  // ...
}
```

بدلًا من ذلك، احذف الخاصية `level` واقرأ القيمة من السياق الذي استوردته للتو، `LevelContext`:

```js {2}
export default function Heading({ children }) {
  const level = useContext(LevelContext);
  // ...
}
```

`useContext` خطّاف. وكما هي الحال مع `useState` و`useReducer`، لا يمكنك استدعاء الخطّاف إلا مباشرةً داخل مكوّن React (وليس داخل الحلقات أو الشروط). **يخبر `useContext` React أن المكوّن `Heading` يريد قراءة `LevelContext`.**

وبما أن المكوّن `Heading` لم يعد يملك الخاصية `level`، فلم تعد بحاجة إلى تمرير الخاصية `level` إلى `Heading` في JSX هكذا:

```js
<Section>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
  <Heading level={4}>Sub-sub-heading</Heading>
</Section>
```

حدّث JSX بحيث يستقبلها `Section` بدلًا من ذلك:

```jsx
<Section level={4}>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
  <Heading>Sub-sub-heading</Heading>
</Section>
```

للتذكير، هذا هو الترميز الذي كنت تحاول جعله يعمل:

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

لاحظ أن هذا المثال لا يعمل تمامًا بعد! فجميع العناوين بالحجم نفسه لأنه **رغم أنك *تستخدم* السياق، فإنك لم *توفّره* بعد.** React لا يعرف من أين يحصل عليه!

إذا لم توفّر السياق، فسيستخدم React القيمة الافتراضية التي حددتها في الخطوة السابقة. في هذا المثال، حددت `1` وسيطًا لـ `createContext`، لذا يُرجع `useContext(LevelContext)` القيمة `1`، فتصبح كل تلك العناوين `<h1>`. لنصلح هذه المشكلة بأن يوفّر كل `Section` سياقه الخاص.

### الخطوة 3: وفّر السياق {/*step-3-provide-the-context*/}

يصيّر المكوّن `Section` حاليًا أبناءه:

```js
export default function Section({ children }) {
  return (
    <section className="section">
      {children}
    </section>
  );
}
```

**غلّفهم بمزوّد سياق (context provider)** لتوفّر لهم `LevelContext`:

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

يخبر هذا React: «إذا طلب أي مكوّن داخل هذا `<Section>` السياق `LevelContext`، فأعطه هذا `level`.» وسيستخدم المكوّن قيمة أقرب `<LevelContext>` فوقه في شجرة واجهة المستخدم.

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

النتيجة هي نفسها نتيجة الشيفرة الأصلية، لكنك لم تحتج إلى تمرير الخاصية `level` إلى كل مكوّن `Heading`! بل «يستنتج» مستوى عنوانه بسؤال أقرب `Section` فوقه:

1. تمرّر الخاصية `level` إلى `<Section>`.
2. يغلّف `Section` أبناءه بـ `<LevelContext value={level}>`.
3. يسأل `Heading` عن أقرب قيمة لـ `LevelContext` فوقه باستخدام `useContext(LevelContext)`.

## استخدام السياق وتوفيره من المكوّن نفسه {/*using-and-providing-context-from-the-same-component*/}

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

وبما أن السياق يتيح لك قراءة المعلومات من مكوّن أعلى، يمكن لكل `Section` أن يقرأ `level` من `Section` الذي فوقه، ويمرّر `level + 1` للأسفل تلقائيًا. إليك كيف يمكنك فعل ذلك:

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

بهذا التغيير، لا تحتاج إلى تمرير الخاصية `level` *لا* إلى `<Section>` *ولا* إلى `<Heading>`:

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

الآن يقرأ كل من `Heading` و`Section` السياق `LevelContext` ليعرفا مدى «عمقهما». ويغلّف `Section` أبناءه بـ `LevelContext` ليحدد أن كل ما بداخله في مستوى «أعمق».

<Note>

يستخدم هذا المثال مستويات العناوين لأنها تُظهر بصريًا كيف يمكن للمكوّنات المتداخلة تجاوز السياق. لكن السياق مفيد في حالات استخدام كثيرة أخرى أيضًا. يمكنك تمرير أي معلومات تحتاج إليها الشجرة الفرعية كلها: سمة الألوان الحالية، والمستخدم المسجّل دخوله حاليًا، وهكذا.

</Note>

## يمرّ السياق عبر المكوّنات الوسيطة {/*context-passes-through-intermediate-components*/}

يمكنك إدراج أي عدد تشاء من المكوّنات بين المكوّن الذي يوفّر السياق والمكوّن الذي يستخدمه. ويشمل ذلك المكوّنات المدمجة مثل `<div>` والمكوّنات التي قد تبنيها بنفسك.

في هذا المثال، يُصيَّر المكوّن `Post` نفسه (ذو الحد المتقطع) في مستويي تداخل مختلفين. لاحظ أن `<Heading>` بداخله يحصل على مستواه تلقائيًا من أقرب `<Section>`:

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

لم تفعل شيئًا خاصًا لكي يعمل هذا. فالمكوّن `Section` يحدد السياق للشجرة داخله، لذا يمكنك إدراج `<Heading>` في أي مكان وسيكون بالحجم الصحيح. جرّب ذلك في بيئة التجربة أعلاه!

**يتيح لك السياق كتابة مكوّنات «تتكيف مع محيطها» وتعرض نفسها بشكل مختلف بحسب _المكان_ (أو بعبارة أخرى، _السياق_) الذي تُصيَّر فيه.**

قد تذكّرك طريقة عمل السياق بـ [وراثة خصائص CSS.](https://developer.mozilla.org/en-US/docs/Web/CSS/inheritance) ففي CSS، يمكنك تحديد `color: blue` لعنصر `<div>`، وسترث أي عقدة DOM بداخله، مهما كان عمقها، ذلك اللون ما لم تتجاوزه عقدة DOM أخرى في الوسط بـ `color: green`. وبالمثل، في React، الطريقة الوحيدة لتجاوز سياق قادم من الأعلى هي تغليف الأبناء بمزوّد سياق بقيمة مختلفة.

وفي CSS، لا تتجاوز الخصائص المختلفة مثل `color` و`background-color` بعضها بعضًا. يمكنك ضبط `color` لكل عناصر `<div>` على الأحمر دون التأثير في `background-color`. وبالمثل، **لا تتجاوز سياقات React المختلفة بعضها بعضًا.** فكل سياق تنشئه بـ `createContext()` منفصل تمامًا عن غيره، ويربط بين المكوّنات التي تستخدم *ذلك السياق بعينه* أو توفّره. ويمكن لمكوّن واحد استخدام سياقات مختلفة كثيرة أو توفيرها دون مشكلة.

## قبل أن تستخدم السياق {/*before-you-use-context*/}

استخدام السياق مغرٍ جدًا! لكن هذا يعني أيضًا أنه من السهل جدًا الإفراط في استخدامه. **مجرد حاجتك إلى تمرير بعض الخصائص عبر عدة مستويات لا يعني أن عليك وضع تلك المعلومات في السياق.**

إليك بعض البدائل التي ينبغي أن تفكر فيها قبل استخدام السياق:

1. **ابدأ بـ [تمرير الخصائص.](/learn/passing-props-to-a-component)** إذا كانت مكوّناتك غير بسيطة، فليس غريبًا أن تمرّر اثنتي عشرة خاصية عبر اثني عشر مكوّنًا. قد يبدو ذلك مرهقًا، لكنه يوضّح تمامًا أي المكوّنات تستخدم أي بيانات! وسيسعد من يصون شيفرتك بأنك جعلت تدفق البيانات صريحًا عبر الخصائص.
2. **استخرج المكوّنات و[مرّر JSX بوصفه `children`](/learn/passing-props-to-a-component#passing-jsx-as-children) إليها.** إذا كنت تمرّر بعض البيانات عبر طبقات كثيرة من المكوّنات الوسيطة التي لا تستخدم تلك البيانات (وتمررها للأسفل فقط)، فهذا يعني غالبًا أنك نسيت استخراج بعض المكوّنات في الطريق. فمثلًا، ربما تمرّر خصائص بيانات مثل `posts` إلى مكوّنات بصرية لا تستخدمها مباشرةً، مثل `<Layout posts={posts} />`. بدلًا من ذلك، اجعل `Layout` يستقبل `children` كخاصية، وصيّر `<Layout><Posts posts={posts} /></Layout>`. يقلّل هذا عدد الطبقات بين المكوّن الذي يحدد البيانات والمكوّن الذي يحتاج إليها.

إذا لم ينجح أي من هذين الأسلوبين معك، ففكّر في السياق.

## حالات استخدام السياق {/*use-cases-for-context*/}

* **السمات (Theming):** إذا كان تطبيقك يتيح للمستخدم تغيير مظهره (مثل الوضع الداكن)، يمكنك وضع مزوّد سياق في أعلى تطبيقك، واستخدام ذلك السياق في المكوّنات التي تحتاج إلى ضبط مظهرها المرئي.
* **الحساب الحالي:** قد تحتاج مكوّنات كثيرة إلى معرفة المستخدم المسجّل دخوله حاليًا. ووضعه في السياق يجعل قراءته في أي مكان من الشجرة مريحة. وتتيح بعض التطبيقات أيضًا العمل بعدة حسابات في الوقت نفسه (مثل كتابة تعليق بوصفك مستخدمًا آخر). في هذه الحالات، قد يكون من المريح تغليف جزء من واجهة المستخدم بمزوّد متداخل بقيمة مختلفة للحساب الحالي.
* **التوجيه (Routing):** تستخدم معظم حلول التوجيه السياق داخليًا لحفظ المسار الحالي. وبهذه الطريقة «يعرف» كل رابط ما إذا كان نشطًا أم لا. وإذا بنيت موجّهًا (router) خاصًا بك، فقد ترغب في فعل ذلك أيضًا.
* **إدارة الحالة:** مع نمو تطبيقك، قد ينتهي بك الأمر بكثير من الحالة قرب أعلى التطبيق. وقد ترغب مكوّنات بعيدة كثيرة في الأسفل في تغييرها. ومن الشائع [استخدام مخفِّض (reducer) مع السياق](/learn/scaling-up-with-reducer-and-context) لإدارة الحالة المعقدة وتمريرها إلى المكوّنات البعيدة دون عناء كبير.

السياق غير مقصور على القيم الثابتة. فإذا مرّرت قيمة مختلفة في التصيير التالي، فسيحدّث React جميع المكوّنات التي تقرؤها في الأسفل! ولهذا يُستخدم السياق غالبًا مع الحالة.

وبوجه عام، إذا احتاجت مكوّنات بعيدة في أجزاء مختلفة من الشجرة إلى معلومة ما، فهذا مؤشر جيد على أن السياق سيفيدك.

<Recap>

* يتيح السياق للمكوّن أن يوفّر بعض المعلومات للشجرة الواقعة تحته كلها.
* لتمرير سياق:
  1. أنشئه وصدّره باستخدام `export const MyContext = createContext(defaultValue)`.
  2. مرّره إلى الخطّاف `useContext(MyContext)` لقراءته في أي مكوّن ابن، مهما كان عمقه.
  3. غلّف الأبناء بـ `<MyContext value={...}>` لتوفيره من مكوّن أب.
* يمرّ السياق عبر أي مكوّنات في الوسط.
* يتيح لك السياق كتابة مكوّنات «تتكيف مع محيطها».
* قبل أن تستخدم السياق، جرّب تمرير الخصائص أو تمرير JSX بوصفه `children`.

</Recap>

<Challenges>

#### استبدل حفر الخصائص بالسياق {/*replace-prop-drilling-with-context*/}

في هذا المثال، يؤدي تبديل خانة الاختيار إلى تغيير الخاصية `imageSize` الممرَّرة إلى كل `<PlaceImage>`. وحالة خانة الاختيار محفوظة في المكوّن `App` في المستوى الأعلى، لكن كل `<PlaceImage>` يحتاج إلى معرفتها.

حاليًا، يمرّر `App` الخاصية `imageSize` إلى `List`، الذي يمررها إلى كل `Place`، الذي يمررها إلى `PlaceImage`. احذف الخاصية `imageSize`، ومرّرها بدلًا من ذلك من المكوّن `App` مباشرةً إلى `PlaceImage`.

يمكنك تعريف السياق في `Context.js`.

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

احذف الخاصية `imageSize` من جميع المكوّنات.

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

لاحظ أن المكوّنات في الوسط لم تعد بحاجة إلى تمرير `imageSize`.

</Solution>

</Challenges>
