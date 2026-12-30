---
title: استخراج منطق الحالة إلى reducer
---

<Intro>

قد تصبح الـ components التي تتوزع فيها تحديثات حالة (state) كثيرة على معالجات أحداث (event handler) كثيرة مرهِقة. في هذه الحالات، يمكنك تجميع كل منطق تحديث الحالة خارج الـ component في دالة (function) واحدة تُسمى _reducer._

</Intro>

<YouWillLearn>

- ما هي دالة الـ reducer
- كيف تحوّل `useState` إلى `useReducer`
- متى تستخدم الـ reducer
- كيف تكتب reducer جيدًا

</YouWillLearn>

## جمّع منطق الحالة باستخدام reducer {/*consolidate-state-logic-with-a-reducer*/}

كلما ازدادت الـ components تعقيدًا، أصبح من الأصعب رؤية جميع الطرق المختلفة التي تتحدث بها الحالة (state) داخل الـ component بنظرة واحدة. فمثلًا، يحتفظ الـ component `TaskApp` أدناه بمصفوفة (array) `tasks` في الحالة، ويستخدم ثلاثة معالجات أحداث (event handler) مختلفة لإضافة المهام وإزالتها وتعديلها:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

export default function TaskApp() {
  const [tasks, setTasks] = useState(initialTasks);

  function handleAddTask(text) {
    setTasks([
      ...tasks,
      {
        id: nextId++,
        text: text,
        done: false,
      },
    ]);
  }

  function handleChangeTask(task) {
    setTasks(
      tasks.map((t) => {
        if (t.id === task.id) {
          return task;
        } else {
          return t;
        }
      })
    );
  }

  function handleDeleteTask(taskId) {
    setTasks(tasks.filter((t) => t.id !== taskId));
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask onAddTask={handleAddTask} />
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
  {id: 0, text: 'Visit Kafka Museum', done: true},
  {id: 1, text: 'Watch a puppet show', done: false},
  {id: 2, text: 'Lennon Wall pic', done: false},
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({onAddTask}) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={() => {
          setText('');
          onAddTask(text);
        }}>
        Add
      </button>
    </>
  );
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({tasks, onChangeTask, onDeleteTask}) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <Task task={task} onChange={onChangeTask} onDelete={onDeleteTask} />
        </li>
      ))}
    </ul>
  );
}

function Task({task, onChange, onDelete}) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={(e) => {
            onChange({
              ...task,
              text: e.target.value,
            });
          }}
        />
        <button onClick={() => setIsEditing(false)}>Save</button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>Edit</button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => {
          onChange({
            ...task,
            done: e.target.checked,
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </label>
  );
}
```

```css
button {
  margin: 5px;
}
li {
  list-style-type: none;
}
ul,
li {
  margin: 0;
  padding: 0;
}
```

</Sandpack>

يستدعي كل معالج من معالجاته `setTasks` لتحديث الحالة. ومع نمو هذا الـ component، يزداد منطق الحالة المنثور في أرجائه. ولتقليل هذا التعقيد وإبقاء كل منطقك في مكان واحد سهل الوصول، يمكنك نقل منطق الحالة هذا إلى دالة (function) واحدة خارج الـ component، **تُسمى "reducer".**

الـ reducers طريقة مختلفة للتعامل مع الحالة. يمكنك الانتقال من `useState` إلى `useReducer` في ثلاث خطوات:

1. **انتقل** من ضبط الحالة إلى عمل dispatch للـ actions.
2. **اكتب** دالة reducer.
3. **استخدم** الـ reducer من الـ component.

### الخطوة 1: انتقل من ضبط الحالة إلى عمل dispatch للـ actions {/*step-1-move-from-setting-state-to-dispatching-actions*/}

تحدد معالجات الأحداث (event handler) لديك حاليًا _ما يجب فعله_ عن طريق ضبط الحالة (state):

```js
function handleAddTask(text) {
  setTasks([
    ...tasks,
    {
      id: nextId++,
      text: text,
      done: false,
    },
  ]);
}

function handleChangeTask(task) {
  setTasks(
    tasks.map((t) => {
      if (t.id === task.id) {
        return task;
      } else {
        return t;
      }
    })
  );
}

function handleDeleteTask(taskId) {
  setTasks(tasks.filter((t) => t.id !== taskId));
}
```

أزل كل منطق ضبط الحالة. سيتبقى لديك ثلاثة معالجات أحداث:

- يُستدعى `handleAddTask(text)` عندما يضغط المستخدم "Add".
- يُستدعى `handleChangeTask(task)` عندما يبدّل المستخدم حالة مهمة أو يضغط "Save".
- يُستدعى `handleDeleteTask(taskId)` عندما يضغط المستخدم "Delete".

تختلف إدارة الحالة بالـ reducers قليلًا عن ضبط الحالة مباشرةً. فبدلًا من إخبار React "بما يجب فعله" عن طريق ضبط الحالة، تحدد "ما فعله المستخدم للتو" بعمل dispatch لـ actions من معالجات أحداثك. (سيوجد منطق تحديث الحالة في مكان آخر!) فبدلًا من "ضبط `tasks`" عبر معالج حدث، تعمل dispatch لـ action "أضاف/غيّر/حذف مهمة". وهذا أوضح في التعبير عن نية المستخدم.

```js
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
    task: task,
  });
}

