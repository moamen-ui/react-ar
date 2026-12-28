---
title: إدارة الحالة
---

<Intro>

مع نمو تطبيقك، يفيدك أن تكون أكثر تأنيًا في كيفية تنظيم حالتك (state) وكيفية تدفق البيانات بين مكوّناتك (components). فالحالة الزائدة أو المكررة مصدر شائع للأخطاء. في هذا الفصل، ستتعلم كيفية بناء حالتك جيدًا، وكيفية إبقاء منطق تحديث الحالة سهل الصيانة، وكيفية مشاركة الحالة بين مكوّنات متباعدة.

</Intro>

<YouWillLearn isChapter={true}>

* [كيفية التفكير في تغييرات واجهة المستخدم على أنها تغييرات في الحالة](/learn/reacting-to-input-with-state)
* [كيفية بناء الحالة جيدًا](/learn/choosing-the-state-structure)
* [كيفية "رفع الحالة للأعلى" لمشاركتها بين المكوّنات](/learn/sharing-state-between-components)
* [كيفية التحكم في الحفاظ على الحالة أو إعادة ضبطها](/learn/preserving-and-resetting-state)
* [كيفية تجميع منطق الحالة المعقد في دالة](/learn/extracting-state-logic-into-a-reducer)
* [كيفية تمرير المعلومات دون "تمرير الخصائص عبر المستويات" (prop drilling)](/learn/passing-data-deeply-with-context)
* [كيفية توسيع إدارة الحالة مع نمو تطبيقك](/learn/scaling-up-with-reducer-and-context)

</YouWillLearn>

## الاستجابة للمدخلات باستخدام الحالة {/*reacting-to-input-with-state*/}

مع React، لن تعدّل واجهة المستخدم من الشيفرة مباشرةً. فلن تكتب مثلًا أوامر مثل "عطّل الزر" و"فعّل الزر" و"أظهر رسالة النجاح" وما إلى ذلك. بل ستصف الواجهة التي تريد رؤيتها للحالات المرئية المختلفة لمكوّنك ("الحالة الأولية"، "حالة الكتابة"، "حالة النجاح")، ثم تطلق تغييرات الحالة استجابةً لمدخلات المستخدم. وهذا يشبه طريقة تفكير المصممين في واجهة المستخدم.

إليك نموذج اختبار قصير مبني باستخدام React. لاحظ كيف يستخدم متغير الحالة `status` لتحديد ما إذا كان سيفعّل زر الإرسال أو يعطّله، وما إذا كان سيُظهر رسالة النجاح بدلًا منه.

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('typing');

  if (status === 'success') {
    return <h1>That's right!</h1>
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    try {
      await submitForm(answer);
      setStatus('success');
    } catch (err) {
      setStatus('typing');
      setError(err);
    }
  }

  function handleTextareaChange(e) {
    setAnswer(e.target.value);
  }

  return (
    <>
      <h2>City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={answer}
          onChange={handleTextareaChange}
          disabled={status === 'submitting'}
        />
        <br />
        <button disabled={
          answer.length === 0 ||
          status === 'submitting'
        }>
          Submit
        </button>
        {error !== null &&
          <p className="Error">
            {error.message}
          </p>
        }
      </form>
    </>
  );
}

function submitForm(answer) {
  // Pretend it's hitting the network.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let shouldError = answer.toLowerCase() !== 'lima'
      if (shouldError) {
        reject(new Error('Good guess but a wrong answer. Try again!'));
      } else {
        resolve();
      }
    }, 1500);
  });
}
```

```css
.Error { color: red; }
```

</Sandpack>

<LearnMore path="/learn/reacting-to-input-with-state">

اقرأ **[الاستجابة للمدخلات باستخدام الحالة](/learn/reacting-to-input-with-state)** لتتعلم كيفية التعامل مع التفاعلات بعقلية قائمة على الحالة.

</LearnMore>

## اختيار بنية الحالة {/*choosing-the-state-structure*/}

قد يصنع حسن بناء الحالة الفرق بين مكوّن يسهل تعديله وتصحيح أخطائه، ومكوّن يظل مصدرًا دائمًا للأخطاء. وأهم مبدأ هو ألا تحتوي الحالة على معلومات زائدة أو مكررة. فإذا كانت هناك حالة غير ضرورية، فمن السهل أن تنسى تحديثها وتتسبب في أخطاء!

على سبيل المثال، يحتوي هذا النموذج على متغير حالة **زائد** هو `fullName`:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fullName, setFullName] = useState('');

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
    setFullName(e.target.value + ' ' + lastName);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
    setFullName(firstName + ' ' + e.target.value);
  }

  return (
    <>
      <h2>Let’s check you in</h2>
      <label>
        First name:{' '}
        <input
          value={firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:{' '}
        <input
          value={lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <p>
        Your ticket will be issued to: <b>{fullName}</b>
      </p>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 5px; }
```

