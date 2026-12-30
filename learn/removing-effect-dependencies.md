---
title: 'إزالة dependencies الـ Effect'
---

<Intro>

عندما تكتب Effect، سيتحقق الـ linter من أنك أدرجت كل قيمة تفاعلية (reactive)، مثل الـ props والحالة (state)، يقرؤها الـ Effect في قائمة الـ dependencies الخاصة بالـ Effect. وهذا يضمن بقاء الـ Effect متزامنًا مع أحدث الـ props والحالة في الـ component. وقد تتسبب الـ dependencies غير الضرورية في تشغيل الـ Effect أكثر من اللازم، بل قد تنشئ حلقة لا نهائية. اتبع هذا الدليل لمراجعة الـ dependencies غير الضرورية في الـ Effects وإزالتها.

</Intro>

<YouWillLearn>

- كيف تصلح حلقات dependencies الـ Effect اللانهائية
- ماذا تفعل عندما تريد إزالة dependency
- كيف تقرأ قيمة من الـ Effect دون أن «تتفاعل» معها
- كيف ولماذا تتجنب الـ dependencies من نوع الكائنات (object) والدوال (function)
- لماذا يُعدّ تعطيل الـ linter الخاص بالـ dependencies أمرًا خطرًا، وماذا تفعل بدلًا من ذلك

</YouWillLearn>

## يجب أن تطابق الـ dependencies الشيفرة {/*dependencies-should-match-the-code*/}

عندما تكتب Effect، فأنت تحدد أولًا كيف [تبدأ وتوقف](/learn/lifecycle-of-reactive-effects#the-lifecycle-of-an-effect) ما تريد من الـ Effect أن يفعله:

```js {5-7}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  	// ...
}
```

ثم إذا تركت الـ dependencies الخاصة بالـ Effect فارغة (`[]`)، فسيقترح الـ linter الـ dependencies الصحيحة:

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
  }, []); // <-- Fix the mistake here!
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

املأها وفق ما يقوله الـ linter:

