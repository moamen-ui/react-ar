---
title: useEffectEvent
---

<Intro>

`useEffectEvent` خطّاف (Hook) في React يتيح لك فصل الأحداث عن التأثيرات (Effects).

```js
const onEvent = useEffectEvent(callback)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useEffectEvent(callback)` {/*useeffectevent*/}

استدعِ `useEffectEvent` في المستوى الأعلى من المكوّن (component) لإنشاء حدث تأثير (Effect Event).

```js {4,6}
import { useEffectEvent, useEffect } from 'react';

function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });
}
```

أحداث التأثير جزء من منطق التأثير، لكن سلوكها أقرب إلى معالج الحدث. فهي "ترى" دائمًا أحدث القيم من التصيير (مثل الخصائص (props) والحالة (state)) دون إعادة مزامنة التأثير، ولذلك تُستثنى من تبعيات التأثير. اطّلع على [فصل الأحداث عن التأثيرات](/learn/separating-events-from-effects#extracting-non-reactive-logic-out-of-effects) لمعرفة المزيد.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `callback`: دالة تحتوي على منطق حدث التأثير. يمكن للدالة أن تقبل أي عدد من الوسائط وأن تُرجع أي قيمة. وعند استدعاء دالة حدث التأثير المُرجعة، يصل `callback` دائمًا إلى أحدث القيم الملتزمة (committed) من التصيير وقت الاستدعاء.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useEffectEvent` دالة حدث تأثير لها توقيع النوع نفسه الخاص بـ `callback`.

يمكنك استدعاء هذه الدالة داخل `useEffect` أو `useLayoutEffect` أو `useInsertionEffect`، أو من داخل أحداث تأثير أخرى في المكوّن نفسه.

#### محاذير {/*caveats*/}

* `useEffectEvent` خطّاف، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من المكوّن** أو من خطّافاتك الخاصة. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فاستخرج مكوّنًا جديدًا وانقل حدث التأثير إليه.
* لا يمكن استدعاء أحداث التأثير إلا من داخل التأثيرات أو أحداث تأثير أخرى. لا تستدعها أثناء التصيير ولا تمررها إلى مكوّنات أو خطّافات أخرى. تفرض أداة الفحص [`eslint-plugin-react-hooks`](/reference/eslint-plugin-react-hooks) هذا القيد.
* لا تستخدم `useEffectEvent` لتجنب ذكر التبعيات في مصفوفة تبعيات التأثير. فهذا يخفي الأخطاء ويجعل شيفرتك أصعب فهمًا. استخدمه فقط للمنطق الذي هو فعلًا حدث يُطلَق من التأثيرات.
* دوال أحداث التأثير ليس لها هوية ثابتة. وتتغير هويتها عمدًا في كل تصيير.

<DeepDive>

#### لماذا أحداث التأثير غير ثابتة؟ {/*why-are-effect-events-not-stable*/}

على عكس دوال الضبط `set` من `useState` أو المراجع (refs)، ليس لدوال أحداث التأثير هوية ثابتة. وتتغير هويتها عمدًا في كل تصيير:

```js
// 🔴 Wrong: including Effect Event in dependencies
useEffect(() => {
  onSomething();
}, [onSomething]); // ESLint will warn about this
```

هذا قرار تصميمي مقصود. فأحداث التأثير مخصصة لأن تُستدعى من داخل التأثيرات في المكوّن نفسه فقط. وبما أنه لا يمكنك استدعاؤها إلا محليًا، ولا يمكنك تمريرها إلى مكوّنات أخرى أو إدراجها في مصفوفات التبعيات، فلن تفيد الهوية الثابتة في شيء، بل ستُخفي الأخطاء فعليًا.

تعمل الهوية غير الثابتة كتأكيد (assertion) وقت التشغيل: إذا اعتمدت شيفرتك على هوية الدالة بطريقة خاطئة، فسترى التأثير يُعاد تشغيله في كل تصيير، فيصبح الخطأ واضحًا.

ويعزز هذا التصميم فكرة أن أحداث التأثير تنتمي مفاهيميًا إلى تأثير معيّن، وليست واجهة عامة الغرض للانسحاب من التفاعلية (reactivity).

</DeepDive>

---

## الاستخدام {/*usage*/}


### استخدام حدث داخل تأثير {/*using-an-event-in-an-effect*/}

استدعِ `useEffectEvent` في المستوى الأعلى من المكوّن لإنشاء *حدث تأثير (Effect Event)*:


```js [[1, 1, "onConnected"]]
const onConnected = useEffectEvent(() => {
  if (!muted) {
    showNotification('Connected!');
  }
});
```

يقبل `useEffectEvent` دالة استدعاء للحدث (`event callback`) ويُرجع <CodeStep step={1}>حدث تأثير</CodeStep>. وحدث التأثير دالة يمكن استدعاؤها داخل التأثيرات دون أن يعيد التأثير الاتصال:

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

بما أن `onConnected` <CodeStep step={1}>حدث تأثير</CodeStep>، فإن `muted` و`onConnected` ليسا ضمن تبعيات التأثير.

<Pitfall>

##### لا تستخدم أحداث التأثير لتخطي التبعيات {/*pitfall-skip-dependencies*/}

قد يغريك استخدام `useEffectEvent` لتجنب إدراج تبعيات تظنها "غير ضرورية". لكن هذا يخفي الأخطاء ويجعل شيفرتك أصعب فهمًا:

```js
// 🔴 Wrong: Using Effect Events to hide dependencies
const logVisit = useEffectEvent(() => {
  log(pageUrl);
});

useEffect(() => {
  logVisit()
}, []); // Missing pageUrl means you miss logs
```

إذا كان من المفترض أن تتسبب قيمة ما في إعادة تشغيل التأثير، فأبقها ضمن التبعيات. استخدم أحداث التأثير فقط للمنطق الذي لا ينبغي فعلًا أن يعيد تشغيل التأثير.

اطّلع على [فصل الأحداث عن التأثيرات](/learn/separating-events-from-effects) لمعرفة المزيد.

</Pitfall>

---

### استخدام مؤقّت مع أحدث القيم {/*using-a-timer-with-latest-values*/}

عند استخدام `setInterval` أو `setTimeout` في تأثير، كثيرًا ما تريد قراءة أحدث القيم من التصيير دون إعادة تشغيل المؤقّت كلما تغيرت تلك القيم.

يزيد هذا العدّاد `count` بقيمة `increment` الحالية كل ثانية. ويقرأ حدث التأثير `onTick` أحدث قيمتين لـ `count` و`increment` دون أن يتسبب في إعادة تشغيل الفاصل الزمني:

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

عند إعداد مستمع حدث في تأثير، كثيرًا ما تحتاج إلى قراءة أحدث القيم من التصيير داخل دالة الاستدعاء. وبدون `useEffectEvent` ستضطر إلى إدراج هذه القيم في التبعيات، فيُزال المستمع ويُضاف من جديد عند كل تغيير.

يعرض هذا المثال نقطة تتبع المؤشر، لكن فقط عند تفعيل "Can move". ويقرأ حدث التأثير `onMove` دائمًا أحدث قيمة لـ `canMove` دون إعادة تشغيل التأثير:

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

بدّل حالة مربع الاختيار وحرّك المؤشر. تستجيب النقطة فورًا لحالة مربع الاختيار، بينما يُعدّ مستمع الحدث مرة واحدة فقط عند تركيب (mount) المكوّن.

---

### تجنب إعادة الاتصال بالأنظمة الخارجية {/*showing-a-notification-without-reconnecting*/}

من الحالات الشائعة لاستخدام `useEffectEvent` أن تريد فعل شيء استجابةً لتأثير، لكن هذا "الشيء" يعتمد على قيمة لا تريد التفاعل معها.

في هذا المثال يتصل مكوّن دردشة بغرفة ويعرض إشعارًا عند الاتصال. ويمكن للمستخدم كتم الإشعارات بمربع اختيار. لكنك لا تريد إعادة الاتصال بغرفة الدردشة كلما غيّر المستخدم الإعدادات:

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

جرّب تبديل الغرف. تعيد الدردشة الاتصال وتعرض إشعارًا. الآن اكتم الإشعارات. وبما أن `muted` تُقرأ داخل حدث التأثير لا داخل التأثير نفسه، تبقى الدردشة متصلة.

---

### استخدام أحداث التأثير في الخطّافات المخصصة {/*using-effect-events-in-custom-hooks*/}

يمكنك استخدام `useEffectEvent` داخل خطّافاتك المخصصة (custom Hooks). وهذا يتيح لك إنشاء خطّافات قابلة لإعادة الاستخدام تغلّف التأثيرات مع إبقاء بعض القيم غير تفاعلية:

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

في هذا المثال، `useInterval` خطّاف مخصص ينشئ فاصلًا زمنيًا. والدالة `callback` الممررة إليه مغلّفة بحدث تأثير، لذلك لا يُعاد ضبط الفاصل الزمني حتى لو مُررت `callback` جديدة في كل تصيير.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "A function wrapped in useEffectEvent can't be called during rendering" {/*cant-call-during-rendering*/}

يعني هذا الخطأ أنك تستدعي دالة حدث تأثير أثناء مرحلة تصيير المكوّن. لا يمكن استدعاء أحداث التأثير إلا من داخل التأثيرات أو أحداث تأثير أخرى.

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

إذا احتجت إلى تشغيل منطق أثناء التصيير، فلا تغلّفه بـ `useEffectEvent`. استدعِ المنطق مباشرةً أو انقله إلى تأثير.

---

### تظهر لي رسالة خطأ من أداة الفحص: "Functions returned from useEffectEvent must not be included in the dependency array" {/*effect-event-in-deps*/}

إذا ظهر لك تحذير مثل "Functions returned from `useEffectEvent` must not be included in the dependency array"، فأزل حدث التأثير من تبعياتك:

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

صُممت أحداث التأثير لتُستدعى من التأثيرات دون إدراجها في التبعيات. وتفرض أداة الفحص ذلك لأن هوية الدالة [غير ثابتة عمدًا](#why-are-effect-events-not-stable). وإدراجها سيجعل التأثير يُعاد تشغيله في كل تصيير.

---

### تظهر لي رسالة خطأ من أداة الفحص: "... is a function created with useEffectEvent, and can only be called from Effects" {/*effect-event-called-outside-effect*/}

إذا ظهر لك تحذير مثل "... is a function created with React Hook `useEffectEvent`, and can only be called from Effects and Effect Events"، فأنت تستدعي الدالة من المكان الخطأ:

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

صُممت أحداث التأثير خصيصًا لتُستخدم في التأثيرات المحلية للمكوّن الذي عُرّفت فيه. وإذا احتجت إلى دالة استدعاء لمعالجات الأحداث أو لتمريرها إلى المكوّنات الأبناء، فاستخدم دالة عادية أو `useCallback` بدلًا من ذلك.
