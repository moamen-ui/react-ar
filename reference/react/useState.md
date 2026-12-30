---
title: useState
---

<Intro>

الـ Hook `useState` في React يتيح لك إضافة [متغير حالة (state variable)](/learn/state-a-components-memory) إلى الـ component.

```js
const [state, setState] = useState(initialState)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useState(initialState)` {/*usestate*/}

استدعِ `useState` في المستوى الأعلى من الـ component للتصريح بـ[متغير حالة (state variable).](/learn/state-a-components-memory)

```js
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(28);
  const [name, setName] = useState('Taylor');
  const [todos, setTodos] = useState(() => createTodos());
  // ...
```

الاصطلاح المتبع هو تسمية متغيرات الحالة بالشكل `[something, setSomething]` باستخدام [تفكيك المصفوفة (array).](https://javascript.info/destructuring-assignment)

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `initialState`: القيمة التي تريدها أن تكون القيمة الأولية للحالة (state). يمكن أن تكون قيمة من أي نوع (type)، لكن هناك سلوكًا خاصًا للدوال (function). يُتجاهل هذا الوسيط (argument) بعد الـ render الأول.
  * إذا مرّرت دالة كـ `initialState`، فستُعامل على أنها _دالة تهيئة_ (initializer function). يجب أن تكون نقية (pure)، وألا تأخذ أي وسائط، وأن تُرجع قيمة من أي نوع. سيستدعي React دالة التهيئة عند تهيئة الـ component، ويخزّن القيمة التي تُرجعها كحالة ابتدائية. [شاهد مثالًا أدناه.](#avoiding-recreating-the-initial-state)

#### القيمة المُرجعة {/*returns*/}

يُرجع `useState` مصفوفة (array) فيها قيمتان بالضبط:

1. الحالة (state) الحالية. أثناء الـ render الأول ستطابق `initialState` التي مرّرتها.
2. [دالة الضبط `set`](#setstate) التي تتيح لك تحديث الحالة إلى قيمة مختلفة والتسبب في re-render.

#### محاذير {/*caveats*/}

* لأن `useState` هو Hook، فلا يمكنك استدعاؤه إلا **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الحالة (state) إليه.
* في الـ Strict Mode، سيستدعي React **دالة التهيئة (initializer function) مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. وإذا كانت دالة التهيئة نقية (pure) كما ينبغي، فلن يؤثر ذلك في السلوك. وسيُتجاهل ناتج أحد الاستدعاءين.

---

### دوال الضبط `set`، مثل `setSomething(nextState)` {/*setstate*/}

تتيح لك دالة الضبط `set` التي يُرجعها `useState` تحديث الحالة (state) إلى قيمة مختلفة والتسبب في re-render. يمكنك تمرير الحالة التالية مباشرةً، أو دالة (function) تحسبها من الحالة السابقة:

```js
const [name, setName] = useState('Edward');

function handleClick() {
  setName('Taylor');
  setAge(a => a + 1);
  // ...
```

#### المعاملات {/*setstate-parameters*/}

* `nextState`: القيمة التي تريدها أن تكون الحالة (state). يمكن أن تكون قيمة من أي نوع (type)، لكن هناك سلوكًا خاصًا للدوال (function).
  * إذا مرّرت دالة كـ `nextState`، فستُعامل على أنها _updater function_. يجب أن تكون نقية (pure)، وأن تأخذ الحالة المعلّقة كوسيطها (argument) الوحيد، وأن تُرجع الحالة التالية. سيضع React الـ updater function في قائمة انتظار (queue) ويعمل re-render للـ component. وأثناء الـ render التالي، سيحسب React الحالة التالية بتطبيق جميع الـ updater functions الموجودة في قائمة الانتظار على الحالة السابقة. [شاهد مثالًا أدناه.](#updating-state-based-on-the-previous-state)

#### القيمة المُرجعة {/*setstate-returns*/}

دوال الضبط `set` ليس لها قيمة مُرجعة.

#### محاذير {/*setstate-caveats*/}

* دالة الضبط `set` **تحدّث متغير الحالة (state variable) للـ render *التالي* فقط**. فإذا قرأت متغير الحالة بعد استدعاء دالة الضبط `set`، [فستظل تحصل على القيمة القديمة](#ive-updated-the-state-but-logging-gives-me-the-old-value) التي كانت على الشاشة قبل استدعائك.

* إذا كانت القيمة الجديدة التي قدّمتها مطابقة لـ `state` الحالية، بحسب المقارنة بـ [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)، فسيتخطى React **عمل re-render للـ component وأبنائه (child).** وهذا تحسين للأداء. ومع أن React قد يحتاج في بعض الحالات إلى استدعاء الـ component قبل أن يتخطى أبناءه، فلا ينبغي أن يؤثر ذلك في شيفرتك.

* يجمّع React تحديثات الحالة ([التجميع (batching)](/learn/queueing-a-series-of-state-updates)). فهو يحدّث الشاشة **بعد أن تعمل جميع معالجات الأحداث (event handler)** وتستدعي دوال الضبط `set` الخاصة بها. وهذا يمنع عمل re-render عدة مرات أثناء حدث (event) واحد. وفي الحالة النادرة التي تحتاج فيها إلى إجبار React على تحديث الشاشة مبكرًا، مثلًا للوصول إلى الـ DOM، يمكنك استخدام [`flushSync`.](/reference/react-dom/flushSync)

* لدالة الضبط `set` هوية ثابتة، لذا سترى غالبًا أنها تُحذف من الـ dependencies الخاصة بالـ Effect، لكن تضمينها لن يجعل الـ Effect يعمل. وإذا سمح لك الـ linter بحذف dependency دون أخطاء، فحذفه آمن. [اقرأ المزيد عن إزالة الـ dependencies الخاصة بالـ Effect.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)

* استدعاء دالة الضبط `set` *أثناء الـ render* مسموح فقط من داخل الـ component الذي يجري عمل render له حاليًا. سيتخلص React من مخرجاته ويحاول فورًا عمل render له مرة أخرى بالحالة الجديدة. نادرًا ما تحتاج إلى هذا النمط، لكن يمكنك استخدامه لـ**تخزين معلومات من عمليات الـ render السابقة**. [شاهد مثالًا أدناه.](#storing-information-from-previous-renders)

* في الـ Strict Mode، سيستدعي React **الـ updater function مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. وإذا كان الـ updater function نقيًا (pure) كما ينبغي، فلن يؤثر ذلك في السلوك. وسيُتجاهل ناتج أحد الاستدعاءين.

---

## الاستخدام {/*usage*/}

### إضافة حالة إلى component {/*adding-state-to-a-component*/}

استدعِ `useState` في المستوى الأعلى من الـ component للتصريح بـ[متغير حالة (state variable) واحد أو أكثر.](/learn/state-a-components-memory)

```js [[1, 4, "age"], [2, 4, "setAge"], [3, 4, "42"], [1, 5, "name"], [2, 5, "setName"], [3, 5, "'Taylor'"]]
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(42);
  const [name, setName] = useState('Taylor');
  // ...
```

الاصطلاح المتبع هو تسمية متغيرات الحالة بالشكل `[something, setSomething]` باستخدام [تفكيك المصفوفة (array).](https://javascript.info/destructuring-assignment)

يُرجع `useState` مصفوفة فيها عنصران (element) بالضبط:

1. <CodeStep step={1}>الحالة الحالية</CodeStep> لمتغير الحالة هذا، وتُضبط في البداية على <CodeStep step={3}>الحالة الابتدائية</CodeStep> التي قدّمتها.
2. <CodeStep step={2}>دالة الضبط `set`</CodeStep> التي تتيح لك تغييرها إلى أي قيمة أخرى استجابةً للتفاعل.

لتحديث ما يظهر على الشاشة، استدعِ دالة الضبط `set` مع حالة تالية:

```js [[2, 2, "setName"]]
function handleClick() {
  setName('Robin');
}
```

سيخزّن React الحالة التالية، ويعمل render للـ component مرة أخرى بالقيم الجديدة، ويحدّث واجهة المستخدم.

<Pitfall>

استدعاء دالة الضبط `set` [**لا** يغيّر الحالة الحالية في الشيفرة التي تعمل بالفعل](#ive-updated-the-state-but-logging-gives-me-the-old-value):

```js {3}
function handleClick() {
  setName('Robin');
  console.log(name); // Still "Taylor"!
}
```

هو يؤثر فقط في ما سيُرجعه `useState` بدءًا من الـ render *التالي*.

</Pitfall>

<Recipes titleText="أمثلة أساسية على useState" titleId="examples-basic">

#### عدّاد (رقم) {/*counter-number*/}

في هذا المثال، يحمل متغير الحالة (state variable) `count` رقمًا. النقر على الزر يزيده.

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      You pressed me {count} times
    </button>
  );
}
```

</Sandpack>

<Solution />

#### حقل نصي (سلسلة نصية) {/*text-field-string*/}

في هذا المثال، يحمل متغير الحالة (state variable) `text` سلسلة نصية (string). عندما تكتب، يقرأ `handleChange` أحدث قيمة للإدخال من عنصر (element) DOM الخاص بحقل الإدخال في المتصفح، ويستدعي `setText` لتحديث الحالة. وهذا يتيح لك عرض `text` الحالي أدناه.

<Sandpack>

```js
import { useState } from 'react';

export default function MyInput() {
  const [text, setText] = useState('hello');

  function handleChange(e) {
    setText(e.target.value);
  }

  return (
    <>
      <input value={text} onChange={handleChange} />
      <p>You typed: {text}</p>
      <button onClick={() => setText('hello')}>
        Reset
      </button>
    </>
  );
}
```

</Sandpack>

<Solution />

#### خانة اختيار (قيمة منطقية) {/*checkbox-boolean*/}

في هذا المثال، يحمل متغير الحالة (state variable) `liked` قيمة منطقية (boolean). عندما تنقر على حقل الإدخال، تحدّث `setLiked` متغير الحالة `liked` بحسب ما إذا كانت خانة الاختيار في المتصفح محددة. ويُستخدم المتغير `liked` لعرض النص أسفل خانة الاختيار.

<Sandpack>

```js
import { useState } from 'react';

export default function MyCheckbox() {
  const [liked, setLiked] = useState(true);

  function handleChange(e) {
    setLiked(e.target.checked);
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={liked}
          onChange={handleChange}
        />
        I liked this
      </label>
      <p>You {liked ? 'liked' : 'did not like'} this.</p>
    </>
  );
}
```

</Sandpack>

<Solution />

#### نموذج (متغيران) {/*form-two-variables*/}

يمكنك التصريح بأكثر من متغير حالة (state variable) في الـ component نفسه. وكل متغير حالة مستقل تمامًا عن غيره.

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  return (
    <>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => setAge(age + 1)}>
        Increment age
      </button>
      <p>Hello, {name}. You are {age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

<Solution />

</Recipes>

---

### تحديث الحالة بناءً على الحالة السابقة {/*updating-state-based-on-the-previous-state*/}

افترض أن `age` تساوي `42`. يستدعي هذا المعالج `setAge(age + 1)` ثلاث مرات:

```js
function handleClick() {
  setAge(age + 1); // setAge(42 + 1)
  setAge(age + 1); // setAge(42 + 1)
  setAge(age + 1); // setAge(42 + 1)
}
```

لكن بعد نقرة واحدة، ستكون `age` تساوي `43` فقط وليس `45`! وذلك لأن استدعاء دالة الضبط `set` [لا يحدّث](/learn/state-as-a-snapshot) متغير الحالة (state variable) `age` في الشيفرة التي تعمل بالفعل. فيصبح كل استدعاء `setAge(age + 1)` هو `setAge(43)`.

لحل هذه المشكلة، **يمكنك تمرير _updater function_** إلى `setAge` بدلًا من الحالة التالية:

```js [[1, 2, "a", 0], [2, 2, "a + 1"], [1, 3, "a", 0], [2, 3, "a + 1"], [1, 4, "a", 0], [2, 4, "a + 1"]]
function handleClick() {
  setAge(a => a + 1); // setAge(42 => 43)
  setAge(a => a + 1); // setAge(43 => 44)
  setAge(a => a + 1); // setAge(44 => 45)
}
```

هنا، `a => a + 1` هو الـ updater function. يأخذ <CodeStep step={1}>الحالة المعلّقة</CodeStep> ويحسب منها <CodeStep step={2}>الحالة التالية</CodeStep>.

يضع React الـ updater functions لديك في [قائمة انتظار (queue).](/learn/queueing-a-series-of-state-updates) ثم أثناء الـ render التالي، سيستدعيها بالترتيب نفسه:

1. ستستقبل `a => a + 1` القيمة `42` كحالة معلّقة وتُرجع `43` كحالة تالية.
1. ستستقبل `a => a + 1` القيمة `43` كحالة معلّقة وتُرجع `44` كحالة تالية.
1. ستستقبل `a => a + 1` القيمة `44` كحالة معلّقة وتُرجع `45` كحالة تالية.

لا توجد تحديثات أخرى في قائمة الانتظار، لذا سيخزّن React القيمة `45` كحالة حالية في النهاية.

جرى العُرف على تسمية وسيط (argument) الحالة المعلّقة بالحرف الأول من اسم متغير الحالة، مثل `a` لـ `age`. لكن يمكنك أيضًا تسميته `prevAge` أو أي اسم آخر تراه أوضح.

قد يستدعي React [الـ updater functions لديك مرتين](#my-initializer-or-updater-function-runs-twice) أثناء التطوير للتحقق من أنها [نقية (pure).](/learn/keeping-components-pure)

<DeepDive>

#### هل يُفضَّل استخدام الـ updater دائمًا؟ {/*is-using-an-updater-always-preferred*/}

قد تسمع توصية بكتابة شيفرة مثل `setAge(a => a + 1)` دائمًا إذا كانت الحالة (state) التي تضبطها محسوبة من الحالة السابقة. لا ضرر في ذلك، لكنه ليس ضروريًا دائمًا أيضًا.

في معظم الحالات، لا فرق بين هذين الأسلوبين. فيضمن React دائمًا أنه في إجراءات المستخدم المقصودة، مثل النقرات، يُحدَّث متغير الحالة (state variable) `age` قبل النقرة التالية. وهذا يعني أنه لا خطر من أن يرى معالج النقر قيمة `age` "قديمة" في بداية معالج الحدث (event handler).

لكن إذا أجريت عدة تحديثات داخل الحدث (event) نفسه، فقد تفيدك الـ updaters. وتفيد أيضًا إذا كان الوصول إلى متغير الحالة نفسه غير مريح (قد تواجه ذلك عند تحسين عمليات الـ re-render).

إذا كنت تفضّل الاتساق على صياغة (syntax) أطول قليلًا، فمن المعقول أن تكتب updater function دائمًا إذا كانت الحالة التي تضبطها محسوبة من الحالة السابقة. وإذا كانت محسوبة من الحالة السابقة لمتغير حالة *آخر*، فقد ترغب في دمجهما في كائن (object) واحد و[استخدام reducer.](/learn/extracting-state-logic-into-a-reducer)

</DeepDive>

<Recipes titleText="الفرق بين تمرير updater function وتمرير الحالة التالية مباشرةً" titleId="examples-updater">

#### تمرير الـ updater function {/*passing-the-updater-function*/}

يمرّر هذا المثال الـ updater function، لذا يعمل الزر "+3".

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [age, setAge] = useState(42);

  function increment() {
    setAge(a => a + 1);
  }

  return (
    <>
      <h1>Your age: {age}</h1>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <button onClick={() => {
        increment();
      }}>+1</button>
    </>
  );
}
```

```css
button { display: block; margin: 10px; font-size: 20px; }
h1 { display: block; margin: 10px; }
```

</Sandpack>

<Solution />

#### تمرير الحالة التالية مباشرةً {/*passing-the-next-state-directly*/}

هذا المثال **لا** يمرّر الـ updater function، لذا **لا يعمل** الزر "+3" **كما هو مقصود**.

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [age, setAge] = useState(42);

  function increment() {
    setAge(age + 1);
  }

  return (
    <>
      <h1>Your age: {age}</h1>
      <button onClick={() => {
        increment();
        increment();
        increment();
      }}>+3</button>
      <button onClick={() => {
        increment();
      }}>+1</button>
    </>
  );
}
```

```css
button { display: block; margin: 10px; font-size: 20px; }
h1 { display: block; margin: 10px; }
```

</Sandpack>

<Solution />

</Recipes>

---

### تحديث الكائنات والمصفوفات في الحالة {/*updating-objects-and-arrays-in-state*/}

يمكنك وضع الكائنات (object) والمصفوفات (array) في الحالة (state). في React، تُعدّ الحالة للقراءة فقط، لذا **ينبغي أن *تستبدل* كائناتك الحالية لا أن *تعدّل القيمة نفسها (mutate)***. فمثلًا، إذا كان لديك كائن `form` في الحالة، فلا تعدّل القيمة نفسها:

```js
// 🚩 Don't mutate an object in state like this:
form.firstName = 'Taylor';
```

بل استبدل الكائن كله بإنشاء كائن جديد:

```js
// ✅ Replace state with a new object
setForm({
  ...form,
  firstName: 'Taylor'
});
```

اقرأ [تحديث الكائنات في الحالة](/learn/updating-objects-in-state) و[تحديث المصفوفات في الحالة](/learn/updating-arrays-in-state) لمعرفة المزيد.

<Recipes titleText="أمثلة على الكائنات والمصفوفات في الحالة" titleId="examples-objects">

#### نموذج (كائن) {/*form-object*/}

في هذا المثال، يحمل متغير الحالة (state variable) `form` كائنًا (object). لكل حقل إدخال معالج تغيير يستدعي `setForm` مع الحالة التالية للنموذج كله. وتضمن صياغة النشر (spread syntax) `{ ...form }` أن كائن الحالة يُستبدل ولا تُعدَّل قيمته نفسها (mutate).

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [form, setForm] = useState({
    firstName: 'Barbara',
    lastName: 'Hepworth',
    email: 'bhepworth@sculpture.com',
  });

  return (
    <>
      <label>
        First name:
        <input
          value={form.firstName}
          onChange={e => {
            setForm({
              ...form,
              firstName: e.target.value
            });
          }}
        />
      </label>
      <label>
        Last name:
        <input
          value={form.lastName}
          onChange={e => {
            setForm({
              ...form,
              lastName: e.target.value
            });
          }}
        />
      </label>
      <label>
        Email:
        <input
          value={form.email}
          onChange={e => {
            setForm({
              ...form,
              email: e.target.value
            });
          }}
        />
      </label>
      <p>
        {form.firstName}{' '}
        {form.lastName}{' '}
        ({form.email})
      </p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; }
```

</Sandpack>

<Solution />

#### نموذج (كائن متداخل) {/*form-nested-object*/}

في هذا المثال، الحالة (state) أكثر تداخلًا. عندما تحدّث حالة متداخلة (nested)، تحتاج إلى إنشاء نسخة من الكائن (object) الذي تحدّثه، ومن أي كائنات "تحتويه" وصولًا إلى الأعلى. اقرأ [تحديث كائن متداخل](/learn/updating-objects-in-state#updating-a-nested-object) لمعرفة المزيد.

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [person, setPerson] = useState({
    name: 'Niki de Saint Phalle',
    artwork: {
      title: 'Blue Nana',
      city: 'Hamburg',
      image: 'https://react.dev/images/docs/scientists/Sd1AgUOm.jpg',
    }
  });

  function handleNameChange(e) {
    setPerson({
      ...person,
      name: e.target.value
    });
  }

  function handleTitleChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        title: e.target.value
      }
    });
  }

  function handleCityChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        city: e.target.value
      }
    });
  }

  function handleImageChange(e) {
    setPerson({
      ...person,
      artwork: {
        ...person.artwork,
        image: e.target.value
      }
    });
  }

  return (
    <>
      <label>
        Name:
        <input
          value={person.name}
          onChange={handleNameChange}
        />
      </label>
      <label>
        Title:
        <input
          value={person.artwork.title}
          onChange={handleTitleChange}
        />
      </label>
      <label>
        City:
        <input
          value={person.artwork.city}
          onChange={handleCityChange}
        />
      </label>
      <label>
        Image:
        <input
          value={person.artwork.image}
          onChange={handleImageChange}
        />
      </label>
      <p>
        <i>{person.artwork.title}</i>
        {' by '}
        {person.name}
        <br />
        (located in {person.artwork.city})
      </p>
      <img
        src={person.artwork.image}
        alt={person.artwork.title}
      />
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 5px; margin-bottom: 5px; }
img { width: 200px; height: 200px; }
```

</Sandpack>

<Solution />

#### قائمة (مصفوفة) {/*list-array*/}

في هذا المثال، يحمل متغير الحالة (state variable) `todos` مصفوفة (array). يستدعي معالج كل زر `setTodos` مع النسخة التالية من تلك المصفوفة. وتضمن صياغة النشر (spread syntax) `[...todos]` والدالتان `todos.map()` و`todos.filter()` أن مصفوفة الحالة تُستبدل ولا تُعدَّل قيمتها نفسها (mutate).

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(initialTodos);

  function handleAddTodo(title) {
    setTodos([
      ...todos,
      {
        id: nextId++,
        title: title,
        done: false
      }
    ]);
  }

  function handleChangeTodo(nextTodo) {
    setTodos(todos.map(t => {
      if (t.id === nextTodo.id) {
        return nextTodo;
      } else {
        return t;
      }
    }));
  }

  function handleDeleteTodo(todoId) {
    setTodos(
      todos.filter(t => t.id !== todoId)
    );
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

</Sandpack>

<Solution />

#### كتابة منطق تحديث موجز باستخدام Immer {/*writing-concise-update-logic-with-immer*/}

إذا بدا لك تحديث المصفوفات (array) والكائنات (object) دون تعديل القيمة نفسها (mutation) مملًّا، فيمكنك استخدام مكتبة مثل [Immer](https://github.com/immerjs/use-immer) لتقليل الشيفرة المتكررة. تتيح لك Immer كتابة شيفرة موجزة كما لو كنت تعدّل قيمة الكائنات نفسها، لكنها في الخلفية تُجري تحديثات immutable:

<Sandpack>

```js
import { useState } from 'react';
import { useImmer } from 'use-immer';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [list, updateList] = useImmer(initialList);

  function handleToggle(artworkId, nextSeen) {
    updateList(draft => {
      const artwork = draft.find(a =>
        a.id === artworkId
      );
      artwork.seen = nextSeen;
    });
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={list}
        onToggle={handleToggle} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

<Solution />

</Recipes>

---

### تجنب إعادة إنشاء الحالة الابتدائية {/*avoiding-recreating-the-initial-state*/}

يحفظ React الحالة (state) الابتدائية مرة واحدة ويتجاهلها في عمليات الـ render التالية.

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos());
  // ...
