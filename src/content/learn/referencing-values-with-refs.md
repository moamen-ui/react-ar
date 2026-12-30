---
title: 'الإشارة إلى القيم باستخدام الـ refs'
---

<Intro>

عندما تريد أن "يتذكّر" الـ component بعض المعلومات، لكنك لا تريد أن [تُطلق هذه المعلومات render جديدًا](/learn/render-and-commit)، يمكنك استخدام *ref*.

</Intro>

<YouWillLearn>

- كيف تضيف ref إلى الـ component
- كيف تحدّث قيمة الـ ref
- كيف تختلف الـ refs عن الحالة (state)
- كيف تستخدم الـ refs بأمان

</YouWillLearn>

## إضافة ref إلى الـ component {/*adding-a-ref-to-your-component*/}

يمكنك إضافة ref إلى الـ component باستيراد الـ Hook `useRef` من React:

```js
import { useRef } from 'react';
```

داخل الـ component، استدعِ الـ Hook `useRef` ومرّر القيمة الأولية التي تريد الإشارة إليها وسيطًا (argument) وحيدًا. فمثلًا، هذا ref إلى القيمة `0`:

```js
const ref = useRef(0);
```

يُرجع `useRef` كائنًا (object) كهذا:

```js
{
  current: 0 // The value you passed to useRef
}
```

<Illustration src="/images/docs/illustrations/i_ref.png" alt="An arrow with 'current' written on it stuffed into a pocket with 'ref' written on it." />

يمكنك الوصول إلى القيمة الحالية لذلك الـ ref عبر الخاصية `ref.current`. هذه القيمة قابلة للتعديل عن قصد، أي يمكنك قراءتها والكتابة إليها. وهي أشبه بجيب سري في الـ component لا يتتبعه React. (وهذا ما يجعلها "مخرج طوارئ" (escape hatch) من تدفق البيانات أحادي الاتجاه في React، وسنتحدث عن ذلك أكثر أدناه!)

هنا، سيزيد الزر قيمة `ref.current` مع كل نقرة:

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

يشير الـ ref هنا إلى رقم، لكن يمكنك، كما في [الحالة (state)](/learn/state-a-components-memory)، أن تشير إلى أي شيء: سلسلة نصية (string) أو كائن أو حتى دالة (function). وعلى عكس الحالة، الـ ref كائن JavaScript عادي له الخاصية `current` التي يمكنك قراءتها وتعديلها.

لاحظ أن **الـ component لا يعمل re-render مع كل زيادة.** فكما في الحالة، يحتفظ React بالـ refs بين الـ re-renders. لكن ضبط الحالة يجعل React يعمل re-render للـ component، أما تغيير الـ ref فلا!

## مثال: بناء ساعة إيقاف {/*example-building-a-stopwatch*/}

يمكنك الجمع بين الـ refs والحالة (state) في component واحد. فمثلًا، لنبنِ ساعة إيقاف يمكن للمستخدم تشغيلها أو إيقافها بالضغط على زر. ولعرض الوقت الذي مرّ منذ ضغط المستخدم "Start"، ستحتاج إلى تتبّع وقت الضغط على زر Start والوقت الحالي. **تُستخدم هذه المعلومات في الـ render، لذا ستحتفظ بها في الحالة:**

```js
const [startTime, setStartTime] = useState(null);
const [now, setNow] = useState(null);
```

