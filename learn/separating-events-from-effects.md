---
title: 'فصل الأحداث عن الـ Effects'
---

<Intro>

لا يُعاد تشغيل معالجات الأحداث (event handler) إلا عندما تكرر التفاعل نفسه. وعلى عكسها، تعيد الـ Effects المزامنة إذا اختلفت قيمة تقرؤها، مثل prop أو متغير الحالة (state variable)، عمّا كانت عليه في الـ render الأخير. وأحيانًا تريد مزيجًا من السلوكين: Effect يُعاد تشغيله استجابةً لبعض القيم دون غيرها. ستتعلم في هذه الصفحة كيف تفعل ذلك.

</Intro>

<YouWillLearn>

- كيف تختار بين معالج الحدث والـ Effect
- لماذا تكون الـ Effects تفاعلية (reactive) بينما معالجات الأحداث ليست كذلك
- ماذا تفعل عندما تريد ألا يكون جزء من شيفرة الـ Effect تفاعليًا
- ما الـ Effect Events، وكيف تستخرجها من الـ Effects
- كيف تقرأ أحدث الـ props والحالة من الـ Effects باستخدام الـ Effect Events

</YouWillLearn>

## الاختيار بين معالجات الأحداث والـ Effects {/*choosing-between-event-handlers-and-effects*/}

لنراجع أولًا الفرق بين معالجات الأحداث (event handler) والـ Effects.

تخيّل أنك تنفّذ component لغرفة دردشة. تبدو متطلباتك هكذا:

1. يجب أن يتصل الـ component تلقائيًا بغرفة الدردشة المحددة.
1. عندما تنقر زر "Send"، يجب أن يرسل رسالة إلى الدردشة.

