---
title: 'دورة حياة التأثيرات التفاعلية'
---

<Intro>

لدى التأثيرات (Effects) دورة حياة تختلف عن دورة حياة المكوّنات. قد يُركَّب المكوّن أو يُحدَّث أو يُزال. أما التأثير فلا يستطيع إلا فعل شيئين: أن يبدأ مزامنة شيء ما، ثم يوقف مزامنته لاحقًا. قد تتكرر هذه الدورة عدة مرات إذا كان تأثيرك يعتمد على خصائص (props) وحالة تتغير مع الوقت. يوفر React قاعدة في أداة الفحص (linter) للتحقق من أنك حدّدت تبعيات تأثيرك تحديدًا صحيحًا. وهذا يُبقي تأثيرك متزامنًا مع أحدث الخصائص والحالة.

</Intro>

<YouWillLearn>

- كيف تختلف دورة حياة التأثير عن دورة حياة المكوّن
- كيف تفكر في كل تأثير على حدة بمعزل عن غيره
- متى يحتاج تأثيرك إلى إعادة المزامنة، ولماذا
- كيف تُحدَّد تبعيات تأثيرك
- ماذا يعني أن تكون القيمة تفاعلية (reactive)
- ماذا تعني مصفوفة التبعيات الفارغة
- كيف يتحقق React من صحة تبعياتك باستخدام أداة الفحص
- ماذا تفعل حين لا تتفق مع أداة الفحص

</YouWillLearn>

## دورة حياة التأثير {/*the-lifecycle-of-an-effect*/}

يمر كل مكوّن في React بدورة الحياة نفسها:

- _يُركَّب_ المكوّن (mount) عندما يُضاف إلى الشاشة.
- _يُحدَّث_ المكوّن عندما يتلقى خصائص أو حالة جديدة، وعادةً يكون ذلك استجابةً لتفاعل.
- _يُزال_ المكوّن (unmount) عندما يُحذف من الشاشة.

**هذه طريقة جيدة للتفكير في المكوّنات، لكنها _ليست_ كذلك للتفكير في التأثيرات.** بدلًا من ذلك، حاول أن تفكر في كل تأثير بمعزل عن دورة حياة مكوّنك. يصف التأثير كيف [تزامن نظامًا خارجيًا](/learn/synchronizing-with-effects) مع الخصائص والحالة الحالية. ومع تغيّر شيفرتك، ستحتاج المزامنة إلى أن تحدث بوتيرة أعلى أو أقل.

ولتوضيح ذلك، تأمل هذا التأثير الذي يربط مكوّنك بخادم دردشة:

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

يحدد جسم تأثيرك كيف **تبدأ المزامنة:**

```js {2-3}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

وتحدد دالة التنظيف التي يُرجعها تأثيرك كيف **توقف المزامنة:**

```js {5}
    // ...
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
    // ...
