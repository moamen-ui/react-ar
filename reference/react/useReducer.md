---
title: useReducer
---

<Intro>

`useReducer` هو خطّاف (Hook) في React يتيح لك إضافة [مخفِّض (reducer)](/learn/extracting-state-logic-into-a-reducer) إلى مكوّنك.

```js
const [state, dispatch] = useReducer(reducer, initialArg, init?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useReducer(reducer, initialArg, init?)` {/*usereducer*/}

استدعِ `useReducer` في المستوى الأعلى من مكوّنك لإدارة حالته (state) بواسطة [مخفِّض.](/learn/extracting-state-logic-into-a-reducer)

```js
import { useReducer } from 'react';

function reducer(state, action) {
  // ...
}

function MyComponent() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `reducer`: دالة المخفِّض التي تحدد كيف تُحدَّث الحالة. يجب أن تكون نقية، وأن تأخذ الحالة والإجراء (action) وسيطين، وأن تُرجع الحالة التالية. يمكن أن تكون الحالة والإجراء من أي نوع.
* `initialArg`: القيمة التي تُحسب منها الحالة الأولية. يمكن أن تكون قيمة من أي نوع. وتعتمد طريقة حساب الحالة الأولية منها على الوسيط التالي `init`.
* **اختياري** `init`: دالة المهيِّئ التي ينبغي أن تُرجع الحالة الأولية. إذا لم تُحدَّد، فتُضبط الحالة الأولية على `initialArg`. وإلا فتُضبط الحالة الأولية على نتيجة استدعاء `init(initialArg)`.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useReducer` مصفوفة فيها قيمتان بالضبط:

1. الحالة الحالية. في التصيير الأول تُضبط على `init(initialArg)` أو على `initialArg` (إن لم يوجد `init`).
2. [الدالة `dispatch`](#dispatch) التي تتيح لك تحديث الحالة إلى قيمة مختلفة وإطلاق إعادة تصيير.

#### محاذير {/*caveats*/}

* `useReducer` خطّاف، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من مكوّنك** أو من خطّافاتك الخاصة. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فاستخرج مكوّنًا جديدًا وانقل الحالة إليه.
* للدالة `dispatch` هوية ثابتة، لذا ستراها كثيرًا محذوفة من تبعيات التأثير (Effect)، لكن تضمينها لن يجعل التأثير يعمل. وإذا سمحت لك أداة الفحص (linter) بحذف تبعية دون أخطاء فحذفها آمن. [اعرف المزيد عن إزالة تبعيات التأثير.](/learn/removing-effect-dependencies#move-dynamic-objects-and-functions-inside-your-effect)
* في الوضع الصارم (Strict Mode)، سيستدعي React **المخفِّض والمهيِّئ مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](#my-reducer-or-initializer-function-runs-twice) هذا سلوك خاص ببيئة التطوير فقط ولا يؤثر في الإنتاج. وإذا كان المخفِّض والمهيِّئ نقيَّين (كما ينبغي)، فلن يؤثر ذلك في منطقك. ويُتجاهل ناتج أحد الاستدعاءين.

---

### الدالة `dispatch` {/*dispatch*/}

تتيح لك الدالة `dispatch` التي يُرجعها `useReducer` تحديث الحالة إلى قيمة مختلفة وإطلاق إعادة تصيير. عليك تمرير الإجراء وسيطًا وحيدًا إلى الدالة `dispatch`:

```js
const [state, dispatch] = useReducer(reducer, { age: 42 });

function handleClick() {
  dispatch({ type: 'incremented_age' });
  // ...
```

سيضبط React الحالة التالية على نتيجة استدعاء الدالة `reducer` التي وفّرتها مع الحالة الحالية `state` والإجراء الذي مررته إلى `dispatch`.

#### المعاملات {/*dispatch-parameters*/}

* `action`: الإجراء الذي نفّذه المستخدم. يمكن أن يكون قيمة من أي نوع. وبحسب العُرف، يكون الإجراء عادةً كائنًا له خاصية `type` تحدد هويته، وربما خصائص أخرى تحمل معلومات إضافية.

#### القيمة المُرجعة {/*dispatch-returns*/}

الدوال `dispatch` لا تُرجع قيمة.

#### محاذير {/*setstate-caveats*/}

* الدالة `dispatch` **تحدّث متغير الحالة للتصيير *التالي* فقط**. وإذا قرأت متغير الحالة بعد استدعاء `dispatch`، [فستظل تحصل على القيمة القديمة](#ive-dispatched-an-action-but-logging-gives-me-the-old-state-value) التي كانت على الشاشة قبل استدعائك.

* إذا كانت القيمة الجديدة التي تقدّمها مطابقة للحالة الحالية `state`، بحسب مقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)، فسيتخطى React **إعادة تصيير المكوّن وأبنائه.** وهذا تحسين للأداء. وقد يحتاج React مع ذلك إلى استدعاء مكوّنك قبل تجاهل النتيجة، لكن ذلك لا ينبغي أن يؤثر في شيفرتك.

* يجمّع React تحديثات الحالة ([التجميع (batching)](/learn/queueing-a-series-of-state-updates)). فهو يحدّث الشاشة **بعد أن تنتهي كل معالجات الأحداث من العمل** وتستدعي دوال `set` الخاصة بها. وهذا يمنع إعادة التصيير عدة مرات أثناء حدث واحد. وفي الحالات النادرة التي تحتاج فيها إلى إجبار React على تحديث الشاشة مبكرًا، مثلًا للوصول إلى DOM، يمكنك استخدام [`flushSync`.](/reference/react-dom/flushSync)

---

## الاستخدام {/*usage*/}

### إضافة مخفِّض إلى مكوّن {/*adding-a-reducer-to-a-component*/}

استدعِ `useReducer` في المستوى الأعلى من مكوّنك لإدارة الحالة بواسطة [مخفِّض.](/learn/extracting-state-logic-into-a-reducer)

```js [[1, 8, "state"], [2, 8, "dispatch"], [4, 8, "reducer"], [3, 8, "{ age: 42 }"]]
import { useReducer } from 'react';

function reducer(state, action) {
  // ...
}

function MyComponent() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });
  // ...
```

يُرجع `useReducer` مصفوفة فيها عنصران بالضبط:

1. <CodeStep step={1}>الحالة الحالية</CodeStep> لمتغير الحالة هذا، وتُضبط مبدئيًا على <CodeStep step={3}>الحالة الأولية</CodeStep> التي وفّرتها.
2. <CodeStep step={2}>الدالة `dispatch`</CodeStep> التي تتيح لك تغييرها استجابةً للتفاعل.

لتحديث ما على الشاشة، استدعِ <CodeStep step={2}>`dispatch`</CodeStep> بكائن يمثل ما فعله المستخدم، ويسمى *إجراءً (action)*:

```js [[2, 2, "dispatch"]]
function handleClick() {
  dispatch({ type: 'incremented_age' });
}
```

سيمرر React الحالة الحالية والإجراء إلى <CodeStep step={4}>دالة المخفِّض</CodeStep> الخاصة بك. سيحسب المخفِّض الحالة التالية ويُرجعها. وسيحفظ React تلك الحالة التالية، ويصيّر مكوّنك بها، ويحدّث واجهة المستخدم.

<Sandpack>

```js
import { useReducer } from 'react';

function reducer(state, action) {
  if (action.type === 'incremented_age') {
    return {
      age: state.age + 1
    };
  }
  throw Error('Unknown action.');
}

export default function Counter() {
  const [state, dispatch] = useReducer(reducer, { age: 42 });

  return (
    <>
      <button onClick={() => {
        dispatch({ type: 'incremented_age' })
      }}>
        Increment age
      </button>
      <p>Hello! You are {state.age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

`useReducer` شبيه جدًا بـ [`useState`](/reference/react/useState)، لكنه يتيح لك نقل منطق تحديث الحالة من معالجات الأحداث إلى دالة واحدة خارج مكوّنك. اقرأ المزيد عن [الاختيار بين `useState` و`useReducer`.](/learn/extracting-state-logic-into-a-reducer#comparing-usestate-and-usereducer)

---

### كتابة دالة المخفِّض {/*writing-the-reducer-function*/}

تُعرَّف دالة المخفِّض هكذا:

```js
function reducer(state, action) {
  // ...
}
```

ثم عليك ملء الشيفرة التي ستحسب الحالة التالية وتُرجعها. وبحسب العُرف، من الشائع كتابتها على شكل [عبارة `switch`.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch) لكل `case` في `switch`، احسب حالة تالية وأرجعها.

```js {4-7,10-13}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        name: state.name,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      return {
        name: action.nextName,
        age: state.age
      };
    }
  }
  throw Error('Unknown action: ' + action.type);
}
```

يمكن أن يكون للإجراءات أي شكل. وبحسب العُرف، من الشائع تمرير كائنات لها خاصية `type` تحدد الإجراء. وينبغي أن يتضمن الحد الأدنى من المعلومات التي يحتاجها المخفِّض لحساب الحالة التالية.

```js {5,9-12}
function Form() {
  const [state, dispatch] = useReducer(reducer, { name: 'Taylor', age: 42 });

  function handleButtonClick() {
    dispatch({ type: 'incremented_age' });
  }

  function handleInputChange(e) {
    dispatch({
      type: 'changed_name',
      nextName: e.target.value
    });
  }
  // ...
```

أسماء أنواع الإجراءات محلية لمكوّنك. [كل إجراء يصف تفاعلًا واحدًا، حتى لو أدى إلى تغييرات متعددة في البيانات.](/learn/extracting-state-logic-into-a-reducer#writing-reducers-well) يمكن أن تكون الحالة بأي شكل، لكنها تكون عادةً كائنًا أو مصفوفة.

اقرأ [استخراج منطق الحالة إلى مخفِّض](/learn/extracting-state-logic-into-a-reducer) لتعرف المزيد.

<Pitfall>

الحالة للقراءة فقط. لا تعدّل أي كائنات أو مصفوفات في الحالة:

```js {4,5}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // 🚩 Don't mutate an object in state like this:
      state.age = state.age + 1;
      return state;
    }