لنفترض أنك نفّذت الشيفرة الخاصة بهما بالفعل، لكنك لست متأكدًا من مكان وضعها. هل تستخدم معالجات الأحداث أم الـ Effects؟ في كل مرة تحتاج فيها إلى الإجابة عن هذا السؤال، تأمّل [*لماذا* تحتاج الشيفرة إلى العمل.](/learn/synchronizing-with-effects#what-are-effects-and-how-are-they-different-from-events)

### تعمل معالجات الأحداث استجابةً لتفاعلات محددة {/*event-handlers-run-in-response-to-specific-interactions*/}

من منظور المستخدم، ينبغي أن يحدث إرسال الرسالة *لأنه* نُقر زر "Send" المحدد. وسينزعج المستخدم كثيرًا إذا أُرسلت رسالته في أي وقت آخر أو لأي سبب آخر. ولهذا ينبغي أن يكون إرسال الرسالة معالج حدث (event handler). فمعالجات الأحداث تتيح لك التعامل مع تفاعلات محددة:

```js {4-6}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');
  // ...
  function handleSendClick() {
    sendMessage(message);
  }
  // ...
  return (
    <>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
}
```

مع معالج الحدث، يمكنك التأكد من أن `sendMessage(message)` ستعمل *فقط* إذا ضغط المستخدم الزر.

### تعمل الـ Effects كلما احتيج إلى المزامنة {/*effects-run-whenever-synchronization-is-needed*/}

تذكّر أنك تحتاج أيضًا إلى إبقاء الـ component متصلًا بغرفة الدردشة. أين تذهب تلك الشيفرة؟

*سبب* تشغيل هذه الشيفرة ليس تفاعلًا معينًا. ولا يهم لماذا أو كيف انتقل المستخدم إلى شاشة غرفة الدردشة. فبما أنه الآن ينظر إليها ويمكنه التفاعل معها، يحتاج الـ component إلى البقاء متصلًا بخادم الدردشة (server) المحدد. وحتى لو كان component غرفة الدردشة هو الشاشة الأولى في تطبيقك، ولم يجرِ المستخدم أي تفاعل على الإطلاق، فستظل *بحاجة* إلى الاتصال. ولهذا مكانها في Effect:

```js {3-9}
function ChatRoom({ roomId }) {
  // ...
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

بهذه الشيفرة، يمكنك التأكد من وجود اتصال نشط دائمًا بخادم الدردشة المحدد حاليًا، *بغض النظر* عن التفاعلات المحددة التي أجراها المستخدم. وسواء فتح المستخدم تطبيقك فحسب، أو اختار غرفة مختلفة، أو انتقل إلى شاشة أخرى ثم عاد، فإن الـ Effect يضمن أن الـ component *سيظل متزامنًا* مع الغرفة المحددة حاليًا، وأنه سيعيد الاتصال [كلما لزم ذلك.](/learn/lifecycle-of-reactive-effects#why-synchronization-may-need-to-happen-more-than-once)

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection, sendMessage } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  function handleSendClick() {
    sendMessage(message);
  }

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input value={message} onChange={e => setMessage(e.target.value)} />
      <button onClick={handleSendClick}>Send</button>
    </>
  );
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
export function sendMessage(message) {
  console.log('🔵 You sent: ' + message);
}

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
input, select { margin-right: 20px; }
```

</Sandpack>

## القيم التفاعلية والمنطق التفاعلي {/*reactive-values-and-reactive-logic*/}

بديهيًا، يمكنك القول إن معالجات الأحداث (event handler) تُطلق دائمًا "يدويًا"، مثل النقر على زر. أما الـ Effects فهي "تلقائية": تعمل ويُعاد تشغيلها بالقدر الذي يلزم للبقاء متزامنة.

هناك طريقة أدق للتفكير في هذا.

تسمى الـ props والحالة (state) والمتغيرات (variable) المصرَّح بها داخل جسم الـ component <CodeStep step={2}>قيمًا تفاعلية (reactive value)</CodeStep>. في هذا المثال، `serverUrl` ليست قيمة تفاعلية، لكن `roomId` و`message` كذلك. فهما تشاركان في تدفق بيانات الـ render:

```js [[2, 3, "roomId"], [2, 4, "message"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // ...
}
```

يمكن أن تتغير القيم التفاعلية كهذه بسبب re-render. فمثلًا، قد يعدّل المستخدم `message` أو يختار `roomId` مختلفًا من قائمة منسدلة. وتستجيب معالجات الأحداث والـ Effects للتغييرات بشكل مختلف:

- **المنطق داخل معالجات الأحداث *ليس تفاعليًا.*** فلن يعمل مرة أخرى ما لم يكرر المستخدم التفاعل نفسه (مثل النقر). ويمكن لمعالجات الأحداث أن تقرأ القيم التفاعلية دون أن "تتفاعل" مع تغيّراتها.
- **المنطق داخل الـ Effects *تفاعلي.*** إذا كان الـ Effect يقرأ قيمة تفاعلية، [فعليك تحديدها كـ dependency.](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) وعندئذٍ، إذا تسبب حدوث re-render في تغيّر تلك القيمة، فسيعيد React تشغيل منطق الـ Effect بالقيمة الجديدة.

لنعد إلى المثال السابق لتوضيح هذا الفرق.

### المنطق داخل معالجات الأحداث ليس تفاعليًا {/*logic-inside-event-handlers-is-not-reactive*/}

انظر إلى هذا السطر من الشيفرة. هل ينبغي أن يكون هذا المنطق تفاعليًا (reactive) أم لا؟

```js [[2, 2, "message"]]
    // ...
    sendMessage(message);
    // ...
```

من منظور المستخدم، **تغيّر `message` _لا_ يعني أنه يريد إرسال رسالة.** بل يعني فقط أنه يكتب. وبعبارة أخرى، ينبغي ألا يكون منطق إرسال الرسالة تفاعليًا. فلا ينبغي أن يعمل مرة أخرى لمجرد أن <CodeStep step={2}>القيمة التفاعلية</CodeStep> تغيّرت. ولهذا مكانه في معالج الحدث (event handler):

```js {2}
  function handleSendClick() {
    sendMessage(message);
  }
```

معالجات الأحداث ليست تفاعلية، لذا ستعمل `sendMessage(message)` فقط عندما ينقر المستخدم زر Send.

### المنطق داخل الـ Effects تفاعلي {/*logic-inside-effects-is-reactive*/}

والآن لنعد إلى هذه الأسطر:

```js [[2, 2, "roomId"]]
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    // ...
```

من منظور المستخدم، **تغيّر `roomId` *يعني* أنه يريد الاتصال بغرفة مختلفة.** وبعبارة أخرى، ينبغي أن يكون منطق الاتصال بالغرفة تفاعليًا (reactive). فأنت *تريد* لهذه الأسطر أن "تواكب" <CodeStep step={2}>القيمة التفاعلية</CodeStep>، وأن تعمل مرة أخرى إذا اختلفت تلك القيمة. ولهذا مكانها في Effect:

```js {2-3}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId]);
```

الـ Effects تفاعلية، لذا ستعمل `createConnection(serverUrl, roomId)` و`connection.connect()` لكل قيمة مختلفة من `roomId`. ويُبقي الـ Effect اتصال الدردشة متزامنًا مع الغرفة المحددة حاليًا.

## استخراج المنطق غير التفاعلي من الـ Effects {/*extracting-non-reactive-logic-out-of-effects*/}

تصبح الأمور أكثر تعقيدًا عندما تريد المزج بين المنطق التفاعلي وغير التفاعلي.

فمثلًا، تخيّل أنك تريد عرض إشعار عندما يتصل المستخدم بالدردشة. تقرأ السمة الحالية (داكنة أو فاتحة) من الـ props لتعرض الإشعار باللون الصحيح:

```js {1,4-6}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    // ...
```

لكن `theme` قيمة تفاعلية (reactive value) (يمكن أن تتغير نتيجة re-render)، و[كل قيمة تفاعلية يقرؤها الـ Effect يجب التصريح بها كـ dependency له.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) فعليك الآن تحديد `theme` كـ dependency للـ Effect:

```js {5,11}
function ChatRoom({ roomId, theme }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      showNotification('Connected!', theme);
    });
    connection.connect();
    return () => {
      connection.disconnect()
    };
  }, [roomId, theme]); // ✅ All dependencies declared
  // ...
```

جرّب هذا المثال وانظر هل تستطيع رصد المشكلة في تجربة المستخدم هذه:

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

عندما يتغير `roomId`، تعيد الدردشة الاتصال كما تتوقع. لكن بما أن `theme` من الـ dependencies أيضًا، فإن الدردشة *تعيد الاتصال كذلك* في كل مرة تبدّل فيها بين السمة الداكنة والفاتحة. وهذا ليس جيدًا!

وبعبارة أخرى، أنت *لا* تريد أن يكون هذا السطر تفاعليًا، رغم أنه داخل Effect (وهو تفاعلي):

```js
      // ...
      showNotification('Connected!', theme);
      // ...
```

تحتاج إلى طريقة لفصل هذا المنطق غير التفاعلي عن الـ Effect التفاعلي المحيط به.

### التصريح بـ Effect Event {/*declaring-an-effect-event*/}

استخدم Hook خاصًا يسمى [`useEffectEvent`](/reference/react/useEffectEvent) لاستخراج هذا المنطق غير التفاعلي (reactive) من الـ Effect:

```js {1,4-6}
import { useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
  // ...
```

هنا يسمى `onConnected` *Effect Event.* وهو جزء من منطق الـ Effect، لكنه يتصرف أكثر بكثير كمعالج حدث (event handler). فالمنطق داخله ليس تفاعليًا، وهو "يرى" دائمًا أحدث قيم الـ props والحالة (state).

يمكنك الآن استدعاء الـ Effect Event `onConnected` من داخل الـ Effect:

```js {2-4,9,13}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

وهذا يحل المشكلة. لاحظ أنك اضطررت إلى *إزالة* `theme` من قائمة الـ dependencies الخاصة بالـ Effect، لأنها لم تعد مستخدمة في الـ Effect. ولا حاجة أيضًا إلى *إضافة* `onConnected` إليها، لأن **الـ Effect Events ليست تفاعلية ويجب حذفها من الـ dependencies.**

تحقق من أن السلوك الجديد يعمل كما تتوقع:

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

يمكنك أن تعدّ الـ Effect Events شبيهة جدًا بمعالجات الأحداث. والفرق الرئيسي أن معالجات الأحداث تعمل استجابةً لتفاعلات المستخدم، بينما تُطلق أنت الـ Effect Events من داخل الـ Effects. وتتيح لك الـ Effect Events "كسر السلسلة" بين تفاعلية الـ Effects والشيفرة التي لا ينبغي أن تكون تفاعلية.

### قراءة أحدث الـ props والحالة باستخدام الـ Effect Events {/*reading-latest-props-and-state-with-effect-events*/}

تتيح لك الـ Effect Events إصلاح أنماط كثيرة قد تميل فيها إلى تعطيل الـ dependency linter.

فمثلًا، لنفترض أن لديك Effect لتسجيل زيارات الصفحة:

```js
function Page() {
  useEffect(() => {
    logVisit();
  }, []);
  // ...
}
```

لاحقًا، تضيف مسارات متعددة إلى موقعك. فيتلقى الـ component `Page` الآن الـ prop `url` الذي يحمل المسار الحالي. وتريد تمرير `url` ضمن استدعاء `logVisit`، لكن الـ dependency linter يشتكي:

```js {1,3}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'url'
  // ...
}
```

فكّر فيما تريد من الشيفرة أن تفعله. أنت *تريد* تسجيل زيارة منفصلة لكل عنوان URL مختلف، لأن كل عنوان يمثل صفحة مختلفة. وبعبارة أخرى، *ينبغي* أن يكون استدعاء `logVisit` هذا تفاعليًا (reactive) بالنسبة إلى `url`. ولهذا من المنطقي في هذه الحالة اتباع الـ linter وإضافة `url` كـ dependency:

```js {4}
function Page({ url }) {
  useEffect(() => {
    logVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

والآن لنفترض أنك تريد تضمين عدد العناصر في سلة التسوق مع كل زيارة صفحة:

```js {2-3,6}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
  }, [url]); // 🔴 React Hook useEffect has a missing dependency: 'numberOfItems'
  // ...
}
```

استخدمت `numberOfItems` داخل الـ Effect، لذا يطلب منك الـ linter إضافتها كـ dependency. لكنك *لا* تريد أن يكون استدعاء `logVisit` تفاعليًا بالنسبة إلى `numberOfItems`. فإذا وضع المستخدم شيئًا في سلة التسوق وتغيّر `numberOfItems`، فهذا *لا يعني* أن المستخدم زار الصفحة مرة أخرى. وبعبارة أخرى، *زيارة الصفحة* هي، بمعنى ما، "حدث" (event). إنها تقع في لحظة زمنية محددة.

قسّم الشيفرة إلى جزأين:

```js {5-7,10}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

هنا `onVisit` هو Effect Event. والشيفرة داخله ليست تفاعلية. ولهذا يمكنك استخدام `numberOfItems` (أو أي قيمة تفاعلية أخرى!) دون القلق من أن يتسبب ذلك في إعادة تنفيذ الشيفرة المحيطة عند حدوث تغييرات.

من ناحية أخرى، يبقى الـ Effect نفسه تفاعليًا. فالشيفرة داخل الـ Effect تستخدم الـ prop `url`، لذا سيُعاد تشغيل الـ Effect بعد كل re-render بقيمة `url` مختلفة. وهذا بدوره سيستدعي الـ Effect Event `onVisit`.

نتيجةً لذلك، ستستدعي `logVisit` عند كل تغيّر في `url`، وستقرأ دائمًا أحدث `numberOfItems`. لكن إذا تغيّر `numberOfItems` وحده، فلن يتسبب ذلك في إعادة تشغيل أي جزء من الشيفرة.

<Note>

ربما تتساءل هل يمكنك استدعاء `onVisit()` دون وسائط (argument) وقراءة `url` داخله:

```js {2,6}
  const onVisit = useEffectEvent(() => {
    logVisit(url, numberOfItems);
  });

  useEffect(() => {
    onVisit();
  }, [url]);
```

سيعمل هذا، لكن الأفضل تمرير `url` هذا إلى الـ Effect Event صراحةً. **بتمرير `url` وسيطًا إلى الـ Effect Event، فأنت تقول إن زيارة صفحة بـ `url` مختلف تمثّل "حدثًا" منفصلًا من منظور المستخدم.** فـ `visitedUrl` هو *جزء* من "الحدث" الذي وقع:

```js {1-2,6}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    onVisit(url);
  }, [url]);
```

وبما أن الـ Effect Event "يطلب" `visitedUrl` صراحةً، فلا يمكنك الآن حذف `url` من الـ dependencies الخاصة بالـ Effect عن غير قصد. فإذا حذفت الـ dependency `url` (فتُحتسب زيارات الصفحات المختلفة زيارة واحدة)، فسيحذّرك الـ linter من ذلك. أنت تريد أن يكون `onVisit` تفاعليًا فيما يخص `url`، لذا بدلًا من قراءة `url` داخله (حيث لن يكون تفاعليًا)، تمرّره *من* الـ Effect.

ويصبح هذا مهمًا بشكل خاص إذا كان هناك منطق غير متزامن (asynchronous) داخل الـ Effect:

```js {6,8}
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, numberOfItems);
  });

  useEffect(() => {
    setTimeout(() => {
      onVisit(url);
    }, 5000); // Delay logging visits
  }, [url]);
