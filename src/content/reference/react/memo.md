---
title: memo
---

<Intro>

تتيح لك `memo` تخطّي عمل re-render للـ component عندما لا تتغير الـ props الخاصة به.

```
const MemoizedComponent = memo(SomeComponent, arePropsEqual?)
```

</Intro>

<Note>

يطبّق [React Compiler](/learn/react-compiler) تلقائيًا ما يعادل `memo` على جميع الـ components، مما يقلل الحاجة إلى الـ memoization اليدوي. يمكنك استخدام المصرّف (compiler) ليتولى عمل memoize للـ components تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `memo(Component, arePropsEqual?)` {/*memo*/}

غلّف الـ component بالدالة `memo` لتحصل على نسخة *memoized* من هذا الـ component. لن يعمل React عادةً re-render لهذه النسخة من الـ component عند عمل re-render للـ component الأب (parent) ما دامت الـ props الخاصة بها لم تتغير. لكن React قد يعمل re-render لها مع ذلك: فالـ memoization تحسين للأداء وليس ضمانًا.

```js
import { memo } from 'react';

const SomeComponent = memo(function SomeComponent(props) {
  // ...
});
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `Component`: الـ component الذي تريد عمل memoize له. لا تعدّل `memo` هذا الـ component، بل تُرجع component جديدًا memoized بدلًا من ذلك. يُقبل أي component صالح في React، بما في ذلك الدوال (function) والـ components الخاصة بـ [`forwardRef`](/reference/react/forwardRef).

* `arePropsEqual` **اختياري**: دالة تقبل وسيطين (argument): الـ props السابقة للـ component والـ props الجديدة له. يجب أن تُرجع `true` إذا كانت الـ props القديمة والجديدة متساوية، أي إذا كان الـ component سيعرض الناتج نفسه ويسلك السلوك نفسه مع الـ props الجديدة كما مع القديمة. وإلا فيجب أن تُرجع `false`. عادةً لن تحدد هذه الدالة. افتراضيًا، سيقارن React كل prop باستخدام [`Object.is`.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)

#### القيمة المُرجعة {/*returns*/}

تُرجع `memo` component جديدًا في React. يسلك السلوك نفسه الذي يسلكه الـ component الممرَّر إلى `memo`، إلا أن React لن يعمل re-render له دائمًا عند عمل re-render للـ component الأب (parent) ما لم تتغير الـ props الخاصة به.

---

## الاستخدام {/*usage*/}

### تخطّي عمل re-render عندما لا تتغير الـ props {/*skipping-re-rendering-when-props-are-unchanged*/}

يعمل React عادةً re-render للـ component كلما عمل re-render للـ component الأب (parent) الخاص به. باستخدام `memo` يمكنك إنشاء component لن يعمل React re-render له عند عمل re-render للـ component الأب ما دامت الـ props الجديدة مطابقة للقديمة. يُقال عن مثل هذا الـ component إنه *memoized*.

لعمل memoize للـ component، غلّفه بـ `memo` واستخدم القيمة التي تُرجعها بدلًا من الـ component الأصلي:

```js
const Greeting = memo(function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
});

export default Greeting;
```

يجب أن يكون لأي component في React دائمًا [منطق render نقي (pure).](/learn/keeping-components-pure) يعني هذا أنه يجب أن يُرجع الناتج نفسه إذا لم تتغير الـ props والحالة (state) والـ context. باستخدام `memo` فأنت تخبر React بأن الـ component يلتزم بهذا الشرط، فلا يحتاج React إلى عمل re-render ما دامت الـ props الخاصة به لم تتغير. وحتى مع `memo`، سيعمل React re-render للـ component إذا تغيرت حالته الخاصة أو تغيّر context يستخدمه.

في هذا المثال، لاحظ أنه يحدث re-render للـ component `Greeting` كلما تغيّر `name` (لأنه أحد الـ props الخاصة به)، لكن ليس عند تغيّر `address` (لأنه لا يُمرَّر إلى `Greeting` كـ prop):

<Sandpack>

```js
import { memo, useState } from 'react';

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  return <h3>Hello{name && ', '}{name}!</h3>;
});
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