```js {6}
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

[تتفاعل الـ Effects مع القيم التفاعلية (reactive).](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) وبما أن `roomId` قيمة تفاعلية (إذ يمكن أن تتغير بسبب re-render)، فإن الـ linter يتحقق من أنك حددتها كـ dependency. وإذا أخذت `roomId` قيمة مختلفة، فسيعيد React مزامنة الـ Effect. وهذا يضمن بقاء الدردشة متصلة بالغرفة المحددة و«تتفاعل» مع القائمة المنسدلة:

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

### لإزالة dependency، أثبت أنه ليس dependency {/*to-remove-a-dependency-prove-that-its-not-a-dependency*/}

لاحظ أنه لا يمكنك «اختيار» الـ dependencies الخاصة بالـ Effect. فكل <CodeStep step={2}>قيمة تفاعلية (reactive)</CodeStep> تستخدمها شيفرة الـ Effect يجب التصريح بها في قائمة الـ dependencies. وتتحدد قائمة الـ dependencies بالشيفرة المحيطة:

```js [[2, 3, "roomId"], [2, 5, "roomId"], [2, 8, "roomId"]]
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) { // This is a reactive value
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads that reactive value
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ So you must specify that reactive value as a dependency of your Effect
  // ...
}
```

تشمل [القيم التفاعلية](/learn/lifecycle-of-reactive-effects#all-variables-declared-in-the-component-body-are-reactive) الـ props وجميع المتغيرات (variable) والدوال (function) المعرّفة مباشرةً داخل الـ component. وبما أن `roomId` قيمة تفاعلية، فلا يمكنك إزالتها من قائمة الـ dependencies. فالـ linter لن يسمح بذلك:

```js {8}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'roomId'
  // ...
}
```

والـ linter محق في ذلك! فبما أن `roomId` قد تتغير مع الوقت، فإن هذا سيُدخل خطأً في شيفرتك.

**لإزالة dependency، «أثبت» للـ linter أنه *لا يحتاج* إلى أن يكون dependency.** فمثلًا، يمكنك نقل `roomId` خارج الـ component لتثبت أنها ليست تفاعلية وأنها لن تتغير عند الـ re-render:

```js {2,9}
const serverUrl = 'https://localhost:1234';
const roomId = 'music'; // Not a reactive value anymore

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
}
```

الآن بما أن `roomId` لم تعد قيمة تفاعلية (ولا يمكن أن تتغير عند الـ re-render)، فلا حاجة إلى أن تكون dependency:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'music';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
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

لهذا السبب يمكنك الآن تحديد [قائمة الـ dependencies الفارغة (`[]`).](/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means) فالـ Effect *فعلًا لا يعتمد* على أي قيمة تفاعلية بعد الآن، لذا *فعلًا لا يحتاج* إلى إعادة التشغيل عند تغير أي من props الـ component أو حالته (state).

### لتغيير الـ dependencies، غيّر الشيفرة {/*to-change-the-dependencies-change-the-code*/}

ربما لاحظت نمطًا في سير عملك:

1. أولًا، **تغيّر شيفرة** الـ Effect أو طريقة تعريف قيمك التفاعلية (reactive).
2. ثم تتبع الـ linter وتعدّل الـ dependencies **لتطابق الشيفرة التي غيّرتها.**
3. إذا لم ترضَ عن قائمة الـ dependencies، **تعود إلى الخطوة الأولى** (وتغيّر الشيفرة من جديد).

الجزء الأخير مهم. **إذا أردت تغيير الـ dependencies، فغيّر الشيفرة المحيطة أولًا.** يمكنك أن تنظر إلى قائمة الـ dependencies على أنها [قائمة بجميع القيم التفاعلية التي تستخدمها شيفرة الـ Effect.](/learn/lifecycle-of-reactive-effects#react-verifies-that-you-specified-every-reactive-value-as-a-dependency) أنت لا *تختار* ما يوضع في هذه القائمة. فالقائمة *تصف* شيفرتك. ولتغيير قائمة الـ dependencies، غيّر الشيفرة.

قد يبدو هذا كحل معادلة. فقد تبدأ بهدف (مثل إزالة dependency)، وعليك أن «تجد» الشيفرة التي تحقق ذلك الهدف. ليس الجميع يستمتع بحل المعادلات، وينطبق الأمر نفسه على كتابة الـ Effects! لحسن الحظ، هناك قائمة بوصفات شائعة يمكنك تجربتها أدناه.

<Pitfall>

إذا كانت لديك قاعدة شيفرة قائمة، فقد تجد بعض الـ Effects التي تعطّل الـ linter هكذا:

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

**عندما لا تطابق الـ dependencies الشيفرة، يرتفع خطر إدخال الأخطاء كثيرًا.** فبتعطيلك الـ linter، أنت «تكذب» على React بشأن القيم التي يعتمد عليها الـ Effect.

بدلًا من ذلك، استخدم التقنيات أدناه.

</Pitfall>

<DeepDive>

#### لماذا يُعدّ تعطيل الـ linter الخاص بالـ dependencies خطرًا إلى هذا الحد؟ {/*why-is-suppressing-the-dependency-linter-so-dangerous*/}

يؤدي تعطيل الـ linter إلى أخطاء غير بديهية يصعب العثور عليها وإصلاحها. إليك مثالًا:

<Sandpack>

```js {expectedErrors: {'react-compiler': [14]}}
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);
  const [increment, setIncrement] = useState(1);

  function onTick() {
	setCount(count + increment);
  }

  useEffect(() => {
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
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

لنفترض أنك أردت تشغيل الـ Effect «عند الـ mount فقط». لقد قرأت أن [الـ dependencies الفارغة (`[]`)](/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means) تفعل ذلك، فقررت تجاهل الـ linter وفرضت `[]` قائمةً للـ dependencies.

كان من المفترض أن يزيد هذا العداد كل ثانية بالمقدار الذي يمكن ضبطه بالزرين. لكن بما أنك «كذبت» على React بأن هذا الـ Effect لا يعتمد على شيء، فإنه يواصل إلى الأبد استخدام الدالة `onTick` من الـ render الأول. [أثناء ذلك الـ render،](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) كانت `count` تساوي `0` و`increment` تساوي `1`. ولهذا تستدعي `onTick` من ذلك الـ render دائمًا `setCount(0 + 1)` كل ثانية، وترى دائمًا `1`. ويصعب إصلاح أخطاء كهذه عندما تنتشر عبر عدة components.

هناك دائمًا حل أفضل من تجاهل الـ linter! ولإصلاح هذه الشيفرة، تحتاج إلى إضافة `onTick` إلى قائمة الـ dependencies. (ولضمان إعداد الفاصل الزمني مرة واحدة فقط، [حوّل `onTick` إلى Effect Event.](/learn/separating-events-from-effects#reading-latest-props-and-state-with-effect-events))

**نوصي بمعاملة خطأ الـ lint الخاص بالـ dependencies كأنه خطأ تصريف. فإذا لم تعطّله، فلن ترى أخطاء كهذه أبدًا.** وتوثّق بقية هذه الصفحة البدائل لهذه الحالة ولغيرها.

</DeepDive>

## إزالة الـ dependencies غير الضرورية {/*removing-unnecessary-dependencies*/}

في كل مرة تعدّل فيها الـ dependencies الخاصة بالـ Effect لتعكس الشيفرة، انظر إلى قائمة الـ dependencies. هل من المنطقي أن يُعاد تشغيل الـ Effect عند تغير أي من هذه الـ dependencies؟ أحيانًا يكون الجواب «لا»:

* قد ترغب في إعادة تنفيذ *أجزاء مختلفة* من الـ Effect في ظروف مختلفة.
* قد ترغب في قراءة *أحدث قيمة* لبعض الـ dependencies فقط بدلًا من «التفاعل» مع تغيراتها.
* قد يتغير dependency ما كثيرًا جدًا *دون قصد* لأنه كائن (object) أو دالة (function).

للعثور على الحل المناسب، ستحتاج إلى الإجابة عن بضعة أسئلة حول الـ Effect. لنستعرضها.

### هل ينبغي نقل هذه الشيفرة إلى معالج حدث؟ {/*should-this-code-move-to-an-event-handler*/}

أول ما ينبغي أن تفكر فيه هو هل ينبغي أن تكون هذه الشيفرة Effect أصلًا.

تخيّل نموذجًا. عند الإرسال تضبط متغير الحالة (state variable) `submitted` على `true`. تحتاج إلى إرسال طلب POST (request) وعرض إشعار. وقد وضعت هذا المنطق داخل Effect «يتفاعل» مع كون `submitted` تساوي `true`:

```js {6-8}
function Form() {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!');
    }
  }, [submitted]);

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

لاحقًا تريد تنسيق رسالة الإشعار بحسب السمة (theme) الحالية، فتقرأ السمة الحالية. وبما أن `theme` معرّفة في جسم الـ component، فهي قيمة تفاعلية (reactive)، فتضيفها كـ dependency:

```js {3,9,11}
function Form() {
  const [submitted, setSubmitted] = useState(false);
  const theme = useContext(ThemeContext);

  useEffect(() => {
    if (submitted) {
      // 🔴 Avoid: Event-specific logic inside an Effect
      post('/api/register');
      showNotification('Successfully registered!', theme);
    }
  }, [submitted, theme]); // ✅ All dependencies declared

  function handleSubmit() {
    setSubmitted(true);
  }

  // ...
}
```

بفعلك هذا أدخلت خطأً. تخيّل أنك ترسل النموذج أولًا ثم تبدّل بين السمتين الداكنة والفاتحة. ستتغير `theme`، وسيُعاد تشغيل الـ Effect، وبالتالي سيعرض الإشعار نفسه مرة أخرى!

**المشكلة هنا أن هذا لا ينبغي أن يكون Effect من الأساس.** فأنت تريد إرسال طلب POST هذا وعرض الإشعار استجابةً *لإرسال النموذج،* وهو تفاعل بعينه. ولتشغيل شيفرة استجابةً لتفاعل بعينه، ضع ذلك المنطق مباشرةً في معالج الحدث (event handler) المقابل:

```js {6-7}
function Form() {
  const theme = useContext(ThemeContext);

  function handleSubmit() {
    // ✅ Good: Event-specific logic is called from event handlers
    post('/api/register');
    showNotification('Successfully registered!', theme);
  }

  // ...
}
```

الآن بما أن الشيفرة في معالج حدث، فهي ليست تفاعلية، لذا لن تعمل إلا عندما يرسل المستخدم النموذج. اقرأ المزيد عن [الاختيار بين معالجات الأحداث والـ Effects](/learn/separating-events-from-effects#reactive-values-and-reactive-logic) وعن [كيفية حذف الـ Effects غير الضرورية.](/learn/you-might-not-need-an-effect)

### هل يؤدي الـ Effect عدة أمور غير مترابطة؟ {/*is-your-effect-doing-several-unrelated-things*/}

السؤال التالي الذي ينبغي أن تطرحه على نفسك هو هل يؤدي الـ Effect عدة أمور غير مترابطة.

تخيّل أنك تنشئ نموذج شحن يحتاج فيه المستخدم إلى اختيار مدينته ومنطقته. فتجلب قائمة `cities` من الخادم (server) بحسب `country` المحددة لعرضها في قائمة منسدلة:

```js
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]); // ✅ All dependencies declared

  // ...
```

هذا مثال جيد على [جلب البيانات في Effect.](/learn/you-might-not-need-an-effect#fetching-data) فأنت تزامن حالة (state) `cities` مع الشبكة بحسب الـ prop `country`. ولا يمكنك فعل ذلك في معالج حدث (event handler) لأنك تحتاج إلى الجلب بمجرد عرض `ShippingForm` وكلما تغيرت `country` (أيًّا كان التفاعل الذي تسبب في ذلك).

لنفترض الآن أنك تضيف مربع اختيار ثانيًا لمناطق المدينة، يجلب `areas` للمدينة `city` المحددة حاليًا. قد تبدأ بإضافة استدعاء `fetch` ثانٍ لقائمة المناطق داخل الـ Effect نفسه:

```js {15-24,28}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    // 🔴 Avoid: A single Effect synchronizes two independent processes
    if (city) {
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
    }
    return () => {
      ignore = true;
    };
  }, [country, city]); // ✅ All dependencies declared

  // ...