```

هنا، يقابل `url` داخل `onVisit` *أحدث* `url` (الذي ربما تغيّر فعلًا)، أما `visitedUrl` فيقابل `url` الذي تسبب أصلًا في تشغيل هذا الـ Effect (واستدعاء `onVisit` هذا).

</Note>

<DeepDive>

#### هل يجوز تعطيل الـ dependency linter بدلًا من ذلك؟ {/*is-it-okay-to-suppress-the-dependency-linter-instead*/}

في قواعد الشيفرة القائمة، قد ترى أحيانًا قاعدة الـ lint معطَّلة هكذا:

```js {expectedErrors: {'react-compiler': [8]}} {7-9}
function Page({ url }) {
  const { items } = useContext(ShoppingCartContext);
  const numberOfItems = items.length;

  useEffect(() => {
    logVisit(url, numberOfItems);
    // 🔴 Avoid suppressing the linter like this:
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  // ...
}
```

نوصي **بألا تعطّل الـ linter أبدًا**.

أول سلبيات تعطيل القاعدة أن React لن يحذّرك بعد ذلك عندما يحتاج الـ Effect إلى "التفاعل" مع dependency جديد تفاعلي (reactive) أدخلته إلى شيفرتك. ففي المثال السابق، أضفت `url` إلى الـ dependencies *لأن* React ذكّرك بذلك. ولن تتلقى مثل هذه التذكيرات عن أي تعديلات مستقبلية على ذلك الـ Effect إذا عطّلت الـ linter. وهذا يؤدي إلى أخطاء.

إليك مثالًا على خطأ محيّر سببه تعطيل الـ linter. في هذا المثال، يُفترض أن تقرأ الدالة `handleMove` القيمة الحالية لمتغير الحالة (state variable) `canMove` لتقرر هل ينبغي أن تتبع النقطة المؤشر. لكن `canMove` تكون دائمًا `true` داخل `handleMove`.

هل ترى السبب؟

<Sandpack>

```js {expectedErrors: {'react-compiler': [16]}}
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  function handleMove(e) {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  }

  useEffect(() => {
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <label>
        <input type="checkbox"
          checked={canMove}
          onChange={e => setCanMove(e.target.checked)}
        />
        The dot is allowed to move
      </label>
      <hr />
      <div style={{
        position: 'absolute',
        backgroundColor: 'pink',
        borderRadius: '50%',
        opacity: 0.6,
        transform: `translate(${position.x}px, ${position.y}px)`,
        pointerEvents: 'none',
        left: -20,
        top: -20,
        width: 40,
        height: 40,
      }} />
    </>
  );
}
```

```css
body {
  height: 200px;
}
```

</Sandpack>


مشكلة هذه الشيفرة هي تعطيل الـ dependency linter. فإذا أزلت التعطيل، سترى أن هذا الـ Effect ينبغي أن يعتمد على الدالة `handleMove`. وهذا منطقي: فـ `handleMove` مصرَّح بها داخل جسم الـ component، مما يجعلها قيمة تفاعلية. وكل قيمة تفاعلية يجب تحديدها كـ dependency، وإلا فقد تصبح قديمة مع الوقت!

لقد "كذب" كاتب الشيفرة الأصلية على React بقوله إن الـ Effect لا يعتمد (`[]`) على أي قيم تفاعلية. ولهذا لم يعد React مزامنة الـ Effect بعد تغيّر `canMove` (وتغيّر `handleMove` معها). وبما أن React لم يعد مزامنة الـ Effect، فإن `handleMove` المرتبطة مستمعًا (listener) هي الدالة `handleMove` التي أُنشئت أثناء الـ render الأول. وأثناء الـ render الأول كانت `canMove` تساوي `true`، ولهذا ستظل `handleMove` من الـ render الأول ترى تلك القيمة إلى الأبد.

**إذا لم تعطّل الـ linter أبدًا، فلن ترى مشكلات القيم القديمة أبدًا.**

مع `useEffectEvent`، لا حاجة إلى "الكذب" على الـ linter، وتعمل الشيفرة كما تتوقع:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  const onMove = useEffectEvent(e => {
    if (canMove) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
  });

  useEffect(() => {
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <>
      <label>
        <input type="checkbox"
          checked={canMove}
          onChange={e => setCanMove(e.target.checked)}
        />
        The dot is allowed to move
      </label>
      <hr />
      <div style={{
        position: 'absolute',
        backgroundColor: 'pink',
        borderRadius: '50%',
        opacity: 0.6,
        transform: `translate(${position.x}px, ${position.y}px)`,
        pointerEvents: 'none',
        left: -20,
        top: -20,
        width: 40,
        height: 40,
      }} />
    </>
  );
}
```

```css
body {
  height: 200px;
}
```

</Sandpack>

هذا لا يعني أن `useEffectEvent` هو *دائمًا* الحل الصحيح. ينبغي أن تطبّقه فقط على أسطر الشيفرة التي لا تريدها تفاعلية. ففي الـ sandbox أعلاه، لم تكن تريد أن تكون شيفرة الـ Effect تفاعلية فيما يخص `canMove`. ولهذا كان من المنطقي استخراج Effect Event.

اقرأ [إزالة الـ dependencies من الـ Effect](/learn/removing-effect-dependencies) للاطلاع على بدائل صحيحة أخرى لتعطيل الـ linter.

</DeepDive>

### قيود الـ Effect Events {/*limitations-of-effect-events*/}

الـ Effect Events محدودة جدًا في طريقة استخدامها:

* **لا تستدعِها إلا من داخل الـ Effects.**
* **لا تمرّرها أبدًا إلى components أو Hooks أخرى.**

فمثلًا، لا تصرّح بـ Effect Event وتمرّره هكذا:

```js {4-6,8}
function Timer() {
  const [count, setCount] = useState(0);

  const onTick = useEffectEvent(() => {
    setCount(count + 1);
  });

  useTimer(onTick, 1000); // 🔴 Avoid: Passing Effect Events

  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  useEffect(() => {
    const id = setInterval(() => {
      callback();
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay, callback]); // Need to specify "callback" in dependencies
}
```

بل صرّح دائمًا بالـ Effect Events مباشرةً بجانب الـ Effects التي تستخدمها:

```js {10-12,16,21}
function Timer() {
  const [count, setCount] = useState(0);
  useTimer(() => {
    setCount(count + 1);
  }, 1000);
  return <h1>{count}</h1>
}

function useTimer(callback, delay) {
  const onTick = useEffectEvent(() => {
    callback();
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick(); // ✅ Good: Only called locally inside an Effect
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delay]); // No need to specify "onTick" (an Effect Event) as a dependency
}
```

الـ Effect Events "قطع" غير تفاعلية من شيفرة الـ Effect. ويجب أن تكون بجانب الـ Effect الذي يستخدمها.

<Recap>

- تعمل معالجات الأحداث (event handler) استجابةً لتفاعلات محددة.
- تعمل الـ Effects كلما احتيج إلى المزامنة.
- المنطق داخل معالجات الأحداث ليس تفاعليًا (reactive).
- المنطق داخل الـ Effects تفاعلي.
- يمكنك نقل المنطق غير التفاعلي من الـ Effects إلى الـ Effect Events.
- لا تستدعِ الـ Effect Events إلا من داخل الـ Effects.
- لا تمرّر الـ Effect Events إلى components أو Hooks أخرى.

</Recap>

<Challenges>

#### أصلح متغيرًا لا تُحدَّث قيمته {/*fix-a-variable-that-doesnt-update*/}

يحتفظ هذا الـ component `Timer` بمتغير الحالة (state variable) `count` الذي يزداد كل ثانية. والقيمة التي يزداد بها مخزَّنة في متغير الحالة `increment`. يمكنك التحكم في المتغير `increment` بزرّي الزائد والناقص.

لكن مهما نقرت زر الزائد، يظل العدّاد يزداد بواحد كل ثانية. ما الخطأ في هذه الشيفرة؟ لماذا تساوي `increment` دائمًا `1` داخل شيفرة الـ Effect؟ اعثر على الخطأ وأصلحه.

<Hint>

لإصلاح هذه الشيفرة، يكفي اتباع القواعد.

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

كالمعتاد، عندما تبحث عن أخطاء في الـ Effects، ابدأ بالبحث عن حالات تعطيل الـ linter.

إذا أزلت تعليق التعطيل، فسيخبرك React بأن شيفرة هذا الـ Effect تعتمد على `increment`، لكنك "كذبت" على React بادعائك أن هذا الـ Effect لا يعتمد على أي قيم تفاعلية (reactive) (`[]`). أضف `increment` إلى مصفوفة (array) الـ dependencies:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

الآن، عندما يتغير `increment`، سيعيد React مزامنة الـ Effect، مما سيعيد تشغيل الفاصل الزمني (interval).

</Solution>

#### أصلح عدّادًا يتجمّد {/*fix-a-freezing-counter*/}

يحتفظ هذا الـ component `Timer` بمتغير الحالة `count` الذي يزداد كل ثانية. والقيمة التي يزداد بها مخزَّنة في متغير الحالة `increment`، الذي يمكنك التحكم فيه بزرّي الزائد والناقص. فمثلًا، جرّب الضغط على زر الزائد تسع مرات، ولاحظ أن `count` تزداد الآن كل ثانية بعشرة بدلًا من واحد.

هناك مشكلة صغيرة في واجهة المستخدم هذه. قد تلاحظ أنك إذا واصلت الضغط على زر الزائد أو زر الناقص بسرعة أكبر من مرة في الثانية، يبدو أن المؤقت نفسه يتوقف. ولا يستأنف إلا بعد مرور ثانية على آخر مرة ضغطت فيها أيًّا من الزرّين. اعثر على سبب حدوث ذلك، وأصلح المشكلة بحيث يعمل المؤقت *كل* ثانية دون انقطاع.

<Hint>

يبدو أن الـ Effect الذي يُنشئ المؤقت "يتفاعل" مع قيمة `increment`. هل يحتاج السطر الذي يستخدم القيمة الحالية لـ `increment` لاستدعاء `setCount` إلى أن يكون تفاعليًا (reactive) فعلًا؟

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + increment);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [increment]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

تكمن المشكلة في أن الشيفرة داخل الـ Effect تستخدم متغير الحالة `increment`. وبما أنه من الـ dependencies الخاصة بالـ Effect، فإن كل تغيّر في `increment` يجعل الـ Effect يعيد المزامنة، مما يؤدي إلى مسح الفاصل الزمني (interval). وإذا واصلت مسح الفاصل في كل مرة قبل أن تتاح له فرصة العمل، فسيبدو كأن المؤقت قد توقف.

لحل المشكلة، استخرج Effect Event باسم `onTick` من الـ Effect:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Every second, increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
    </>
  );
}
```


```css
button { margin: 10px; }
```

</Sandpack>

وبما أن `onTick` هو Effect Event، فإن الشيفرة داخله ليست تفاعلية. فتغيّر `increment` لا يُطلق أي Effects.

</Solution>

#### أصلح تأخيرًا غير قابل للتعديل {/*fix-a-non-adjustable-delay*/}

في هذا المثال، يمكنك تخصيص مدة تأخير الفاصل الزمني (interval). وهي مخزَّنة في متغير الحالة `delay` الذي يحدّثه زرّان. لكن حتى لو ضغطت زر "plus 100 ms" حتى تصبح `delay` تساوي 1000 ميلي ثانية (أي ثانية واحدة)، ستلاحظ أن المؤقت لا يزال يزداد بسرعة كبيرة (كل 100 ميلي ثانية). كأن تغييراتك على `delay` مُتجاهَلة. اعثر على الخطأ وأصلحه.

<Hint>

الشيفرة داخل الـ Effect Events ليست تفاعلية (reactive). هل هناك حالات *تريد* فيها إعادة تشغيل استدعاء `setInterval`؟

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  const onMount = useEffectEvent(() => {
    return setInterval(() => {
      onTick();
    }, delay);
  });

  useEffect(() => {
    const id = onMount();
    return () => {
      clearInterval(id);
    }
  }, []);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```