function handleDeleteTask(taskId) {
  dispatch({
    type: 'deleted',
    id: taskId,
  });
}
```

يُسمى الكائن (object) الذي تمرره إلى `dispatch` "action":

```js {3-7}
function handleDeleteTask(taskId) {
  dispatch(
    // "action" object:
    {
      type: 'deleted',
      id: taskId,
    }
  );
}
```

وهو كائن JavaScript عادي. أنت من يقرر ما يوضع فيه، لكن عمومًا يجب أن يحتوي على الحد الأدنى من المعلومات عن _ما حدث_. (ستضيف الدالة `dispatch` نفسها في خطوة لاحقة.)

<Note>

يمكن أن يكون لكائن الـ action أي شكل.

وبحسب العُرف، من الشائع أن تعطيه `type` نصيًا يصف ما حدث، وتمرر أي معلومات إضافية في حقول أخرى. إن `type` خاص بالـ component، لذا في هذا المثال يصلح `'added'` أو `'added_task'`. اختر اسمًا يقول ما حدث!

```js
dispatch({
  // specific to component
  type: 'what_happened',
  // other fields go here
});
```

</Note>

### الخطوة 2: اكتب دالة reducer {/*step-2-write-a-reducer-function*/}

الـ reducer دالة (function) تضع فيها منطق الحالة (state). وهي تأخذ وسيطين (argument)، هما الحالة الحالية وكائن (object) الـ action، وتُرجع الحالة التالية:

```js
function yourReducer(state, action) {
  // return next state for React to set
}
```

سيضبط React الحالة على ما تُرجعه من الـ reducer.

لنقل منطق ضبط الحالة من معالجات الأحداث (event handler) إلى دالة reducer في هذا المثال، ستقوم بما يلي:

1. أعلن الحالة الحالية (`tasks`) كوسيط أول.
2. أعلن كائن `action` كوسيط ثانٍ.
3. أرجع الحالة _التالية_ من الـ reducer (وهي ما سيضبط React الحالة عليه).

وهذا هو كل منطق ضبط الحالة بعد نقله إلى دالة reducer:

```js
function tasksReducer(tasks, action) {
  if (action.type === 'added') {
    return [
      ...tasks,
      {
        id: action.id,
        text: action.text,
        done: false,
      },
    ];
  } else if (action.type === 'changed') {
    return tasks.map((t) => {
      if (t.id === action.task.id) {
        return action.task;
      } else {
        return t;
      }
    });
  } else if (action.type === 'deleted') {
    return tasks.filter((t) => t.id !== action.id);
  } else {
    throw Error('Unknown action: ' + action.type);
  }
}
```

بما أن دالة الـ reducer تأخذ الحالة (`tasks`) كوسيط، يمكنك **إعلانها خارج الـ component.** وهذا يقلل مستوى الإزاحة ويمكن أن يجعل شيفرتك أسهل في القراءة.

<Note>

تستخدم الشيفرة أعلاه عبارات if/else، لكن من العُرف استخدام [عبارات switch](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/switch) داخل الـ reducers. النتيجة واحدة، لكن قد يكون من الأسهل قراءة عبارات switch بنظرة سريعة.

سنستخدمها في بقية هذه الوثائق هكذا:

```js
function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [
        ...tasks,
        {
          id: action.id,
          text: action.text,
          done: false,
        },
      ];
    }
    case 'changed': {
      return tasks.map((t) => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

نوصي بتغليف كل كتلة `case` بالقوسين المعقوفين `{` و`}` حتى لا تتعارض المتغيرات (variable) المصرَّح عنها داخل حالات `case` المختلفة مع بعضها. كما ينبغي عادةً أن تنتهي كل `case` بـ `return`. وإذا نسيت `return`، فستتابع الشيفرة التنفيذ ("تسقط") إلى `case` التالية، مما قد يؤدي إلى أخطاء!

وإذا لم تكن مرتاحًا بعد لعبارات switch، فاستخدام if/else مقبول تمامًا.

</Note>

<DeepDive>

#### لماذا تُسمى الـ reducers بهذا الاسم؟ {/*why-are-reducers-called-this-way*/}

مع أن الـ reducers يمكن أن "تُخفِّض" مقدار الشيفرة داخل الـ component، فإنها في الواقع سُمّيت على اسم العملية [`reduce()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Reduce) التي يمكنك تنفيذها على المصفوفات (array).

تتيح لك العملية `reduce()` أن تأخذ مصفوفة و"تجمّع" منها قيمة واحدة من قيم كثيرة:

```
const arr = [1, 2, 3, 4, 5];
const sum = arr.reduce(
  (result, number) => result + number
); // 1 + 2 + 3 + 4 + 5
```

تُعرف الدالة (function) التي تمررها إلى `reduce` بـ "reducer". وهي تأخذ _النتيجة حتى الآن_ و*العنصر (element) الحالي*، ثم تُرجع _النتيجة التالية._ الـ reducers في React مثال على الفكرة نفسها: فهي تأخذ _الحالة (state) حتى الآن_ و*الـ action*، وتُرجع _الحالة التالية._ وبهذه الطريقة تجمّع الـ actions عبر الزمن في حالة.

بل يمكنك استخدام الدالة `reduce()` مع `initialState` ومصفوفة من `actions` لحساب الحالة النهائية بتمرير دالة الـ reducer إليها:

<Sandpack>

```js src/index.js active
import tasksReducer from './tasksReducer.js';

let initialState = [];
let actions = [
  {type: 'added', id: 1, text: 'Visit Kafka Museum'},
  {type: 'added', id: 2, text: 'Watch a puppet show'},
  {type: 'deleted', id: 1},
  {type: 'added', id: 3, text: 'Lennon Wall pic'},
];

let finalState = actions.reduce(tasksReducer, initialState);

const output = document.getElementById('output');
output.textContent = JSON.stringify(finalState, null, 2);
```

```js src/tasksReducer.js
export default function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [
        ...tasks,
        {
          id: action.id,
          text: action.text,
          done: false,
        },
      ];
    }
    case 'changed': {
      return tasks.map((t) => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```html public/index.html
<pre id="output"></pre>
```

</Sandpack>

على الأرجح لن تحتاج إلى فعل هذا بنفسك، لكنه يشبه ما يفعله React!

</DeepDive>

### الخطوة 3: استخدم الـ reducer من الـ component {/*step-3-use-the-reducer-from-your-component*/}

أخيرًا، تحتاج إلى ربط `tasksReducer` بالـ component. استورد الـ Hook `useReducer` من React:

```js
import { useReducer } from 'react';
```

ثم يمكنك استبدال `useState`:

```js
const [tasks, setTasks] = useState(initialTasks);
```

بـ `useReducer` هكذا:

```js
const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
```

الـ Hook `useReducer` يشبه `useState`: يجب أن تمرر إليه حالة ابتدائية، ويُرجع قيمة حالة (state) وطريقة لضبطها، وهي في هذه الحالة دالة (function) dispatch. لكنه يختلف قليلًا.

يأخذ الـ Hook `useReducer` وسيطين (argument):

1. دالة reducer
2. حالة ابتدائية

ويُرجع:

1. قيمة حالة
2. دالة dispatch (لعمل dispatch لـ actions المستخدم إلى الـ reducer)

الآن أصبح كل شيء موصولًا! هنا صُرِّح عن الـ reducer في أسفل ملف الـ component:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

export default function TaskApp() {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);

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
      task: task,
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId,
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask onAddTask={handleAddTask} />
      <TaskList
        tasks={tasks}
        onChangeTask={handleChangeTask}
        onDeleteTask={handleDeleteTask}
      />
    </>
  );
}

function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [
        ...tasks,
        {
          id: action.id,
          text: action.text,
          done: false,
        },
      ];
    }
    case 'changed': {
      return tasks.map((t) => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

let nextId = 3;
const initialTasks = [
  {id: 0, text: 'Visit Kafka Museum', done: true},
  {id: 1, text: 'Watch a puppet show', done: false},
  {id: 2, text: 'Lennon Wall pic', done: false},
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({onAddTask}) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={() => {
          setText('');
          onAddTask(text);
        }}>
        Add
      </button>
    </>
  );
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({tasks, onChangeTask, onDeleteTask}) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <Task task={task} onChange={onChangeTask} onDelete={onDeleteTask} />
        </li>
      ))}
    </ul>
  );
}