</Sandpack>

يمكنك إزالته وتبسيط الشيفرة بحساب `fullName` أثناء تصيير المكوّن:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const fullName = firstName + ' ' + lastName;

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
  }

  return (
    <>
      <h2>Let’s check you in</h2>
      <label>
        First name:{' '}
        <input
          value={firstName}
          onChange={handleFirstNameChange}
        />
      </label>
      <label>
        Last name:{' '}
        <input
          value={lastName}
          onChange={handleLastNameChange}
        />
      </label>
      <p>
        Your ticket will be issued to: <b>{fullName}</b>
      </p>
    </>
  );
}
```

```css
label { display: block; margin-bottom: 5px; }
```

</Sandpack>

قد يبدو هذا تغييرًا صغيرًا، لكن كثيرًا من الأخطاء في تطبيقات React تُصلَح بهذه الطريقة.

<LearnMore path="/learn/choosing-the-state-structure">

اقرأ **[اختيار بنية الحالة](/learn/choosing-the-state-structure)** لتتعلم كيفية تصميم شكل الحالة لتجنب الأخطاء.

</LearnMore>

## مشاركة الحالة بين المكوّنات {/*sharing-state-between-components*/}

أحيانًا، تريد أن تتغير حالة مكوّنين معًا دائمًا. لفعل ذلك، أزل الحالة من كليهما، وانقلها إلى أقرب أب مشترك لهما، ثم مررها إليهما عبر الخصائص (props). يُعرف هذا باسم "رفع الحالة للأعلى" (lifting state up)، وهو من أكثر الأشياء التي ستفعلها شيوعًا عند كتابة شيفرة React.

في هذا المثال، ينبغي أن تكون لوحة واحدة فقط نشطة في كل مرة. لتحقيق ذلك، بدلًا من إبقاء حالة التنشيط داخل كل لوحة على حدة، يحتفظ المكوّن الأب بالحالة ويحدد خصائص أبنائه.

<Sandpack>

```js
import { useState } from 'react';

export default function Accordion() {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <>
      <h2>Almaty, Kazakhstan</h2>
      <Panel
        title="About"
        isActive={activeIndex === 0}
        onShow={() => setActiveIndex(0)}
      >
        With a population of about 2 million, Almaty is Kazakhstan's largest city. From 1929 to 1997, it was its capital city.
      </Panel>
      <Panel
        title="Etymology"
        isActive={activeIndex === 1}
        onShow={() => setActiveIndex(1)}
      >
        The name comes from <span lang="kk-KZ">алма</span>, the Kazakh word for "apple" and is often translated as "full of apples". In fact, the region surrounding Almaty is thought to be the ancestral home of the apple, and the wild <i lang="la">Malus sieversii</i> is considered a likely candidate for the ancestor of the modern domestic apple.
      </Panel>
    </>
  );
}

function Panel({
  title,
  children,
  isActive,
  onShow
}) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {isActive ? (
        <p>{children}</p>
      ) : (
        <button onClick={onShow}>
          Show
        </button>
      )}
    </section>
  );
}
```

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

</Sandpack>

<LearnMore path="/learn/sharing-state-between-components">

اقرأ **[مشاركة الحالة بين المكوّنات](/learn/sharing-state-between-components)** لتتعلم كيفية رفع الحالة للأعلى وإبقاء المكوّنات متزامنة.

</LearnMore>

## الحفاظ على الحالة وإعادة ضبطها {/*preserving-and-resetting-state*/}

عندما تعيد تصيير مكوّن، يحتاج React إلى أن يقرر أي أجزاء الشجرة يُبقيها (ويحدّثها)، وأيها يتخلص منها أو يعيد إنشاءها من الصفر. في معظم الحالات، يعمل سلوك React التلقائي جيدًا بما يكفي. فافتراضيًا، يحافظ React على أجزاء الشجرة التي "تتطابق" مع شجرة المكوّنات المصيَّرة سابقًا.

لكن أحيانًا لا يكون هذا ما تريده. في تطبيق المحادثة هذا، لا تؤدي كتابة رسالة ثم تبديل المستلم إلى إعادة ضبط حقل الإدخال. وقد يجعل هذا المستخدم يرسل رسالة إلى الشخص الخطأ دون قصد:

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
  { name: 'Taylor', email: 'taylor@mail.com' },
  { name: 'Alice', email: 'alice@mail.com' },
  { name: 'Bob', email: 'bob@mail.com' }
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
          <li key={contact.email}>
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

يتيح لك React تجاوز السلوك الافتراضي و*إجبار* المكوّن على إعادة ضبط حالته بتمرير مفتاح `key` مختلف إليه، مثل `<Chat key={email} />`. يخبر هذا React أنه إذا كان المستلم مختلفًا، فينبغي أن يعدّه مكوّن `Chat` *مختلفًا* يلزم إعادة إنشائه من الصفر بالبيانات الجديدة (وبعناصر الواجهة مثل حقول الإدخال). والآن يؤدي التبديل بين المستلمين إلى إعادة ضبط حقل الإدخال، مع أنك تصيّر المكوّن نفسه.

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
      <Chat key={to.email} contact={to} />
    </div>
  )
}

const contacts = [
  { name: 'Taylor', email: 'taylor@mail.com' },
  { name: 'Alice', email: 'alice@mail.com' },
  { name: 'Bob', email: 'bob@mail.com' }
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
          <li key={contact.email}>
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

<LearnMore path="/learn/preserving-and-resetting-state">

اقرأ **[الحفاظ على الحالة وإعادة ضبطها](/learn/preserving-and-resetting-state)** لتتعرف على دورة حياة الحالة وكيفية التحكم فيها.

</LearnMore>

## استخراج منطق الحالة إلى مخفِّض {/*extracting-state-logic-into-a-reducer*/}

قد تصبح المكوّنات التي تتوزع فيها تحديثات كثيرة للحالة على معالجات أحداث كثيرة مربكة. في هذه الحالات، يمكنك تجميع كل منطق تحديث الحالة خارج مكوّنك في دالة واحدة تسمى "المخفِّض" (reducer). وتصبح معالجات الأحداث لديك موجزة لأنها تحدد فقط "إجراءات" (actions) المستخدم. وفي أسفل الملف، تحدد دالة المخفِّض كيف ينبغي أن تتحدث الحالة استجابةً لكل إجراء!

<Sandpack>

```js src/App.js
import { useReducer } from 'react';
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';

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

