---
title: useEffect
---

<Intro>

`useEffect` هو Hook في React يتيح لك [مزامنة component مع نظام خارجي.](/learn/synchronizing-with-effects)

```js
useEffect(setup, dependencies?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useEffect(setup, dependencies?)` {/*useeffect*/}

استدعِ `useEffect` في المستوى الأعلى من الـ component لتعريف Effect:

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `setup`: الدالة (function) التي تحتوي منطق الـ Effect. يمكن لدالة الإعداد (setup) أن تُرجع أيضًا، اختياريًا، دالة *تنظيف (cleanup)*. عندما [يحدث commit للـ component](/learn/render-and-commit#step-3-react-commits-changes-to-the-dom)، سيشغّل React دالة الإعداد. وبعد كل commit تغيّرت فيه الـ dependencies، سيشغّل React أولًا دالة التنظيف (إن وفّرتها) بالقيم القديمة، ثم يشغّل دالة الإعداد بالقيم الجديدة. وبعد إزالة الـ component من الـ DOM، سيشغّل React دالة التنظيف.

* **اختياري** `dependencies`: قائمة بكل القيم التفاعلية (reactive) التي يُشار إليها داخل شيفرة `setup`. تشمل القيم التفاعلية الـ props والحالة (state) وكل المتغيرات (variable) والدوال المعرَّفة مباشرةً في جسم الـ component. وإذا كان الـ linter لديك [مُعدًّا لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محدَّدة بشكل صحيح بوصفها dependency. يجب أن يكون عدد عناصر قائمة الـ dependencies ثابتًا وأن تُكتب سطريًا (inline) هكذا `[dep1, dep2, dep3]`. سيقارن React كل dependency بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). وإذا حذفت هذا الوسيط (argument)، فسيُعاد تشغيل الـ Effect بعد كل commit للـ component. [اطّلع على الفرق بين تمرير مصفوفة (array) الـ dependencies، ومصفوفة فارغة، وعدم تمرير أي dependencies.](#examples-dependencies)

#### القيمة المُرجعة {/*returns*/}

يُرجع `useEffect` القيمة `undefined`.

#### محاذير {/*caveats*/}

* `useEffect` هو Hook، لذا يمكنك استدعاؤه **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك فقط. ولا يمكنك استدعاؤه داخل الحلقات أو الشروط. وإذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الحالة (state) إليه.

* إذا كنت **لا تحاول المزامنة مع نظام خارجي،** [فالأرجح أنك لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)

* عند تفعيل الـ Strict Mode، سيُجري React **دورة إضافية واحدة من الإعداد+التنظيف في التطوير فقط** قبل أول إعداد حقيقي. وهذا اختبار إجهاد يضمن أن منطق التنظيف لديك "يعكس" منطق الإعداد، وأنه يوقف ما يفعله الإعداد أو يتراجع عنه. وإذا سبّب ذلك مشكلة، فـ[نفّذ دالة التنظيف.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

* إذا كانت بعض الـ dependencies لديك كائنات (object) أو دوال (function) معرَّفة داخل الـ component، فهناك خطر أن **تتسبب في إعادة تشغيل الـ Effect أكثر من اللازم.** ولإصلاح ذلك، أزل الـ dependencies غير الضرورية من نوع [الكائنات](#removing-unnecessary-object-dependencies) و[الدوال](#removing-unnecessary-function-dependencies). ويمكنك أيضًا [استخراج تحديثات الحالة](#updating-state-based-on-previous-state-from-an-effect) و[المنطق غير التفاعلي (non-reactive)](#reading-the-latest-props-and-state-from-an-effect) خارج الـ Effect.

* إذا لم يكن الـ Effect ناتجًا عن تفاعل (مثل نقرة)، فسيسمح React عمومًا للمتصفح بأن **يرسم الشاشة المحدّثة أولًا قبل تشغيل الـ Effect.** وإذا كان الـ Effect يفعل شيئًا مرئيًا (مثل تحديد موضع تلميح)، وكان التأخير ملحوظًا (مثل حدوث وميض)، فاستبدل `useEffect` بـ[`useLayoutEffect`.](/reference/react/useLayoutEffect)

* إذا كان الـ Effect ناتجًا عن تفاعل (مثل نقرة)، **فقد يشغّل React الـ Effect قبل أن يرسم المتصفح الشاشة المحدّثة**. وهذا يضمن أن يتمكن نظام الأحداث (event) من ملاحظة نتيجة الـ Effect. وعادةً يعمل ذلك كما هو متوقع. لكن إذا كان لا بد من تأجيل العمل إلى ما بعد الرسم، مثل `alert()`، فيمكنك استخدام `setTimeout`. راجع [reactwg/react-18/128](https://github.com/reactwg/react-18/discussions/128) للمزيد من المعلومات.

* حتى لو كان الـ Effect ناتجًا عن تفاعل (مثل نقرة)، **فقد يسمح React للمتصفح بإعادة رسم الشاشة قبل معالجة تحديثات الحالة داخل الـ Effect.** وعادةً يعمل ذلك كما هو متوقع. لكن إذا كان لا بد من منع المتصفح من إعادة رسم الشاشة، فعليك استبدال `useEffect` بـ[`useLayoutEffect`.](/reference/react/useLayoutEffect)

* الـ Effects **تعمل على العميل (client) فقط.** ولا تعمل أثناء الـ server rendering.

---

## الاستخدام {/*usage*/}

### الاتصال بنظام خارجي {/*connecting-to-an-external-system*/}

تحتاج بعض الـ components إلى البقاء متصلة بالشبكة أو بـ API في المتصفح أو بمكتبة خارجية ما دامت معروضة في الصفحة. هذه الأنظمة لا يتحكم بها React، لذا تسمى *خارجية.*

لـ[ربط الـ component بنظام خارجي،](/learn/synchronizing-with-effects) استدعِ `useEffect` في المستوى الأعلى من الـ component:

```js [[1, 8, "const connection = createConnection(serverUrl, roomId);"], [1, 9, "connection.connect();"], [2, 11, "connection.disconnect();"], [3, 13, "[serverUrl, roomId]"]]
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
  	const connection = createConnection(serverUrl, roomId);
    connection.connect();
  	return () => {
      connection.disconnect();
  	};
  }, [serverUrl, roomId]);
  // ...
}
```

عليك تمرير وسيطين (argument) إلى `useEffect`:

1. *دالة إعداد (setup)* فيها <CodeStep step={1}>شيفرة الإعداد</CodeStep> التي تتصل بذلك النظام.
   - ويجب أن تُرجع *دالة تنظيف (cleanup)* فيها <CodeStep step={2}>شيفرة التنظيف</CodeStep> التي تفصل الاتصال بذلك النظام.
2. <CodeStep step={3}>قائمة الـ dependencies</CodeStep> تتضمن كل قيمة من الـ component تُستخدم داخل هاتين الدالتين.

**يستدعي React دالتي الإعداد والتنظيف كلما لزم الأمر، وقد يحدث ذلك عدة مرات:**

1. تعمل <CodeStep step={1}>شيفرة الإعداد</CodeStep> عند إضافة الـ component إلى الصفحة *(الـ mount)*.
2. بعد كل commit للـ component تغيّرت فيه <CodeStep step={3}>الـ dependencies</CodeStep>:
   - أولًا، تعمل <CodeStep step={2}>شيفرة التنظيف</CodeStep> بالـ props والحالة (state) القديمة.
   - ثم تعمل <CodeStep step={1}>شيفرة الإعداد</CodeStep> بالـ props والحالة الجديدة.
3. تعمل <CodeStep step={2}>شيفرة التنظيف</CodeStep> مرة أخيرة بعد إزالة الـ component من الصفحة *(الـ unmount).*

**لنوضّح هذا التسلسل في المثال أعلاه.**

عندما يُضاف الـ component `ChatRoom` أعلاه إلى الصفحة، سيتصل بغرفة الدردشة باستخدام `serverUrl` و`roomId` الأوليين. وإذا تغيّر أيٌّ من `serverUrl` أو `roomId` نتيجة commit (مثلًا إذا اختار المستخدم غرفة دردشة أخرى من قائمة منسدلة)، فسيقطع الـ Effect *الاتصال بالغرفة السابقة، ويتصل بالغرفة التالية.* وعندما يُزال الـ component `ChatRoom` من الصفحة، سيقطع الـ Effect الاتصال للمرة الأخيرة.

**لـ[مساعدتك على اكتشاف الأخطاء،](/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed) يشغّل React في التطوير <CodeStep step={1}>الإعداد</CodeStep> و<CodeStep step={2}>التنظيف</CodeStep> مرة إضافية قبل <CodeStep step={1}>الإعداد</CodeStep>.** وهذا اختبار إجهاد يتحقق من أن منطق الـ Effect مُنفَّذ بشكل صحيح. فإذا سبّب ذلك مشكلات ظاهرة، فهذا يعني أن دالة التنظيف ينقصها بعض المنطق. يجب أن توقف دالة التنظيف ما كانت تفعله دالة الإعداد أو تتراجع عنه. والقاعدة العامة أنه لا ينبغي أن يتمكن المستخدم من التمييز بين استدعاء الإعداد مرة واحدة (كما في الإنتاج) وتسلسل *إعداد* ← *تنظيف* ← *إعداد* (كما في التطوير). [اطّلع على الحلول الشائعة.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

**حاول [كتابة كل Effect كعملية مستقلة](/learn/lifecycle-of-reactive-effects#each-effect-represents-a-separate-synchronization-process) و[التفكير في دورة إعداد/تنظيف واحدة في كل مرة.](/learn/lifecycle-of-reactive-effects#thinking-from-the-effects-perspective)** يجب ألا يهم إن كان الـ component في مرحلة الـ mount أو التحديث أو الـ unmount. فعندما "يعكس" منطق التنظيف منطق الإعداد بشكل صحيح، يصبح الـ Effect قادرًا على تحمّل تشغيل الإعداد والتنظيف مرات كثيرة حسب الحاجة.

<Note>

يتيح لك الـ Effect [إبقاء الـ component متزامنًا](/learn/synchronizing-with-effects) مع نظام خارجي (مثل خدمة دردشة). والمقصود هنا بـ*النظام الخارجي* أي جزء من الشيفرة لا يتحكم فيه React، مثل:

* مؤقّت يُدار باستخدام <CodeStep step={1}>[`setInterval()`](https://developer.mozilla.org/en-US/docs/Web/API/setInterval)</CodeStep> و<CodeStep step={2}>[`clearInterval()`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval)</CodeStep>.
* subscription في حدث (event) باستخدام <CodeStep step={1}>[`window.addEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)</CodeStep> و<CodeStep step={2}>[`window.removeEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)</CodeStep>.
* مكتبة رسوم متحركة خارجية لها API مثل <CodeStep step={1}>`animation.start()`</CodeStep> و<CodeStep step={2}>`animation.reset()`</CodeStep>.

**إذا كنت لا تتصل بأي نظام خارجي، [فالأرجح أنك لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)**

</Note>

<Recipes titleText="أمثلة على الاتصال بنظام خارجي" titleId="examples-connecting">

#### الاتصال بخادم دردشة {/*connecting-to-a-chat-server*/}

في هذا المثال، يستخدم الـ component `ChatRoom` Effect للبقاء متصلًا بنظام خارجي معرَّف في `chat.js`. اضغط "Open chat" ليظهر الـ component `ChatRoom`. تعمل بيئة التجربة هذه في وضع التطوير، لذا توجد دورة إضافية من الاتصال وقطع الاتصال، كما [هو موضح هنا.](/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed) جرّب تغيير `roomId` و`serverUrl` باستخدام القائمة المنسدلة وحقل الإدخال، ولاحظ كيف يعيد الـ Effect الاتصال بالدردشة. اضغط "Close chat" لترى الـ Effect يقطع الاتصال للمرة الأخيرة.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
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

<Solution />

#### الاستماع إلى حدث عام في المتصفح {/*listening-to-a-global-browser-event*/}

في هذا المثال، النظام الخارجي هو DOM المتصفح نفسه. عادةً تحدّد مستمعي الأحداث (event listeners) باستخدام JSX، لكن لا يمكنك الاستماع إلى الكائن العام (object) [`window`](https://developer.mozilla.org/en-US/docs/Web/API/Window) بهذه الطريقة. يتيح لك الـ Effect الاتصال بالكائن `window` والاستماع إلى أحداثه. والاستماع إلى الحدث `pointermove` يتيح لك تتبّع موضع المؤشر (أو الإصبع) وتحديث النقطة الحمراء لتتحرك معه.

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => {
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  return (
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
  );
}
```

```css
body {
  min-height: 300px;
}
```

</Sandpack>

<Solution />

#### تشغيل رسم متحرك {/*triggering-an-animation*/}

في هذا المثال، النظام الخارجي هو مكتبة الرسوم المتحركة في `animation.js`. وهي توفّر صنفًا (class) من JavaScript اسمه `FadeInAnimation` يأخذ عقدة DOM (DOM node) وسيطًا (argument) ويكشف `start()` و`stop()` للتحكم في الرسم المتحرك. يستخدم هذا الـ component [ref](/learn/manipulating-the-dom-with-refs) للوصول إلى عقدة DOM الأساسية. ويقرأ الـ Effect عقدة DOM من الـ ref ويبدأ الرسم المتحرك تلقائيًا لتلك العقدة عند ظهور الـ component.

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { FadeInAnimation } from './animation.js';

function Welcome() {
  const ref = useRef(null);

  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(1000);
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
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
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

<Solution />

#### التحكم في نافذة حوار منبثقة {/*controlling-a-modal-dialog*/}

في هذا المثال، النظام الخارجي هو DOM المتصفح. يعرض الـ component `ModalDialog` عنصر (element) [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog). ويستخدم Effect لمزامنة الـ prop `isOpen` مع استدعاءَي [`showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) و[`close()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close).

<Sandpack>

```js
import { useState } from 'react';
import ModalDialog from './ModalDialog.js';

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(true)}>
        Open dialog
      </button>
      <ModalDialog isOpen={show}>
        Hello there!
        <br />
        <button onClick={() => {
          setShow(false);
        }}>Close</button>
      </ModalDialog>
    </>
  );
}
```

```js src/ModalDialog.js active
import { useEffect, useRef } from 'react';

export default function ModalDialog({ isOpen, children }) {
  const ref = useRef();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      dialog.close();
    };
  }, [isOpen]);

  return <dialog ref={ref}>{children}</dialog>;
}
```

```css
body {
  min-height: 300px;
}
```

</Sandpack>

<Solution />

#### تتبّع ظهور العنصر {/*tracking-element-visibility*/}

في هذا المثال، النظام الخارجي هو DOM المتصفح مرة أخرى. يعرض الـ component `App` قائمة طويلة، ثم الـ component `Box`، ثم قائمة طويلة أخرى. مرّر القائمة إلى الأسفل. لاحظ أنه عندما يصبح الـ component `Box` ظاهرًا بالكامل في منفذ العرض (viewport)، يتغير لون الخلفية إلى الأسود. ولتنفيذ ذلك، يستخدم الـ component `Box` Effect لإدارة [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API). يُخطرك هذا الـ API في المتصفح عندما يصبح عنصر DOM (DOM element) ظاهرًا في منفذ العرض.

<Sandpack>

```js
import Box from './Box.js';

export default function App() {
  return (
    <>
      <LongSection />
      <Box />
      <LongSection />
      <Box />
      <LongSection />
    </>
  );
}

function LongSection() {
  const items = [];
  for (let i = 0; i < 50; i++) {
    items.push(<li key={i}>Item #{i} (keep scrolling)</li>);
  }
  return <ul>{items}</ul>
}
```

```js src/Box.js active
import { useRef, useEffect } from 'react';

export default function Box() {
  const ref = useRef(null);

  useEffect(() => {
    const div = ref.current;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (entry.isIntersecting) {
        document.body.style.backgroundColor = 'black';
        document.body.style.color = 'white';
      } else {
        document.body.style.backgroundColor = 'white';
        document.body.style.color = 'black';
      }
    }, {
       threshold: 1.0
    });
    observer.observe(div);
    return () => {
      observer.disconnect();
    }
  }, []);

  return (
    <div ref={ref} style={{
      margin: 20,
      height: 100,
      width: 100,
      border: '2px solid black',
      backgroundColor: 'blue'
    }} />
  );
}
```

</Sandpack>

<Solution />

</Recipes>

---

### تغليف الـ Effects في الـ custom Hooks {/*wrapping-effects-in-custom-hooks*/}

الـ Effects ["مخرج طوارئ" (escape hatch):](/learn/escape-hatches) تستخدمها عندما تحتاج إلى "الخروج من React" وعندما لا يوجد حل مدمج أفضل لحالتك. وإذا وجدت نفسك تحتاج كثيرًا إلى كتابة الـ Effects يدويًا، فهذا عادةً علامة على أنك بحاجة إلى استخراج بعض [الـ custom Hooks](/learn/reusing-logic-with-custom-hooks) للسلوكيات الشائعة التي تعتمد عليها الـ components لديك.

فمثلًا، يُخفي هذا الـ custom Hook المسمى `useChatRoom` منطق الـ Effect خلف API أكثر تصريحية (declarative):

```js {1,11}
function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

ثم يمكنك استخدامه من أي component هكذا:

```js {4-7}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

وهناك أيضًا كثير من الـ custom Hooks الممتازة لكل غرض في منظومة React.

[تعرّف أكثر على تغليف الـ Effects في الـ custom Hooks.](/learn/reusing-logic-with-custom-hooks)

<Recipes titleText="أمثلة على تغليف الـ Effects في الـ custom Hooks" titleId="examples-custom-hooks">

#### الـ custom Hook المسمى `useChatRoom` {/*custom-usechatroom-hook*/}

هذا المثال مطابق لأحد [الأمثلة السابقة،](#examples-connecting) لكن المنطق استُخرج إلى custom Hook.

<Sandpack>

```js
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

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

```js src/useChatRoom.js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]);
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

<Solution />

#### الـ custom Hook المسمى `useWindowListener` {/*custom-usewindowlistener-hook*/}

هذا المثال مطابق لأحد [الأمثلة السابقة،](#examples-connecting) لكن المنطق استُخرج إلى custom Hook.

<Sandpack>

```js
import { useState } from 'react';
import { useWindowListener } from './useWindowListener.js';

export default function App() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useWindowListener('pointermove', (e) => {
    setPosition({ x: e.clientX, y: e.clientY });
  });

  return (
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
  );
}
```

```js src/useWindowListener.js
import { useState, useEffect } from 'react';

export function useWindowListener(eventType, listener) {
  useEffect(() => {
    window.addEventListener(eventType, listener);
    return () => {
      window.removeEventListener(eventType, listener);
    };
  }, [eventType, listener]);
}
```

```css
body {
  min-height: 300px;
}
```

</Sandpack>

<Solution />

#### الـ custom Hook المسمى `useIntersectionObserver` {/*custom-useintersectionobserver-hook*/}

هذا المثال مطابق لأحد [الأمثلة السابقة،](#examples-connecting) لكن المنطق استُخرج جزئيًا إلى custom Hook.

<Sandpack>

```js
import Box from './Box.js';

export default function App() {
  return (
    <>
      <LongSection />
      <Box />
      <LongSection />
      <Box />
      <LongSection />
    </>
  );
}

function LongSection() {
  const items = [];
  for (let i = 0; i < 50; i++) {
    items.push(<li key={i}>Item #{i} (keep scrolling)</li>);
  }
  return <ul>{items}</ul>
}
```

```js src/Box.js active
import { useRef, useEffect } from 'react';
import { useIntersectionObserver } from './useIntersectionObserver.js';

export default function Box() {
  const ref = useRef(null);
  const isIntersecting = useIntersectionObserver(ref);

  useEffect(() => {
   if (isIntersecting) {
      document.body.style.backgroundColor = 'black';
      document.body.style.color = 'white';
    } else {
      document.body.style.backgroundColor = 'white';
      document.body.style.color = 'black';
    }
  }, [isIntersecting]);

  return (
    <div ref={ref} style={{
      margin: 20,
      height: 100,
      width: 100,
      border: '2px solid black',
      backgroundColor: 'blue'
    }} />
  );
}
```

```js src/useIntersectionObserver.js
import { useState, useEffect } from 'react';

export function useIntersectionObserver(ref) {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const div = ref.current;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      setIsIntersecting(entry.isIntersecting);
    }, {
       threshold: 1.0
    });
    observer.observe(div);
    return () => {
      observer.disconnect();
    }
  }, [ref]);

  return isIntersecting;
}
```

</Sandpack>

<Solution />

</Recipes>

---

### التحكم في أداة ليست من React {/*controlling-a-non-react-widget*/}

أحيانًا تريد إبقاء نظام خارجي متزامنًا مع prop أو حالة (state) في الـ component.

فمثلًا، إذا كانت لديك أداة خريطة خارجية أو component مشغّل فيديو كُتب دون React، فيمكنك استخدام Effect لاستدعاء دوال الصنف (method) عليه تجعل حالته تطابق الحالة الراهنة لـ component React. ينشئ هذا الـ Effect نسخة من الصنف (class) `MapWidget` المعرَّف في `map-widget.js`. وعندما تغيّر الـ prop `zoomLevel` للـ component `Map`، يستدعي الـ Effect `setZoom()` على نسخة الصنف ليبقيها متزامنة:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "leaflet": "1.9.1",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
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
import Map from './Map.js';

export default function App() {
  const [zoomLevel, setZoomLevel] = useState(0);
  return (
    <>
      Zoom level: {zoomLevel}x
      <button onClick={() => setZoomLevel(zoomLevel + 1)}>+</button>
      <button onClick={() => setZoomLevel(zoomLevel - 1)}>-</button>
      <hr />
      <Map zoomLevel={zoomLevel} />
    </>
  );
}
```