```

مع أن نتيجة `createInitialTodos()` تُستخدم في الـ render الأول فقط، فإنك ما زلت تستدعي هذه الدالة (function) في كل render. وقد يكون هذا إهدارًا إذا كانت تُنشئ مصفوفات (array) كبيرة أو تجري حسابات مكلفة.

لحل ذلك، يمكنك بدلًا من ذلك **تمريرها إلى `useState` كدالة _تهيئة_ (initializer):**

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos);
  // ...
```

لاحظ أنك تمرّر `createInitialTodos`، أي *الدالة نفسها*، وليس `createInitialTodos()` التي هي نتيجة استدعائها. إذا مرّرت دالة إلى `useState`، فلن يستدعيها React إلا أثناء التهيئة.

قد يستدعي React [دوال التهيئة لديك مرتين](#my-initializer-or-updater-function-runs-twice) أثناء التطوير للتحقق من أنها [نقية (pure).](/learn/keeping-components-pure)

<Recipes titleText="الفرق بين تمرير دالة تهيئة وتمرير الحالة الابتدائية مباشرةً" titleId="examples-initializer">

#### تمرير دالة التهيئة {/*passing-the-initializer-function*/}

يمرّر هذا المثال دالة التهيئة (initializer function)، لذا لا تعمل الدالة `createInitialTodos` إلا أثناء التهيئة. ولا تعمل عند عمل re-render للـ component، كما يحدث عندما تكتب في حقل الإدخال.

<Sandpack>

```js
import { useState } from 'react';

function createInitialTodos() {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: 'Item ' + (i + 1)
    });
  }
  return initialTodos;
}

export default function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos);
  const [text, setText] = useState('');

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        setTodos([{
          id: todos.length,
          text: text
        }, ...todos]);
      }}>Add</button>
      <ul>
        {todos.map(item => (
          <li key={item.id}>
            {item.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

</Sandpack>

<Solution />

#### تمرير الحالة الابتدائية مباشرةً {/*passing-the-initial-state-directly*/}

هذا المثال **لا** يمرّر دالة التهيئة (initializer function)، لذا تعمل الدالة `createInitialTodos` في كل render، كما يحدث عندما تكتب في حقل الإدخال. لا يوجد فرق ملحوظ في السلوك، لكن هذه الشيفرة أقل كفاءة.

<Sandpack>

```js
import { useState } from 'react';

function createInitialTodos() {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: 'Item ' + (i + 1)
    });
  }
  return initialTodos;
}

