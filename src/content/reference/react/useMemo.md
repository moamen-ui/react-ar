---
title: useMemo
---

<Intro>

الـ Hook `useMemo` في React يتيح لك عمل cache لنتيجة عملية حسابية بين الـ re-renders.

```js
const cachedValue = useMemo(calculateValue, dependencies)
```

</Intro>

<Note>

يعمل [React Compiler](/learn/react-compiler) memoize للقيم والدوال (function) تلقائيًا، مما يقلل الحاجة إلى استدعاءات `useMemo` اليدوية. يمكنك استخدام المصرّف (compiler) للتعامل مع الـ memoization تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `useMemo(calculateValue, dependencies)` {/*usememo*/}

استدعِ `useMemo` في المستوى الأعلى من الـ component لعمل cache لعملية حسابية بين الـ re-renders:

```js
import { useMemo } from 'react';

function TodoList({ todos, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `calculateValue`: الدالة (function) التي تحسب القيمة التي تريد عمل cache لها. ينبغي أن تكون نقية (pure)، وألا تأخذ أي وسائط (argument)، وأن تُرجع قيمة من أي نوع (type). سيستدعي React دالتك أثناء الـ render الأول. وفي الـ renders التالية، سيُرجع React القيمة نفسها مرة أخرى إذا لم تتغير `dependencies` منذ آخر render. وإلا فسيستدعي `calculateValue` ويُرجع نتيجتها ويخزّنها لإعادة استخدامها لاحقًا.

* `dependencies`: قائمة بجميع القيم التفاعلية (reactive) المشار إليها داخل شيفرة `calculateValue`. تشمل القيم التفاعلية الـ props والحالة (state) وجميع المتغيرات (variable) والدوال المعرَّفة مباشرةً داخل جسم الـ component. إذا كان الـ linter [مهيّأً لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح بوصفها dependency. يجب أن يكون عدد عناصر قائمة الـ dependencies ثابتًا وأن تُكتب مضمّنة (inline) بالشكل `[dep1, dep2, dep3]`. سيقارن React كل dependency بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is).

#### القيمة المُرجعة {/*returns*/}

في الـ render الأول، يُرجع `useMemo` نتيجة استدعاء `calculateValue` دون وسائط (argument).

وفي الـ renders التالية، سيُرجع إما قيمة مخزّنة بالفعل من آخر render (إذا لم تتغير الـ dependencies)، أو يستدعي `calculateValue` مرة أخرى ويُرجع النتيجة التي أرجعتها.

#### محاذير {/*caveats*/}

* يُعدّ `useMemo` من الـ Hooks، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الحالة (state) إليه.
* في الـ Strict Mode، سيستدعي React **دالة الحساب (function) مرتين** من أجل [مساعدتك على اكتشاف الشوائب غير المقصودة.](#my-calculation-runs-twice-on-every-re-render) هذا سلوك خاص ببيئة التطوير فقط ولا يؤثر في الإنتاج. وإذا كانت دالة الحساب نقية (pure) كما ينبغي، فلن يؤثر ذلك في منطقك. وتُتجاهل نتيجة أحد الاستدعاءين.
* **لن يتخلص React من القيمة المخزّنة في الـ cache إلا لسبب محدد.** على سبيل المثال، في بيئة التطوير، يتخلص React من الـ cache عند تعديلك ملف الـ component. وفي التطوير والإنتاج معًا، سيتخلص React من الـ cache إذا عمل الـ component suspend أثناء الـ mount الأول. وقد يضيف React في المستقبل ميزات أخرى تستفيد من التخلص من الـ cache، فمثلًا إذا أضاف React دعمًا مدمجًا للقوائم الافتراضية (virtualized lists)، فسيكون من المنطقي التخلص من الـ cache للعناصر التي تخرج من نافذة عرض الجدول الافتراضي أثناء التمرير. ولا مشكلة في ذلك إذا كنت تعتمد على `useMemo` بوصفه تحسينًا للأداء فقط. وإلا فقد يكون [متغير حالة (state variable)](/reference/react/useState#avoiding-recreating-the-initial-state) أو [ref](/reference/react/useRef#avoiding-recreating-the-ref-contents) أنسب.

<Note>

يُعرف عمل الـ cache للقيم المُرجعة بهذه الطريقة أيضًا باسم [*memoization*،](https://en.wikipedia.org/wiki/Memoization) ولهذا سُمّي هذا الـ Hook `useMemo`.

</Note>

---

## الاستخدام {/*usage*/}

### تخطي عمليات إعادة الحساب المكلفة {/*skipping-expensive-recalculations*/}

لعمل cache لعملية حسابية بين الـ re-renders، غلِّفها باستدعاء `useMemo` في المستوى الأعلى من الـ component:

```js [[3, 4, "visibleTodos"], [1, 4, "() => filterTodos(todos, tab)"], [2, 4, "[todos, tab]"]]
import { useMemo } from 'react';

function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

عليك تمرير شيئين إلى `useMemo`:

1. <CodeStep step={1}>دالة حساب</CodeStep> (function) لا تأخذ أي وسائط (argument)، مثل `() =>`، وتُرجع ما أردت حسابه.
2. <CodeStep step={2}>قائمة الـ dependencies</CodeStep> تتضمن كل قيمة داخل الـ component تُستخدم داخل عملية الحساب.

