---
title: وضع سلسلة من تحديثات الحالة في قائمة الانتظار
---

<Intro>

يؤدي ضبط متغير حالة (state) إلى وضع تصيير جديد في قائمة الانتظار. لكنك قد ترغب أحيانًا في تنفيذ عدة عمليات على القيمة قبل وضع التصيير التالي في قائمة الانتظار. ولتحقيق ذلك، من المفيد أن تفهم كيف يجمّع React تحديثات الحالة (batching).

</Intro>

<YouWillLearn>

* ما المقصود بـ«التجميع» (batching) وكيف يستخدمه React لمعالجة عدة تحديثات للحالة
* كيف تطبّق عدة تحديثات على متغير الحالة نفسه على التوالي

</YouWillLearn>

## يجمّع React تحديثات الحالة {/*react-batches-state-updates*/}

قد تتوقع أن الضغط على الزر «+3» سيزيد العدّاد ثلاث مرات لأنه يستدعي `setNumber(number + 1)` ثلاث مرات:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 1);
        setNumber(number + 1);
        setNumber(number + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

لكن كما قد تتذكر من القسم السابق، فإن [قيم الحالة في كل تصيير ثابتة](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time)، لذا فإن قيمة `number` داخل معالج الحدث في التصيير الأول تكون دائمًا `0`، مهما كان عدد مرات استدعاء `setNumber(1)`:

```js
setNumber(0 + 1);
setNumber(0 + 1);
setNumber(0 + 1);
```

لكن هناك عاملًا آخر يؤثر هنا. **ينتظر React حتى تُنفَّذ الشيفرة *كلها* في معالجات الأحداث قبل أن يعالج تحديثات الحالة.** ولهذا لا تحدث إعادة التصيير إلا *بعد* جميع استدعاءات `setNumber()` هذه.

قد يذكّرك هذا بنادل يأخذ الطلب في المطعم. فالنادل لا يركض إلى المطبخ بمجرد أن تذكر طبقك الأول! بل يتركك تنهي طلبك، ويسمح لك بتعديله، بل ويأخذ طلبات الآخرين على الطاولة أيضًا.

<Illustration src="/images/docs/illustrations/i_react-batching.png"  alt="مؤشر أنيق في مطعم يقدّم طلبًا عدة مرات مع React الذي يؤدي دور النادل. بعد أن يستدعي المؤشر setState() عدة مرات، يدوّن النادل آخر طلب قدّمه على أنه طلبه النهائي." />

يتيح لك هذا تحديث عدة متغيرات حالة، حتى من عدة مكوّنات، دون إطلاق عدد كبير جدًا من [عمليات إعادة التصيير.](/learn/render-and-commit#re-renders-when-state-updates) لكنه يعني أيضًا أن واجهة المستخدم لن تتحدث إلا _بعد_ انتهاء معالج الحدث وأي شيفرة فيه. يجعل هذا السلوك، المعروف أيضًا بـ**التجميع (batching)**، تطبيق React أسرع بكثير. كما يجنّبك التعامل مع تصييرات «نصف مكتملة» مربكة لم تُحدَّث فيها سوى بعض المتغيرات.

**لا يجمّع React التحديثات عبر *عدة* أحداث مقصودة مثل النقرات**، إذ تُعالج كل نقرة على حدة. وكن مطمئنًا أن React لا يجمّع إلا عندما يكون ذلك آمنًا في العموم. وهذا يضمن مثلًا أنه إذا عطّلت النقرة الأولى على الزر نموذجًا، فلن تُرسله النقرة الثانية مرة أخرى.

## تحديث الحالة نفسها عدة مرات قبل التصيير التالي {/*updating-the-same-state-multiple-times-before-the-next-render*/}

هذه حالة استخدام غير شائعة، لكن إذا أردت تحديث متغير الحالة نفسه عدة مرات قبل التصيير التالي، فبدلًا من تمرير *قيمة الحالة التالية* مثل `setNumber(number + 1)`، يمكنك تمرير *دالة* تحسب الحالة التالية بناءً على الحالة السابقة في قائمة الانتظار، مثل `setNumber(n => n + 1)`. وهي طريقة لإخبار React بأن «يفعل شيئًا بقيمة الحالة» بدلًا من مجرد استبدالها.

جرّب زيادة العدّاد الآن:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(n => n + 1);
        setNumber(n => n + 1);
        setNumber(n => n + 1);
      }}>+3</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