<LearnMore path="/learn/extracting-state-logic-into-a-reducer">

اقرأ **[استخراج منطق الحالة إلى مخفِّض](/learn/extracting-state-logic-into-a-reducer)** لتتعلم كيفية تجميع المنطق في دالة المخفِّض.

</LearnMore>

## تمرير البيانات بعمق باستخدام السياق {/*passing-data-deeply-with-context*/}

عادةً، ستمرر المعلومات من مكوّن أب إلى مكوّن ابن عبر الخصائص. لكن تمرير الخصائص قد يصبح غير مريح إذا احتجت إلى تمرير خاصية ما عبر مكوّنات كثيرة، أو إذا احتاجت مكوّنات كثيرة إلى المعلومات نفسها. يتيح السياق (context) للمكوّن الأب أن يوفّر بعض المعلومات لأي مكوّن في الشجرة تحته، مهما كان عمقه، دون تمريرها صراحةً عبر الخصائص.

هنا، يحدد مكوّن `Heading` مستوى عنوانه بأن "يسأل" أقرب `Section` عن مستواه. ويتتبع كل `Section` مستواه الخاص بأن يسأل `Section` الأب ويضيف إليه واحدًا. ويوفّر كل `Section` المعلومات لكل المكوّنات التي تحته دون تمرير خصائص، وهو يفعل ذلك عبر السياق.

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

<LearnMore path="/learn/passing-data-deeply-with-context">

اقرأ **[تمرير البيانات بعمق باستخدام السياق](/learn/passing-data-deeply-with-context)** لتتعلم استخدام السياق بديلًا عن تمرير الخصائص.

</LearnMore>

## التوسّع باستخدام المخفِّض والسياق {/*scaling-up-with-reducer-and-context*/}

تتيح لك المخفِّضات تجميع منطق تحديث الحالة في المكوّن. ويتيح لك السياق تمرير المعلومات إلى مكوّنات أخرى في العمق. يمكنك الجمع بين المخفِّضات والسياق لإدارة حالة شاشة معقدة.

بهذا النهج، يدير مكوّنٌ أب ذو حالة معقدة حالته باستخدام مخفِّض. ويمكن للمكوّنات الأخرى في أي عمق من الشجرة أن تقرأ حالته عبر السياق. ويمكنها أيضًا أن ترسل (dispatch) إجراءات لتحديث تلك الحالة.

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
import { useState, useContext } from 'react';
import { useTasksDispatch } from './TasksContext.js';

export default function AddTask({ onAddTask }) {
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
import { useState, useContext } from 'react';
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

<LearnMore path="/learn/scaling-up-with-reducer-and-context">

اقرأ **[التوسّع باستخدام المخفِّض والسياق](/learn/scaling-up-with-reducer-and-context)** لتتعلم كيف تتوسع إدارة الحالة في تطبيق ينمو.

</LearnMore>

## ماذا بعد؟ {/*whats-next*/}

انتقل إلى [الاستجابة للمدخلات باستخدام الحالة](/learn/reacting-to-input-with-state) لتبدأ قراءة هذا الفصل صفحة بصفحة!

أو، إذا كنت على دراية بهذه المواضيع بالفعل، فلماذا لا تقرأ عن [مخارج الطوارئ (Escape Hatches)](/learn/escape-hatches)؟