```js src/Map.js active
import { useRef, useEffect } from 'react';
import { MapWidget } from './map-widget.js';

export default function Map({ zoomLevel }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current === null) {
      mapRef.current = new MapWidget(containerRef.current);
    }

    const map = mapRef.current;
    map.setZoom(zoomLevel);
  }, [zoomLevel]);

  return (
    <div
      style={{ width: 200, height: 200 }}
      ref={containerRef}
    />
  );
}
```

```js src/map-widget.js
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';

export class MapWidget {
  constructor(domNode) {
    this.map = L.map(domNode, {
      zoomControl: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      scrollWheelZoom: false,
      zoomAnimation: false,
      touchZoom: false,
      zoomSnap: 0.1
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
    this.map.setView([0, 0], 0);
  }
  setZoom(level) {
    this.map.setZoom(level);
  }
}
```

```css
button { margin: 5px; }
```

</Sandpack>

في هذا المثال لا حاجة إلى دالة تنظيف لأن الصنف `MapWidget` يدير فقط عقدة DOM (DOM node) التي مُرّرت إليه. وبعد إزالة الـ component `Map` الخاص بـ React من الشجرة (tree)، ستُنظَّف عقدة DOM ونسخة الصنف `MapWidget` معًا تلقائيًا بواسطة جامع المهملات (garbage collector) في محرك JavaScript بالمتصفح.

