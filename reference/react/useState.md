---
title: useState
---

<Intro>

`useState` خطّاف (Hook) في React يتيح لك إضافة [متغير حالة](/learn/state-a-components-memory) إلى مكوّنك.

```js
const [state, setState] = useState(initialState)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useState(initialState)` {/*usestate*/}

استدعِ `useState` في المستوى الأعلى من مكوّنك للتصريح بـ[متغير حالة.](/learn/state-a-components-memory)

```js
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(28);
  const [name, setName] = useState('Taylor');
  const [todos, setTodos] = useState(() => createTodos());
  // ...
```

الاصطلاح المتبع هو تسمية متغيرات الحالة بالشكل `[something, setSomething]` باستخدام [تفكيك المصفوفة.](https://javascript.info/destructuring-assignment)

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `initialState`: القيمة التي تريدها أن تكون القيمة الأولية للحالة. يمكن أن تكون قيمة من أي نوع، لكن هناك سلوكًا خاصًا للدوال. يُتجاهل هذا الوسيط بعد التصيير الأول.
  * إذا مرّرت دالة كـ `initialState`، فستُعامل على أنها _دالة تهيئة_ (initializer function). يجب أن تكون نقية، وألا تأخذ أي وسائط، وأن تُرجع قيمة من أي نوع. سيستدعي React دالة التهيئة عند تهيئة المكوّن، ويخزّن القيمة التي تُرجعها كحالة أولية. [شاهد مثالًا أدناه.](#avoiding-recreating-the-initial-state)

#### القيمة المُرجعة {/*returns*/}

يُرجع `useState` مصفوفة فيها قيمتان بالضبط:

1. الحالة الحالية. أثناء التصيير الأول ستطابق `initialState` التي مرّرتها.
2. [دالة `set`](#setstate) التي تتيح لك تحديث الحالة إلى قيمة مختلفة وإطلاق إعادة تصيير.

#### محاذير {/*caveats*/}

* `useState` خطّاف، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من مكوّنك** أو من خطّافاتك الخاصة. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج مكوّنًا جديدًا وانقل الحالة إليه.
* في الوضع الصارم (Strict Mode)، سيستدعي React **دالة التهيئة مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. وإذا كانت دالة التهيئة نقية (كما ينبغي)، فلن يؤثر ذلك في السلوك. وسيُتجاهل ناتج أحد الاستدعاءين.

---

### دوال `set`، مثل `setSomething(nextState)` {/*setstate*/}

تتيح لك دالة `set` التي يُرجعها `useState` تحديث الحالة إلى قيمة مختلفة وإطلاق إعادة تصيير. يمكنك تمرير الحالة التالية مباشرةً، أو دالة تحسبها من الحالة السابقة:

```js
const [name, setName] = useState('Edward');

function handleClick() {
  setName('Taylor');
  setAge(a => a + 1);
  // ...
```

#### المعاملات {/*setstate-parameters*/}

* `nextState`: القيمة التي تريدها أن تكون الحالة. يمكن أن تكون قيمة من أي نوع، لكن هناك سلوكًا خاصًا للدوال.
  * إذا مرّرت دالة كـ `nextState`، فستُعامل على أنها _دالة تحديث_ (updater function). يجب أن تكون نقية، وأن تأخذ الحالة المعلّقة كوسيطها الوحيد، وأن تُرجع الحالة التالية. سيضع React دالة التحديث في قائمة انتظار ويعيد تصيير مكوّنك. وأثناء التصيير التالي، سيحسب React الحالة التالية بتطبيق جميع دوال التحديث الموجودة في قائمة الانتظار على الحالة السابقة. [شاهد مثالًا أدناه.](#updating-state-based-on-the-previous-state)

#### القيمة المُرجعة {/*setstate-returns*/}

دوال `set` ليس لها قيمة مُرجعة.

#### محاذير {/*setstate-caveats*/}

* دالة `set` **تحدّث متغير الحالة للتصيير *التالي* فقط**. فإذا قرأت متغير الحالة بعد استدعاء دالة `set`، [فستظل تحصل على القيمة القديمة](#ive-updated-the-state-but-logging-gives-me-the-old-value) التي كانت على الشاشة قبل استدعائك.

* إذا كانت القيمة الجديدة التي قدّمتها مطابقة لـ `state` الحالية، بحسب المقارنة بـ [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)، فسيتخطى React **إعادة تصيير المكوّن وأبنائه.** وهذا تحسين للأداء. ومع أن React قد يحتاج في بعض الحالات إلى استدعاء مكوّنك قبل أن يتخطى أبناءه، فلا ينبغي أن يؤثر ذلك في شيفرتك.

* يجمّع React تحديثات الحالة ([التجميع (batching)](/learn/queueing-a-series-of-state-updates)). فهو يحدّث الشاشة **بعد أن تعمل جميع معالجات الأحداث** وتستدعي دوال `set` الخاصة بها. وهذا يمنع إعادة التصيير عدة مرات أثناء حدث واحد. وفي الحالة النادرة التي تحتاج فيها إلى إجبار React على تحديث الشاشة مبكرًا، مثلًا للوصول إلى DOM، يمكنك استخدام [`flushSync`.](/reference/react-dom/flushSync)

* لدالة `set` هوية ثابتة، لذا سترى غالبًا أنها تُحذف من تبعيات التأثير (Effect)، لكن تضمينها لن يجعل التأثير يعمل. وإذا سمحت لك أداة الفحص (linter) بحذف تبعية دون أخطاء، فحذفها آمن. [اقرأ المزيد عن إزالة تبعيات التأثير.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)

* استدعاء دالة `set` *أثناء التصيير* مسموح فقط من داخل المكوّن الذي يُصيَّر حاليًا. سيتخلص React من مخرجاته ويحاول فورًا تصييره مرة أخرى بالحالة الجديدة. نادرًا ما تحتاج إلى هذا النمط، لكن يمكنك استخدامه لـ**تخزين معلومات من عمليات التصيير السابقة**. [شاهد مثالًا أدناه.](#storing-information-from-previous-renders)

* في الوضع الصارم، سيستدعي React **دالة التحديث مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. وإذا كانت دالة التحديث نقية (كما ينبغي)، فلن يؤثر ذلك في السلوك. وسيُتجاهل ناتج أحد الاستدعاءين.

---

## الاستخدام {/*usage*/}

### إضافة حالة إلى مكوّن {/*adding-state-to-a-component*/}

استدعِ `useState` في المستوى الأعلى من مكوّنك للتصريح بـ[متغير حالة واحد أو أكثر.](/learn/state-a-components-memory)

```js [[1, 4, "age"], [2, 4, "setAge"], [3, 4, "42"], [1, 5, "name"], [2, 5, "setName"], [3, 5, "'Taylor'"]]
import { useState } from 'react';

function MyComponent() {
  const [age, setAge] = useState(42);
  const [name, setName] = useState('Taylor');
  // ...
```

الاصطلاح المتبع هو تسمية متغيرات الحالة بالشكل `[something, setSomething]` باستخدام [تفكيك المصفوفة.](https://javascript.info/destructuring-assignment)

يُرجع `useState` مصفوفة فيها عنصران بالضبط:

1. <CodeStep step={1}>الحالة الحالية</CodeStep> لمتغير الحالة هذا، وتُضبط في البداية على <CodeStep step={3}>الحالة الأولية</CodeStep> التي قدّمتها.
2. <CodeStep step={2}>دالة `set`</CodeStep> التي تتيح لك تغييرها إلى أي قيمة أخرى استجابةً للتفاعل.

لتحديث ما يظهر على الشاشة، استدعِ دالة `set` مع حالة تالية:

```js [[2, 2, "setName"]]
function handleClick() {
  setName('Robin');
}
```

سيخزّن React الحالة التالية، ويصيّر مكوّنك مرة أخرى بالقيم الجديدة، ويحدّث واجهة المستخدم.

<Pitfall>

استدعاء دالة `set` [**لا** يغيّر الحالة الحالية في الشيفرة التي تعمل بالفعل](#ive-updated-the-state-but-logging-gives-me-the-old-value):

```js {3}
function handleClick() {
  setName('Robin');
  console.log(name); // Still "Taylor"!
}
```

هو يؤثر فقط في ما سيُرجعه `useState` بدءًا من التصيير *التالي*.

</Pitfall>

<Recipes titleText="أمثلة أساسية على useState" titleId="examples-basic">

#### عدّاد (رقم) {/*counter-number*/}

في هذا المثال، يحمل متغير الحالة `count` رقمًا. النقر على الزر يزيده.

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

في هذا المثال، يحمل متغير الحالة `text` سلسلة نصية. عندما تكتب، يقرأ `handleChange` أحدث قيمة للإدخال من عنصر DOM الخاص بحقل الإدخال في المتصفح، ويستدعي `setText` لتحديث الحالة. وهذا يتيح لك عرض `text` الحالي أدناه.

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

في هذا المثال، يحمل متغير الحالة `liked` قيمة منطقية. عندما تنقر على حقل الإدخال، تحدّث `setLiked` متغير الحالة `liked` بحسب ما إذا كانت خانة الاختيار في المتصفح محددة. ويُستخدم المتغير `liked` لتصيير النص أسفل خانة الاختيار.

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

يمكنك التصريح بأكثر من متغير حالة في المكوّن نفسه. وكل متغير حالة مستقل تمامًا عن غيره.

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

لكن بعد نقرة واحدة، ستكون `age` تساوي `43` فقط وليس `45`! وذلك لأن استدعاء دالة `set` [لا يحدّث](/learn/state-as-a-snapshot) متغير الحالة `age` في الشيفرة التي تعمل بالفعل. فيصبح كل استدعاء `setAge(age + 1)` هو `setAge(43)`.

لحل هذه المشكلة، **يمكنك تمرير _دالة تحديث_ (updater function)** إلى `setAge` بدلًا من الحالة التالية:

```js [[1, 2, "a", 0], [2, 2, "a + 1"], [1, 3, "a", 0], [2, 3, "a + 1"], [1, 4, "a", 0], [2, 4, "a + 1"]]
function handleClick() {
  setAge(a => a + 1); // setAge(42 => 43)
  setAge(a => a + 1); // setAge(43 => 44)
  setAge(a => a + 1); // setAge(44 => 45)
}
```

هنا، `a => a + 1` هي دالة التحديث لديك. تأخذ <CodeStep step={1}>الحالة المعلّقة</CodeStep> وتحسب منها <CodeStep step={2}>الحالة التالية</CodeStep>.

يضع React دوال التحديث لديك في [قائمة انتظار.](/learn/queueing-a-series-of-state-updates) ثم أثناء التصيير التالي، سيستدعيها بالترتيب نفسه:

1. ستستقبل `a => a + 1` القيمة `42` كحالة معلّقة وتُرجع `43` كحالة تالية.
1. ستستقبل `a => a + 1` القيمة `43` كحالة معلّقة وتُرجع `44` كحالة تالية.
1. ستستقبل `a => a + 1` القيمة `44` كحالة معلّقة وتُرجع `45` كحالة تالية.

لا توجد تحديثات أخرى في قائمة الانتظار، لذا سيخزّن React القيمة `45` كحالة حالية في النهاية.

جرى العُرف على تسمية وسيط الحالة المعلّقة بالحرف الأول من اسم متغير الحالة، مثل `a` لـ `age`. لكن يمكنك أيضًا تسميته `prevAge` أو أي اسم آخر تراه أوضح.

قد يستدعي React [دوال التحديث لديك مرتين](#my-initializer-or-updater-function-runs-twice) أثناء التطوير للتحقق من أنها [نقية.](/learn/keeping-components-pure)

<DeepDive>

#### هل يُفضَّل استخدام دالة التحديث دائمًا؟ {/*is-using-an-updater-always-preferred*/}

قد تسمع توصية بكتابة شيفرة مثل `setAge(a => a + 1)` دائمًا إذا كانت الحالة التي تضبطها محسوبة من الحالة السابقة. لا ضرر في ذلك، لكنه ليس ضروريًا دائمًا أيضًا.

في معظم الحالات، لا فرق بين هذين الأسلوبين. فيضمن React دائمًا أنه في إجراءات المستخدم المقصودة، مثل النقرات، يُحدَّث متغير الحالة `age` قبل النقرة التالية. وهذا يعني أنه لا خطر من أن يرى معالج النقر قيمة `age` "قديمة" في بداية معالج الحدث.

لكن إذا أجريت عدة تحديثات داخل الحدث نفسه، فقد تفيدك دوال التحديث. وتفيد أيضًا إذا كان الوصول إلى متغير الحالة نفسه غير مريح (قد تواجه ذلك عند تحسين عمليات إعادة التصيير).

إذا كنت تفضّل الاتساق على صياغة أطول قليلًا، فمن المعقول أن تكتب دالة تحديث دائمًا إذا كانت الحالة التي تضبطها محسوبة من الحالة السابقة. وإذا كانت محسوبة من الحالة السابقة لمتغير حالة *آخر*، فقد ترغب في دمجهما في كائن واحد و[استخدام مخفِّض (reducer).](/learn/extracting-state-logic-into-a-reducer)

</DeepDive>

<Recipes titleText="الفرق بين تمرير دالة تحديث وتمرير الحالة التالية مباشرةً" titleId="examples-updater">

#### تمرير دالة التحديث {/*passing-the-updater-function*/}

يمرّر هذا المثال دالة التحديث، لذا يعمل الزر "+3".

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

هذا المثال **لا** يمرّر دالة التحديث، لذا **لا يعمل** الزر "+3" **كما هو مقصود**.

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

يمكنك وضع الكائنات والمصفوفات في الحالة. في React، تُعدّ الحالة للقراءة فقط، لذا **ينبغي أن *تستبدل* كائناتك الحالية لا أن *تعدّلها مباشرةً***. فمثلًا، إذا كان لديك كائن `form` في الحالة، فلا تعدّله مباشرةً:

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

في هذا المثال، يحمل متغير الحالة `form` كائنًا. لكل حقل إدخال معالج تغيير يستدعي `setForm` مع الحالة التالية للنموذج كله. وتضمن صياغة النشر `{ ...form }` أن كائن الحالة يُستبدل ولا يُعدَّل مباشرةً.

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

في هذا المثال، الحالة أكثر تداخلًا. عندما تحدّث حالة متداخلة، تحتاج إلى إنشاء نسخة من الكائن الذي تحدّثه، ومن أي كائنات "تحتويه" وصولًا إلى الأعلى. اقرأ [تحديث كائن متداخل](/learn/updating-objects-in-state#updating-a-nested-object) لمعرفة المزيد.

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

في هذا المثال، يحمل متغير الحالة `todos` مصفوفة. يستدعي معالج كل زر `setTodos` مع النسخة التالية من تلك المصفوفة. وتضمن صياغة النشر `[...todos]` والدالتان `todos.map()` و`todos.filter()` أن مصفوفة الحالة تُستبدل ولا تُعدَّل مباشرةً.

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

إذا بدا لك تحديث المصفوفات والكائنات دون تعديل مباشر مملًّا، فيمكنك استخدام مكتبة مثل [Immer](https://github.com/immerjs/use-immer) لتقليل الشيفرة المتكررة. تتيح لك Immer كتابة شيفرة موجزة كما لو كنت تعدّل الكائنات مباشرةً، لكنها في الخلفية تُجري تحديثات غير قابلة للتغيير:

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

### تجنب إعادة إنشاء الحالة الأولية {/*avoiding-recreating-the-initial-state*/}

يحفظ React الحالة الأولية مرة واحدة ويتجاهلها في عمليات التصيير التالية.

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos());
  // ...
```

مع أن نتيجة `createInitialTodos()` تُستخدم في التصيير الأول فقط، فإنك ما زلت تستدعي هذه الدالة في كل تصيير. وقد يكون هذا إهدارًا إذا كانت تُنشئ مصفوفات كبيرة أو تجري حسابات مكلفة.

لحل ذلك، يمكنك بدلًا من ذلك **تمريرها إلى `useState` كدالة _تهيئة_ (initializer):**

```js
function TodoList() {
  const [todos, setTodos] = useState(createInitialTodos);
  // ...
```

لاحظ أنك تمرّر `createInitialTodos`، أي *الدالة نفسها*، وليس `createInitialTodos()` التي هي نتيجة استدعائها. إذا مرّرت دالة إلى `useState`، فلن يستدعيها React إلا أثناء التهيئة.

قد يستدعي React [دوال التهيئة لديك مرتين](#my-initializer-or-updater-function-runs-twice) أثناء التطوير للتحقق من أنها [نقية.](/learn/keeping-components-pure)

<Recipes titleText="الفرق بين تمرير دالة تهيئة وتمرير الحالة الأولية مباشرةً" titleId="examples-initializer">

#### تمرير دالة التهيئة {/*passing-the-initializer-function*/}

يمرّر هذا المثال دالة التهيئة، لذا لا تعمل الدالة `createInitialTodos` إلا أثناء التهيئة. ولا تعمل عند إعادة تصيير المكوّن، كما يحدث عندما تكتب في حقل الإدخال.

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

#### تمرير الحالة الأولية مباشرةً {/*passing-the-initial-state-directly*/}

هذا المثال **لا** يمرّر دالة التهيئة، لذا تعمل الدالة `createInitialTodos` في كل تصيير، كما يحدث عندما تكتب في حقل الإدخال. لا يوجد فرق ملحوظ في السلوك، لكن هذه الشيفرة أقل كفاءة.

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

ستصادف الخاصية `key` كثيرًا عند [تصيير القوائم.](/learn/rendering-lists) لكن لها أيضًا غرضًا آخر.

يمكنك **إعادة ضبط حالة مكوّن بتمرير `key` مختلف إليه.** في هذا المثال، يغيّر زر Reset متغير الحالة `version`، الذي نمرره كـ `key` إلى `Form`. وعندما يتغير `key`، يعيد React إنشاء المكوّن `Form` (وجميع أبنائه) من الصفر، فيُعاد ضبط حالته.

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

### تخزين معلومات من عمليات التصيير السابقة {/*storing-information-from-previous-renders*/}

عادةً ستحدّث الحالة في معالجات الأحداث. لكن في حالات نادرة قد تريد تعديل الحالة استجابةً للتصيير، مثلًا قد تريد تغيير متغير حالة عندما تتغير خاصية.

في معظم الحالات، لا تحتاج إلى هذا:

* **إذا كان بالإمكان حساب القيمة التي تحتاجها بالكامل من الخصائص الحالية أو من حالة أخرى، [فأزل تلك الحالة الزائدة تمامًا.](/learn/choosing-the-state-structure#avoid-redundant-state)** وإذا كنت قلقًا من تكرار إعادة الحساب، فقد يساعدك [الخطّاف `useMemo`.](/reference/react/useMemo)
* إذا أردت إعادة ضبط حالة شجرة المكوّنات كلها، [فمرّر `key` مختلفًا إلى مكوّنك.](#resetting-state-with-a-key)
* إذا استطعت، فحدّث كل الحالة ذات الصلة داخل معالجات الأحداث.

في الحالة النادرة التي لا ينطبق فيها أي مما سبق، هناك نمط يمكنك استخدامه لتحديث الحالة بناءً على القيم التي صُيّرت حتى الآن، وذلك باستدعاء دالة `set` أثناء تصيير مكوّنك.

إليك مثالًا. يعرض هذا المكوّن `CountLabel` الخاصية `count` الممررة إليه:

```js src/CountLabel.js
export default function CountLabel({ count }) {
  return <h1>{count}</h1>
}
```

افترض أنك تريد إظهار ما إذا كان العدّاد قد *ازداد أو نقص* منذ آخر تغيير. لا تخبرك الخاصية `count` بذلك، فأنت بحاجة إلى تتبع قيمتها السابقة. أضف متغير الحالة `prevCount` لتتبعها. وأضف متغير حالة آخر اسمه `trend` ليحمل ما إذا كان العدّاد قد ازداد أو نقص. قارن `prevCount` مع `count`، وإذا لم يتساويا، فحدّث كلًّا من `prevCount` و`trend`. الآن يمكنك عرض الخاصية `count` الحالية و*كيف تغيّرت منذ آخر تصيير*.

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

لاحظ أنك إذا استدعيت دالة `set` أثناء التصيير، فيجب أن يكون ذلك داخل شرط مثل `prevCount !== count`، ويجب أن يكون هناك استدعاء مثل `setPrevCount(count)` داخل الشرط. وإلا فسيُعاد تصيير مكوّنك في حلقة حتى ينهار. كما أنه لا يمكنك بهذه الطريقة إلا تحديث حالة المكوّن *الذي يُصيَّر حاليًا*. أما استدعاء دالة `set` الخاصة بمكوّن *آخر* أثناء التصيير فهو خطأ. وأخيرًا، يجب أن يظل استدعاء `set` [يحدّث الحالة دون تعديل مباشر](#updating-objects-and-arrays-in-state)، فهذا لا يعني أن بإمكانك مخالفة قواعد [الدوال النقية](/learn/keeping-components-pure) الأخرى.

قد يصعب فهم هذا النمط، ومن الأفضل عادةً تجنبه. لكنه أفضل من تحديث الحالة داخل تأثير. فعندما تستدعي دالة `set` أثناء التصيير، يعيد React تصيير ذلك المكوّن فور خروج مكوّنك بعبارة `return`، وقبل تصيير الأبناء. وبهذه الطريقة لا يحتاج الأبناء إلى التصيير مرتين. وسيظل باقي دالة مكوّنك يُنفَّذ (وسيُتخلص من النتيجة). وإذا كان شرطك تحت جميع استدعاءات الخطّافات، فيمكنك إضافة `return;` مبكرة لإعادة بدء التصيير أبكر.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### حدّثت الحالة، لكن التسجيل يعطيني القيمة القديمة {/*ive-updated-the-state-but-logging-gives-me-the-old-value*/}

استدعاء دالة `set` **لا يغيّر الحالة في الشيفرة التي تعمل**:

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

وذلك لأن [الحالة تتصرف كلقطة.](/learn/state-as-a-snapshot) فتحديث الحالة يطلب تصييرًا آخر بقيمة الحالة الجديدة، لكنه لا يؤثر في متغير JavaScript المسمى `count` داخل معالج الحدث الذي يعمل بالفعل.

إذا احتجت إلى استخدام الحالة التالية، فيمكنك حفظها في متغير قبل تمريرها إلى دالة `set`:

```js
const nextCount = count + 1;
setCount(nextCount);

console.log(count);     // 0
console.log(nextCount); // 1
```

---

### حدّثت الحالة، لكن الشاشة لا تُحدَّث {/*ive-updated-the-state-but-the-screen-doesnt-update*/}

سيتجاهل React **تحديثك إذا كانت الحالة التالية مساوية للحالة السابقة،** بحسب المقارنة بـ [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). يحدث هذا عادةً عندما تغيّر كائنًا أو مصفوفة في الحالة مباشرةً:

```js
obj.x = 10;  // 🚩 Wrong: mutating existing object
setObj(obj); // 🚩 Doesn't do anything
```

لقد عدّلت الكائن `obj` الموجود مباشرةً ومرّرته مرة أخرى إلى `setObj`، فتجاهل React التحديث. لإصلاح ذلك، عليك التأكد من أنك دائمًا [_تستبدل_ الكائنات والمصفوفات في الحالة بدلًا من _تعديلها مباشرةً_](#updating-objects-and-arrays-in-state):

```js
// ✅ Correct: creating a new object
setObj({
  ...obj,
  x: 10
});
```

---

### تظهر لي رسالة خطأ: "Too many re-renders" {/*im-getting-an-error-too-many-re-renders*/}

قد تظهر لك رسالة خطأ تقول: `Too many re-renders. React limits the number of renders to prevent an infinite loop.` يعني هذا عادةً أنك تضبط الحالة دون شرط *أثناء التصيير*، فيدخل مكوّنك في حلقة: تصيير، ثم ضبط الحالة (مما يسبب تصييرًا)، ثم تصيير، ثم ضبط الحالة (مما يسبب تصييرًا)، وهكذا. وكثيرًا ما يكون السبب خطأً في تحديد معالج الحدث:

```js {1-2}
// 🚩 Wrong: calls the handler during render
return <button onClick={handleClick()}>Click me</button>

// ✅ Correct: passes down the event handler
return <button onClick={handleClick}>Click me</button>

// ✅ Correct: passes down an inline function
return <button onClick={(e) => handleClick(e)}>Click me</button>
```

إذا لم تستطع العثور على سبب هذا الخطأ، فانقر على السهم بجانب الخطأ في وحدة التحكم وتصفّح مكدس JavaScript للعثور على استدعاء دالة `set` المحدد المسؤول عن الخطأ.

---

### دالة التهيئة أو دالة التحديث لديّ تعمل مرتين {/*my-initializer-or-updater-function-runs-twice*/}

في [الوضع الصارم](/reference/react/StrictMode)، سيستدعي React بعض دوالك مرتين بدلًا من مرة واحدة:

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

هذا السلوك **الخاص بالتطوير فقط** يساعدك على [إبقاء المكوّنات نقية.](/learn/keeping-components-pure) يستخدم React ناتج أحد الاستدعاءين ويتجاهل ناتج الآخر. وما دامت دوال مكوّنك والتهيئة والتحديث نقية، فلن يؤثر ذلك في منطقك. لكن إذا كانت غير نقية عن غير قصد، فهذا يساعدك على ملاحظة الأخطاء.

فمثلًا، دالة التحديث غير النقية هذه تعدّل مصفوفة في الحالة مباشرةً:

```js {2,3}
setTodos(prevTodos => {
  // 🚩 Mistake: mutating state
  prevTodos.push(createTodo());
});
```

ولأن React يستدعي دالة التحديث مرتين، سترى أن المهمة أُضيفت مرتين، فتعرف أن هناك خطأ. في هذا المثال، يمكنك إصلاح الخطأ [باستبدال المصفوفة بدلًا من تعديلها مباشرةً](#updating-objects-and-arrays-in-state):

```js {2,3}
setTodos(prevTodos => {
  // ✅ Correct: replacing with new state
  return [...prevTodos, createTodo()];
});
```

الآن وقد أصبحت دالة التحديث هذه نقية، فإن استدعاءها مرة إضافية لا يغيّر السلوك. ولهذا يساعدك استدعاء React لها مرتين على اكتشاف الأخطاء. **لا يلزم أن تكون نقية إلا دوال المكوّن والتهيئة والتحديث.** أما معالجات الأحداث فلا يلزم أن تكون نقية، لذا لن يستدعيها React مرتين أبدًا.

اقرأ [إبقاء المكوّنات نقية](/learn/keeping-components-pure) لمعرفة المزيد.

---

### أحاول ضبط الحالة على دالة، لكنها تُستدعى بدلًا من ذلك {/*im-trying-to-set-state-to-a-function-but-it-gets-called-instead*/}

لا يمكنك وضع دالة في الحالة بهذه الطريقة:

```js
const [fn, setFn] = useState(someFunction);

function handleClick() {
  setFn(someOtherFunction);
}
```

لأنك تمرّر دالة، يفترض React أن `someFunction` [دالة تهيئة](#avoiding-recreating-the-initial-state)، وأن `someOtherFunction` [دالة تحديث](#updating-state-based-on-the-previous-state)، فيحاول استدعاءهما وتخزين النتيجة. ولكي *تخزّن* دالة فعلًا، عليك وضع `() =>` قبلها في الحالتين. عندها سيخزّن React الدوال التي تمررها.

```js {1,4}
const [fn, setFn] = useState(() => someFunction);

function handleClick() {
  setFn(() => someOtherFunction);
}
```