function Task({task, onChange, onDelete}) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={(e) => {
            onChange({
              ...task,
              text: e.target.value,
            });
          }}
        />
        <button onClick={() => setIsEditing(false)}>Save</button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>Edit</button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => {
          onChange({
            ...task,
            done: e.target.checked,
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </label>
  );
}
```

```css
button {
  margin: 5px;
}
li {
  list-style-type: none;
}
ul,
li {
  margin: 0;
  padding: 0;
}
```

</Sandpack>

وإذا أردت، يمكنك حتى نقل الـ reducer إلى ملف آخر:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';
import tasksReducer from './tasksReducer.js';

export default function TaskApp() {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);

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
      task: task,
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId,
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask onAddTask={handleAddTask} />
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
  {id: 0, text: 'Visit Kafka Museum', done: true},
  {id: 1, text: 'Watch a puppet show', done: false},
  {id: 2, text: 'Lennon Wall pic', done: false},
];
```

```js src/tasksReducer.js
export default function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'added': {
      return [
        ...tasks,
        {
          id: action.id,
          text: action.text,
          done: false,
        },
      ];
    }
    case 'changed': {
      return tasks.map((t) => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case 'deleted': {
      return tasks.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({onAddTask}) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={() => {
          setText('');
          onAddTask(text);
        }}>
        Add
      </button>
    </>
  );
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({tasks, onChangeTask, onDeleteTask}) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <Task task={task} onChange={onChangeTask} onDelete={onDeleteTask} />
        </li>
      ))}
    </ul>
  );
}

function Task({task, onChange, onDelete}) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={(e) => {
            onChange({
              ...task,
              text: e.target.value,
            });
          }}
        />
        <button onClick={() => setIsEditing(false)}>Save</button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>Edit</button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => {
          onChange({
            ...task,
            done: e.target.checked,
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </label>
  );
}
```

```css
button {
  margin: 5px;
}
li {
  list-style-type: none;
}
ul,
li {
  margin: 0;
  padding: 0;
}
```

</Sandpack>

قد يكون منطق الـ component أسهل في القراءة عندما تفصل الاهتمامات بهذه الطريقة. الآن تحدد معالجات الأحداث (event handler) فقط _ما حدث_ بعمل dispatch للـ actions، وتحدد دالة الـ reducer _كيف تتحدث الحالة_ استجابةً لها.

## مقارنة `useState` و`useReducer` {/*comparing-usestate-and-usereducer*/}

للـ reducers عيوبها أيضًا! وهذه بعض الطرق للمقارنة بينهما:

- **حجم الشيفرة:** عمومًا، مع `useState` عليك كتابة شيفرة أقل في البداية. ومع `useReducer`، عليك كتابة دالة (function) reducer _وأيضًا_ عمل dispatch للـ actions. لكن `useReducer` يمكن أن يساعد في تقليل الشيفرة إذا كانت معالجات أحداث (event handler) كثيرة تعدّل الحالة (state) بطريقة متشابهة.
- **سهولة القراءة:** `useState` سهل القراءة جدًا عندما تكون تحديثات الحالة بسيطة. وعندما تزداد تعقيدًا، يمكن أن تضخّم شيفرة الـ component وتصعّب تصفحها. في هذه الحالة، يتيح لك `useReducer` أن تفصل بوضوح _كيفية_ منطق التحديث عن _ما حدث_ في معالجات الأحداث.
- **تصحيح الأخطاء:** عندما يكون لديك خطأ مع `useState`، قد يصعب معرفة _أين_ ضُبطت الحالة بشكل خاطئ، و*لماذا*. ومع `useReducer`، يمكنك إضافة سجل في وحدة التحكم (console) داخل الـ reducer لرؤية كل تحديث للحالة، و*سبب* حدوثه (بسبب أي `action`). وإذا كان كل `action` صحيحًا، فستعرف أن الخطأ في منطق الـ reducer نفسه. لكن عليك أن تتتبع شيفرة أكثر مما تتتبعه مع `useState`.
- **الاختبار:** الـ reducer دالة نقية (pure function) لا تعتمد على الـ component. وهذا يعني أنه يمكنك تصديره واختباره بمعزل عن غيره. وعمومًا من الأفضل اختبار الـ components في بيئة أقرب إلى الواقع، لكن في منطق تحديث الحالة المعقد قد يفيد التأكد من أن الـ reducer يُرجع حالة معينة لحالة ابتدائية معينة ولـ action معين.
- **التفضيل الشخصي:** بعض الناس يحبون الـ reducers وبعضهم لا. وهذا لا بأس به، فهو مسألة تفضيل. ويمكنك دائمًا التحويل بين `useState` و`useReducer` ذهابًا وإيابًا: فهما متكافئان!

نوصي باستخدام reducer إذا كنت تواجه كثيرًا أخطاء بسبب تحديثات حالة غير صحيحة في component ما، وتريد أن تجعل شيفرته أكثر تنظيمًا. ولست مضطرًا إلى استخدام الـ reducers لكل شيء: فاجمع بين الطريقتين كما تشاء! بل يمكنك استخدام `useState` و`useReducer` في الـ component نفسه.

## كتابة الـ reducers بشكل جيد {/*writing-reducers-well*/}

ضع هاتين النصيحتين في ذهنك عند كتابة الـ reducers:

- **يجب أن تكون الـ reducers نقية (pure).** مثل [الـ updater functions الخاصة بالحالة (state)](/learn/queueing-a-series-of-state-updates)، تُنفَّذ الـ reducers أثناء الـ render! وتُوضع الـ actions في قائمة الانتظار (queue) إلى حين الـ render التالي. وهذا يعني أن الـ reducers [يجب أن تكون نقية](/learn/keeping-components-pure): فالمدخلات نفسها تعطي دائمًا المخرجات نفسها. ويجب ألا ترسل طلبات (request)، أو تجدول مهلًا زمنية (timeouts)، أو تنفّذ أي side effects (عمليات تؤثر في أشياء خارج الـ component). ويجب أن تحدّث [الكائنات (object)](/learn/updating-objects-in-state) و[المصفوفات (array)](/learn/updating-arrays-in-state) دون تعديل القيمة نفسها (mutation).
- **كل action يصف تفاعلًا واحدًا للمستخدم، حتى لو أدى ذلك إلى تغييرات متعددة في البيانات.** فمثلًا، إذا ضغط مستخدم "Reset" في نموذج فيه خمسة حقول يديرها reducer، فمن الأنسب عمل dispatch لـ action واحد `reset_form` بدلًا من خمسة actions `set_field` منفصلة. وإذا سجّلت كل action في الـ reducer، فيجب أن يكون هذا السجل واضحًا بما يكفي لتعرف منه ما حدث من تفاعلات أو استجابات (response) وترتيب حدوثها. وهذا يساعد في تصحيح الأخطاء!

## كتابة reducers موجزة باستخدام Immer {/*writing-concise-reducers-with-immer*/}

كما هو الحال مع [تحديث الكائنات (object)](/learn/updating-objects-in-state#write-concise-update-logic-with-immer) و[المصفوفات (array)](/learn/updating-arrays-in-state#write-concise-update-logic-with-immer) في الحالة (state) العادية، يمكنك استخدام مكتبة Immer لجعل الـ reducers أكثر إيجازًا. هنا يتيح لك [`useImmerReducer`](https://github.com/immerjs/use-immer#useimmerreducer) تعديل الحالة نفسها (mutate) باستخدام `push` أو الإسناد `arr[i] =`:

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
        done: false,
      });
      break;
    }
    case 'changed': {
      const index = draft.findIndex((t) => t.id === action.task.id);
      draft[index] = action.task;
      break;
    }
    case 'deleted': {
      return draft.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}