---

### جلب البيانات باستخدام الـ Effects {/*fetching-data-with-effects*/}

يمكنك استخدام Effect لجلب البيانات للـ component. لاحظ أنك [إذا كنت تستخدم إطار عمل (framework)،](/learn/creating-a-react-app#full-stack-frameworks) فإن استخدام آلية جلب البيانات في إطار العمل سيكون أكثر كفاءة بكثير من كتابة الـ Effects يدويًا.

وإذا أردت جلب البيانات يدويًا من Effect، فقد تبدو شيفرتك هكذا:

```js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);

  useEffect(() => {
    let ignore = false;
    setBio(null);
    fetchBio(person).then(result => {
      if (!ignore) {
        setBio(result);
      }
    });
    return () => {
      ignore = true;
    };
  }, [person]);

  // ...
```

لاحظ المتغير (variable) `ignore` الذي يُهيَّأ بالقيمة `false` ويُضبط على `true` أثناء التنظيف. وهذا يضمن أن [شيفرتك لا تعاني من "حالات التسابق (race conditions)":](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect) فقد تصل استجابات (response) الشبكة بترتيب مختلف عن ترتيب إرسالك لها.

<Sandpack>

{/* TODO(@poteto) - investigate potential false positives in react compiler validation */}
```js {expectedErrors: {'react-compiler': [9]}} src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);
  useEffect(() => {
    let ignore = false;
    setBio(null);
    fetchBio(person).then(result => {
      if (!ignore) {
        setBio(result);
      }
    });
    return () => {
      ignore = true;
    }
  }, [person]);

  return (
    <>
      <select value={person} onChange={e => {
        setPerson(e.target.value);
      }}>
        <option value="Alice">Alice</option>
        <option value="Bob">Bob</option>
        <option value="Taylor">Taylor</option>
      </select>
      <hr />
      <p><i>{bio ?? 'Loading...'}</i></p>
    </>
  );
}
```

```js src/api.js hidden
export async function fetchBio(person) {
  const delay = person === 'Bob' ? 2000 : 200;
  return new Promise(resolve => {
    setTimeout(() => {
      resolve('This is ' + person + '’s bio.');
    }, delay);
  })
}
```

</Sandpack>

ويمكنك أيضًا إعادة الكتابة باستخدام صياغة (syntax) [`async` / `await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)، لكنك ما زلت بحاجة إلى توفير دالة تنظيف (cleanup):

<Sandpack>

```js src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);
  useEffect(() => {
    async function startFetching() {
      setBio(null);
      const result = await fetchBio(person);
      if (!ignore) {
        setBio(result);
      }
    }

    let ignore = false;
    startFetching();
    return () => {
      ignore = true;
    }
  }, [person]);

  return (
    <>
      <select value={person} onChange={e => {
        setPerson(e.target.value);
      }}>
        <option value="Alice">Alice</option>
        <option value="Bob">Bob</option>
        <option value="Taylor">Taylor</option>
      </select>
      <hr />
      <p><i>{bio ?? 'Loading...'}</i></p>
    </>
  );
}
```

```js src/api.js hidden
export async function fetchBio(person) {
  const delay = person === 'Bob' ? 2000 : 200;
  return new Promise(resolve => {
    setTimeout(() => {
      resolve('This is ' + person + '’s bio.');
    }, delay);
  })
}
```

</Sandpack>

كتابة جلب البيانات مباشرةً في الـ Effects تصبح متكررة، وتجعل من الصعب لاحقًا إضافة تحسينات مثل الـ caching والـ server rendering. [من الأسهل استخدام custom Hook، سواء كتبته بنفسك أو كان يصونه المجتمع.](/learn/reusing-logic-with-custom-hooks#when-to-use-custom-hooks)

<DeepDive>

#### ما البدائل الجيدة لجلب البيانات في الـ Effects؟ {/*what-are-good-alternatives-to-data-fetching-in-effects*/}

كتابة استدعاءات `fetch` داخل الـ Effects [طريقة شائعة لجلب البيانات](https://www.robinwieruch.de/react-hooks-fetch-data/)، خصوصًا في التطبيقات التي تعمل بالكامل على العميل (client). لكنها نهج يدوي جدًا وله عيوب كبيرة:

- **الـ Effects لا تعمل على الخادم (server).** وهذا يعني أن HTML الأولي الناتج عن الـ server rendering لن يتضمن سوى حالة (state) تحميل دون أي بيانات. وسيتعين على حاسوب العميل تنزيل كل JavaScript وعمل render لتطبيقك ليكتشف بعد ذلك أنه يحتاج إلى تحميل البيانات. وهذا ليس فعّالًا جدًا.
- **الجلب مباشرةً في الـ Effects يسهّل إنشاء "network waterfalls".** فتعمل render للـ component الأب (parent)، فيجلب بعض البيانات، ثم يعمل render للـ components الابنة (child)، ثم تبدأ هذه بجلب بياناتها. وإذا لم تكن الشبكة سريعة جدًا، فهذا أبطأ بكثير من جلب جميع البيانات بالتوازي.
- **الجلب مباشرةً في الـ Effects يعني عادةً أنك لا تعمل preload للبيانات ولا cache لها.** فمثلًا، إذا حدث للـ component unmount ثم mount مجددًا، فسيتعين عليه جلب البيانات من جديد.
- **إنه غير مريح في الاستخدام.** فهناك قدر لا بأس به من الـ boilerplate عند كتابة استدعاءات `fetch` بطريقة لا تعاني من أخطاء مثل [حالات التسابق (race conditions).](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)

هذه القائمة من العيوب ليست خاصة بـ React. فهي تنطبق على جلب البيانات عند الـ mount في أي مكتبة. وكما هو الحال مع الـ routing، فإن إتقان جلب البيانات ليس أمرًا بسيطًا، لذا نوصي بالنهجين التاليين:

- **إذا كنت تستخدم [إطار عمل (framework)،](/learn/creating-a-react-app#full-stack-frameworks) فاستخدم آلية جلب البيانات المدمجة فيه.** تتضمن أطر عمل React الحديثة آليات متكاملة لجلب البيانات فعّالة ولا تعاني من المآزق أعلاه.
- **وإلا، ففكّر في استخدام cache على العميل أو بنائه.** من الحلول المفتوحة المصدر الشائعة [TanStack Query](https://tanstack.com/query/latest/) و[useSWR](https://swr.vercel.app/) و[React Router](https://reactrouter.com/). ويمكنك أيضًا بناء حلّك الخاص، وحينئذٍ ستستخدم الـ Effects في الخلفية لكنك ستضيف أيضًا منطقًا لإزالة تكرار الطلبات (request) وعمل cache للاستجابات (response) وتجنّب الـ network waterfalls (بعمل preload للبيانات أو رفع متطلبات البيانات إلى المسارات).

يمكنك مواصلة جلب البيانات مباشرةً في الـ Effects إذا لم يناسبك أي من هذين النهجين.

</DeepDive>

---

### تحديد الـ dependencies التفاعلية {/*specifying-reactive-dependencies*/}

**لاحظ أنك لا تستطيع "اختيار" الـ dependencies الخاصة بالـ Effect.** يجب التصريح بكل <CodeStep step={2}>قيمة تفاعلية (reactive)</CodeStep> تستخدمها شيفرة الـ Effect بوصفها dependency. وتُحدَّد قائمة الـ dependencies الخاصة بالـ Effect بحسب الشيفرة المحيطة به:

```js [[2, 1, "roomId"], [2, 2, "serverUrl"], [2, 5, "serverUrl"], [2, 5, "roomId"], [2, 8, "serverUrl"], [2, 8, "roomId"]]
function ChatRoom({ roomId }) { // This is a reactive value
  const [serverUrl, setServerUrl] = useState('https://localhost:1234'); // This is a reactive value too

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId); // This Effect reads these reactive values
    connection.connect();
    return () => connection.disconnect();
  }, [serverUrl, roomId]); // ✅ So you must specify them as dependencies of your Effect
  // ...
}
```

إذا تغيّر `serverUrl` أو `roomId`، سيعيد الـ Effect الاتصال بالدردشة بالقيم الجديدة.

**[القيم التفاعلية](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) تشمل الـ props وكل المتغيرات (variable) والدوال (function) المعرَّفة مباشرةً داخل الـ component.** وبما أن `roomId` و`serverUrl` قيمتان تفاعليتان، فلا يمكنك إزالتهما من الـ dependencies. وإذا حاولت حذفهما و[كان الـ linter مُعدًّا لـ React بشكل صحيح،](/learn/editor-setup#linting) فسيُشير الـ linter إلى ذلك على أنه خطأ يجب إصلاحه:

```js {8}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []); // 🔴 React Hook useEffect has missing dependencies: 'roomId' and 'serverUrl'
  // ...
}
```

**لإزالة dependency، عليك أن ["تثبت" للـ linter أنها *لا تحتاج* إلى أن تكون dependency.](/learn/removing-effect-dependencies#removing-unnecessary-dependencies)** فمثلًا، يمكنك نقل `serverUrl` خارج الـ component لتثبت أنه غير تفاعلي ولن يتغير عند الـ re-render:

```js {1,8}
const serverUrl = 'https://localhost:1234'; // Not a reactive value anymore