export default function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos());
  const [text, setText] = useState('');

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        setTodos([{
          id: todos.length,
          text: text
        }, ...todos]);
      }}>Add</button>
      <ul>
        {todos.map(item => (
          <li key={item.id}>
            {item.text}
          </li>
        ))}
      </ul>
    </>
  );
}
```

</Sandpack>

<Solution />

</Recipes>

---

### إعادة ضبط الحالة باستخدام مفتاح {/*resetting-state-with-a-key*/}

ستصادف السمة `key` كثيرًا عند [عمل render للقوائم.](/learn/rendering-lists) لكن لها أيضًا غرضًا آخر.

يمكنك **إعادة ضبط حالة (state) الـ component بتمرير `key` مختلف إليه.** في هذا المثال، يغيّر زر Reset متغير الحالة (state variable) `version`، الذي نمرره كـ `key` إلى `Form`. وعندما يتغير `key`، يعيد React إنشاء الـ component `Form`، وجميع أبنائه (child)، من الصفر، فيُعاد ضبط حالته.

اقرأ [الحفاظ على الحالة وإعادة ضبطها](/learn/preserving-and-resetting-state) لمعرفة المزيد.

<Sandpack>

```js src/App.js
import { useState } from 'react';

export default function App() {
  const [version, setVersion] = useState(0);

  function handleReset() {
    setVersion(version + 1);
  }

  return (
    <>
      <button onClick={handleReset}>Reset</button>
      <Form key={version} />
    </>
  );
}