export default function TaskApp() {
  const [tasks, dispatch] = useImmerReducer(tasksReducer, initialTasks);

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
      task: task,
    });
  }

  function handleDeleteTask(taskId) {
    dispatch({
      type: 'deleted',
      id: taskId,
    });
  }

  return (
    <>
      <h1>Prague itinerary</h1>
      <AddTask onAddTask={handleAddTask} />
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
  {id: 0, text: 'Visit Kafka Museum', done: true},
  {id: 1, text: 'Watch a puppet show', done: false},
  {id: 2, text: 'Lennon Wall pic', done: false},
];
```

```js src/AddTask.js hidden
import { useState } from 'react';

export default function AddTask({onAddTask}) {
  const [text, setText] = useState('');
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={() => {
          setText('');
          onAddTask(text);
        }}>
        Add
      </button>
    </>
  );
}
```

```js src/TaskList.js hidden
import { useState } from 'react';

export default function TaskList({tasks, onChangeTask, onDeleteTask}) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <Task task={task} onChange={onChangeTask} onDelete={onDeleteTask} />
        </li>
      ))}
    </ul>
  );
}

function Task({task, onChange, onDelete}) {
  const [isEditing, setIsEditing] = useState(false);
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={(e) => {
            onChange({
              ...task,
              text: e.target.value,
            });
          }}
        />
        <button onClick={() => setIsEditing(false)}>Save</button>
      </>
    );
  } else {
    taskContent = (
      <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>Edit</button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => {
          onChange({
            ...task,
            done: e.target.checked,
          });
        }}
      />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </label>
  );
}
```

```css
button {
  margin: 5px;
}
li {
  list-style-type: none;
}
ul,
li {
  margin: 0;
  padding: 0;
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

يجب أن تكون الـ reducers نقية، لذا ينبغي ألا تعدّل الحالة نفسها. لكن Immer يوفر لك كائنًا خاصًا `draft` يمكن تعديل قيمته نفسها بأمان. وفي الخلفية، ينشئ Immer نسخة من حالتك مع التغييرات التي أجريتها على `draft`. ولهذا يمكن للـ reducers التي يديرها `useImmerReducer` أن تعدّل وسيطها (argument) الأول نفسه ولا تحتاج إلى إرجاع الحالة.

<Recap>

- للتحويل من `useState` إلى `useReducer`:
  1. اعمل dispatch للـ actions من معالجات الأحداث (event handler).
  2. اكتب دالة (function) reducer تُرجع الحالة التالية لحالة ولـ action معينين.
  3. استبدل `useState` بـ `useReducer`.
- تتطلب الـ reducers كتابة شيفرة أكثر قليلًا، لكنها تساعد في تصحيح الأخطاء والاختبار.
- يجب أن تكون الـ reducers نقية.
- يصف كل action تفاعلًا واحدًا للمستخدم.
- استخدم Immer إذا أردت كتابة الـ reducers بأسلوب يعدّل الحالة نفسها.

</Recap>

<Challenges>

#### اعمل dispatch للـ actions من معالجات الأحداث {/*dispatch-actions-from-event-handlers*/}

حاليًا، تحتوي معالجات الأحداث (event handler) في `ContactList.js` و`Chat.js` على تعليقات `// TODO`. ولهذا لا تعمل الكتابة في حقل الإدخال، ولا يغيّر النقر على الأزرار المستلم المحدد.

استبدل هذين التعليقين `// TODO` بالشيفرة التي تعمل `dispatch` للـ actions المقابلة. ولمعرفة الشكل المتوقع للـ actions ونوعها، اطّلع على الـ reducer في `messengerReducer.js`. الـ reducer مكتوب بالفعل لذا لن تحتاج إلى تغييره. كل ما عليك هو عمل dispatch للـ actions في `ContactList.js` و`Chat.js`.

<Hint>

الدالة `dispatch` متاحة بالفعل في كل من الـ components لأنها مُرّرت كـ prop. لذا عليك استدعاء `dispatch` مع كائن (object) الـ action المقابل.

للتحقق من شكل كائن الـ action، يمكنك النظر في الـ reducer ومعرفة حقول `action` التي يتوقع رؤيتها. فمثلًا، تبدو الحالة `changed_selection` في الـ reducer هكذا:

```js
case 'changed_selection': {
  return {
    ...state,
    selectedId: action.contactId
  };
}
```

وهذا يعني أن كائن الـ action لديك يجب أن يحتوي على `type: 'changed_selection'`. وترى أيضًا أن `action.contactId` مستخدم، لذا عليك تضمين خاصية (property) `contactId` في الـ action.

</Hint>

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                // TODO: dispatch changed_selection
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          // TODO: dispatch edited_message
          // (Read the input value from e.target.value)
        }}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