function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ All dependencies declared
  // ...
}
```

وبما أن `serverUrl` لم يعد قيمة تفاعلية (ولا يمكن أن يتغير عند الـ re-render)، فلا حاجة إلى أن يكون dependency. **وإذا لم تستخدم شيفرة الـ Effect أي قيم تفاعلية، فيجب أن تكون قائمة الـ dependencies الخاصة به فارغة (`[]`):**

```js {1,2,9}
const serverUrl = 'https://localhost:1234'; // Not a reactive value anymore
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

[الـ Effect ذو الـ dependencies الفارغة](/learn/lifecycle-of-reactive-effects#what-an-effect-with-empty-dependencies-means) لا يُعاد تشغيله عند تغيّر أي من الـ props أو الحالة (state) الخاصة بالـ component.

<Pitfall>

إذا كانت لديك قاعدة شيفرة قائمة، فقد تجد بعض الـ Effects التي تُعطّل الـ linter هكذا:

```js {3-4}
useEffect(() => {
  // ...
  // 🔴 Avoid suppressing the linter like this:
  // eslint-ignore-next-line react-hooks/exhaustive-deps
}, []);
```

**عندما لا تتطابق الـ dependencies مع الشيفرة، يكون خطر إدخال الأخطاء مرتفعًا.** فبتعطيل الـ linter، تكذب على React بشأن القيم التي يعتمد عليها الـ Effect. [بدلًا من ذلك، أثبت أنها غير ضرورية.](/learn/removing-effect-dependencies#removing-unnecessary-dependencies)

</Pitfall>

<Recipes titleText="أمثلة على تمرير الـ dependencies التفاعلية" titleId="examples-dependencies">

#### تمرير مصفوفة الـ dependencies {/*passing-a-dependency-array*/}

إذا حدّدت الـ dependencies، فسيعمل الـ Effect **بعد الـ commit الأولي _وبعد_ الـ commits التي تغيّرت فيها الـ dependencies.**

```js {3}
useEffect(() => {
  // ...
}, [a, b]); // Runs again if a or b are different
```

في المثال أدناه، `serverUrl` و`roomId` [قيمتان تفاعليتان (reactive)،](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) لذا يجب تحديدهما معًا بوصفهما dependencies. ونتيجة لذلك، فإن اختيار غرفة مختلفة من القائمة المنسدلة أو تعديل حقل عنوان الخادم (server) يؤدي إلى إعادة الاتصال بالدردشة. لكن بما أن `message` غير مستخدمة في الـ Effect (ولذلك ليست dependency)، فإن تعديل الرسالة لا يعيد الاتصال بالدردشة.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);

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
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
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
        <button onClick={() => setShow(!show)}>
          {show ? 'Close chat' : 'Open chat'}
        </button>
      </label>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId}/>}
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
input { margin-bottom: 10px; }
button { margin-left: 5px; }
```

</Sandpack>

<Solution />

#### تمرير مصفوفة فارغة من الـ dependencies {/*passing-an-empty-dependency-array*/}

إذا كان الـ Effect لا يستخدم فعلًا أي قيم تفاعلية (reactive)، فسيعمل **بعد الـ commit الأولي فقط.**

```js {3}
useEffect(() => {
  // ...
}, []); // Does not run again (except once in development)
```

**حتى مع الـ dependencies الفارغة، سيعمل الإعداد والتنظيف [مرة إضافية في التطوير](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) لمساعدتك على اكتشاف الأخطاء.**


في هذا المثال، `serverUrl` و`roomId` كلاهما مكتوب مباشرةً في الشيفرة. وبما أنهما معرَّفان خارج الـ component، فهما ليسا قيمتين تفاعليتين، ولذلك ليسا من الـ dependencies. وقائمة الـ dependencies فارغة، فلا يُعاد تشغيل الـ Effect عند الـ re-render.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

const serverUrl = 'https://localhost:1234';
const roomId = 'music';

function ChatRoom() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => connection.disconnect();
  }, []);

  return (
    <>
      <h1>Welcome to the {roomId} room!</h1>
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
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

</Sandpack>

<Solution />


#### عدم تمرير مصفوفة الـ dependencies إطلاقًا {/*passing-no-dependency-array-at-all*/}

إذا لم تمرّر مصفوفة (array) الـ dependencies إطلاقًا، فسيعمل الـ Effect **بعد كل commit** للـ component.

```js {3}
useEffect(() => {
  // ...
}); // Always runs again
```

في هذا المثال، يُعاد تشغيل الـ Effect عندما تغيّر `serverUrl` و`roomId`، وهذا منطقي. لكنه يُعاد تشغيله *أيضًا* عندما تغيّر `message`، وهذا غالبًا غير مرغوب. ولهذا تحدّد عادةً مصفوفة الـ dependencies.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }); // No dependency array at all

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
      <label>
        Your message:{' '}
        <input value={message} onChange={e => setMessage(e.target.value)} />
      </label>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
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
        <button onClick={() => setShow(!show)}>
          {show ? 'Close chat' : 'Open chat'}
        </button>
      </label>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId}/>}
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
input { margin-bottom: 10px; }
button { margin-left: 5px; }
```