</Sandpack>

<Note>

**يجب ألا تعتمد على `memo` إلا كتحسين للأداء.** إذا كانت شيفرتك لا تعمل بدونها، فابحث عن المشكلة الأساسية وأصلحها أولًا. بعد ذلك يمكنك إضافة `memo` لتحسين الأداء.

</Note>

<DeepDive>

#### هل يجب أن تضيف memo في كل مكان؟ {/*should-you-add-memo-everywhere*/}

إذا كان تطبيقك يشبه هذا الموقع، وأغلب التفاعلات فيه واسعة النطاق (مثل استبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى الـ memoization. أما إذا كان تطبيقك أقرب إلى محرر رسم، وأغلب التفاعلات فيه دقيقة (مثل تحريك الأشكال)، فقد تجد الـ memoization مفيدًا جدًا.

لا يفيد التحسين باستخدام `memo` إلا عندما يحدث re-render للـ component كثيرًا بالـ props نفسها تمامًا، ويكون منطق الـ re-render مكلفًا. إذا لم يكن هناك تأخر ملحوظ عند عمل re-render للـ component، فلا حاجة إلى `memo`. وتذكّر أن `memo` عديمة الفائدة تمامًا إذا كانت الـ props الممرَّرة إلى الـ component *مختلفة دائمًا*، كأن تمرّر كائنًا (object) أو دالة (function) عادية معرَّفة أثناء الـ render. ولهذا ستحتاج غالبًا إلى [`useMemo`](/reference/react/useMemo#skipping-re-rendering-of-components) و[`useCallback`](/reference/react/useCallback#skipping-re-rendering-of-components) مع `memo`.

لا فائدة من تغليف component بـ `memo` في الحالات الأخرى. ولا ضرر كبيرًا من ذلك أيضًا، لذا تختار بعض الفرق ألّا تفكر في كل حالة على حدة، وأن تعمل memoize لأكبر قدر ممكن. عيب هذا النهج أن الشيفرة تصبح أقل قابلية للقراءة. كما أن الـ memoization ليس فعّالًا دائمًا: تكفي قيمة واحدة "جديدة دائمًا" لإبطال فائدة الـ memoization للـ component كله.

**عمليًا، يمكنك جعل كثير من الـ memoization غير ضروري باتباع بضعة مبادئ:**

1. عندما يغلّف component بصريًا components أخرى، دعه [يقبل JSX كـ children.](/learn/passing-props-to-a-component#passing-jsx-as-children) بهذه الطريقة، عندما يحدّث الـ wrapper component حالته (state) الخاصة، يعرف React أن الـ children الخاصة به لا تحتاج إلى عمل re-render.
1. فضّل الحالة المحلية ولا تُجرِ [رفع الحالة إلى الأعلى](/learn/sharing-state-between-components) (lifting state up) أكثر مما يلزم. فمثلًا، لا تحتفظ بحالة عابرة مثل النماذج وما إذا كان عنصر ما تحت المؤشر في أعلى شجرتك (tree) أو في مكتبة حالة عامة.
1. أبقِ [منطق الـ render نقيًا (pure).](/learn/keeping-components-pure) إذا تسبب عمل re-render لـ component في مشكلة أو أنتج أثرًا بصريًا ملحوظًا، فهذا خطأ في الـ component الخاص بك! أصلح الخطأ بدلًا من إضافة الـ memoization.
1. تجنّب [الـ Effects غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج أغلب مشكلات الأداء في تطبيقات React عن سلاسل تحديثات تنشأ من الـ Effects التي تجعل الـ components تعمل render مرارًا وتكرارًا.
1. حاول [إزالة الـ dependencies غير الضرورية من الـ Effects.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من الـ memoization، غالبًا ما يكون أبسط أن تنقل كائنًا أو دالة إلى داخل الـ Effect أو إلى خارج الـ component.

إذا ظل تفاعل معيّن بطيئًا، [فاستخدم أداة التحليل (profiler) في React Developer Tools](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لترى أي الـ components ستستفيد أكثر من الـ memoization، وأضفه حيث يلزم. تجعل هذه المبادئ الـ components الخاصة بك أسهل في تصحيح الأخطاء والفهم، لذا من الجيد اتباعها في كل الأحوال. وعلى المدى البعيد، نبحث في [عمل memoization على مستوى دقيق تلقائيًا](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

---

### تحديث component memoized باستخدام الحالة {/*updating-a-memoized-component-using-state*/}

حتى عندما يكون الـ component memoized، سيحدث re-render للـ component عند تغيّر حالته (state) الخاصة. يتعلق الـ memoization فقط بالـ props التي تُمرَّر إلى الـ component من الـ component الأب (parent).

<Sandpack>

```js
import { memo, useState } from 'react';

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log('Greeting was rendered at', new Date().toLocaleTimeString());
  const [greeting, setGreeting] = useState('Hello');
  return (
    <>
      <h3>{greeting}{name && ', '}{name}!</h3>
      <GreetingSelector value={greeting} onChange={setGreeting} />
    </>
  );
});

function GreetingSelector({ value, onChange }) {
  return (
    <>
      <label>
        <input
          type="radio"
          checked={value === 'Hello'}
          onChange={e => onChange('Hello')}
        />
        Regular greeting
      </label>
      <label>
        <input
          type="radio"
          checked={value === 'Hello and welcome'}
          onChange={e => onChange('Hello and welcome')}
        />
        Enthusiastic greeting
      </label>
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

</Sandpack>

إذا ضبطت متغير حالة (state variable) على قيمته الحالية، فسيتخطى React عمل re-render للـ component حتى بدون `memo`. قد ترى مع ذلك دالة (function) الـ component تُستدعى مرة إضافية، لكن النتيجة ستُهمَل.

---

### تحديث component memoized باستخدام الـ context {/*updating-a-memoized-component-using-a-context*/}

حتى عندما يكون الـ component memoized، سيحدث re-render للـ component عند تغيّر context يستخدمه. يتعلق الـ memoization فقط بالـ props التي تُمرَّر إلى الـ component من الـ component الأب (parent).

<Sandpack>

```js
import { createContext, memo, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('dark');

  function handleClick() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  return (
    <ThemeContext value={theme}>
      <button onClick={handleClick}>
        Switch theme
      </button>
      <Greeting name="Taylor" />
    </ThemeContext>
  );
}

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  const theme = useContext(ThemeContext);
  return (
    <h3 className={theme}>Hello, {name}!</h3>
  );
});
```

```css
label {
  display: block;
  margin-bottom: 16px;
}

.light {
  color: black;
  background-color: white;
}

.dark {
  color: white;
  background-color: black;
}
```

</Sandpack>

لجعل الـ component يعمل re-render فقط عندما يتغير *جزء* من context ما، قسّم الـ component إلى اثنين من الـ components. اقرأ ما تحتاج إليه من الـ context في الـ component الخارجي، ومرّره كـ prop إلى component ابن (child) memoized.

---

### تقليل تغيّر الـ props {/*minimizing-props-changes*/}

عند استخدام `memo`، يحدث re-render للـ component كلما كان أي prop غير *متساوٍ مساواة سطحية* مع قيمته السابقة. يعني هذا أن React يقارن كل prop في الـ component بقيمته السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). لاحظ أن `Object.is(3, 3)` تساوي `true`، لكن `Object.is({}, {})` تساوي `false`.


للاستفادة القصوى من `memo`، قلّل عدد مرات تغيّر الـ props. فمثلًا، إذا كان الـ prop كائنًا (object)، فامنع الـ component الأب (parent) من إعادة إنشاء ذلك الكائن في كل مرة باستخدام [`useMemo`:](/reference/react/useMemo)

```js {5-8}
function Page() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  const person = useMemo(
    () => ({ name, age }),
    [name, age]
  );

  return <Profile person={person} />;
}

const Profile = memo(function Profile({ person }) {
  // ...
});
```

طريقة أفضل لتقليل تغيّر الـ props هي التأكد من أن الـ component يقبل في الـ props الحد الأدنى من المعلومات اللازمة. فمثلًا، يمكنه قبول قيم منفردة بدلًا من كائن كامل:

```js {4,7}
function Page() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);
  return <Profile name={name} age={age} />;
}

const Profile = memo(function Profile({ name, age }) {
  // ...
});
```

حتى القيم المنفردة يمكن أحيانًا اشتقاق قيم أقل تغيّرًا منها. فمثلًا، هنا يقبل الـ component قيمة منطقية (boolean) تشير إلى وجود قيمة بدلًا من القيمة نفسها:

```js {3}
function GroupsLanding({ person }) {
  const hasGroups = person.groups !== null;
  return <CallToAction hasGroups={hasGroups} />;
}

const CallToAction = memo(function CallToAction({ hasGroups }) {
  // ...
});
```

عندما تحتاج إلى تمرير دالة (function) إلى component memoized، فإما أن تعرّفها خارج الـ component فلا تتغير أبدًا، وإما أن تستخدم [`useCallback`](/reference/react/useCallback#skipping-re-rendering-of-components) لعمل cache لتعريفها بين الـ re-renders.

---

### تحديد دالة مقارنة مخصصة {/*specifying-a-custom-comparison-function*/}

في حالات نادرة قد يتعذر تقليل تغيّر الـ props الخاصة بـ component memoized. في هذه الحالة يمكنك تقديم دالة (function) مقارنة مخصصة، سيستخدمها React لمقارنة الـ props القديمة والجديدة بدلًا من المساواة السطحية. تُمرَّر هذه الدالة وسيطًا (argument) ثانيًا إلى `memo`. يجب ألا تُرجع `true` إلا إذا كانت الـ props الجديدة ستنتج الناتج نفسه الذي تنتجه الـ props القديمة؛ وإلا فيجب أن تُرجع `false`.

```js {3}
const Chart = memo(function Chart({ dataPoints }) {
  // ...
}, arePropsEqual);

function arePropsEqual(oldProps, newProps) {
  return (
    oldProps.dataPoints.length === newProps.dataPoints.length &&
    oldProps.dataPoints.every((oldPoint, index) => {
      const newPoint = newProps.dataPoints[index];
      return oldPoint.x === newPoint.x && oldPoint.y === newPoint.y;
    })
  );
}
```

إذا فعلت ذلك، فاستخدم لوحة الأداء (Performance) في أدوات المطوّر في متصفحك للتأكد من أن دالة المقارنة أسرع فعلًا من عمل re-render للـ component. قد تفاجئك النتيجة.

عند إجراء قياسات الأداء، تأكد من أن React يعمل في وضع الإنتاج.

<Pitfall>

إذا قدّمت تنفيذًا مخصصًا لـ `arePropsEqual`، **فيجب أن تقارن كل prop، بما في ذلك الدوال.** كثيرًا ما [تحتفظ الدوال عبر الإغلاق (closure)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures) بالـ props والحالة (state) الخاصة بالـ components الأب (parent). إذا أرجعت `true` عندما تكون `oldProps.onClick !== newProps.onClick`، فسيظل الـ component "يرى" الـ props والحالة من الـ render السابق داخل معالج الحدث (event handler) `onClick`، مما يؤدي إلى أخطاء مربكة جدًا.

تجنّب إجراء فحوص مساواة عميقة داخل `arePropsEqual` ما لم تكن متأكدًا بنسبة 100% من أن بنية البيانات التي تتعامل معها لها عمق محدود معروف. **قد تصبح فحوص المساواة العميقة بطيئة للغاية** وقد تجمّد تطبيقك لعدة ثوانٍ إذا غيّر أحدهم بنية البيانات لاحقًا.

</Pitfall>

---

### هل ما زلت بحاجة إلى React.memo إذا استخدمت React Compiler؟ {/*react-compiler-memo*/}

عندما تفعّل [React Compiler](/learn/react-compiler)، فعادةً لن تحتاج إلى `React.memo` بعد الآن. يحسّن المصرّف (compiler) عمل re-render للـ components تلقائيًا نيابةً عنك.

إليك كيف يعمل ذلك:

**بدون React Compiler**، تحتاج إلى `React.memo` لمنع الـ re-renders غير الضرورية:

```js
// Parent re-renders every second
function Parent() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <h1>Seconds: {seconds}</h1>
      <ExpensiveChild name="John" />
    </>
  );
}