<Solution>

من شيفرة الـ reducer، يمكنك استنتاج أن الـ actions يجب أن تبدو هكذا:

```js
// When the user presses "Alice"
dispatch({
  type: 'changed_selection',
  contactId: 1,
});

// When user types "Hello!"
dispatch({
  type: 'edited_message',
  message: 'Hello!',
});
```

وهذا هو المثال بعد تحديثه لعمل dispatch للرسائل المقابلة:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

</Solution>

#### امسح حقل الإدخال عند إرسال رسالة {/*clear-the-input-on-sending-a-message*/}

حاليًا، لا يفعل الضغط على "Send" شيئًا. أضف معالج حدث (event handler) إلى الزر "Send" يقوم بما يلي:

1. يعرض `alert` فيه البريد الإلكتروني للمستلم والرسالة.
2. يمسح حقل إدخال الرسالة.

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js active
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button>Send to {contact.email}</button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

<Solution>

هناك عدة طرق لتنفيذ ذلك في معالج حدث الزر "Send". إحداها أن تعرض تنبيهًا ثم تعمل dispatch لـ action `edited_message` برسالة `message` فارغة:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js active
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'edited_message',
            message: '',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

هذا يعمل ويمسح الحقل عند الضغط على "Send".

لكن، _من منظور المستخدم_، إرسال رسالة إجراء مختلف عن تعديل الحقل. ولتعكس ذلك، يمكنك بدلًا من ذلك إنشاء action _جديد_ اسمه `sent_message`، ومعالجته بشكل منفصل في الـ reducer:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js active
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    case 'sent_message': {
      return {
        ...state,
        message: '',
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js active
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'sent_message',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

السلوك الناتج هو نفسه. لكن تذكّر أن أنواع الـ actions يُستحسن أن تصف "ما فعله المستخدم" بدلًا من "كيف تريد أن تتغير الحالة (state)". وهذا يسهّل إضافة المزيد من الميزات لاحقًا.

مع أي من الحلين، من المهم **ألا** تضع `alert` داخل reducer. يجب أن يكون الـ reducer دالة نقية (pure function)، أي أن يحسب الحالة التالية فقط. ويجب ألا "يفعل" أي شيء، بما في ذلك عرض رسائل للمستخدم. فهذا يجب أن يحدث في معالج الحدث. (ولمساعدتك على اكتشاف أخطاء كهذه، يستدعي React الـ reducers عدة مرات في الـ Strict Mode. ولهذا، إذا وضعت تنبيهًا في reducer، فسيظهر مرتين.)

</Solution>

#### استعد قيم حقول الإدخال عند التبديل بين التبويبات {/*restore-input-values-when-switching-between-tabs*/}

في هذا المثال، يؤدي التبديل بين المستلمين المختلفين دائمًا إلى مسح حقل إدخال النص:

```js
case 'changed_selection': {
  return {
    ...state,
    selectedId: action.contactId,
    message: '' // Clears the input
  };
```

وسبب ذلك أنك لا تريد مشاركة مسودة رسالة واحدة بين عدة مستلمين. لكن سيكون من الأفضل أن "يتذكر" تطبيقك مسودة لكل جهة اتصال على حدة، ويستعيدها عند التبديل بين جهات الاتصال.

مهمتك هي تغيير طريقة بناء الحالة (state) بحيث تتذكر مسودة رسالة منفصلة _لكل جهة اتصال_. ستحتاج إلى إجراء بعض التغييرات على الـ reducer والحالة الابتدائية والـ components.

<Hint>

يمكنك بناء حالتك هكذا:

```js
export const initialState = {
  selectedId: 0,
  messages: {
    0: 'Hello, Taylor', // Draft for contactId = 0
    1: 'Hello, Alice', // Draft for contactId = 1
  },
};
```

يمكن أن تساعدك الصياغة `[key]: value` الخاصة بـ [الخاصية المحسوبة (computed property)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names) في تحديث الكائن (object) `messages`:

```js
{
  ...state.messages,
  [id]: message
}
```

</Hint>

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.message;
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  message: 'Hello',
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
        message: '',
      };
    }
    case 'edited_message': {
      return {
        ...state,
        message: action.message,
      };
    }
    case 'sent_message': {
      return {
        ...state,
        message: '',
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'sent_message',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

<Solution>

ستحتاج إلى تحديث الـ reducer لتخزين مسودة رسالة منفصلة لكل جهة اتصال وتحديثها:

```js
// When the input is edited
case 'edited_message': {
  return {
    // Keep other state like selection
    ...state,
    messages: {
      // Keep messages for other contacts
      ...state.messages,
      // But change the selected contact's message
      [state.selectedId]: action.message
    }
  };
}
```

كما ستحدّث الـ component `Messenger` ليقرأ الرسالة الخاصة بجهة الاتصال المحددة حاليًا:

```js
const message = state.messages[state.selectedId];
```

وهذا هو الحل الكامل:

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.messages[state.selectedId];
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  messages: {
    0: 'Hello, Taylor',
    1: 'Hello, Alice',
    2: 'Hello, Bob',
  },
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
      };
    }
    case 'edited_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: action.message,
        },
      };
    }
    case 'sent_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: '',
        },
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/ContactList.js
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'sent_message',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