عندما يضغط المستخدم "Start"، ستستخدم [`setInterval`](https://developer.mozilla.org/docs/Web/API/setInterval) لتحديث الوقت كل 10 مللي ثانية:

<Sandpack>

```js
import { useState } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);

  function handleStart() {
    // Start counting.
    setStartTime(Date.now());
    setNow(Date.now());

    setInterval(() => {
      // Update the current time every 10ms.
      setNow(Date.now());
    }, 10);
  }

  let secondsPassed = 0;
  if (startTime != null && now != null) {
    secondsPassed = (now - startTime) / 1000;
  }

  return (
    <>
      <h1>Time passed: {secondsPassed.toFixed(3)}</h1>
      <button onClick={handleStart}>
        Start
      </button>
    </>
  );
}
```

</Sandpack>

وعند الضغط على زر "Stop"، عليك إلغاء الفاصل الزمني (interval) الحالي كي يتوقف عن تحديث متغير الحالة `now`. يمكنك فعل ذلك باستدعاء [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval)، لكن عليك أن تعطيه معرّف الفاصل الذي أرجعه استدعاء `setInterval` سابقًا عندما ضغط المستخدم Start. ولذلك عليك الاحتفاظ بمعرّف الفاصل في مكان ما. **وبما أن معرّف الفاصل لا يُستخدم في الـ render، يمكنك الاحتفاظ به في ref:**

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);
  const intervalRef = useRef(null);

  function handleStart() {
    setStartTime(Date.now());
    setNow(Date.now());

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setNow(Date.now());
    }, 10);
  }

  function handleStop() {
    clearInterval(intervalRef.current);
  }

  let secondsPassed = 0;
  if (startTime != null && now != null) {
    secondsPassed = (now - startTime) / 1000;
  }

  return (
    <>
      <h1>Time passed: {secondsPassed.toFixed(3)}</h1>
      <button onClick={handleStart}>
        Start
      </button>
      <button onClick={handleStop}>
        Stop
      </button>
    </>
  );
}
```

</Sandpack>

عندما تُستخدم معلومة في الـ render، احتفظ بها في الحالة. وعندما تكون المعلومة مطلوبة فقط لمعالجات الأحداث (event handler) ولا يتطلب تغييرها re-render، فقد يكون استخدام الـ ref أكثر كفاءة.

## الفروق بين الـ refs والحالة {/*differences-between-refs-and-state*/}

ربما تظن أن الـ refs تبدو أقل "صرامة" من الحالة (state)، فيمكنك مثلًا تعديل قيمها نفسها (mutate) بدلًا من استخدام دالة الضبط (set function) دائمًا. لكن في معظم الحالات ستريد استخدام الحالة. فالـ refs "مخرج طوارئ" (escape hatch) لن تحتاج إليه كثيرًا. إليك مقارنة بين الحالة والـ refs:

| الـ refs                                                                              | الحالة                                                                                                                    |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| يُرجع `useRef(initialValue)` الكائن (object) `{ current: initialValue }`                       | يُرجع `useState(initialValue)` القيمة الحالية لمتغير الحالة (state variable) ودالة لضبطها ( `[value, setValue]`) |
| لا يؤدي تغييرها إلى re-render.                                                    | يؤدي تغييرها إلى re-render.                                                                                           |
| قابلة للتعديل المباشر: يمكنك تعديل قيمة `current` وتحديثها خارج عملية الـ render.         | "immutable": يجب استخدام دالة الضبط لتعديل متغيرات الحالة وإضافة re-render إلى قائمة الانتظار (queue).            |
| لا ينبغي أن تقرأ قيمة `current` (أو تكتبها) أثناء الـ render. | يمكنك قراءة الحالة في أي وقت. لكن لكل render [لقطة (snapshot)](/learn/state-as-a-snapshot) خاصة به من الحالة لا تتغير.

إليك زر عدّاد منفَّذ باستخدام الحالة:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      You clicked {count} times
    </button>
  );
}
```

</Sandpack>

بما أن قيمة `count` معروضة، فمن المنطقي استخدام قيمة حالة لها. وعندما تُضبط قيمة العدّاد عبر `setCount()`، يعمل React re-render للـ component وتتحدث الشاشة لتعكس العدد الجديد.

أما إذا حاولت تنفيذ ذلك بـ ref، فلن يعمل React re-render للـ component أبدًا، ولن ترى العدد يتغير! لاحظ كيف أن النقر على هذا الزر **لا يحدّث نصه**:

<Sandpack>

```js {expectedErrors: {'react-compiler': [13]}}
import { useRef } from 'react';

export default function Counter() {
  let countRef = useRef(0);

  function handleClick() {
    // This doesn't re-render the component!
    countRef.current = countRef.current + 1;
  }

  return (
    <button onClick={handleClick}>
      You clicked {countRef.current} times
    </button>
  );
}
```

</Sandpack>

ولهذا تؤدي قراءة `ref.current` أثناء الـ render إلى شيفرة لا يُعتمد عليها. وإذا احتجت إلى ذلك، فاستخدم الحالة بدلًا منها.

<DeepDive>

#### كيف يعمل useRef من الداخل؟ {/*how-does-use-ref-work-inside*/}

مع أن كلًّا من `useState` و`useRef` يوفّره React، فإنه يمكن من حيث المبدأ تنفيذ `useRef` _فوق_ `useState`. يمكنك أن تتخيل أن `useRef` منفَّذ داخل React هكذا:

```js
// Inside of React
function useRef(initialValue) {
  const [ref, unused] = useState({ current: initialValue });
  return ref;
}
```

أثناء الـ render الأول، يُرجع `useRef` الكائن (object) `{ current: initialValue }`. يخزّن React هذا الكائن، لذا سيُرجَع الكائن نفسه في الـ render التالي. لاحظ أن دالة الضبط (set function) غير مستخدمة في هذا المثال. وهي غير ضرورية لأن `useRef` يجب أن يُرجع دائمًا الكائن نفسه!

