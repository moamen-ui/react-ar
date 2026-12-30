---
title: useContext
---

<Intro>

الـ Hook `useContext` في React يتيح لك قراءة [الـ context](/learn/passing-data-deeply-with-context) وعمل subscribe له من داخل الـ component.

```js
const value = useContext(SomeContext)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useContext(SomeContext)` {/*usecontext*/}

استدعِ `useContext` في المستوى الأعلى من الـ component لقراءة [الـ context](/learn/passing-data-deeply-with-context) وعمل subscribe له.

```js
import { useContext } from 'react';

function MyComponent() {
  const theme = useContext(ThemeContext);
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `SomeContext`: الـ context الذي أنشأته سابقًا باستخدام [`createContext`](/reference/react/createContext). الـ context نفسه لا يحتفظ بالمعلومات، بل يمثّل نوع المعلومات التي يمكنك توفيرها أو قراءتها من الـ components.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useContext` قيمة الـ context للـ component المستدعي. وتُحدَّد على أنها `value` الممرَّرة إلى أقرب `SomeContext` فوق الـ component المستدعي في الشجرة (tree). وإذا لم يوجد provider كهذا، فستكون القيمة المُرجعة هي `defaultValue` التي مرّرتها إلى [`createContext`](/reference/react/createContext) لذلك الـ context. والقيمة المُرجعة محدَّثة دائمًا. ويعمل React re-render تلقائيًا للـ components التي تقرأ أي context إذا تغيّر.

#### محاذير {/*caveats*/}

* لا يتأثر استدعاء `useContext()` في component بالـ providers التي يُرجعها *الـ component نفسه*. يجب أن يكون `<Context>` المقابل **_فوق_** الـ component الذي يستدعي `useContext()`.
* يعمل React **re-render تلقائيًا** لكل الـ children التي تستخدم context معينًا، بدءًا من الـ provider الذي يتلقى `value` مختلفة. وتُقارن القيمة السابقة بالتالية باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). وتخطّي الـ re-render باستخدام [`memo`](/reference/react/memo) لا يمنع الـ children من استقبال قيم الـ context الجديدة.
* إذا كانت أداة البناء لديك تنتج modules مكرّرة في المخرجات (وقد يحدث ذلك مع الروابط الرمزية symlinks)، فقد يؤدي هذا إلى تعطيل الـ context. فتمرير شيء عبر الـ context لا يعمل إلا إذا كان `SomeContext` الذي تستخدمه لتوفير الـ context و`SomeContext` الذي تستخدمه لقراءته **_الكائن (object) نفسه تمامًا_**، بحسب المقارنة `===`.

---

## الاستخدام {/*usage*/}


### تمرير البيانات إلى عمق الشجرة {/*passing-data-deeply-into-the-tree*/}

استدعِ `useContext` في المستوى الأعلى من الـ component لقراءة [الـ context](/learn/passing-data-deeply-with-context) وعمل subscribe له.

```js [[2, 4, "theme"], [1, 4, "ThemeContext"]]
import { useContext } from 'react';

function Button() {
  const theme = useContext(ThemeContext);
  // ...
```

يُرجع `useContext` <CodeStep step={2}>قيمة الـ context</CodeStep> الخاصة بـ<CodeStep step={1}>context</CodeStep> الذي مرّرته. ولتحديد قيمة الـ context، يبحث React في شجرة الـ components (tree) ويجد **أقرب context provider فوق الـ component** لذلك الـ context تحديدًا.

ولتمرير الـ context إلى `Button`، غلّفه هو أو أحد الـ components الآباء (parent) بالـ context provider المناسب:

```js [[1, 3, "ThemeContext"], [2, 3, "\\"dark\\""], [1, 5, "ThemeContext"]]
function MyPage() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  );
}

function Form() {
  // ... renders buttons inside ...
}
```

لا يهم كم طبقة من الـ components تفصل بين الـ provider و`Button`. فعندما يستدعي `Button` *في أي مكان* داخل `Form` الدالة `useContext(ThemeContext)`، سيستقبل `"dark"` قيمةً له.

<Pitfall>