هنا تُسمى `n => n + 1` **دالة التحديث (updater function).** وعندما تمررها إلى دالة ضبط الحالة:

1. يضع React هذه الدالة في قائمة الانتظار لتُعالج بعد تنفيذ بقية الشيفرة في معالج الحدث.
2. أثناء التصيير التالي، يمرّ React على قائمة الانتظار ويعطيك الحالة النهائية المحدَّثة.

```js
setNumber(n => n + 1);
setNumber(n => n + 1);
setNumber(n => n + 1);
```

إليك كيف يتعامل React مع هذه الأسطر أثناء تنفيذ معالج الحدث:

1. `setNumber(n => n + 1)`: الصيغة `n => n + 1` دالة. يضيفها React إلى قائمة الانتظار.
1. `setNumber(n => n + 1)`: الصيغة `n => n + 1` دالة. يضيفها React إلى قائمة الانتظار.
1. `setNumber(n => n + 1)`: الصيغة `n => n + 1` دالة. يضيفها React إلى قائمة الانتظار.

عندما تستدعي `useState` أثناء التصيير التالي، يمرّ React على قائمة الانتظار. كانت حالة `number` السابقة `0`، فيمررها React إلى أول دالة تحديث على أنها الوسيط `n`. ثم يأخذ React القيمة المُرجعة من دالة التحديث السابقة ويمررها إلى الدالة التالية على أنها `n`، وهكذا:

|  التحديث في قائمة الانتظار | `n` | القيمة المُرجعة |
|--------------|---------|-----|
| `n => n + 1` | `0` | `0 + 1 = 1` |
| `n => n + 1` | `1` | `1 + 1 = 2` |
| `n => n + 1` | `2` | `2 + 1 = 3` |

يخزّن React القيمة `3` على أنها النتيجة النهائية ويُرجعها من `useState`.

ولهذا يزيد الضغط على «+3» في المثال أعلاه القيمة بمقدار 3 بشكل صحيح.
### ماذا يحدث إذا حدّثت الحالة بعد استبدالها {/*what-happens-if-you-update-state-after-replacing-it*/}