```

لكن بما أن الـ Effect يستخدم الآن متغير الحالة `city`، فقد اضطررت إلى إضافة `city` إلى قائمة الـ dependencies. وهذا بدوره أوجد مشكلة: عندما يختار المستخدم مدينة مختلفة، سيُعاد تشغيل الـ Effect وسيستدعي `fetchCities(country)`. ونتيجة لذلك ستعيد جلب قائمة المدن مرات عديدة دون داعٍ.

**المشكلة في هذه الشيفرة أنك تزامن شيئين مختلفين غير مترابطين:**

1. تريد مزامنة حالة `cities` مع الشبكة بناءً على الـ prop `country`.
1. تريد مزامنة حالة `areas` مع الشبكة بناءً على حالة `city`.

قسّم المنطق إلى اثنين من الـ Effects، يتفاعل كل واحد منها مع الـ prop الذي يحتاج إلى المزامنة معه:

```js {19-33}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]); // ✅ All dependencies declared

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
  useEffect(() => {
    if (city) {
      let ignore = false;
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [city]); // ✅ All dependencies declared

  // ...
```

الآن لا يُعاد تشغيل الـ Effect الأول إلا إذا تغيرت `country`، بينما يُعاد تشغيل الـ Effect الثاني عندما تتغير `city`. لقد فصلتهما بحسب الغرض: شيئان مختلفان يزامنهما Effect منفصل لكل منهما. ولكل Effect قائمة dependencies منفصلة، لذا لن يشغّل أحدهما الآخر دون قصد.

الشيفرة النهائية أطول من الأصلية، لكن تقسيم الـ Effect إلى اثنين يبقى صحيحًا. [ينبغي أن يمثل كل Effect عملية مزامنة مستقلة.](/learn/lifecycle-of-reactive-effects#each-effect-represents-a-separate-synchronization-process) في هذا المثال، حذف أحد الـ Effects لا يكسر منطق الـ Effect الآخر. وهذا يعني أنهما *يزامنان أمرين مختلفين،* ومن الجيد فصلهما. وإذا كان التكرار يقلقك، فيمكنك تحسين هذه الشيفرة عبر [استخراج المنطق المتكرر إلى custom Hook.](/learn/reusing-logic-with-custom-hooks#when-to-use-custom-hooks)

### هل تقرأ حالة ما لحساب الحالة التالية؟ {/*are-you-reading-some-state-to-calculate-the-next-state*/}

يحدّث هذا الـ Effect متغير الحالة (state variable) `messages` بمصفوفة (array) جديدة في كل مرة تصل فيها رسالة جديدة:

```js {2,6-8}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    // ...
```

يستخدم المتغير `messages` لـ[إنشاء مصفوفة جديدة](/learn/updating-arrays-in-state) تبدأ بجميع الرسائل الموجودة وتضيف الرسالة الجديدة في النهاية. لكن بما أن `messages` قيمة تفاعلية (reactive) يقرؤها Effect، فيجب أن تكون dependency:

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages([...messages, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId, messages]); // ✅ All dependencies declared
  // ...
```

وجعل `messages` dependency يوجد مشكلة.

في كل مرة تستقبل فيها رسالة، تتسبب `setMessages()` في عمل re-render للـ component بمصفوفة `messages` جديدة تتضمن الرسالة المستلمة. لكن بما أن هذا الـ Effect يعتمد الآن على `messages`، فإن هذا سيعيد *أيضًا* مزامنة الـ Effect. وبذلك ستجعل كل رسالة جديدة الدردشة تعيد الاتصال. ولن يعجب هذا المستخدم!

ولإصلاح المشكلة، لا تقرأ `messages` داخل الـ Effect. بدلًا من ذلك، مرّر [الـ updater function](/reference/react/useState#updating-state-based-on-the-previous-state) إلى `setMessages`:

```js {7,10}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

**لاحظ أن الـ Effect لم يعد يقرأ المتغير `messages` إطلاقًا.** كل ما عليك هو تمرير updater function مثل `msgs => [...msgs, receivedMessage]`. [يضع React الـ updater function في قائمة الانتظار (queue)](/learn/queueing-a-series-of-state-updates) ويمرر إليه الوسيط (argument) `msgs` أثناء الـ render التالي. ولهذا لم يعد الـ Effect نفسه بحاجة إلى الاعتماد على `messages`. ونتيجة لهذا الإصلاح، لن يؤدي استقبال رسالة دردشة إلى إعادة اتصال الدردشة بعد الآن.

### هل تريد قراءة قيمة دون «التفاعل» مع تغيراتها؟ {/*do-you-want-to-read-a-value-without-reacting-to-its-changes*/}

لنفترض أنك تريد تشغيل صوت عندما يستقبل المستخدم رسالة جديدة ما لم تكن `isMuted` تساوي `true`:

```js {3,10-12}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    // ...
```

وبما أن الـ Effect يستخدم الآن `isMuted` في شيفرته، فعليك إضافتها إلى الـ dependencies:

```js {10,15}
function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      setMessages(msgs => [...msgs, receivedMessage]);
      if (!isMuted) {
        playSound();
      }
    });
    return () => connection.disconnect();
  }, [roomId, isMuted]); // ✅ All dependencies declared
  // ...