</Sandpack>

<Solution />

</Recipes>

---

### تحديث الحالة بناءً على الحالة السابقة من Effect {/*updating-state-based-on-previous-state-from-an-effect*/}

عندما تريد تحديث الحالة (state) بناءً على الحالة السابقة من داخل Effect، فقد تواجه مشكلة:

```js {6,9}
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(count + 1); // You want to increment the counter every second...
    }, 1000)
    return () => clearInterval(intervalId);
  }, [count]); // 🚩 ... but specifying `count` as a dependency always resets the interval.
  // ...
}
```

بما أن `count` قيمة تفاعلية (reactive)، فيجب تحديدها في قائمة الـ dependencies. لكن ذلك يجعل الـ Effect ينفّذ التنظيف والإعداد من جديد في كل مرة تتغير فيها `count`. وهذا غير مثالي.

ولإصلاح ذلك، [مرّر الـ updater الخاص بالحالة `c => c + 1`](/reference/react/useState#updating-state-based-on-the-previous-state) إلى `setCount`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount(c => c + 1); // ✅ Pass a state updater
    }, 1000);
    return () => clearInterval(intervalId);
  }, []); // ✅ Now count is not a dependency

  return <h1>{count}</h1>;
}
```

```css
label {
  display: block;
  margin-top: 20px;
  margin-bottom: 20px;
}