```css
button { margin: 10px; }
```

</Sandpack>

<Solution>

مشكلة المثال أعلاه أنه استخرج Effect Event يسمى `onMount` دون التفكير فيما ينبغي أن تفعله الشيفرة فعلًا. ينبغي ألا تستخرج الـ Effect Events إلا لسبب محدد: عندما تريد جعل جزء من شيفرتك غير تفاعلي. لكن استدعاء `setInterval` *ينبغي* أن يكون تفاعليًا فيما يخص متغير الحالة `delay`. فإذا تغيّر `delay`، فأنت تريد إنشاء الفاصل الزمني من الصفر! ولإصلاح هذه الشيفرة، أعِد كل الشيفرة التفاعلية إلى داخل الـ Effect:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);
  const [delay, setDelay] = useState(100);

  const onTick = useEffectEvent(() => {
    setCount(c => c + increment);
  });

  useEffect(() => {
    const id = setInterval(() => {
      onTick();
    }, delay);
    return () => {
      clearInterval(id);
    }
  }, [delay]);

  return (
    <>
      <h1>
        Counter: {count}
        <button onClick={() => setCount(0)}>Reset</button>
      </h1>
      <hr />
      <p>
        Increment by:
        <button disabled={increment === 0} onClick={() => {
          setIncrement(i => i - 1);
        }}>–</button>
        <b>{increment}</b>
        <button onClick={() => {
          setIncrement(i => i + 1);
        }}>+</button>
      </p>
      <p>
        Increment delay:
        <button disabled={delay === 100} onClick={() => {
          setDelay(d => d - 100);
        }}>–100 ms</button>
        <b>{delay} ms</b>
        <button onClick={() => {
          setDelay(d => d + 100);
        }}>+100 ms</button>
      </p>
    </>
  );
}
```

```css
button { margin: 10px; }
```

</Sandpack>

بوجه عام، ينبغي أن تشكّ في الدوال (function) مثل `onMount` التي تركّز على *توقيت* الشيفرة بدلًا من *غرضها*. فقد تبدو "أكثر وصفًا" في البداية، لكنها تحجب قصدك. وكقاعدة عامة، ينبغي أن تقابل الـ Effect Events شيئًا يحدث من منظور *المستخدم*. فمثلًا، `onMessage` و`onTick` و`onVisit` و`onConnected` أسماء جيدة للـ Effect Events. فالشيفرة داخلها على الأرجح لن تحتاج إلى أن تكون تفاعلية. أما `onMount` و`onUpdate` و`onUnmount` و`onAfterRender` فهي عامة جدًا بحيث يسهل أن تضع داخلها عن غير قصد شيفرة *ينبغي* أن تكون تفاعلية. ولهذا ينبغي أن تسمّي الـ Effect Events بحسب *ما يظن المستخدم أنه حدث،* لا بحسب وقت تشغيل الشيفرة.

</Solution>

#### أصلح إشعارًا متأخرًا {/*fix-a-delayed-notification*/}

عندما تنضم إلى غرفة دردشة، يعرض هذا الـ component إشعارًا. لكنه لا يعرض الإشعار فورًا. بل يُؤخَّر الإشعار اصطناعيًا ثانيتين ليتيح للمستخدم فرصة التجول في الواجهة.

هذا يكاد يعمل، لكن فيه خطأ. جرّب تغيير القائمة المنسدلة من "general" إلى "travel" ثم إلى "music" بسرعة كبيرة. إذا فعلت ذلك بسرعة كافية، فسترى إشعارين (كما هو متوقع!) لكن *كليهما* سيعرض "Welcome to music".

أصلحه بحيث ترى عند التبديل من "general" إلى "travel" ثم إلى "music" بسرعة كبيرة إشعارين: الأول "Welcome to travel" والثاني "Welcome to music". (وللتحدي الإضافي، بافتراض أنك جعلت الإشعارات *بالفعل* تعرض الغرف الصحيحة، غيّر الشيفرة بحيث يُعرض الإشعار الأخير فقط.)

<Hint>

يعرف الـ Effect بأي غرفة اتصل. هل هناك أي معلومة قد ترغب في تمريرها إلى الـ Effect Event؟

</Hint>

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
    showNotification('Welcome to ' + roomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected();
      }, 2000);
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

<Solution>

داخل الـ Effect Event، تكون `roomId` هي القيمة *وقت استدعاء الـ Effect Event.*

يُستدعى الـ Effect Event بتأخير ثانيتين. فإذا بدّلت بسرعة من غرفة travel إلى غرفة music، فبحلول وقت ظهور إشعار غرفة travel تكون `roomId` قد أصبحت `"music"`. ولهذا يقول الإشعاران "Welcome to music".

لإصلاح المشكلة، بدلًا من قراءة *أحدث* `roomId` داخل الـ Effect Event، اجعلها معاملًا (parameter) للـ Effect Event، مثل `connectedRoomId` أدناه. ثم مرّر `roomId` من الـ Effect باستدعاء `onConnected(roomId)`:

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
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.on('connected', () => {
      setTimeout(() => {
        onConnected(roomId);
      }, 2000);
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

الـ Effect الذي كانت فيه `roomId` تساوي `"travel"` (فاتصل بغرفة `"travel"`) سيعرض إشعار `"travel"`. والـ Effect الذي كانت فيه `roomId` تساوي `"music"` (فاتصل بغرفة `"music"`) سيعرض إشعار `"music"`. وبعبارة أخرى، `connectedRoomId` تأتي من الـ Effect التفاعلي (reactive)، بينما تستخدم `theme` دائمًا أحدث قيمة.

لحل التحدي الإضافي، احفظ معرّف مهلة الإشعار وامسحه في دالة التنظيف (cleanup function) الخاصة بالـ Effect:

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
  const onConnected = useEffectEvent(connectedRoomId => {
    showNotification('Welcome to ' + connectedRoomId, theme);
  });

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    let notificationTimeoutId;
    connection.on('connected', () => {
      notificationTimeoutId = setTimeout(() => {
        onConnected(roomId);
      }, 2000);
    });
    connection.connect();
    return () => {
      connection.disconnect();
      if (notificationTimeoutId !== undefined) {
        clearTimeout(notificationTimeoutId);
      }
    };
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

هذا يضمن إلغاء الإشعارات المجدولة بالفعل (لكن لم تُعرض بعد) عند تغيير الغرف.

</Solution>

</Challenges>
