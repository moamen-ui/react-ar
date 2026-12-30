---
title: <Activity>
---

<Intro>

يتيح لك `<Activity>` إخفاء واجهة أبنائه وحالتهم الداخلية واستعادتها.

```js
<Activity mode={visibility}>
  <Sidebar />
</Activity>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<Activity>` {/*activity*/}

يمكنك استخدام Activity لإخفاء جزء من تطبيقك:

```js [[1, 1, "\\"hidden\\""], [2, 2, "<Sidebar />"], [3, 1, "\\"visible\\""]]
<Activity mode={isShowingSidebar ? "visible" : "hidden"}>
  <Sidebar />
</Activity>
```

عندما تكون حدود Activity <CodeStep step={1}>مخفية</CodeStep>، يخفي React <CodeStep step={2}>أبناءها (child)</CodeStep> بصريًا باستخدام خاصية (property) CSS `display: "none"`. كما يدمّر الـ Effects الخاصة بهم فينظّف أي subscriptions نشطة.

وأثناء الإخفاء، يستمر الأبناء في عمل re-render استجابةً للـ props الجديدة، لكن بأولوية أقل من بقية المحتوى.

وعندما تصبح الحدود <CodeStep step={3}>مرئية</CodeStep> من جديد، يُظهر React الأبناء وقد استُعيدت حالتهم السابقة، ويعيد إنشاء الـ Effects الخاصة بهم.

بهذه الطريقة يمكن اعتبار Activity آلية لعمل render لـ"النشاط في الخلفية". فبدلًا من التخلص تمامًا من محتوى يُرجَّح أن يظهر مجددًا، يمكنك استخدام Activity للحفاظ على واجهة هذا المحتوى وحالته الداخلية واستعادتها، مع ضمان ألا يكون لمحتواك المخفي أي side effects غير مرغوبة.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

* `children`: الواجهة التي تنوي إظهارها وإخفاءها.
* `mode`: قيمة نصية إما `'visible'` أو `'hidden'`. إذا حُذفت فالقيمة الافتراضية `'visible'`.

#### محاذير {/*caveats*/}

- إذا عُمل render لـ Activity داخل [ViewTransition](/reference/react/ViewTransition)، وأصبح مرئيًا نتيجة تحديث سببه [startTransition](/reference/react/startTransition)، فسيفعّل حركة `enter` الخاصة بـ ViewTransition. وإذا أصبح مخفيًا فسيفعّل حركة `exit` الخاصة بها.
- إذا كان Activity *المخفي* يعرض نصًا فقط، فلن يعرض أي شيء بدلًا من عرض نص مخفي، لأنه لا يوجد عنصر (element) DOM مقابل يمكن تطبيق تغييرات الظهور عليه. فمثلًا، لن ينتج `<Activity mode="hidden"><ComponentThatJustReturnsText /></Activity>` أي مخرجات في الـ DOM عندما يكون `const ComponentThatJustReturnsText = () => "Hello, World!"`. أما `<Activity mode="visible"><ComponentThatJustReturnsText /></Activity>` فسيعرض نصًا مرئيًا.

---

## الاستخدام {/*usage*/}

### استعادة حالة الـ components المخفية {/*restoring-the-state-of-hidden-components*/}

في React، عندما تريد إظهار component أو إخفاءه بشكل شرطي، فإنك عادةً تعمل له mount أو unmount بناءً على ذلك الشرط:

```jsx
{isShowingSidebar && (
  <Sidebar />
)}
```

لكن عمل unmount للـ component يدمّر حالته (state) الداخلية، وهذا ليس ما تريده دائمًا.

وعندما تخفي component باستخدام حدود Activity بدلًا من ذلك، "يحفظ" React حالته لوقت لاحق:

```jsx
<Activity mode={isShowingSidebar ? "visible" : "hidden"}>
  <Sidebar />
</Activity>
```

هذا يتيح لك إخفاء الـ components ثم استعادتها لاحقًا بالحالة التي كانت عليها.