والجدير بالذكر أنك لم تحتج إلى تغيير أي من معالجات الأحداث (event handler) لتنفيذ هذا السلوك المختلف. ومن دون reducer، كان سيتعين عليك تغيير كل معالج حدث يحدّث الحالة.

</Solution>

#### نفّذ `useReducer` من الصفر {/*implement-usereducer-from-scratch*/}

في الأمثلة السابقة، استوردت الـ Hook `useReducer` من React. هذه المرة، ستنفّذ _الـ Hook `useReducer` نفسه!_ وهذا هيكل مبدئي لتبدأ منه. لن يتطلب الأمر أكثر من 10 أسطر من الشيفرة.

لاختبار تغييراتك، جرّب الكتابة في حقل الإدخال أو اختر جهة اتصال.

<Hint>

وهذا مخطط أكثر تفصيلًا للتنفيذ:

```js
export function useReducer(reducer, initialState) {
  const [state, setState] = useState(initialState);

  function dispatch(action) {
    // ???
  }

  return [state, dispatch];
}
```

تذكّر أن دالة (function) الـ reducer تأخذ وسيطين (argument)، الحالة الحالية (state) وكائن (object) الـ action، وتُرجع الحالة التالية. فماذا يجب أن يفعل تنفيذ `dispatch` لديك بها؟