يبحث `useContext()` دائمًا عن أقرب provider *فوق* الـ component الذي يستدعيه. فهو يبحث إلى الأعلى و**لا** يعتدّ بالـ providers الموجودة في الـ component الذي تستدعي منه `useContext()`.

</Pitfall>

<Sandpack>

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className}>
      {children}
    </button>
  );
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

---

### تحديث البيانات الممرَّرة عبر الـ context {/*updating-data-passed-via-context*/}

غالبًا ستريد أن يتغيّر الـ context بمرور الوقت. ولتحديث الـ context، اجمعه مع [الحالة (state)](/reference/react/useState). عرّف متغير حالة (state variable) في الـ component الأب (parent)، ومرّر الحالة الحالية إلى الـ provider بوصفها <CodeStep step={2}>قيمة الـ context</CodeStep>.

```js {2} [[1, 4, "ThemeContext"], [2, 4, "theme"], [1, 11, "ThemeContext"]]
function MyPage() {
  const [theme, setTheme] = useState('dark');
  return (
    <ThemeContext value={theme}>
      <Form />
      <Button onClick={() => {
        setTheme('light');
      }}>
        Switch to light theme
      </Button>
    </ThemeContext>
  );
}
```

الآن سيستقبل أي `Button` داخل الـ provider قيمة `theme` الحالية. وإذا استدعيت `setTheme` لتحديث قيمة `theme` التي تمرّرها إلى الـ provider، فسيحدث re-render لكل الـ components `Button` بالقيمة الجديدة `'light'`.

<Recipes titleText="أمثلة على تحديث الـ context" titleId="examples-basic">

#### تحديث قيمة عبر الـ context {/*updating-a-value-via-context*/}

في هذا المثال، يحتفظ الـ component `MyApp` بمتغير حالة (state variable) يُمرَّر بعد ذلك إلى الـ provider الخاص بـ `ThemeContext`. وتحديد خانة "Dark mode" يحدّث الحالة. وتغيير القيمة الموفَّرة يؤدي إلى re-render لكل الـ components التي تستخدم ذلك الـ context.

<Sandpack>

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <ThemeContext value={theme}>
      <Form />
      <label>
        <input
          type="checkbox"
          checked={theme === 'dark'}
          onChange={(e) => {
            setTheme(e.target.checked ? 'dark' : 'light')
          }}
        />
        Use dark mode
      </label>
    </ThemeContext>
  )
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className}>
      {children}
    </button>
  );
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

لاحظ أن `value="dark"` تمرّر السلسلة النصية (string) `"dark"`، بينما `value={theme}` تمرّر قيمة المتغير (variable) `theme` في JavaScript باستخدام [الأقواس المعقوصة في JSX.](/learn/javascript-in-jsx-with-curly-braces) كما تتيح لك الأقواس المعقوصة تمرير قيم context ليست سلاسل نصية.

<Solution />

#### تحديث كائن عبر الـ context {/*updating-an-object-via-context*/}

في هذا المثال، يوجد متغير حالة (state variable) `currentUser` يحتفظ بكائن (object). تجمع `{ currentUser, setCurrentUser }` في كائن واحد وتمرّره عبر الـ context داخل `value={}`. وهذا يتيح لأي component في الأسفل، مثل `LoginButton`، قراءة `currentUser` و`setCurrentUser` معًا، ثم استدعاء `setCurrentUser` عند الحاجة.

<Sandpack>

```js
import { createContext, useContext, useState } from 'react';

const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <CurrentUserContext
      value={{
        currentUser,
        setCurrentUser
      }}
    >
      <Form />
    </CurrentUserContext>
  );
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <LoginButton />
    </Panel>
  );
}

function LoginButton() {
  const {
    currentUser,
    setCurrentUser
  } = useContext(CurrentUserContext);

  if (currentUser !== null) {
    return <p>You logged in as {currentUser.name}.</p>;
  }

  return (
    <Button onClick={() => {
      setCurrentUser({ name: 'Advika' })
    }}>Log in as Advika</Button>
  );
}

function Panel({ title, children }) {
  return (
    <section className="panel">
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children, onClick }) {
  return (
    <button className="button" onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}

.button {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}
```

</Sandpack>

<Solution />

#### contexts متعددة {/*multiple-contexts*/}

