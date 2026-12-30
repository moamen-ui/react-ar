---
title: 'دورة حياة الـ Effects التفاعلية'
---

<Intro>

لدى الـ Effects دورة حياة (lifecycle) تختلف عن دورة حياة الـ components. قد يعمل React mount للـ component أو يحدّثه أو يعمل unmount له. أما الـ Effect فلا يستطيع إلا فعل شيئين: أن يبدأ مزامنة شيء ما، ثم يوقف مزامنته لاحقًا. قد تتكرر هذه الدورة عدة مرات إذا كان الـ Effect يعتمد على props وحالة (state) تتغير مع الوقت. يوفر React قاعدة في الـ linter للتحقق من أنك حدّدت dependencies الـ Effect تحديدًا صحيحًا. وهذا يُبقي الـ Effect متزامنًا مع أحدث الـ props والحالة.

</Intro>

<YouWillLearn>

- كيف تختلف دورة حياة الـ Effect عن دورة حياة الـ component
- كيف تفكر في كل Effect على حدة بمعزل عن غيره
- متى يحتاج الـ Effect إلى إعادة المزامنة، ولماذا
- كيف تُحدَّد dependencies الـ Effect
- ماذا يعني أن تكون القيمة تفاعلية (reactive)
- ماذا تعني مصفوفة (array) الـ dependencies الفارغة
- كيف يتحقق React من صحة dependencies الـ Effect باستخدام الـ linter
- ماذا تفعل حين لا تتفق مع الـ linter

</YouWillLearn>

## دورة حياة الـ Effect {/*the-lifecycle-of-an-effect*/}

يمر كل component في React بدورة الحياة (lifecycle) نفسها:

- يعمل React _mount_ للـ component عندما يُضاف إلى الشاشة.
- يُحدَّث الـ component عندما يتلقى props أو حالة (state) جديدة، وعادةً يكون ذلك استجابةً لتفاعل.
- يعمل React _unmount_ للـ component عندما يُزال من الشاشة.

**هذه طريقة جيدة للتفكير في الـ components، لكنها _ليست_ كذلك للتفكير في الـ Effects.** بدلًا من ذلك، حاول أن تفكر في كل Effect بمعزل عن دورة حياة الـ component. يصف الـ Effect كيف [تزامن نظامًا خارجيًا](/learn/synchronizing-with-effects) مع الـ props والحالة الحالية. ومع تغيّر شيفرتك، ستحتاج المزامنة إلى أن تحدث بوتيرة أعلى أو أقل.

ولتوضيح ذلك، تأمل هذا الـ Effect الذي يربط الـ component بخادم (server) دردشة:

```js
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

يحدد جسم الـ Effect كيف **تبدأ المزامنة:**

```js {2-3}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

وتحدد دالة التنظيف (cleanup) التي يُرجعها الـ Effect كيف **توقف المزامنة:**

```js {5}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

قد تظن بحدسك أن React **سيبدأ المزامنة** عند عمل mount للـ component و**سيوقف المزامنة** عند عمل unmount له. لكن هذه ليست نهاية القصة! ففي بعض الأحيان قد يلزم أيضًا **بدء المزامنة وإيقافها عدة مرات** بينما يظل الـ component موجودًا بعد الـ mount.

لنرَ _لماذا_ يلزم ذلك، و_متى_ يحدث، و_كيف_ يمكنك التحكم في هذا السلوك.

<Note>

بعض الـ Effects لا تُرجع دالة تنظيف أصلًا. [في أغلب الأحيان،](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) سترغب في إرجاع واحدة، لكن إن لم تفعل، فسيتصرف React كما لو أنك أرجعت دالة تنظيف فارغة.

</Note>

### لماذا قد تحتاج المزامنة إلى أن تحدث أكثر من مرة {/*why-synchronization-may-need-to-happen-more-than-once*/}

تخيّل أن الـ component `ChatRoom` هذا يتلقى الـ prop `roomId` الذي يختاره المستخدم من قائمة منسدلة. لنفترض أن المستخدم اختار في البداية الغرفة `"general"` بوصفها `roomId`. سيعرض تطبيقك غرفة الدردشة `"general"`:

```js {3}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId /* "general" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

بعد عرض واجهة المستخدم، سيشغّل React الـ Effect لـ**بدء المزامنة.** فيتصل بالغرفة `"general"`:

```js {3,4}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
  }, [roomId]);
  // ...
```

حتى الآن كل شيء على ما يرام.

لاحقًا، يختار المستخدم غرفة أخرى من القائمة المنسدلة (مثل `"travel"`). أولًا، سيحدّث React واجهة المستخدم:

```js {1}
function ChatRoom({ roomId /* "travel" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

فكّر فيما ينبغي أن يحدث بعد ذلك. يرى المستخدم في الواجهة أن `"travel"` هي غرفة الدردشة المختارة. لكن الـ Effect الذي عمل في المرة الأخيرة ما زال متصلًا بالغرفة `"general"`. **لقد تغيّر الـ prop `roomId`، لذا فإن ما فعله الـ Effect حينها (الاتصال بالغرفة `"general"`) لم يعد يطابق الواجهة.**

في هذه المرحلة، تريد من React أن يفعل شيئين:

1. أن يوقف المزامنة مع `roomId` القديمة (يقطع الاتصال بالغرفة `"general"`)
2. أن يبدأ المزامنة مع `roomId` الجديدة (يتصل بالغرفة `"travel"`)

**لحسن الحظ، لقد علّمتَ React بالفعل كيف يفعل الأمرين!** يحدد جسم الـ Effect كيف تبدأ المزامنة، وتحدد دالة التنظيف (cleanup) كيف توقفها. كل ما يحتاج React إلى فعله الآن هو استدعاؤهما بالترتيب الصحيح ومع الـ props والحالة (state) الصحيحة. لنرَ كيف يحدث ذلك بالضبط.

### كيف يعيد React مزامنة الـ Effect {/*how-react-re-synchronizes-your-effect*/}

تذكّر أن الـ component `ChatRoom` تلقى قيمة جديدة للـ prop `roomId`. كانت `"general"`، وأصبحت الآن `"travel"`. يحتاج React إلى إعادة مزامنة الـ Effect ليعيد اتصالك بغرفة مختلفة.

ولـ**إيقاف المزامنة،** سيستدعي React دالة التنظيف (cleanup) التي أرجعها الـ Effect بعد الاتصال بالغرفة `"general"`. وبما أن `roomId` كانت `"general"`، فإن دالة التنظيف تقطع الاتصال بالغرفة `"general"`:

```js {6}
function ChatRoom({ roomId /* "general" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "general" room
    connection.connect();
    return () => {
      connection.disconnect(); // Disconnects from the "general" room
    };
    // ...
```

ثم سيشغّل React الـ Effect الذي قدّمته أثناء هذا الـ render. وهذه المرة تكون `roomId` هي `"travel"`، فـ**سيبدأ المزامنة** مع غرفة الدردشة `"travel"` (إلى أن تُستدعى دالة تنظيفها هي الأخرى في النهاية):

```js {3,4}
function ChatRoom({ roomId /* "travel" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "travel" room
    connection.connect();
    // ...
```

بفضل ذلك، أصبحت متصلًا الآن بالغرفة نفسها التي اختارها المستخدم في الواجهة. تفادينا الكارثة!

في كل مرة يعمل فيها React re-render للـ component بقيمة مختلفة لـ `roomId`، سيعيد الـ Effect المزامنة. فمثلًا، لنفترض أن المستخدم غيّر `roomId` من `"travel"` إلى `"music"`. مرة أخرى، **سيوقف** React **مزامنة** الـ Effect باستدعاء دالة التنظيف الخاصة به (فيقطع اتصالك بالغرفة `"travel"`). ثم **سيبدأ المزامنة** من جديد بتشغيل جسمه مع الـ prop `roomId` الجديد (فيوصلك بالغرفة `"music"`).

وأخيرًا، عندما ينتقل المستخدم إلى شاشة أخرى، يعمل React unmount لـ `ChatRoom`. لم تعد هناك حاجة إلى البقاء متصلًا أصلًا. **سيوقف** React **مزامنة** الـ Effect للمرة الأخيرة ويقطع اتصالك بغرفة الدردشة `"music"`.

### التفكير من منظور الـ Effect {/*thinking-from-the-effects-perspective*/}

لنلخّص كل ما حدث من منظور الـ component `ChatRoom`:

1. حدث mount لـ `ChatRoom` مع ضبط `roomId` على `"general"`
1. حُدّث `ChatRoom` مع ضبط `roomId` على `"travel"`
1. حُدّث `ChatRoom` مع ضبط `roomId` على `"music"`
1. حدث unmount لـ `ChatRoom`

في كل نقطة من هذه النقاط في دورة حياة الـ component (lifecycle)، فعل الـ Effect أشياء مختلفة:

1. اتصل الـ Effect بالغرفة `"general"`
1. قطع الـ Effect الاتصال بالغرفة `"general"` واتصل بالغرفة `"travel"`
1. قطع الـ Effect الاتصال بالغرفة `"travel"` واتصل بالغرفة `"music"`
1. قطع الـ Effect الاتصال بالغرفة `"music"`

لنفكر الآن فيما حدث من منظور الـ Effect نفسه:

```js
  useEffect(() => {
    // Your Effect connected to the room specified with roomId...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      // ...until it disconnected
      connection.disconnect();
    };
  }, [roomId]);
```

قد تدفعك بنية هذه الشيفرة إلى رؤية ما حدث على أنه سلسلة من الفترات الزمنية غير المتداخلة:

1. اتصل الـ Effect بالغرفة `"general"` (إلى أن قطع الاتصال)
1. اتصل الـ Effect بالغرفة `"travel"` (إلى أن قطع الاتصال)
1. اتصل الـ Effect بالغرفة `"music"` (إلى أن قطع الاتصال)

سابقًا، كنت تفكر من منظور الـ component. وعندما نظرت من منظور الـ component، كان من المغري أن تعدّ الـ Effects "callbacks" أو "أحداث (event) دورة الحياة" تُطلق في وقت محدد مثل "بعد الـ render" أو "قبل الـ unmount". هذه الطريقة في التفكير تتعقد بسرعة كبيرة، لذا من الأفضل تجنبها.

**بدلًا من ذلك، ركّز دائمًا على دورة بدء/إيقاف واحدة في كل مرة. ينبغي ألا يهم ما إذا كان الـ component في مرحلة mount أو تحديث أو unmount. كل ما عليك فعله هو أن تصف كيف تبدأ المزامنة وكيف توقفها. وإذا أحسنت ذلك، فسيتحمّل الـ Effect أن يبدأ ويتوقف أي عدد من المرات يلزم.**

قد يذكّرك هذا بأنك لا تفكر فيما إذا كان يحدث mount للـ component أم تحديث له حين تكتب منطق الـ render الذي ينشئ JSX. أنت تصف ما ينبغي أن يكون على الشاشة، ويتولى React [بقية الأمر.](/learn/reacting-to-input-with-state)

### كيف يتحقق React من قدرة الـ Effect على إعادة المزامنة {/*how-react-verifies-that-your-effect-can-re-synchronize*/}

هذا مثال حي يمكنك التجريب عليه. اضغط "Open chat" لعمل mount للـ component `ChatRoom`:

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

لاحظ أنك عند الـ mount الأول للـ component ترى ثلاثة سجلات:

1. `✅ Connecting to "general" room at https://localhost:1234...` *(في التطوير فقط)*
1. `❌ Disconnected from "general" room at https://localhost:1234.` *(في التطوير فقط)*
1. `✅ Connecting to "general" room at https://localhost:1234...`

السجلان الأولان يظهران في التطوير فقط. ففي التطوير، يعمل React دائمًا remount لكل component مرة واحدة.