ماذا عن معالج الحدث هذا؟ ما قيمة `number` برأيك في التصيير التالي؟

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
}}>
```

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

إليك ما يطلب معالج الحدث هذا من React فعله:

1. `setNumber(number + 5)`: قيمة `number` هي `0`، فتصبح `setNumber(0 + 5)`. يضيف React *«استبدل بالقيمة `5`»* إلى قائمة الانتظار.
2. `setNumber(n => n + 1)`: الصيغة `n => n + 1` دالة تحديث. يضيف React *هذه الدالة* إلى قائمة الانتظار.

أثناء التصيير التالي، يمرّ React على قائمة انتظار الحالة:

|   التحديث في قائمة الانتظار       | `n` | القيمة المُرجعة |
|--------------|---------|-----|
| «استبدل بالقيمة `5`» | `0` (غير مستخدمة) | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |

يخزّن React القيمة `6` على أنها النتيجة النهائية ويُرجعها من `useState`.

<Note>

ربما لاحظت أن `setState(5)` تعمل فعليًا مثل `setState(n => 5)`، لكن `n` غير مستخدمة!

</Note>

### ماذا يحدث إذا استبدلت الحالة بعد تحديثها {/*what-happens-if-you-replace-state-after-updating-it*/}

لنجرّب مثالًا آخر. ما قيمة `number` برأيك في التصيير التالي؟

```js
<button onClick={() => {
  setNumber(number + 5);
  setNumber(n => n + 1);
  setNumber(42);
}}>
```

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setNumber(n => n + 1);
        setNumber(42);
      }}>Increase the number</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

إليك كيف يتعامل React مع هذه الأسطر أثناء تنفيذ معالج الحدث هذا:

1. `setNumber(number + 5)`: قيمة `number` هي `0`، فتصبح `setNumber(0 + 5)`. يضيف React *«استبدل بالقيمة `5`»* إلى قائمة الانتظار.
2. `setNumber(n => n + 1)`: الصيغة `n => n + 1` دالة تحديث. يضيف React *هذه الدالة* إلى قائمة الانتظار.
3. `setNumber(42)`: يضيف React *«استبدل بالقيمة `42`»* إلى قائمة الانتظار.

أثناء التصيير التالي، يمرّ React على قائمة انتظار الحالة:

|   التحديث في قائمة الانتظار       | `n` | القيمة المُرجعة |
|--------------|---------|-----|
| «استبدل بالقيمة `5`» | `0` (غير مستخدمة) | `5` |
| `n => n + 1` | `5` | `5 + 1 = 6` |
| «استبدل بالقيمة `42`» | `6` (غير مستخدمة) | `42` |

ثم يخزّن React القيمة `42` على أنها النتيجة النهائية ويُرجعها من `useState`.

وخلاصة القول، إليك كيف يمكنك التفكير فيما تمرره إلى دالة ضبط الحالة `setNumber`:

* **دالة تحديث** (مثل `n => n + 1`) تُضاف إلى قائمة الانتظار.
* **أي قيمة أخرى** (مثل الرقم `5`) تضيف «استبدل بالقيمة `5`» إلى قائمة الانتظار، متجاهلةً ما هو موجود فيها أصلًا.

بعد انتهاء معالج الحدث، سيطلق React إعادة تصيير. وأثناء إعادة التصيير، سيعالج React قائمة الانتظار. تُنفَّذ دوال التحديث أثناء التصيير، لذا **يجب أن تكون دوال التحديث [نقية](/learn/keeping-components-pure)** وأن *تُرجع* النتيجة فقط. لا تحاول ضبط الحالة من داخلها ولا تنفيذ أي آثار جانبية أخرى. في الوضع الصارم (Strict Mode)، سينفّذ React كل دالة تحديث مرتين (مع تجاهل النتيجة الثانية) لمساعدتك على اكتشاف الأخطاء.

### أعراف التسمية {/*naming-conventions*/}

من الشائع تسمية وسيط دالة التحديث بالأحرف الأولى من متغير الحالة المقابل:

```js
setEnabled(e => !e);
setLastName(ln => ln.reverse());
setFriendCount(fc => fc * 2);
```

وإذا كنت تفضّل شيفرة أكثر إسهابًا، فهناك عرف شائع آخر هو تكرار اسم متغير الحالة كاملًا، مثل `setEnabled(enabled => !enabled)`، أو استخدام بادئة مثل `setEnabled(prevEnabled => !prevEnabled)`.

<Recap>

* ضبط الحالة لا يغيّر المتغير في التصيير الحالي، لكنه يطلب تصييرًا جديدًا.
* يعالج React تحديثات الحالة بعد انتهاء تشغيل معالجات الأحداث. ويسمى هذا التجميع (batching).
* لتحديث حالة ما عدة مرات في حدث واحد، يمكنك استخدام دالة التحديث `setNumber(n => n + 1)`.

</Recap>



<Challenges>

#### أصلح عدّاد الطلبات {/*fix-a-request-counter*/}

تعمل على تطبيق سوق للأعمال الفنية يتيح للمستخدم إرسال عدة طلبات لشراء عمل فني في وقت واحد. في كل مرة يضغط المستخدم على زر «Buy»، يجب أن يزيد عدّاد «Pending» بمقدار واحد. وبعد ثلاث ثوانٍ، يجب أن ينقص عدّاد «Pending» ويزيد عدّاد «Completed».

لكن عدّاد «Pending» لا يتصرف كما هو مقصود. عند الضغط على «Buy» ينقص إلى `-1` (وهذا لا ينبغي أن يكون ممكنًا!). وإذا نقرت مرتين بسرعة، يبدو أن العدّادين يتصرفان بشكل غير متوقع.

لماذا يحدث هذا؟ أصلح العدّادين.

<Sandpack>

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(pending + 1);
    await delay(3000);
    setPending(pending - 1);
    setCompleted(completed + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

</Sandpack>

<Solution>

داخل معالج الحدث `handleClick`، تقابل قيمتا `pending` و`completed` ما كانتا عليه وقت حدث النقر. في التصيير الأول كانت `pending` تساوي `0`، فتصبح `setPending(pending - 1)` هي `setPending(-1)`، وهذا خطأ. ولأنك تريد *زيادة* العدّادين أو *إنقاصهما* بدلًا من ضبطهما على قيمة محددة تُحسب أثناء النقر، يمكنك بدلًا من ذلك تمرير دوال التحديث:

<Sandpack>

```js
import { useState } from 'react';