في هذا المثال، يوجد اثنان من الـ contexts المستقلة. يوفّر `ThemeContext` السمة الحالية، وهي سلسلة نصية (string)، بينما يحتفظ `CurrentUserContext` بالكائن (object) الذي يمثّل المستخدم الحالي.

<Sandpack>

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);
const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <ThemeContext value={theme}>
      <CurrentUserContext
        value={{
          currentUser,
          setCurrentUser
        }}
      >
        <WelcomePanel />
        <label>
          <input
            type="checkbox"
            checked={theme === 'dark'}
            onChange={(e) => {
              setTheme(e.target.checked ? 'dark' : 'light')
            }}
          />
          Use dark mode
        </label>
      </CurrentUserContext>
    </ThemeContext>
  )
}

function WelcomePanel({ children }) {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <Panel title="Welcome">
      {currentUser !== null ?
        <Greeting /> :
        <LoginForm />
      }
    </Panel>
  );
}

function Greeting() {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <p>You logged in as {currentUser.name}.</p>
  )
}

function LoginForm() {
  const {setCurrentUser} = useContext(CurrentUserContext);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const canLogin = firstName.trim() !== '' && lastName.trim() !== '';
  return (
    <>
      <label>
        First name{': '}
        <input
          required
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Last name{': '}
        <input
        required
          value={lastName}
          onChange={e => setLastName(e.target.value)}
        />
      </label>
      <Button
        disabled={!canLogin}
        onClick={() => {
          setCurrentUser({
            name: firstName + ' ' + lastName
          });
        }}
      >
        Log in
      </Button>
      {!canLogin && <i>Fill in both fields.</i>}
    </>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children, disabled, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

<Solution />

#### استخراج الـ providers إلى component {/*extracting-providers-to-a-component*/}

مع نمو تطبيقك، من المتوقع أن يتكوّن لديك "هرم" من الـ contexts قرب جذر التطبيق. ولا ضير في ذلك. لكن إذا لم يعجبك التداخل من الناحية الجمالية، فيمكنك استخراج الـ providers إلى component واحد. في هذا المثال، يُخفي `MyProviders` "التمديدات" ويعمل render للـ children الممرَّرة إليه داخل الـ providers اللازمة. لاحظ أن حالة (state) `theme` و`setTheme` مطلوبة في `MyApp` نفسه، لذا يظل `MyApp` هو المالك لهذا الجزء من الحالة.

<Sandpack>

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);
const CurrentUserContext = createContext(null);

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <MyProviders theme={theme} setTheme={setTheme}>
      <WelcomePanel />
      <label>
        <input
          type="checkbox"
          checked={theme === 'dark'}
          onChange={(e) => {
            setTheme(e.target.checked ? 'dark' : 'light')
          }}
        />
        Use dark mode
      </label>
    </MyProviders>
  );
}

function MyProviders({ children, theme, setTheme }) {
  const [currentUser, setCurrentUser] = useState(null);
  return (
    <ThemeContext value={theme}>
      <CurrentUserContext
        value={{
          currentUser,
          setCurrentUser
        }}
      >
        {children}
      </CurrentUserContext>
    </ThemeContext>
  );
}

function WelcomePanel({ children }) {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <Panel title="Welcome">
      {currentUser !== null ?
        <Greeting /> :
        <LoginForm />
      }
    </Panel>
  );
}

function Greeting() {
  const {currentUser} = useContext(CurrentUserContext);
  return (
    <p>You logged in as {currentUser.name}.</p>
  )
}

