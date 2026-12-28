---
title: useMemo
---

<Intro>

`useMemo` خطّاف (Hook) في React يتيح لك تخزين نتيجة عملية حسابية مؤقتًا بين عمليات إعادة التصيير.

```js
const cachedValue = useMemo(calculateValue, dependencies)
```

</Intro>

<Note>

يحفظ [React Compiler](/learn/react-compiler) نتائج القيم والدوال تلقائيًا (memoization)، مما يقلل الحاجة إلى استدعاءات `useMemo` اليدوية. يمكنك استخدام المصرِّف للتعامل مع حفظ النتائج تلقائيًا.

</Note>

<InlineToc />

---

## المرجع {/*reference*/}

### `useMemo(calculateValue, dependencies)` {/*usememo*/}

استدعِ `useMemo` في المستوى الأعلى من مكوّنك لتخزين عملية حسابية مؤقتًا بين عمليات إعادة التصيير:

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

* `calculateValue`: الدالة التي تحسب القيمة التي تريد تخزينها مؤقتًا. ينبغي أن تكون نقية، وألا تأخذ أي وسائط، وأن تُرجع قيمة من أي نوع. سيستدعي React دالتك أثناء التصيير الأول. وفي عمليات التصيير التالية، سيُرجع React القيمة نفسها مرة أخرى إذا لم تتغير `dependencies` منذ آخر تصيير. وإلا فسيستدعي `calculateValue` ويُرجع نتيجتها ويخزّنها لإعادة استخدامها لاحقًا.

