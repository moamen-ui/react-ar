---
title: الحفاظ على الحالة وإعادة ضبطها
---

<Intro>

الحالة (state) معزولة بين الـ components. يتتبع React أي حالة تنتمي إلى أي component بناءً على موضع الـ component في شجرة (tree) واجهة المستخدم. ويمكنك التحكم في وقت الحفاظ على الحالة ووقت إعادة ضبطها بين الـ re-renders.

</Intro>

<YouWillLearn>

* متى يختار React الحفاظ على الحالة أو إعادة ضبطها
* كيف تجبر React على إعادة ضبط حالة الـ component
* كيف تؤثر المفاتيح (key) والأنواع (type) في الحفاظ على الحالة

</YouWillLearn>

## الحالة مرتبطة بموضع في شجرة الـ render {/*state-is-tied-to-a-position-in-the-tree*/}

يبني React [أشجار (tree) الـ render](/learn/understanding-your-ui-as-a-tree#the-render-tree) لبنية الـ components في واجهة المستخدم.

عندما تمنح الـ component حالة (state)، قد تظن أن الحالة «تعيش» داخل الـ component. لكن الحالة في الحقيقة محفوظة داخل React. ويربط React كل قطعة حالة يحتفظ بها بالـ component الصحيح بحسب موضع ذلك الـ component في شجرة الـ render.

هنا لا توجد سوى وسم JSX واحد هو `<Counter />`، لكنه يُعرض في موضعين مختلفين:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const counter = <Counter />;
  return (
    <div>
      {counter}
      {counter}
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

هكذا يبدو ذلك على شكل شجرة:

<DiagramGroup>

<Diagram name="preserving_state_tree" height={248} width={395} alt="رسم تخطيطي لشجرة من الـ components في React. العقدة (node) الجذر (root) موسومة بـ'div' ولها ابنان (child). كل من الابنين موسوم بـ'Counter' ويحتوي كل منهما على فقاعة حالة موسومة بـ'count' بقيمة 0.">

شجرة React

</Diagram>

</DiagramGroup>

**هذان عدّادان منفصلان لأن كلًا منهما يُعرض في موضعه الخاص في الشجرة.** لا تحتاج عادةً إلى التفكير في هذه المواضع لاستخدام React، لكن قد يفيدك فهم طريقة عمله.

في React، لكل component على الشاشة حالة معزولة تمامًا. فمثلًا، إذا عرضت اثنين من الـ components `Counter` جنبًا إلى جنب، فسيحصل كل منهما على حالتَي `score` و`hover` الخاصتين به والمستقلتين.

جرّب النقر على العدّادين ولاحظ أنهما لا يؤثران في بعضهما:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  return (
    <div>
      <Counter />
      <Counter />
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

كما ترى، عند تحديث أحد العدّادين، لا تُحدَّث إلا حالة ذلك الـ component:


<DiagramGroup>

<Diagram name="preserving_state_increment" height={248} width={441} alt="رسم تخطيطي لشجرة من الـ components في React. العقدة الجذر موسومة بـ'div' ولها ابنان. الابن الأيسر موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. الابن الأيمن موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 1. فقاعة حالة الابن الأيمن مظلَّلة بالأصفر للإشارة إلى أن قيمتها تحدّثت.">

تحديث الحالة

</Diagram>

</DiagramGroup>


سيحتفظ React بالحالة ما دمت تعرض الـ component نفسه في الموضع نفسه من الشجرة. ولترى ذلك، زد العدّادين، ثم أزل الـ component الثاني بإلغاء تحديد مربع الاختيار «Render the second counter»، ثم أعده بتحديده مرة أخرى:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [showB, setShowB] = useState(true);
  return (
    <div>
      <Counter />
      {showB && <Counter />}
      <label>
        <input
          type="checkbox"
          checked={showB}
          onChange={e => {
            setShowB(e.target.checked)
          }}
        />
        Render the second counter
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

لاحظ كيف تختفي حالة العدّاد الثاني تمامًا في اللحظة التي تتوقف فيها عن عرضه. وذلك لأن React يدمّر حالة الـ component عندما يزيله.

<DiagramGroup>

<Diagram name="preserving_state_remove_component" height={253} width={422} alt="رسم تخطيطي لشجرة من الـ components في React. العقدة الجذر موسومة بـ'div' ولها ابنان. الابن الأيسر موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. الابن الأيمن مفقود، وفي مكانه صورة 'poof' صفراء تبرز أن الـ component حُذف من الشجرة.">

حذف component

</Diagram>

</DiagramGroup>

عندما تحدد «Render the second counter»، يُهيَّأ `Counter` ثانٍ وحالته من الصفر (`score = 0`) ويُضاف إلى الـ DOM.

<DiagramGroup>

<Diagram name="preserving_state_add_component" height={258} width={500} alt="رسم تخطيطي لشجرة من الـ components في React. العقدة الجذر موسومة بـ'div' ولها ابنان. الابن الأيسر موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. الابن الأيمن موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. عقدة الابن الأيمن بأكملها مظلَّلة بالأصفر، للإشارة إلى أنها أُضيفت للتو إلى الشجرة.">

إضافة component

</Diagram>

</DiagramGroup>

**يحافظ React على حالة الـ component ما دام يُعرض في موضعه في شجرة واجهة المستخدم.** وإذا أُزيل، أو عُرض component مختلف في الموضع نفسه، فإن React يتخلص من حالته.

## الـ component نفسه في الموضع نفسه يحافظ على الحالة {/*same-component-at-the-same-position-preserves-state*/}

في هذا المثال، يوجد وسما `<Counter />` مختلفان:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <Counter isFancy={true} />
      ) : (
        <Counter isFancy={false} />
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

عندما تحدد مربع الاختيار أو تلغي تحديده، لا يُعاد ضبط حالة (state) العدّاد. سواء كانت `isFancy` تساوي `true` أو `false`، يكون لديك دائمًا `<Counter />` على أنه أول ابن (child) للعنصر (element) `div` الذي يُرجعه الـ root component `App`:

<DiagramGroup>

<Diagram name="preserving_state_same_component" height={461} width={600} alt="رسم تخطيطي بقسمين يفصل بينهما سهم انتقال. يحتوي كل قسم على تخطيط من الـ components يضم أبًا (parent) موسومًا بـ'App' يحتوي على فقاعة حالة موسومة بـ isFancy. لهذا الـ component ابن واحد موسوم بـ'div'، يؤدي إلى فقاعة prop تحتوي على isFancy (مظلَّلة بالبنفسجي) تُمرَّر إلى الابن الوحيد. الابن الأخير موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 3 في كلا الرسمين. في القسم الأيسر من الرسم لا شيء مظلَّل وقيمة حالة الأب isFancy هي false. في القسم الأيمن من الرسم تغيّرت قيمة حالة الأب isFancy إلى true وهي مظلَّلة بالأصفر، وكذلك فقاعة الـ props أسفلها التي تغيّرت قيمة isFancy فيها أيضًا إلى true.">

تحديث حالة `App` لا يعيد ضبط `Counter` لأن `Counter` يبقى في الموضع نفسه

</Diagram>

</DiagramGroup>


إنه الـ component نفسه في الموضع نفسه، لذا فهو من منظور React العدّاد نفسه.

<Pitfall>

تذكّر أن **ما يهم React هو الموضع في شجرة (tree) واجهة المستخدم، وليس في ترميز (markup) JSX!** يحتوي هذا الـ component على عبارتَي `return` بوسمَي `<Counter />` مختلفين داخل `if` وخارجها:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  if (isFancy) {
    return (
      <div>
        <Counter isFancy={true} />
        <label>
          <input
            type="checkbox"
            checked={isFancy}
            onChange={e => {
              setIsFancy(e.target.checked)
            }}
          />
          Use fancy styling
        </label>
      </div>
    );
  }
  return (
    <div>
      <Counter isFancy={false} />
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

قد تتوقع أن يُعاد ضبط الحالة عندما تحدد مربع الاختيار، لكن هذا لا يحدث! والسبب أن **وسمَي `<Counter />` هذين يُعرضان في الموضع نفسه.** لا يعرف React أين وضعت الشروط في دالتك (function). كل ما «يراه» هو الشجرة التي تُرجعها.

في الحالتين، يُرجع الـ component `App` عنصر `<div>` يكون `<Counter />` أول ابن له. وبالنسبة إلى React، فإن لهذين العدّادين «العنوان» نفسه: أول ابن لأول ابن للجذر (root). وهكذا يطابق React بينهما بين الـ render السابق والـ render التالي، بغض النظر عن كيفية بنائك لمنطقك.

</Pitfall>

## الـ components المختلفة في الموضع نفسه تعيد ضبط الحالة {/*different-components-at-the-same-position-reset-state*/}

في هذا المثال، يؤدي تحديد مربع الاختيار إلى استبدال `<Counter>` بـ`<p>`:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isPaused, setIsPaused] = useState(false);
  return (
    <div>
      {isPaused ? (
        <p>See you later!</p>
      ) : (
        <Counter />
      )}
      <label>
        <input
          type="checkbox"
          checked={isPaused}
          onChange={e => {
            setIsPaused(e.target.checked)
          }}
        />
        Take a break
      </label>
    </div>
  );
}

function Counter() {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

هنا تبدّل بين أنواع (type) _مختلفة_ من الـ components في الموضع نفسه. في البداية كان أول ابن للعنصر (element) `<div>` يحتوي على `Counter`. لكن عندما بدّلته بـ`p`، أزال React العنصر `Counter` من شجرة (tree) واجهة المستخدم ودمّر حالته (state).

<DiagramGroup>

<Diagram name="preserving_state_diff_pt1" height={290} width={753} alt="رسم تخطيطي بثلاثة أقسام، بينها أسهم انتقال. يحتوي القسم الأول على component React موسوم بـ'div' له ابن (child) وحيد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 3. القسم الأوسط فيه الأب (parent) 'div' نفسه، لكن الـ component الابن حُذف الآن، كما تشير صورة 'proof' صفراء. القسم الثالث فيه الأب 'div' نفسه مرة أخرى، وله الآن ابن جديد موسوم بـ'p' ومظلَّل بالأصفر.">

عندما يتغير `Counter` إلى `p`، يُحذف `Counter` ويُضاف `p`

</Diagram>

</DiagramGroup>

<DiagramGroup>

<Diagram name="preserving_state_diff_pt2" height={290} width={753} alt="رسم تخطيطي بثلاثة أقسام، بينها أسهم انتقال. يحتوي القسم الأول على component React موسوم بـ'p'. القسم الأوسط فيه الأب 'div' نفسه، لكن الـ component الابن حُذف الآن، كما تشير صورة 'proof' صفراء. القسم الثالث فيه الأب 'div' نفسه مرة أخرى، وله الآن ابن جديد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0، ومظلَّل بالأصفر.">

عند التبديل مرة أخرى، يُحذف `p` ويُضاف `Counter`

</Diagram>

</DiagramGroup>

كما أن **عرض component مختلف في الموضع نفسه يعيد ضبط حالة شجرته الفرعية (subtree) بالكامل.** ولترى كيف يعمل ذلك، زد العدّاد ثم حدد مربع الاختيار:

<Sandpack>

```js
import { useState } from 'react';

export default function App() {
  const [isFancy, setIsFancy] = useState(false);
  return (
    <div>
      {isFancy ? (
        <div>
          <Counter isFancy={true} />
        </div>
      ) : (
        <section>
          <Counter isFancy={false} />
        </section>
      )}
      <label>
        <input
          type="checkbox"
          checked={isFancy}
          onChange={e => {
            setIsFancy(e.target.checked)
          }}
        />
        Use fancy styling
      </label>
    </div>
  );
}

function Counter({ isFancy }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }
  if (isFancy) {
    className += ' fancy';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
label {
  display: block;
  clear: both;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
  float: left;
}

.fancy {
  border: 5px solid gold;
  color: #ff6767;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

يُعاد ضبط حالة العدّاد عند النقر على مربع الاختيار. ورغم أنك تعرض `Counter`، فإن أول ابن للعنصر `div` يتغير من `section` إلى `div`. وعندما أُزيل الابن `section` من الـ DOM، دُمّرت الشجرة بأكملها تحته (بما فيها `Counter` وحالته) أيضًا.

<DiagramGroup>

<Diagram name="preserving_state_diff_same_pt1" height={350} width={794} alt="رسم تخطيطي بثلاثة أقسام، بينها أسهم انتقال. يحتوي القسم الأول على component React موسوم بـ'div' له ابن وحيد موسوم بـ'section'، وله بدوره ابن وحيد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 3. القسم الأوسط فيه الأب 'div' نفسه، لكن الـ components الابنة حُذفت الآن، كما تشير صورة 'proof' صفراء. القسم الثالث فيه الأب 'div' نفسه مرة أخرى، وله الآن ابن جديد موسوم بـ'div' ومظلَّل بالأصفر، وله أيضًا ابن جديد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0، وكلها مظلَّلة بالأصفر.">

عندما يتغير `section` إلى `div`، يُحذف `section` ويُضاف `div` الجديد

</Diagram>

</DiagramGroup>

<DiagramGroup>

<Diagram name="preserving_state_diff_same_pt2" height={350} width={794} alt="رسم تخطيطي بثلاثة أقسام، بينها أسهم انتقال. يحتوي القسم الأول على component React موسوم بـ'div' له ابن وحيد موسوم بـ'div'، وله بدوره ابن وحيد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. القسم الأوسط فيه الأب 'div' نفسه، لكن الـ components الابنة حُذفت الآن، كما تشير صورة 'proof' صفراء. القسم الثالث فيه الأب 'div' نفسه مرة أخرى، وله الآن ابن جديد موسوم بـ'section' ومظلَّل بالأصفر، وله أيضًا ابن جديد موسوم بـ'Counter' يحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0، وكلها مظلَّلة بالأصفر.">

عند التبديل مرة أخرى، يُحذف `div` ويُضاف `section` الجديد

</Diagram>

</DiagramGroup>

وكقاعدة عامة، **إذا أردت الحفاظ على الحالة بين الـ re-renders، فيجب أن «تتطابق» بنية شجرتك** من render إلى آخر. وإذا اختلفت البنية، تُدمَّر الحالة لأن React يدمّر الحالة عندما يزيل component من الشجرة.

<Pitfall>

ولهذا السبب لا ينبغي لك أن تعرّف الـ function components بعضها داخل بعض.

هنا يُعرَّف الـ function component `MyTextField` *داخل* `MyComponent`:

<Sandpack>

```js {expectedErrors: {'react-compiler': [7]}}
import { useState } from 'react';

export default function MyComponent() {
  const [counter, setCounter] = useState(0);

  function MyTextField() {
    const [text, setText] = useState('');

    return (
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
    );
  }

  return (
    <>
      <MyTextField />
      <button onClick={() => {
        setCounter(counter + 1)
      }}>Clicked {counter} times</button>
    </>
  );
}
```

</Sandpack>


في كل مرة تنقر فيها على الزر، تختفي حالة حقل الإدخال! والسبب أن دالة (function) `MyTextField` *مختلفة* تُنشأ مع كل render لـ`MyComponent`. أي أنك تعرض component *مختلفًا* في الموضع نفسه، فيعيد React ضبط كل الحالة تحته. ويؤدي هذا إلى أخطاء ومشكلات في الأداء. ولتجنب هذه المشكلة، **صرّح عن الـ function components دائمًا في المستوى الأعلى، ولا تضع تعريفاتها بعضها داخل بعض.**

</Pitfall>

## إعادة ضبط الحالة في الموضع نفسه {/*resetting-state-at-the-same-position*/}

افتراضيًا، يحافظ React على حالة (state) الـ component ما دام يبقى في الموضع نفسه. وعادةً يكون هذا بالضبط ما تريده، لذا فمن المنطقي أن يكون السلوك الافتراضي. لكنك قد ترغب أحيانًا في إعادة ضبط حالة component. تأمل هذا التطبيق الذي يتيح للاعبَين تتبع نتيجتيهما في كل دور:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter person="Taylor" />
      ) : (
        <Counter person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

حاليًا، عندما تغيّر اللاعب، تبقى النتيجة محفوظة. يظهر العدّادان `Counter` في الموضع نفسه، لذا يراهما React على أنهما *العدّاد نفسه* وقد تغيّر الـ prop `person` الخاص به.

لكن من الناحية المفاهيمية، يجب أن يكونا في هذا التطبيق عدّادين منفصلين. قد يظهران في المكان نفسه في واجهة المستخدم، لكن أحدهما عدّاد لـ Taylor والآخر لـ Sarah.

هناك طريقتان لإعادة ضبط الحالة عند التبديل بينهما:

1. عرض الـ components في مواضع مختلفة
2. منح كل component هوية صريحة باستخدام `key`


### الخيار 1: عرض الـ component في مواضع مختلفة {/*option-1-rendering-a-component-in-different-positions*/}

إذا أردت أن يكون هذان العدّادان `Counter` مستقلين، يمكنك عرضهما في موضعين مختلفين:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA &&
        <Counter person="Taylor" />
      }
      {!isPlayerA &&
        <Counter person="Sarah" />
      }
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

* في البداية تكون `isPlayerA` تساوي `true`. لذا يحتوي الموضع الأول على حالة (state) `Counter`، والثاني فارغ.
* عندما تنقر على الزر «Next player»، يُفرَّغ الموضع الأول بينما يحتوي الثاني الآن على `Counter`.

<DiagramGroup>

<Diagram name="preserving_state_diff_position_p1" height={375} width={504} alt="رسم تخطيطي لشجرة (tree) من الـ components في React. الأب (parent) موسوم بـ'Scoreboard' وله فقاعة حالة موسومة بـ isPlayerA بقيمة 'true'. الابن (child) الوحيد، المرتب إلى اليسار، موسوم بـ Counter وله فقاعة حالة موسومة بـ'count' بقيمة 0. الابن الأيسر كله مظلَّل بالأصفر للإشارة إلى أنه أُضيف.">

الحالة الابتدائية

</Diagram>

<Diagram name="preserving_state_diff_position_p2" height={375} width={504} alt="رسم تخطيطي لشجرة من الـ components في React. الأب موسوم بـ'Scoreboard' وله فقاعة حالة موسومة بـ isPlayerA بقيمة 'false'. فقاعة الحالة مظلَّلة بالأصفر للإشارة إلى أنها تغيّرت. استُبدل الابن الأيسر بصورة 'poof' صفراء للإشارة إلى أنه حُذف، وهناك ابن جديد على اليمين مظلَّل بالأصفر للإشارة إلى أنه أُضيف. الابن الجديد موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0.">

النقر على «next»

</Diagram>

<Diagram name="preserving_state_diff_position_p3" height={375} width={504} alt="رسم تخطيطي لشجرة من الـ components في React. الأب موسوم بـ'Scoreboard' وله فقاعة حالة موسومة بـ isPlayerA بقيمة 'true'. فقاعة الحالة مظلَّلة بالأصفر للإشارة إلى أنها تغيّرت. هناك ابن جديد على اليسار مظلَّل بالأصفر للإشارة إلى أنه أُضيف. الابن الجديد موسوم بـ'Counter' ويحتوي على فقاعة حالة موسومة بـ'count' بقيمة 0. استُبدل الابن الأيمن بصورة 'poof' صفراء للإشارة إلى أنه حُذف.">

النقر على «next» مرة أخرى

</Diagram>

</DiagramGroup>

تُدمَّر حالة كل `Counter` في كل مرة يُزال فيها من الـ DOM. ولهذا يُعاد ضبطها في كل مرة تنقر فيها على الزر.

هذا الحل مناسب عندما يكون لديك بضعة components مستقلة فقط تُعرض في المكان نفسه. في هذا المثال لديك اثنان فقط، فلا مشقة في عرض كل منهما على حدة في JSX.

### الخيار 2: إعادة ضبط الحالة باستخدام مفتاح {/*option-2-resetting-state-with-a-key*/}

هناك أيضًا طريقة أخرى أكثر عمومية لإعادة ضبط حالة (state) الـ component.

ربما رأيت المفاتيح `key` عند [عرض القوائم.](/learn/rendering-lists#keeping-list-items-in-order-with-key) المفاتيح (key) ليست للقوائم فقط! يمكنك استخدام المفاتيح لجعل React يميّز بين أي components. افتراضيًا، يستخدم React الترتيب داخل الأب (parent) («العدّاد الأول»، «العدّاد الثاني») للتمييز بين الـ components. لكن المفاتيح تتيح لك إخبار React بأن هذا ليس مجرد عدّاد *أول* أو عدّاد *ثانٍ*، بل عدّاد محدد، مثل عدّاد *Taylor*. وبهذه الطريقة سيتعرف React على عدّاد *Taylor* أينما ظهر في الشجرة (tree)!

في هذا المثال، لا يتشارك العدّادان `<Counter />` الحالة رغم ظهورهما في المكان نفسه في JSX:

<Sandpack>

```js
import { useState } from 'react';

export default function Scoreboard() {
  const [isPlayerA, setIsPlayerA] = useState(true);
  return (
    <div>
      {isPlayerA ? (
        <Counter key="Taylor" person="Taylor" />
      ) : (
        <Counter key="Sarah" person="Sarah" />
      )}
      <button onClick={() => {
        setIsPlayerA(!isPlayerA);
      }}>
        Next player!
      </button>
    </div>
  );
}

function Counter({ person }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(false);

  let className = 'counter';
  if (hover) {
    className += ' hover';
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <h1>{person}'s score: {score}</h1>
      <button onClick={() => setScore(score + 1)}>
        Add one
      </button>
    </div>
  );
}
```

```css
h1 {
  font-size: 18px;
}

.counter {
  width: 100px;
  text-align: center;
  border: 1px solid gray;
  border-radius: 4px;
  padding: 20px;
  margin: 0 20px 20px 0;
}

.hover {
  background: #ffffd8;
}
```

</Sandpack>

التبديل بين Taylor وSarah لا يحافظ على الحالة. والسبب أنك **أعطيتهما مفتاحين `key` مختلفين:**

```js
{isPlayerA ? (
  <Counter key="Taylor" person="Taylor" />
) : (
  <Counter key="Sarah" person="Sarah" />
)}
```

تحديد `key` يخبر React بأن يستخدم `key` نفسه جزءًا من الموضع، بدلًا من ترتيبهما داخل الأب. ولهذا، حتى لو عرضتهما في المكان نفسه في JSX، يراهما React عدّادين مختلفين، فلن يتشاركا الحالة أبدًا. في كل مرة يظهر فيها عدّاد على الشاشة، تُنشأ حالته. وفي كل مرة يُزال، تُدمَّر حالته. والتبديل بينهما يعيد ضبط حالتيهما مرارًا وتكرارًا.

<Note>

تذكّر أن المفاتيح ليست فريدة على مستوى التطبيق كله. فهي تحدد الموضع *داخل الأب* فقط.

</Note>

### إعادة ضبط نموذج باستخدام مفتاح {/*resetting-a-form-with-a-key*/}

إعادة ضبط الحالة (state) باستخدام مفتاح (key) مفيدة بشكل خاص عند التعامل مع النماذج.

في تطبيق الدردشة هذا، يحتوي الـ component `<Chat>` على حالة حقل إدخال النص:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

</Sandpack>

جرّب كتابة شيء في حقل الإدخال، ثم اضغط «Alice» أو «Bob» لاختيار مستلم مختلف. ستلاحظ أن حالة حقل الإدخال محفوظة لأن `<Chat>` يُعرض في الموضع نفسه من الشجرة (tree).

**قد يكون هذا هو السلوك المطلوب في كثير من التطبيقات، لكنه ليس كذلك في تطبيق دردشة!** لا تريد أن تسمح للمستخدم بإرسال رسالة كتبها بالفعل إلى شخص خطأ بسبب نقرة عرضية. ولإصلاح ذلك، أضف `key`:

```js
<Chat key={to.id} contact={to} />
```

يضمن هذا أنك عندما تختار مستلمًا مختلفًا، سيُعاد إنشاء الـ component `Chat` من الصفر، بما في ذلك أي حالة في الشجرة تحته. وسيعيد React أيضًا إنشاء عناصر (element) DOM بدلًا من إعادة استخدامها.

الآن يؤدي تبديل المستلم دائمًا إلى مسح حقل النص:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';

export default function Messenger() {
  const [to, setTo] = useState(contacts[0]);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedContact={to}
        onSelect={contact => setTo(contact)}
      />
      <Chat key={to.id} contact={to} />
    </div>
  )
}

const contacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  selectedContact,
  contacts,
  onSelect
}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact);
            }}>
              {contact.name}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({ contact }) {
  const [text, setText] = useState('');
  return (
    <section className="chat">
      <textarea
        value={text}
        placeholder={'Chat to ' + contact.name}
        onChange={e => setText(e.target.value)}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat, .contact-list {
  float: left;
  margin-bottom: 20px;
}
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li button {
  width: 100px;
  padding: 10px;
  margin-right: 10px;
}
textarea {
  height: 150px;
}
```

</Sandpack>

<DeepDive>

#### الحفاظ على الحالة للـ components المُزالة {/*preserving-state-for-removed-components*/}

في تطبيق دردشة حقيقي، ربما تريد استعادة حالة (state) حقل الإدخال عندما يختار المستخدم المستلم السابق مرة أخرى. هناك عدة طرق لإبقاء الحالة «حية» لـ component لم يعد مرئيًا:

- يمكنك عرض _جميع_ المحادثات بدلًا من الحالية فقط، وإخفاء الباقي باستخدام CSS. لن تُزال المحادثات من الشجرة (tree)، فتبقى حالتها المحلية محفوظة. يعمل هذا الحل جيدًا مع واجهات المستخدم البسيطة. لكنه قد يصبح بطيئًا جدًا إذا كانت الأشجار المخفية كبيرة وتحتوي على كثير من عقد DOM (DOM node).
- يمكنك [رفع الحالة إلى الأعلى (lifting state up)](/learn/sharing-state-between-components) والاحتفاظ بالرسالة المعلّقة لكل مستلم في الـ component الأب (parent). بهذه الطريقة، عندما تُزال الـ components الأبناء (child)، لا يهم ذلك لأن الأب هو من يحتفظ بالمعلومات المهمة. وهذا هو الحل الأكثر شيوعًا.
- يمكنك أيضًا استخدام مصدر مختلف إضافةً إلى حالة React. فمثلًا، ربما تريد أن تبقى مسودة الرسالة حتى لو أغلق المستخدم الصفحة عن طريق الخطأ. ولتنفيذ ذلك، يمكنك جعل الـ component `Chat` يهيّئ حالته بالقراءة من [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)، ويحفظ المسودات فيه أيضًا.

مهما كانت الاستراتيجية التي تختارها، فإن محادثة _مع Alice_ مختلفة مفاهيميًا عن محادثة _مع Bob_، لذا من المنطقي إعطاء `key` لشجرة `<Chat>` بناءً على المستلم الحالي.

</DeepDive>

<Recap>

- يحتفظ React بالحالة ما دام الـ component نفسه يُعرض في الموضع نفسه.
- الحالة لا تُحفظ في وسوم JSX. بل ترتبط بالموضع الذي وضعت فيه JSX في الشجرة.
- يمكنك إجبار شجرة فرعية (subtree) على إعادة ضبط حالتها بإعطائها مفتاحًا (key) مختلفًا.
- لا تضع تعريفات الـ components بعضها داخل بعض، وإلا فستعيد ضبط الحالة عن غير قصد.

</Recap>



<Challenges>

#### أصلح اختفاء نص حقل الإدخال {/*fix-disappearing-input-text*/}

يعرض هذا المثال رسالة عند الضغط على الزر. لكن الضغط على الزر يعيد ضبط حقل الإدخال أيضًا عن غير قصد. لماذا يحدث هذا؟ أصلحه بحيث لا يعيد الضغط على الزر ضبط نص حقل الإدخال.

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>

<Solution>

المشكلة أن `Form` يُعرض في مواضع مختلفة. ففي فرع `if` يكون ثاني ابن (child) للعنصر (element) `<div>`، لكنه في فرع `else` يكون الابن الأول. لذلك يتغير نوع (type) الـ component في كل موضع. يتبدل الموضع الأول بين احتواء `p` و`Form`، بينما يتبدل الموضع الثاني بين احتواء `Form` و`button`. ويعيد React ضبط الحالة (state) في كل مرة يتغير فيها نوع الـ component.

أسهل حل هو توحيد الفرعين بحيث يُعرض `Form` دائمًا في الموضع نفسه:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  return (
    <div>
      {showHint &&
        <p><i>Hint: Your favorite city?</i></p>
      }
      <Form />
      {showHint ? (
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      ) : (
        <button onClick={() => {
          setShowHint(true);
        }}>Show hint</button>
      )}
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>


من الناحية التقنية، يمكنك أيضًا إضافة `null` قبل `<Form />` في فرع `else` لمطابقة بنية فرع `if`:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [showHint, setShowHint] = useState(false);
  if (showHint) {
    return (
      <div>
        <p><i>Hint: Your favorite city?</i></p>
        <Form />
        <button onClick={() => {
          setShowHint(false);
        }}>Hide hint</button>
      </div>
    );
  }
  return (
    <div>
      {null}
      <Form />
      <button onClick={() => {
        setShowHint(true);
      }}>Show hint</button>
    </div>
  );
}

function Form() {
  const [text, setText] = useState('');
  return (
    <textarea
      value={text}
      onChange={e => setText(e.target.value)}
    />
  );
}
```

```css
textarea { display: block; margin: 10px 0; }
```

</Sandpack>

بهذه الطريقة يكون `Form` دائمًا الابن الثاني، فيبقى في الموضع نفسه ويحتفظ بحالته. لكن هذا النهج أقل وضوحًا بكثير، ويحمل خطر أن يزيل شخص آخر قيمة `null` تلك.

</Solution>

#### بدّل حقلَي نموذج {/*swap-two-form-fields*/}

يتيح لك هذا النموذج إدخال الاسم الأول واسم العائلة. وفيه أيضًا مربع اختيار يتحكم في أي حقل يأتي أولًا. عندما تحدد مربع الاختيار، سيظهر حقل «Last name» قبل حقل «First name».

يكاد يعمل، لكن فيه خطأ. إذا ملأت حقل «First name» ثم حددت مربع الاختيار، فسيبقى النص في حقل الإدخال الأول (الذي أصبح الآن «Last name»). أصلحه بحيث ينتقل نص الإدخال *أيضًا* عند عكس الترتيب.

<Hint>

يبدو أن موضع هذه الحقول داخل الأب (parent) لا يكفي. هل هناك طريقة لإخبار React كيف يطابق الحالة (state) بين الـ re-renders؟

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field label="Last name" />
        <Field label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field label="First name" />
        <Field label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

</Sandpack>

<Solution>

أعطِ `key` لكلا الـ components `<Field>` في فرعَي `if` و`else`. يخبر هذا React كيف «يطابق» الحالة الصحيحة لكل `<Field>` حتى لو تغيّر ترتيبهما داخل الأب:

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [reverse, setReverse] = useState(false);
  let checkbox = (
    <label>
      <input
        type="checkbox"
        checked={reverse}
        onChange={e => setReverse(e.target.checked)}
      />
      Reverse order
    </label>
  );
  if (reverse) {
    return (
      <>
        <Field key="lastName" label="Last name" />
        <Field key="firstName" label="First name" />
        {checkbox}
      </>
    );
  } else {
    return (
      <>
        <Field key="firstName" label="First name" />
        <Field key="lastName" label="Last name" />
        {checkbox}
      </>
    );
  }
}

function Field({ label }) {
  const [text, setText] = useState('');
  return (
    <label>
      {label}:{' '}
      <input
        type="text"
        value={text}
        placeholder={label}
        onChange={e => setText(e.target.value)}
      />
    </label>
  );
}
```

```css
label { display: block; margin: 10px 0; }
```

</Sandpack>

</Solution>

#### أعد ضبط نموذج التفاصيل {/*reset-a-detail-form*/}

هذه قائمة جهات اتصال قابلة للتحرير. يمكنك تحرير تفاصيل جهة الاتصال المحددة ثم الضغط على «Save» لتحديثها، أو «Reset» للتراجع عن تغييراتك.

عندما تحدد جهة اتصال مختلفة (مثل Alice)، تُحدَّث الحالة (state) لكن النموذج يستمر في عرض تفاصيل جهة الاتصال السابقة. أصلحه بحيث يُعاد ضبط النموذج عندما تتغير جهة الاتصال المحددة.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Solution>

أعطِ الـ component `EditContact` القيمة `key={selectedId}`. بهذه الطريقة، سيعيد التبديل بين جهات الاتصال المختلفة ضبط النموذج:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ContactList from './ContactList.js';
import EditContact from './EditContact.js';

export default function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState(0);
  const selectedContact = contacts.find(c =>
    c.id === selectedId
  );

  function handleSave(updatedData) {
    const nextContacts = contacts.map(c => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }

  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={selectedId}
        onSelect={id => setSelectedId(id)}
      />
      <hr />
      <EditContact
        key={selectedId}
        initialData={selectedContact}
        onSave={handleSave}
      />
    </div>
  )
}

const initialContacts = [
  { id: 0, name: 'Taylor', email: 'taylor@mail.com' },
  { id: 1, name: 'Alice', email: 'alice@mail.com' },
  { id: 2, name: 'Bob', email: 'bob@mail.com' }
];
```

```js src/ContactList.js
export default function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return (
    <section>
      <ul>
        {contacts.map(contact =>
          <li key={contact.id}>
            <button onClick={() => {
              onSelect(contact.id);
            }}>
              {contact.id === selectedId ?
                <b>{contact.name}</b> :
                contact.name
              }
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
```

```js src/EditContact.js
import { useState } from 'react';

export default function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return (
    <section>
      <label>
        Name:{' '}
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>
      <label>
        Email:{' '}
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </label>
      <button onClick={() => {
        const updatedData = {
          id: initialData.id,
          name: name,
          email: email
        };
        onSave(updatedData);
      }}>
        Save
      </button>
      <button onClick={() => {
        setName(initialData.name);
        setEmail(initialData.email);
      }}>
        Reset
      </button>
    </section>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li { display: inline-block; }
li button {
  padding: 10px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

</Solution>

#### امسح صورة أثناء تحميلها {/*clear-an-image-while-its-loading*/}

عندما تضغط على «Next»، يبدأ المتصفح بتحميل الصورة التالية. لكن لأنها تُعرض في وسم `<img>` نفسه، سترى افتراضيًا الصورة السابقة إلى أن تُحمَّل التالية. قد لا يكون هذا مرغوبًا إذا كان من المهم أن يطابق النص الصورة دائمًا. غيّر الشيفرة بحيث تُمسح الصورة السابقة فورًا لحظة الضغط على «Next».

<Hint>

هل هناك طريقة لإخبار React بأن يعيد إنشاء الـ DOM بدلًا من إعادة استخدامه؟

</Hint>

<Sandpack>

```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

</Sandpack>

<Solution>

يمكنك تمرير `key` إلى الوسم `<img>`. وعندما يتغير هذا `key`، سيعيد React إنشاء عقدة DOM (DOM node) الخاصة بـ`<img>` من الصفر. يسبب هذا وميضًا قصيرًا عند تحميل كل صورة، لذا ليس شيئًا تريد فعله لكل صورة في تطبيقك. لكنه منطقي إذا أردت التأكد من أن الصورة تطابق النص دائمًا.

<Sandpack>

```js
import { useState } from 'react';

export default function Gallery() {
  const [index, setIndex] = useState(0);
  const hasNext = index < images.length - 1;

  function handleClick() {
    if (hasNext) {
      setIndex(index + 1);
    } else {
      setIndex(0);
    }
  }

  let image = images[index];
  return (
    <>
      <button onClick={handleClick}>
        Next
      </button>
      <h3>
        Image {index + 1} of {images.length}
      </h3>
      <img key={image.src} src={image.src} />
      <p>
        {image.place}
      </p>
    </>
  );
}

let images = [{
  place: 'Penang, Malaysia',
  src: 'https://react.dev/images/docs/scientists/FJeJR8M.jpg'
}, {
  place: 'Lisbon, Portugal',
  src: 'https://react.dev/images/docs/scientists/dB2LRbj.jpg'
}, {
  place: 'Bilbao, Spain',
  src: 'https://react.dev/images/docs/scientists/z08o2TS.jpg'
}, {
  place: 'Valparaíso, Chile',
  src: 'https://react.dev/images/docs/scientists/Y3utgTi.jpg'
}, {
  place: 'Schwyz, Switzerland',
  src: 'https://react.dev/images/docs/scientists/JBbMpWY.jpg'
}, {
  place: 'Prague, Czechia',
  src: 'https://react.dev/images/docs/scientists/QwUKKmF.jpg'
}, {
  place: 'Ljubljana, Slovenia',
  src: 'https://react.dev/images/docs/scientists/3aIiwfm.jpg'
}];
```

```css
img { width: 150px; height: 150px; }
```

</Sandpack>

</Solution>

#### أصلح الحالة الموجودة في غير موضعها في القائمة {/*fix-misplaced-state-in-the-list*/}

في هذه القائمة، لكل `Contact` حالة (state) تحدد ما إذا كان الزر «Show email» قد ضُغط عليه. اضغط «Show email» لـ Alice، ثم حدد مربع الاختيار «Show in reverse order». ستلاحظ أن بريد _Taylor_ الإلكتروني هو المعروض الآن، بينما يظهر بريد Alice، الذي انتقل إلى الأسفل، مطويًا.

أصلحه بحيث ترتبط حالة العرض بكل جهة اتصال، بغض النظر عن الترتيب المختار.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map((contact, i) =>
          <li key={i}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

<Solution>

المشكلة أن هذا المثال كان يستخدم الفهرس (index) مفتاحًا `key`:

```js
{displayedContacts.map((contact, i) =>
  <li key={i}>
```

لكنك تريد أن ترتبط الحالة بـ_كل جهة اتصال بعينها_.

استخدام معرّف جهة الاتصال مفتاحًا `key` بدلًا من ذلك يصلح المشكلة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import Contact from './Contact.js';

export default function ContactList() {
  const [reverse, setReverse] = useState(false);

  const displayedContacts = [...contacts];
  if (reverse) {
    displayedContacts.reverse();
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={reverse}
          onChange={e => {
            setReverse(e.target.checked)
          }}
        />{' '}
        Show in reverse order
      </label>
      <ul>
        {displayedContacts.map(contact =>
          <li key={contact.id}>
            <Contact contact={contact} />
          </li>
        )}
      </ul>
    </>
  );
}

const contacts = [
  { id: 0, name: 'Alice', email: 'alice@mail.com' },
  { id: 1, name: 'Bob', email: 'bob@mail.com' },
  { id: 2, name: 'Taylor', email: 'taylor@mail.com' }
];
```

```js src/Contact.js
import { useState } from 'react';

export default function Contact({ contact }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p><b>{contact.name}</b></p>
      {expanded &&
        <p><i>{contact.email}</i></p>
      }
      <button onClick={() => {
        setExpanded(!expanded);
      }}>
        {expanded ? 'Hide' : 'Show'} email
      </button>
    </>
  );
}
```

```css
ul, li {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  margin-bottom: 20px;
}
label {
  display: block;
  margin: 10px 0;
}
button {
  margin-right: 10px;
  margin-bottom: 10px;
}
```

</Sandpack>

الحالة مرتبطة بموضع الشجرة (tree). ويتيح لك `key` تحديد موضع مسمّى بدلًا من الاعتماد على الترتيب.

</Solution>

</Challenges>