يحتوي المثال التالي على شريط جانبي فيه قسم قابل للتوسيع. يمكنك الضغط على "Overview" لإظهار العناصر الفرعية الثلاثة تحته. وتحتوي منطقة التطبيق الرئيسية أيضًا على زر يخفي الشريط الجانبي ويظهره.

جرّب توسيع قسم Overview، ثم أغلق الشريط الجانبي وافتحه:

<Sandpack>

```js src/App.js active
import { useState } from 'react';
import Sidebar from './Sidebar.js';

export default function App() {
  const [isShowingSidebar, setIsShowingSidebar] = useState(true);

  return (
    <>
      {isShowingSidebar && (
        <Sidebar />
      )}

      <main>
        <button onClick={() => setIsShowingSidebar(!isShowingSidebar)}>
          Toggle sidebar
        </button>
        <h1>Main content</h1>
      </main>
    </>
  );
}
```

```js src/Sidebar.js
import { useState } from 'react';

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <nav>
      <button onClick={() => setIsExpanded(!isExpanded)}>
        Overview
        <span className={`indicator ${isExpanded ? 'down' : 'right'}`}>
          &#9650;
        </span>
      </button>

      {isExpanded && (
        <ul>
          <li>Section 1</li>
          <li>Section 2</li>
          <li>Section 3</li>
        </ul>
      )}
    </nav>
  );
}
```

```css
body { height: 275px; margin: 0; }
#root {
  display: flex;
  gap: 10px;
  height: 100%;
}
nav {
  padding: 10px;
  background: #eee;
  font-size: 14px;
  height: 100%;
}
main {
  padding: 10px;
}
p {
  margin: 0;
}
h1 {
  margin-top: 10px;
}
.indicator {
  margin-left: 4px;
  display: inline-block;
  rotate: 90deg;
}
.indicator.down {
  rotate: 180deg;
}
```

</Sandpack>

يبدأ قسم Overview دائمًا مطويًا. والسبب أننا نعمل unmount للشريط الجانبي عندما تتحول `isShowingSidebar` إلى `false`، فتضيع كل حالته الداخلية.

هذه حالة استخدام مثالية لـ Activity. فيمكننا الحفاظ على الحالة الداخلية لشريطنا الجانبي حتى عندما نخفيه بصريًا.

لنستبدل العرض الشرطي (conditional rendering) لشريطنا الجانبي بحدود Activity:

```jsx {7,9}
// Before
{isShowingSidebar && (
  <Sidebar />
)}

// After
<Activity mode={isShowingSidebar ? 'visible' : 'hidden'}>
  <Sidebar />
</Activity>
```

ولنتحقق من السلوك الجديد:

<Sandpack>

```js src/App.js active
import { Activity, useState } from 'react';

import Sidebar from './Sidebar.js';

export default function App() {
  const [isShowingSidebar, setIsShowingSidebar] = useState(true);

  return (
    <>
      <Activity mode={isShowingSidebar ? 'visible' : 'hidden'}>
        <Sidebar />
      </Activity>

      <main>
        <button onClick={() => setIsShowingSidebar(!isShowingSidebar)}>
          Toggle sidebar
        </button>
        <h1>Main content</h1>
      </main>
    </>
  );
}
```

```js src/Sidebar.js
import { useState } from 'react';

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <nav>
      <button onClick={() => setIsExpanded(!isExpanded)}>
        Overview
        <span className={`indicator ${isExpanded ? 'down' : 'right'}`}>
          &#9650;
        </span>
      </button>

      {isExpanded && (
        <ul>
          <li>Section 1</li>
          <li>Section 2</li>
          <li>Section 3</li>
        </ul>
      )}
    </nav>
  );
}
```

```css
body { height: 275px; margin: 0; }
#root {
  display: flex;
  gap: 10px;
  height: 100%;
}
nav {
  padding: 10px;
  background: #eee;
  font-size: 14px;
  height: 100%;
}
main {
  padding: 10px;
}
p {
  margin: 0;
}
h1 {
  margin-top: 10px;
}
.indicator {
  margin-left: 4px;
  display: inline-block;
  rotate: 90deg;
}
.indicator.down {
  rotate: 180deg;
}
```