body {
  min-height: 150px;
}
```

</Sandpack>

الآن وأنت تمرّر `c => c + 1` بدلًا من `count + 1`، [لم يعد الـ Effect بحاجة إلى الاعتماد على `count`.](/learn/removing-effect-dependencies#are-you-reading-some-state-to-calculate-the-next-state) ونتيجة لهذا الإصلاح، لن يحتاج إلى تنفيذ التنظيف وإعادة إعداد المؤقّت في كل مرة تتغير فيها `count`.

---


### إزالة الـ dependencies غير الضرورية من نوع الكائنات {/*removing-unnecessary-object-dependencies*/}

إذا كان الـ Effect يعتمد على كائن (object) أو دالة (function) أُنشئت أثناء الـ render، فقد يعمل أكثر من اللازم. فمثلًا، يعيد هذا الـ Effect الاتصال بعد كل commit لأن الكائن `options` [مختلف في كل render:](/learn/removing-effect-dependencies#does-some-reactive-value-change-unintentionally)

```js {6-9,12,15}
const serverUrl = 'https://localhost:1234';

function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  const options = { // 🚩 This object is created from scratch on every re-render
    serverUrl: serverUrl,
    roomId: roomId
  };

  useEffect(() => {
    const connection = createConnection(options); // It's used inside the Effect
    connection.connect();
    return () => connection.disconnect();
  }, [options]); // 🚩 As a result, these dependencies are always different on a commit
  // ...