**يتحقق React من قدرة الـ Effect على إعادة المزامنة بإجباره على فعل ذلك فورًا في التطوير.** قد يذكّرك هذا بفتح باب وإغلاقه مرة إضافية للتأكد من أن قفل الباب يعمل. يبدأ React الـ Effect ويوقفه مرة إضافية في التطوير ليتحقق من أنك [نفّذت دالة التنظيف (cleanup) الخاصة به جيدًا.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

السبب الرئيسي الذي يجعل الـ Effect يعيد المزامنة عمليًا هو تغيّر بعض البيانات التي يستخدمها. في الـ sandbox أعلاه، غيّر غرفة الدردشة المختارة. لاحظ كيف يعيد الـ Effect المزامنة عندما يتغير `roomId`.

لكن هناك أيضًا حالات أقل شيوعًا تلزم فيها إعادة المزامنة. فمثلًا، جرّب تعديل `serverUrl` في الـ sandbox أعلاه بينما الدردشة مفتوحة. لاحظ كيف يعيد الـ Effect المزامنة استجابةً لتعديلاتك على الشيفرة. وقد يضيف React في المستقبل مزيدًا من الميزات التي تعتمد على إعادة المزامنة.

### كيف يعرف React أنه يحتاج إلى إعادة مزامنة الـ Effect {/*how-react-knows-that-it-needs-to-re-synchronize-the-effect*/}

ربما تتساءل كيف عرف React أن الـ Effect يحتاج إلى إعادة المزامنة بعد تغيّر `roomId`. السبب أنك *أخبرتَ React* بأن شيفرته تعتمد على `roomId` بإدراجه في [قائمة الـ dependencies:](/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)

```js {1,3,8}
function ChatRoom({ roomId }) { // The roomId prop may change over time
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads roomId
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]); // So you tell React that this Effect "depends on" roomId
  // ...
```

إليك كيف يعمل ذلك:

1. كنت تعرف أن `roomId` هو prop، أي أنه قد يتغير مع الوقت.
2. كنت تعرف أن الـ Effect يقرأ `roomId` (فمنطقه يعتمد إذن على قيمة قد تتغير لاحقًا).
3. ولهذا حدّدته dependency للـ Effect (كي يعيد المزامنة عندما يتغير `roomId`).

في كل مرة بعد أن يعمل React re-render للـ component، سينظر إلى مصفوفة (array) الـ dependencies التي مرّرتها. وإذا اختلفت أي قيمة في المصفوفة عن القيمة الموجودة في الموضع نفسه التي مرّرتها أثناء الـ render السابق، فسيعيد React مزامنة الـ Effect.

فمثلًا، إذا مرّرت `["general"]` أثناء الـ render الأول، ثم مرّرت لاحقًا `["travel"]` أثناء الـ render التالي، فسيقارن React بين `"general"` و`"travel"`. هاتان قيمتان مختلفتان (تُقارنان باستخدام [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، لذا سيعيد React مزامنة الـ Effect. أما إذا عمل React re-render للـ component ولم يتغير `roomId`، فسيبقى الـ Effect متصلًا بالغرفة نفسها.

### يمثّل كل Effect عملية مزامنة منفصلة {/*each-effect-represents-a-separate-synchronization-process*/}

قاوم إغراء إضافة منطق غير مرتبط إلى الـ Effect لمجرد أن هذا المنطق يجب أن يعمل في الوقت نفسه مع Effect كتبته بالفعل. فمثلًا، لنفترض أنك تريد إرسال حدث (event) تحليلات عندما يزور المستخدم الغرفة. لديك بالفعل Effect يعتمد على `roomId`، فقد تميل إلى إضافة استدعاء التحليلات هناك:

```js {3}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId]);
  // ...
}
```

لكن تخيّل أنك أضفت لاحقًا dependency آخر إلى هذا الـ Effect يستلزم إعادة إنشاء الاتصال. إذا أعاد هذا الـ Effect المزامنة، فسيستدعي أيضًا `logVisit(roomId)` للغرفة نفسها، وهذا ما لم تقصده. إن تسجيل الزيارة **عملية منفصلة** عن الاتصال. اكتبهما في Effect منفصل لكل منهما:

```js {2-4}
function ChatRoom({ roomId }) {
  useEffect(() => {
    logVisit(roomId);
  }, [roomId]);

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    // ...
  }, [roomId]);
  // ...
}
```

**ينبغي أن يمثّل كل Effect في شيفرتك عملية مزامنة منفصلة ومستقلة.**

في المثال أعلاه، حذف أحد الـ Effects لن يكسر منطق الـ Effect الآخر. وهذا مؤشر جيد على أنهما يزامنان أشياء مختلفة، ولذلك كان من المنطقي فصلهما. أما إذا قسّمت قطعة منطق متماسكة إلى عدة Effects منفصلة، فقد تبدو الشيفرة "أنظف" لكنها ستكون [أصعب في الصيانة.](/learn/you-might-not-need-an-effect#chains-of-computations) ولهذا ينبغي أن تفكر فيما إذا كانت العمليات واحدة أم منفصلة، لا فيما إذا كانت الشيفرة تبدو أنظف.

## الـ Effects "تتفاعل" مع القيم التفاعلية {/*effects-react-to-reactive-values*/}

يقرأ الـ Effect متغيرين (variable): `serverUrl` و`roomId`، لكنك حدّدت `roomId` فقط بوصفه dependency:

```js {5,10}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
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

لماذا لا يحتاج `serverUrl` إلى أن يكون dependency؟

السبب أن `serverUrl` لا يتغير أبدًا بسبب re-render. فهو دائمًا نفسه مهما كان عدد مرات عمل React re-render للـ component وأيًّا كان سببه. وبما أن `serverUrl` لا يتغير أبدًا، فلا معنى لتحديده dependency. فالـ dependencies في النهاية لا تفعل شيئًا إلا عندما تتغير مع الوقت!

من ناحية أخرى، قد يختلف `roomId` عند عمل re-render. **الـ props والحالة (state) والقيم الأخرى المعرَّفة داخل الـ component _تفاعلية (reactive)_ لأنها تُحسب أثناء الـ render وتشارك في تدفق البيانات في React.**

لو كان `serverUrl` متغير حالة (state variable)، لكان تفاعليًا. ويجب تضمين القيم التفاعلية في الـ dependencies:

```js {2,5,10}
function ChatRoom({ roomId }) { // Props change over time
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // State may change over time

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads props and state
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So you tell React that this Effect "depends on" on props and state
  // ...
}
```

بتضمين `serverUrl` بوصفه dependency، تضمن أن يعيد الـ Effect المزامنة بعد تغيّره.

جرّب تغيير غرفة الدردشة المختارة أو عدّل عنوان URL للخادم (server) في الـ sandbox هذا:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

كلما غيّرت قيمة تفاعلية مثل `roomId` أو `serverUrl`، يعيد الـ Effect الاتصال بخادم الدردشة.

### ماذا يعني Effect بـ dependencies فارغة {/*what-an-effect-with-empty-dependencies-means*/}

ماذا يحدث إذا نقلت كلًّا من `serverUrl` و`roomId` إلى خارج الـ component؟

```js {1,2}
const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

الآن لا تستخدم شيفرة الـ Effect *أي* قيمة تفاعلية (reactive)، لذا يمكن أن تكون الـ dependencies فارغة (`[]`).

وبالتفكير من منظور الـ component، تعني مصفوفة (array) الـ dependencies الفارغة `[]` أن هذا الـ Effect يتصل بغرفة الدردشة فقط عند الـ mount، ويقطع الاتصال فقط عند الـ unmount. (ضع في بالك أن React سيظل [يعيد مزامنته مرة إضافية](#how-react-verifies-that-your-effect-can-re-synchronize) في التطوير لاختبار منطقك تحت الضغط.)


<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'general';

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the {roomId} room!</h1>;
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom />}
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

لكن إذا [فكرت من منظور الـ Effect،](#thinking-from-the-effects-perspective) فلا حاجة إلى التفكير في الـ mount والـ unmount أصلًا. المهم أنك حدّدت ما يفعله الـ Effect لبدء المزامنة وإيقافها. اليوم، ليست لديه dependencies تفاعلية. لكن إذا أردت يومًا أن يغيّر المستخدم `roomId` أو `serverUrl` مع الوقت (وسيصبحان عندها تفاعليين)، فلن تتغير شيفرة الـ Effect. وكل ما عليك هو إضافتهما إلى الـ dependencies.

### جميع المتغيرات المعرَّفة في جسم الـ component تفاعلية {/*all-variables-declared-in-the-component-body-are-reactive*/}

الـ props والحالة (state) ليست القيم التفاعلية (reactive) الوحيدة. فالقيم التي تحسبها منها تفاعلية أيضًا. إذا تغيرت الـ props أو الحالة، فسيعمل React re-render للـ component، وستتغير القيم المحسوبة منها كذلك. ولهذا ينبغي أن تكون جميع المتغيرات (variable) من جسم الـ component التي يستخدمها الـ Effect في قائمة dependencies الـ Effect.

لنفترض أن المستخدم يستطيع اختيار خادم (server) دردشة من القائمة المنسدلة، لكنه يستطيع أيضًا ضبط خادم افتراضي في الإعدادات. لنفترض أنك وضعت حالة الإعدادات في [context](/learn/scaling-up-with-reducer-and-context) فتقرأ `settings` من ذلك الـ context. الآن تحسب `serverUrl` اعتمادًا على الخادم المختار من الـ props والخادم الافتراضي:

```js {3,5,10}
function ChatRoom({ roomId, selectedServerUrl }) { // roomId is reactive
  const settings = useContext(SettingsContext); // settings is reactive
  const serverUrl = selectedServerUrl ?? settings.defaultServerUrl; // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Your Effect reads roomId and serverUrl
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]); // So it needs to re-synchronize when either of them changes!
  // ...
}
```

في هذا المثال، `serverUrl` ليس prop ولا متغير حالة (state variable). إنه متغير عادي تحسبه أثناء الـ render. لكن بما أنه يُحسب أثناء الـ render، فقد يتغير بسبب re-render. ولهذا فهو تفاعلي.

**جميع القيم داخل الـ component (بما فيها الـ props والحالة والمتغيرات في جسم الـ component) تفاعلية. وأي قيمة تفاعلية قد تتغير عند re-render، لذا يجب أن تضمّن القيم التفاعلية في dependencies الـ Effect.**

بعبارة أخرى، "تتفاعل" الـ Effects مع جميع القيم من جسم الـ component.

<DeepDive>

#### هل يمكن أن تكون القيم العامة أو القابلة للتعديل dependencies؟ {/*can-global-or-mutable-values-be-dependencies*/}

القيم القابلة للتعديل (بما فيها المتغيرات (variable) العامة) ليست تفاعلية.

**لا يمكن أن تكون قيمة قابلة للتعديل مثل [`location.pathname`](https://developer.mozilla.org/en-US/docs/Web/API/Location/pathname) dependency.** فهي قابلة للتعديل، لذا قد تتغير في أي وقت وخارج تدفق بيانات الـ render في React تمامًا. تغييرها لن يؤدي إلى re-render للـ component. لذلك، حتى لو حدّدتها في الـ dependencies، فلن *يعرف* React أن عليه إعادة مزامنة الـ Effect عندما تتغير. وهذا ينتهك أيضًا قواعد React لأن قراءة بيانات قابلة للتعديل أثناء الـ render (وهو الوقت الذي تُحسب فيه الـ dependencies) تنتهك [نقاء الـ render.](/learn/keeping-components-pure) بدلًا من ذلك، ينبغي أن تقرأ قيمة خارجية قابلة للتعديل وتعمل subscribe فيها باستخدام [`useSyncExternalStore`.](/learn/you-might-not-need-an-effect#subscribing-to-an-external-store)

**ولا يمكن أيضًا أن تكون قيمة قابلة للتعديل مثل [`ref.current`](/reference/react/useRef#reference) أو الأشياء التي تقرؤها منها dependency.** كائن (object) الـ ref الذي تُرجعه `useRef` نفسه يمكن أن يكون dependency، لكن خاصيته `current` قابلة للتعديل عمدًا. فهي تتيح لك [تتبع شيء ما دون إطلاق re-render.](/learn/referencing-values-with-refs) لكن بما أن تغييرها لا يؤدي إلى re-render، فهي ليست قيمة تفاعلية، ولن يعرف React أن عليه إعادة تشغيل الـ Effect عندما تتغير.

وكما ستتعلم لاحقًا في هذه الصفحة، سيفحص الـ linter هذه المشكلات تلقائيًا.

</DeepDive>

### يتحقق React من أنك حدّدت كل قيمة تفاعلية بوصفها dependency {/*react-verifies-that-you-specified-every-reactive-value-as-a-dependency*/}

إذا كان الـ linter لديك [مضبوطًا لـ React،](/learn/editor-setup#linting) فسيتحقق من أن كل قيمة تفاعلية (reactive) تستخدمها شيفرة الـ Effect مصرَّح عنها dependency له. فمثلًا، هذا خطأ lint لأن كلًّا من `roomId` و`serverUrl` تفاعلي:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // <-- Something's wrong here!

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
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

قد يبدو هذا خطأً من React، لكن React في الحقيقة يشير إلى خطأ في شيفرتك. فكلٌّ من `roomId` و`serverUrl` قد يتغير مع الوقت، لكنك تنسى إعادة مزامنة الـ Effect عند تغيّرهما. ستبقى متصلًا بالقيمتين الأوليين لـ `roomId` و`serverUrl` حتى بعد أن يختار المستخدم قيمًا مختلفة في الواجهة.

لإصلاح الخطأ، اتبع اقتراح الـ linter بتحديد `roomId` و`serverUrl` بوصفهما dependencies للـ Effect:

```js {9}
function ChatRoom({ roomId }) { // roomId is reactive
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // serverUrl is reactive
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]); // ✅ All dependencies declared
  // ...
}
```

جرّب هذا الإصلاح في الـ sandbox أعلاه. تحقق من اختفاء خطأ الـ linter، ومن أن الدردشة تعيد الاتصال عند الحاجة.

<Note>

في بعض الحالات، *يعرف* React أن القيمة لا تتغير أبدًا مع أنها مُعرَّفة داخل الـ component. فمثلًا، [دالة الضبط `set`](/reference/react/useState#setstate) التي تُرجعها `useState` وكائن (object) الـ ref الذي تُرجعه [`useRef`](/reference/react/useRef) *مستقران*، أي أنهما مضمونان ألا يتغيرا عند re-render. القيم المستقرة ليست تفاعلية، لذا يمكنك حذفها من القائمة. ويُسمح أيضًا بتضمينها: فهي لن تتغير، لذا لا يهم ذلك.

</Note>

### ماذا تفعل عندما لا تريد إعادة المزامنة {/*what-to-do-when-you-dont-want-to-re-synchronize*/}

في المثال السابق، أصلحتَ خطأ الـ linter بإدراج `roomId` و`serverUrl` بوصفهما dependencies.

**لكن يمكنك بدلًا من ذلك أن "تثبت" للـ linter أن هاتين القيمتين ليستا قيمتين تفاعليتين (reactive)،** أي أنهما *لا يمكن* أن تتغيرا نتيجةً لـ re-render. فمثلًا، إذا كانت `serverUrl` و`roomId` لا تعتمدان على الـ render وتحملان دائمًا القيمتين نفسيهما، فيمكنك نقلهما إلى خارج الـ component. عندها لا تحتاجان إلى أن تكونا dependencies:

```js {1,2,11}
const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
const roomId = 'general'; // roomId is not reactive

function ChatRoom() {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

ويمكنك أيضًا نقلهما *إلى داخل الـ Effect.* فهما لا تُحسبان أثناء الـ render، لذا فهما ليستا تفاعليتين:

```js {3,4,10}
function ChatRoom() {
  useEffect(() => {
    const serverUrl = 'https://localhost:1234'; // serverUrl is not reactive
    const roomId = 'general'; // roomId is not reactive
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []); // ✅ All dependencies declared
  // ...
}
```

**الـ Effects كتل شيفرة تفاعلية.** فهي تعيد المزامنة عندما تتغير القيم التي تقرؤها بداخلها. وخلافًا لمعالجات الأحداث (event handler) التي لا تعمل إلا مرة واحدة لكل تفاعل، تعمل الـ Effects كلما لزمت المزامنة.

**لا يمكنك "اختيار" الـ dependencies.** يجب أن تتضمن الـ dependencies كل [قيمة تفاعلية](#all-variables-declared-in-the-component-body-are-reactive) تقرؤها في الـ Effect. ويفرض الـ linter ذلك. قد يؤدي هذا أحيانًا إلى مشكلات مثل الحلقات اللانهائية وإعادة مزامنة الـ Effect بوتيرة مفرطة. لا تعالج هذه المشكلات بكتم الـ linter! إليك ما ينبغي أن تجرّبه بدلًا من ذلك:

* **تحقق من أن الـ Effect يمثّل عملية مزامنة مستقلة.** إذا كان الـ Effect لا يزامن شيئًا، فـ[قد لا يكون ضروريًا.](/learn/you-might-not-need-an-effect) وإذا كان يزامن عدة أشياء مستقلة، فـ[قسّمه.](#each-effect-represents-a-separate-synchronization-process)

* **إذا أردت قراءة أحدث قيمة للـ props أو الحالة (state) دون "التفاعل" معها وإعادة مزامنة الـ Effect،** فيمكنك تقسيم الـ Effect إلى جزء تفاعلي (تُبقيه في الـ Effect) وجزء غير تفاعلي (تستخرجه إلى شيء يسمى _Effect Event_). [اقرأ عن فصل الأحداث عن الـ Effects.](/learn/separating-events-from-effects)

* **تجنّب الاعتماد على الكائنات (object) والدوال (function) بوصفها dependencies.** إذا أنشأت كائنات ودوال أثناء الـ render ثم قرأتها من Effect، فستكون مختلفة في كل render. وهذا سيجعل الـ Effect يعيد المزامنة في كل مرة. [اقرأ المزيد عن إزالة الـ dependencies غير الضرورية من الـ Effects.](/learn/removing-effect-dependencies)

<Pitfall>

الـ linter صديقك، لكن قدراته محدودة. فهو لا يعرف إلا متى تكون الـ dependencies *خاطئة*. ولا يعرف *أفضل* طريقة لحل كل حالة. إذا اقترح الـ linter dependency، لكن إضافته تسبب حلقة، فهذا لا يعني أنه ينبغي تجاهل الـ linter. عليك أن تغيّر الشيفرة داخل الـ Effect (أو خارجه) بحيث لا تكون تلك القيمة تفاعلية ولا *تحتاج* إلى أن تكون dependency.

إذا كانت لديك قاعدة شيفرة قائمة، فقد تجد فيها بعض الـ Effects التي تكتم الـ linter هكذا:

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

في [الصفحتين](/learn/separating-events-from-effects) [التاليتين](/learn/removing-effect-dependencies)، ستتعلم كيف تصلح هذه الشيفرة دون انتهاك القواعد. وهي دائمًا تستحق الإصلاح!

</Pitfall>

<Recap>

- يمكن أن يعمل React mount للـ components، وأن يحدّثها، وأن يعمل unmount لها.
- لكل Effect دورة حياة (lifecycle) منفصلة عن الـ component المحيط به.
- يصف كل Effect عملية مزامنة منفصلة يمكن أن *تبدأ* و*تتوقف*.
- عندما تكتب الـ Effects وتقرؤها، فكّر من منظور كل Effect على حدة (كيف تبدأ المزامنة وتتوقف) لا من منظور الـ component (كيف يحدث له mount أو تحديث أو unmount).
- القيم المعرَّفة داخل جسم الـ component "تفاعلية".
- ينبغي للقيم التفاعلية أن تعيد مزامنة الـ Effect لأنها قد تتغير مع الوقت.
- يتحقق الـ linter من أن جميع القيم التفاعلية المستخدمة داخل الـ Effect محدَّدة بوصفها dependencies.
- جميع الأخطاء التي يُبلغ عنها الـ linter أخطاء حقيقية. وهناك دائمًا طريقة لإصلاح الشيفرة دون انتهاك القواعد.

</Recap>

<Challenges>

#### أصلح إعادة الاتصال عند كل ضغطة مفتاح {/*fix-reconnecting-on-every-keystroke*/}

في هذا المثال، يتصل الـ component `ChatRoom` بغرفة الدردشة عند الـ mount، ويقطع الاتصال عند الـ unmount، ويعيد الاتصال عندما تختار غرفة دردشة مختلفة. هذا السلوك صحيح، لذا عليك أن تُبقيه يعمل.

لكن هناك مشكلة. كلما كتبت في حقل إدخال الرسالة في الأسفل، يعيد `ChatRoom` *أيضًا* الاتصال بالدردشة. (يمكنك ملاحظة ذلك بمسح وحدة التحكم (console) ثم الكتابة في الحقل.) أصلح المشكلة بحيث لا يحدث ذلك.

<Hint>

قد تحتاج إلى إضافة مصفوفة (array) الـ dependencies لهذا الـ Effect. ما الـ dependencies التي ينبغي أن تكون فيها؟

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  });

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

<Solution>

لم يكن لهذا الـ Effect مصفوفة الـ dependencies أصلًا، لذا كان يعيد المزامنة بعد كل re-render. أولًا، أضف مصفوفة الـ dependencies. ثم تأكد من أن كل قيمة تفاعلية (reactive) يستخدمها الـ Effect محدَّدة في المصفوفة. فمثلًا، `roomId` تفاعلي (لأنه prop)، لذا ينبغي تضمينه في المصفوفة. وهذا يضمن أن تعيد الدردشة الاتصال عندما يختار المستخدم غرفة مختلفة. من ناحية أخرى، `serverUrl` مُعرَّف خارج الـ component. ولهذا لا يحتاج إلى أن يكون في المصفوفة.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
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

</Solution>

#### شغّل المزامنة وأوقفها {/*switch-synchronization-on-and-off*/}

في هذا المثال، يعمل Effect subscribe في حدث (event) النافذة [`pointermove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event) لتحريك نقطة وردية على الشاشة. جرّب تمرير المؤشر فوق منطقة المعاينة (أو لمس الشاشة إن كنت على جهاز محمول)، ولاحظ كيف تتبع النقطة الوردية حركتك.

هناك أيضًا مربع اختيار. يؤدي وضع علامة في مربع الاختيار إلى تبديل متغير الحالة (state variable) `canMove`، لكن متغير الحالة هذا غير مستخدم في أي مكان في الشيفرة. مهمتك تغيير الشيفرة بحيث تتوقف النقطة عن الحركة عندما تكون `canMove` تساوي `false` (أي عندما تُزال العلامة من مربع الاختيار). وبعد أن تعيد تفعيل مربع الاختيار (وتضبط `canMove` على `true`)، ينبغي أن يتبع المربع الحركة مرة أخرى. بعبارة أخرى، ينبغي أن يبقى تحرّك النقطة أو توقفها متزامنًا مع حالة مربع الاختيار، مفعَّلًا كان أم لا.

<Hint>

لا يمكنك تعريف Effect بشكل شرطي. لكن الشيفرة داخل الـ Effect يمكنها استخدام الشروط!

</Hint>

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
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

<Solution>

أحد الحلول أن تغلّف استدعاء `setPosition` بشرط `if (canMove) { ... }`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

أو يمكنك بدلًا من ذلك أن تغلّف منطق *الـ subscription في الحدث* بشرط `if (canMove) { ... }`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    if (canMove) {
      window.addEventListener('pointermove', handleMove);
      return () => window.removeEventListener('pointermove', handleMove);
    }
  }, [canMove]);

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

في الحالتين، `canMove` متغير تفاعلي (reactive) تقرؤه داخل الـ Effect. ولهذا يجب تحديده في قائمة dependencies الـ Effect. وهذا يضمن أن يعيد الـ Effect المزامنة بعد كل تغيير في قيمته.

</Solution>

#### تحرَّ خطأ القيمة القديمة {/*investigate-a-stale-value-bug*/}

في هذا المثال، ينبغي أن تتحرك النقطة الوردية عندما يكون مربع الاختيار مفعَّلًا، وأن تتوقف عن الحركة عندما يكون غير مفعَّل. وقد نُفّذ المنطق الخاص بذلك بالفعل: يفحص معالج الحدث (event handler) `handleMove` متغير الحالة (state variable) `canMove`.

لكن لسبب ما، يبدو أن متغير الحالة `canMove` داخل `handleMove` "قديم" (stale): فهو دائمًا `true`، حتى بعد أن تزيل العلامة من مربع الاختيار. كيف يكون هذا ممكنًا؟ ابحث عن الخطأ في الشيفرة وأصلحه.

<Hint>

إذا رأيت قاعدة في الـ linter مكتومة، فأزل الكتم! فهنا تكمن الأخطاء عادةً.

</Hint>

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

<Solution>

كانت المشكلة في الشيفرة الأصلية هي كتم الـ linter الخاص بالـ dependencies. إذا أزلت الكتم، فسترى أن هذا الـ Effect يعتمد على الدالة `handleMove`. وهذا منطقي: `handleMove` مُعرَّفة داخل جسم الـ component، مما يجعلها قيمة تفاعلية (reactive). يجب تحديد كل قيمة تفاعلية بوصفها dependency، وإلا فقد تصبح قديمة مع الوقت!

لقد "كذب" كاتب الشيفرة الأصلية على React حين قال إن الـ Effect لا يعتمد (`[]`) على أي قيمة تفاعلية. ولهذا لم يعد React مزامنة الـ Effect بعد أن تغيرت `canMove` (وتغيرت معها `handleMove`). ولأن React لم يعد مزامنة الـ Effect، فإن `handleMove` المرفقة بوصفها مستمعًا (listener) هي الدالة `handleMove` التي أُنشئت أثناء الـ render الأول. وأثناء الـ render الأول، كانت `canMove` تساوي `true`، ولهذا فإن `handleMove` من الـ render الأول سترى تلك القيمة إلى الأبد.

**إذا لم تكتم الـ linter أبدًا، فلن ترى مشكلات القيم القديمة أبدًا.** هناك عدة طرق مختلفة لحل هذا الخطأ، لكن ينبغي أن تبدأ دائمًا بإزالة كتم الـ linter. ثم غيّر الشيفرة لإصلاح خطأ الـ lint.

يمكنك تغيير dependencies الـ Effect إلى `[handleMove]`، لكن بما أنها ستكون دالة (function) معرَّفة حديثًا في كل render، فيمكنك أيضًا إزالة مصفوفة (array) الـ dependencies تمامًا. عندها *سيعيد* الـ Effect المزامنة بعد كل re-render:

<Sandpack>

```js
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
  });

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

هذا الحل يعمل، لكنه ليس مثاليًا. فإذا وضعت `console.log('Resubscribing')` داخل الـ Effect، فستلاحظ أنه يعمل subscribe من جديد بعد كل re-render. عمل subscribe من جديد سريع، لكن يظل من الجيد تجنب فعل ذلك بهذه الوتيرة.

الإصلاح الأفضل هو نقل الدالة `handleMove` *إلى داخل* الـ Effect. عندها لن تكون `handleMove` قيمة تفاعلية، ولن يعتمد الـ Effect على دالة. بل سيحتاج إلى الاعتماد على `canMove` التي تقرؤها شيفرتك الآن من داخل الـ Effect. وهذا يطابق السلوك الذي أردته، لأن الـ Effect سيبقى الآن متزامنًا مع قيمة `canMove`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [canMove, setCanMove] = useState(true);

  useEffect(() => {
    function handleMove(e) {
      if (canMove) {
        setPosition({ x: e.clientX, y: e.clientY });
      }
    }

    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, [canMove]);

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

جرّب إضافة `console.log('Resubscribing')` داخل جسم الـ Effect ولاحظ أنه الآن لا يعمل subscribe من جديد إلا عندما تبدّل مربع الاختيار (تتغير `canMove`) أو تعدّل الشيفرة. وهذا يجعله أفضل من النهج السابق الذي كان يعمل subscribe من جديد دائمًا.

ستتعلم نهجًا أعم لهذا النوع من المشكلات في [فصل الأحداث عن الـ Effects.](/learn/separating-events-from-effects)

</Solution>

#### أصلح تبديل الاتصال {/*fix-a-connection-switch*/}

في هذا المثال، تعرض خدمة الدردشة في `chat.js` اثنتين من الـ APIs المختلفة: `createEncryptedConnection` و`createUnencryptedConnection`. يتيح الـ root component `App` للمستخدم اختيار استخدام التشفير أو عدمه، ثم يمرّر دالة (function) الـ API المقابلة إلى الـ component الابن (child) `ChatRoom` بوصفها الـ prop `createConnection`.

لاحظ أن سجلات وحدة التحكم تقول في البداية إن الاتصال غير مشفَّر. جرّب تفعيل مربع الاختيار: لن يحدث شيء. لكن إذا غيّرت الغرفة المختارة بعد ذلك، فستعيد الدردشة الاتصال *وتفعّل* التشفير (كما سترى من رسائل وحدة التحكم). هذا خطأ برمجي. أصلحه بحيث يتسبب تبديل مربع الاختيار *أيضًا* في إعادة اتصال الدردشة.

<Hint>

كتم الـ linter مريب دائمًا. هل يمكن أن يكون هذا خطأً برمجيًا؟

</Hint>

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [8]}} src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

إذا أزلت كتم الـ linter، فسترى خطأً منه. المشكلة أن `createConnection` هو prop، فهو إذن قيمة تفاعلية (reactive). وقد يتغير مع الوقت! (وفي الواقع، ينبغي أن يتغير: فعندما يفعّل المستخدم مربع الاختيار، يمرّر الـ component الأب (parent) قيمة مختلفة للـ prop `createConnection`.) ولهذا ينبغي أن يكون dependency. أضفه إلى القائمة لإصلاح الخطأ:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        createConnection={isEncrypted ?
          createEncryptedConnection :
          createUnencryptedConnection
        }
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';

export default function ChatRoom({ roomId, createConnection }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, createConnection]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

من الصحيح أن `createConnection` هو dependency. لكن هذه الشيفرة هشّة بعض الشيء، لأن أحدًا قد يعدّل الـ component `App` ليمرّر دالة مضمّنة (inline) قيمةً لهذا الـ prop. في تلك الحالة ستكون قيمته مختلفة في كل مرة يعمل فيها React re-render للـ component `App`، فقد يعيد الـ Effect المزامنة بوتيرة مفرطة. ولتجنب ذلك، يمكنك تمرير `isEncrypted` بدلًا منها:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [isEncrypted, setIsEncrypted] = useState(false);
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
          checked={isEncrypted}
          onChange={e => setIsEncrypted(e.target.checked)}
        />
        Enable encryption
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
        isEncrypted={isEncrypted}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useEffect } from 'react';
import {
  createEncryptedConnection,
  createUnencryptedConnection,
} from './chat.js';

export default function ChatRoom({ roomId, isEncrypted }) {
  useEffect(() => {
    const createConnection = isEncrypted ?
      createEncryptedConnection :
      createUnencryptedConnection;
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, isEncrypted]);

  return <h1>Welcome to the {roomId} room!</h1>;
}
```

```js src/chat.js
export function createEncryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ 🔐 Connecting to "' + roomId + '... (encrypted)');
    },
    disconnect() {
      console.log('❌ 🔐 Disconnected from "' + roomId + '" room (encrypted)');
    }
  };
}

export function createUnencryptedConnection(roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '... (unencrypted)');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room (unencrypted)');
    }
  };
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

في هذه النسخة، يمرّر الـ component `App` prop بقيمة منطقية (boolean) بدلًا من دالة. وداخل الـ Effect، تقرر أي دالة تستخدم. وبما أن كلًّا من `createEncryptedConnection` و`createUnencryptedConnection` مُعرَّفة خارج الـ component، فهما ليستا تفاعليتين، ولا تحتاجان إلى أن تكونا dependencies. ستتعلم المزيد عن ذلك في [إزالة dependencies الـ Effect.](/learn/removing-effect-dependencies)

</Solution>

#### املأ سلسلة من القوائم المنسدلة {/*populate-a-chain-of-select-boxes*/}

في هذا المثال، هناك قائمتان منسدلتان (select). تتيح إحداهما للمستخدم اختيار كوكب. وتتيح الأخرى للمستخدم اختيار مكان *على ذلك الكوكب.* القائمة الثانية لا تعمل بعد. مهمتك أن تجعلها تعرض الأماكن الموجودة على الكوكب المختار.

انظر كيف تعمل القائمة المنسدلة الأولى. إنها تملأ حالة `planetList` بنتيجة استدعاء الـ API `"/planets"`. ويُحفظ معرّف الكوكب المختار حاليًا في متغير الحالة `planetId`. عليك أن تجد أين تضيف بعض الشيفرة الإضافية بحيث يُملأ متغير الحالة `placeList` بنتيجة استدعاء الـ API `"/planets/" + planetId + "/places"`.

إذا نفّذت ذلك على الوجه الصحيح، فإن اختيار كوكب ينبغي أن يملأ قائمة الأماكن. وتغيير الكوكب ينبغي أن يغيّر قائمة الأماكن.

<Hint>

إذا كانت لديك عمليتا مزامنة مستقلتان، فعليك كتابة Effect منفصل لكل منهما.

</Hint>

<Sandpack>

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

<Solution>

هناك عمليتا مزامنة مستقلتان:

- القائمة المنسدلة الأولى متزامنة مع القائمة البعيدة للكواكب.
- القائمة المنسدلة الثانية متزامنة مع القائمة البعيدة للأماكن الخاصة بـ `planetId` الحالية.

ولهذا من المنطقي وصفهما في Effect منفصل لكل منهما. إليك مثالًا على كيفية فعل ذلك:

<Sandpack>

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export default function Page() {
  const [planetList, setPlanetList] = useState([])
  const [planetId, setPlanetId] = useState('');

  const [placeList, setPlaceList] = useState([]);
  const [placeId, setPlaceId] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchData('/planets').then(result => {
      if (!ignore) {
        console.log('Fetched a list of planets.');
        setPlanetList(result);
        setPlanetId(result[0].id); // Select the first planet
      }
    });
    return () => {
      ignore = true;
    }
  }, []);

  useEffect(() => {
    if (planetId === '') {
      // Nothing is selected in the first box yet
      return;
    }

    let ignore = false;
    fetchData('/planets/' + planetId + '/places').then(result => {
      if (!ignore) {
        console.log('Fetched a list of places on "' + planetId + '".');
        setPlaceList(result);
        setPlaceId(result[0].id); // Select the first place
      }
    });
    return () => {
      ignore = true;
    }
  }, [planetId]);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '???'} on {planetId || '???'} </p>
    </>
  );
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

هذه الشيفرة فيها بعض التكرار. لكن هذا ليس سببًا وجيهًا لدمجها في Effect واحد! فلو فعلت ذلك، لاضطررت إلى دمج dependencies الـ Effect الأول والثاني في قائمة واحدة، وعندها سيؤدي تغيير الكوكب إلى إعادة جلب قائمة جميع الكواكب. الـ Effects ليست أداة لإعادة استخدام الشيفرة.

بدلًا من ذلك، ولتقليل التكرار، يمكنك استخراج بعض المنطق إلى custom Hook مثل `useSelectOptions` أدناه:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { useSelectOptions } from './useSelectOptions.js';

export default function Page() {
  const [
    planetList,
    planetId,
    setPlanetId
  ] = useSelectOptions('/planets');

  const [
    placeList,
    placeId,
    setPlaceId
  ] = useSelectOptions(planetId ? `/planets/${planetId}/places` : null);

  return (
    <>
      <label>
        Pick a planet:{' '}
        <select value={planetId} onChange={e => {
          setPlanetId(e.target.value);
        }}>
          {planetList?.map(planet =>
            <option key={planet.id} value={planet.id}>{planet.name}</option>
          )}
        </select>
      </label>
      <label>
        Pick a place:{' '}
        <select value={placeId} onChange={e => {
          setPlaceId(e.target.value);
        }}>
          {placeList?.map(place =>
            <option key={place.id} value={place.id}>{place.name}</option>
          )}
        </select>
      </label>
      <hr />
      <p>You are going to: {placeId || '...'} on {planetId || '...'} </p>
    </>
  );
}
```

```js src/useSelectOptions.js
import { useState, useEffect } from 'react';
import { fetchData } from './api.js';

export function useSelectOptions(url) {
  const [list, setList] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  useEffect(() => {
    if (url === null) {
      return;
    }

    let ignore = false;
    fetchData(url).then(result => {
      if (!ignore) {
        setList(result);
        setSelectedId(result[0].id);
      }
    });
    return () => {
      ignore = true;
    }
  }, [url]);
  return [list, selectedId, setSelectedId];
}
```

```js src/api.js hidden
export function fetchData(url) {
  if (url === '/planets') {
    return fetchPlanets();
  } else if (url.startsWith('/planets/')) {
    const match = url.match(/^\/planets\/([\w-]+)\/places(\/)?$/);
    if (!match || !match[1] || !match[1].length) {
      throw Error('Expected URL like "/planets/earth/places". Received: "' + url + '".');
    }
    return fetchPlaces(match[1]);
  } else throw Error('Expected URL like "/planets" or "/planets/earth/places". Received: "' + url + '".');
}

async function fetchPlanets() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve([{
        id: 'earth',
        name: 'Earth'
      }, {
        id: 'venus',
        name: 'Venus'
      }, {
        id: 'mars',
        name: 'Mars'
      }]);
    }, 1000);
  });
}

async function fetchPlaces(planetId) {
  if (typeof planetId !== 'string') {
    throw Error(
      'fetchPlaces(planetId) expects a string argument. ' +
      'Instead received: ' + planetId + '.'
    );
  }
  return new Promise(resolve => {
    setTimeout(() => {
      if (planetId === 'earth') {
        resolve([{
          id: 'laos',
          name: 'Laos'
        }, {
          id: 'spain',
          name: 'Spain'
        }, {
          id: 'vietnam',
          name: 'Vietnam'
        }]);
      } else if (planetId === 'venus') {
        resolve([{
          id: 'aurelia',
          name: 'Aurelia'
        }, {
          id: 'diana-chasma',
          name: 'Diana Chasma'
        }, {
          id: 'kumsong-vallis',
          name: 'Kŭmsŏng Vallis'
        }]);
      } else if (planetId === 'mars') {
        resolve([{
          id: 'aluminum-city',
          name: 'Aluminum City'
        }, {
          id: 'new-new-york',
          name: 'New New York'
        }, {
          id: 'vishniac',
          name: 'Vishniac'
        }]);
      } else throw Error('Unknown planet ID: ' + planetId);
    }, 1000);
  });
}
```

```css
label { display: block; margin-bottom: 10px; }
```

</Sandpack>

افحص تبويب `useSelectOptions.js` في الـ sandbox لترى كيف يعمل. من المثالي أن تُستبدل في النهاية معظم الـ Effects في تطبيقك بـ custom Hooks، سواء كتبتها أنت أو المجتمع. تُخفي الـ custom Hooks منطق المزامنة، فلا يعرف الـ component المستدعي شيئًا عن الـ Effect. ومع استمرارك في العمل على تطبيقك، ستكوّن مجموعة من الـ Hooks تختار منها، وفي النهاية لن تحتاج إلى كتابة الـ Effects في الـ components كثيرًا.

</Solution>

</Challenges>