</Hint>

<Sandpack>

```js src/App.js
import { useReducer } from './MyReact.js';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.messages[state.selectedId];
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  messages: {
    0: 'Hello, Taylor',
    1: 'Hello, Alice',
    2: 'Hello, Bob',
  },
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
      };
    }
    case 'edited_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: action.message,
        },
      };
    }
    case 'sent_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: '',
        },
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/MyReact.js active
import { useState } from 'react';

export function useReducer(reducer, initialState) {
  const [state, setState] = useState(initialState);

  // ???

  return [state, dispatch];
}
```

```js src/ContactList.js hidden
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js hidden
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'sent_message',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

<Solution>

عمل dispatch لـ action يستدعي الـ reducer بالحالة الحالية والـ action، ويخزّن النتيجة كحالة تالية. وهكذا يبدو ذلك في الشيفرة:

<Sandpack>

```js src/App.js
import { useReducer } from './MyReact.js';
import Chat from './Chat.js';
import ContactList from './ContactList.js';
import { initialState, messengerReducer } from './messengerReducer';

export default function Messenger() {
  const [state, dispatch] = useReducer(messengerReducer, initialState);
  const message = state.messages[state.selectedId];
  const contact = contacts.find((c) => c.id === state.selectedId);
  return (
    <div>
      <ContactList
        contacts={contacts}
        selectedId={state.selectedId}
        dispatch={dispatch}
      />
      <Chat
        key={contact.id}
        message={message}
        contact={contact}
        dispatch={dispatch}
      />
    </div>
  );
}