// Without memo, this re-renders every second even though props don't change
const ExpensiveChild = memo(function ExpensiveChild({ name }) {
  console.log('ExpensiveChild rendered');
  return <div>Hello, {name}!</div>;
});
```

**مع تفعيل React Compiler**، يحدث التحسين نفسه تلقائيًا:

```js
// No memo needed - compiler prevents re-renders automatically
function ExpensiveChild({ name }) {
  console.log('ExpensiveChild rendered');
  return <div>Hello, {name}!</div>;
}
```

وهذا هو الجزء الأساسي مما يولّده React Compiler:

```js {6-12}
function Parent() {
  const $ = _c(7);
  const [seconds, setSeconds] = useState(0);
  // ... other code ...

  let t3;
  if ($[4] === Symbol.for("react.memo_cache_sentinel")) {
    t3 = <ExpensiveChild name="John" />;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  // ... return statement ...
}
```

لاحظ الأسطر المميّزة: يغلّف المصرّف `<ExpensiveChild name="John" />` بفحص الـ cache. وبما أن الـ prop `name` هو دائمًا `"John"`، فإن هذا الـ JSX يُنشأ مرة واحدة ويُعاد استخدامه عند كل re-render للـ component الأب (parent). وهذا بالضبط ما تفعله `React.memo`: تمنع الـ component الابن (child) من عمل re-render عندما لا تتغير الـ props الخاصة به.

يقوم React Compiler تلقائيًا بما يلي:
1. يتتبع أن الـ prop `name` الممرَّر إلى `ExpensiveChild` لم يتغير
2. يعيد استخدام JSX الذي أُنشئ سابقًا لـ `<ExpensiveChild name="John" />`
3. يتخطى عمل re-render لـ `ExpensiveChild` تمامًا

يعني هذا أنه **يمكنك إزالة `React.memo` من الـ components بأمان عند استخدام React Compiler**. يوفّر المصرّف التحسين نفسه تلقائيًا، فتصبح شيفرتك أنظف وأسهل في الصيانة.

<Note>

تحسين المصرّف في الواقع أشمل من `React.memo`. فهو يعمل memoize أيضًا للقيم الوسيطة والحسابات المكلفة داخل الـ components، على نحو يشبه الجمع بين `React.memo` و`useMemo` في شجرة (tree) الـ components كلها.

</Note>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}
### يحدث re-render للـ component الخاص بي عندما يكون أحد الـ props كائنًا أو مصفوفة أو دالة {/*my-component-rerenders-when-a-prop-is-an-object-or-array*/}

يقارن React الـ props القديمة والجديدة بالمساواة السطحية: أي ينظر فيما إذا كان كل prop جديد مساويًا بالمرجع للـ prop القديم. إذا أنشأت كائنًا (object) أو مصفوفة (array) جديدة في كل مرة يحدث فيها re-render للـ component الأب (parent)، فسيعدّها React متغيرة حتى لو كانت عناصرها (element) المنفردة هي نفسها. وبالمثل، إذا أنشأت دالة (function) جديدة أثناء عمل render للـ component الأب، فسيعدّها React متغيرة حتى لو كان تعريفها هو نفسه. لتجنب ذلك، [بسّط الـ props أو اعمل memoize لها في الـ component الأب](#minimizing-props-changes).
