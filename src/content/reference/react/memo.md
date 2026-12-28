---
title: memo
---

<Intro>

تتيح لك `memo` تخطّي إعادة تصيير المكوّن عندما لا تتغير خصائصه (props).

```
const MemoizedComponent = memo(SomeComponent, arePropsEqual?)
```

</Intro>

<Note>

يطبّق [React Compiler](/learn/react-compiler) تلقائيًا ما يعادل `memo` على جميع المكوّنات، مما يقلل الحاجة إلى حفظ النتائج (memoization) يدويًا. يمكنك استخدام المصرِّف ليتولى حفظ نتائج المكوّنات تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `memo(Component, arePropsEqual?)` {/*memo*/}

غلّف المكوّن بالدالة `memo` لتحصل على نسخة *محفوظة النتيجة* (memoized) منه. لن يُعاد عادةً تصيير هذه النسخة من المكوّن عند إعادة تصيير مكوّنه الأب ما دامت خصائصها لم تتغير. لكن React قد يعيد تصييرها مع ذلك: فحفظ النتائج تحسين للأداء وليس ضمانًا.

```js
import { memo } from 'react';

const SomeComponent = memo(function SomeComponent(props) {
  // ...
});
```

[اطّلع على المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `Component`: المكوّن الذي تريد حفظ نتيجته. لا تعدّل `memo` هذا المكوّن، بل تُرجع مكوّنًا جديدًا محفوظ النتيجة. يُقبل أي مكوّن React صالح، بما في ذلك الدوال ومكوّنات [`forwardRef`](/reference/react/forwardRef).

* `arePropsEqual` **اختياري**: دالة تقبل وسيطين: خصائص المكوّن السابقة وخصائصه الجديدة. يجب أن تُرجع `true` إذا كانت الخصائص القديمة والجديدة متساوية، أي إذا كان المكوّن سيُنتج الناتج نفسه ويسلك السلوك نفسه مع الخصائص الجديدة كما مع القديمة. وإلا فيجب أن تُرجع `false`. عادةً لن تحدد هذه الدالة. افتراضيًا، سيقارن React كل خاصية باستخدام [`Object.is`.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)

#### القيمة المُرجعة {/*returns*/}

تُرجع `memo` مكوّن React جديدًا. يسلك السلوك نفسه الذي يسلكه المكوّن الممرَّر إلى `memo`، إلا أن React لن يعيد تصييره دائمًا عند إعادة تصيير مكوّنه الأب ما لم تتغير خصائصه.

---

## الاستخدام {/*usage*/}

### تخطّي إعادة التصيير عندما لا تتغير الخصائص {/*skipping-re-rendering-when-props-are-unchanged*/}

يعيد React عادةً تصيير المكوّن كلما أُعيد تصيير مكوّنه الأب. باستخدام `memo` يمكنك إنشاء مكوّن لن يعيد React تصييره عند إعادة تصيير مكوّنه الأب ما دامت خصائصه الجديدة مطابقة للقديمة. يُقال عن مثل هذا المكوّن إنه *محفوظ النتيجة* (memoized).

لحفظ نتيجة مكوّن، غلّفه بـ `memo` واستخدم القيمة التي تُرجعها بدلًا من مكوّنك الأصلي:

```js
const Greeting = memo(function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
});

export default Greeting;
```

يجب أن يكون لمكوّن React دائمًا [منطق تصيير نقي.](/learn/keeping-components-pure) يعني هذا أنه يجب أن يُرجع الناتج نفسه إذا لم تتغير خصائصه وحالته والسياق (context) الذي يستخدمه. باستخدام `memo` فأنت تخبر React بأن مكوّنك يلتزم بهذا الشرط، فلا يحتاج React إلى إعادة التصيير ما دامت خصائصه لم تتغير. وحتى مع `memo`، سيُعاد تصيير مكوّنك إذا تغيرت حالته الخاصة أو تغيّر سياق يستخدمه.

في هذا المثال، لاحظ أن المكوّن `Greeting` يُعاد تصييره كلما تغيّر `name` (لأنه إحدى خصائصه)، لكن ليس عند تغيّر `address` (لأنه لا يُمرَّر إلى `Greeting` كخاصية):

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

إذا كان تطبيقك يشبه هذا الموقع، وأغلب التفاعلات فيه واسعة النطاق (مثل استبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى حفظ النتائج. أما إذا كان تطبيقك أقرب إلى محرر رسم، وأغلب التفاعلات فيه دقيقة (مثل تحريك الأشكال)، فقد تجد حفظ النتائج مفيدًا جدًا.

لا يفيد التحسين باستخدام `memo` إلا عندما يُعاد تصيير مكوّنك كثيرًا بالخصائص نفسها تمامًا، ويكون منطق إعادة التصيير مكلفًا. إذا لم يكن هناك تأخر ملحوظ عند إعادة تصيير مكوّنك، فلا حاجة إلى `memo`. وتذكّر أن `memo` عديمة الفائدة تمامًا إذا كانت الخصائص الممرَّرة إلى مكوّنك *مختلفة دائمًا*، كأن تمرّر كائنًا أو دالة عادية معرَّفة أثناء التصيير. ولهذا ستحتاج غالبًا إلى [`useMemo`](/reference/react/useMemo#skipping-re-rendering-of-components) و[`useCallback`](/reference/react/useCallback#skipping-re-rendering-of-components) مع `memo`.

لا فائدة من تغليف مكوّن بـ `memo` في الحالات الأخرى. ولا ضرر كبيرًا من ذلك أيضًا، لذا تختار بعض الفرق ألّا تفكر في كل حالة على حدة، وأن تحفظ النتائج قدر الإمكان. عيب هذا النهج أن الشيفرة تصبح أقل قابلية للقراءة. كما أن حفظ النتائج ليس فعّالًا دائمًا: تكفي قيمة واحدة "جديدة دائمًا" لإبطال فائدة حفظ النتائج للمكوّن كله.

**عمليًا، يمكنك جعل كثير من حفظ النتائج غير ضروري باتباع بضعة مبادئ:**

1. عندما يغلّف مكوّن مكوّنات أخرى بصريًا، دعه [يقبل JSX كأبناء (children).](/learn/passing-props-to-a-component#passing-jsx-as-children) بهذه الطريقة، عندما يحدّث المكوّن الغلاف حالته الخاصة، يعرف React أن أبناءه لا يحتاجون إلى إعادة التصيير.
1. فضّل الحالة المحلية ولا [ترفع الحالة للأعلى](/learn/sharing-state-between-components) أكثر مما يلزم. فمثلًا، لا تحتفظ بحالة عابرة مثل النماذج وما إذا كان عنصر ما تحت المؤشر في أعلى شجرتك أو في مكتبة حالة عامة.
1. أبقِ [منطق التصيير نقيًا.](/learn/keeping-components-pure) إذا تسببت إعادة تصيير مكوّن في مشكلة أو أنتجت أثرًا بصريًا ملحوظًا، فهذا خطأ في مكوّنك! أصلح الخطأ بدلًا من إضافة حفظ النتائج.
1. تجنّب [التأثيرات (Effects) غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج أغلب مشكلات الأداء في تطبيقات React عن سلاسل تحديثات تنشأ من تأثيرات تجعل مكوّناتك تُصيَّر مرارًا وتكرارًا.
1. حاول [إزالة التبعيات غير الضرورية من تأثيراتك.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من حفظ النتائج، غالبًا ما يكون أبسط أن تنقل كائنًا أو دالة إلى داخل التأثير أو إلى خارج المكوّن.

إذا ظل تفاعل معيّن بطيئًا، [فاستخدم أداة التحليل (profiler) في React Developer Tools](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لترى أي المكوّنات ستستفيد أكثر من حفظ النتائج، وأضفه حيث يلزم. تجعل هذه المبادئ مكوّناتك أسهل في تصحيح الأخطاء والفهم، لذا من الجيد اتباعها في كل الأحوال. وعلى المدى البعيد، نبحث في [حفظ النتائج على مستوى دقيق تلقائيًا](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

---

### تحديث مكوّن محفوظ النتيجة باستخدام الحالة {/*updating-a-memoized-component-using-state*/}

حتى عندما يكون المكوّن محفوظ النتيجة، سيُعاد تصييره عند تغيّر حالته الخاصة. يتعلق حفظ النتائج فقط بالخصائص التي تُمرَّر إلى المكوّن من مكوّنه الأب.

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

إذا ضبطت متغير حالة على قيمته الحالية، فسيتخطى React إعادة تصيير مكوّنك حتى بدون `memo`. قد ترى مع ذلك دالة مكوّنك تُستدعى مرة إضافية، لكن النتيجة ستُهمَل.

---

### تحديث مكوّن محفوظ النتيجة باستخدام السياق {/*updating-a-memoized-component-using-a-context*/}

حتى عندما يكون المكوّن محفوظ النتيجة، سيُعاد تصييره عند تغيّر سياق يستخدمه. يتعلق حفظ النتائج فقط بالخصائص التي تُمرَّر إلى المكوّن من مكوّنه الأب.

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

لجعل مكوّنك يُعاد تصييره فقط عندما يتغير *جزء* من سياق ما، قسّم مكوّنك إلى مكوّنين. اقرأ ما تحتاج إليه من السياق في المكوّن الخارجي، ومرّره إلى ابن محفوظ النتيجة كخاصية.

---

### تقليل تغيّر الخصائص {/*minimizing-props-changes*/}

عند استخدام `memo`، يُعاد تصيير مكوّنك كلما كانت أي خاصية غير *متساوية مساواة سطحية* مع قيمتها السابقة. يعني هذا أن React يقارن كل خاصية في مكوّنك بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). لاحظ أن `Object.is(3, 3)` تساوي `true`، لكن `Object.is({}, {})` تساوي `false`.


للاستفادة القصوى من `memo`، قلّل عدد مرات تغيّر الخصائص. فمثلًا، إذا كانت الخاصية كائنًا، فامنع المكوّن الأب من إعادة إنشاء ذلك الكائن في كل مرة باستخدام [`useMemo`:](/reference/react/useMemo)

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

طريقة أفضل لتقليل تغيّر الخصائص هي التأكد من أن المكوّن يقبل في خصائصه الحد الأدنى من المعلومات اللازمة. فمثلًا، يمكنه قبول قيم منفردة بدلًا من كائن كامل:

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

حتى القيم المنفردة يمكن أحيانًا اشتقاق قيم أقل تغيّرًا منها. فمثلًا، هنا يقبل المكوّن قيمة منطقية تشير إلى وجود قيمة بدلًا من القيمة نفسها:

```js {3}
function GroupsLanding({ person }) {
  const hasGroups = person.groups !== null;
  return <CallToAction hasGroups={hasGroups} />;
}

const CallToAction = memo(function CallToAction({ hasGroups }) {
  // ...
});
```

عندما تحتاج إلى تمرير دالة إلى مكوّن محفوظ النتيجة، فإما أن تعرّفها خارج مكوّنك فلا تتغير أبدًا، وإما أن تستخدم [`useCallback`](/reference/react/useCallback#skipping-re-rendering-of-components) لتخزين تعريفها مؤقتًا بين عمليات إعادة التصيير.

---

### تحديد دالة مقارنة مخصصة {/*specifying-a-custom-comparison-function*/}

في حالات نادرة قد يتعذر تقليل تغيّر خصائص مكوّن محفوظ النتيجة. في هذه الحالة يمكنك تقديم دالة مقارنة مخصصة، سيستخدمها React لمقارنة الخصائص القديمة والجديدة بدلًا من المساواة السطحية. تُمرَّر هذه الدالة وسيطًا ثانيًا إلى `memo`. يجب ألا تُرجع `true` إلا إذا كانت الخصائص الجديدة ستنتج الناتج نفسه الذي تنتجه الخصائص القديمة؛ وإلا فيجب أن تُرجع `false`.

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

إذا فعلت ذلك، فاستخدم لوحة الأداء (Performance) في أدوات المطوّر في متصفحك للتأكد من أن دالة المقارنة أسرع فعلًا من إعادة تصيير المكوّن. قد تفاجئك النتيجة.

عند إجراء قياسات الأداء، تأكد من أن React يعمل في وضع الإنتاج.

<Pitfall>

إذا قدّمت تنفيذًا مخصصًا لـ `arePropsEqual`، **فيجب أن تقارن كل خاصية، بما في ذلك الدوال.** كثيرًا ما [تحتفظ الدوال عبر الإغلاق (closure)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures) بخصائص المكوّنات الآباء وحالتها. إذا أرجعت `true` عندما تكون `oldProps.onClick !== newProps.onClick`، فسيظل مكوّنك "يرى" الخصائص والحالة من تصيير سابق داخل معالج `onClick`، مما يؤدي إلى أخطاء مربكة جدًا.

تجنّب إجراء فحوص مساواة عميقة داخل `arePropsEqual` ما لم تكن متأكدًا بنسبة 100% من أن بنية البيانات التي تتعامل معها لها عمق محدود معروف. **قد تصبح فحوص المساواة العميقة بطيئة للغاية** وقد تجمّد تطبيقك لعدة ثوانٍ إذا غيّر أحدهم بنية البيانات لاحقًا.

</Pitfall>

---

### هل ما زلت بحاجة إلى React.memo إذا استخدمت React Compiler؟ {/*react-compiler-memo*/}

عندما تفعّل [React Compiler](/learn/react-compiler)، فعادةً لن تحتاج إلى `React.memo` بعد الآن. يحسّن المصرِّف إعادة تصيير المكوّنات تلقائيًا نيابةً عنك.

إليك كيف يعمل ذلك:

**بدون React Compiler**، تحتاج إلى `React.memo` لمنع إعادة التصيير غير الضرورية:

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

لاحظ الأسطر المميّزة: يغلّف المصرِّف `<ExpensiveChild name="John" />` بفحص في ذاكرة التخزين المؤقت. وبما أن الخاصية `name` هي دائمًا `"John"`، فإن JSX هذا يُنشأ مرة واحدة ويُعاد استخدامه عند كل إعادة تصيير للمكوّن الأب. وهذا بالضبط ما تفعله `React.memo`: تمنع إعادة تصيير الابن عندما لا تتغير خصائصه.

يقوم React Compiler تلقائيًا بما يلي:
1. يتتبع أن الخاصية `name` الممرَّرة إلى `ExpensiveChild` لم تتغير
2. يعيد استخدام JSX الذي أُنشئ سابقًا لـ `<ExpensiveChild name="John" />`
3. يتخطى إعادة تصيير `ExpensiveChild` تمامًا

يعني هذا أنه **يمكنك إزالة `React.memo` من مكوّناتك بأمان عند استخدام React Compiler**. يوفّر المصرِّف التحسين نفسه تلقائيًا، فتصبح شيفرتك أنظف وأسهل في الصيانة.

<Note>

تحسين المصرِّف في الواقع أشمل من `React.memo`. فهو يحفظ أيضًا نتائج القيم الوسيطة والحسابات المكلفة داخل مكوّناتك، على نحو يشبه الجمع بين `React.memo` و`useMemo` في شجرة مكوّناتك كلها.

</Note>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}
### يُعاد تصيير مكوّني عندما تكون إحدى الخصائص كائنًا أو مصفوفة أو دالة {/*my-component-rerenders-when-a-prop-is-an-object-or-array*/}

يقارن React الخصائص القديمة والجديدة بالمساواة السطحية: أي ينظر فيما إذا كانت كل خاصية جديدة مساوية بالمرجع للخاصية القديمة. إذا أنشأت كائنًا أو مصفوفة جديدة في كل مرة يُعاد فيها تصيير المكوّن الأب، فسيعدّها React متغيرة حتى لو كانت عناصرها المنفردة هي نفسها. وبالمثل، إذا أنشأت دالة جديدة أثناء تصيير المكوّن الأب، فسيعدّها React متغيرة حتى لو كان تعريفها هو نفسه. لتجنب ذلك، [بسّط الخصائص أو احفظ نتائجها في المكوّن الأب](#minimizing-props-changes).