```

قد تظن بحدسك أن React **سيبدأ المزامنة** عندما يُركَّب مكوّنك و**سيوقف المزامنة** عندما يُزال. لكن هذه ليست نهاية القصة! ففي بعض الأحيان قد يلزم أيضًا **بدء المزامنة وإيقافها عدة مرات** بينما يظل المكوّن مركَّبًا.

لنرَ _لماذا_ يلزم ذلك، و_متى_ يحدث، و_كيف_ يمكنك التحكم في هذا السلوك.

<Note>

بعض التأثيرات لا تُرجع دالة تنظيف أصلًا. [في أغلب الأحيان،](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) سترغب في إرجاع واحدة، لكن إن لم تفعل، فسيتصرف React كما لو أنك أرجعت دالة تنظيف فارغة.

</Note>

### لماذا قد تحتاج المزامنة إلى أن تحدث أكثر من مرة {/*why-synchronization-may-need-to-happen-more-than-once*/}

تخيّل أن المكوّن `ChatRoom` هذا يتلقى الخاصية `roomId` التي يختارها المستخدم من قائمة منسدلة. لنفترض أن المستخدم اختار في البداية الغرفة `"general"` بوصفها `roomId`. سيعرض تطبيقك غرفة الدردشة `"general"`:

```js {3}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId /* "general" */ }) {
  // ...
  return <h1>Welcome to the {roomId} room!</h1>;
}
```

بعد عرض واجهة المستخدم، سيشغّل React تأثيرك لـ**بدء المزامنة.** فيتصل بالغرفة `"general"`:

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

فكّر فيما ينبغي أن يحدث بعد ذلك. يرى المستخدم في الواجهة أن `"travel"` هي غرفة الدردشة المختارة. لكن التأثير الذي عمل في المرة الأخيرة ما زال متصلًا بالغرفة `"general"`. **لقد تغيّرت الخاصية `roomId`، لذا فإن ما فعله تأثيرك حينها (الاتصال بالغرفة `"general"`) لم يعد يطابق الواجهة.**

في هذه المرحلة، تريد من React أن يفعل شيئين:

1. أن يوقف المزامنة مع `roomId` القديمة (يقطع الاتصال بالغرفة `"general"`)
2. أن يبدأ المزامنة مع `roomId` الجديدة (يتصل بالغرفة `"travel"`)

**لحسن الحظ، لقد علّمتَ React بالفعل كيف يفعل الأمرين!** يحدد جسم تأثيرك كيف تبدأ المزامنة، وتحدد دالة التنظيف كيف توقفها. كل ما يحتاج React إلى فعله الآن هو استدعاؤهما بالترتيب الصحيح ومع الخصائص والحالة الصحيحة. لنرَ كيف يحدث ذلك بالضبط.

### كيف يعيد React مزامنة تأثيرك {/*how-react-re-synchronizes-your-effect*/}

تذكّر أن مكوّنك `ChatRoom` تلقى قيمة جديدة للخاصية `roomId`. كانت `"general"`، وأصبحت الآن `"travel"`. يحتاج React إلى إعادة مزامنة تأثيرك ليعيد اتصالك بغرفة مختلفة.

ولـ**إيقاف المزامنة،** سيستدعي React دالة التنظيف التي أرجعها تأثيرك بعد الاتصال بالغرفة `"general"`. وبما أن `roomId` كانت `"general"`، فإن دالة التنظيف تقطع الاتصال بالغرفة `"general"`:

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

ثم سيشغّل React التأثير الذي قدّمته أثناء هذا التصيير. وهذه المرة تكون `roomId` هي `"travel"`، فـ**سيبدأ المزامنة** مع غرفة الدردشة `"travel"` (إلى أن تُستدعى دالة تنظيفها هي الأخرى في النهاية):

```js {3,4}
function ChatRoom({ roomId /* "travel" */ }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // Connects to the "travel" room
    connection.connect();
    // ...
```

بفضل ذلك، أصبحت متصلًا الآن بالغرفة نفسها التي اختارها المستخدم في الواجهة. تم تفادي الكارثة!

في كل مرة يُعاد فيها تصيير مكوّنك بقيمة مختلفة لـ `roomId`، سيعيد تأثيرك المزامنة. فمثلًا، لنفترض أن المستخدم غيّر `roomId` من `"travel"` إلى `"music"`. مرة أخرى، **سيوقف** React **مزامنة** تأثيرك باستدعاء دالة التنظيف الخاصة به (فيقطع اتصالك بالغرفة `"travel"`). ثم **سيبدأ المزامنة** من جديد بتشغيل جسمه مع الخاصية `roomId` الجديدة (فيوصلك بالغرفة `"music"`).

وأخيرًا، عندما ينتقل المستخدم إلى شاشة أخرى، يُزال `ChatRoom`. لم تعد هناك حاجة إلى البقاء متصلًا أصلًا. **سيوقف** React **مزامنة** تأثيرك للمرة الأخيرة ويقطع اتصالك بغرفة الدردشة `"music"`.

### التفكير من منظور التأثير {/*thinking-from-the-effects-perspective*/}

لنلخّص كل ما حدث من منظور المكوّن `ChatRoom`:

1. رُكّب `ChatRoom` مع ضبط `roomId` على `"general"`
1. حُدّث `ChatRoom` مع ضبط `roomId` على `"travel"`
1. حُدّث `ChatRoom` مع ضبط `roomId` على `"music"`
1. أُزيل `ChatRoom`

في كل نقطة من هذه النقاط في دورة حياة المكوّن، فعل تأثيرك أشياء مختلفة:

1. اتصل تأثيرك بالغرفة `"general"`
1. قطع تأثيرك الاتصال بالغرفة `"general"` واتصل بالغرفة `"travel"`
1. قطع تأثيرك الاتصال بالغرفة `"travel"` واتصل بالغرفة `"music"`
1. قطع تأثيرك الاتصال بالغرفة `"music"`

لنفكر الآن فيما حدث من منظور التأثير نفسه:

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

1. اتصل تأثيرك بالغرفة `"general"` (إلى أن قطع الاتصال)
1. اتصل تأثيرك بالغرفة `"travel"` (إلى أن قطع الاتصال)
1. اتصل تأثيرك بالغرفة `"music"` (إلى أن قطع الاتصال)

سابقًا، كنت تفكر من منظور المكوّن. وعندما نظرت من منظور المكوّن، كان من المغري أن تعدّ التأثيرات "دوال مرتدة" أو "أحداث دورة حياة" تُطلق في وقت محدد مثل "بعد التصيير" أو "قبل الإزالة". هذه الطريقة في التفكير تتعقد بسرعة كبيرة، لذا من الأفضل تجنبها.

**بدلًا من ذلك، ركّز دائمًا على دورة بدء/إيقاف واحدة في كل مرة. ينبغي ألا يهم ما إذا كان المكوّن يُركَّب أو يُحدَّث أو يُزال. كل ما عليك فعله هو أن تصف كيف تبدأ المزامنة وكيف توقفها. وإذا أحسنت ذلك، فسيتحمّل تأثيرك أن يبدأ ويتوقف أي عدد من المرات يلزم.**

قد يذكّرك هذا بأنك لا تفكر فيما إذا كان المكوّن يُركَّب أم يُحدَّث حين تكتب منطق التصيير الذي ينشئ JSX. أنت تصف ما ينبغي أن يكون على الشاشة، ويتولى React [بقية الأمر.](/learn/reacting-to-input-with-state)

### كيف يتحقق React من قدرة تأثيرك على إعادة المزامنة {/*how-react-verifies-that-your-effect-can-re-synchronize*/}

هذا مثال حي يمكنك التجريب عليه. اضغط "Open chat" لتركيب المكوّن `ChatRoom`:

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

لاحظ أنك عندما يُركَّب المكوّن لأول مرة، ترى ثلاثة سجلات:

1. `✅ Connecting to "general" room at https://localhost:1234...` *(في التطوير فقط)*
1. `❌ Disconnected from "general" room at https://localhost:1234.` *(في التطوير فقط)*
1. `✅ Connecting to "general" room at https://localhost:1234...`

السجلان الأولان يظهران في التطوير فقط. ففي التطوير، يعيد React دائمًا تركيب كل مكوّن مرة واحدة.

**يتحقق React من قدرة تأثيرك على إعادة المزامنة بإجباره على فعل ذلك فورًا في التطوير.** قد يذكّرك هذا بفتح باب وإغلاقه مرة إضافية للتأكد من أن قفل الباب يعمل. يبدأ React تأثيرك ويوقفه مرة إضافية في التطوير ليتحقق من أنك [نفّذت دالة التنظيف الخاصة به جيدًا.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

السبب الرئيسي الذي يجعل تأثيرك يعيد المزامنة عمليًا هو تغيّر بعض البيانات التي يستخدمها. في بيئة التجربة أعلاه، غيّر غرفة الدردشة المختارة. لاحظ كيف يعيد تأثيرك المزامنة عندما تتغير `roomId`.

لكن هناك أيضًا حالات أقل شيوعًا تلزم فيها إعادة المزامنة. فمثلًا، جرّب تعديل `serverUrl` في بيئة التجربة أعلاه بينما الدردشة مفتوحة. لاحظ كيف يعيد التأثير المزامنة استجابةً لتعديلاتك على الشيفرة. وقد يضيف React في المستقبل مزيدًا من الميزات التي تعتمد على إعادة المزامنة.

### كيف يعرف React أنه يحتاج إلى إعادة مزامنة التأثير {/*how-react-knows-that-it-needs-to-re-synchronize-the-effect*/}

ربما تتساءل كيف عرف React أن تأثيرك يحتاج إلى إعادة المزامنة بعد تغيّر `roomId`. السبب أنك *أخبرتَ React* بأن شيفرته تعتمد على `roomId` بإدراجها في [قائمة التبعيات:](/learn/synchronizing-with-effects#step-2-specify-the-effect-dependencies)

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

1. كنت تعرف أن `roomId` خاصية، أي أنها قد تتغير مع الوقت.
2. كنت تعرف أن تأثيرك يقرأ `roomId` (فمنطقه يعتمد إذن على قيمة قد تتغير لاحقًا).
3. ولهذا حدّدتها تبعيةً لتأثيرك (كي يعيد المزامنة عندما تتغير `roomId`).

في كل مرة بعد إعادة تصيير مكوّنك، سينظر React إلى مصفوفة التبعيات التي مرّرتها. وإذا اختلفت أي قيمة في المصفوفة عن القيمة الموجودة في الموضع نفسه التي مرّرتها أثناء التصيير السابق، فسيعيد React مزامنة تأثيرك.

فمثلًا، إذا مرّرت `["general"]` أثناء التصيير الأول، ثم مرّرت لاحقًا `["travel"]` أثناء التصيير التالي، فسيقارن React بين `"general"` و`"travel"`. هاتان قيمتان مختلفتان (تُقارنان باستخدام [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is))، لذا سيعيد React مزامنة تأثيرك. أما إذا أُعيد تصيير مكوّنك ولم تتغير `roomId`، فسيبقى تأثيرك متصلًا بالغرفة نفسها.

### يمثّل كل تأثير عملية مزامنة منفصلة {/*each-effect-represents-a-separate-synchronization-process*/}

قاوم إغراء إضافة منطق غير مرتبط إلى تأثيرك لمجرد أن هذا المنطق يجب أن يعمل في الوقت نفسه مع تأثير كتبته بالفعل. فمثلًا، لنفترض أنك تريد إرسال حدث تحليلات عندما يزور المستخدم الغرفة. لديك بالفعل تأثير يعتمد على `roomId`، فقد تميل إلى إضافة استدعاء التحليلات هناك:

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

لكن تخيّل أنك أضفت لاحقًا تبعية أخرى إلى هذا التأثير تستلزم إعادة إنشاء الاتصال. إذا أعاد هذا التأثير المزامنة، فسيستدعي أيضًا `logVisit(roomId)` للغرفة نفسها، وهذا ما لم تقصده. إن تسجيل الزيارة **عملية منفصلة** عن الاتصال. اكتبهما في تأثيرين منفصلين:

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

**ينبغي أن يمثّل كل تأثير في شيفرتك عملية مزامنة منفصلة ومستقلة.**

في المثال أعلاه، حذف أحد التأثيرين لن يكسر منطق التأثير الآخر. وهذا مؤشر جيد على أنهما يزامنان أشياء مختلفة، ولذلك كان من المنطقي فصلهما. أما إذا قسّمت قطعة منطق متماسكة إلى عدة تأثيرات منفصلة، فقد تبدو الشيفرة "أنظف" لكنها ستكون [أصعب في الصيانة.](/learn/you-might-not-need-an-effect#chains-of-computations) ولهذا ينبغي أن تفكر فيما إذا كانت العمليات واحدة أم منفصلة، لا فيما إذا كانت الشيفرة تبدو أنظف.

## التأثيرات "تتفاعل" مع القيم التفاعلية {/*effects-react-to-reactive-values*/}

يقرأ تأثيرك متغيرين (`serverUrl` و`roomId`)، لكنك حدّدت `roomId` فقط تبعيةً:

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

لماذا لا تحتاج `serverUrl` إلى أن تكون تبعية؟

السبب أن `serverUrl` لا تتغير أبدًا بسبب إعادة التصيير. فهي دائمًا نفسها مهما كان عدد مرات إعادة تصيير المكوّن وأيًّا كان سببها. وبما أن `serverUrl` لا تتغير أبدًا، فلا معنى لتحديدها تبعية. فالتبعيات في النهاية لا تفعل شيئًا إلا عندما تتغير مع الوقت!

من ناحية أخرى، قد تختلف `roomId` عند إعادة التصيير. **الخصائص والحالة والقيم الأخرى المعرَّفة داخل المكوّن _تفاعلية_ لأنها تُحسب أثناء التصيير وتشارك في تدفق البيانات في React.**

لو كانت `serverUrl` متغير حالة، لكانت تفاعلية. ويجب تضمين القيم التفاعلية في التبعيات:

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

بتضمين `serverUrl` تبعيةً، تضمن أن يعيد التأثير المزامنة بعد تغيّرها.

جرّب تغيير غرفة الدردشة المختارة أو عدّل عنوان URL للخادم في بيئة التجربة هذه:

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

كلما غيّرت قيمة تفاعلية مثل `roomId` أو `serverUrl`، يعيد التأثير الاتصال بخادم الدردشة.

### ماذا يعني تأثير بتبعيات فارغة {/*what-an-effect-with-empty-dependencies-means*/}

ماذا يحدث إذا نقلت كلًّا من `serverUrl` و`roomId` إلى خارج المكوّن؟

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

الآن لا تستخدم شيفرة تأثيرك *أي* قيمة تفاعلية، لذا يمكن أن تكون تبعياته فارغة (`[]`).

وبالتفكير من منظور المكوّن، تعني مصفوفة التبعيات الفارغة `[]` أن هذا التأثير يتصل بغرفة الدردشة فقط عندما يُركَّب المكوّن، ويقطع الاتصال فقط عندما يُزال المكوّن. (ضع في بالك أن React سيظل [يعيد مزامنته مرة إضافية](#how-react-verifies-that-your-effect-can-re-synchronize) في التطوير لاختبار منطقك تحت الضغط.)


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

لكن إذا [فكرت من منظور التأثير،](#thinking-from-the-effects-perspective) فلا حاجة إلى التفكير في التركيب والإزالة أصلًا. المهم أنك حدّدت ما يفعله تأثيرك لبدء المزامنة وإيقافها. اليوم، ليست لديه تبعيات تفاعلية. لكن إذا أردت يومًا أن يغيّر المستخدم `roomId` أو `serverUrl` مع الوقت (وستصبحان عندها تفاعليتين)، فلن تتغير شيفرة تأثيرك. وكل ما عليك هو إضافتهما إلى التبعيات.

### جميع المتغيرات المعرَّفة في جسم المكوّن تفاعلية {/*all-variables-declared-in-the-component-body-are-reactive*/}

الخصائص والحالة ليست القيم التفاعلية الوحيدة. فالقيم التي تحسبها منها تفاعلية أيضًا. إذا تغيرت الخصائص أو الحالة، فسيُعاد تصيير مكوّنك، وستتغير القيم المحسوبة منها كذلك. ولهذا ينبغي أن تكون جميع المتغيرات من جسم المكوّن التي يستخدمها التأثير في قائمة تبعيات التأثير.

لنفترض أن المستخدم يستطيع اختيار خادم دردشة من القائمة المنسدلة، لكنه يستطيع أيضًا ضبط خادم افتراضي في الإعدادات. لنفترض أنك وضعت حالة الإعدادات في [سياق (context)](/learn/scaling-up-with-reducer-and-context) فتقرأ `settings` من ذلك السياق. الآن تحسب `serverUrl` اعتمادًا على الخادم المختار من الخصائص والخادم الافتراضي:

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

في هذا المثال، `serverUrl` ليست خاصية ولا متغير حالة. إنها متغير عادي تحسبه أثناء التصيير. لكن بما أنها تُحسب أثناء التصيير، فقد تتغير بسبب إعادة التصيير. ولهذا فهي تفاعلية.

**جميع القيم داخل المكوّن (بما فيها الخصائص والحالة والمتغيرات في جسم مكوّنك) تفاعلية. وأي قيمة تفاعلية قد تتغير عند إعادة التصيير، لذا يجب أن تضمّن القيم التفاعلية في تبعيات التأثير.**

بعبارة أخرى، "تتفاعل" التأثيرات مع جميع القيم من جسم المكوّن.

<DeepDive>

#### هل يمكن أن تكون القيم العامة أو القابلة للتعديل تبعيات؟ {/*can-global-or-mutable-values-be-dependencies*/}

القيم القابلة للتعديل (بما فيها المتغيرات العامة) ليست تفاعلية.

**لا يمكن أن تكون قيمة قابلة للتعديل مثل [`location.pathname`](https://developer.mozilla.org/en-US/docs/Web/API/Location/pathname) تبعية.** فهي قابلة للتعديل، لذا قد تتغير في أي وقت وخارج تدفق بيانات التصيير في React تمامًا. تغييرها لن يؤدي إلى إعادة تصيير مكوّنك. لذلك، حتى لو حدّدتها في التبعيات، فلن *يعرف* React أن عليه إعادة مزامنة التأثير عندما تتغير. وهذا ينتهك أيضًا قواعد React لأن قراءة بيانات قابلة للتعديل أثناء التصيير (وهو الوقت الذي تُحسب فيه التبعيات) تنتهك [نقاء التصيير.](/learn/keeping-components-pure) بدلًا من ذلك، ينبغي أن تقرأ قيمة خارجية قابلة للتعديل وتشترك فيها باستخدام [`useSyncExternalStore`.](/learn/you-might-not-need-an-effect#subscribing-to-an-external-store)

**ولا يمكن أيضًا أن تكون قيمة قابلة للتعديل مثل [`ref.current`](/reference/react/useRef#reference) أو الأشياء التي تقرؤها منها تبعية.** كائن المرجع (ref) الذي تُرجعه `useRef` نفسه يمكن أن يكون تبعية، لكن خاصيته `current` قابلة للتعديل عمدًا. فهي تتيح لك [تتبع شيء ما دون إطلاق إعادة تصيير.](/learn/referencing-values-with-refs) لكن بما أن تغييرها لا يطلق إعادة تصيير، فهي ليست قيمة تفاعلية، ولن يعرف React أن عليه إعادة تشغيل تأثيرك عندما تتغير.

وكما ستتعلم لاحقًا في هذه الصفحة، ستفحص أداة الفحص هذه المشكلات تلقائيًا.

</DeepDive>

### يتحقق React من أنك حدّدت كل قيمة تفاعلية تبعيةً {/*react-verifies-that-you-specified-every-reactive-value-as-a-dependency*/}

إذا كانت أداة الفحص لديك [مضبوطة لـ React،](/learn/editor-setup#linting) فستتحقق من أن كل قيمة تفاعلية تستخدمها شيفرة تأثيرك مُعلَنة تبعيةً له. فمثلًا، تُبلغ أداة الفحص هنا عن خطأ لأن كلًّا من `roomId` و`serverUrl` تفاعلية:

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

قد يبدو هذا خطأً من React، لكن React في الحقيقة يشير إلى خطأ في شيفرتك. فكلٌّ من `roomId` و`serverUrl` قد يتغير مع الوقت، لكنك تنسى إعادة مزامنة تأثيرك عند تغيّرهما. ستبقى متصلًا بالقيمتين الأوليين لـ `roomId` و`serverUrl` حتى بعد أن يختار المستخدم قيمًا مختلفة في الواجهة.

لإصلاح الخطأ، اتبع اقتراح أداة الفحص بتحديد `roomId` و`serverUrl` بوصفهما تبعيتين لتأثيرك:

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

جرّب هذا الإصلاح في بيئة التجربة أعلاه. تحقق من اختفاء خطأ أداة الفحص، ومن أن الدردشة تعيد الاتصال عند الحاجة.

<Note>

في بعض الحالات، *يعرف* React أن القيمة لا تتغير أبدًا مع أنها مُعرَّفة داخل المكوّن. فمثلًا، [دالة `set`](/reference/react/useState#setstate) التي تُرجعها `useState` وكائن المرجع الذي تُرجعه [`useRef`](/reference/react/useRef) *مستقران*، أي أنهما مضمونان ألا يتغيرا عند إعادة التصيير. القيم المستقرة ليست تفاعلية، لذا يمكنك حذفها من القائمة. ويُسمح أيضًا بتضمينها: فهي لن تتغير، لذا لا يهم ذلك.

</Note>

### ماذا تفعل عندما لا تريد إعادة المزامنة {/*what-to-do-when-you-dont-want-to-re-synchronize*/}

في المثال السابق، أصلحتَ خطأ أداة الفحص بإدراج `roomId` و`serverUrl` تبعيتين.

**لكن يمكنك بدلًا من ذلك أن "تثبت" لأداة الفحص أن هاتين القيمتين ليستا قيمتين تفاعليتين،** أي أنهما *لا يمكن* أن تتغيرا نتيجةً لإعادة التصيير. فمثلًا، إذا كانت `serverUrl` و`roomId` لا تعتمدان على التصيير وتحملان دائمًا القيمتين نفسيهما، فيمكنك نقلهما إلى خارج المكوّن. عندها لا تحتاجان إلى أن تكونا تبعيتين:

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

ويمكنك أيضًا نقلهما *إلى داخل التأثير.* فهما لا تُحسبان أثناء التصيير، لذا فهما ليستا تفاعليتين:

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

**التأثيرات كتل شيفرة تفاعلية.** فهي تعيد المزامنة عندما تتغير القيم التي تقرؤها بداخلها. وخلافًا لمعالجات الأحداث التي لا تعمل إلا مرة واحدة لكل تفاعل، تعمل التأثيرات كلما لزمت المزامنة.

**لا يمكنك "اختيار" تبعياتك.** يجب أن تتضمن تبعياتك كل [قيمة تفاعلية](#all-variables-declared-in-the-component-body-are-reactive) تقرؤها في التأثير. وتفرض أداة الفحص ذلك. قد يؤدي هذا أحيانًا إلى مشكلات مثل الحلقات اللانهائية وإعادة مزامنة تأثيرك بوتيرة مفرطة. لا تعالج هذه المشكلات بكتم أداة الفحص! إليك ما ينبغي أن تجرّبه بدلًا من ذلك:

* **تحقق من أن تأثيرك يمثّل عملية مزامنة مستقلة.** إذا كان تأثيرك لا يزامن شيئًا، فـ[قد لا يكون ضروريًا.](/learn/you-might-not-need-an-effect) وإذا كان يزامن عدة أشياء مستقلة، فـ[قسّمه.](#each-effect-represents-a-separate-synchronization-process)

* **إذا أردت قراءة أحدث قيمة للخصائص أو الحالة دون "التفاعل" معها وإعادة مزامنة التأثير،** فيمكنك تقسيم تأثيرك إلى جزء تفاعلي (تُبقيه في التأثير) وجزء غير تفاعلي (تستخرجه إلى شيء يسمى _حدث التأثير (Effect Event)_). [اقرأ عن فصل الأحداث عن التأثيرات.](/learn/separating-events-from-effects)

* **تجنّب الاعتماد على الكائنات والدوال بوصفها تبعيات.** إذا أنشأت كائنات ودوال أثناء التصيير ثم قرأتها من تأثير، فستكون مختلفة في كل تصيير. وهذا سيجعل تأثيرك يعيد المزامنة في كل مرة. [اقرأ المزيد عن إزالة التبعيات غير الضرورية من التأثيرات.](/learn/removing-effect-dependencies)

<Pitfall>

أداة الفحص صديقتك، لكن قدراتها محدودة. فهي لا تعرف إلا متى تكون التبعيات *خاطئة*. ولا تعرف *أفضل* طريقة لحل كل حالة. إذا اقترحت أداة الفحص تبعية، لكن إضافتها تسبب حلقة، فهذا لا يعني أنه ينبغي تجاهل أداة الفحص. عليك أن تغيّر الشيفرة داخل التأثير (أو خارجه) بحيث لا تكون تلك القيمة تفاعلية ولا *تحتاج* إلى أن تكون تبعية.

إذا كانت لديك قاعدة شيفرة قائمة، فقد تجد فيها بعض التأثيرات التي تكتم أداة الفحص هكذا:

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

- يمكن للمكوّنات أن تُركَّب وتُحدَّث وتُزال.
- لكل تأثير دورة حياة منفصلة عن المكوّن المحيط به.
- يصف كل تأثير عملية مزامنة منفصلة يمكن أن *تبدأ* و*تتوقف*.
- عندما تكتب التأثيرات وتقرؤها، فكّر من منظور كل تأثير على حدة (كيف تبدأ المزامنة وتتوقف) لا من منظور المكوّن (كيف يُركَّب أو يُحدَّث أو يُزال).
- القيم المعرَّفة داخل جسم المكوّن "تفاعلية".
- ينبغي للقيم التفاعلية أن تعيد مزامنة التأثير لأنها قد تتغير مع الوقت.
- تتحقق أداة الفحص من أن جميع القيم التفاعلية المستخدمة داخل التأثير محدَّدة تبعيات.
- جميع الأخطاء التي تُبلغ عنها أداة الفحص أخطاء حقيقية. وهناك دائمًا طريقة لإصلاح الشيفرة دون انتهاك القواعد.

</Recap>

<Challenges>

#### أصلح إعادة الاتصال عند كل ضغطة مفتاح {/*fix-reconnecting-on-every-keystroke*/}

في هذا المثال، يتصل المكوّن `ChatRoom` بغرفة الدردشة عندما يُركَّب، ويقطع الاتصال عندما يُزال، ويعيد الاتصال عندما تختار غرفة دردشة مختلفة. هذا السلوك صحيح، لذا عليك أن تُبقيه يعمل.

لكن هناك مشكلة. كلما كتبت في حقل إدخال الرسالة في الأسفل، يعيد `ChatRoom` *أيضًا* الاتصال بالدردشة. (يمكنك ملاحظة ذلك بمسح وحدة التحكم (console) ثم الكتابة في الحقل.) أصلح المشكلة بحيث لا يحدث ذلك.

<Hint>

قد تحتاج إلى إضافة مصفوفة تبعيات لهذا التأثير. ما التبعيات التي ينبغي أن تكون فيها؟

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

لم يكن لهذا التأثير مصفوفة تبعيات أصلًا، لذا كان يعيد المزامنة بعد كل إعادة تصيير. أولًا، أضف مصفوفة تبعيات. ثم تأكد من أن كل قيمة تفاعلية يستخدمها التأثير محدَّدة في المصفوفة. فمثلًا، `roomId` تفاعلية (لأنها خاصية)، لذا ينبغي تضمينها في المصفوفة. وهذا يضمن أن تعيد الدردشة الاتصال عندما يختار المستخدم غرفة مختلفة. من ناحية أخرى، `serverUrl` مُعرَّفة خارج المكوّن. ولهذا لا تحتاج إلى أن تكون في المصفوفة.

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

في هذا المثال، يشترك تأثير في حدث النافذة [`pointermove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event) لتحريك نقطة وردية على الشاشة. جرّب تمرير المؤشر فوق منطقة المعاينة (أو لمس الشاشة إن كنت على جهاز محمول)، ولاحظ كيف تتبع النقطة الوردية حركتك.

هناك أيضًا مربع اختيار. يؤدي وضع علامة في مربع الاختيار إلى تبديل متغير الحالة `canMove`، لكن متغير الحالة هذا غير مستخدم في أي مكان في الشيفرة. مهمتك تغيير الشيفرة بحيث تتوقف النقطة عن الحركة عندما تكون `canMove` تساوي `false` (أي عندما تُزال العلامة من مربع الاختيار). وبعد أن تعيد تفعيل مربع الاختيار (وتضبط `canMove` على `true`)، ينبغي أن يتبع المربع الحركة مرة أخرى. بعبارة أخرى، ينبغي أن يبقى تحرّك النقطة أو توقفها متزامنًا مع حالة مربع الاختيار، مفعَّلًا كان أم لا.

<Hint>

لا يمكنك تعريف تأثير بشكل شرطي. لكن الشيفرة داخل التأثير يمكنها استخدام الشروط!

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

أو يمكنك بدلًا من ذلك أن تغلّف منطق *الاشتراك في الحدث* بشرط `if (canMove) { ... }`:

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

في الحالتين، `canMove` متغير تفاعلي تقرؤه داخل التأثير. ولهذا يجب تحديده في قائمة تبعيات التأثير. وهذا يضمن أن يعيد التأثير المزامنة بعد كل تغيير في قيمته.

</Solution>

#### تحرَّ خطأ القيمة القديمة (stale) {/*investigate-a-stale-value-bug*/}

في هذا المثال، ينبغي أن تتحرك النقطة الوردية عندما يكون مربع الاختيار مفعَّلًا، وأن تتوقف عن الحركة عندما يكون غير مفعَّل. وقد نُفّذ المنطق الخاص بذلك بالفعل: يفحص معالج الحدث `handleMove` متغير الحالة `canMove`.

لكن لسبب ما، يبدو أن متغير الحالة `canMove` داخل `handleMove` "قديم" (stale): فهو دائمًا `true`، حتى بعد أن تزيل العلامة من مربع الاختيار. كيف يكون هذا ممكنًا؟ ابحث عن الخطأ في الشيفرة وأصلحه.

<Hint>

إذا رأيت قاعدة في أداة الفحص مكتومة، فأزل الكتم! فهنا تكمن الأخطاء عادةً.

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

كانت المشكلة في الشيفرة الأصلية هي كتم أداة فحص التبعيات. إذا أزلت الكتم، فسترى أن هذا التأثير يعتمد على الدالة `handleMove`. وهذا منطقي: `handleMove` مُعرَّفة داخل جسم المكوّن، مما يجعلها قيمة تفاعلية. يجب تحديد كل قيمة تفاعلية تبعيةً، وإلا فقد تصبح قديمة مع الوقت!

لقد "كذب" كاتب الشيفرة الأصلية على React حين قال إن التأثير لا يعتمد (`[]`) على أي قيمة تفاعلية. ولهذا لم يعد React مزامنة التأثير بعد أن تغيرت `canMove` (وتغيرت معها `handleMove`). ولأن React لم يعد مزامنة التأثير، فإن `handleMove` المرفقة بوصفها مستمعًا هي الدالة `handleMove` التي أُنشئت أثناء التصيير الأول. وأثناء التصيير الأول، كانت `canMove` تساوي `true`، ولهذا فإن `handleMove` من التصيير الأول سترى تلك القيمة إلى الأبد.

**إذا لم تكتم أداة الفحص أبدًا، فلن ترى مشكلات القيم القديمة أبدًا.** هناك عدة طرق مختلفة لحل هذا الخطأ، لكن ينبغي أن تبدأ دائمًا بإزالة كتم أداة الفحص. ثم غيّر الشيفرة لإصلاح خطأ أداة الفحص.

يمكنك تغيير تبعيات التأثير إلى `[handleMove]`، لكن بما أنها ستكون دالة معرَّفة حديثًا في كل تصيير، فيمكنك أيضًا إزالة مصفوفة التبعيات تمامًا. عندها *سيعيد* التأثير المزامنة بعد كل إعادة تصيير:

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

هذا الحل يعمل، لكنه ليس مثاليًا. فإذا وضعت `console.log('Resubscribing')` داخل التأثير، فستلاحظ أنه يعيد الاشتراك بعد كل إعادة تصيير. إعادة الاشتراك سريعة، لكن يظل من الجيد تجنب فعلها بهذه الوتيرة.

الإصلاح الأفضل هو نقل الدالة `handleMove` *إلى داخل* التأثير. عندها لن تكون `handleMove` قيمة تفاعلية، ولن يعتمد تأثيرك على دالة. بل سيحتاج إلى الاعتماد على `canMove` التي تقرؤها شيفرتك الآن من داخل التأثير. وهذا يطابق السلوك الذي أردته، لأن تأثيرك سيبقى الآن متزامنًا مع قيمة `canMove`:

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

جرّب إضافة `console.log('Resubscribing')` داخل جسم التأثير ولاحظ أنه الآن لا يعيد الاشتراك إلا عندما تبدّل مربع الاختيار (تتغير `canMove`) أو تعدّل الشيفرة. وهذا يجعله أفضل من النهج السابق الذي كان يعيد الاشتراك دائمًا.

ستتعلم نهجًا أعم لهذا النوع من المشكلات في [فصل الأحداث عن التأثيرات.](/learn/separating-events-from-effects)

</Solution>

#### أصلح تبديل الاتصال {/*fix-a-connection-switch*/}

في هذا المثال، تعرض خدمة الدردشة في `chat.js` واجهتين برمجيتين مختلفتين: `createEncryptedConnection` و`createUnencryptedConnection`. يتيح المكوّن الجذر `App` للمستخدم اختيار استخدام التشفير أو عدمه، ثم يمرّر دالة الواجهة المقابلة إلى المكوّن الابن `ChatRoom` بوصفها الخاصية `createConnection`.

لاحظ أن سجلات وحدة التحكم تقول في البداية إن الاتصال غير مشفَّر. جرّب تفعيل مربع الاختيار: لن يحدث شيء. لكن إذا غيّرت الغرفة المختارة بعد ذلك، فستعيد الدردشة الاتصال *وتفعّل* التشفير (كما سترى من رسائل وحدة التحكم). هذا خطأ برمجي. أصلحه بحيث يتسبب تبديل مربع الاختيار *أيضًا* في إعادة اتصال الدردشة.

<Hint>

كتم أداة الفحص مريب دائمًا. هل يمكن أن يكون هذا خطأً برمجيًا؟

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

إذا أزلت كتم أداة الفحص، فسترى خطأً منها. المشكلة أن `createConnection` خاصية، فهي إذن قيمة تفاعلية. وقد تتغير مع الوقت! (وفي الواقع، ينبغي أن تتغير: فعندما يفعّل المستخدم مربع الاختيار، يمرّر المكوّن الأب قيمة مختلفة للخاصية `createConnection`.) ولهذا ينبغي أن تكون تبعية. أضفها إلى القائمة لإصلاح الخطأ:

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

من الصحيح أن `createConnection` تبعية. لكن هذه الشيفرة هشّة بعض الشيء، لأن أحدًا قد يعدّل المكوّن `App` ليمرّر دالة مضمَّنة (inline) قيمةً لهذه الخاصية. في تلك الحالة ستكون قيمتها مختلفة في كل مرة يُعاد فيها تصيير المكوّن `App`، فقد يعيد التأثير المزامنة بوتيرة مفرطة. ولتجنب ذلك، يمكنك تمرير `isEncrypted` بدلًا منها:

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

في هذه النسخة، يمرّر المكوّن `App` خاصية منطقية (boolean) بدلًا من دالة. وداخل التأثير، تقرر أي دالة تستخدم. وبما أن كلًّا من `createEncryptedConnection` و`createUnencryptedConnection` مُعرَّفة خارج المكوّن، فهما ليستا تفاعليتين، ولا تحتاجان إلى أن تكونا تبعيتين. ستتعلم المزيد عن ذلك في [إزالة تبعيات التأثير.](/learn/removing-effect-dependencies)

</Solution>

#### املأ سلسلة من القوائم المنسدلة {/*populate-a-chain-of-select-boxes*/}

في هذا المثال، هناك قائمتان منسدلتان (select). تتيح إحداهما للمستخدم اختيار كوكب. وتتيح الأخرى للمستخدم اختيار مكان *على ذلك الكوكب.* القائمة الثانية لا تعمل بعد. مهمتك أن تجعلها تعرض الأماكن الموجودة على الكوكب المختار.

انظر كيف تعمل القائمة المنسدلة الأولى. إنها تملأ حالة `planetList` بنتيجة استدعاء الواجهة البرمجية `"/planets"`. ويُحفظ معرّف الكوكب المختار حاليًا في متغير الحالة `planetId`. عليك أن تجد أين تضيف بعض الشيفرة الإضافية بحيث يُملأ متغير الحالة `placeList` بنتيجة استدعاء الواجهة البرمجية `"/planets/" + planetId + "/places"`.

إذا نفّذت ذلك على الوجه الصحيح، فإن اختيار كوكب ينبغي أن يملأ قائمة الأماكن. وتغيير الكوكب ينبغي أن يغيّر قائمة الأماكن.

<Hint>

إذا كانت لديك عمليتا مزامنة مستقلتان، فعليك كتابة تأثيرين منفصلين.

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

ولهذا من المنطقي وصفهما بتأثيرين منفصلين. إليك مثالًا على كيفية فعل ذلك:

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

هذه الشيفرة فيها بعض التكرار. لكن هذا ليس سببًا وجيهًا لدمجها في تأثير واحد! فلو فعلت ذلك، لاضطررت إلى دمج تبعيات التأثيرين في قائمة واحدة، وعندها سيؤدي تغيير الكوكب إلى إعادة جلب قائمة جميع الكواكب. التأثيرات ليست أداة لإعادة استخدام الشيفرة.

بدلًا من ذلك، ولتقليل التكرار، يمكنك استخراج بعض المنطق إلى خطّاف مخصص (custom Hook) مثل `useSelectOptions` أدناه:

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

افحص تبويب `useSelectOptions.js` في بيئة التجربة لترى كيف يعمل. من المثالي أن تُستبدل في النهاية معظم التأثيرات في تطبيقك بخطّافات مخصصة، سواء كتبتها أنت أو المجتمع. تُخفي الخطّافات المخصصة منطق المزامنة، فلا يعرف المكوّن المستدعي شيئًا عن التأثير. ومع استمرارك في العمل على تطبيقك، ستكوّن مجموعة من الخطّافات تختار منها، وفي النهاية لن تحتاج إلى كتابة التأثيرات في مكوّناتك كثيرًا.

</Solution>

</Challenges>