function LoginForm() {
  const {setCurrentUser} = useContext(CurrentUserContext);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const canLogin = firstName !== '' && lastName !== '';
  return (
    <>
      <label>
        First name{': '}
        <input
          required
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
        />
      </label>
      <label>
        Last name{': '}
        <input
        required
          value={lastName}
          onChange={e => setLastName(e.target.value)}
        />
      </label>
      <Button
        disabled={!canLogin}
        onClick={() => {
          setCurrentUser({
            name: firstName + ' ' + lastName
          });
        }}
      >
        Log in
      </Button>
      {!canLogin && <i>Fill in both fields.</i>}
    </>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children, disabled, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

```css
label {
  display: block;
}

.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

<Solution />

#### التوسّع باستخدام الـ context والـ reducer {/*scaling-up-with-context-and-a-reducer*/}

في التطبيقات الأكبر، من الشائع الجمع بين الـ context و[الـ reducer](/reference/react/useReducer) لإخراج المنطق المتعلق بحالة (state) ما من الـ components. في هذا المثال، كل "الربط" مخبّأ في `TasksContext.js`، الذي يحتوي على reducer وعلى اثنين من الـ contexts المنفصلة.

اقرأ [شرحًا مفصّلًا](/learn/scaling-up-with-reducer-and-context) لهذا المثال.

<Sandpack>

```js src/App.js
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';
import { TasksProvider } from './TasksContext.js';

export default function TaskApp() {
  return (
    <TasksProvider>
      <h1>Day off in Kyoto</h1>
      <AddTask />
      <TaskList />
    </TasksProvider>
  );
}
```

```js src/TasksContext.js
import { createContext, useContext, useReducer } from 'react';

const TasksContext = createContext(null);

const TasksDispatchContext = createContext(null);

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(
    tasksReducer,
    initialTasks
  );

  return (
    <TasksContext value={tasks}>
      <TasksDispatchContext value={dispatch}>
        {children}
      </TasksDispatchContext>
    </TasksContext>
  );
}

export function useTasks() {
  return useContext(TasksContext);
}

export function useTasksDispatch() {
  return useContext(TasksDispatchContext);
}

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

const initialTasks = [
  { id: 0, text: 'Philosopher’s Path', done: true },
  { id: 1, text: 'Visit the temple', done: false },
  { id: 2, text: 'Drink matcha', done: false }
];
```

```js src/AddTask.js
import { useState } from 'react';
import { useTasksDispatch } from './TasksContext.js';

export default function AddTask() {
  const [text, setText] = useState('');
  const dispatch = useTasksDispatch();
  return (
    <>
      <input
        placeholder="Add task"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button onClick={() => {
        setText('');
        dispatch({
          type: 'added',
          id: nextId++,
          text: text,
        });
      }}>Add</button>
    </>
  );
}

let nextId = 3;
```

```js src/TaskList.js
import { useState } from 'react';
import { useTasks, useTasksDispatch } from './TasksContext.js';

export default function TaskList() {
  const tasks = useTasks();
  return (
    <ul>
      {tasks.map(task => (
        <li key={task.id}>
          <Task task={task} />
        </li>
      ))}
    </ul>
  );
}

function Task({ task }) {
  const [isEditing, setIsEditing] = useState(false);
  const dispatch = useTasksDispatch();
  let taskContent;
  if (isEditing) {
    taskContent = (
      <>
        <input
          value={task.text}
          onChange={e => {
            dispatch({
              type: 'changed',
              task: {
                ...task,
                text: e.target.value
              }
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
          dispatch({
            type: 'changed',
            task: {
              ...task,
              done: e.target.checked
            }
          });
        }}
      />
      {taskContent}
      <button onClick={() => {
        dispatch({
          type: 'deleted',
          id: task.id
        });
      }}>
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

</Recipes>

---

### تحديد قيمة افتراضية احتياطية {/*specifying-a-fallback-default-value*/}

إذا لم يجد React أي provider لذلك <CodeStep step={1}>الـ context</CodeStep> تحديدًا في شجرة (tree) الآباء (parent)، فستساوي قيمة الـ context التي يُرجعها `useContext()` <CodeStep step={3}>القيمة الافتراضية</CodeStep> التي حدّدتها عند [إنشاء ذلك الـ context](/reference/react/createContext):

```js [[1, 1, "ThemeContext"], [3, 1, "null"]]
const ThemeContext = createContext(null);
```

القيمة الافتراضية **لا تتغيّر أبدًا**. وإذا أردت تحديث الـ context، فاستخدمه مع الحالة (state) كما [شُرح أعلاه.](#updating-data-passed-via-context)

غالبًا، بدلًا من `null`، توجد قيمة أكثر معنى يمكنك استخدامها قيمةً افتراضية، مثل:

```js [[1, 1, "ThemeContext"], [3, 1, "light"]]
const ThemeContext = createContext('light');
```

وبهذه الطريقة، إذا عملت render لـ component عن طريق الخطأ دون provider مقابل، فلن يتعطّل. كما يساعد ذلك الـ components على العمل جيدًا في بيئة الاختبار دون إعداد عدد كبير من الـ providers في الاختبارات.

في المثال التالي، يكون زر "Toggle theme" فاتحًا دائمًا لأنه **خارج أي provider لـ context السمة**، ولأن القيمة الافتراضية لسمة الـ context هي `'light'`. جرّب تعديل السمة الافتراضية لتصبح `'dark'`.

<Sandpack>

```js
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');

export default function MyApp() {
  const [theme, setTheme] = useState('light');
  return (
    <>
      <ThemeContext value={theme}>
        <Form />
      </ThemeContext>
      <Button onClick={() => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
      }}>
        Toggle theme
      </Button>
    </>
  )
}

function Form({ children }) {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children, onClick }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
  margin-bottom: 10px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

---

### تجاوز الـ context لجزء من الشجرة {/*overriding-context-for-a-part-of-the-tree*/}

يمكنك تجاوز الـ context لجزء من الشجرة (tree) بتغليف ذلك الجزء بـ provider ذي قيمة مختلفة.

```js {3,5}
<ThemeContext value="dark">
  ...
  <ThemeContext value="light">
    <Footer />
  </ThemeContext>
  ...
</ThemeContext>
```

يمكنك وضع الـ providers بعضها داخل بعض وتجاوزها بقدر ما تحتاج.

<Recipes titleText="أمثلة على تجاوز الـ context">

#### تجاوز السمة {/*overriding-a-theme*/}

هنا، يستقبل الزر *داخل* `Footer` قيمة context مختلفة (`"light"`) عن الأزرار خارجه (`"dark"`).

<Sandpack>

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
      <ThemeContext value="light">
        <Footer />
      </ThemeContext>
    </Panel>
  );
}

function Footer() {
  return (
    <footer>
      <Button>Settings</Button>
    </footer>
  );
}

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      {title && <h1>{title}</h1>}
      {children}
    </section>
  )
}

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className}>
      {children}
    </button>
  );
}
```

```css
footer {
  margin-top: 20px;
  border-top: 1px solid #aaa;
}

.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

<Solution />

#### عناوين متداخلة تلقائيًا {/*automatically-nested-headings*/}

يمكنك "تجميع" المعلومات عند وضع الـ context providers بعضها داخل بعض. في هذا المثال، يتتبّع الـ component `Section` الـ `LevelContext` الذي يحدّد عمق تداخل الأقسام. فهو يقرأ `LevelContext` من القسم الأب (parent)، ويوفّر للـ children الخاصة به رقم `LevelContext` بعد زيادته بواحد. ونتيجة لذلك، يستطيع الـ component `Heading` أن يقرر تلقائيًا أي وسم من `<h1>` و`<h2>` و`<h3>` وهكذا يستخدم، بحسب عدد الـ components `Section` المتداخل (nested) بداخلها.

اقرأ [شرحًا مفصّلًا](/learn/passing-data-deeply-with-context) لهذا المثال.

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

<Solution />

</Recipes>

---

### تحسين عمليات الـ re-render عند تمرير الكائنات والدوال {/*optimizing-re-renders-when-passing-objects-and-functions*/}

يمكنك تمرير أي قيم عبر الـ context، بما فيها الكائنات (object) والدوال (function).

```js [[2, 10, "{ currentUser, login }"]]
function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);

  function login(response) {
    storeCredentials(response.credentials);
    setCurrentUser(response.user);
  }

  return (
    <AuthContext value={{ currentUser, login }}>
      <Page />
    </AuthContext>
  );
}
```

هنا، <CodeStep step={2}>قيمة الـ context</CodeStep> كائن JavaScript له خاصيتان (property)، إحداهما دالة. وكلما حدث re-render لـ `MyApp` (مثلًا عند تحديث المسار)، سيكون هذا كائنًا *مختلفًا* يشير إلى دالة *مختلفة*، ولذلك سيضطر React أيضًا إلى عمل re-render لكل الـ components العميقة في الشجرة (tree) التي تستدعي `useContext(AuthContext)`.

في التطبيقات الصغيرة، لا يمثّل ذلك مشكلة. لكن لا حاجة لعمل re-render لها إذا لم تتغير البيانات الأساسية، مثل `currentUser`. ولمساعدة React على الاستفادة من ذلك، يمكنك تغليف الدالة `login` بـ[`useCallback`](/reference/react/useCallback) وتغليف إنشاء الكائن بـ[`useMemo`](/reference/react/useMemo). وهذا تحسين للأداء:

```js {6,9,11,14,17}
import { useCallback, useMemo } from 'react';

function MyApp() {
  const [currentUser, setCurrentUser] = useState(null);

  const login = useCallback((response) => {
    storeCredentials(response.credentials);
    setCurrentUser(response.user);
  }, []);

  const contextValue = useMemo(() => ({
    currentUser,
    login
  }), [currentUser, login]);

  return (
    <AuthContext value={contextValue}>
      <Page />
    </AuthContext>
  );
}
```

ونتيجة لهذا التغيير، حتى لو احتاج `MyApp` إلى عمل re-render، فلن تحتاج الـ components التي تستدعي `useContext(AuthContext)` إلى عمل re-render ما لم يتغيّر `currentUser`.

اقرأ المزيد عن [`useMemo`](/reference/react/useMemo#skipping-re-rendering-of-components) و[`useCallback`.](/reference/react/useCallback#skipping-re-rendering-of-components)

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ component لا يرى القيمة من الـ provider {/*my-component-doesnt-see-the-value-from-my-provider*/}

يحدث ذلك لعدة أسباب شائعة:

1. أنت تعمل render لـ `<SomeContext>` في الـ component نفسه (أو أسفله) الذي تستدعي فيه `useContext()`. انقل `<SomeContext>` إلى *ما فوق* الـ component الذي يستدعي `useContext()` *وخارجه*.
2. ربما نسيت تغليف الـ component بـ`<SomeContext>`، أو وضعته في جزء مختلف من الشجرة (tree) عمّا تظن. تحقق من صحة التسلسل الهرمي باستخدام [React DevTools.](/learn/react-developer-tools)
3. ربما تواجه مشكلة بناء في أدواتك تجعل `SomeContext` كما يراه الـ component الموفِّر و`SomeContext` كما يراه الـ component القارئ كائنين (object) مختلفين. وقد يحدث ذلك إذا كنت تستخدم الروابط الرمزية (symlinks) مثلًا. يمكنك التحقق من ذلك بإسنادهما إلى متغيرات عامة مثل `window.SomeContext1` و`window.SomeContext2` ثم فحص ما إذا كانت `window.SomeContext1 === window.SomeContext2` في وحدة التحكم (console). وإذا لم يكونا متطابقين، فأصلح المشكلة على مستوى أداة البناء.

### أحصل دائمًا على `undefined` من الـ context مع أن القيمة الافتراضية مختلفة {/*i-am-always-getting-undefined-from-my-context-although-the-default-value-is-different*/}

ربما يوجد في الشجرة (tree) provider بلا `value`:

```js {1,2}
// 🚩 Doesn't work: no value prop
<ThemeContext>
   <Button />
</ThemeContext>
```

إذا نسيت تحديد `value`، فهذا كتمرير `value={undefined}`.

وربما استخدمت اسم prop مختلفًا عن طريق الخطأ:

```js {1,2}
// 🚩 Doesn't work: prop should be called "value"
<ThemeContext theme={theme}>
   <Button />
</ThemeContext>
```

في كلتا الحالتين ينبغي أن ترى تحذيرًا من React في وحدة التحكم (console). ولإصلاحهما، سمِّ الـ prop `value`:

```js {1,2}
// ✅ Passing the value prop
<ThemeContext value={theme}>
   <Button />
</ThemeContext>
```

لاحظ أن [القيمة الافتراضية من استدعاء `createContext(defaultValue)`](#specifying-a-fallback-default-value) لا تُستخدم إلا **إذا لم يوجد provider مطابق في الأعلى على الإطلاق.** فإذا وُجد الـ component `<SomeContext value={undefined}>` في مكان ما من شجرة الآباء (parent)، فإن الـ component الذي يستدعي `useContext(SomeContext)` *سيستقبل* `undefined` قيمةً للـ context.