const contacts = [
  {id: 0, name: 'Taylor', email: 'taylor@mail.com'},
  {id: 1, name: 'Alice', email: 'alice@mail.com'},
  {id: 2, name: 'Bob', email: 'bob@mail.com'},
];
```

```js src/messengerReducer.js
export const initialState = {
  selectedId: 0,
  messages: {
    0: 'Hello, Taylor',
    1: 'Hello, Alice',
    2: 'Hello, Bob',
  },
};

export function messengerReducer(state, action) {
  switch (action.type) {
    case 'changed_selection': {
      return {
        ...state,
        selectedId: action.contactId,
      };
    }
    case 'edited_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: action.message,
        },
      };
    }
    case 'sent_message': {
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.selectedId]: '',
        },
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
```

```js src/MyReact.js active
import { useState } from 'react';

export function useReducer(reducer, initialState) {
  const [state, setState] = useState(initialState);

  function dispatch(action) {
    const nextState = reducer(state, action);
    setState(nextState);
  }

  return [state, dispatch];
}
```

```js src/ContactList.js hidden
export default function ContactList({contacts, selectedId, dispatch}) {
  return (
    <section className="contact-list">
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <button
              onClick={() => {
                dispatch({
                  type: 'changed_selection',
                  contactId: contact.id,
                });
              }}>
              {selectedId === contact.id ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```js src/Chat.js hidden
import { useState } from 'react';

export default function Chat({contact, message, dispatch}) {
  return (
    <section className="chat">
      <textarea
        value={message}
        placeholder={'Chat to ' + contact.name}
        onChange={(e) => {
          dispatch({
            type: 'edited_message',
            message: e.target.value,
          });
        }}
      />
      <br />
      <button
        onClick={() => {
          alert(`Sending "${message}" to ${contact.email}`);
          dispatch({
            type: 'sent_message',
          });
        }}>
        Send to {contact.email}
      </button>
    </section>
  );
}
```

```css
.chat,
.contact-list {
  float: left;
  margin-bottom: 20px;
}
ul,
li {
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

مع أن ذلك لا يهم في معظم الحالات، فإن تنفيذًا أدق قليلًا يبدو هكذا:

```js
function dispatch(action) {
  setState((s) => reducer(s, action));
}
```

وسبب ذلك أن الـ actions عند عمل dispatch لها تُوضع في قائمة الانتظار (queue) إلى حين الـ render التالي، [على غرار الـ updater functions.](/learn/queueing-a-series-of-state-updates)

</Solution>

</Challenges>
