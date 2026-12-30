---
title: مخارج الطوارئ
---

<Intro>

قد تحتاج بعض الـ components إلى التحكم في أنظمة خارج React والتزامن معها. فمثلًا، قد تحتاج إلى إعطاء التركيز لحقل إدخال باستخدام الـ API الخاصة بالمتصفح، أو إلى تشغيل مشغّل فيديو مبني بدون React وإيقافه مؤقتًا، أو إلى الاتصال بخادم (server) بعيد والاستماع إلى رسائله. في هذا الفصل ستتعلم مخارج الطوارئ (escape hatches) التي تتيح لك «الخروج» من React والاتصال بأنظمة خارجية. ينبغي ألّا يعتمد معظم منطق تطبيقك وتدفق بياناته على هذه الميزات.

</Intro>

<YouWillLearn isChapter={true}>

* [كيف «تتذكر» معلومة دون عمل re-render](/learn/referencing-values-with-refs)
* [كيف تصل إلى عناصر (element) DOM التي يديرها React](/learn/manipulating-the-dom-with-refs)
* [كيف تزامن الـ components مع الأنظمة الخارجية](/learn/synchronizing-with-effects)
* [كيف تزيل الـ Effects غير الضرورية من الـ components](/learn/you-might-not-need-an-effect)
* [كيف تختلف دورة حياة (lifecycle) الـ Effect عن دورة حياة الـ component](/learn/lifecycle-of-reactive-effects)
* [كيف تمنع بعض القيم من إعادة تشغيل الـ Effects](/learn/separating-events-from-effects)
* [كيف تقلل عدد مرات إعادة تشغيل الـ Effect](/learn/removing-effect-dependencies)
* [كيف تشارك المنطق بين الـ components](/learn/reusing-logic-with-custom-hooks)

</YouWillLearn>

## الإشارة إلى القيم باستخدام الـ refs {/*referencing-values-with-refs*/}

عندما تريد أن «يتذكر» component معلومة ما، لكنك لا تريد أن [تُطلق هذه المعلومة عمليات render جديدة](/learn/render-and-commit)، يمكنك استخدام *ref*:

```js
const ref = useRef(0);
```

مثل الحالة (state)، يحتفظ React بالـ refs بين الـ re-renders. لكن ضبط الحالة يعمل re-render للـ component، أما تغيير الـ ref فلا! يمكنك الوصول إلى القيمة الحالية لذلك الـ ref عبر الخاصية `ref.current`.

<Sandpack>

```js
import { useRef } from 'react';

export default function Counter() {
  let ref = useRef(0);

  function handleClick() {
    ref.current = ref.current + 1;
    alert('You clicked ' + ref.current + ' times!');
  }

  return (
    <button onClick={handleClick}>
      Click me!
    </button>
  );
}
```

</Sandpack>