```

المشكلة أنه في كل مرة تتغير فيها `isMuted` (مثلًا عندما يضغط المستخدم مفتاح "Muted")، ستُعاد مزامنة الـ Effect ويعيد الاتصال بالدردشة. وهذه ليست تجربة المستخدم المطلوبة! (في هذا المثال، لن ينفع حتى تعطيل الـ linter، فإذا فعلت ذلك ستعلق `isMuted` عند قيمتها القديمة.)

ولحل هذه المشكلة، عليك استخراج المنطق الذي لا ينبغي أن يكون تفاعليًا (reactive) من الـ Effect. فأنت لا تريد لهذا الـ Effect أن «يتفاعل» مع تغيرات `isMuted`. [انقل هذا الجزء غير التفاعلي من المنطق إلى Effect Event:](/learn/separating-events-from-effects#declaring-an-effect-event)

```js {1,7-12,18,21}
import { useState, useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  const onMessage = useEffectEvent(receivedMessage => {
    setMessages(msgs => [...msgs, receivedMessage]);
    if (!isMuted) {
      playSound();
    }
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

تتيح لك الـ Effect Events تقسيم الـ Effect إلى أجزاء تفاعلية (ينبغي أن «تتفاعل» مع القيم التفاعلية مثل `roomId` وتغيراتها) وأجزاء غير تفاعلية (لا تقرأ سوى أحدث قيمها، كما تقرأ `onMessage` القيمة `isMuted`). **الآن بعد أن صرت تقرأ `isMuted` داخل Effect Event، لا تحتاج إلى أن تكون dependency للـ Effect.** ونتيجة لذلك لن تعيد الدردشة الاتصال عند تشغيل إعداد "Muted" وإيقافه، وبذلك تُحل المشكلة الأصلية!

#### تغليف معالج حدث قادم من الـ props {/*wrapping-an-event-handler-from-the-props*/}

قد تواجه مشكلة مشابهة عندما يستقبل الـ component معالج حدث (event handler) كـ prop:

```js {1,8,11}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onReceiveMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId, onReceiveMessage]); // ✅ All dependencies declared
  // ...
```

لنفترض أن الـ component الأب (parent) يمرر دالة (function) `onReceiveMessage` *مختلفة* في كل render:

```js {3-5}
<ChatRoom
  roomId={roomId}
  onReceiveMessage={receivedMessage => {
    // ...
  }}
/>
```

وبما أن `onReceiveMessage` dependency، فستتسبب في إعادة مزامنة الـ Effect بعد كل re-render للـ component الأب. وهذا سيجعله يعيد الاتصال بالدردشة. ولحل ذلك، غلّف الاستدعاء بـ Effect Event:

```js {4-6,12,15}
function ChatRoom({ roomId, onReceiveMessage }) {
  const [messages, setMessages] = useState([]);

  const onMessage = useEffectEvent(receivedMessage => {
    onReceiveMessage(receivedMessage);
  });

  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    connection.on('message', (receivedMessage) => {
      onMessage(receivedMessage);
    });
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

الـ Effect Events ليست تفاعلية (reactive)، لذا لا تحتاج إلى تحديدها كـ dependencies. ونتيجة لذلك لن تعيد الدردشة الاتصال حتى لو مرر الـ component الأب دالة مختلفة في كل re-render.

#### فصل الشيفرة التفاعلية عن غير التفاعلية {/*separating-reactive-and-non-reactive-code*/}

في هذا المثال، تريد تسجيل زيارة في كل مرة تتغير فيها `roomId`. وتريد تضمين `notificationCount` الحالية في كل تسجيل، لكنك *لا* تريد أن يؤدي تغير `notificationCount` إلى تشغيل حدث تسجيل (log event).

والحل مرة أخرى هو فصل الشيفرة غير التفاعلية (reactive) في Effect Event:

```js {2-4,7}
function Chat({ roomId, notificationCount }) {
  const onVisit = useEffectEvent(visitedRoomId => {
    logVisit(visitedRoomId, notificationCount);
  });

  useEffect(() => {
    onVisit(roomId);
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

تريد أن يكون منطقك تفاعليًا بالنسبة إلى `roomId`، لذا تقرأ `roomId` داخل الـ Effect. لكنك لا تريد أن يؤدي تغير `notificationCount` إلى تسجيل زيارة إضافية، لذا تقرأ `notificationCount` داخل الـ Effect Event. [اطّلع على المزيد عن قراءة أحدث الـ props والحالة (state) من الـ Effects باستخدام الـ Effect Events.](/learn/separating-events-from-effects#reading-latest-props-and-state-with-effect-events)

### هل تتغير قيمة تفاعلية دون قصد؟ {/*does-some-reactive-value-change-unintentionally*/}

أحيانًا *تريد* فعلًا أن «يتفاعل» الـ Effect مع قيمة معينة، لكن تلك القيمة تتغير أكثر مما تريد، وقد لا تعكس أي تغيير حقيقي من منظور المستخدم. فمثلًا، لنفترض أنك تنشئ كائن (object) `options` في جسم الـ component، ثم تقرأ ذلك الكائن من داخل الـ Effect:

```js {3-6,9}
function ChatRoom({ roomId }) {
  // ...
  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    // ...
```

هذا الكائن معرّف في جسم الـ component، فهو [قيمة تفاعلية (reactive).](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) وعندما تقرأ قيمة تفاعلية كهذه داخل Effect، فإنك تصرّح بها كـ dependency. وهذا يضمن أن «يتفاعل» الـ Effect مع تغيراتها:

```js {3,6}
  // ...
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

من المهم التصريح بها كـ dependency! فهذا يضمن مثلًا أنه إذا تغيرت `roomId` فسيعيد الـ Effect الاتصال بالدردشة باستخدام `options` الجديدة. لكن هناك أيضًا مشكلة في الشيفرة أعلاه. لرؤيتها، جرّب الكتابة في حقل الإدخال في الـ sandbox أدناه، وراقب ما يحدث في وحدة التحكم (console):

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  // Temporarily disable the linter to demonstrate the problem
  // eslint-disable-next-line react-hooks/exhaustive-deps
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

في الـ sandbox أعلاه، لا يحدّث حقل الإدخال سوى متغير الحالة (state variable) `message`. ومن منظور المستخدم، لا ينبغي أن يؤثر هذا في اتصال الدردشة. لكن في كل مرة تحدّث فيها `message`، يحدث re-render للـ component. وعندما يحدث re-render للـ component، تعمل الشيفرة بداخله من جديد من البداية.

يُنشأ كائن `options` جديد من الصفر في كل re-render للـ component `ChatRoom`. ويرى React أن كائن `options` هو *كائن مختلف* عن كائن `options` الذي أُنشئ أثناء الـ render السابق. ولهذا يعيد مزامنة الـ Effect (الذي يعتمد على `options`)، فتعيد الدردشة الاتصال أثناء الكتابة.

**لا تؤثر هذه المشكلة إلا في الكائنات والدوال (function). ففي JavaScript، يُعدّ كل كائن جديد وكل دالة جديدة مختلفين عن كل ما عداهما. ولا يهم أن محتواهما قد يكون متطابقًا!**

```js {7-8}
// During the first render
const options1 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// During the next render
const options2 = { serverUrl: 'https://localhost:1234', roomId: 'music' };

// These are two different objects!
console.log(Object.is(options1, options2)); // false
```

**قد تجعل الـ dependencies من نوع الكائنات والدوال الـ Effect يعيد المزامنة أكثر مما تحتاج.**

لهذا ينبغي لك، كلما أمكن، تجنب جعل الكائنات والدوال dependencies للـ Effect. وبدلًا من ذلك، جرّب نقلها خارج الـ component، أو داخل الـ Effect، أو استخراج قيم أولية (primitive values) منها.

#### انقل الكائنات والدوال الثابتة خارج الـ component {/*move-static-objects-and-functions-outside-your-component*/}

إذا كان الكائن (object) لا يعتمد على أي props أو حالة (state)، فيمكنك نقله خارج الـ component:

```js {1-4,13}
const options = {
  serverUrl: 'https://localhost:1234',
  roomId: 'music'
};

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

بهذه الطريقة *تثبت* للـ linter أنه ليس تفاعليًا (reactive). فلا يمكن أن يتغير نتيجة re-render، لذا لا يحتاج إلى أن يكون dependency. والآن لن يتسبب حدوث re-render للـ component `ChatRoom` في إعادة مزامنة الـ Effect.

وهذا ينطبق على الدوال (function) أيضًا:

```js {1-6,12}
function createOptions() {
  return {
    serverUrl: 'https://localhost:1234',
    roomId: 'music'
  };
}

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, []); // ✅ All dependencies declared
  // ...
```

بما أن `createOptions` معرّفة خارج الـ component، فهي ليست قيمة تفاعلية. ولهذا لا تحتاج إلى تحديدها في الـ dependencies الخاصة بالـ Effect، ولهذا لن تتسبب أبدًا في إعادة مزامنة الـ Effect.

#### انقل الكائنات والدوال الديناميكية داخل الـ Effect {/*move-dynamic-objects-and-functions-inside-your-effect*/}

إذا كان كائنك (object) يعتمد على قيمة تفاعلية (reactive) قد تتغير نتيجة re-render، مثل الـ prop `roomId`، فلا يمكنك إخراجه *خارج* الـ component. لكن يمكنك نقل إنشائه *إلى داخل* شيفرة الـ Effect:

```js {7-10,11,14}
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
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

الآن بما أن `options` معرّف داخل الـ Effect، فلم يعد dependency للـ Effect. وبدلًا من ذلك، القيمة التفاعلية الوحيدة التي يستخدمها الـ Effect هي `roomId`. وبما أن `roomId` ليست كائنًا ولا دالة (function)، يمكنك التأكد من أنها لن تختلف *دون قصد*. ففي JavaScript تُقارن الأرقام والسلاسل النصية (string) بمحتواها:

```js {7-8}
// During the first render
const roomId1 = 'music';

// During the next render
const roomId2 = 'music';

// These two strings are the same!
console.log(Object.is(roomId1, roomId2)); // true
```

بفضل هذا الإصلاح، لم تعد الدردشة تعيد الاتصال إذا عدّلت حقل الإدخال:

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

لكنها *تعيد* الاتصال عند تغيير القائمة المنسدلة `roomId`، كما تتوقع.

وهذا يعمل مع الدوال أيضًا:

```js {7-12,14}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    function createOptions() {
      return {
        serverUrl: serverUrl,
        roomId: roomId
      };
    }

    const options = createOptions();
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
```

يمكنك كتابة دوالك الخاصة لتجميع أجزاء من المنطق داخل الـ Effect. وما دمت تعرّفها أيضًا *داخل* الـ Effect، فهي ليست قيمًا تفاعلية، ولذلك لا تحتاج إلى أن تكون dependencies للـ Effect.

#### اقرأ القيم الأولية من الكائنات {/*read-primitive-values-from-objects*/}

أحيانًا قد تستقبل كائنًا (object) من الـ props:

```js {1,5,8}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // ✅ All dependencies declared
  // ...
```

والخطر هنا أن ينشئ الـ component الأب (parent) الكائن أثناء الـ render:

```js {3-6}
<ChatRoom
  roomId={roomId}
  options={{
    serverUrl: serverUrl,
    roomId: roomId
  }}
/>
```

وهذا سيجعل الـ Effect يعيد الاتصال في كل مرة يحدث فيها re-render للـ component الأب. ولإصلاح ذلك، اقرأ المعلومات من الكائن *خارج* الـ Effect، وتجنب أن تكون الكائنات والدوال (function) dependencies:

```js {4,7-8,12}
function ChatRoom({ options }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

يصبح المنطق مكررًا قليلًا (تقرأ بعض القيم من كائن خارج الـ Effect، ثم تنشئ كائنًا بالقيم نفسها داخل الـ Effect). لكنه يوضح بجلاء المعلومات التي يعتمد عليها الـ Effect *فعلًا*. فإذا أعاد الـ component الأب إنشاء الكائن دون قصد، فلن تعيد الدردشة الاتصال. أما إذا كانت `options.roomId` أو `options.serverUrl` مختلفتين فعلًا، فستعيد الدردشة الاتصال.

#### احسب القيم الأولية من الدوال {/*calculate-primitive-values-from-functions*/}

ينجح النهج نفسه مع الدوال (function). فمثلًا، لنفترض أن الـ component الأب (parent) يمرر دالة:

```js {3-8}
<ChatRoom
  roomId={roomId}
  getOptions={() => {
    return {
      serverUrl: serverUrl,
      roomId: roomId
    };
  }}
/>
```

ولتجنب جعلها dependency (وما يسببه ذلك من إعادة الاتصال عند الـ re-render)، استدعِها خارج الـ Effect. فهذا يعطيك القيمتين `roomId` و`serverUrl` وهما ليستا كائنين (object)، ويمكنك قراءتهما من داخل الـ Effect:

```js {1,4}
function ChatRoom({ getOptions }) {
  const [message, setMessage] = useState('');

  const { roomId, serverUrl } = getOptions();
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
  // ...
```

وهذا لا ينجح إلا مع الدوال [النقية (pure)](/learn/keeping-components-pure) لأنه يمكن استدعاؤها بأمان أثناء الـ render. أما إذا كانت دالتك معالج حدث (event handler)، ولا تريد أن تعيد تغيراتها مزامنة الـ Effect، فـ[غلّفها بـ Effect Event بدلًا من ذلك.](#do-you-want-to-read-a-value-without-reacting-to-its-changes)

<Recap>

- يجب أن تطابق الـ dependencies الشيفرة دائمًا.
- عندما لا ترضى عن الـ dependencies، فما ينبغي أن تعدّله هو الشيفرة.
- تعطيل الـ linter يؤدي إلى أخطاء مربكة جدًا، وينبغي تجنبه دائمًا.
- لإزالة dependency، عليك أن «تثبت» للـ linter أنه غير ضروري.
- إذا كان ينبغي أن تعمل شيفرة ما استجابةً لتفاعل محدد، فانقلها إلى معالج حدث.
- إذا كان ينبغي إعادة تشغيل أجزاء مختلفة من الـ Effect لأسباب مختلفة، فقسّمه إلى عدة Effects.
- إذا أردت تحديث حالة (state) ما بناءً على الحالة السابقة، فمرّر updater function.
- إذا أردت قراءة أحدث قيمة دون «التفاعل» معها، فاستخرج Effect Event من الـ Effect.
- في JavaScript، تُعدّ الكائنات والدوال مختلفة إذا أُنشئت في أوقات مختلفة.
- حاول تجنب الـ dependencies من نوع الكائنات والدوال. انقلها خارج الـ component أو داخل الـ Effect.

</Recap>

<Challenges>

#### أصلح فاصلًا زمنيًا يُعاد ضبطه {/*fix-a-resetting-interval*/}

يُنشئ هذا الـ Effect فاصلًا زمنيًا (interval) ينبض كل ثانية. وقد لاحظت أمرًا غريبًا: يبدو أن الفاصل الزمني يُدمَّر ويُعاد إنشاؤه في كل نبضة. أصلح الشيفرة بحيث لا يُعاد إنشاء الفاصل الزمني باستمرار.

<Hint>

يبدو أن شيفرة هذا الـ Effect تعتمد على `count`. هل من طريقة للاستغناء عن هذا الـ dependency؟ ينبغي أن تكون هناك طريقة لتحديث حالة (state) `count` بناءً على قيمتها السابقة دون إضافة dependency على تلك القيمة.

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(count + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, [count]);

  return <h1>Counter: {count}</h1>
}
```

</Sandpack>

<Solution>

تريد تحديث حالة `count` لتصبح `count + 1` من داخل الـ Effect. لكن هذا يجعل الـ Effect يعتمد على `count`، التي تتغير مع كل نبضة، ولهذا يُعاد إنشاء الفاصل الزمني في كل نبضة.

ولحل ذلك، استخدم [الـ updater function](/reference/react/useState#updating-state-based-on-the-previous-state) واكتب `setCount(c => c + 1)` بدلًا من `setCount(count + 1)`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('✅ Creating an interval');
    const id = setInterval(() => {
      console.log('⏰ Interval tick');
      setCount(c => c + 1);
    }, 1000);
    return () => {
      console.log('❌ Clearing an interval');
      clearInterval(id);
    };
  }, []);

  return <h1>Counter: {count}</h1>
}
```

</Sandpack>

بدلًا من قراءة `count` داخل الـ Effect، تمرر إلى React التعليمة `c => c + 1` («زِد هذا الرقم!»). وسيطبقها React في الـ render التالي. وبما أنك لم تعد بحاجة إلى قراءة قيمة `count` داخل الـ Effect، فيمكنك إبقاء الـ dependencies الخاصة بالـ Effect فارغة (`[]`). وهذا يمنع الـ Effect من إعادة إنشاء الفاصل الزمني في كل نبضة.

</Solution>

#### أصلح حركة يُعاد تشغيلها {/*fix-a-retriggering-animation*/}

في هذا المثال، عندما تضغط "Show" تظهر رسالة ترحيب تدريجيًا. وتستغرق الحركة ثانية. وعندما تضغط "Remove" تختفي رسالة الترحيب فورًا. ومنطق حركة الظهور التدريجي مُنفَّذ في الملف `animation.js` على هيئة [حلقة حركة (animation loop)](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame) بسيطة في JavaScript. لا تحتاج إلى تغيير ذلك المنطق. ويمكنك معاملته كأنه مكتبة طرف ثالث. ينشئ الـ Effect نسخة من `FadeInAnimation` لعقدة DOM (DOM node)، ثم يستدعي `start(duration)` أو `stop()` للتحكم في الحركة. ويتحكم في `duration` شريط تمرير (slider). اضبط الشريط وانظر كيف تتغير الحركة.

هذه الشيفرة تعمل أصلًا، لكن هناك أمرًا تريد تغييره. حاليًا، عندما تحرك الشريط الذي يتحكم في متغير الحالة (state variable) `duration`، فإنه يعيد تشغيل الحركة. غيّر السلوك بحيث لا «يتفاعل» الـ Effect مع المتغير `duration`. وعندما تضغط "Show"، ينبغي أن يستخدم الـ Effect قيمة `duration` الحالية على الشريط. لكن تحريك الشريط نفسه ينبغي ألا يعيد تشغيل الحركة بحد ذاته.

<Hint>

هل هناك سطر شيفرة داخل الـ Effect ينبغي ألا يكون تفاعليًا (reactive)؟ كيف يمكنك نقل الشيفرة غير التفاعلية خارج الـ Effect؟

</Hint>

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useEffectEvent } from 'react';
import { FadeInAnimation } from './animation.js';

function Welcome({ duration }) {
  const ref = useRef(null);

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [duration]);

  return (
    <h1
      ref={ref}
      style={{
        opacity: 0,
        color: 'white',
        padding: 50,
        textAlign: 'center',
        fontSize: 50,
        backgroundImage: 'radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%)'
      }}
    >
      Welcome
    </h1>
  );
}

export default function App() {
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
    </>
  );
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    if (this.duration === 0) {
      // Jump to end immediately
      this.onProgress(1);
    } else {
      this.onProgress(0);
      // Start animating
      this.startTime = performance.now();
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress < 1) {
      // We still have more frames to paint
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onProgress(progress) {
    this.node.style.opacity = progress;
  }
  stop() {
    cancelAnimationFrame(this.frameId);
    this.startTime = null;
    this.frameId = null;
    this.duration = 0;
  }
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
```

</Sandpack>

<Solution>

يحتاج الـ Effect إلى قراءة أحدث قيمة لـ `duration`، لكنك لا تريده أن «يتفاعل» مع تغيرات `duration`. أنت تستخدم `duration` لبدء الحركة، لكن بدء الحركة ليس تفاعليًا. استخرج سطر الشيفرة غير التفاعلي إلى Effect Event، واستدعِ تلك الدالة من الـ Effect.

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { FadeInAnimation } from './animation.js';
import { useEffectEvent } from 'react';

function Welcome({ duration }) {
  const ref = useRef(null);

  const onAppear = useEffectEvent(animation => {
    animation.start(duration);
  });

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    onAppear(animation);
    return () => {
      animation.stop();
    };
  }, []);

  return (
    <h1
      ref={ref}
      style={{
        opacity: 0,
        color: 'white',
        padding: 50,
        textAlign: 'center',
        fontSize: 50,
        backgroundImage: 'radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%)'
      }}
    >
      Welcome
    </h1>
  );
}

export default function App() {
  const [duration, setDuration] = useState(1000);
  const [show, setShow] = useState(false);

  return (
    <>
      <label>
        <input
          type="range"
          min="100"
          max="3000"
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
        />
        <br />
        Fade in duration: {duration} ms
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome duration={duration} />}
    </>
  );
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    this.onProgress(0);
    this.startTime = performance.now();
    this.frameId = requestAnimationFrame(() => this.onFrame());
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress < 1) {
      // We still have more frames to paint
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onProgress(progress) {
    this.node.style.opacity = progress;
  }
  stop() {
    cancelAnimationFrame(this.frameId);
    this.startTime = null;
    this.frameId = null;
    this.duration = 0;
  }
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
```

</Sandpack>

الـ Effect Events مثل `onAppear` ليست تفاعلية، لذا يمكنك قراءة `duration` داخلها دون إعادة تشغيل الحركة.

</Solution>

#### أصلح دردشة تعيد الاتصال {/*fix-a-reconnecting-chat*/}

في هذا المثال، في كل مرة تضغط فيها "Toggle theme"، تعيد الدردشة الاتصال. لماذا يحدث هذا؟ أصلح الخطأ بحيث لا تعيد الدردشة الاتصال إلا عند تعديل عنوان الخادم (Server URL) أو اختيار غرفة دردشة مختلفة.

تعامل مع `chat.js` كأنه مكتبة خارجية من طرف ثالث: يمكنك الرجوع إليه للاطلاع على الـ API الخاص به، لكن لا تعدّله.

<Hint>

هناك أكثر من طريقة للإصلاح، لكنك في النهاية تريد تجنب أن يكون الكائن (object) dependency لديك.

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  useEffect(() => {
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [options]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

<Solution>

يُعاد تشغيل الـ Effect لأنه يعتمد على الكائن `options`. يمكن أن يُعاد إنشاء الكائنات دون قصد، لذا ينبغي أن تتجنب جعلها dependencies للـ Effects كلما أمكن.

أقل الإصلاحات تدخلًا هو قراءة `roomId` و`serverUrl` خارج الـ Effect مباشرةً، ثم جعل الـ Effect يعتمد على هاتين القيمتين الأوليتين (اللتين لا يمكن أن تتغيرا دون قصد). وداخل الـ Effect، أنشئ كائنًا ومرّره إلى `createConnection`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  const options = {
    serverUrl: serverUrl,
    roomId: roomId
  };

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom options={options} />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ options }) {
  const { roomId, serverUrl } = options;
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {options.roomId} room!</h1>;
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

والأفضل من ذلك استبدال الـ prop `options` من نوع الكائن بالـ props الأكثر تحديدًا `roomId` و`serverUrl`:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <button onClick={() => setIsDark(!isDark)}>
        Toggle theme
      </button>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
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
      <ChatRoom
        roomId={roomId}
        serverUrl={serverUrl}
      />
    </div>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ roomId, serverUrl }) {
  useEffect(() => {
    const connection = createConnection({
      roomId: roomId,
      serverUrl: serverUrl
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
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
label, button { display: block; margin-bottom: 5px; }
.dark { background: #222; color: #eee; }
```

</Sandpack>

الالتزام بالـ props ذات القيم الأولية كلما أمكن يسهّل تحسين الـ components لاحقًا.

</Solution>

#### أصلح دردشة تعيد الاتصال، مرة أخرى {/*fix-a-reconnecting-chat-again*/}

يتصل هذا المثال بالدردشة بتشفير أو بدونه. بدّل مربع الاختيار ولاحظ الرسائل المختلفة في وحدة التحكم (console) عند تشغيل التشفير وإيقافه. جرّب تغيير الغرفة. ثم جرّب تبديل السمة (theme). عندما تكون متصلًا بغرفة دردشة، ستستقبل رسائل جديدة كل بضع ثوانٍ. تحقق من أن لونها يطابق السمة التي اخترتها.

في هذا المثال، تعيد الدردشة الاتصال في كل مرة تحاول فيها تغيير السمة. أصلح ذلك. بعد الإصلاح، لا ينبغي أن يؤدي تغيير السمة إلى إعادة اتصال الدردشة، لكن تبديل إعدادات التشفير أو تغيير الغرفة ينبغي أن يعيد الاتصال.

لا تغيّر أي شيفرة في `chat.js`. عدا ذلك، يمكنك تغيير أي شيفرة ما دامت تؤدي إلى السلوك نفسه. فمثلًا، قد تجد من المفيد تغيير الـ props التي تُمرَّر إلى الأسفل.

<Hint>

أنت تمرر دالتين (function): `onMessage` و`createConnection`. وكلتاهما تُنشآن من الصفر في كل مرة يحدث فيها re-render للـ component `App`. وتُعدّان قيمتين جديدتين في كل مرة، ولهذا تعيدان تشغيل الـ Effect.

إحدى هاتين الدالتين معالج حدث (event handler). هل تعرف طريقة لاستدعاء معالج الحدث من Effect دون «التفاعل» مع القيم الجديدة لدالة معالج الحدث؟ ستكون هذه الطريقة مفيدة!

والدالة الأخرى لا وجود لها إلا لتمرير بعض الحالة (state) إلى دالة من الـ API المستورد. هل هذه الدالة ضرورية فعلًا؟ ما المعلومات الأساسية التي تُمرَّر؟ قد تحتاج إلى نقل بعض عمليات الاستيراد من `App.js` إلى `ChatRoom.js`.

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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';
import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
      <ChatRoom
        roomId={roomId}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
        createConnection={() => {
          const options = {
            serverUrl: 'https://localhost:1234',
            roomId: roomId
          };
          if (isEncrypted) {
            return createEncryptedConnection(options);
          } else {
            return createUnencryptedConnection(options);
          }
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export default function ChatRoom({ roomId, createConnection, onMessage }) {
  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [createConnection, onMessage]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}

export function createUnencryptedConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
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
label, button { display: block; margin-bottom: 5px; }
```

</Sandpack>

<Solution>

هناك أكثر من طريقة صحيحة لحل هذا، لكن إليك حلًا ممكنًا.

في المثال الأصلي، أدى تبديل السمة إلى إنشاء دالتين مختلفتين `onMessage` و`createConnection` وتمريرهما إلى الأسفل. وبما أن الـ Effect كان يعتمد على هاتين الدالتين، فقد كانت الدردشة تعيد الاتصال في كل مرة تبدّل فيها السمة.

ولإصلاح المشكلة مع `onMessage`، كان عليك تغليفها بـ Effect Event:

```js {1,2,6}
export default function ChatRoom({ roomId, createConnection, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    // ...
```

وعلى عكس الـ prop `onMessage`، فإن الـ Effect Event `onReceiveMessage` ليس تفاعليًا (reactive). ولهذا لا يحتاج إلى أن يكون dependency للـ Effect. ونتيجة لذلك، لن تتسبب تغيرات `onMessage` في إعادة اتصال الدردشة.

لا يمكنك فعل الشيء نفسه مع `createConnection` لأنها *ينبغي* أن تكون تفاعلية. فأنت *تريد* أن يُعاد تشغيل الـ Effect إذا بدّل المستخدم بين اتصال مشفر وآخر غير مشفر، أو إذا بدّل الغرفة الحالية. لكن بما أن `createConnection` دالة، فلا يمكنك التحقق مما إذا كانت المعلومات التي تقرؤها قد تغيرت *فعلًا* أم لا. ولحل ذلك، بدلًا من تمرير `createConnection` من الـ component `App`، مرّر القيمتين الخام `roomId` و`isEncrypted`:

```js {2-3}
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
```

الآن يمكنك نقل الدالة `createConnection` *إلى داخل* الـ Effect بدلًا من تمريرها من `App`:

```js {1-4,6,10-20}
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }
    // ...
```

بعد هذين التغييرين، لم يعد الـ Effect يعتمد على أي قيم من نوع الدوال:

```js {1,8,10,21}
export default function ChatRoom({ roomId, isEncrypted, onMessage }) { // Reactive values
  const onReceiveMessage = useEffectEvent(onMessage); // Not reactive

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId // Reading a reactive value
      };
      if (isEncrypted) { // Reading a reactive value
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]); // ✅ All dependencies declared
```

ونتيجة لذلك، لا تعيد الدردشة الاتصال إلا عندما يتغير شيء ذو معنى (`roomId` أو `isEncrypted`):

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

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

import { showNotification } from './notifications.js';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={isDark}
          onChange={e => setIsDark(e.target.checked)}
        />
        Use dark theme
      </label>
      <label>
        <input
          type="checkbox"
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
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
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
        onMessage={msg => {
          showNotification('New message: ' + msg, isDark ? 'dark' : 'light');
        }}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted, onMessage }) {
  const onReceiveMessage = useEffectEvent(onMessage);

  useEffect(() => {
    function createConnection() {
      const options = {
        serverUrl: 'https://localhost:1234',
        roomId: roomId
      };
      if (isEncrypted) {
        return createEncryptedConnection(options);
      } else {
        return createUnencryptedConnection(options);
      }
    }

    const connection = createConnection();
    connection.on('message', (msg) => onReceiveMessage(msg));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '" room... (encrypted)');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}

export function createUnencryptedConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room (unencrypted)...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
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
label, button { display: block; margin-bottom: 5px; }
```

</Sandpack>

</Solution>

</Challenges>
