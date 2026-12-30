---
title: <StrictMode>
---


<Intro>

يتيح لك `<StrictMode>` اكتشاف الأخطاء الشائعة في الـ components مبكرًا أثناء التطوير.


```js
<StrictMode>
  <App />
</StrictMode>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<StrictMode>` {/*strictmode*/}

استخدم `StrictMode` لتفعيل سلوكيات وتحذيرات إضافية خاصة بالتطوير لشجرة (tree) الـ components الموجودة بداخله:

```js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

يفعّل الـ Strict Mode السلوكيات التالية، وهي خاصة بالتطوير فقط:

- سيعمل React [re-render للـ components مرة إضافية](#fixing-bugs-found-by-double-rendering-in-development) لاكتشاف الأخطاء الناتجة عن الـ render غير النقي (impure).
- ستُعيد الـ components [تشغيل الـ Effects مرة إضافية](#fixing-bugs-found-by-re-running-effects-in-development) لاكتشاف الأخطاء الناتجة عن غياب دالة التنظيف (cleanup) في الـ Effect.
- ستُعيد الـ components [تشغيل الـ ref callbacks مرة إضافية](#fixing-bugs-found-by-re-running-ref-callbacks-in-development) لاكتشاف الأخطاء الناتجة عن غياب التنظيف في الـ ref.
- ستُفحص الـ components [بحثًا عن استخدام الـ APIs المهملة (deprecated).](#fixing-deprecation-warnings-enabled-by-strict-mode)

#### الـ props {/*props*/}

لا يقبل `StrictMode` أي props.

#### محاذير {/*caveats*/}

* لا توجد طريقة لإلغاء الـ Strict Mode داخل شجرة (tree) مغلّفة بـ `<StrictMode>`. وهذا يمنحك الثقة بأن جميع الـ components داخل `<StrictMode>` تُفحص. وإذا اختلف فريقان يعملان على منتج واحد في تقدير قيمة هذه الفحوص، فعليهما إما التوصل إلى اتفاق أو نقل `<StrictMode>` إلى مستوى أدنى في الشجرة.

---

## الاستخدام {/*usage*/}

### تفعيل الـ Strict Mode للتطبيق بالكامل {/*enabling-strict-mode-for-entire-app*/}

يفعّل الـ Strict Mode فحوصًا إضافية خاصة بالتطوير لشجرة (tree) الـ components كلها داخل الـ component `<StrictMode>`. تساعدك هذه الفحوص على اكتشاف الأخطاء الشائعة في الـ components مبكرًا في عملية التطوير.


لتفعيل الـ Strict Mode لتطبيقك كله، غلّف الـ root component بـ `<StrictMode>` عند عمل render له:

```js {6,8}
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

نوصي بتغليف تطبيقك كله بالـ Strict Mode، خاصة في التطبيقات الجديدة. وإذا كنت تستخدم إطار عمل (framework) يستدعي [`createRoot`](/reference/react-dom/client/createRoot) نيابةً عنك، فراجع وثائقه لمعرفة كيفية تفعيل الـ Strict Mode.

مع أن فحوص الـ Strict Mode **تعمل أثناء التطوير فقط،** فإنها تساعدك على اكتشاف أخطاء موجودة فعلًا في شيفرتك لكن يصعب إعادة إنتاجها بثبات في الإنتاج. يتيح لك الـ Strict Mode إصلاح الأخطاء قبل أن يبلّغ عنها مستخدموك.

<Note>

يفعّل الـ Strict Mode الفحوص التالية أثناء التطوير:

- سيعمل React [re-render للـ components مرة إضافية](#fixing-bugs-found-by-double-rendering-in-development) لاكتشاف الأخطاء الناتجة عن الـ render غير النقي (impure).
- ستُعيد الـ components [تشغيل الـ Effects مرة إضافية](#fixing-bugs-found-by-re-running-effects-in-development) لاكتشاف الأخطاء الناتجة عن غياب دالة التنظيف (cleanup) في الـ Effect.
- ستُعيد الـ components [تشغيل الـ ref callbacks مرة إضافية](#fixing-bugs-found-by-re-running-ref-callbacks-in-development) لاكتشاف الأخطاء الناتجة عن غياب التنظيف في الـ ref.
- ستُفحص الـ components [بحثًا عن استخدام الـ APIs المهملة (deprecated).](#fixing-deprecation-warnings-enabled-by-strict-mode)

**جميع هذه الفحوص خاصة بالتطوير فقط ولا تؤثر في نسخة الإنتاج.**

</Note>

---

### تفعيل الـ Strict Mode لجزء من التطبيق {/*enabling-strict-mode-for-a-part-of-the-app*/}

يمكنك أيضًا تفعيل الـ Strict Mode لأي جزء من تطبيقك:

```js {7,12}
import { StrictMode } from 'react';

function App() {
  return (
    <>
      <Header />
      <StrictMode>
        <main>
          <Sidebar />
          <Content />
        </main>
      </StrictMode>
      <Footer />
    </>
  );
}
```

في هذا المثال، لن تعمل فحوص الـ Strict Mode على الـ components `Header` و`Footer`. لكنها ستعمل على `Sidebar` و`Content`، وعلى جميع الـ components بداخلها، مهما كان عمقها.

<Note>

عندما يُفعَّل `StrictMode` لجزء من التطبيق، لن يفعّل React إلا السلوكيات الممكنة في الإنتاج. فمثلًا، إذا لم يكن `<StrictMode>` مفعّلًا في الـ root الخاص بالتطبيق، فلن [يعيد تشغيل الـ Effects مرة إضافية](#fixing-bugs-found-by-re-running-effects-in-development) عند الـ mount الأول، لأن ذلك سيجعل الـ Effects الخاصة بالأبناء (child) تعمل مرتين دون الـ Effects الخاصة بالأب (parent)، وهو أمر لا يمكن أن يحدث في الإنتاج.

</Note>

---

### إصلاح الأخطاء التي يكشفها الـ render المزدوج أثناء التطوير {/*fixing-bugs-found-by-double-rendering-in-development*/}

[يفترض React أن كل component تكتبه دالة نقية (pure function).](/learn/keeping-components-pure) وهذا يعني أن الـ components التي تكتبها في React يجب أن تُرجع دائمًا JSX نفسه عند إعطائها المدخلات نفسها، وهي الـ props والحالة (state) والـ context.

الـ components التي تخالف هذه القاعدة تتصرف بشكل غير متوقع وتسبب أخطاء. ولمساعدتك على اكتشاف الشيفرة غير النقية (impure) عن غير قصد، يستدعي الـ Strict Mode بعض دوالك (function) (تلك التي يفترض أن تكون نقية فقط) **مرتين أثناء التطوير.** ويشمل ذلك:

- جسم دالة الـ component، أي المنطق في المستوى الأعلى فقط، فلا يشمل الشيفرة داخل معالجات الأحداث (event handler)
- الدوال التي تمررها إلى [`useState`](/reference/react/useState) أو [دوال الضبط `set` (set function)](/reference/react/useState#setstate) أو [`useMemo`](/reference/react/useMemo) أو [`useReducer`](/reference/react/useReducer)
- بعض الدوال في الـ class components مثل [`constructor`](/reference/react/Component#constructor) و[`render`](/reference/react/Component#render) و[`shouldComponentUpdate`](/reference/react/Component#shouldcomponentupdate) ([اطلع على القائمة كاملة](https://reactjs.org/docs/strict-mode.html#detecting-unexpected-side-effects))

إذا كانت الدالة نقية، فتشغيلها مرتين لا يغيّر سلوكها لأن الدالة النقية تنتج النتيجة نفسها في كل مرة. أما إذا كانت الدالة غير نقية، مثلًا تعدّل القيمة نفسها (mutate) في البيانات التي تستقبلها، فغالبًا ما يكون أثر تشغيلها مرتين ملحوظًا (وهذا ما يجعلها غير نقية!). وهذا يساعدك على ملاحظة الخطأ وإصلاحه مبكرًا.

**إليك مثالًا يوضح كيف يساعدك الـ render المزدوج في الـ Strict Mode على اكتشاف الأخطاء مبكرًا.**

يستقبل هذا الـ component `StoryTray` مصفوفة (array) `stories` ويضيف عنصرًا أخيرًا «Create Story» في نهايتها:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul>
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

هناك خطأ في الشيفرة أعلاه. لكن من السهل إغفاله لأن المخرجات الأولية تبدو صحيحة.

سيصبح هذا الخطأ أوضح إذا عمل React re-render للـ component `StoryTray` عدة مرات. فمثلًا، لنجعل `StoryTray` يعمل re-render بلون خلفية مختلف كلما مررت المؤشر فوقه:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
import { useState } from 'react';

export default function StoryTray({ stories }) {
  const [isHover, setIsHover] = useState(false);
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul
      onPointerEnter={() => setIsHover(true)}
      onPointerLeave={() => setIsHover(false)}
      style={{
        backgroundColor: isHover ? '#ddd' : '#fff'
      }}
    >
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

لاحظ كيف يُضاف «Create Story» إلى القائمة مرة أخرى في كل مرة تمرر فيها المؤشر فوق الـ component `StoryTray`. كان المقصود من الشيفرة إضافته مرة واحدة في النهاية. لكن `StoryTray` يعدّل مصفوفة `stories` القادمة من الـ props تعديلًا مباشرًا. ففي كل مرة يعمل فيها `StoryTray` render، يضيف «Create Story» مرة أخرى في نهاية المصفوفة نفسها. بعبارة أخرى، `StoryTray` ليس دالة نقية، إذ يؤدي تشغيله عدة مرات إلى نتائج مختلفة.

لإصلاح هذه المشكلة، يمكنك عمل نسخة من المصفوفة وتعديل تلك النسخة بدلًا من الأصلية:

```js {2}
export default function StoryTray({ stories }) {
  const items = stories.slice(); // Clone the array
  // ✅ Good: Pushing into a new array
  items.push({ id: 'create', label: 'Create Story' });
```

بهذا [تصبح الدالة `StoryTray` نقية.](/learn/keeping-components-pure) ففي كل مرة تُستدعى، ستعدّل نسخة جديدة من المصفوفة فقط، ولن تؤثر في أي كائنات (object) أو متغيرات (variable) خارجية. وهذا يحل الخطأ، لكنك اضطررت إلى جعل الـ component يعمل re-render أكثر قبل أن يتضح أن هناك مشكلة في سلوكه.

**في المثال الأصلي، لم يكن الخطأ واضحًا. لنغلّف الآن الشيفرة الأصلية (التي فيها الخطأ) بـ `<StrictMode>`:**

<Sandpack>

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
export default function StoryTray({ stories }) {
  const items = stories;
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul>
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

**يستدعي الـ Strict Mode دالة الـ render *دائمًا* مرتين، فترى الخطأ على الفور** (يظهر «Create Story» مرتين). وهذا يتيح لك ملاحظة هذه الأخطاء مبكرًا في العملية. وعندما تصلح الـ component ليعمل render بشكل صحيح في الـ Strict Mode، فإنك *تصلح أيضًا* كثيرًا من أخطاء الإنتاج المحتملة مستقبلًا، مثل خطأ تمرير المؤشر السابق:

<Sandpack>

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js
import { useState } from 'react';
import StoryTray from './StoryTray.js';

let initialStories = [
  {id: 0, label: "Ankit's Story" },
  {id: 1, label: "Taylor's Story" },
];

export default function App() {
  let [stories, setStories] = useState(initialStories)
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <StoryTray stories={stories} />
    </div>
  );
}
```

```js src/StoryTray.js active
import { useState } from 'react';

export default function StoryTray({ stories }) {
  const [isHover, setIsHover] = useState(false);
  const items = stories.slice(); // Clone the array
  items.push({ id: 'create', label: 'Create Story' });
  return (
    <ul
      onPointerEnter={() => setIsHover(true)}
      onPointerLeave={() => setIsHover(false)}
      style={{
        backgroundColor: isHover ? '#ddd' : '#fff'
      }}
    >
      {items.map(story => (
        <li key={story.id}>
          {story.label}
        </li>
      ))}
    </ul>
  );
}
```

```css
ul {
  margin: 0;
  list-style-type: none;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

li {
  border: 1px solid #aaa;
  border-radius: 6px;
  float: left;
  margin: 5px;
  padding: 5px;
  width: 70px;
  height: 100px;
}
```

</Sandpack>

بدون الـ Strict Mode، كان من السهل إغفال الخطأ إلى أن تضيف مزيدًا من عمليات الـ re-render. أما الـ Strict Mode فأظهر الخطأ نفسه على الفور. يساعدك الـ Strict Mode على اكتشاف الأخطاء قبل أن تدفعها إلى فريقك ومستخدميك.

[اقرأ المزيد عن إبقاء الـ components نقية.](/learn/keeping-components-pure)

<Note>

إذا كانت [React DevTools](/learn/react-developer-tools) مثبّتة لديك، فستظهر أي استدعاءات `console.log` أثناء الـ render الثاني بلون خافت قليلًا. وتوفر React DevTools كذلك إعدادًا (معطّلًا افتراضيًا) لكتمها بالكامل.

</Note>

---

### إصلاح الأخطاء التي تكشفها إعادة تشغيل الـ Effects أثناء التطوير {/*fixing-bugs-found-by-re-running-effects-in-development*/}

يمكن للـ Strict Mode أيضًا أن يساعد في اكتشاف الأخطاء في [الـ Effects.](/learn/synchronizing-with-effects)

لكل Effect شيفرة إعداد، وقد تكون له شيفرة تنظيف. عادةً يستدعي React دالة الإعداد (setup) عندما يعمل *mount* للـ component (يُضاف إلى الشاشة)، ويستدعي دالة التنظيف (cleanup) عندما يعمل *unmount* للـ component (يُزال من الشاشة). ثم يستدعي React التنظيف والإعداد مرة أخرى إذا تغيّرت الـ dependencies الخاصة بالـ Effect منذ آخر render.

عندما يكون الـ Strict Mode مفعّلًا، سيشغّل React أيضًا **دورة إعداد وتنظيف إضافية واحدة أثناء التطوير لكل Effect.** قد يبدو هذا مفاجئًا، لكنه يساعد على كشف أخطاء خفية يصعب اكتشافها يدويًا.

**إليك مثالًا يوضح كيف تساعدك إعادة تشغيل الـ Effects في الـ Strict Mode على اكتشاف الأخطاء مبكرًا.**

تأمل هذا المثال الذي يربط component بغرفة دردشة:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

هناك مشكلة في هذه الشيفرة، لكنها قد لا تكون واضحة فورًا.

لجعل المشكلة أوضح، لننفذ ميزة جديدة. في المثال أدناه، لم يعد `roomId` مكتوبًا مباشرةً في الشيفرة. بل يستطيع المستخدم اختيار `roomId` الذي يريد الاتصال به من قائمة منسدلة. انقر على «Open chat» ثم اختر غرف الدردشة المختلفة واحدة تلو الأخرى. وتابع عدد الاتصالات النشطة في وحدة التحكم (console):

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

ستلاحظ أن عدد الاتصالات المفتوحة يزداد دائمًا. في تطبيق حقيقي، سيسبب هذا مشكلات في الأداء والشبكة. المشكلة أن [ينقص الـ Effect دالة تنظيف:](/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed)

```js {4}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
```

الآن بعد أن أصبح الـ Effect «ينظّف» ما خلّفه ويُنهي الاتصالات القديمة، انحلّت مشكلة التسرب. لكن لاحظ أن المشكلة لم تظهر إلا بعد أن أضفت مزيدًا من الميزات (القائمة المنسدلة).

**في المثال الأصلي، لم يكن الخطأ واضحًا. لنغلّف الآن الشيفرة الأصلية (التي فيها الخطأ) بـ `<StrictMode>`:**

<Sandpack>

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

**مع الـ Strict Mode، ترى على الفور أن هناك مشكلة** (يقفز عدد الاتصالات النشطة إلى 2). يشغّل الـ Strict Mode دورة إعداد وتنظيف إضافية لكل Effect. وهذا الـ Effect بلا منطق تنظيف، فيُنشئ اتصالًا إضافيًا ولا يُنهيه. وهذا تلميح إلى أن دالة التنظيف مفقودة.

يتيح لك الـ Strict Mode ملاحظة هذه الأخطاء مبكرًا في العملية. وعندما تصلح الـ Effect بإضافة دالة تنظيف في الـ Strict Mode، فإنك *تصلح أيضًا* كثيرًا من أخطاء الإنتاج المحتملة مستقبلًا، مثل القائمة المنسدلة السابقة:

<Sandpack>

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/chat.js
let connections = 0;

export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      connections++;
      console.log('Active connections: ' + connections);
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
      connections--;
      console.log('Active connections: ' + connections);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

لاحظ أن عدد الاتصالات النشطة في وحدة التحكم لم يعد يزداد باستمرار.

بدون الـ Strict Mode، كان من السهل إغفال أن الـ Effect يحتاج إلى تنظيف. فبتشغيل *الإعداد ← التنظيف ← الإعداد* بدلًا من *الإعداد* فقط للـ Effect أثناء التطوير، جعل الـ Strict Mode غياب منطق التنظيف أوضح.

[اقرأ المزيد عن تنفيذ التنظيف في الـ Effects.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

---
### إصلاح الأخطاء التي تكشفها إعادة تشغيل الـ ref callbacks أثناء التطوير {/*fixing-bugs-found-by-re-running-ref-callbacks-in-development*/}

يمكن للـ Strict Mode أيضًا أن يساعد في اكتشاف الأخطاء في [الـ ref callbacks.](/learn/manipulating-the-dom-with-refs)

لكل callback `ref` شيفرة إعداد، وقد تكون له شيفرة تنظيف. عادةً يستدعي React دالة الإعداد (setup) عندما *يُنشأ* العنصر (element) (يُضاف إلى الـ DOM)، ويستدعي دالة التنظيف (cleanup) عندما *يُزال* العنصر (يُزال من الـ DOM).

عندما يكون الـ Strict Mode مفعّلًا، سيشغّل React أيضًا **دورة إعداد وتنظيف إضافية واحدة أثناء التطوير لكل callback `ref`.** قد يبدو هذا مفاجئًا، لكنه يساعد على كشف أخطاء خفية يصعب اكتشافها يدويًا.

تأمل هذا المثال الذي يتيح لك اختيار حيوان ثم التمرير إلى أحدها. لاحظ أنك عندما تنتقل من «Cats» إلى «Dogs»، تُظهر سجلات وحدة التحكم (console) أن عدد الحيوانات في القائمة يزداد باستمرار، وأن أزرار «Scroll to» تتوقف عن العمل:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ❌ Not using StrictMode.
root.render(<App />);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  // 🚩 No cleanup, this is a bug!
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>


**هذا خطأ في الإنتاج!** فبما أن الـ ref callback لا يزيل الحيوانات من القائمة في دالة التنظيف، فإن قائمة الحيوانات تستمر في النمو. وهذا تسرّب في الذاكرة قد يسبب مشكلات في الأداء في تطبيق حقيقي، ويُفسد سلوك التطبيق.

المشكلة أن الـ ref callback لا ينظّف ما خلّفه:

```js {6-8}
<li
  ref={node => {
    const list = itemsRef.current;
    const item = {animal, node};
    list.push(item);
    return () => {
      // 🚩 No cleanup, this is a bug!
    }
  }}
</li>
```

لنغلّف الآن الشيفرة الأصلية (التي فيها الخطأ) بـ `<StrictMode>`:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import {StrictMode} from 'react';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ✅ Using StrictMode.
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  // 🚩 No cleanup, this is a bug!
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

**مع الـ Strict Mode، ترى على الفور أن هناك مشكلة**. يشغّل الـ Strict Mode دورة إعداد وتنظيف إضافية لكل ref callback. وهذا الـ ref callback بلا منطق تنظيف، فيضيف الـ refs ولا يزيلها. وهذا تلميح إلى أن دالة التنظيف مفقودة.

يتيح لك الـ Strict Mode اكتشاف الأخطاء في الـ ref callbacks مبكرًا. وعندما تصلح الـ callback بإضافة دالة تنظيف في الـ Strict Mode، فإنك *تصلح أيضًا* كثيرًا من أخطاء الإنتاج المحتملة مستقبلًا، مثل خطأ «Scroll to» السابق:

<Sandpack>

```js src/index.js
import { createRoot } from 'react-dom/client';
import {StrictMode} from 'react';
import './styles.css';

import App from './App';

const root = createRoot(document.getElementById("root"));
// ✅ Using StrictMode.
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { useRef, useState } from "react";

export default function CatFriends() {
  const itemsRef = useRef([]);
  const [catList, setCatList] = useState(setupCatList);
  const [cat, setCat] = useState('neo');

  function scrollToCat(index) {
    const list = itemsRef.current;
    const {node} = list[index];
    node.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }

  const cats = catList.filter(c => c.type === cat)

  return (
    <>
      <nav>
        <button onClick={() => setCat('neo')}>Neo</button>
        <button onClick={() => setCat('millie')}>Millie</button>
      </nav>
      <hr />
      <nav>
        <span>Scroll to:</span>{cats.map((cat, index) => (
          <button key={cat.src} onClick={() => scrollToCat(index)}>
            {index}
          </button>
        ))}
      </nav>
      <div>
        <ul>
          {cats.map((cat) => (
            <li
              key={cat.src}
              ref={(node) => {
                const list = itemsRef.current;
                const item = {cat: cat, node};
                list.push(item);
                console.log(`✅ Adding cat to the map. Total cats: ${list.length}`);
                if (list.length > 10) {
                  console.log('❌ Too many cats in the list!');
                }
                return () => {
                  list.splice(list.indexOf(item), 1);
                  console.log(`❌ Removing cat from the map. Total cats: ${itemsRef.current.length}`);
                }
              }}
            >
              <img src={cat.src} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function setupCatList() {
  const catList = [];
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'neo', src: "https://placecats.com/neo/320/240?" + i});
  }
  for (let i = 0; i < 10; i++) {
    catList.push({type: 'millie', src: "https://placecats.com/millie/320/240?" + i});
  }

  return catList;
}

```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

الآن عند الـ mount الأول في StrictMode، تُشغَّل دالة الإعداد لجميع الـ ref callbacks، ثم دالة التنظيف، ثم دالة الإعداد مرة أخرى:

```
...
✅ Adding animal to the map. Total animals: 10
...
❌ Removing animal from the map. Total animals: 0
...
✅ Adding animal to the map. Total animals: 10
```

**هذا متوقع.** يؤكد الـ Strict Mode أن الـ ref callbacks تُنظَّف بشكل صحيح، فلا يتجاوز الحجم أبدًا القيمة المتوقعة. وبعد الإصلاح، لا توجد تسرّبات في الذاكرة، وتعمل جميع الميزات كما هو متوقع.

بدون الـ Strict Mode، كان من السهل إغفال الخطأ إلى أن تتنقل في التطبيق فتلاحظ ميزات معطّلة. أما الـ Strict Mode فأظهر الأخطاء على الفور، قبل أن تدفعها إلى الإنتاج.

---
### إصلاح تحذيرات الإهمال التي يفعّلها الـ Strict Mode {/*fixing-deprecation-warnings-enabled-by-strict-mode*/}

يحذّر React إذا استخدم أي component داخل شجرة (tree) `<StrictMode>` إحدى هذه الـ APIs المهملة (deprecated):

* دوال دورة الحياة (lifecycle) في الأصناف (class) التي تبدأ بـ `UNSAFE_` مثل [`UNSAFE_componentWillMount`](/reference/react/Component#unsafe_componentwillmount). [اطلع على البدائل.](https://reactjs.org/blog/2018/03/27/update-on-async-rendering.html#migrating-from-legacy-lifecycles)

تُستخدم هذه الـ APIs أساسًا في [الـ class components](/reference/react/Component) القديمة، لذا نادرًا ما تظهر في التطبيقات الحديثة.