الـ ref يشبه جيبًا سريًا في الـ component لا يتتبعه React. فمثلًا، يمكنك استخدام الـ refs لتخزين [معرّفات المؤقتات (timeout IDs)](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout#return_value) و[عناصر (element) DOM](https://developer.mozilla.org/en-US/docs/Web/API/Element) وغيرها من الكائنات (object) التي لا تؤثر في مخرجات الـ render للـ component.

<LearnMore path="/learn/referencing-values-with-refs">

اقرأ **[الإشارة إلى القيم باستخدام الـ refs](/learn/referencing-values-with-refs)** لتتعلم كيف تستخدم الـ refs لتذكّر المعلومات.

</LearnMore>

## التعامل مع الـ DOM باستخدام الـ refs {/*manipulating-the-dom-with-refs*/}

يحدّث React الـ DOM تلقائيًا ليطابق مخرجات الـ render، ولذلك لن تحتاج الـ components كثيرًا إلى التعامل معها مباشرةً. لكنك قد تحتاج أحيانًا إلى الوصول إلى عناصر (element) DOM التي يديرها React، مثلًا لإعطاء التركيز لعقدة (node)، أو التمرير إليها، أو قياس حجمها وموضعها. لا توجد طريقة مدمجة في React لفعل ذلك، لذا ستحتاج إلى ref لعقدة DOM. فمثلًا، سيعطي النقر على الزر التركيز للحقل باستخدام ref:

<Sandpack>

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<LearnMore path="/learn/manipulating-the-dom-with-refs">

اقرأ **[التعامل مع الـ DOM باستخدام الـ refs](/learn/manipulating-the-dom-with-refs)** لتتعلم كيف تصل إلى عناصر DOM التي يديرها React.

</LearnMore>

## المزامنة باستخدام الـ Effects {/*synchronizing-with-effects*/}

تحتاج بعض الـ components إلى المزامنة مع أنظمة خارجية. فمثلًا، قد تريد التحكم في component ليس من React بناءً على حالة React (state)، أو إنشاء اتصال بخادم (server)، أو إرسال سجل تحليلات عندما يظهر component على الشاشة. وعلى خلاف معالجات الأحداث (event handler) التي تتيح لك التعامل مع أحداث محددة، تتيح لك *الـ Effects* تشغيل شيفرة بعد الـ render. استخدمها لمزامنة الـ component مع نظام خارج React.

اضغط Play/Pause عدة مرات وشاهد كيف يبقى مشغّل الفيديو متزامنًا مع قيمة الـ prop `isPlaying`:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <>
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

كما أن Effects كثيرة «تنظّف» ما تخلّفه وراءها. فمثلًا، ينبغي أن يُرجع الـ Effect الذي ينشئ اتصالًا بخادم دردشة *دالة تنظيف (cleanup)* تخبر React كيف تفصل الـ component عن ذلك الخادم:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the chat!</h1>;
}
```

```js src/chat.js
export function createConnection() {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting...');
    },
    disconnect() {
      console.log('❌ Disconnected.');
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
```

</Sandpack>

في بيئة التطوير، سيشغّل React الـ Effect وينظّفه فورًا مرة إضافية. لهذا ترى `"✅ Connecting..."` تُطبع مرتين. يضمن هذا ألّا تنسى كتابة دالة التنظيف.

<LearnMore path="/learn/synchronizing-with-effects">

اقرأ **[المزامنة باستخدام الـ Effects](/learn/synchronizing-with-effects)** لتتعلم كيف تزامن الـ components مع الأنظمة الخارجية.

</LearnMore>

## قد لا تحتاج إلى Effect {/*you-might-not-need-an-effect*/}

الـ Effects مخرج طوارئ (escape hatch) من نموذج React. فهي تتيح لك «الخروج» من React ومزامنة الـ components مع نظام خارجي. وإذا لم يكن هناك نظام خارجي، مثلًا إذا أردت تحديث حالة (state) الـ component عندما تتغير بعض الـ props أو الحالة، فلا ينبغي أن تحتاج إلى Effect. إن إزالة الـ Effects غير الضرورية تجعل شيفرتك أسهل في المتابعة، وأسرع في التشغيل، وأقل عرضة للأخطاء.

هناك حالتان شائعتان لا تحتاج فيهما إلى الـ Effects:
- **لا تحتاج إلى الـ Effects لتحويل البيانات قبل الـ render.**
- **لا تحتاج إلى الـ Effects للتعامل مع أحداث (event) المستخدم.**

فمثلًا، لا تحتاج إلى Effect لتعديل حالة ما بناءً على حالة أخرى:

```js {expectedErrors: {'react-compiler': [8]}} {5-9}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');

  // 🔴 Avoid: redundant state and unnecessary Effect
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(firstName + ' ' + lastName);
  }, [firstName, lastName]);
  // ...
}
```

بدلًا من ذلك، احسب أكبر قدر ممكن من القيم أثناء الـ render:

```js {4-5}
function Form() {
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  // ✅ Good: calculated during rendering
  const fullName = firstName + ' ' + lastName;
  // ...
}
```

لكنك *تحتاج* إلى الـ Effects للمزامنة مع الأنظمة الخارجية.

<LearnMore path="/learn/you-might-not-need-an-effect">

اقرأ **[قد لا تحتاج إلى Effect](/learn/you-might-not-need-an-effect)** لتتعلم كيف تزيل الـ Effects غير الضرورية.

</LearnMore>

## دورة حياة الـ Effects التفاعلية {/*lifecycle-of-reactive-effects*/}

للـ Effects دورة حياة (lifecycle) تختلف عن دورة حياة الـ components. فقد يعمل React mount للـ component أو يحدّثه أو يعمل له unmount. أما الـ Effect فلا يستطيع سوى أمرين: أن يبدأ مزامنة شيء ما، ثم يوقف مزامنته لاحقًا. وقد تتكرر هذه الدورة عدة مرات إذا كان الـ Effect يعتمد على props وحالة (state) تتغير بمرور الوقت.

يعتمد هذا الـ Effect على قيمة الـ prop `roomId`. الـ props *قيم تفاعلية*، أي أنها قد تتغير عند الـ re-render. لاحظ أن الـ Effect *يعيد المزامنة* ويعيد الاتصال بالخادم (server) إذا تغيرت `roomId`:

<Sandpack>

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
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

يوفر React قاعدة في الـ linter للتحقق من أنك حدّدت الـ dependencies الخاصة بالـ Effect بشكل صحيح. فإذا نسيت تحديد `roomId` في قائمة الـ dependencies في المثال أعلاه، فسيكتشف الـ linter هذا الخطأ تلقائيًا.

<LearnMore path="/learn/lifecycle-of-reactive-effects">

اقرأ **[دورة حياة الـ Effects التفاعلية](/learn/lifecycle-of-reactive-effects)** لتتعلم كيف تختلف دورة حياة الـ Effect عن دورة حياة الـ component.

</LearnMore>

## فصل الأحداث عن الـ Effects {/*separating-events-from-effects*/}

لا يُعاد تشغيل معالجات الأحداث (event handler) إلا عندما تكرر التفاعل نفسه. أما الـ Effects، فعلى خلاف معالجات الأحداث، تعيد المزامنة إذا اختلفت أي من القيم التي تقرؤها، مثل الـ props أو الحالة (state)، عمّا كانت عليه في الـ render السابق. وأحيانًا تريد مزيجًا من السلوكين: Effect يُعاد تشغيله استجابةً لبعض القيم دون غيرها.

كل الشيفرة داخل الـ Effects *تفاعلية.* أي أنها ستعمل مجددًا إذا تغيرت قيمة تفاعلية تقرؤها بسبب عمل re-render. فمثلًا، سيعيد هذا الـ Effect الاتصال بالدردشة إذا تغيّرت `roomId` أو `theme`:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, theme]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  let connectedCallback;
  let timeout;
  return {
    connect() {
      timeout = setTimeout(() => {
        if (connectedCallback) {
          connectedCallback();
        }
      }, 100);
    },
    on(event, callback) {
      if (connectedCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'connected') {
        throw Error('Only "connected" event is supported.');
      }
      connectedCallback = callback;
    },
    disconnect() {
      clearTimeout(timeout);
    }
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme) {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```css
label { display: block; margin-top: 10px; }
```

</Sandpack>

هذا ليس مثاليًا. أنت تريد إعادة الاتصال بالدردشة فقط إذا تغيرت `roomId`. فتبديل `theme` ينبغي ألّا يعيد الاتصال بالدردشة! انقل الشيفرة التي تقرأ `theme` خارج الـ Effect إلى *Effect Event*:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection, sendMessage } from './chat.js';
import { showNotification } from './notifications.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      onConnected();
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isDark, setIsDark] = useState(false);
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
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  let connectedCallback;
  let timeout;
  return {
    connect() {
      timeout = setTimeout(() => {
        if (connectedCallback) {
          connectedCallback();
        }
      }, 100);
    },
    on(event, callback) {
      if (connectedCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'connected') {
        throw Error('Only "connected" event is supported.');
      }
      connectedCallback = callback;
    },
    disconnect() {
      clearTimeout(timeout);
    }
  };
}
```