```

بدلًا من ذلك، أرجع دائمًا كائنات جديدة من المخفِّض:

```js {4-8}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ✅ Instead, return a new object
      return {
        ...state,
        age: state.age + 1
      };
    }
```

اقرأ [تحديث الكائنات في الحالة](/learn/updating-objects-in-state) و[تحديث المصفوفات في الحالة](/learn/updating-arrays-in-state) لتعرف المزيد.

</Pitfall>

<Recipes titleText="أمثلة أساسية على useReducer" titleId="examples-basic">

#### نموذج (كائن) {/*form-object*/}

في هذا المثال، يدير المخفِّض كائن حالة فيه حقلان: `name` و`age`.

<Sandpack>

```js
import { useReducer } from 'react';

function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        name: state.name,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      return {
        name: action.nextName,
        age: state.age
      };
    }
  }
  throw Error('Unknown action: ' + action.type);
}

const initialState = { name: 'Taylor', age: 42 };

export default function Form() {
  const [state, dispatch] = useReducer(reducer, initialState);

  function handleButtonClick() {
    dispatch({ type: 'incremented_age' });
  }

  function handleInputChange(e) {
    dispatch({
      type: 'changed_name',
      nextName: e.target.value
    });
  }

  return (
    <>
      <input
        value={state.name}
        onChange={handleInputChange}
      />
      <button onClick={handleButtonClick}>
        Increment age
      </button>
      <p>Hello, {state.name}. You are {state.age}.</p>
    </>
  );
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

<Solution />

#### قائمة مهام (مصفوفة) {/*todo-list-array*/}

في هذا المثال، يدير المخفِّض مصفوفة من المهام. يجب تحديث المصفوفة [دون تعديل مباشر.](/learn/updating-arrays-in-state)

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [...tasks, {
        id: action.id,
        text: action.text,
        done: false
      }];
    }
    case 'changed': {
      return tasks.map(t => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter(t => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

export default function TaskApp() {
  const [tasks, dispatch] = useReducer(
    tasksReducer,
    initialTasks
  );

  function handleAddTask(text) {
    dispatch({
      type: 'added',
      id: nextId++,
      text: text,
    });
  }

  function handleChangeTask(task) {
    dispatch({
      type: 'changed',
      task: task
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask
        onAddTask={handleAddTask}
      />
      <TaskList
        tasks={tasks}
        onChangeTask={handleChangeTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

let nextId = 3;
const initialTasks = [
  { id: 0, text: 'Visit Kafka Museum', done: true },
  { id: 1, text: 'Watch a puppet show', done: false },
  { id: 2, text: 'Lennon Wall pic', done: false }
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({ onAddTask }) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        onAddTask(text);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({
  tasks,
  onChangeTask,
  onDeleteTask
}) {
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task
            task={task}
            onChange={onChangeTask}
            onDelete={onDeleteTask}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ task, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            onChange({
              ...task,
              text: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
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
        checked={task.done}
        onChange={e => {
          onChange({
            ...task,
            done: e.target.checked
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>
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

إذا كان تحديث المصفوفات والكائنات دون تعديل مباشر مملًّا، فيمكنك استخدام مكتبة مثل [Immer](https://github.com/immerjs/use-immer#useimmerreducer) لتقليل الشيفرة المتكررة. تتيح لك Immer كتابة شيفرة موجزة كأنك تعدّل الكائنات مباشرةً، لكنها تجري في الخلفية تحديثات غير قابلة للتغيير:

<Sandpack>

```js src/App.js
import { useImmerReducer } from 'use-immer';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

function tasksReducer(draft, action) {
  switch (action.type) {
    case 'added': {
      draft.push({
        id: action.id,
        text: action.text,
        done: false
      });
      break;
    }
    case 'changed': {
      const index = draft.findIndex(t =>
        t.id === action.task.id
      );
      draft[index] = action.task;
      break;
    }
    case 'deleted': {
      return draft.filter(t => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

export default function TaskApp() {
  const [tasks, dispatch] = useImmerReducer(
    tasksReducer,
    initialTasks
  );

  function handleAddTask(text) {
    dispatch({
      type: 'added',
      id: nextId++,
      text: text,
    });
  }

  function handleChangeTask(task) {
    dispatch({
      type: 'changed',
      task: task
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask
        onAddTask={handleAddTask}
      />
      <TaskList
        tasks={tasks}
        onChangeTask={handleChangeTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

let nextId = 3;
const initialTasks = [
  { id: 0, text: 'Visit Kafka Museum', done: true },
  { id: 1, text: 'Watch a puppet show', done: false },
  { id: 2, text: 'Lennon Wall pic', done: false },
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({ onAddTask }) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        onAddTask(text);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({
  tasks,
  onChangeTask,
  onDeleteTask
}) {
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task
            task={task}
            onChange={onChangeTask}
            onDelete={onDeleteTask}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ task, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            onChange({
              ...task,
              text: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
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
        checked={task.done}
        onChange={e => {
          onChange({
            ...task,
            done: e.target.checked
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>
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

### تجنّب إعادة إنشاء الحالة الأولية {/*avoiding-recreating-the-initial-state*/}

يحفظ React الحالة الأولية مرة واحدة ويتجاهلها في التصييرات التالية.

```js
function createInitialState(username) {
  // ...
}

function TodoList({ username }) {
  const [state, dispatch] = useReducer(reducer, createInitialState(username));
  // ...
```

مع أن ناتج `createInitialState(username)` يُستخدم في التصيير الأول فقط، فإنك ما زلت تستدعي هذه الدالة في كل تصيير. وقد يكون هذا إهدارًا إذا كانت تنشئ مصفوفات كبيرة أو تجري حسابات مكلفة.

لحل ذلك، يمكنك **تمريرها بوصفها دالة _مهيِّئ_ (initializer)** إلى `useReducer` وسيطًا ثالثًا بدلًا من ذلك:

```js {6}
function createInitialState(username) {
  // ...
}

function TodoList({ username }) {
  const [state, dispatch] = useReducer(reducer, username, createInitialState);
  // ...
```

لاحظ أنك تمرر `createInitialState`، وهي *الدالة نفسها*، وليس `createInitialState()` التي هي ناتج استدعائها. بهذه الطريقة لا يُعاد إنشاء الحالة الأولية بعد التهيئة.

في المثال أعلاه، تأخذ `createInitialState` الوسيط `username`. وإذا كان المهيِّئ لا يحتاج إلى أي معلومات لحساب الحالة الأولية، فيمكنك تمرير `null` وسيطًا ثانيًا إلى `useReducer`.

<Recipes titleText="الفرق بين تمرير مهيِّئ وتمرير الحالة الأولية مباشرةً" titleId="examples-initializer">

#### تمرير دالة المهيِّئ {/*passing-the-initializer-function*/}

يمرر هذا المثال دالة المهيِّئ، لذا لا تعمل الدالة `createInitialState` إلا أثناء التهيئة. ولا تعمل عند إعادة تصيير المكوّن، كما يحدث عندما تكتب في حقل الإدخال.

<Sandpack>

```js src/App.js hidden
import TodoList from './TodoList.js';

export default function App() {
  return <TodoList username="Taylor" />;
}
```

```js src/TodoList.js active
import { useReducer } from 'react';

function createInitialState(username) {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: username + "'s task #" + (i + 1)
    });
  }
  return {
    draft: '',
    todos: initialTodos,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'changed_draft': {
      return {
        draft: action.nextDraft,
        todos: state.todos,
      };
    };
    case 'added_todo': {
      return {
        draft: '',
        todos: [{
          id: state.todos.length,
          text: state.draft
        }, ...state.todos]
      }
    }
  }
  throw Error('Unknown action: ' + action.type);
}

export default function TodoList({ username }) {
  const [state, dispatch] = useReducer(
    reducer,
    username,
    createInitialState
  );
  return (
    <>
      <input
        value={state.draft}
        onChange={e => {
          dispatch({
            type: 'changed_draft',
            nextDraft: e.target.value
          })
        }}
      />
      <button onClick={() => {
        dispatch({ type: 'added_todo' });
      }}>Add</button>
      <ul>
        {state.todos.map(item => (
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

هذا المثال **لا** يمرر دالة المهيِّئ، لذا تعمل الدالة `createInitialState` في كل تصيير، كما يحدث عندما تكتب في حقل الإدخال. لا يوجد فرق ملحوظ في السلوك، لكن هذه الشيفرة أقل كفاءة.

<Sandpack>

```js src/App.js hidden
import TodoList from './TodoList.js';

export default function App() {
  return <TodoList username="Taylor" />;
}
```

```js src/TodoList.js active
import { useReducer } from 'react';

function createInitialState(username) {
  const initialTodos = [];
  for (let i = 0; i < 50; i++) {
    initialTodos.push({
      id: i,
      text: username + "'s task #" + (i + 1)
    });
  }
  return {
    draft: '',
    todos: initialTodos,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'changed_draft': {
      return {
        draft: action.nextDraft,
        todos: state.todos,
      };
    };
    case 'added_todo': {
      return {
        draft: '',
        todos: [{
          id: state.todos.length,
          text: state.draft
        }, ...state.todos]
      }
    }
  }
  throw Error('Unknown action: ' + action.type);
}

export default function TodoList({ username }) {
  const [state, dispatch] = useReducer(
    reducer,
    createInitialState(username)
  );
  return (
    <>
      <input
        value={state.draft}
        onChange={e => {
          dispatch({
            type: 'changed_draft',
            nextDraft: e.target.value
          })
        }}
      />
      <button onClick={() => {
        dispatch({ type: 'added_todo' });
      }}>Add</button>
      <ul>
        {state.todos.map(item => (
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

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أرسلت إجراءً، لكن السجل يعرض لي قيمة الحالة القديمة {/*ive-dispatched-an-action-but-logging-gives-me-the-old-state-value*/}

استدعاء الدالة `dispatch` **لا يغيّر الحالة في الشيفرة الجارية**:

```js {4,5,8}
function handleClick() {
  console.log(state.age);  // 42

  dispatch({ type: 'incremented_age' }); // Request a re-render with 43
  console.log(state.age);  // Still 42!

  setTimeout(() => {
    console.log(state.age); // Also 42!
  }, 5000);
}
```

وذلك لأن [الحالة تتصرف كلقطة (snapshot).](/learn/state-as-a-snapshot) تحديث الحالة يطلب تصييرًا آخر بقيمة الحالة الجديدة، لكنه لا يؤثر في متغير JavaScript `state` داخل معالج الحدث الذي يعمل بالفعل.

إذا احتجت إلى تخمين قيمة الحالة التالية، فيمكنك حسابها يدويًا باستدعاء المخفِّض بنفسك:

```js
const action = { type: 'incremented_age' };
dispatch(action);

const nextState = reducer(state, action);
console.log(state);     // { age: 42 }
console.log(nextState); // { age: 43 }
```

---

### أرسلت إجراءً، لكن الشاشة لا تُحدَّث {/*ive-dispatched-an-action-but-the-screen-doesnt-update*/}

سيتجاهل React **تحديثك إذا كانت الحالة التالية مساوية للحالة السابقة،** بحسب مقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). يحدث هذا عادةً عندما تغيّر كائنًا أو مصفوفة في الحالة مباشرةً:

```js {4-5,9-10}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // 🚩 Wrong: mutating existing object
      state.age++;
      return state;
    }
    case 'changed_name': {
      // 🚩 Wrong: mutating existing object
      state.name = action.nextName;
      return state;
    }
    // ...
  }
}
```

لقد عدّلت كائن `state` الموجود مباشرةً وأرجعته، فتجاهل React التحديث. لإصلاح ذلك، تأكد من أنك دائمًا [تحدّث الكائنات في الحالة](/learn/updating-objects-in-state) و[تحدّث المصفوفات في الحالة](/learn/updating-arrays-in-state) بدلًا من تعديلها مباشرةً:

```js {4-8,11-15}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ✅ Correct: creating a new object
      return {
        ...state,
        age: state.age + 1
      };
    }
    case 'changed_name': {
      // ✅ Correct: creating a new object
      return {
        ...state,
        name: action.nextName
      };
    }
    // ...
  }
}
```

---

### جزء من حالة المخفِّض يصبح undefined بعد الإرسال {/*a-part-of-my-reducer-state-becomes-undefined-after-dispatching*/}

تأكد من أن كل فرع `case` **ينسخ كل الحقول الموجودة** عند إرجاع الحالة الجديدة:

```js {5}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      return {
        ...state, // Don't forget this!
        age: state.age + 1
      };
    }
    // ...
```

بدون `...state` أعلاه، ستحتوي الحالة التالية المُرجَعة على الحقل `age` فقط ولا شيء غيره.

---

### حالة المخفِّض بأكملها تصبح undefined بعد الإرسال {/*my-entire-reducer-state-becomes-undefined-after-dispatching*/}

إذا أصبحت حالتك `undefined` دون توقع، فالأرجح أنك نسيت `return` للحالة في إحدى الحالات (cases)، أو أن نوع الإجراء لا يطابق أيًّا من عبارات `case`. لمعرفة السبب، ارمِ خطأً خارج `switch`:

```js {10}
function reducer(state, action) {
  switch (action.type) {
    case 'incremented_age': {
      // ...
    }
    case 'edited_name': {
      // ...
    }
  }
  throw Error('Unknown action: ' + action.type);
}
```

يمكنك أيضًا استخدام مدقق أنواع ثابت مثل TypeScript لاكتشاف مثل هذه الأخطاء.

---

### تظهر لي رسالة خطأ: "Too many re-renders" {/*im-getting-an-error-too-many-re-renders*/}

قد تظهر لك رسالة خطأ تقول: `Too many re-renders. React limits the number of renders to prevent an infinite loop.` يعني هذا عادةً أنك ترسل إجراءً دون شرط *أثناء التصيير*، فيدخل مكوّنك في حلقة: تصيير، ثم إرسال (يسبب تصييرًا)، ثم تصيير، ثم إرسال (يسبب تصييرًا)، وهكذا. وغالبًا ما يكون السبب خطأً في تحديد معالج حدث:

```js {1-2}
// 🚩 Wrong: calls the handler during render
return <button onClick={handleClick()}>Click me</button>

// ✅ Correct: passes down the event handler
return <button onClick={handleClick}>Click me</button>

// ✅ Correct: passes down an inline function
return <button onClick={(e) => handleClick(e)}>Click me</button>
```

إذا لم تجد سبب هذا الخطأ، فانقر على السهم بجانب الخطأ في وحدة التحكم (console) وتصفّح مكدس JavaScript للعثور على استدعاء الدالة `dispatch` المحدد المسؤول عن الخطأ.

---

### دالة المخفِّض أو المهيِّئ تعمل مرتين {/*my-reducer-or-initializer-function-runs-twice*/}

في [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React دالتي المخفِّض والمهيِّئ مرتين. ينبغي ألا يكسر هذا شيفرتك.

هذا السلوك **الخاص ببيئة التطوير فقط** يساعدك على [إبقاء المكوّنات نقية.](/learn/keeping-components-pure) يستخدم React ناتج أحد الاستدعاءين ويتجاهل ناتج الآخر. وما دامت دوال المكوّن والمهيِّئ والمخفِّض نقية، فلن يؤثر ذلك في منطقك. لكن إذا كانت غير نقية دون قصد، فهذا يساعدك على ملاحظة الأخطاء.

مثلًا، دالة المخفِّض غير النقية هذه تعدّل مصفوفة في الحالة مباشرةً:

```js {4-6}
function reducer(state, action) {
  switch (action.type) {
    case 'added_todo': {
      // 🚩 Mistake: mutating state
      state.todos.push({ id: nextId++, text: action.text });
      return state;
    }
    // ...
  }
}
```

ولأن React يستدعي دالة المخفِّض مرتين، سترى أن المهمة أُضيفت مرتين، فتعرف أن هناك خطأ. في هذا المثال، يمكنك إصلاح الخطأ بـ[استبدال المصفوفة بدلًا من تعديلها مباشرةً](/learn/updating-arrays-in-state#adding-to-an-array):

```js {4-11}
function reducer(state, action) {
  switch (action.type) {
    case 'added_todo': {
      // ✅ Correct: replacing with new state
      return {
        ...state,
        todos: [
          ...state.todos,
          { id: nextId++, text: action.text }
        ]
      };
    }
    // ...
  }
}
```

الآن وقد أصبحت دالة المخفِّض هذه نقية، فإن استدعاءها مرة إضافية لا يغيّر السلوك. ولهذا يساعدك استدعاء React لها مرتين على اكتشاف الأخطاء. **لا يلزم أن تكون نقية إلا دوال المكوّن والمهيِّئ والمخفِّض.** أما معالجات الأحداث فلا يلزم أن تكون نقية، لذا لن يستدعي React معالجات أحداثك مرتين أبدًا.

اقرأ [إبقاء المكوّنات نقية](/learn/keeping-components-pure) لتعرف المزيد.