في الـ render الأول، ستكون <CodeStep step={3}>القيمة</CodeStep> التي تحصل عليها من `useMemo` هي نتيجة استدعاء <CodeStep step={1}>دالة الحساب</CodeStep>.

وفي كل render لاحق، سيقارن React <CodeStep step={2}>الـ dependencies</CodeStep> بالـ dependencies التي مرّرتها في آخر render. إذا لم تتغير أي من الـ dependencies (بالمقارنة بـ[`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فسيُرجع `useMemo` القيمة التي حسبتها من قبل. وإلا فسيعيد React تشغيل عملية الحساب ويُرجع القيمة الجديدة.

بعبارة أخرى، يعمل `useMemo` cache لنتيجة عملية حسابية بين الـ re-renders إلى أن تتغير الـ dependencies الخاصة بها.

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

افتراضيًا، سيعيد React تشغيل جسم الـ component بالكامل في كل مرة يعمل فيها الـ component re-render. فمثلًا، إذا حدّث `TodoList` هذا حالته (state) أو استقبل props جديدة من أبيه (parent)، فسيُعاد تشغيل الدالة `filterTodos`:

```js {2}
function TodoList({ todos, tab, theme }) {
  const visibleTodos = filterTodos(todos, tab);
  // ...
}
```

عادةً لا تمثل هذه مشكلة لأن معظم العمليات الحسابية سريعة جدًا. لكن إذا كنت تفلتر مصفوفة (array) كبيرة أو تحوّلها، أو تجري عملية حسابية مكلفة، فقد ترغب في تخطي إعادتها إذا لم تتغير البيانات. إذا كانت `todos` و`tab` كلتاهما كما كانتا في آخر render، فإن تغليف العملية الحسابية بـ`useMemo` كما سبق يتيح لك إعادة استخدام `visibleTodos` التي حسبتها من قبل.

يُسمى هذا النوع من عمل الـ cache *[memoization.](https://en.wikipedia.org/wiki/Memoization)*

<Note>

**ينبغي ألا تعتمد على `useMemo` إلا بوصفه تحسينًا للأداء.** إذا كانت شيفرتك لا تعمل بدونه، فابحث عن المشكلة الأساسية وأصلحها أولًا. بعد ذلك يمكنك إضافة `useMemo` لتحسين الأداء.

</Note>

<DeepDive>

#### كيف تعرف أن عملية حسابية مكلفة؟ {/*how-to-tell-if-a-calculation-is-expensive*/}

عمومًا، ما لم تكن تنشئ آلاف الكائنات (object) أو تمرّ عليها بحلقة، فالأرجح أنها ليست مكلفة. وإذا أردت مزيدًا من الثقة، فيمكنك إضافة سجل في وحدة التحكم (console log) لقياس الوقت المستغرق في جزء من الشيفرة:

```js {1,3}
console.time('filter array');
const visibleTodos = filterTodos(todos, tab);
console.timeEnd('filter array');
```

نفّذ التفاعل الذي تقيسه (مثل الكتابة في حقل الإدخال). ستظهر لك بعد ذلك سجلات مثل `filter array: 0.15ms` في وحدة التحكم. إذا بلغ مجموع الوقت المسجَّل مقدارًا ملحوظًا (لنقل `1ms` أو أكثر)، فقد يكون من المنطقي عمل memoize لنتيجة تلك العملية الحسابية. وكتجربة، يمكنك بعد ذلك تغليف العملية الحسابية بـ`useMemo` للتحقق مما إذا انخفض إجمالي الوقت المسجَّل لذلك التفاعل أم لا:

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return filterTodos(todos, tab); // Skipped if todos and tab haven't changed
}, [todos, tab]);
console.timeEnd('filter array');
```

لن يجعل `useMemo` الـ render *الأول* أسرع. فهو يساعدك فقط على تخطي العمل غير الضروري عند التحديثات.

ضع في اعتبارك أن جهازك على الأرجح أسرع من أجهزة مستخدميك، لذا من الجيد اختبار الأداء مع إبطاء مصطنع. فمثلًا، يوفر Chrome خيار [CPU Throttling](https://developer.chrome.com/blog/new-in-devtools-61/#throttling) لهذا الغرض.

لاحظ أيضًا أن قياس الأداء في بيئة التطوير لن يعطيك أدق النتائج. (فمثلًا، عندما يكون [الـ Strict Mode](/reference/react/StrictMode) مفعّلًا، سترى كل component يعمل render مرتين بدلًا من مرة واحدة.) للحصول على أدق القياسات، ابنِ تطبيقك للإنتاج واختبره على جهاز مثل أجهزة مستخدميك.

</DeepDive>

<DeepDive>

#### هل ينبغي إضافة useMemo في كل مكان؟ {/*should-you-add-usememo-everywhere*/}

إذا كان تطبيقك مثل هذا الموقع، وكانت معظم التفاعلات كبيرة النطاق (كاستبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى الـ memoization. أما إذا كان تطبيقك أشبه بمحرر رسم، وكانت معظم التفاعلات دقيقة (كتحريك الأشكال)، فقد تجد الـ memoization مفيدًا جدًا.

التحسين بـ`useMemo` ذو قيمة في حالات قليلة فقط:

- العملية الحسابية التي تضعها في `useMemo` بطيئة بشكل ملحوظ، والـ dependencies الخاصة بها نادرًا ما تتغير.
- تمرّرها بوصفها prop إلى component مغلَّف بـ[`memo`.](/reference/react/memo) وتريد تخطي الـ re-render إذا لم تتغير القيمة. يتيح لك الـ memoization عمل re-render للـ component فقط عندما لا تكون الـ dependencies متطابقة.
- القيمة التي تمررها تُستخدم لاحقًا بوصفها dependency لـ Hook ما. فمثلًا، ربما تعتمد عليها قيمة عملية حسابية أخرى في `useMemo`. أو ربما تعتمد على هذه القيمة من [`useEffect.`](/reference/react/useEffect)

لا فائدة من تغليف عملية حسابية بـ`useMemo` في الحالات الأخرى. ولا ضرر كبير في ذلك أيضًا، لذا تختار بعض الفرق ألا تفكر في كل حالة على حدة، وأن تعمل memoize قدر الإمكان. وعيب هذا النهج أن الشيفرة تصبح أقل قابلية للقراءة. كما أن الـ memoization ليس فعّالًا دائمًا: تكفي قيمة واحدة «جديدة دائمًا» لإبطال الـ memoization في component بأكمله.

**عمليًا، يمكنك جعل الكثير من الـ memoization غير ضروري باتباع بضعة مبادئ:**

1. عندما يغلّف component components أخرى بصريًا، دعه [يقبل JSX بوصفه children.](/learn/passing-props-to-a-component#passing-jsx-as-children) بهذه الطريقة، عندما يحدّث الـ wrapper component حالته الخاصة (state)، يعرف React أن الـ children الخاصة به لا تحتاج إلى عمل re-render.
1. فضّل الحالة المحلية ولا [ترفع الحالة إلى الأعلى (lifting state up)](/learn/sharing-state-between-components) أكثر مما يلزم. فمثلًا، لا تحتفظ بالحالة المؤقتة كالنماذج وما إذا كان المؤشر فوق عنصر ما (hover) في أعلى شجرتك (tree) أو في مكتبة حالة عامة.
1. حافظ على [منطق الـ render نقيًا (pure).](/learn/keeping-components-pure) إذا تسبب عمل re-render لـ component في مشكلة أو أنتج أثرًا بصريًا ملحوظًا، فهذا خطأ في الـ component! أصلح الخطأ بدلًا من إضافة الـ memoization.
1. تجنّب [الـ Effects غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج معظم مشكلات الأداء في تطبيقات React عن سلاسل من التحديثات تبدأ من الـ Effects وتجعل الـ components تعمل render مرارًا وتكرارًا.
1. حاول [إزالة الـ dependencies غير الضرورية من الـ Effects.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من الـ memoization، غالبًا ما يكون أبسط أن تنقل كائنًا (object) أو دالة (function) إلى داخل الـ Effect أو إلى خارج الـ component.

إذا ظل تفاعل معيّن بطيئًا، فـ[استخدم أداة التحليل (profiler) في React Developer Tools](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لترى أي الـ components ستستفيد أكثر من الـ memoization، وأضفه حيث يلزم. تجعل هذه المبادئ الـ components أسهل في تصحيح الأخطاء وفي الفهم، فمن الجيد اتباعها في كل الأحوال. وعلى المدى البعيد، نبحث في [الـ memoization التلقائي على مستوى دقيق](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

<Recipes titleText="الفرق بين useMemo وحساب القيمة مباشرةً" titleId="examples-recalculation">

#### تخطي إعادة الحساب باستخدام `useMemo` {/*skipping-recalculation-with-usememo*/}

في هذا المثال، **أُبطئ عمدًا** تنفيذ `filterTodos` لترى ما يحدث عندما تكون دالة (function) JavaScript تستدعيها أثناء الـ render بطيئة فعلًا. جرّب التبديل بين التبويبات وتبديل السمة (theme).

يبدو التبديل بين التبويبات بطيئًا لأنه يفرض إعادة تنفيذ `filterTodos` البطيئة. وهذا متوقع لأن `tab` قد تغيّر، ولذلك *يجب* إعادة تشغيل العملية الحسابية بالكامل. (إذا كنت فضوليًا لمعرفة سبب تشغيلها مرتين، فهو موضح [هنا.](#my-calculation-runs-twice-on-every-re-render))

بدّل السمة. **بفضل `useMemo`، يظل التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطّى React استدعاء `filterTodos` البطيء لأن `todos` و`tab` (اللتين تمرّرهما بوصفهما dependencies إلى `useMemo`) لم تتغيرا منذ آخر render.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { useMemo } from 'react';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  return (
    <div className={theme}>
      <p><b>Note: <code>filterTodos</code> is artificially slowed down!</b></p>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('[ARTIFICIALLY SLOW] Filtering ' + todos.length + ' todos for "' + tab + '" tab.');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

<Solution />

#### إعادة حساب القيمة دائمًا {/*always-recalculating-a-value*/}

في هذا المثال أيضًا، **أُبطئ عمدًا** تنفيذ `filterTodos` لترى ما يحدث عندما تكون دالة (function) JavaScript تستدعيها أثناء الـ render بطيئة فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

على عكس المثال السابق، أصبح تبديل السمة بطيئًا الآن أيضًا! والسبب أنه **لا يوجد استدعاء لـ`useMemo` في هذه النسخة،** لذا تُستدعى `filterTodos` المُبطأة عمدًا في كل re-render. وتُستدعى حتى لو تغيّرت `theme` فقط.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <ul>
        <p><b>Note: <code>filterTodos</code> is artificially slowed down!</b></p>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('[ARTIFICIALLY SLOW] Filtering ' + todos.length + ' todos for "' + tab + '" tab.');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

أما هنا فالشيفرة نفسها **بعد إزالة الإبطاء المصطنع.** هل غياب `useMemo` ملحوظ أم لا؟

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}

```

```js src/TodoList.js active
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <ul>
        {visibleTodos.map(todo => (
          <li key={todo.id}>
            {todo.completed ?
              <s>{todo.text}</s> :
              todo.text
            }
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  console.log('Filtering ' + todos.length + ' todos for "' + tab + '" tab.');

  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

كثيرًا ما تعمل الشيفرة بدون memoization بشكل جيد. إذا كانت تفاعلاتك سريعة بما يكفي، فقد لا تحتاج إلى الـ memoization.

يمكنك تجربة زيادة عدد عناصر المهام في `utils.js` ومراقبة تغيّر السلوك. لم تكن هذه العملية الحسابية مكلفة جدًا أصلًا، لكن إذا زاد عدد المهام زيادة كبيرة، فسيكون معظم العبء في الـ re-render لا في الفلترة. تابع القراءة أدناه لترى كيف يمكنك تحسين الـ re-render باستخدام `useMemo`.

<Solution />

</Recipes>

---

### تخطي الـ re-render للـ components {/*skipping-re-rendering-of-components*/}

في بعض الحالات، يمكن لـ`useMemo` أيضًا أن يساعدك على تحسين أداء الـ re-render للـ components الأبناء (child). ولتوضيح ذلك، لنفترض أن الـ component `TodoList` هذا يمرّر `visibleTodos` بوصفها prop إلى الـ component الابن `List`:

```js {5}
export default function TodoList({ todos, tab, theme }) {
  // ...
  return (
    <div className={theme}>
      <List items={visibleTodos} />
    </div>
  );
}
```

لاحظت أن تبديل الـ prop `theme` يجمّد التطبيق للحظة، لكن إذا أزلت `<List />` من JSX فإنه يبدو سريعًا. وهذا يخبرك بأن محاولة تحسين الـ component `List` تستحق العناء.

**افتراضيًا، عندما يعمل component re-render، يعمل React re-render لجميع أبنائه بشكل تعاودي.** ولهذا، عندما يعمل `TodoList` re-render بقيمة `theme` مختلفة، يعمل الـ component `List` re-render *أيضًا*. هذا مقبول للـ components التي لا تتطلب حسابًا كبيرًا لعمل re-render. لكن إذا تحققت من أن الـ re-render بطيء، فيمكنك أن تخبر `List` بتخطي الـ re-render عندما تكون الـ props الخاصة به نفسها كما في آخر render، بتغليفه بـ[`memo`:](/reference/react/memo)

```js {3,5}
import { memo } from 'react';

const List = memo(function List({ items }) {
  // ...
});
```

**مع هذا التغيير، سيتخطى `List` الـ re-render إذا كانت جميع الـ props الخاصة به *نفسها* كما في آخر render.** وهنا يصبح عمل cache للعملية الحسابية مهمًا! تخيّل أنك حسبت `visibleTodos` دون `useMemo`:

```js {2-3,6-7}
export default function TodoList({ todos, tab, theme }) {
  // Every time the theme changes, this will be a different array...
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      {/* ... so List's props will never be the same, and it will re-render every time */}
      <List items={visibleTodos} />
    </div>
  );
}
```

**في المثال أعلاه، تنشئ الدالة `filterTodos` دائمًا مصفوفة (array) *مختلفة*،** كما ينشئ الكائن (object) الحرفي `{}` كائنًا جديدًا دائمًا. عادةً لا تمثل هذه مشكلة، لكنها تعني أن الـ props الخاصة بـ`List` لن تكون متطابقة أبدًا، ولن ينجح تحسين [`memo`](/reference/react/memo) لديك. وهنا يفيد `useMemo`:

```js {2-3,5,9-10}
export default function TodoList({ todos, tab, theme }) {
  // Tell React to cache your calculation between re-renders...
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab] // ...so as long as these dependencies don't change...
  );
  return (
    <div className={theme}>
      {/* ...List will receive the same props and can skip re-rendering */}
      <List items={visibleTodos} />
    </div>
  );
}
```


**بتغليف حساب `visibleTodos` بـ`useMemo`، تضمن أن له *القيمة نفسها* بين الـ re-renders** (إلى أن تتغير الـ dependencies). لا *يتوجب عليك* تغليف عملية حسابية بـ`useMemo` ما لم تفعل ذلك لسبب محدد. في هذا المثال، السبب أنك تمرّرها إلى component مغلَّف بـ[`memo`،](/reference/react/memo) وهذا يتيح له تخطي الـ re-render. وهناك أسباب أخرى قليلة لإضافة `useMemo` موصوفة لاحقًا في هذه الصفحة.

<DeepDive>

#### عمل memoize لعقد JSX منفردة {/*memoizing-individual-jsx-nodes*/}

بدلًا من تغليف `List` بـ[`memo`](/reference/react/memo)، يمكنك تغليف عقدة (node) JSX نفسها `<List />` بـ`useMemo`:

```js {3,6}
export default function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  const children = useMemo(() => <List items={visibleTodos} />, [visibleTodos]);
  return (
    <div className={theme}>
      {children}
    </div>
  );
}
```

سيكون السلوك نفسه. إذا لم تتغير `visibleTodos`، فلن يعمل React re-render لـ`List`.

عقدة JSX مثل `<List items={visibleTodos} />` هي كائن (object) مثل `{ type: List, props: { items: visibleTodos } }`. إنشاء هذا الكائن رخيص جدًا، لكن React لا يعرف ما إذا كان محتواه هو نفسه كما في المرة السابقة أم لا. ولهذا يعمل React re-render للـ component `List` افتراضيًا.

لكن إذا رأى React نفس JSX تمامًا كما في الـ render السابق، فلن يحاول عمل re-render للـ component. وذلك لأن عقد JSX [immutable.](https://en.wikipedia.org/wiki/Immutable_object) فكائن عقدة JSX لا يمكن أن يكون قد تغيّر بمرور الوقت، لذا يعرف React أنه من الآمن تخطي الـ re-render. غير أنه لكي ينجح ذلك، يجب أن تكون العقدة *فعلًا الكائن نفسه*، لا مجرد أن تبدو متطابقة في الشيفرة. وهذا ما يفعله `useMemo` في هذا المثال.

تغليف عقد JSX بـ`useMemo` يدويًا ليس مريحًا. فمثلًا، لا يمكنك فعل ذلك بشكل شرطي. ولهذا السبب عادةً تغلّف الـ components بـ[`memo`](/reference/react/memo) بدلًا من تغليف عقد JSX.

</DeepDive>

<Recipes titleText="الفرق بين تخطي الـ re-render وعمل re-render دائمًا" titleId="examples-rerendering">

#### تخطي الـ re-render باستخدام `useMemo` و`memo` {/*skipping-re-rendering-with-usememo-and-memo*/}

في هذا المثال، **أُبطئ الـ component `List` عمدًا** لترى ما يحدث عندما يكون component في React تعمل له render بطيئًا فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

يبدو التبديل بين التبويبات بطيئًا لأنه يفرض عمل re-render لـ`List` البطيء. وهذا متوقع لأن `tab` قد تغيّر، ولذلك تحتاج إلى عكس اختيار المستخدم الجديد على الشاشة.

بعد ذلك، جرّب تبديل السمة. **بفضل `useMemo` مع [`memo`](/reference/react/memo)، يظل التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطّى `List` الـ re-render لأن المصفوفة `visibleTodos` لم تتغير منذ آخر render. ولم تتغير المصفوفة `visibleTodos` لأن `todos` و`tab` (اللتين تمرّرهما بوصفهما dependencies إلى `useMemo`) لم تتغيرا منذ آخر render.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import { useMemo } from 'react';
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = useMemo(
    () => filterTodos(todos, tab),
    [todos, tab]
  );
  return (
    <div className={theme}>
      <p><b>Note: <code>List</code> is artificially slowed down!</b></p>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js {expectedErrors: {'react-compiler': [5, 6]}} src/List.js
import { memo } from 'react';

const List = memo(function List({ items }) {
  console.log('[ARTIFICIALLY SLOW] Rendering <List /> with ' + items.length + ' items');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
});

export default List;
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

<Solution />

#### عمل re-render لـ component دائمًا {/*always-re-rendering-a-component*/}

في هذا المثال أيضًا، **أُبطئ تنفيذ `List` عمدًا** لترى ما يحدث عندما يكون component في React تعمل له render بطيئًا فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

على عكس المثال السابق، أصبح تبديل السمة بطيئًا الآن أيضًا! والسبب أنه **لا يوجد استدعاء لـ`useMemo` في هذه النسخة،** لذا فإن `visibleTodos` مصفوفة (array) مختلفة دائمًا، ولا يستطيع الـ component `List` البطيء تخطي الـ re-render.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <p><b>Note: <code>List</code> is artificially slowed down!</b></p>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js {expectedErrors: {'react-compiler': [5, 6]}} src/List.js
import { memo } from 'react';

const List = memo(function List({ items }) {
  console.log('[ARTIFICIALLY SLOW] Rendering <List /> with ' + items.length + ' items');
  let startTime = performance.now();
  while (performance.now() - startTime < 500) {
    // Do nothing for 500 ms to emulate extremely slow code
  }

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
});

export default List;
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

أما هنا فالشيفرة نفسها **بعد إزالة الإبطاء المصطنع.** هل غياب `useMemo` ملحوظ أم لا؟

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { createTodos } from './utils.js';
import TodoList from './TodoList.js';

const todos = createTodos();

export default function App() {
  const [tab, setTab] = useState('all');
  const [isDark, setIsDark] = useState(false);
  return (
    <>
      <button onClick={() => setTab('all')}>
        All
      </button>
      <button onClick={() => setTab('active')}>
        Active
      </button>
      <button onClick={() => setTab('completed')}>
        Completed
      </button>
      <br />
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Dark mode
      </label>
      <hr />
      <TodoList
        todos={todos}
        tab={tab}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/TodoList.js active
import List from './List.js';
import { filterTodos } from './utils.js'

export default function TodoList({ todos, theme, tab }) {
  const visibleTodos = filterTodos(todos, tab);
  return (
    <div className={theme}>
      <List items={visibleTodos} />
    </div>
  );
}
```

```js src/List.js
import { memo } from 'react';

function List({ items }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.completed ?
            <s>{item.text}</s> :
            item.text
          }
        </li>
      ))}
    </ul>
  );
}

export default memo(List);
```

```js src/utils.js
export function createTodos() {
  const todos = [];
  for (let i = 0; i < 50; i++) {
    todos.push({
      id: i,
      text: "Todo " + (i + 1),
      completed: Math.random() > 0.5
    });
  }
  return todos;
}

export function filterTodos(todos, tab) {
  return todos.filter(todo => {
    if (tab === 'all') {
      return true;
    } else if (tab === 'active') {
      return !todo.completed;
    } else if (tab === 'completed') {
      return todo.completed;
    }
  });
}
```

```css
label {
  display: block;
  margin-top: 10px;
}

.dark {
  background-color: black;
  color: white;
}

.light {
  background-color: white;
  color: black;
}
```

</Sandpack>

كثيرًا ما تعمل الشيفرة بدون memoization بشكل جيد. إذا كانت تفاعلاتك سريعة بما يكفي، فلا تحتاج إلى الـ memoization.

ضع في اعتبارك أنك تحتاج إلى تشغيل React في وضع الإنتاج، وتعطيل [React Developer Tools](/learn/react-developer-tools)، واستخدام أجهزة مشابهة لأجهزة مستخدمي تطبيقك، لتكوّن إحساسًا واقعيًا بما يبطئ تطبيقك فعلًا.

<Solution />

</Recipes>

---

### منع تشغيل الـ Effect مرات كثيرة {/*preventing-an-effect-from-firing-too-often*/}

أحيانًا قد ترغب في استخدام قيمة داخل [Effect:](/learn/synchronizing-with-effects)

```js {4-7,10}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = {
    serverUrl: 'https://localhost:1234',
    roomId: roomId
  }

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    // ...
```

ينتج عن هذا مشكلة. [يجب التصريح عن كل قيمة تفاعلية (reactive) بوصفها dependency للـ Effect.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) لكن إذا صرّحت عن `options` بوصفها dependency، فسيجعل ذلك الـ Effect يعيد الاتصال بغرفة الدردشة باستمرار:


```js {5}
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // 🔴 Problem: This dependency changes on every render
  // ...
```

لحل ذلك، يمكنك تغليف الكائن (object) الذي تحتاج إلى استدعائه من Effect بـ`useMemo`:

```js {4-9,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = useMemo(() => {
    return {
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    };
  }, [roomId]); // ✅ Only changes when roomId changes

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ Only changes when options changes
  // ...
```

هذا يضمن أن الكائن `options` هو نفسه بين الـ re-renders إذا أرجع `useMemo` الكائن المخزّن في الـ cache.

لكن بما أن `useMemo` تحسين للأداء وليس ضمانًا دلاليًا، فقد يتخلص React من القيمة المخزّنة في الـ cache إذا [كان هناك سبب محدد لذلك](#caveats). وهذا سيجعل الـ Effect يُشغَّل مجددًا أيضًا، **لذا من الأفضل أن تزيل الحاجة إلى dependency من نوع دالة (function)** بنقل كائنك *إلى داخل* الـ Effect:

```js {5-8,13}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = { // ✅ No need for useMemo or object dependencies!
      serverUrl: 'https://localhost:1234',
      roomId: roomId
    }

    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ Only changes when roomId changes
  // ...
```

الآن أصبحت شيفرتك أبسط ولا تحتاج إلى `useMemo`. [اعرف المزيد عن إزالة الـ dependencies الخاصة بالـ Effect.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)


### عمل memoize لـ dependency في Hook آخر {/*memoizing-a-dependency-of-another-hook*/}

لنفترض أن لديك عملية حسابية تعتمد على كائن (object) أُنشئ مباشرةً في جسم الـ component:

```js {2}
function Dropdown({ allItems, text }) {
  const searchOptions = { matchMode: 'whole-word', text };

  const visibleItems = useMemo(() => {
    return searchItems(allItems, searchOptions);
  }, [allItems, searchOptions]); // 🚩 Caution: Dependency on an object created in the component body
  // ...
```

الاعتماد على كائن كهذا يُبطل الغاية من الـ memoization. فعندما يعمل component re-render، تُشغَّل من جديد كل الشيفرة الموجودة مباشرةً داخل جسم الـ component. **وسطور الشيفرة التي تنشئ الكائن `searchOptions` ستُشغَّل أيضًا في كل re-render.** ولأن `searchOptions` dependency لاستدعاء `useMemo` لديك، وهو مختلف في كل مرة، يعرف React أن الـ dependencies مختلفة، فيعيد حساب `searchItems` في كل مرة.

لإصلاح ذلك، يمكنك عمل memoize للكائن `searchOptions` *نفسه* قبل تمريره بوصفه dependency:

```js {2-4}
function Dropdown({ allItems, text }) {
  const searchOptions = useMemo(() => {
    return { matchMode: 'whole-word', text };
  }, [text]); // ✅ Only changes when text changes

  const visibleItems = useMemo(() => {
    return searchItems(allItems, searchOptions);
  }, [allItems, searchOptions]); // ✅ Only changes when allItems or searchOptions changes
  // ...
```

في المثال أعلاه، إذا لم تتغير `text`، فلن يتغير الكائن `searchOptions` أيضًا. غير أن هناك إصلاحًا أفضل، وهو نقل تعريف الكائن `searchOptions` *إلى داخل* دالة الحساب (function) في `useMemo`:

```js {3}
function Dropdown({ allItems, text }) {
  const visibleItems = useMemo(() => {
    const searchOptions = { matchMode: 'whole-word', text };
    return searchItems(allItems, searchOptions);
  }, [allItems, text]); // ✅ Only changes when allItems or text changes
  // ...
```

الآن تعتمد عمليتك الحسابية على `text` مباشرةً، وهي سلسلة نصية (string) ولا يمكن أن تصبح مختلفة «بالصدفة».

---

### عمل memoize لدالة {/*memoizing-a-function*/}

لنفترض أن الـ component `Form` مغلَّف بـ[`memo`.](/reference/react/memo) وتريد تمرير دالة (function) إليه بوصفها prop:

```js {2-7}
export default function ProductPage({ productId, referrer }) {
  function handleSubmit(orderDetails) {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails
    });
  }

  return <Form onSubmit={handleSubmit} />;
}
```

كما ينشئ `{}` كائنًا (object) مختلفًا، فإن تعريفات الدوال مثل `function() {}` والتعبيرات مثل `() => {}` تنتج دالة *مختلفة* في كل re-render. إنشاء دالة جديدة ليس مشكلة بحد ذاته. وهذا ليس أمرًا ينبغي تجنبه! لكن إذا كان الـ component `Form` memoized، فمن المفترض أنك تريد تخطي الـ re-render له عندما لا تتغير أي props. والـ prop المختلف *دائمًا* سيُبطل الغاية من الـ memoization.

لعمل memoize لدالة باستخدام `useMemo`، يجب أن تُرجع دالة الحساب دالةً أخرى:

```js {2-3,8-9}
export default function Page({ productId, referrer }) {
  const handleSubmit = useMemo(() => {
    return (orderDetails) => {
      post('/product/' + productId + '/buy', {
        referrer,
        orderDetails
      });
    };
  }, [productId, referrer]);

  return <Form onSubmit={handleSubmit} />;
}
```

يبدو هذا غير أنيق! **عمل memoize للدوال شائع بما يكفي لأن يوفر React Hook مدمجًا لهذا الغرض تحديدًا. غلِّف دوالك بـ[`useCallback`](/reference/react/useCallback) بدلًا من `useMemo`** لتجنب كتابة دالة متداخلة (nested) إضافية:

```js {2,7}
export default function Page({ productId, referrer }) {
  const handleSubmit = useCallback((orderDetails) => {
    post('/product/' + productId + '/buy', {
      referrer,
      orderDetails
    });
  }, [productId, referrer]);

  return <Form onSubmit={handleSubmit} />;
}
```

المثالان أعلاه متكافئان تمامًا. الفائدة الوحيدة من `useCallback` أنه يتيح لك تجنب كتابة دالة متداخلة إضافية بداخله. ولا يفعل شيئًا آخر. [اقرأ المزيد عن `useCallback`.](/reference/react/useCallback)

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تُشغَّل عمليتي الحسابية مرتين في كل re-render {/*my-calculation-runs-twice-on-every-re-render*/}

في [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React بعض دوالك (function) مرتين بدلًا من مرة واحدة:

```js {2,5,6}
function TodoList({ todos, tab }) {
  // This component function will run twice for every render.

  const visibleTodos = useMemo(() => {
    // This calculation will run twice if any of the dependencies change.
    return filterTodos(todos, tab);
  }, [todos, tab]);

  // ...
```

هذا متوقع ولا ينبغي أن يكسر شيفرتك.

يساعدك هذا السلوك **الخاص ببيئة التطوير فقط** على [الحفاظ على نقاء (purity) الـ components.](/learn/keeping-components-pure) يستخدم React نتيجة أحد الاستدعاءين ويتجاهل نتيجة الآخر. وما دامت دالتا الـ component والحساب نقيتين (pure)، فلا ينبغي أن يؤثر ذلك في منطقك. أما إذا كانتا غير نقيتين (impure) عن غير قصد، فهذا يساعدك على ملاحظة الخطأ وإصلاحه.

فمثلًا، دالة الحساب غير النقية هذه تعدّل القيمة نفسها (mutate) لمصفوفة (array) استلمتها بوصفها prop:

```js {2-3}
  const visibleTodos = useMemo(() => {
    // 🚩 Mistake: mutating a prop
    todos.push({ id: 'last', text: 'Go for a walk!' });
    const filtered = filterTodos(todos, tab);
    return filtered;
  }, [todos, tab]);
```

يستدعي React دالتك مرتين، فستلاحظ أن المهمة أُضيفت مرتين. ينبغي ألا تغيّر عمليتك الحسابية أي كائنات (object) موجودة، لكن لا بأس بتغيير أي كائنات *جديدة* أنشأتها أثناء الحساب. فمثلًا، إذا كانت الدالة `filterTodos` تُرجع دائمًا مصفوفة *مختلفة*، فيمكنك أن تعدّل *تلك* المصفوفة نفسها بدلًا من ذلك:

```js {3,4}
  const visibleTodos = useMemo(() => {
    const filtered = filterTodos(todos, tab);
    // ✅ Correct: mutating an object you created during the calculation
    filtered.push({ id: 'last', text: 'Go for a walk!' });
    return filtered;
  }, [todos, tab]);
```

اقرأ [الحفاظ على نقاء الـ components](/learn/keeping-components-pure) لمعرفة المزيد عن النقاء.

اطّلع أيضًا على أدلة [تحديث الكائنات](/learn/updating-objects-in-state) و[تحديث المصفوفات](/learn/updating-arrays-in-state) دون تعديل القيمة نفسها.

---

### يُفترض أن يُرجع استدعاء `useMemo` كائنًا، لكنه يُرجع undefined {/*my-usememo-call-is-supposed-to-return-an-object-but-returns-undefined*/}

لا تعمل هذه الشيفرة:

```js {1-2,5}
  // 🔴 You can't return an object from an arrow function with () => {
  const searchOptions = useMemo(() => {
    matchMode: 'whole-word',
    text: text
  }, [text]);
```

في JavaScript، يبدأ `() => {` جسم الدالة (function) السهمية، لذا فإن القوس `{` ليس جزءًا من كائنك (object). ولهذا لا تُرجع كائنًا، وتؤدي إلى أخطاء. يمكنك إصلاحها بإضافة أقواس مثل `({` و`})`:

```js {1-2,5}
  // This works, but is easy for someone to break again
  const searchOptions = useMemo(() => ({
    matchMode: 'whole-word',
    text: text
  }), [text]);
```

لكن هذا لا يزال مربكًا، ويسهل على أحدهم كسره بإزالة الأقواس.

لتجنب هذا الخطأ، اكتب جملة `return` صراحةً:

```js {1-3,6-7}
  // ✅ This works and is explicit
  const searchOptions = useMemo(() => {
    return {
      matchMode: 'whole-word',
      text: text
    };
  }, [text]);
```

---

### في كل مرة يعمل فيها الـ component render، تُعاد العملية الحسابية في `useMemo` {/*every-time-my-component-renders-the-calculation-in-usememo-re-runs*/}

تأكد من أنك حدّدت مصفوفة الـ dependencies (dependency array) وسيطًا (argument) ثانيًا!

إذا نسيت مصفوفة الـ dependencies، فسيعيد `useMemo` تشغيل العملية الحسابية في كل مرة:

```js {2-3}
function TodoList({ todos, tab }) {
  // 🔴 Recalculates every time: no dependency array
  const visibleTodos = useMemo(() => filterTodos(todos, tab));
  // ...
```

هذه هي النسخة المصحّحة التي تمرّر مصفوفة الـ dependencies وسيطًا ثانيًا:

```js {2-3}
function TodoList({ todos, tab }) {
  // ✅ Does not recalculate unnecessarily
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
```

إذا لم يفد ذلك، فالمشكلة أن واحدة على الأقل من الـ dependencies مختلفة عن الـ render السابق. يمكنك تصحيح هذه المشكلة بتسجيل الـ dependencies في وحدة التحكم (console) يدويًا:

```js
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  console.log([todos, tab]);
```

يمكنك بعد ذلك النقر بزر الفأرة الأيمن على مصفوفتين من re-renders مختلفة في وحدة التحكم واختيار «Store as a global variable» لكلتيهما. وبافتراض أن الأولى حُفظت باسم `temp1` والثانية باسم `temp2`، يمكنك بعد ذلك استخدام وحدة تحكم المتصفح للتحقق مما إذا كانت كل dependency في المصفوفتين هي نفسها:

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

عندما تجد الـ dependency الذي يُبطل الـ memoization، فابحث عن طريقة لإزالته، أو [اعمل memoize له هو أيضًا.](#memoizing-a-dependency-of-another-hook)

---

### أحتاج إلى استدعاء `useMemo` لكل عنصر في قائمة داخل حلقة، لكن ذلك غير مسموح {/*i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed*/}

لنفترض أن الـ component `Chart` مغلَّف بـ[`memo`](/reference/react/memo). وتريد تخطي الـ re-render لكل `Chart` في القائمة عندما يعمل الـ component `ReportList` re-render. لكن لا يمكنك استدعاء `useMemo` داخل حلقة:

```js {expectedErrors: {'react-compiler': [6]}} {5-11}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item => {
        // 🔴 You can't call useMemo in a loop like this:
        const data = useMemo(() => calculateReport(item), [item]);
        return (
          <figure key={item.id}>
            <Chart data={data} />
          </figure>
        );
      })}
    </article>
  );
}
```

بدلًا من ذلك، استخرج component لكل عنصر واعمل memoize للبيانات للعناصر المنفردة:

```js {5,12-18}
function ReportList({ items }) {
  return (
    <article>
      {items.map(item =>
        <Report key={item.id} item={item} />
      )}
    </article>
  );
}

function Report({ item }) {
  // ✅ Call useMemo at the top level:
  const data = useMemo(() => calculateReport(item), [item]);
  return (
    <figure>
      <Chart data={data} />
    </figure>
  );
}
```

أو يمكنك إزالة `useMemo` وتغليف `Report` نفسه بـ[`memo`.](/reference/react/memo) إذا لم يتغير الـ prop `item`، فسيتخطى `Report` الـ re-render، وبالتالي سيتخطى `Chart` الـ re-render أيضًا:

```js {5,6,12}
function ReportList({ items }) {
  // ...
}

const Report = memo(function Report({ item }) {
  const data = calculateReport(item);
  return (
    <figure>
      <Chart data={data} />
    </figure>
  );
});
```
