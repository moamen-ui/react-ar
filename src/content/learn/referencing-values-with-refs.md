---
title: 'الإشارة إلى القيم باستخدام المراجع'
---

<Intro>

عندما تريد أن "يتذكّر" المكوّن (component) بعض المعلومات، لكنك لا تريد أن [تُطلق هذه المعلومات تصييرًا جديدًا](/learn/render-and-commit)، يمكنك استخدام *مرجع (ref)*.

</Intro>

<YouWillLearn>

- كيف تضيف مرجعًا إلى مكوّنك
- كيف تحدّث قيمة المرجع
- كيف تختلف المراجع عن الحالة (state)
- كيف تستخدم المراجع بأمان

</YouWillLearn>

## إضافة مرجع إلى مكوّنك {/*adding-a-ref-to-your-component*/}

يمكنك إضافة مرجع إلى مكوّنك باستيراد الخطّاف (Hook) `useRef` من React:

```js
import { useRef } from 'react';
```

داخل مكوّنك، استدعِ الخطّاف `useRef` ومرّر القيمة الأولية التي تريد الإشارة إليها وسيطًا وحيدًا. فمثلًا، هذا مرجع إلى القيمة `0`:

```js
const ref = useRef(0);
```

يُرجع `useRef` كائنًا كهذا:

```js
{
  current: 0 // The value you passed to useRef
}
```

<Illustration src="/images/docs/illustrations/i_ref.png" alt="An arrow with 'current' written on it stuffed into a pocket with 'ref' written on it." />

يمكنك الوصول إلى القيمة الحالية لذلك المرجع عبر الخاصية `ref.current`. هذه القيمة قابلة للتعديل عن قصد، أي يمكنك قراءتها والكتابة إليها. وهي أشبه بجيب سري في مكوّنك لا يتتبعه React. (وهذا ما يجعلها "مخرج طوارئ" من تدفق البيانات أحادي الاتجاه في React، وسنتحدث عن ذلك أكثر أدناه!)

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

يشير المرجع هنا إلى رقم، لكن يمكنك، كما في [الحالة](/learn/state-a-components-memory)، أن تشير إلى أي شيء: سلسلة نصية أو كائن أو حتى دالة. وعلى عكس الحالة، المرجع كائن JavaScript عادي له الخاصية `current` التي يمكنك قراءتها وتعديلها.

لاحظ أن **المكوّن لا يُعاد تصييره مع كل زيادة.** فكما في الحالة، يحتفظ React بالمراجع بين عمليات إعادة التصيير. لكن ضبط الحالة يعيد تصيير المكوّن، أما تغيير المرجع فلا!

## مثال: بناء ساعة إيقاف {/*example-building-a-stopwatch*/}

يمكنك الجمع بين المراجع والحالة في مكوّن واحد. فمثلًا، لنبنِ ساعة إيقاف يمكن للمستخدم تشغيلها أو إيقافها بالضغط على زر. ولعرض الوقت الذي مرّ منذ ضغط المستخدم "Start"، ستحتاج إلى تتبّع وقت الضغط على زر Start والوقت الحالي. **تُستخدم هذه المعلومات في التصيير، لذا ستحتفظ بها في الحالة:**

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

وعند الضغط على زر "Stop"، عليك إلغاء الفاصل الزمني (interval) الحالي كي يتوقف عن تحديث متغير الحالة `now`. يمكنك فعل ذلك باستدعاء [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval)، لكن عليك أن تعطيه معرّف الفاصل الذي أرجعه استدعاء `setInterval` سابقًا عندما ضغط المستخدم Start. ولذلك عليك الاحتفاظ بمعرّف الفاصل في مكان ما. **وبما أن معرّف الفاصل لا يُستخدم في التصيير، يمكنك الاحتفاظ به في مرجع:**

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

عندما تُستخدم معلومة في التصيير، احتفظ بها في الحالة. وعندما تكون المعلومة مطلوبة فقط لمعالجات الأحداث (event handlers) ولا يتطلب تغييرها إعادة تصيير، فقد يكون استخدام المرجع أكثر كفاءة.

## الفروق بين المراجع والحالة {/*differences-between-refs-and-state*/}