export default function RequestTracker() {
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);

  async function handleClick() {
    setPending(p => p + 1);
    await delay(3000);
    setPending(p => p - 1);
    setCompleted(c => c + 1);
  }

  return (
    <>
      <h3>
        Pending: {pending}
      </h3>
      <h3>
        Completed: {completed}
      </h3>
      <button onClick={handleClick}>
        Buy
      </button>
    </>
  );
}

function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}
```

</Sandpack>

يضمن هذا أنك عندما تزيد عدّادًا أو تنقصه، تفعل ذلك بالنسبة إلى حالته *الأحدث* وليس ما كانت عليه الحالة وقت النقر.

</Solution>

#### نفّذ قائمة انتظار الحالة بنفسك {/*implement-the-state-queue-yourself*/}

في هذا التحدي، ستعيد تنفيذ جزء صغير من React من الصفر! الأمر ليس صعبًا كما يبدو.

مرّر عبر معاينة بيئة التجربة. لاحظ أنها تعرض **أربع حالات اختبار.** وهي تقابل الأمثلة التي رأيتها سابقًا في هذه الصفحة. مهمتك هي تنفيذ الدالة `getFinalState` بحيث تُرجع النتيجة الصحيحة لكل حالة منها. إذا نفّذتها بشكل صحيح، فيجب أن تنجح الاختبارات الأربعة جميعها.

ستتلقى وسيطين: `baseState` هي الحالة الأولية (مثل `0`)، و`queue` مصفوفة تحتوي مزيجًا من الأرقام (مثل `5`) ودوال التحديث (مثل `n => n + 1`) بالترتيب الذي أُضيفت به.

مهمتك أن تُرجع الحالة النهائية، تمامًا كما تُظهر الجداول في هذه الصفحة!

<Hint>

إذا شعرت أنك عالق، فابدأ بهيكل الشيفرة هذا:

```js
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // TODO: apply the updater function
    } else {
      // TODO: replace the state
    }
  }

  return finalState;
}
```

أكمل الأسطر الناقصة!

</Hint>

<Sandpack>

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  // TODO: do something with the queue...

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

</Sandpack>

<Solution>

هذه هي الخوارزمية الدقيقة الموصوفة في هذه الصفحة والتي يستخدمها React لحساب الحالة النهائية:

<Sandpack>

```js src/processQueue.js active
export function getFinalState(baseState, queue) {
  let finalState = baseState;

  for (let update of queue) {
    if (typeof update === 'function') {
      // Apply the updater function.
      finalState = update(finalState);
    } else {
      // Replace the next state.
      finalState = update;
    }
  }

  return finalState;
}
```

```js src/App.js
import { getFinalState } from './processQueue.js';

function increment(n) {
  return n + 1;
}
increment.toString = () => 'n => n+1';

export default function App() {
  return (
    <>
      <TestCase
        baseState={0}
        queue={[1, 1, 1]}
        expected={1}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          increment,
          increment,
          increment
        ]}
        expected={3}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
        ]}
        expected={6}
      />
      <hr />
      <TestCase
        baseState={0}
        queue={[
          5,
          increment,
          42,
        ]}
        expected={42}
      />
    </>
  );
}

function TestCase({
  baseState,
  queue,
  expected
}) {
  const actual = getFinalState(baseState, queue);
  return (
    <>
      <p>Base state: <b>{baseState}</b></p>
      <p>Queue: <b>[{queue.join(', ')}]</b></p>
      <p>Expected result: <b>{expected}</b></p>
      <p style={{
        color: actual === expected ?
          'green' :
          'red'
      }}>
        Your result: <b>{actual}</b>
        {' '}
        ({actual === expected ?
          'correct' :
          'wrong'
        })
      </p>
    </>
  );
}
```

</Sandpack>

الآن أصبحت تعرف كيف يعمل هذا الجزء من React!

</Solution>

</Challenges>