```js src/notifications.js hidden
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme) {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```css
label { display: block; margin-top: 10px; }
```

</Sandpack>

الشيفرة داخل الـ Effect Events ليست تفاعلية، ولذلك لم يعد تغيير `theme` يجعل الـ Effect يعيد الاتصال.

<LearnMore path="/learn/separating-events-from-effects">

اقرأ **[فصل الأحداث عن الـ Effects](/learn/separating-events-from-effects)** لتتعلم كيف تمنع بعض القيم من إعادة تشغيل الـ Effects.

</LearnMore>

## إزالة الـ dependencies الخاصة بالـ Effect {/*removing-effect-dependencies*/}

عندما تكتب Effect، سيتحقق الـ linter من أنك أدرجت في قائمة الـ dependencies الخاصة بالـ Effect كل قيمة تفاعلية (reactive) يقرؤها الـ Effect، مثل الـ props والحالة (state). يضمن هذا بقاء الـ Effect متزامنًا مع أحدث الـ props والحالة الخاصة بالـ component. وقد تتسبب الـ dependencies غير الضرورية في تشغيل الـ Effect أكثر مما يلزم، أو حتى في إنشاء حلقة لا نهائية. وتختلف طريقة إزالتها بحسب الحالة.

فمثلًا، يعتمد هذا الـ Effect على الكائن `options` الذي يُعاد إنشاؤه في كل مرة تعدّل فيها حقل الإدخال:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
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
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

أنت لا تريد أن يُعاد الاتصال بالدردشة في كل مرة تبدأ فيها كتابة رسالة في تلك الدردشة. ولإصلاح هذه المشكلة، انقل إنشاء الكائن `options` إلى داخل الـ Effect بحيث يعتمد الـ Effect على السلسلة النصية `roomId` فقط:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
    </>
  );
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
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
      <hr />
      <ChatRoom roomId={roomId} />
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

لاحظ أنك لم تبدأ بتعديل قائمة الـ dependencies لإزالة الـ dependency `options`. فلو فعلت ذلك لكان خطأً. بل غيّرت الشيفرة المحيطة بحيث أصبح الـ dependency *غير ضروري.* فكّر في قائمة الـ dependencies على أنها قائمة بكل القيم التفاعلية التي تستخدمها شيفرة الـ Effect. أنت لا تختار عمدًا ما تضعه في تلك القائمة؛ فهي تصف شيفرتك. ولتغيير قائمة الـ dependencies، غيّر الشيفرة.

<LearnMore path="/learn/removing-effect-dependencies">

اقرأ **[إزالة الـ dependencies الخاصة بالـ Effect](/learn/removing-effect-dependencies)** لتتعلم كيف تقلل عدد مرات إعادة تشغيل الـ Effect.

</LearnMore>

## إعادة استخدام المنطق باستخدام الـ custom Hooks {/*reusing-logic-with-custom-hooks*/}

يأتي React بـ Hooks مدمجة مثل `useState` و`useContext` و`useEffect`. وستتمنى أحيانًا لو كان هناك Hook لغرض أكثر تحديدًا: مثلًا لجلب البيانات، أو لمعرفة ما إذا كان المستخدم متصلًا بالإنترنت، أو للاتصال بغرفة دردشة. ولفعل ذلك يمكنك إنشاء Hooks خاصة بك بحسب احتياجات تطبيقك.

في هذا المثال، يتتبع الـ custom Hook `usePointerPosition` موضع المؤشر، بينما يُرجع الـ custom Hook `useDelayedValue` قيمة «متأخرة» عن القيمة التي مرّرتها بعدد معين من الملّي ثانية. حرّك المؤشر فوق منطقة المعاينة في الـ sandbox لترى أثرًا متحركًا من النقاط يتبع المؤشر:

<Sandpack>

```js
import { usePointerPosition } from './usePointerPosition.js';
import { useDelayedValue } from './useDelayedValue.js';

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos4, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```js src/useDelayedValue.js
import { useState, useEffect } from 'react';

export function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}
```

```css
body { min-height: 300px; }
```

</Sandpack>

يمكنك إنشاء custom Hooks، وتركيبها معًا، وتمرير البيانات بينها، وإعادة استخدامها بين الـ components. ومع نمو تطبيقك ستكتب Effects أقل يدويًا، لأنك ستتمكن من إعادة استخدام الـ custom Hooks التي كتبتها سابقًا. وهناك أيضًا custom Hooks ممتازة كثيرة يتولى مجتمع React صيانتها.

<LearnMore path="/learn/reusing-logic-with-custom-hooks">

اقرأ **[إعادة استخدام المنطق باستخدام الـ custom Hooks](/learn/reusing-logic-with-custom-hooks)** لتتعلم كيف تشارك المنطق بين الـ components.

</LearnMore>

## ما التالي؟ {/*whats-next*/}

انتقل إلى [الإشارة إلى القيم باستخدام الـ refs](/learn/referencing-values-with-refs) لتبدأ قراءة هذا الفصل صفحةً صفحة!