```

تجنّب استخدام كائن أُنشئ أثناء الـ render بوصفه dependency. وبدلًا من ذلك، أنشئ الكائن داخل الـ Effect:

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

الآن وأنت تنشئ الكائن `options` داخل الـ Effect، لم يعد الـ Effect نفسه يعتمد إلا على السلسلة النصية (string) `roomId`.

بهذا الإصلاح، لا تؤدي الكتابة في حقل الإدخال إلى إعادة الاتصال بالدردشة. وعلى عكس الكائن الذي يُعاد إنشاؤه، فإن سلسلة نصية مثل `roomId` لا تتغير ما لم تضبطها على قيمة أخرى. [اقرأ المزيد عن إزالة الـ dependencies.](/learn/removing-effect-dependencies)

---

### إزالة الـ dependencies غير الضرورية من نوع الدوال {/*removing-unnecessary-function-dependencies*/}

إذا كان الـ Effect يعتمد على كائن (object) أو دالة (function) أُنشئت أثناء الـ render، فقد يعمل أكثر من اللازم. فمثلًا، يعيد هذا الـ Effect الاتصال بعد كل commit لأن الدالة `createOptions` [مختلفة في كل render:](/learn/removing-effect-dependencies#does-some-reactive-value-change-unintentionally)

```js {4-9,12,16}
function ChatRoom({ roomId }) {
  const [message, setMessage] = useState('');

  function createOptions() { // 🚩 This function is created from scratch on every re-render
    return {
      serverUrl: serverUrl,
      roomId: roomId
    };
  }

  useEffect(() => {
    const options = createOptions(); // It's used inside the Effect
    const connection = createConnection(options);
    connection.connect();
    return () => connection.disconnect();
  }, [createOptions]); // 🚩 As a result, these dependencies are always different on a commit
  // ...
```

إنشاء دالة من الصفر في كل re-render ليس مشكلة بحد ذاته. فلا تحتاج إلى تحسين ذلك. لكنك إذا استخدمتها كـ dependency للـ Effect، فسيؤدي ذلك إلى إعادة تشغيل الـ Effect بعد كل commit.

تجنّب استخدام دالة أُنشئت أثناء الـ render بوصفها dependency. وبدلًا من ذلك، عرّفها داخل الـ Effect:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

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

الآن وأنت تعرّف الدالة `createOptions` داخل الـ Effect، لم يعد الـ Effect نفسه يعتمد إلا على السلسلة النصية (string) `roomId`. بهذا الإصلاح، لا تؤدي الكتابة في حقل الإدخال إلى إعادة الاتصال بالدردشة. وعلى عكس الدالة التي يُعاد إنشاؤها، فإن سلسلة نصية مثل `roomId` لا تتغير ما لم تضبطها على قيمة أخرى. [اقرأ المزيد عن إزالة الـ dependencies.](/learn/removing-effect-dependencies)

---

### قراءة أحدث الـ props والحالة من Effect {/*reading-the-latest-props-and-state-from-an-effect*/}

افتراضيًا، عندما تقرأ قيمة تفاعلية (reactive) من Effect، عليك إضافتها بوصفها dependency. وهذا يضمن أن الـ Effect "يتفاعل" مع كل تغيّر في تلك القيمة. ومع معظم الـ dependencies، هذا هو السلوك الذي تريده.

**لكنك أحيانًا ستريد قراءة *أحدث* الـ props والحالة (state) من Effect دون "التفاعل" معها.** فمثلًا، تخيّل أنك تريد تسجيل عدد العناصر في سلة التسوق عند كل زيارة للصفحة:

```js {3}
function Page({ url, shoppingCart }) {
  useEffect(() => {
    logVisit(url, shoppingCart.length);
  }, [url, shoppingCart]); // ✅ All dependencies declared
  // ...
}
```

**ماذا لو أردت تسجيل زيارة جديدة للصفحة بعد كل تغيّر في `url`، لكن *ليس* إذا تغيّرت `shoppingCart` فقط؟** لا يمكنك استبعاد `shoppingCart` من الـ dependencies دون خرق [قواعد التفاعلية.](#specifying-reactive-dependencies) لكن يمكنك التعبير عن أنك *لا تريد* أن "يتفاعل" جزء من الشيفرة مع التغيّرات رغم استدعائه من داخل Effect. [صرّح عن *Effect Event*](/learn/separating-events-from-effects#declaring-an-effect-event) باستخدام الـ Hook [`useEffectEvent`](/reference/react/useEffectEvent)، وانقل الشيفرة التي تقرأ `shoppingCart` إلى داخله:

```js {2-4,7,8}
function Page({ url, shoppingCart }) {
  const onVisit = useEffectEvent(visitedUrl => {
    logVisit(visitedUrl, shoppingCart.length)
  });

  useEffect(() => {
    onVisit(url);
  }, [url]); // ✅ All dependencies declared
  // ...
}
```

**الـ Effect Events غير تفاعلية ويجب دائمًا حذفها من الـ dependencies الخاصة بالـ Effect.** وهذا ما يتيح لك وضع شيفرة غير تفاعلية داخلها (يمكنك فيها قراءة أحدث قيمة لبعض الـ props والحالة). وبقراءة `shoppingCart` داخل `onVisit`، تضمن ألّا تؤدي `shoppingCart` إلى إعادة تشغيل الـ Effect.

[اقرأ المزيد عن الكيفية التي تتيح لك بها الـ Effect Events فصل الشيفرة التفاعلية عن غير التفاعلية.](/learn/separating-events-from-effects#reading-latest-props-and-state-with-effect-events)


---

### عرض محتوى مختلف على الخادم والعميل {/*displaying-different-content-on-the-server-and-the-client*/}

إذا كان تطبيقك يستخدم الـ server rendering (إما [مباشرةً](/reference/react-dom/server) أو عبر [إطار عمل (framework)](/learn/creating-a-react-app#full-stack-frameworks))، فسيعمل React render للـ component في بيئتين مختلفتين. على الخادم (server)، سيعمل render لإنتاج HTML الأولي. وعلى العميل (client)، سيشغّل React شيفرة الـ render مرة أخرى ليتمكن من ربط معالجات الأحداث (event handler) بشيفرة HTML تلك. ولهذا، كي يعمل [الـ hydration](/reference/react-dom/client/hydrateRoot#hydrating-server-rendered-html)، يجب أن يكون مخرج الـ render الأول مطابقًا تمامًا على العميل والخادم.

في حالات نادرة، قد تحتاج إلى عرض محتوى مختلف على العميل. فمثلًا، إذا كان تطبيقك يقرأ بعض البيانات من [`localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)، فلا يمكنه فعل ذلك على الخادم. وإليك كيف يمكنك تنفيذ ذلك:


{/* TODO(@poteto) - investigate potential false positives in react compiler validation */}
```js {expectedErrors: {'react-compiler': [5]}}
function MyComponent() {
  const [didMount, setDidMount] = useState(false);

  useEffect(() => {
    setDidMount(true);
  }, []);

  if (didMount) {
    // ... return client-only JSX ...
  }  else {
    // ... return initial JSX ...
  }
}
```

أثناء تحميل التطبيق، سيرى المستخدم مخرج الـ render الأول. ثم عندما يكتمل التحميل والـ hydration، سيعمل الـ Effect ويضبط `didMount` على `true`، ما يُطلق re-render. وسيبدّل ذلك إلى مخرج الـ render الخاص بالعميل فقط. والـ Effects لا تعمل على الخادم، ولهذا كانت `didMount` تساوي `false` أثناء الـ render الأول على الخادم.

استخدم هذا النمط باعتدال. وضع في اعتبارك أن المستخدمين ذوي الاتصال البطيء سيرون المحتوى الأولي وقتًا طويلًا نسبيًا، وربما عدة ثوانٍ، لذا تجنّب إحداث تغييرات مفاجئة في مظهر الـ component. وفي كثير من الحالات، يمكنك تجنب الحاجة إلى هذا بإظهار أشياء مختلفة شرطيًا باستخدام CSS.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### يعمل الـ Effect لدي مرتين عند عمل mount للـ component {/*my-effect-runs-twice-when-the-component-mounts*/}

عند تفعيل الـ Strict Mode، يشغّل React في التطوير الإعداد والتنظيف مرة إضافية قبل الإعداد الفعلي.

وهذا اختبار إجهاد يتحقق من أن منطق الـ Effect مُنفَّذ بشكل صحيح. فإذا سبّب ذلك مشكلات ظاهرة، فهذا يعني أن دالة التنظيف (cleanup) ينقصها بعض المنطق. يجب أن توقف دالة التنظيف ما كانت تفعله دالة الإعداد (setup) أو تتراجع عنه. والقاعدة العامة أنه لا ينبغي أن يتمكن المستخدم من التمييز بين استدعاء الإعداد مرة واحدة (كما في الإنتاج) وتسلسل إعداد ← تنظيف ← إعداد (كما في التطوير).