يوفّر React نسخة مدمجة من `useRef` لأنه شائع الاستخدام عمليًا. لكن يمكنك أن تعدّه متغير حالة (state variable) عاديًا بلا دالة الضبط. وإذا كنت مطّلعًا على البرمجة كائنية التوجه، فقد تذكّرك الـ refs بحقول النسخ (instance fields)، لكن بدلًا من `this.something` تكتب `somethingRef.current`.

</DeepDive>

## متى تستخدم الـ refs {/*when-to-use-refs*/}

عادةً ستستخدم الـ ref عندما يحتاج الـ component إلى "الخروج" من React والتواصل مع الـ APIs الخارجية، وغالبًا API خاص بالمتصفح لا يؤثر في مظهر الـ component. وإليك بعضًا من هذه الحالات النادرة:

- تخزين [معرّفات المهلات الزمنية (timeout IDs)](https://developer.mozilla.org/docs/Web/API/setTimeout)
- تخزين [عناصر (element) DOM](https://developer.mozilla.org/docs/Web/API/Element) والتعامل معها، وهو ما نتناوله في [الصفحة التالية](/learn/manipulating-the-dom-with-refs)
- تخزين كائنات (object) أخرى غير ضرورية لحساب JSX.

إذا كان الـ component يحتاج إلى تخزين قيمة ما لكنها لا تؤثر في منطق الـ render، فاختر الـ refs.

## أفضل الممارسات للـ refs {/*best-practices-for-refs*/}

اتباع هذه المبادئ سيجعل الـ components أكثر قابلية للتنبؤ:

- **عامل الـ refs على أنها مخرج طوارئ (escape hatch).** الـ refs مفيدة عندما تتعامل مع أنظمة خارجية أو الـ APIs الخاصة بالمتصفح. وإذا كان جزء كبير من منطق تطبيقك وتدفق بياناته يعتمد على الـ refs، فربما عليك إعادة التفكير في أسلوبك.
- **لا تقرأ `ref.current` ولا تكتب إليها أثناء الـ render.** إذا كانت معلومة ما مطلوبة أثناء الـ render، فاستخدم [الحالة (state)](/learn/state-a-components-memory) بدلًا منها. وبما أن React لا يعرف متى تتغير `ref.current`، فإن قراءتها أثناء الـ render تجعل سلوك الـ component صعب التنبؤ به. (الاستثناء الوحيد هو شيفرة مثل `if (!ref.current) ref.current = new Thing()` التي تضبط الـ ref مرة واحدة فقط أثناء الـ render الأول.)

لا تنطبق قيود حالة React على الـ refs. فمثلًا، تعمل الحالة مثل [لقطة (snapshot) لكل render](/learn/state-as-a-snapshot) و[لا تتحدث بشكل متزامن (synchronous).](/learn/queueing-a-series-of-state-updates) لكن عندما تعدّل القيمة الحالية للـ ref نفسها (mutate)، فإنها تتغير فورًا:

```js
ref.current = 5;
console.log(ref.current); // 5
```

وذلك لأن **الـ ref نفسه كائن (object) JavaScript عادي،** فيتصرف مثله.

كما لا داعي للقلق بشأن [تجنب تعديل القيمة نفسها (mutation)](/learn/updating-objects-in-state) عند التعامل مع الـ ref. فما دام الكائن الذي تعدّله غير مستخدم في الـ render، فلا يهتم React بما تفعله بالـ ref أو بمحتواه.

## الـ refs والـ DOM {/*refs-and-the-dom*/}

يمكنك توجيه الـ ref إلى أي قيمة. لكن أشيع استخدام للـ ref هو الوصول إلى عنصر (element) DOM. فمثلًا، هذا مفيد إذا أردت تركيز حقل إدخال برمجيًا. وعندما تمرّر ref إلى السمة `ref` في JSX، مثل `<div ref={myRef}>`، يضع React عنصر DOM المقابل في `myRef.current`. وبعد إزالة العنصر من الـ DOM، يضبط React قيمة `myRef.current` على `null`. يمكنك قراءة المزيد عن ذلك في [التعامل مع الـ DOM باستخدام الـ refs.](/learn/manipulating-the-dom-with-refs)

<Recap>

- الـ refs مخرج طوارئ (escape hatch) للاحتفاظ بقيم لا تُستخدم في الـ render. لن تحتاج إليها كثيرًا.
- الـ ref كائن (object) JavaScript عادي له خاصية (property) واحدة تسمى `current` يمكنك قراءتها أو ضبطها.
- يمكنك أن تطلب من React أن يعطيك ref باستدعاء الـ Hook `useRef`.
- مثل الحالة (state)، تتيح لك الـ refs الاحتفاظ بالمعلومات بين الـ re-renders للـ component.
- وعلى عكس الحالة، لا يؤدي ضبط قيمة `current` في الـ ref إلى إطلاق re-render.
- لا تقرأ `ref.current` ولا تكتب إليها أثناء الـ render. فهذا يجعل الـ component صعب التنبؤ به.

</Recap>



<Challenges>

#### أصلح حقل دردشة معطّلًا {/*fix-a-broken-chat-input*/}

اكتب رسالة ثم انقر "Send". ستلاحظ تأخرًا مدته ثلاث ثوانٍ قبل أن ترى تنبيه "Sent!". وخلال هذا التأخر يظهر زر "Undo". انقر عليه. يُفترض أن يمنع زر "Undo" هذا ظهور رسالة "Sent!"، وهو يفعل ذلك باستدعاء [`clearTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout) على معرّف المهلة المحفوظ أثناء `handleSend`. لكن حتى بعد النقر على "Undo" تظل رسالة "Sent!" تظهر. اعثر على سبب عدم عمله وأصلحه.

<Hint>

المتغيرات (variable) العادية مثل `let timeoutID` لا "تبقى" بين الـ re-renders لأن كل render يشغّل الـ component (ويهيّئ متغيراته) من الصفر. هل ينبغي أن تحتفظ بمعرّف المهلة في مكان آخر؟

</Hint>

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useState } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  let timeoutID = null;

  function handleSend() {
    setIsSending(true);
    timeoutID = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutID);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

</Sandpack>

<Solution>

كلما عمل الـ component re-render، كما عند ضبط الحالة (state)، تُهيَّأ كل المتغيرات المحلية من الصفر. ولهذا لا يمكنك حفظ معرّف المهلة في متغير محلي مثل `timeoutID` ثم توقّع أن "يراه" معالج حدث (event handler) آخر لاحقًا. بدلًا من ذلك، خزّنه في ref، وسيحتفظ به React بين الـ renders.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const timeoutRef = useRef(null);

  function handleSend() {
    setIsSending(true);
    timeoutRef.current = setTimeout(() => {
      alert('Sent!');
      setIsSending(false);
    }, 3000);
  }

  function handleUndo() {
    setIsSending(false);
    clearTimeout(timeoutRef.current);
  }

  return (
    <>
      <input
        disabled={isSending}
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        disabled={isSending}
        onClick={handleSend}>
        {isSending ? 'Sending...' : 'Send'}
      </button>
      {isSending &&
        <button onClick={handleUndo}>
          Undo
        </button>
      }
    </>
  );
}
```

</Sandpack>

</Solution>


#### أصلح component لا يحدث له re-render {/*fix-a-component-failing-to-re-render*/}

يُفترض أن يبدّل هذا الزر بين عرض "On" و"Off". لكنه يعرض "Off" دائمًا. ما الخطأ في هذه الشيفرة؟ أصلحه.

<Sandpack>

```js {expectedErrors: {'react-compiler': [10]}}
import { useRef } from 'react';

export default function Toggle() {
  const isOnRef = useRef(false);

  return (
    <button onClick={() => {
      isOnRef.current = !isOnRef.current;
    }}>
      {isOnRef.current ? 'On' : 'Off'}
    </button>
  );
}
```

</Sandpack>

<Solution>

في هذا المثال، تُستخدم القيمة الحالية لـ ref في حساب ناتج الـ render: `{isOnRef.current ? 'On' : 'Off'}`. وهذه علامة على أن هذه المعلومة ينبغي ألا تكون في ref، بل في الحالة (state). ولإصلاحه، أزل الـ ref واستخدم الحالة بدلًا منه:

<Sandpack>

```js
import { useState } from 'react';

export default function Toggle() {
  const [isOn, setIsOn] = useState(false);

  return (
    <button onClick={() => {
      setIsOn(!isOn);
    }}>
      {isOn ? 'On' : 'Off'}
    </button>
  );
}
```

</Sandpack>

</Solution>

#### أصلح الـ debouncing {/*fix-debouncing*/}

في هذا المثال، كل معالجات النقر (event handler) على الأزرار ["debounced".](https://kettanaito.com/blog/debounce-vs-throttle) لترى معنى ذلك، اضغط أحد الأزرار. لاحظ ظهور الرسالة بعد ثانية. وإذا ضغطت الزر أثناء انتظار الرسالة، فسيُعاد ضبط المؤقت. لذا إذا واصلت النقر على الزر نفسه بسرعة مرات كثيرة، فلن تظهر الرسالة إلا *بعد* ثانية من توقفك عن النقر. يتيح لك الـ debouncing تأخير إجراء ما حتى "يتوقف المستخدم عن فعل أشياء".

يعمل هذا المثال، لكن ليس تمامًا كما هو مقصود. فالأزرار ليست مستقلة. ولترى المشكلة، انقر أحد الأزرار ثم انقر فورًا زرًا آخر. ستتوقع أن ترى بعد التأخير رسالتي الزرين، لكن تظهر رسالة الزر الأخير فقط. وتضيع رسالة الزر الأول.

لماذا تتداخل الأزرار مع بعضها؟ اعثر على المشكلة وأصلحها.

<Hint>

متغير (variable) معرّف آخر مهلة مشترك بين كل الـ components `DebouncedButton`. ولهذا يؤدي النقر على زر إلى إعادة ضبط مهلة زر آخر. هل يمكنك تخزين معرّف مهلة منفصل لكل زر؟

</Hint>

<Sandpack>

```js
let timeoutID;

function DebouncedButton({ onClick, children }) {
  return (
    <button onClick={() => {
      clearTimeout(timeoutID);
      timeoutID = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

</Sandpack>

<Solution>

المتغير مثل `timeoutID` مشترك بين كل الـ components. ولهذا يؤدي النقر على الزر الثاني إلى إعادة ضبط المهلة المعلّقة للزر الأول. ولإصلاح ذلك، يمكنك الاحتفاظ بالمهلة في ref. سيحصل كل زر على ref خاص به، فلا يتعارضان. لاحظ كيف أن النقر على زرين بسرعة سيعرض الرسالتين.

<Sandpack>

```js
import { useRef } from 'react';

function DebouncedButton({ onClick, children }) {
  const timeoutRef = useRef(null);
  return (
    <button onClick={() => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onClick();
      }, 1000);
    }}>
      {children}
    </button>
  );
}

export default function Dashboard() {
  return (
    <>
      <DebouncedButton
        onClick={() => alert('Spaceship launched!')}
      >
        Launch the spaceship
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Soup boiled!')}
      >
        Boil the soup
      </DebouncedButton>
      <DebouncedButton
        onClick={() => alert('Lullaby sung!')}
      >
        Sing a lullaby
      </DebouncedButton>
    </>
  )
}
```

```css
button { display: block; margin: 10px; }
```

</Sandpack>

</Solution>

#### اقرأ أحدث حالة {/*read-the-latest-state*/}

في هذا المثال، بعد الضغط على "Send" يوجد تأخر قصير قبل عرض الرسالة. اكتب "hello" واضغط Send، ثم عدّل حقل الإدخال بسرعة مرة أخرى. رغم تعديلاتك، سيظل التنبيه يعرض "hello"، وهي قيمة الحالة (state) [وقت](/learn/state-as-a-snapshot#state-over-time) النقر على الزر.

عادةً يكون هذا السلوك هو المطلوب في التطبيق. لكن قد تكون هناك حالات نادرة تريد فيها أن تقرأ شيفرة غير متزامنة (asynchronous) *أحدث* نسخة من حالة ما. هل يمكنك التفكير في طريقة تجعل التنبيه يعرض نص الإدخال *الحالي* بدلًا مما كان عليه وقت النقر؟

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + text);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

</Sandpack>

<Solution>

تعمل الحالة [مثل لقطة (snapshot)](/learn/state-as-a-snapshot)، فلا يمكنك قراءة أحدث حالة من عملية غير متزامنة مثل المهلة الزمنية. لكن يمكنك الاحتفاظ بأحدث نص إدخال في ref. الـ ref قابل للتعديل، فيمكنك قراءة الخاصية `current` في أي وقت. وبما أن النص الحالي يُستخدم أيضًا في الـ render في هذا المثال، فستحتاج إلى *كلٍّ من* متغير حالة (state variable) من أجل الـ render *و*ref من أجل قراءته داخل المهلة. وعليك تحديث القيمة الحالية للـ ref يدويًا.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function Chat() {
  const [text, setText] = useState('');
  const textRef = useRef(text);

  function handleChange(e) {
    setText(e.target.value);
    textRef.current = e.target.value;
  }

  function handleSend() {
    setTimeout(() => {
      alert('Sending: ' + textRef.current);
    }, 3000);
  }

  return (
    <>
      <input
        value={text}
        onChange={handleChange}
      />
      <button
        onClick={handleSend}>
        Send
      </button>
    </>
  );
}
```

</Sandpack>

</Solution>

</Challenges>
