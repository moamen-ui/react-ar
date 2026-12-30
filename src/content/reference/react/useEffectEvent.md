---
title: useEffectEvent
---

<Intro>

`useEffectEvent` هو Hook في React يتيح لك فصل الأحداث (event) عن الـ Effects.

```js
const onEvent = useEffectEvent(callback)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useEffectEvent(callback)` {/*useeffectevent*/}

استدعِ `useEffectEvent` في المستوى الأعلى من الـ component لإنشاء Effect Event.

```js {4,6}
import { useEffectEvent, useEffect } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
}
```

تشكّل الـ Effect Events جزءًا من منطق الـ Effect، لكن سلوكها أقرب إلى معالج الحدث (event handler). فهي "ترى" دائمًا أحدث القيم من الـ render، مثل الـ props والحالة (state)، دون إعادة مزامنة الـ Effect، ولذلك تُستثنى من الـ dependencies الخاصة بالـ Effect. اطّلع على [فصل الأحداث عن الـ Effects](/learn/separating-events-from-effects#extracting-non-reactive-logic-out-of-effects) لمعرفة المزيد.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `callback`: دالة (function) تحتوي على منطق الـ Effect Event. يمكن للدالة أن تقبل أي عدد من الوسائط (argument) وأن تُرجع أي قيمة. وعند استدعاء دالة الـ Effect Event المُرجعة، يصل `callback` دائمًا إلى أحدث قيم الـ render التي عمل React commit لها وقت الاستدعاء.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useEffectEvent` دالة (function) Effect Event لها توقيع النوع (type) نفسه الخاص بـ `callback`.

يمكنك استدعاء هذه الدالة داخل `useEffect` أو `useLayoutEffect` أو `useInsertionEffect`، أو من داخل Effect Events أخرى في الـ component نفسه.

#### محاذير {/*caveats*/}

* `useEffectEvent` هو Hook، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الـ Effect Event إليه.
* لا يمكن استدعاء الـ Effect Events إلا من داخل الـ Effects أو من Effect Events أخرى. لا تستدعها أثناء الـ render ولا تمررها إلى components أو Hooks أخرى. يفرض الـ linter [`eslint-plugin-react-hooks`](/reference/eslint-plugin-react-hooks) هذا القيد.
* لا تستخدم `useEffectEvent` لتجنب ذكر الـ dependencies في مصفوفة الـ dependencies الخاصة بالـ Effect. فهذا يخفي الأخطاء ويجعل شيفرتك أصعب فهمًا. استخدمه فقط للمنطق الذي هو فعلًا حدث (event) يُطلَق من الـ Effects.
* دوال (function) الـ Effect Events ليس لها هوية ثابتة. وتتغير هويتها عمدًا في كل render.

<DeepDive>

#### لماذا الـ Effect Events غير ثابتة؟ {/*why-are-effect-events-not-stable*/}

على عكس دوال الضبط (set function) `set` من `useState` أو الـ refs، ليس لدوال الـ Effect Events هوية ثابتة. وتتغير هويتها عمدًا في كل render:

```js
// 🔴 Wrong: including Effect Event in dependencies
useEffect(() => {
  onSomething();
}, [onSomething]); // ESLint will warn about this
```

هذا قرار تصميمي مقصود. فالـ Effect Events مخصصة لأن تُستدعى من داخل الـ Effects في الـ component نفسه فقط. وبما أنه لا يمكنك استدعاؤها إلا محليًا، ولا يمكنك تمريرها إلى components أخرى أو إدراجها في مصفوفات الـ dependencies، فلن تفيد الهوية الثابتة في شيء، بل ستُخفي الأخطاء فعليًا.

تعمل الهوية غير الثابتة كتأكيد (assertion) وقت التشغيل (runtime): إذا اعتمدت شيفرتك على هوية الدالة بطريقة خاطئة، فسترى الـ Effect يُعاد تشغيله في كل render، فيصبح الخطأ واضحًا.

ويعزز هذا التصميم فكرة أن الـ Effect Events تنتمي مفاهيميًا إلى Effect معيّن، وليست API عامة الغرض للانسحاب من التفاعلية (reactivity).

</DeepDive>

---

## الاستخدام {/*usage*/}


### استخدام حدث داخل Effect {/*using-an-event-in-an-effect*/}

استدعِ `useEffectEvent` في المستوى الأعلى من الـ component لإنشاء *Effect Event*:


```js [[1, 1, "onConnected"]]
const onConnected = useEffectEvent(() => {
  if (!muted) {
    showNotification('Connected!');
  }
});
```

يقبل `useEffectEvent` دالة `event callback` ويُرجع <CodeStep step={1}>Effect Event</CodeStep>. والـ Effect Event دالة (function) يمكن استدعاؤها داخل الـ Effects دون أن يعيد الـ Effect الاتصال:

```js [[1, 3, "onConnected"]]
useEffect(() => {
  const connection = createConnection(roomId);
  connection.on('connected', onConnected);
  connection.connect();
  return () => {
    connection.disconnect();
  }
}, [roomId]);
```

بما أن `onConnected` <CodeStep step={1}>Effect Event</CodeStep>، فإن `muted` و`onConnected` ليسا ضمن الـ dependencies الخاصة بالـ Effect.

<Pitfall>

##### لا تستخدم الـ Effect Events لتخطي الـ dependencies {/*pitfall-skip-dependencies*/}

قد يغريك استخدام `useEffectEvent` لتجنب إدراج dependencies تظنها "غير ضرورية". لكن هذا يخفي الأخطاء ويجعل شيفرتك أصعب فهمًا:

```js
// 🔴 Wrong: Using Effect Events to hide dependencies
const logVisit = useEffectEvent(() => {
  log(pageUrl);
});

useEffect(() => {
  logVisit()
}, []); // Missing pageUrl means you miss logs
```

إذا كان من المفترض أن تتسبب قيمة ما في إعادة تشغيل الـ Effect، فأبقها ضمن الـ dependencies. استخدم الـ Effect Events فقط للمنطق الذي لا ينبغي فعلًا أن يعيد تشغيل الـ Effect.

اطّلع على [فصل الأحداث (event) عن الـ Effects](/learn/separating-events-from-effects) لمعرفة المزيد.

</Pitfall>

---

### استخدام مؤقّت مع أحدث القيم {/*using-a-timer-with-latest-values*/}

عند استخدام `setInterval` أو `setTimeout` في Effect، كثيرًا ما تريد قراءة أحدث القيم من الـ render دون إعادة تشغيل المؤقّت كلما تغيرت تلك القيم.

يزيد هذا العدّاد `count` بقيمة `increment` الحالية كل ثانية. ويقرأ الـ Effect Event `onTick` أحدث قيمتين لـ `count` و`increment` دون أن يتسبب في إعادة تشغيل الفاصل الزمني:

<Sandpack>

```js
import { useState, useEffect, useEffectEvent } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  const onTick = useEffectEvent(() => {
    setCount(count + increment);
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

جرّب تغيير قيمة الزيادة أثناء عمل المؤقّت. يستخدم العدّاد قيمة الزيادة الجديدة فورًا، بينما يواصل المؤقّت العمل بسلاسة دون إعادة تشغيل.

---

### استخدام مستمع حدث مع أحدث القيم {/*using-an-event-listener-with-latest-values*/}

عند إعداد مستمع حدث (event listener) في Effect، كثيرًا ما تحتاج إلى قراءة أحدث القيم من الـ render داخل الـ callback. وبدون `useEffectEvent` ستضطر إلى إدراج هذه القيم في الـ dependencies، فيُزال المستمع ويُضاف من جديد عند كل تغيير.

يعرض هذا المثال نقطة تتبع المؤشر، لكن فقط عند تفعيل "Can move". ويقرأ الـ Effect Event `onMove` دائمًا أحدث قيمة لـ `canMove` دون إعادة تشغيل الـ Effect:

<Sandpack>

```js
import { useState, useEffect, useEffectEvent } from 'react';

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
        <input
          type="checkbox"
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

بدّل حالة مربع الاختيار وحرّك المؤشر. تستجيب النقطة فورًا لحالة (state) مربع الاختيار، بينما يُعدّ مستمع الحدث مرة واحدة فقط عند عمل mount للـ component.

---

### تجنب إعادة الاتصال بالأنظمة الخارجية {/*showing-a-notification-without-reconnecting*/}

من الحالات الشائعة لاستخدام `useEffectEvent` أن تريد فعل شيء استجابةً لـ Effect، لكن هذا "الشيء" يعتمد على قيمة لا تريد التفاعل معها.

في هذا المثال يتصل component دردشة بغرفة ويعرض إشعارًا عند الاتصال. ويمكن للمستخدم كتم الإشعارات بمربع اختيار. لكنك لا تريد إعادة الاتصال بغرفة الدردشة كلما غيّر المستخدم الإعدادات:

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
import { useState, useEffect, useEffectEvent } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

function ChatRoom({ roomId, muted }) {
  const onConnected = useEffectEvent((roomId) => {
    console.log('✅ Connected to ' + roomId + ' (muted: ' + muted + ')');
    if (!muted) {
      showNotification('Connected to ' + roomId);
    }
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    console.log('⏳ Connecting to ' + roomId + '...');
    connection.on('connected', () => {
      onConnected(roomId);
    });
    connection.connect();
    return () => {
      console.log('❌ Disconnected from ' + roomId);
      connection.disconnect();
    }
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [muted, setMuted] = useState(false);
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
          checked={muted}
          onChange={e => setMuted(e.target.checked)}
        />
        Mute notifications
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        muted={muted}
      />
    </>
  );
}
```

```js src/chat.js
const serverUrl = 'https://localhost:1234';

export function createConnection(roomId) {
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

جرّب تبديل الغرف. تعيد الدردشة الاتصال وتعرض إشعارًا. الآن اكتم الإشعارات. وبما أن `muted` تُقرأ داخل الـ Effect Event لا داخل الـ Effect نفسه، تبقى الدردشة متصلة.

---

### استخدام الـ Effect Events في الـ custom Hooks {/*using-effect-events-in-custom-hooks*/}

يمكنك استخدام `useEffectEvent` داخل الـ custom Hooks الخاصة بك. وهذا يتيح لك إنشاء Hooks قابلة لإعادة الاستخدام تغلّف الـ Effects مع إبقاء بعض القيم غير تفاعلية (reactive):

<Sandpack>

```js
import { useState, useEffect, useEffectEvent } from 'react';

function useInterval(callback, delay) {
  const onTick = useEffectEvent(callback);

  useEffect(() => {
    if (delay === null) {
      return;
    }
    const id = setInterval(() => {
      onTick();
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
}

function Counter({ incrementBy }) {
  const [count, setCount] = useState(0);

  useInterval(() => {
    setCount(c => c + incrementBy);
  }, 1000);

  return (
    <div>
      <h2>Count: {count}</h2>
      <p>Incrementing by {incrementBy} every second</p>
    </div>
  );
}

export default function App() {
  const [incrementBy, setIncrementBy] = useState(1);

  return (
    <>
      <label>
        Increment by:{' '}
        <select
          value={incrementBy}
          onChange={(e) => setIncrementBy(Number(e.target.value))}
        >
          <option value={1}>1</option>
          <option value={5}>5</option>
          <option value={10}>10</option>
        </select>
      </label>
      <hr />
      <Counter incrementBy={incrementBy} />
    </>
  );
}
```

```css
label { display: block; margin-bottom: 8px; }
```

</Sandpack>

في هذا المثال، `useInterval` هو custom Hook ينشئ فاصلًا زمنيًا. والـ `callback` الممرر إليه مغلّف بـ Effect Event، لذلك لا يُعاد ضبط الفاصل الزمني حتى لو مُرر `callback` جديد في كل render.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "A function wrapped in useEffectEvent can't be called during rendering" {/*cant-call-during-rendering*/}

يعني هذا الخطأ أنك تستدعي دالة (function) Effect Event أثناء مرحلة الـ render للـ component. لا يمكن استدعاء الـ Effect Events إلا من داخل الـ Effects أو من Effect Events أخرى.

```js
function MyComponent({ data }) {
  const onLog = useEffectEvent(() => {
    console.log(data);
  });

  // 🔴 Wrong: calling during render
  onLog();

  // ✅ Correct: call from an Effect
  useEffect(() => {
    onLog();
  }, []);

  return <div>{data}</div>;
}
```

إذا احتجت إلى تشغيل منطق أثناء الـ render، فلا تغلّفه بـ `useEffectEvent`. استدعِ المنطق مباشرةً أو انقله إلى Effect.

---

### تظهر لي رسالة خطأ lint: "Functions returned from useEffectEvent must not be included in the dependency array" {/*effect-event-in-deps*/}

إذا ظهر لك تحذير مثل "Functions returned from `useEffectEvent` must not be included in the dependency array"، فأزل الـ Effect Event من الـ dependencies:

```js
const onSomething = useEffectEvent(() => {
  // ...
});

// 🔴 Wrong: Effect Event in dependencies
useEffect(() => {
  onSomething();
}, [onSomething]);

// ✅ Correct: no Effect Event in dependencies
useEffect(() => {
  onSomething();
}, []);
```

صُممت الـ Effect Events لتُستدعى من الـ Effects دون إدراجها في الـ dependencies. ويفرض الـ linter ذلك لأن هوية الدالة (function) [غير ثابتة عمدًا](#why-are-effect-events-not-stable). وإدراجها سيجعل الـ Effect يُعاد تشغيله في كل render.

---

### تظهر لي رسالة خطأ lint: "... is a function created with useEffectEvent, and can only be called from Effects" {/*effect-event-called-outside-effect*/}

إذا ظهر لك تحذير مثل "... is a function created with React Hook `useEffectEvent`, and can only be called from Effects and Effect Events"، فأنت تستدعي الدالة (function) من المكان الخطأ:

```js
const onSomething = useEffectEvent(() => {
  console.log(value);
});

// 🔴 Wrong: calling from event handler
function handleClick() {
  onSomething();
}

// 🔴 Wrong: passing to child component
return <Child onSomething={onSomething} />;

// ✅ Correct: calling from Effect
useEffect(() => {
  onSomething();
}, []);
```

صُممت الـ Effect Events خصيصًا لتُستخدم في الـ Effects المحلية للـ component الذي عُرّفت فيه. وإذا احتجت إلى callback لمعالجات الأحداث (event handler) أو لتمريرها إلى الـ children، فاستخدم دالة عادية أو `useCallback` بدلًا من ذلك.