اقرأ المزيد عن [كيف يساعد هذا على اكتشاف الأخطاء](/learn/synchronizing-with-effects#step-3-add-cleanup-if-needed) و[كيف تصلح منطقك.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

---

### يعمل الـ Effect لدي بعد كل re-render {/*my-effect-runs-after-every-re-render*/}

أولًا، تحقق من أنك لم تنسَ تحديد مصفوفة (array) الـ dependencies:

```js {3}
useEffect(() => {
  // ...
}); // 🚩 No dependency array: re-runs after every commit!
```

وإذا كنت قد حدّدت مصفوفة الـ dependencies لكن الـ Effect ما زال يُعاد تشغيله في حلقة، فالسبب أن إحدى الـ dependencies مختلفة في كل re-render.

يمكنك تصحيح هذه المشكلة بتسجيل الـ dependencies يدويًا في وحدة التحكم (console):

```js {5}
  useEffect(() => {
    // ..
  }, [serverUrl, roomId]);

  console.log([serverUrl, roomId]);
```

ثم يمكنك النقر بزر الفأرة الأيمن على المصفوفتين من عمليتَي re-render مختلفتين في وحدة التحكم واختيار "Store as a global variable" لكلتيهما. وبافتراض أن الأولى حُفظت باسم `temp1` والثانية باسم `temp2`، يمكنك حينئذٍ استخدام وحدة تحكم المتصفح للتحقق من أن كل dependency في المصفوفتين هي نفسها:

```js
Object.is(temp1[0], temp2[0]); // Is the first dependency the same between the arrays?
Object.is(temp1[1], temp2[1]); // Is the second dependency the same between the arrays?
Object.is(temp1[2], temp2[2]); // ... and so on for every dependency ...
```

وعندما تجد الـ dependency المختلفة في كل re-render، يمكنك عادةً إصلاحها بإحدى هذه الطرق:

- [تحديث الحالة (state) بناءً على الحالة السابقة من Effect](#updating-state-based-on-previous-state-from-an-effect)
- [إزالة الـ dependencies غير الضرورية من نوع الكائنات (object)](#removing-unnecessary-object-dependencies)
- [إزالة الـ dependencies غير الضرورية من نوع الدوال (function)](#removing-unnecessary-function-dependencies)
- [قراءة أحدث الـ props والحالة من Effect](#reading-the-latest-props-and-state-from-an-effect)

وكحل أخير (إذا لم تفدك هذه الطرق)، غلّف عملية إنشائها بـ[`useMemo`](/reference/react/useMemo#memoizing-a-dependency-of-another-hook) أو [`useCallback`](/reference/react/useCallback#preventing-an-effect-from-firing-too-often) (للدوال).

---

### يستمر الـ Effect لدي في العمل بحلقة لا نهائية {/*my-effect-keeps-re-running-in-an-infinite-cycle*/}

إذا كان الـ Effect يعمل في حلقة لا نهائية، فلا بد أن يتحقق الأمران التاليان:

- الـ Effect لديك يحدّث بعض الحالة (state).
- وتلك الحالة تؤدي إلى re-render، ما يتسبب في تغيّر الـ dependencies الخاصة بالـ Effect.

قبل أن تبدأ بإصلاح المشكلة، اسأل نفسك هل يتصل الـ Effect بنظام خارجي (مثل DOM أو الشبكة أو أداة خارجية وما إلى ذلك). لماذا يحتاج الـ Effect إلى ضبط الحالة؟ هل يتزامن مع ذلك النظام الخارجي؟ أم أنك تحاول إدارة تدفق بيانات تطبيقك به؟

وإذا لم يكن هناك نظام خارجي، ففكّر هل [إزالة الـ Effect بالكامل](/learn/you-might-not-need-an-effect) ستبسّط منطقك.

وإذا كنت تزامن فعلًا مع نظام خارجي، ففكّر لماذا وتحت أي شروط ينبغي أن يحدّث الـ Effect الحالة. هل تغيّر شيء يؤثر في المخرج المرئي للـ component؟ وإذا كنت بحاجة إلى تتبّع بيانات لا يستخدمها الـ render، فقد يكون [الـ ref](/reference/react/useRef#referencing-a-value-with-a-ref) (الذي لا يُطلق الـ re-renders) أنسب. وتحقق من أن الـ Effect لا يحدّث الحالة (ويُطلق الـ re-renders) أكثر من اللازم.

وأخيرًا، إذا كان الـ Effect يحدّث الحالة في الوقت الصحيح لكن الحلقة ما زالت قائمة، فالسبب أن تحديث الحالة ذاك يؤدي إلى تغيّر إحدى الـ dependencies الخاصة بالـ Effect. [اقرأ كيف تصحّح أخطاء تغيّر الـ dependencies.](/reference/react/useEffect#my-effect-runs-after-every-re-render)

---

### يعمل منطق التنظيف لدي رغم عدم حدوث unmount للـ component {/*my-cleanup-logic-runs-even-though-my-component-didnt-unmount*/}

لا تعمل دالة التنظيف (cleanup) أثناء الـ unmount فحسب، بل قبل كل re-render تغيّرت فيه الـ dependencies. وبالإضافة إلى ذلك، في التطوير [يشغّل React الإعداد+التنظيف مرة إضافية مباشرةً بعد عمل mount للـ component.](#my-effect-runs-twice-when-the-component-mounts)

وإذا كانت لديك شيفرة تنظيف دون شيفرة إعداد مقابلة، فهذا عادةً مؤشر على شيفرة رديئة (code smell):

```js {2-5}
useEffect(() => {
  // 🔴 Avoid: Cleanup logic without corresponding setup logic
  return () => {
    doSomething();
  };
}, []);
```

يجب أن يكون منطق التنظيف لديك "متماثلًا" مع منطق الإعداد، وأن يوقف ما فعله الإعداد أو يتراجع عنه:

```js {2-3,5}
  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);
```

[تعرّف كيف تختلف دورة الحياة (lifecycle) الخاصة بالـ Effect عن دورة حياة الـ component.](/learn/lifecycle-of-reactive-effects#the-lifecycle-of-an-effect)

---

### يفعل الـ Effect لدي شيئًا مرئيًا، وأرى وميضًا قبل تشغيله {/*my-effect-does-something-visual-and-i-see-a-flicker-before-it-runs*/}

إذا كان على الـ Effect منع المتصفح من [رسم الشاشة،](/learn/render-and-commit#epilogue-browser-paint) فاستبدل `useEffect` بـ[`useLayoutEffect`](/reference/react/useLayoutEffect). لاحظ أن **هذا غير مطلوب في الغالبية العظمى من الـ Effects.** ولن تحتاج إليه إلا إذا كان من الضروري تشغيل الـ Effect قبل رسم المتصفح: مثلًا لقياس تلميح وتحديد موضعه قبل أن يراه المستخدم.