ربما تظن أن المراجع تبدو أقل "صرامة" من الحالة، فيمكنك مثلًا تعديلها مباشرةً بدلًا من استخدام دالة ضبط الحالة دائمًا. لكن في معظم الحالات ستريد استخدام الحالة. فالمراجع "مخرج طوارئ" لن تحتاج إليه كثيرًا. إليك مقارنة بين الحالة والمراجع:

| المراجع                                                                               | الحالة                                                                                                                    |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| يُرجع `useRef(initialValue)` الكائن `{ current: initialValue }`                       | يُرجع `useState(initialValue)` القيمة الحالية لمتغير الحالة ودالة لضبطها ( `[value, setValue]`) |
| لا يؤدي تغييرها إلى إعادة التصيير.                                                    | يؤدي تغييرها إلى إعادة التصيير.                                                                                           |
| قابلة للتعديل المباشر: يمكنك تعديل قيمة `current` وتحديثها خارج عملية التصيير.         | "غير قابلة للتغيير": يجب استخدام دالة ضبط الحالة لتعديل متغيرات الحالة وإضافة إعادة تصيير إلى قائمة الانتظار.            |
| لا ينبغي أن تقرأ قيمة `current` (أو تكتبها) أثناء التصيير. | يمكنك قراءة الحالة في أي وقت. لكن لكل تصيير [لقطة (snapshot)](/learn/state-as-a-snapshot) خاصة به من الحالة لا تتغير.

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

بما أن قيمة `count` معروضة، فمن المنطقي استخدام قيمة حالة لها. وعندما تُضبط قيمة العدّاد عبر `setCount()`، يعيد React تصيير المكوّن وتتحدث الشاشة لتعكس العدد الجديد.

أما إذا حاولت تنفيذ ذلك بمرجع، فلن يعيد React تصيير المكوّن أبدًا، ولن ترى العدد يتغير! لاحظ كيف أن النقر على هذا الزر **لا يحدّث نصه**:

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

ولهذا تؤدي قراءة `ref.current` أثناء التصيير إلى شيفرة لا يُعتمد عليها. وإذا احتجت إلى ذلك، فاستخدم الحالة بدلًا منها.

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

أثناء التصيير الأول، يُرجع `useRef` الكائن `{ current: initialValue }`. يخزّن React هذا الكائن، لذا سيُرجَع الكائن نفسه في التصيير التالي. لاحظ أن دالة ضبط الحالة غير مستخدمة في هذا المثال. وهي غير ضرورية لأن `useRef` يجب أن يُرجع دائمًا الكائن نفسه!

يوفّر React نسخة مدمجة من `useRef` لأنه شائع الاستخدام عمليًا. لكن يمكنك أن تعدّه متغير حالة عاديًا بلا دالة ضبط. وإذا كنت مطّلعًا على البرمجة كائنية التوجه، فقد تذكّرك المراجع بحقول النسخ (instance fields)، لكن بدلًا من `this.something` تكتب `somethingRef.current`.

</DeepDive>

## متى تستخدم المراجع {/*when-to-use-refs*/}

عادةً ستستخدم المرجع عندما يحتاج مكوّنك إلى "الخروج" من React والتواصل مع واجهات برمجية خارجية، وغالبًا واجهة متصفح لا تؤثر في مظهر المكوّن. وإليك بعضًا من هذه الحالات النادرة:

- تخزين [معرّفات المهلات الزمنية (timeout IDs)](https://developer.mozilla.org/docs/Web/API/setTimeout)
- تخزين [عناصر DOM](https://developer.mozilla.org/docs/Web/API/Element) والتعامل معها، وهو ما نتناوله في [الصفحة التالية](/learn/manipulating-the-dom-with-refs)
- تخزين كائنات أخرى غير ضرورية لحساب JSX.

إذا كان مكوّنك يحتاج إلى تخزين قيمة ما لكنها لا تؤثر في منطق التصيير، فاختر المراجع.

## أفضل الممارسات للمراجع {/*best-practices-for-refs*/}

اتباع هذه المبادئ سيجعل مكوّناتك أكثر قابلية للتنبؤ:

- **عامل المراجع على أنها مخرج طوارئ.** المراجع مفيدة عندما تتعامل مع أنظمة خارجية أو واجهات المتصفح. وإذا كان جزء كبير من منطق تطبيقك وتدفق بياناته يعتمد على المراجع، فربما عليك إعادة التفكير في أسلوبك.
- **لا تقرأ `ref.current` ولا تكتب إليها أثناء التصيير.** إذا كانت معلومة ما مطلوبة أثناء التصيير، فاستخدم [الحالة](/learn/state-a-components-memory) بدلًا منها. وبما أن React لا يعرف متى تتغير `ref.current`، فإن قراءتها أثناء التصيير تجعل سلوك مكوّنك صعب التنبؤ به. (الاستثناء الوحيد هو شيفرة مثل `if (!ref.current) ref.current = new Thing()` التي تضبط المرجع مرة واحدة فقط أثناء التصيير الأول.)

لا تنطبق قيود حالة React على المراجع. فمثلًا، تعمل الحالة مثل [لقطة لكل تصيير](/learn/state-as-a-snapshot) و[لا تتحدث بشكل متزامن.](/learn/queueing-a-series-of-state-updates) لكن عندما تعدّل القيمة الحالية لمرجع مباشرةً، فإنها تتغير فورًا:

```js
ref.current = 5;
console.log(ref.current); // 5
```

وذلك لأن **المرجع نفسه كائن JavaScript عادي،** فيتصرف مثله.

كما لا داعي للقلق بشأن [تجنب التعديل المباشر](/learn/updating-objects-in-state) عند التعامل مع المرجع. فما دام الكائن الذي تعدّله غير مستخدم في التصيير، فلا يهتم React بما تفعله بالمرجع أو بمحتواه.

## المراجع وDOM {/*refs-and-the-dom*/}

يمكنك توجيه المرجع إلى أي قيمة. لكن أشيع استخدام للمرجع هو الوصول إلى عنصر DOM. فمثلًا، هذا مفيد إذا أردت تركيز حقل إدخال برمجيًا. وعندما تمرّر مرجعًا إلى السمة `ref` في JSX، مثل `<div ref={myRef}>`، يضع React عنصر DOM المقابل في `myRef.current`. وبعد إزالة العنصر من DOM، يضبط React قيمة `myRef.current` على `null`. يمكنك قراءة المزيد عن ذلك في [التعامل مع DOM باستخدام المراجع.](/learn/manipulating-the-dom-with-refs)

<Recap>

- المراجع مخرج طوارئ للاحتفاظ بقيم لا تُستخدم في التصيير. لن تحتاج إليها كثيرًا.
- المرجع كائن JavaScript عادي له خاصية واحدة تسمى `current` يمكنك قراءتها أو ضبطها.
- يمكنك أن تطلب من React أن يعطيك مرجعًا باستدعاء الخطّاف `useRef`.
- مثل الحالة، تتيح لك المراجع الاحتفاظ بالمعلومات بين عمليات إعادة تصيير المكوّن.
- وعلى عكس الحالة، لا يؤدي ضبط قيمة `current` في المرجع إلى إطلاق إعادة تصيير.
- لا تقرأ `ref.current` ولا تكتب إليها أثناء التصيير. فهذا يجعل مكوّنك صعب التنبؤ به.

</Recap>



<Challenges>

#### أصلح حقل دردشة معطّلًا {/*fix-a-broken-chat-input*/}

اكتب رسالة ثم انقر "Send". ستلاحظ تأخرًا مدته ثلاث ثوانٍ قبل أن ترى تنبيه "Sent!". وخلال هذا التأخر يظهر زر "Undo". انقر عليه. يُفترض أن يمنع زر "Undo" هذا ظهور رسالة "Sent!"، وهو يفعل ذلك باستدعاء [`clearTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/clearTimeout) على معرّف المهلة المحفوظ أثناء `handleSend`. لكن حتى بعد النقر على "Undo" تظل رسالة "Sent!" تظهر. اعثر على سبب عدم عمله وأصلحه.

<Hint>

المتغيرات العادية مثل `let timeoutID` لا "تبقى" بين عمليات إعادة التصيير لأن كل تصيير يشغّل مكوّنك (ويهيّئ متغيراته) من الصفر. هل ينبغي أن تحتفظ بمعرّف المهلة في مكان آخر؟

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

كلما أُعيد تصيير مكوّنك (كما عند ضبط الحالة)، تُهيَّأ كل المتغيرات المحلية من الصفر. ولهذا لا يمكنك حفظ معرّف المهلة في متغير محلي مثل `timeoutID` ثم توقّع أن "يراه" معالج حدث آخر لاحقًا. بدلًا من ذلك، خزّنه في مرجع، وسيحتفظ به React بين عمليات التصيير.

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


#### أصلح مكوّنًا لا يُعاد تصييره {/*fix-a-component-failing-to-re-render*/}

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

في هذا المثال، تُستخدم القيمة الحالية لمرجع في حساب ناتج التصيير: `{isOnRef.current ? 'On' : 'Off'}`. وهذه علامة على أن هذه المعلومة ينبغي ألا تكون في مرجع، بل في الحالة. ولإصلاحه، أزل المرجع واستخدم الحالة بدلًا منه:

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

#### أصلح تأجيل التنفيذ (debouncing) {/*fix-debouncing*/}

في هذا المثال، كل معالجات نقر الأزرار ["مؤجَّلة (debounced)".](https://kettanaito.com/blog/debounce-vs-throttle) لترى معنى ذلك، اضغط أحد الأزرار. لاحظ ظهور الرسالة بعد ثانية. وإذا ضغطت الزر أثناء انتظار الرسالة، فسيُعاد ضبط المؤقت. لذا إذا واصلت النقر على الزر نفسه بسرعة مرات كثيرة، فلن تظهر الرسالة إلا *بعد* ثانية من توقفك عن النقر. يتيح لك تأجيل التنفيذ (debouncing) تأخير إجراء ما حتى "يتوقف المستخدم عن فعل أشياء".

يعمل هذا المثال، لكن ليس تمامًا كما هو مقصود. فالأزرار ليست مستقلة. ولترى المشكلة، انقر أحد الأزرار ثم انقر فورًا زرًا آخر. ستتوقع أن ترى بعد التأخير رسالتي الزرين، لكن تظهر رسالة الزر الأخير فقط. وتضيع رسالة الزر الأول.

لماذا تتداخل الأزرار مع بعضها؟ اعثر على المشكلة وأصلحها.

<Hint>

متغير معرّف آخر مهلة مشترك بين كل مكوّنات `DebouncedButton`. ولهذا يؤدي النقر على زر إلى إعادة ضبط مهلة زر آخر. هل يمكنك تخزين معرّف مهلة منفصل لكل زر؟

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

المتغير مثل `timeoutID` مشترك بين كل المكوّنات. ولهذا يؤدي النقر على الزر الثاني إلى إعادة ضبط المهلة المعلّقة للزر الأول. ولإصلاح ذلك، يمكنك الاحتفاظ بالمهلة في مرجع. سيحصل كل زر على مرجعه الخاص، فلا يتعارضان. لاحظ كيف أن النقر على زرين بسرعة سيعرض الرسالتين.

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

في هذا المثال، بعد الضغط على "Send" يوجد تأخر قصير قبل عرض الرسالة. اكتب "hello" واضغط Send، ثم عدّل حقل الإدخال بسرعة مرة أخرى. رغم تعديلاتك، سيظل التنبيه يعرض "hello" (وهي قيمة الحالة [وقت](/learn/state-as-a-snapshot#state-over-time) النقر على الزر).

عادةً يكون هذا السلوك هو المطلوب في التطبيق. لكن قد تكون هناك حالات نادرة تريد فيها أن تقرأ شيفرة غير متزامنة *أحدث* نسخة من حالة ما. هل يمكنك التفكير في طريقة تجعل التنبيه يعرض نص الإدخال *الحالي* بدلًا مما كان عليه وقت النقر؟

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

تعمل الحالة [مثل لقطة](/learn/state-as-a-snapshot)، فلا يمكنك قراءة أحدث حالة من عملية غير متزامنة مثل المهلة الزمنية. لكن يمكنك الاحتفاظ بأحدث نص إدخال في مرجع. المرجع قابل للتعديل، فيمكنك قراءة الخاصية `current` في أي وقت. وبما أن النص الحالي يُستخدم أيضًا في التصيير في هذا المثال، فستحتاج إلى *كلٍّ من* متغير حالة (للتصيير) *و*مرجع (لقراءته داخل المهلة). وعليك تحديث القيمة الحالية للمرجع يدويًا.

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