* `dependencies`: قائمة بجميع القيم التفاعلية (reactive values) المشار إليها داخل شيفرة `calculateValue`. تشمل القيم التفاعلية الخصائص (props) والحالة وجميع المتغيرات والدوال المعرَّفة مباشرةً داخل جسم مكوّنك. إذا كانت أداة الفحص (linter) لديك [مهيّأة لـ React](/learn/editor-setup#linting)، فستتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح بوصفها تبعية. يجب أن يكون عدد عناصر قائمة التبعيات ثابتًا وأن تُكتب مضمّنة بالشكل `[dep1, dep2, dep3]`. سيقارن React كل تبعية بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is).

#### القيمة المُرجعة {/*returns*/}

في التصيير الأول، يُرجع `useMemo` نتيجة استدعاء `calculateValue` دون وسائط.

وفي عمليات التصيير التالية، سيُرجع إما قيمة مخزّنة بالفعل من آخر تصيير (إذا لم تتغير التبعيات)، أو يستدعي `calculateValue` مرة أخرى ويُرجع النتيجة التي أرجعتها.

#### محاذير {/*caveats*/}

* `useMemo` خطّاف، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من مكوّنك** أو من خطّافاتك الخاصة. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج مكوّنًا جديدًا وانقل الحالة إليه.
* في الوضع الصارم (Strict Mode)، سيستدعي React **دالة الحساب مرتين** من أجل [مساعدتك على اكتشاف الشوائب غير المقصودة.](#my-calculation-runs-twice-on-every-re-render) هذا سلوك خاص ببيئة التطوير فقط ولا يؤثر في الإنتاج. وإذا كانت دالة الحساب نقية (كما ينبغي)، فلن يؤثر ذلك في منطقك. وتُتجاهل نتيجة أحد الاستدعاءين.
* **لن يتخلص React من القيمة المخزّنة مؤقتًا إلا لسبب محدد.** على سبيل المثال، في بيئة التطوير، يتخلص React من الذاكرة المؤقتة عند تعديلك ملف مكوّنك. وفي التطوير والإنتاج معًا، سيتخلص React من الذاكرة المؤقتة إذا عُلّق (suspend) مكوّنك أثناء التركيب الأول. وقد يضيف React في المستقبل ميزات أخرى تستفيد من التخلص من الذاكرة المؤقتة، فمثلًا إذا أضاف React دعمًا مدمجًا للقوائم الافتراضية (virtualized lists)، فسيكون من المنطقي التخلص من الذاكرة المؤقتة للعناصر التي تخرج من نافذة عرض الجدول الافتراضي أثناء التمرير. ولا مشكلة في ذلك إذا كنت تعتمد على `useMemo` بوصفه تحسينًا للأداء فقط. وإلا فقد يكون [متغير حالة](/reference/react/useState#avoiding-recreating-the-initial-state) أو [مرجع (ref)](/reference/react/useRef#avoiding-recreating-the-ref-contents) أنسب.

<Note>

يُعرف تخزين القيم المُرجعة مؤقتًا بهذه الطريقة أيضًا باسم [*حفظ النتائج (memoization)*،](https://en.wikipedia.org/wiki/Memoization) ولهذا سُمّي هذا الخطّاف `useMemo`.

</Note>

---

## الاستخدام {/*usage*/}

### تخطي عمليات إعادة الحساب المكلفة {/*skipping-expensive-recalculations*/}

لتخزين عملية حسابية مؤقتًا بين عمليات إعادة التصيير، غلِّفها باستدعاء `useMemo` في المستوى الأعلى من مكوّنك:

```js [[3, 4, "visibleTodos"], [1, 4, "() => filterTodos(todos, tab)"], [2, 4, "[todos, tab]"]]
import { useMemo } from 'react';

function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

عليك تمرير شيئين إلى `useMemo`:

1. <CodeStep step={1}>دالة حساب</CodeStep> لا تأخذ أي وسائط، مثل `() =>`، وتُرجع ما أردت حسابه.
2. <CodeStep step={2}>قائمة تبعيات</CodeStep> تتضمن كل قيمة داخل مكوّنك تُستخدم داخل عملية الحساب.

في التصيير الأول، ستكون <CodeStep step={3}>القيمة</CodeStep> التي تحصل عليها من `useMemo` هي نتيجة استدعاء <CodeStep step={1}>دالة الحساب</CodeStep>.

وفي كل تصيير لاحق، سيقارن React <CodeStep step={2}>التبعيات</CodeStep> بالتبعيات التي مرّرتها في آخر تصيير. إذا لم تتغير أي من التبعيات (بالمقارنة بـ[`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، فسيُرجع `useMemo` القيمة التي حسبتها من قبل. وإلا فسيعيد React تشغيل عملية الحساب ويُرجع القيمة الجديدة.

بعبارة أخرى، يخزّن `useMemo` نتيجة عملية حسابية مؤقتًا بين عمليات إعادة التصيير إلى أن تتغير تبعياتها.

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

افتراضيًا، سيعيد React تشغيل جسم مكوّنك بالكامل في كل مرة يُعاد فيها تصييره. فمثلًا، إذا حدّث `TodoList` هذا حالته أو استقبل خصائص جديدة من أبيه، فسيُعاد تشغيل الدالة `filterTodos`:

```js {2}
function TodoList({ todos, tab, theme }) {
  const visibleTodos = filterTodos(todos, tab);
  // ...
}
```

عادةً لا تمثل هذه مشكلة لأن معظم العمليات الحسابية سريعة جدًا. لكن إذا كنت تفلتر مصفوفة كبيرة أو تحوّلها، أو تجري عملية حسابية مكلفة، فقد ترغب في تخطي إعادتها إذا لم تتغير البيانات. إذا كانت `todos` و`tab` كلتاهما كما كانتا في آخر تصيير، فإن تغليف العملية الحسابية بـ`useMemo` كما سبق يتيح لك إعادة استخدام `visibleTodos` التي حسبتها من قبل.

يُسمى هذا النوع من التخزين المؤقت *[حفظ النتائج (memoization).](https://en.wikipedia.org/wiki/Memoization)*

<Note>

**ينبغي ألا تعتمد على `useMemo` إلا بوصفه تحسينًا للأداء.** إذا كانت شيفرتك لا تعمل بدونه، فابحث عن المشكلة الأساسية وأصلحها أولًا. بعد ذلك يمكنك إضافة `useMemo` لتحسين الأداء.

</Note>

<DeepDive>

#### كيف تعرف أن عملية حسابية مكلفة؟ {/*how-to-tell-if-a-calculation-is-expensive*/}

عمومًا، ما لم تكن تنشئ آلاف الكائنات أو تمرّ عليها بحلقة، فالأرجح أنها ليست مكلفة. وإذا أردت مزيدًا من الثقة، فيمكنك إضافة سجل في وحدة التحكم (console log) لقياس الوقت المستغرق في جزء من الشيفرة:

```js {1,3}
console.time('filter array');
const visibleTodos = filterTodos(todos, tab);
console.timeEnd('filter array');
```

نفّذ التفاعل الذي تقيسه (مثل الكتابة في حقل الإدخال). ستظهر لك بعد ذلك سجلات مثل `filter array: 0.15ms` في وحدة التحكم. إذا بلغ مجموع الوقت المسجَّل مقدارًا ملحوظًا (لنقل `1ms` أو أكثر)، فقد يكون من المنطقي حفظ نتيجة تلك العملية الحسابية. وكتجربة، يمكنك بعد ذلك تغليف العملية الحسابية بـ`useMemo` للتحقق مما إذا انخفض إجمالي الوقت المسجَّل لذلك التفاعل أم لا:

```js
console.time('filter array');
const visibleTodos = useMemo(() => {
  return filterTodos(todos, tab); // Skipped if todos and tab haven't changed
}, [todos, tab]);
console.timeEnd('filter array');
```

لن يجعل `useMemo` التصيير *الأول* أسرع. فهو يساعدك فقط على تخطي العمل غير الضروري عند التحديثات.

ضع في اعتبارك أن جهازك على الأرجح أسرع من أجهزة مستخدميك، لذا من الجيد اختبار الأداء مع إبطاء مصطنع. فمثلًا، يوفر Chrome خيار [CPU Throttling](https://developer.chrome.com/blog/new-in-devtools-61/#throttling) لهذا الغرض.

لاحظ أيضًا أن قياس الأداء في بيئة التطوير لن يعطيك أدق النتائج. (فمثلًا، عندما يكون [الوضع الصارم](/reference/react/StrictMode) مفعّلًا، سترى كل مكوّن يُصيَّر مرتين بدلًا من مرة واحدة.) للحصول على أدق القياسات، ابنِ تطبيقك للإنتاج واختبره على جهاز مثل أجهزة مستخدميك.

</DeepDive>

<DeepDive>

#### هل ينبغي إضافة useMemo في كل مكان؟ {/*should-you-add-usememo-everywhere*/}

إذا كان تطبيقك مثل هذا الموقع، وكانت معظم التفاعلات كبيرة النطاق (كاستبدال صفحة أو قسم كامل)، فعادةً لا حاجة إلى حفظ النتائج. أما إذا كان تطبيقك أشبه بمحرر رسم، وكانت معظم التفاعلات دقيقة (كتحريك الأشكال)، فقد تجد حفظ النتائج مفيدًا جدًا.

التحسين بـ`useMemo` ذو قيمة في حالات قليلة فقط:

- العملية الحسابية التي تضعها في `useMemo` بطيئة بشكل ملحوظ، وتبعياتها نادرًا ما تتغير.
- تمرّرها خاصيةً إلى مكوّن مغلَّف بـ[`memo`.](/reference/react/memo) وتريد تخطي إعادة التصيير إذا لم تتغير القيمة. يتيح لك حفظ النتائج إعادة تصيير مكوّنك فقط عندما لا تكون التبعيات متطابقة.
- القيمة التي تمررها تُستخدم لاحقًا تبعيةً لخطّاف ما. فمثلًا، ربما تعتمد عليها قيمة عملية حسابية أخرى في `useMemo`. أو ربما تعتمد على هذه القيمة من [`useEffect.`](/reference/react/useEffect)

لا فائدة من تغليف عملية حسابية بـ`useMemo` في الحالات الأخرى. ولا ضرر كبير في ذلك أيضًا، لذا تختار بعض الفرق ألا تفكر في كل حالة على حدة، وأن تحفظ النتائج قدر الإمكان. وعيب هذا النهج أن الشيفرة تصبح أقل قابلية للقراءة. كما أن حفظ النتائج ليس فعّالًا دائمًا: تكفي قيمة واحدة «جديدة دائمًا» لإبطال حفظ النتائج لمكوّن بأكمله.

**عمليًا، يمكنك جعل الكثير من حفظ النتائج غير ضروري باتباع بضعة مبادئ:**

1. عندما يغلّف مكوّن مكوّنات أخرى بصريًا، دعه [يقبل JSX بوصفه children.](/learn/passing-props-to-a-component#passing-jsx-as-children) بهذه الطريقة، عندما يحدّث المكوّن الغلاف حالته الخاصة، يعرف React أن المكوّنات الأبناء لا تحتاج إلى إعادة التصيير.
1. فضّل الحالة المحلية ولا [ترفع الحالة للأعلى](/learn/sharing-state-between-components) أكثر مما يلزم. فمثلًا، لا تحتفظ بالحالة المؤقتة كالنماذج وما إذا كان المؤشر فوق عنصر ما (hover) في أعلى شجرتك أو في مكتبة حالة عامة.
1. حافظ على [منطق التصيير نقيًا.](/learn/keeping-components-pure) إذا تسببت إعادة تصيير مكوّن في مشكلة أو أنتجت أثرًا بصريًا ملحوظًا، فهذا خطأ في مكوّنك! أصلح الخطأ بدلًا من إضافة حفظ النتائج.
1. تجنّب [التأثيرات (Effects) غير الضرورية التي تحدّث الحالة.](/learn/you-might-not-need-an-effect) تنتج معظم مشكلات الأداء في تطبيقات React عن سلاسل من التحديثات تبدأ من التأثيرات وتجعل مكوّناتك تُصيَّر مرارًا وتكرارًا.
1. حاول [إزالة التبعيات غير الضرورية من تأثيراتك.](/learn/removing-effect-dependencies) فمثلًا، بدلًا من حفظ النتائج، غالبًا ما يكون أبسط أن تنقل كائنًا أو دالة إلى داخل التأثير أو إلى خارج المكوّن.

إذا ظل تفاعل معيّن بطيئًا، فـ[استخدم أداة التحليل (profiler) في React Developer Tools](https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html) لترى أي المكوّنات ستستفيد أكثر من حفظ النتائج، وأضفه حيث يلزم. تجعل هذه المبادئ مكوّناتك أسهل في تصحيح الأخطاء وفي الفهم، فمن الجيد اتباعها في كل الأحوال. وعلى المدى البعيد، نبحث في [حفظ النتائج تلقائيًا على مستوى دقيق](https://www.youtube.com/watch?v=lGEMwh32soc) لحل هذه المشكلة نهائيًا.

</DeepDive>

<Recipes titleText="الفرق بين useMemo وحساب القيمة مباشرةً" titleId="examples-recalculation">

#### تخطي إعادة الحساب باستخدام `useMemo` {/*skipping-recalculation-with-usememo*/}

في هذا المثال، **أُبطئ عمدًا** تنفيذ `filterTodos` لترى ما يحدث عندما تكون دالة JavaScript تستدعيها أثناء التصيير بطيئة فعلًا. جرّب التبديل بين التبويبات وتبديل السمة (theme).

يبدو التبديل بين التبويبات بطيئًا لأنه يفرض إعادة تنفيذ `filterTodos` البطيئة. وهذا متوقع لأن `tab` قد تغيّر، ولذلك *يجب* إعادة تشغيل العملية الحسابية بالكامل. (إذا كنت فضوليًا لمعرفة سبب تشغيلها مرتين، فهو موضح [هنا.](#my-calculation-runs-twice-on-every-re-render))

بدّل السمة. **بفضل `useMemo`، يظل التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطّى React استدعاء `filterTodos` البطيء لأن `todos` و`tab` (اللتين تمرّرهما تبعيتين إلى `useMemo`) لم تتغيرا منذ آخر تصيير.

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

في هذا المثال أيضًا، **أُبطئ عمدًا** تنفيذ `filterTodos` لترى ما يحدث عندما تكون دالة JavaScript تستدعيها أثناء التصيير بطيئة فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

على عكس المثال السابق، أصبح تبديل السمة بطيئًا الآن أيضًا! والسبب أنه **لا يوجد استدعاء لـ`useMemo` في هذه النسخة،** لذا تُستدعى `filterTodos` المُبطأة عمدًا في كل إعادة تصيير. وتُستدعى حتى لو تغيّرت `theme` فقط.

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

كثيرًا ما تعمل الشيفرة بدون حفظ النتائج بشكل جيد. إذا كانت تفاعلاتك سريعة بما يكفي، فقد لا تحتاج إلى حفظ النتائج.

يمكنك تجربة زيادة عدد عناصر المهام في `utils.js` ومراقبة تغيّر السلوك. لم تكن هذه العملية الحسابية مكلفة جدًا أصلًا، لكن إذا زاد عدد المهام زيادة كبيرة، فسيكون معظم العبء في إعادة التصيير لا في الفلترة. تابع القراءة أدناه لترى كيف يمكنك تحسين إعادة التصيير باستخدام `useMemo`.

<Solution />

</Recipes>

---

### تخطي إعادة تصيير المكوّنات {/*skipping-re-rendering-of-components*/}

في بعض الحالات، يمكن لـ`useMemo` أيضًا أن يساعدك على تحسين أداء إعادة تصيير المكوّنات الأبناء. ولتوضيح ذلك، لنفترض أن المكوّن `TodoList` هذا يمرّر `visibleTodos` خاصيةً إلى المكوّن الابن `List`:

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

لاحظت أن تبديل الخاصية `theme` يجمّد التطبيق للحظة، لكن إذا أزلت `<List />` من JSX فإنه يبدو سريعًا. وهذا يخبرك بأن محاولة تحسين المكوّن `List` تستحق العناء.

**افتراضيًا، عندما يُعاد تصيير مكوّن، يعيد React تصيير جميع أبنائه بشكل تعاودي.** ولهذا، عندما يُعاد تصيير `TodoList` بقيمة `theme` مختلفة، يُعاد تصيير المكوّن `List` *أيضًا*. هذا مقبول للمكوّنات التي لا تتطلب حسابًا كبيرًا لإعادة تصييرها. لكن إذا تحققت من أن إعادة التصيير بطيئة، فيمكنك أن تخبر `List` بتخطي إعادة التصيير عندما تكون خصائصه نفسها كما في آخر تصيير، بتغليفه بـ[`memo`:](/reference/react/memo)

```js {3,5}
import { memo } from 'react';

const List = memo(function List({ items }) {
  // ...
});
```

**مع هذا التغيير، سيتخطى `List` إعادة التصيير إذا كانت جميع خصائصه *نفسها* كما في آخر تصيير.** وهنا يصبح تخزين العملية الحسابية مؤقتًا مهمًا! تخيّل أنك حسبت `visibleTodos` دون `useMemo`:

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

**في المثال أعلاه، تنشئ الدالة `filterTodos` دائمًا مصفوفة *مختلفة*،** كما ينشئ الكائن الحرفي `{}` كائنًا جديدًا دائمًا. عادةً لا تمثل هذه مشكلة، لكنها تعني أن خصائص `List` لن تكون متطابقة أبدًا، ولن ينجح تحسين [`memo`](/reference/react/memo) لديك. وهنا يفيد `useMemo`:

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


**بتغليف حساب `visibleTodos` بـ`useMemo`، تضمن أن له *القيمة نفسها* بين عمليات إعادة التصيير** (إلى أن تتغير التبعيات). لا *يتوجب عليك* تغليف عملية حسابية بـ`useMemo` ما لم تفعل ذلك لسبب محدد. في هذا المثال، السبب أنك تمرّرها إلى مكوّن مغلَّف بـ[`memo`،](/reference/react/memo) وهذا يتيح له تخطي إعادة التصيير. وهناك أسباب أخرى قليلة لإضافة `useMemo` موصوفة لاحقًا في هذه الصفحة.

<DeepDive>

#### حفظ نتائج عقد JSX منفردة {/*memoizing-individual-jsx-nodes*/}

بدلًا من تغليف `List` بـ[`memo`](/reference/react/memo)، يمكنك تغليف عقدة JSX نفسها `<List />` بـ`useMemo`:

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

سيكون السلوك نفسه. إذا لم تتغير `visibleTodos`، فلن يُعاد تصيير `List`.

عقدة JSX مثل `<List items={visibleTodos} />` هي كائن مثل `{ type: List, props: { items: visibleTodos } }`. إنشاء هذا الكائن رخيص جدًا، لكن React لا يعرف ما إذا كان محتواه هو نفسه كما في المرة السابقة أم لا. ولهذا يعيد React افتراضيًا تصيير المكوّن `List`.

لكن إذا رأى React نفس JSX تمامًا كما في التصيير السابق، فلن يحاول إعادة تصيير مكوّنك. وذلك لأن عقد JSX [غير قابلة للتغيير.](https://en.wikipedia.org/wiki/Immutable_object) فكائن عقدة JSX لا يمكن أن يكون قد تغيّر بمرور الوقت، لذا يعرف React أنه من الآمن تخطي إعادة التصيير. غير أنه لكي ينجح ذلك، يجب أن تكون العقدة *فعلًا الكائن نفسه*، لا مجرد أن تبدو متطابقة في الشيفرة. وهذا ما يفعله `useMemo` في هذا المثال.

تغليف عقد JSX بـ`useMemo` يدويًا ليس مريحًا. فمثلًا، لا يمكنك فعل ذلك بشكل شرطي. ولهذا السبب عادةً تغلّف المكوّنات بـ[`memo`](/reference/react/memo) بدلًا من تغليف عقد JSX.

</DeepDive>

<Recipes titleText="الفرق بين تخطي إعادة التصيير وإعادة التصيير الدائمة" titleId="examples-rerendering">

#### تخطي إعادة التصيير باستخدام `useMemo` و`memo` {/*skipping-re-rendering-with-usememo-and-memo*/}

في هذا المثال، **أُبطئ المكوّن `List` عمدًا** لترى ما يحدث عندما يكون مكوّن React الذي تصيّره بطيئًا فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

يبدو التبديل بين التبويبات بطيئًا لأنه يفرض إعادة تصيير `List` البطيء. وهذا متوقع لأن `tab` قد تغيّر، ولذلك تحتاج إلى عكس اختيار المستخدم الجديد على الشاشة.

بعد ذلك، جرّب تبديل السمة. **بفضل `useMemo` مع [`memo`](/reference/react/memo)، يظل التبديل سريعًا رغم الإبطاء المصطنع!** فقد تخطّى `List` إعادة التصيير لأن المصفوفة `visibleTodos` لم تتغير منذ آخر تصيير. ولم تتغير المصفوفة `visibleTodos` لأن `todos` و`tab` (اللتين تمرّرهما تبعيتين إلى `useMemo`) لم تتغيرا منذ آخر تصيير.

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

#### إعادة تصيير مكوّن دائمًا {/*always-re-rendering-a-component*/}

في هذا المثال أيضًا، **أُبطئ تنفيذ `List` عمدًا** لترى ما يحدث عندما يكون مكوّن React الذي تصيّره بطيئًا فعلًا. جرّب التبديل بين التبويبات وتبديل السمة.

على عكس المثال السابق، أصبح تبديل السمة بطيئًا الآن أيضًا! والسبب أنه **لا يوجد استدعاء لـ`useMemo` في هذه النسخة،** لذا فإن `visibleTodos` مصفوفة مختلفة دائمًا، ولا يستطيع المكوّن `List` البطيء تخطي إعادة التصيير.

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

كثيرًا ما تعمل الشيفرة بدون حفظ النتائج بشكل جيد. إذا كانت تفاعلاتك سريعة بما يكفي، فلا تحتاج إلى حفظ النتائج.

ضع في اعتبارك أنك تحتاج إلى تشغيل React في وضع الإنتاج، وتعطيل [React Developer Tools](/learn/react-developer-tools)، واستخدام أجهزة مشابهة لأجهزة مستخدمي تطبيقك، لتكوّن إحساسًا واقعيًا بما يبطئ تطبيقك فعلًا.

<Solution />

</Recipes>

---

### منع تشغيل التأثير مرات كثيرة {/*preventing-an-effect-from-firing-too-often*/}

أحيانًا قد ترغب في استخدام قيمة داخل [تأثير (Effect):](/learn/synchronizing-with-effects)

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

ينتج عن هذا مشكلة. [يجب التصريح عن كل قيمة تفاعلية بوصفها تبعية لتأثيرك.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) لكن إذا صرّحت عن `options` بوصفها تبعية، فسيجعل ذلك تأثيرك يعيد الاتصال بغرفة الدردشة باستمرار:


```js {5}
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // 🔴 Problem: This dependency changes on every render
  // ...
```

لحل ذلك، يمكنك تغليف الكائن الذي تحتاج إلى استدعائه من تأثير بـ`useMemo`:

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

هذا يضمن أن الكائن `options` هو نفسه بين عمليات إعادة التصيير إذا أرجع `useMemo` الكائن المخزّن مؤقتًا.

لكن بما أن `useMemo` تحسين للأداء وليس ضمانًا دلاليًا، فقد يتخلص React من القيمة المخزّنة مؤقتًا إذا [كان هناك سبب محدد لذلك](#caveats). وهذا سيجعل التأثير يُشغَّل مجددًا أيضًا، **لذا من الأفضل أن تزيل الحاجة إلى تبعية دالة** بنقل كائنك *إلى داخل* التأثير:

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

الآن أصبحت شيفرتك أبسط ولا تحتاج إلى `useMemo`. [اعرف المزيد عن إزالة تبعيات التأثير.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)


### حفظ نتيجة تبعية لخطّاف آخر {/*memoizing-a-dependency-of-another-hook*/}

لنفترض أن لديك عملية حسابية تعتمد على كائن أُنشئ مباشرةً في جسم المكوّن:

```js {2}
function Dropdown({ allItems, text }) {
  const searchOptions = { matchMode: 'whole-word', text };

  const visibleItems = useMemo(() => {
    return searchItems(allItems, searchOptions);
  }, [allItems, searchOptions]); // 🚩 Caution: Dependency on an object created in the component body
  // ...
```

الاعتماد على كائن كهذا يُبطل الغاية من حفظ النتائج. فعندما يُعاد تصيير مكوّن، تُشغَّل من جديد كل الشيفرة الموجودة مباشرةً داخل جسم المكوّن. **وسطور الشيفرة التي تنشئ الكائن `searchOptions` ستُشغَّل أيضًا في كل إعادة تصيير.** ولأن `searchOptions` تبعية لاستدعاء `useMemo` لديك، وهي مختلفة في كل مرة، يعرف React أن التبعيات مختلفة، فيعيد حساب `searchItems` في كل مرة.

لإصلاح ذلك، يمكنك حفظ نتيجة الكائن `searchOptions` *نفسه* قبل تمريره تبعيةً:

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

في المثال أعلاه، إذا لم تتغير `text`، فلن يتغير الكائن `searchOptions` أيضًا. غير أن هناك إصلاحًا أفضل، وهو نقل تعريف الكائن `searchOptions` *إلى داخل* دالة الحساب في `useMemo`:

```js {3}
function Dropdown({ allItems, text }) {
  const visibleItems = useMemo(() => {
    const searchOptions = { matchMode: 'whole-word', text };
    return searchItems(allItems, searchOptions);
  }, [allItems, text]); // ✅ Only changes when allItems or text changes
  // ...
```

الآن تعتمد عمليتك الحسابية على `text` مباشرةً (وهي سلسلة نصية ولا يمكن أن تصبح مختلفة «بالصدفة»).

---

### حفظ نتيجة دالة {/*memoizing-a-function*/}

لنفترض أن المكوّن `Form` مغلَّف بـ[`memo`.](/reference/react/memo) وتريد تمرير دالة إليه خاصيةً:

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

كما ينشئ `{}` كائنًا مختلفًا، فإن تعريفات الدوال مثل `function() {}` والتعبيرات مثل `() => {}` تنتج دالة *مختلفة* في كل إعادة تصيير. إنشاء دالة جديدة ليس مشكلة بحد ذاته. وهذا ليس أمرًا ينبغي تجنبه! لكن إذا كان المكوّن `Form` محفوظ النتائج، فمن المفترض أنك تريد تخطي إعادة تصييره عندما لا تتغير أي خصائص. والخاصية المختلفة *دائمًا* ستُبطل الغاية من حفظ النتائج.

لحفظ نتيجة دالة باستخدام `useMemo`، يجب أن تُرجع دالة الحساب دالةً أخرى:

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

يبدو هذا غير أنيق! **حفظ نتائج الدوال شائع بما يكفي لأن يوفر React خطّافًا مدمجًا لهذا الغرض تحديدًا. غلِّف دوالك بـ[`useCallback`](/reference/react/useCallback) بدلًا من `useMemo`** لتجنب كتابة دالة متداخلة إضافية:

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

### تُشغَّل عمليتي الحسابية مرتين في كل إعادة تصيير {/*my-calculation-runs-twice-on-every-re-render*/}

في [الوضع الصارم](/reference/react/StrictMode)، سيستدعي React بعض دوالك مرتين بدلًا من مرة واحدة:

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

يساعدك هذا السلوك **الخاص ببيئة التطوير فقط** على [الحفاظ على نقاء المكوّنات.](/learn/keeping-components-pure) يستخدم React نتيجة أحد الاستدعاءين ويتجاهل نتيجة الآخر. وما دامت دالتا المكوّن والحساب نقيتين، فلا ينبغي أن يؤثر ذلك في منطقك. أما إذا كانتا غير نقيتين عن غير قصد، فهذا يساعدك على ملاحظة الخطأ وإصلاحه.

فمثلًا، دالة الحساب غير النقية هذه تعدّل مباشرةً مصفوفة استلمتها خاصيةً:

```js {2-3}
  const visibleTodos = useMemo(() => {
    // 🚩 Mistake: mutating a prop
    todos.push({ id: 'last', text: 'Go for a walk!' });
    const filtered = filterTodos(todos, tab);
    return filtered;
  }, [todos, tab]);
```

يستدعي React دالتك مرتين، فستلاحظ أن المهمة أُضيفت مرتين. ينبغي ألا تغيّر عمليتك الحسابية أي كائنات موجودة، لكن لا بأس بتغيير أي كائنات *جديدة* أنشأتها أثناء الحساب. فمثلًا، إذا كانت الدالة `filterTodos` تُرجع دائمًا مصفوفة *مختلفة*، فيمكنك تعديل *تلك* المصفوفة مباشرةً بدلًا من ذلك:

```js {3,4}
  const visibleTodos = useMemo(() => {
    const filtered = filterTodos(todos, tab);
    // ✅ Correct: mutating an object you created during the calculation
    filtered.push({ id: 'last', text: 'Go for a walk!' });
    return filtered;
  }, [todos, tab]);
```

اقرأ [الحفاظ على نقاء المكوّنات](/learn/keeping-components-pure) لمعرفة المزيد عن النقاء.

اطّلع أيضًا على أدلة [تحديث الكائنات](/learn/updating-objects-in-state) و[تحديث المصفوفات](/learn/updating-arrays-in-state) دون تعديل مباشر.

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

في JavaScript، يبدأ `() => {` جسم الدالة السهمية، لذا فإن القوس `{` ليس جزءًا من كائنك. ولهذا لا تُرجع كائنًا، وتؤدي إلى أخطاء. يمكنك إصلاحها بإضافة أقواس مثل `({` و`})`:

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

### في كل مرة يُصيَّر فيها مكوّني، تُعاد العملية الحسابية في `useMemo` {/*every-time-my-component-renders-the-calculation-in-usememo-re-runs*/}

تأكد من أنك حدّدت مصفوفة التبعيات وسيطًا ثانيًا!

إذا نسيت مصفوفة التبعيات، فسيعيد `useMemo` تشغيل العملية الحسابية في كل مرة:

```js {2-3}
function TodoList({ todos, tab }) {
  // 🔴 Recalculates every time: no dependency array
  const visibleTodos = useMemo(() => filterTodos(todos, tab));
  // ...
```

هذه هي النسخة المصحّحة التي تمرّر مصفوفة التبعيات وسيطًا ثانيًا:

```js {2-3}
function TodoList({ todos, tab }) {
  // ✅ Does not recalculate unnecessarily
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
```

إذا لم يفد ذلك، فالمشكلة أن تبعية واحدة على الأقل مختلفة عن التصيير السابق. يمكنك تصحيح هذه المشكلة بتسجيل تبعياتك في وحدة التحكم يدويًا:

```js
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  console.log([todos, tab]);
```

يمكنك بعد ذلك النقر بزر الفأرة الأيمن على مصفوفتين من عمليتَي إعادة تصيير مختلفتين في وحدة التحكم واختيار «Store as a global variable» لكلتيهما. وبافتراض أن الأولى حُفظت باسم `temp1` والثانية باسم `temp2`، يمكنك بعد ذلك استخدام وحدة تحكم المتصفح للتحقق مما إذا كانت كل تبعية في المصفوفتين هي نفسها:

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

عندما تجد التبعية التي تُبطل حفظ النتائج، فابحث عن طريقة لإزالتها، أو [احفظ نتيجتها هي أيضًا.](#memoizing-a-dependency-of-another-hook)

---

### أحتاج إلى استدعاء `useMemo` لكل عنصر في قائمة داخل حلقة، لكن ذلك غير مسموح {/*i-need-to-call-usememo-for-each-list-item-in-a-loop-but-its-not-allowed*/}

لنفترض أن المكوّن `Chart` مغلَّف بـ[`memo`](/reference/react/memo). وتريد تخطي إعادة تصيير كل `Chart` في القائمة عندما يُعاد تصيير المكوّن `ReportList`. لكن لا يمكنك استدعاء `useMemo` داخل حلقة:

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

بدلًا من ذلك، استخرج مكوّنًا لكل عنصر واحفظ نتيجة البيانات للعناصر المنفردة:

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

أو يمكنك إزالة `useMemo` وتغليف `Report` نفسه بـ[`memo`.](/reference/react/memo) إذا لم تتغير الخاصية `item`، فسيتخطى `Report` إعادة التصيير، وبالتالي سيتخطى `Chart` إعادة التصيير أيضًا:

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