</Sandpack>

أصبحت الحالة الداخلية لشريطنا الجانبي تُستعاد الآن، دون أي تغيير في تنفيذه.

---

### استعادة الـ DOM للـ components المخفية {/*restoring-the-dom-of-hidden-components*/}

بما أن حدود Activity تخفي أبناءها (child) باستخدام `display: none`، فإن الـ DOM الخاص بالأبناء يُحفظ أيضًا عند إخفائهم. وهذا يجعلها ممتازة للحفاظ على الحالة (state) المؤقتة في أجزاء الواجهة التي يُرجَّح أن يتفاعل معها المستخدم مرة أخرى.

في هذا المثال، يحتوي تبويب Contact على `<textarea>` يمكن للمستخدم كتابة رسالة فيه. إذا كتبت نصًا، ثم انتقلت إلى تبويب Home، ثم عدت إلى تبويب Contact، تضيع مسودة الرسالة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Contact from './Contact.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('contact');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'contact'}
        onClick={() => setActiveTab('contact')}
      >
        Contact
      </TabButton>

      <hr />

      {activeTab === 'home' && <Home />}
      {activeTab === 'contact' && <Contact />}
    </>
  );
}
```

```js src/TabButton.js
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Contact.js active
export default function Contact() {
  return (
    <div>
      <p>Send me a message!</p>

      <textarea />

      <p>You can find me online here:</p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </div>
  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

</Sandpack>

يحدث هذا لأننا نعمل unmount لـ `Contact` بالكامل في `App`. وعندما يحدث unmount لتبويب Contact، تضيع حالة DOM الداخلية لعنصر (element) `<textarea>`.

وإذا انتقلنا إلى استخدام حدود Activity لإظهار التبويب النشط وإخفائه، فيمكننا الحفاظ على حالة DOM لكل تبويب. جرّب كتابة نص والتبديل بين التبويبات مرة أخرى، وسترى أن مسودة الرسالة لم تعد تُمحى:

<Sandpack>

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Contact from './Contact.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('contact');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'contact'}
        onClick={() => setActiveTab('contact')}
      >
        Contact
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'contact' ? 'visible' : 'hidden'}>
        <Contact />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Contact.js
export default function Contact() {
  return (
    <div>
      <p>Send me a message!</p>

      <textarea />

      <p>You can find me online here:</p>
      <ul>
        <li>admin@mysite.com</li>
        <li>+123456789</li>
      </ul>
    </div>
  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
```

</Sandpack>

مرة أخرى، أتاحت لنا حدود Activity الحفاظ على الحالة الداخلية لتبويب Contact دون تغيير تنفيذه.

---

### الـ pre-rendering لمحتوى يُرجَّح أن يصبح مرئيًا {/*pre-rendering-content-thats-likely-to-become-visible*/}

رأينا حتى الآن كيف يمكن لـ Activity إخفاء محتوى تفاعل معه المستخدم دون التخلص من حالته المؤقتة.

لكن يمكن أيضًا استخدام حدود Activity لـ_تجهيز_ محتوى لم يره المستخدم بعد:

```jsx [[1, 1, "\\"hidden\\""]]
<Activity mode="hidden">
  <SlowComponent />
</Activity>
```

عندما تكون حدود Activity <CodeStep step={1}>مخفية</CodeStep> أثناء الـ render الأول لها، لن يكون أبناؤها مرئيين في الصفحة، لكن React سيعمل لهم render _مع ذلك_، وإن كان بأولوية أقل من المحتوى المرئي، ودون عمل mount للـ Effects الخاصة بهم.

يتيح هذا الـ _pre-rendering_ للأبناء (child) تحميل أي شيفرة أو بيانات يحتاجونها مقدمًا، بحيث يظهرون لاحقًا بسرعة أكبر وبأزمنة تحميل أقل عندما تصبح حدود Activity مرئية.

لنلقِ نظرة على مثال.

في هذا العرض التوضيحي، يحمّل تبويب Posts بعض البيانات. إذا ضغطت عليه، سترى الـ fallback الخاص بـ Suspense معروضًا أثناء جلب البيانات:

<Sandpack>

```js src/App.js
import { useState, Suspense } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Posts from './Posts.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'posts'}
        onClick={() => setActiveTab('posts')}
      >
        Posts
      </TabButton>

      <hr />

      <Suspense fallback={<h1>🌀 Loading...</h1>}>
        {activeTab === 'home' && <Home />}
        {activeTab === 'posts' && <Posts />}
      </Suspense>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Posts.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Posts() {
  const posts = use(fetchData('/posts'));

  return (
    <ul className="items">
      {posts.map(post =>
        <li className="item" key={post.id}>
          {post.title}
        </li>
      )}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 10; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

</Sandpack>

يحدث هذا لأن `App` لا يعمل mount لـ `Posts` إلا عندما يصبح تبويبه نشطًا.

وإذا عدّلنا `App` ليستخدم حدود Activity لإظهار التبويب النشط وإخفائه، فسيعمل React pre-render لـ `Posts` عند أول تحميل للتطبيق، مما يتيح له جلب بياناته قبل أن يصبح مرئيًا.

جرّب النقر على تبويب Posts الآن:

<Sandpack>

```js src/App.js
import { Activity, useState, Suspense } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Posts from './Posts.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'posts'}
        onClick={() => setActiveTab('posts')}
      >
        Posts
      </TabButton>

      <hr />

      <Suspense fallback={<h1>🌀 Loading...</h1>}>
        <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
          <Home />
        </Activity>
        <Activity mode={activeTab === 'posts' ? 'visible' : 'hidden'}>
          <Posts />
        </Activity>
      </Suspense>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Posts.js
import { use } from 'react';
import { fetchData } from './data.js';

export default function Posts() {
  const posts = use(fetchData('/posts'));

  return (
    <ul className="items">
      {posts.map(post =>
        <li className="item" key={post.id}>
          {post.title}
        </li>
      )}
    </ul>
  );
}
```

```js src/data.js hidden
// Note: the way you would do data fetching depends on
// the framework that you use together with Suspense.
// Normally, the caching logic would be inside a framework.

let cache = new Map();

export function fetchData(url) {
  if (!cache.has(url)) {
    cache.set(url, getData(url));
  }
  return cache.get(url);
}

async function getData(url) {
  if (url.startsWith('/posts')) {
    return await getPosts();
  } else {
    throw Error('Not implemented');
  }
}

async function getPosts() {
  // Add a fake delay to make waiting noticeable.
  await new Promise(resolve => {
    setTimeout(resolve, 1000);
  });
  let posts = [];
  for (let i = 0; i < 10; i++) {
    posts.push({
      id: i,
      title: 'Post #' + (i + 1)
    });
  }
  return posts;
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

</Sandpack>

تمكّن `Posts` من تجهيز نفسه لعمل render أسرع بفضل حدود Activity المخفية.

---

الـ pre-rendering للـ components بحدود Activity مخفية طريقة فعّالة لتقليل أزمنة التحميل في أجزاء الواجهة التي يُرجَّح أن يتفاعل معها المستخدم لاحقًا.

<Note>

لا تُجلب أثناء الـ pre-rendering إلا البيانات المقروءة من مصدر [يفعّل حدود Suspense](/reference/react/Suspense#what-activates-a-suspense-boundary)، مثل Promise تُقرأ باستخدام [`use`](/reference/react/use). ولا يكتشف Activity البيانات المجلوبة داخل Effect.

</Note>

---


### تسريع التفاعلات أثناء تحميل الصفحة {/*speeding-up-interactions-during-page-load*/}

يتضمن React تحسينًا للأداء يعمل خلف الكواليس يسمى Selective Hydration. يعمل عن طريق عمل hydrate لشيفرة HTML الأولية لتطبيقك _على دفعات_، مما يتيح لبعض الـ components أن تصبح تفاعلية حتى لو لم تحمّل components أخرى في الصفحة شيفرتها أو بياناتها بعد.

تشارك حدود Suspense في Selective Hydration، لأنها تقسّم شجرة (tree) الـ components بشكل طبيعي إلى وحدات مستقلة عن بعضها:

```jsx
function Page() {
  return (
    <>
      <MessageComposer />

      <Suspense fallback="Loading chats...">
        <Chats />
      </Suspense>
    </>
  )
}
```

هنا، يمكن عمل hydrate لـ `MessageComposer` بالكامل أثناء الـ render الأول للصفحة، حتى قبل عمل mount لـ `Chats` وبدئه جلب بياناته.

وهكذا، بتقسيم شجرة الـ components إلى وحدات منفصلة، يتيح Suspense لـ React عمل hydrate لـ HTML الخاص بتطبيقك الناتج عن الـ server rendering على دفعات، فتصبح أجزاء من تطبيقك تفاعلية في أسرع وقت ممكن.

لكن ماذا عن الصفحات التي لا تستخدم Suspense؟

لنأخذ مثال التبويبات هذا:

```jsx
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      {activeTab === 'home' && (
        <Home />
      )}
      {activeTab === 'video' && (
        <Video />
      )}
    </>
  )
}
```

هنا، يجب على React عمل hydrate للصفحة كلها دفعة واحدة. وإذا كان `Home` أو `Video` أبطأ في الـ render، فقد يجعلان أزرار التبويبات تبدو غير مستجيبة أثناء الـ hydration.

إضافة Suspense حول التبويب النشط ستحل هذا:

```jsx {13,20}
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      <Suspense fallback={<Placeholder />}>
        {activeTab === 'home' && (
          <Home />
        )}
        {activeTab === 'video' && (
          <Video />
        )}
      </Suspense>
    </>
  )
}
```

...لكنها ستغيّر الواجهة أيضًا، إذ سيُعرض الـ fallback `Placeholder` في الـ render الأول.

وبدلًا من ذلك، يمكننا استخدام Activity. فبما أن حدود Activity تُظهر أبناءها (child) وتُخفيهم، فهي تقسّم شجرة الـ components بالفعل بشكل طبيعي إلى وحدات مستقلة. ومثل Suspense تمامًا، تتيح لها هذه الميزة المشاركة في Selective Hydration.

لنعدّل مثالنا ليستخدم حدود Activity حول التبويب النشط:

```jsx {13-18}
function Page() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <>
      <TabButton onClick={() => setActiveTab('home')}>
        Home
      </TabButton>
      <TabButton onClick={() => setActiveTab('video')}>
        Video
      </TabButton>

      <Activity mode={activeTab === "home" ? "visible" : "hidden"}>
        <Home />
      </Activity>
      <Activity mode={activeTab === "video" ? "visible" : "hidden"}>
        <Video />
      </Activity>
    </>
  )
}
```

الآن تبدو شيفرة HTML الأولية الناتجة عن الـ server rendering كما كانت في النسخة الأصلية، لكن بفضل Activity يمكن لـ React عمل hydrate لأزرار التبويبات أولًا، حتى قبل أن يعمل mount لـ `Home` أو `Video`.

---

وهكذا، إضافةً إلى إخفاء المحتوى وإظهاره، تساعد حدود Activity على تحسين أداء تطبيقك أثناء الـ hydration بإعلام React بأجزاء صفحتك التي يمكن أن تصبح تفاعلية بمعزل عن غيرها.

وحتى لو كانت صفحتك لا تخفي أي جزء من محتواها أبدًا، يمكنك مع ذلك إضافة حدود Activity ظاهرة دائمًا لتحسين أداء الـ hydration:

```jsx
function Page() {
  return (
    <>
      <Post />

      <Activity>
        <Comments />
      </Activity>
    </>
  );
}
```

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ components المخفية الخاصة بي لها side effects غير مرغوبة {/*my-hidden-components-have-unwanted-side-effects*/}

تخفي حدود Activity محتواها بضبط `display: none` على أبنائها وتنظيف أي Effects لديهم. لذلك فإن معظم الـ components الجيدة السلوك في React التي تنظّف الـ side effects الخاصة بها بشكل صحيح ستكون متوافقة أصلًا مع إخفائها بواسطة Activity.

لكن _توجد_ بعض الحالات يتصرف فيها الـ component المخفي بشكل مختلف عن الـ component الذي حدث له unmount. وأبرزها أنه بما أن الـ DOM الخاص بالـ component المخفي لا يُدمَّر، فإن أي side effects صادرة عن ذلك الـ DOM تظل قائمة حتى بعد إخفاء الـ component.

وكمثال، لنأخذ وسم `<video>`. عادةً لا يحتاج إلى أي تنظيف، لأنه حتى لو كنت تشغّل فيديو، فإن عمل unmount للوسم يوقف تشغيل الفيديو والصوت في المتصفح. جرّب تشغيل الفيديو ثم اضغط Home في هذا العرض:

<Sandpack>

```js src/App.js active
import { useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      {activeTab === 'home' && <Home />}
      {activeTab === 'video' && <Video />}
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
export default function Video() {
  return (
    <video
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
      controls
      playsInline
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

</Sandpack>

يتوقف الفيديو عن التشغيل كما هو متوقع.

لنفترض الآن أننا نريد الحفاظ على الموضع الزمني الذي توقف عنده المستخدم، بحيث لا يبدأ الفيديو من البداية مرة أخرى عندما يعود إلى تبويبه.

هذه حالة استخدام ممتازة لـ Activity!

لنعدّل `App` ليخفي التبويب غير النشط بحدود Activity مخفية بدلًا من عمل unmount له، ولنرَ كيف يتصرف العرض هذه المرة:

<Sandpack>

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'video' ? 'visible' : 'hidden'}>
        <Video />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
export default function Video() {
  return (
    <video
      controls
      playsInline
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

</Sandpack>

عذرًا! يستمر الفيديو والصوت في التشغيل حتى بعد إخفاء التبويب، لأن عنصر `<video>` الخاص بالتبويب لا يزال في الـ DOM.

لإصلاح ذلك، يمكننا إضافة Effect مع دالة تنظيف (cleanup function) توقف الفيديو مؤقتًا:

```jsx {2,4-10,14}
export default function VideoTab() {
  const ref = useRef();

  useLayoutEffect(() => {
    const videoRef = ref.current;

    return () => {
      videoRef.pause()
    }
  }, []);

  return (
    <video
      ref={ref}
      controls
      playsInline
      src="..."
    />

  );
}
```

نستدعي `useLayoutEffect` بدلًا من `useEffect` لأن شيفرة التنظيف مرتبطة مفاهيميًا بإخفاء واجهة الـ component بصريًا. ولو استخدمنا Effect عاديًا، فقد تتأخر الشيفرة (مثلًا) بسبب حدود Suspense تعمل suspend مجددًا، أو بسبب View Transition.

لنرَ السلوك الجديد. جرّب تشغيل الفيديو، ثم التبديل إلى تبويب Home، ثم العودة إلى تبويب Video:

<Sandpack>

```js src/App.js active
import { Activity, useState } from 'react';
import TabButton from './TabButton.js';
import Home from './Home.js';
import Video from './Video.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('video');

  return (
    <>
      <TabButton
        isActive={activeTab === 'home'}
        onClick={() => setActiveTab('home')}
      >
        Home
      </TabButton>
      <TabButton
        isActive={activeTab === 'video'}
        onClick={() => setActiveTab('video')}
      >
        Video
      </TabButton>

      <hr />

      <Activity mode={activeTab === 'home' ? 'visible' : 'hidden'}>
        <Home />
      </Activity>
      <Activity mode={activeTab === 'video' ? 'visible' : 'hidden'}>
        <Video />
      </Activity>
    </>
  );
}
```

```js src/TabButton.js hidden
export default function TabButton({ onClick, children, isActive }) {
  if (isActive) {
    return <b>{children}</b>
  }

  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```js src/Home.js
export default function Home() {
  return (
    <p>Welcome to my profile!</p>
  );
}
```

```js src/Video.js
import { useRef, useLayoutEffect } from 'react';

export default function Video() {
  const ref = useRef();

  useLayoutEffect(() => {
    const videoRef = ref.current

    return () => {
      videoRef.pause()
    };
  }, [])

  return (
    <video
      ref={ref}
      controls
      playsInline
      // 'Big Buck Bunny' licensed under CC 3.0 by the Blender foundation. Hosted by archive.org
      src="https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"
    />

  );
}
```

```css
body { height: 275px; }
button { margin-right: 10px }
b { display: inline-block; margin-right: 10px; }
.pending { color: #777; }
video { width: 300px; margin-top: 10px; aspect-ratio: 16/9; }
```

</Sandpack>

يعمل ذلك بشكل رائع! تضمن دالة التنظيف لدينا توقف الفيديو عن التشغيل كلما أخفته حدود Activity، والأفضل من ذلك أنه بما أن وسم `<video>` لا يُدمَّر أبدًا، فإن الموضع الزمني يُحفظ، ولا يحتاج الفيديو نفسه إلى تهيئة أو تنزيل جديد عندما يعود المستخدم لمتابعة مشاهدته.

هذا مثال رائع على استخدام Activity للحفاظ على حالة DOM المؤقتة في أجزاء الواجهة التي تُخفى لكن يُرجَّح أن يتفاعل معها المستخدم مجددًا قريبًا.

---

يوضح مثالنا أنه في بعض الوسوم مثل `<video>`، يختلف سلوك الـ unmount عن سلوك الإخفاء. فإذا كان الـ component يعرض DOM له side effect، وأردت منع هذا الـ side effect عندما تخفيه حدود Activity، فأضف Effect يُرجع دالة لتنظيفه.

وستأتي أشيع الحالات من الوسوم التالية:

  - `<video>`
  - `<audio>`
  - `<iframe>`

لكن عادةً، يجب أن تكون معظم الـ components في React لديك متوافقة أصلًا مع الإخفاء بواسطة حدود Activity. ومفاهيميًا، يجب أن تتعامل مع Activity "المخفية" كأنها حدث لها unmount.

وللاكتشاف المبكر للـ Effects الأخرى التي لا تنظّف نفسها بشكل صحيح، وهو أمر مهم ليس لحدود Activity فحسب بل لكثير من السلوكيات الأخرى في React، ننصح باستخدام [`<StrictMode>`](/reference/react/StrictMode).

---


### الـ components المخفية الخاصة بي لديها Effects لا تعمل {/*my-hidden-components-have-effects-that-arent-running*/}

عندما يكون `<Activity>` "مخفيًا"، تُنظَّف جميع الـ Effects الخاصة بأبنائه (child). فمفاهيميًا، يحدث unmount للأبناء لكن React يحفظ حالتهم (state) لوقت لاحق. وهذه ميزة في Activity، لأنها تعني أن الـ subscriptions لن تكون نشطة في الأجزاء المخفية من الواجهة، مما يقلل العمل المطلوب للمحتوى المخفي.

وإذا كنت تعتمد على عمل mount لـ Effect لتنظيف الـ side effects الخاصة بالـ component، فأعد هيكلة الـ Effect ليقوم بهذا العمل في دالة التنظيف (cleanup function) التي يُرجعها بدلًا من ذلك.

وللاكتشاف المبكر للـ Effects التي تسبب مشكلات، ننصح بإضافة [`<StrictMode>`](/reference/react/StrictMode) الذي سينفّذ عمليات الـ unmount والـ mount لـ Activity مبكرًا لالتقاط أي side effects غير متوقعة.