function Form() {
  const [name, setName] = useState('Taylor');

  return (
    <>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <p>Hello, {name}.</p>
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

---

### تخزين معلومات من عمليات الـ render السابقة {/*storing-information-from-previous-renders*/}

عادةً ستحدّث الحالة (state) في معالجات الأحداث (event handler). لكن في حالات نادرة قد تريد تعديل الحالة استجابةً للـ render، مثلًا قد تريد تغيير متغير حالة (state variable) عندما يتغير prop.

في معظم الحالات، لا تحتاج إلى هذا:

* **إذا كان بالإمكان حساب القيمة التي تحتاجها بالكامل من الـ props الحالية أو من حالة أخرى، [فأزل تلك الحالة الزائدة تمامًا.](/learn/choosing-the-state-structure#avoid-redundant-state)** وإذا كنت قلقًا من تكرار إعادة الحساب، فقد يساعدك [الـ Hook `useMemo`.](/reference/react/useMemo)
* إذا أردت إعادة ضبط حالة شجرة (tree) الـ components كلها، [فمرّر `key` مختلفًا إلى الـ component.](#resetting-state-with-a-key)
* إذا استطعت، فحدّث كل الحالة ذات الصلة داخل معالجات الأحداث.

في الحالة النادرة التي لا ينطبق فيها أي مما سبق، هناك نمط يمكنك استخدامه لتحديث الحالة بناءً على القيم التي عُمل لها render حتى الآن، وذلك باستدعاء دالة الضبط `set` أثناء عمل render للـ component.

إليك مثالًا. يعرض الـ component `CountLabel` الـ prop `count` الممرَّر إليه:

```js src/CountLabel.js
export default function CountLabel({ count }) {
  return <h1>{count}</h1>
}
```

افترض أنك تريد إظهار ما إذا كان العدّاد قد *ازداد أو نقص* منذ آخر تغيير. لا يخبرك الـ prop `count` بذلك، فأنت بحاجة إلى تتبع قيمته السابقة. أضف متغير الحالة `prevCount` لتتبعها. وأضف متغير حالة آخر اسمه `trend` ليحمل ما إذا كان العدّاد قد ازداد أو نقص. قارن `prevCount` مع `count`، وإذا لم يتساويا، فحدّث كلًّا من `prevCount` و`trend`. الآن يمكنك عرض الـ prop `count` الحالي و*كيف تغيّر منذ آخر render*.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import CountLabel from './CountLabel.js';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(count - 1)}>
        Decrement
      </button>
      <CountLabel count={count} />
    </>
  );
}
```

```js src/CountLabel.js active
import { useState } from 'react';

export default function CountLabel({ count }) {
  const [prevCount, setPrevCount] = useState(count);
  const [trend, setTrend] = useState(null);
  if (prevCount !== count) {
    setPrevCount(count);
    setTrend(count > prevCount ? 'increasing' : 'decreasing');
  }
  return (
    <>
      <h1>{count}</h1>
      {trend && <p>The count is {trend}</p>}
    </>
  );
}
```

```css
button { margin-bottom: 10px; }
```

</Sandpack>

لاحظ أنك إذا استدعيت دالة الضبط `set` أثناء الـ render، فيجب أن يكون ذلك داخل شرط مثل `prevCount !== count`، ويجب أن يكون هناك استدعاء مثل `setPrevCount(count)` داخل الشرط. وإلا فسيعمل React re-render للـ component في حلقة حتى ينهار. كما أنه لا يمكنك بهذه الطريقة إلا تحديث حالة الـ component *الذي يجري عمل render له حاليًا*. أما استدعاء دالة الضبط `set` الخاصة بـ component *آخر* أثناء الـ render فهو خطأ. وأخيرًا، يجب أن يظل استدعاء `set` [يحدّث الحالة دون تعديل القيمة نفسها](#updating-objects-and-arrays-in-state)، فهذا لا يعني أن بإمكانك مخالفة قواعد [الدوال النقية (pure function)](/learn/keeping-components-pure) الأخرى.

قد يصعب فهم هذا النمط، ومن الأفضل عادةً تجنبه. لكنه أفضل من تحديث الحالة داخل Effect. فعندما تستدعي دالة الضبط `set` أثناء الـ render، يعمل React re-render لذلك الـ component فور خروج الـ component بعبارة `return`، وقبل عمل render للأبناء (child). وبهذه الطريقة لا يحتاج الأبناء إلى عمل render مرتين. وسيظل باقي دالة الـ component يُنفَّذ (وسيُتخلص من النتيجة). وإذا كان شرطك تحت جميع استدعاءات الـ Hooks، فيمكنك إضافة `return;` مبكرة لإعادة بدء الـ render أبكر.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### حدّثت الحالة، لكن التسجيل يعطيني القيمة القديمة {/*ive-updated-the-state-but-logging-gives-me-the-old-value*/}

استدعاء دالة الضبط `set` **لا يغيّر الحالة (state) في الشيفرة التي تعمل**:

```js {4,5,8}
function handleClick() {
  console.log(count);  // 0

  setCount(count + 1); // Request a re-render with 1
  console.log(count);  // Still 0!

  setTimeout(() => {
    console.log(count); // Also 0!
  }, 5000);
}
```

وذلك لأن [الحالة تتصرف كلقطة (snapshot).](/learn/state-as-a-snapshot) فتحديث الحالة يطلب عمل render آخر بقيمة الحالة الجديدة، لكنه لا يؤثر في متغير (variable) JavaScript المسمى `count` داخل معالج الحدث (event handler) الذي يعمل بالفعل.

إذا احتجت إلى استخدام الحالة التالية، فيمكنك حفظها في متغير قبل تمريرها إلى دالة الضبط `set`:

```js
const nextCount = count + 1;
setCount(nextCount);

console.log(count);     // 0
console.log(nextCount); // 1
```

---

### حدّثت الحالة، لكن الشاشة لا تُحدَّث {/*ive-updated-the-state-but-the-screen-doesnt-update*/}

سيتجاهل React **تحديثك إذا كانت الحالة (state) التالية مساوية للحالة السابقة،** بحسب المقارنة بـ [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). يحدث هذا عادةً عندما تعدّل القيمة نفسها (mutate) لكائن (object) أو مصفوفة (array) في الحالة:

```js
obj.x = 10;  // 🚩 Wrong: mutating existing object
setObj(obj); // 🚩 Doesn't do anything
```

لقد عدّلت القيمة نفسها للكائن `obj` الموجود ومرّرته مرة أخرى إلى `setObj`، فتجاهل React التحديث. لإصلاح ذلك، عليك التأكد من أنك دائمًا [_تستبدل_ الكائنات والمصفوفات في الحالة بدلًا من _تعديل قيمها نفسها_](#updating-objects-and-arrays-in-state):

```js
// ✅ Correct: creating a new object
setObj({
  ...obj,
  x: 10
});
```

---

### تظهر لي رسالة خطأ: "Too many re-renders" {/*im-getting-an-error-too-many-re-renders*/}

قد تظهر لك رسالة خطأ تقول: `Too many re-renders. React limits the number of renders to prevent an infinite loop.` يعني هذا عادةً أنك تضبط الحالة (state) دون شرط *أثناء الـ render*، فيدخل الـ component في حلقة: render، ثم ضبط الحالة (مما يسبب render)، ثم render، ثم ضبط الحالة (مما يسبب render)، وهكذا. وكثيرًا ما يكون السبب خطأً في تحديد معالج الحدث (event handler):

```js {1-2}
// 🚩 Wrong: calls the handler during render
return <button onClick={handleClick()}>Click me</button>

// ✅ Correct: passes down the event handler
return <button onClick={handleClick}>Click me</button>

// ✅ Correct: passes down an inline function
return <button onClick={(e) => handleClick(e)}>Click me</button>
```

إذا لم تستطع العثور على سبب هذا الخطأ، فانقر على السهم بجانب الخطأ في وحدة التحكم (console) وتصفّح مكدس JavaScript للعثور على استدعاء دالة الضبط `set` المحدد المسؤول عن الخطأ.

---

### تعمل دالة التهيئة أو الـ updater function لديّ مرتين {/*my-initializer-or-updater-function-runs-twice*/}

في [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React بعض دوالك (function) مرتين بدلًا من مرة واحدة:

```js {2,5-6,11-12}
function TodoList() {
  // This component function will run twice for every render.

  const [todos, setTodos] = useState(() => {
    // This initializer function will run twice during initialization.
    return createTodos();
  });

  function handleClick() {
    setTodos(prevTodos => {
      // This updater function will run twice for every click.
      return [...prevTodos, createTodo()];
    });
  }
  // ...
```

هذا متوقع ولا ينبغي أن يُفسد شيفرتك.

هذا السلوك **الخاص بالتطوير فقط** يساعدك على [إبقاء الـ components نقية (pure).](/learn/keeping-components-pure) يستخدم React ناتج أحد الاستدعاءين ويتجاهل ناتج الآخر. وما دامت دوال الـ component ودوال التهيئة والـ updater functions نقية، فلن يؤثر ذلك في منطقك. لكن إذا كانت غير نقية (impure) عن غير قصد، فهذا يساعدك على ملاحظة الأخطاء.

فمثلًا، هذا الـ updater function غير النقي يعدّل القيمة نفسها (mutate) لمصفوفة (array) في الحالة (state):

```js {2,3}
setTodos(prevTodos => {
  // 🚩 Mistake: mutating state
  prevTodos.push(createTodo());
});
```

ولأن React يستدعي الـ updater function مرتين، سترى أن المهمة أُضيفت مرتين، فتعرف أن هناك خطأ. في هذا المثال، يمكنك إصلاح الخطأ [باستبدال المصفوفة بدلًا من تعديل قيمتها نفسها](#updating-objects-and-arrays-in-state):

```js {2,3}
setTodos(prevTodos => {
  // ✅ Correct: replacing with new state
  return [...prevTodos, createTodo()];
});
```

الآن وقد أصبح هذا الـ updater function نقيًا، فإن استدعاءه مرة إضافية لا يغيّر السلوك. ولهذا يساعدك استدعاء React له مرتين على اكتشاف الأخطاء. **لا يلزم أن تكون نقية إلا دوال الـ component ودوال التهيئة والـ updater functions.** أما معالجات الأحداث (event handler) فلا يلزم أن تكون نقية، لذا لن يستدعيها React مرتين أبدًا.

اقرأ [إبقاء الـ components نقية](/learn/keeping-components-pure) لمعرفة المزيد.

---

### أحاول ضبط الحالة على دالة، لكنها تُستدعى بدلًا من ذلك {/*im-trying-to-set-state-to-a-function-but-it-gets-called-instead*/}

لا يمكنك وضع دالة (function) في الحالة (state) بهذه الطريقة:

```js
const [fn, setFn] = useState(someFunction);

function handleClick() {
  setFn(someOtherFunction);
}
```

لأنك تمرّر دالة، يفترض React أن `someFunction` [دالة تهيئة (initializer function)](#avoiding-recreating-the-initial-state)، وأن `someOtherFunction` [updater function](#updating-state-based-on-the-previous-state)، فيحاول استدعاءهما وتخزين النتيجة. ولكي *تخزّن* دالة فعلًا، عليك وضع `() =>` قبلها في الحالتين. عندها سيخزّن React الدوال التي تمررها.

```js {1,4}
const [fn, setFn] = useState(() => someFunction);

function handleClick() {
  setFn(() => someOtherFunction);
}
```
