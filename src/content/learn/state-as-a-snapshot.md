---
title: الحالة كلقطة
---

<Intro>

قد تبدو متغيرات الحالة (state variable) مثل متغيرات JavaScript العادية التي يمكنك قراءتها والكتابة إليها. لكن الحالة تتصرف أقرب إلى لقطة (snapshot). فضبطها لا يغيّر متغير الحالة الذي بين يديك بالفعل، بل يؤدي إلى re-render.

</Intro>

<YouWillLearn>

* كيف يطلق ضبط الحالة الـ re-renders
* متى تُحدَّث الحالة وكيف
* لماذا لا تُحدَّث الحالة فورًا بعد ضبطها
* كيف تصل معالجات الأحداث (event handler) إلى "لقطة" من الحالة

</YouWillLearn>

## ضبط الحالة يؤدي إلى الـ renders {/*setting-state-triggers-renders*/}

قد تتصور أن واجهة المستخدم تتغير مباشرةً استجابةً لحدث (event) المستخدم، مثل النقر. لكن الأمر في React يختلف قليلًا عن هذا التصور الذهني. رأيت في الصفحة السابقة أن [ضبط الحالة (state) يطلب re-render](/learn/render-and-commit#step-1-trigger-a-render) من React. هذا يعني أنه لكي تستجيب الواجهة للحدث، عليك *تحديث الحالة*.

في هذا المثال، عندما تضغط "send"، يطلب `setIsSent(true)` من React عمل re-render للواجهة:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [isSent, setIsSent] = useState(false);
  const [message, setMessage] = useState('Hi!');
  if (isSent) {
    return <h1>Your message is on its way!</h1>
  }
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      setIsSent(true);
      sendMessage(message);
    }}>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}

function sendMessage(message) {
  // ...
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

هذا ما يحدث عند النقر على الزر:

1. يُنفَّذ معالج الحدث (event handler) `onSubmit`.
2. يضبط `setIsSent(true)` القيمة `isSent` على `true` ويضيف render جديدًا إلى قائمة الانتظار (queue).
3. يعمل React re-render للـ component وفق القيمة الجديدة لـ `isSent`.

لنلقِ نظرة أقرب على العلاقة بين الحالة والـ render.

## الـ render يلتقط لقطة في لحظة زمنية {/*rendering-takes-a-snapshot-in-time*/}

["الـ render"](/learn/render-and-commit#step-2-react-renders-your-components) يعني أن React يستدعي الـ component، وهو دالة (function). وشيفرة JSX التي تُرجعها هذه الدالة أشبه بلقطة (snapshot) للواجهة في لحظة زمنية. فالـ props فيها ومعالجات الأحداث (event handler) والمتغيرات المحلية (variable) كلها حُسبت **باستخدام حالتها (state) وقت الـ render.**

وعلى خلاف الصورة الفوتوغرافية أو إطار الفيلم، فإن "لقطة" الواجهة التي تُرجعها تفاعلية. فهي تتضمن منطقًا مثل معالجات الأحداث التي تحدد ما يحدث استجابةً للمدخلات. يحدّث React الشاشة لتطابق هذه اللقطة ويربط معالجات الأحداث. ونتيجةً لذلك، سيؤدي الضغط على زر إلى تشغيل معالج النقر من شيفرة JSX لديك.

عندما يعمل React re-render لـ component:

1. يستدعي React دالتك مرة أخرى.
2. تُرجع دالتك لقطة JSX جديدة.
3. ثم يحدّث React الشاشة لتطابق اللقطة التي أرجعتها دالتك.

<IllustrationBlock sequential>
    <Illustration caption="React ينفّذ الدالة" src="/images/docs/illustrations/i_render1.png" />
    <Illustration caption="حساب اللقطة" src="/images/docs/illustrations/i_render2.png" />
    <Illustration caption="تحديث شجرة (tree) DOM" src="/images/docs/illustrations/i_render3.png" />
</IllustrationBlock>

الحالة هي ذاكرة الـ component، وهي ليست كمتغير عادي يختفي بعد انتهاء دالتك. فالحالة "تعيش" فعليًا داخل React نفسه، كأنها على رف، خارج دالتك. وعندما يستدعي React الـ component، فإنه يعطيك لقطة من الحالة لهذا الـ render تحديدًا. ويُرجع الـ component لقطة من الواجهة، في شيفرة JSX الخاصة به، بمجموعة جديدة من الـ props ومعالجات الأحداث، وكلها حُسبت **باستخدام قيم الحالة من ذلك الـ render!**

<IllustrationBlock sequential>
  <Illustration caption="تطلب من React تحديث الحالة" src="/images/docs/illustrations/i_state-snapshot1.png" />
  <Illustration caption="React يحدّث قيمة الحالة" src="/images/docs/illustrations/i_state-snapshot2.png" />
  <Illustration caption="React يمرّر لقطة من قيمة الحالة إلى الـ component" src="/images/docs/illustrations/i_state-snapshot3.png" />
</IllustrationBlock>

إليك تجربة صغيرة توضح كيف يعمل ذلك. في هذا المثال، قد تتوقع أن النقر على الزر "+3" سيزيد العدّاد ثلاث مرات لأنه يستدعي `setNumber(number + 1)` ثلاث مرات.

شاهد ما يحدث عند النقر على الزر "+3":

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

لاحظ أن `number` يزداد مرة واحدة فقط عند كل نقرة!

**ضبط الحالة يغيّرها في الـ render *التالي* فقط.** في الـ render الأول، كانت قيمة `number` تساوي `0`. ولهذا، في معالج `onClick` الخاص *بذلك الـ render*، تظل قيمة `number` تساوي `0` حتى بعد استدعاء `setNumber(number + 1)`:

```js
<button onClick={() => {
  setNumber(number + 1);
  setNumber(number + 1);
  setNumber(number + 1);
}}>+3</button>
```

إليك ما يطلبه معالج النقر لهذا الزر من React:

1. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في الـ render التالي.
2. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في الـ render التالي.
3. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في الـ render التالي.

رغم أنك استدعيت `setNumber(number + 1)` ثلاث مرات، فإن `number` في معالج الحدث *لهذا الـ render* تساوي دائمًا `0`، فتضبط الحالة على `1` ثلاث مرات. ولهذا، بعد انتهاء معالج الحدث، يعمل React re-render للـ component بقيمة `number` تساوي `1` وليس `3`.

يمكنك أيضًا تصوّر ذلك بأن تستبدل في ذهنك متغيرات الحالة (state variable) بقيمها في شيفرتك. بما أن متغير الحالة `number` يساوي `0` في *هذا الـ render*، يبدو معالج الحدث الخاص به هكذا:

```js
<button onClick={() => {
  setNumber(0 + 1);
  setNumber(0 + 1);
  setNumber(0 + 1);
}}>+3</button>
```

وفي الـ render التالي، تكون `number` تساوي `1`، فيبدو معالج النقر *لذلك الـ render* هكذا:

```js
<button onClick={() => {
  setNumber(1 + 1);
  setNumber(1 + 1);
  setNumber(1 + 1);
}}>+3</button>
```

ولهذا فإن النقر على الزر مرة أخرى سيضبط العدّاد على `2`، ثم على `3` عند النقرة التالية، وهكذا.

## الحالة عبر الزمن {/*state-over-time*/}

حسنًا، كان ذلك ممتعًا. حاول أن تخمّن ماذا سيعرض التنبيه عند النقر على هذا الزر:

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
        alert(number);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

إذا استخدمت طريقة الاستبدال السابقة، يمكنك أن تخمّن أن التنبيه يعرض "0":

```js
setNumber(0 + 5);
alert(0);
```

لكن ماذا لو وضعت مؤقتًا على التنبيه بحيث لا يعمل إلا _بعد_ أن يعمل React re-render للـ component؟ هل سيعرض "0" أم "5"؟ خمّن!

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
        setTimeout(() => {
          alert(number);
        }, 3000);
      }}>+5</button>
    </>
  )
}
```

```css
button { display: inline-block; margin: 10px; font-size: 20px; }
h1 { display: inline-block; margin: 10px; width: 30px; text-align: center; }
```

</Sandpack>

هل فاجأتك النتيجة؟ إذا استخدمت طريقة الاستبدال، يمكنك أن ترى "لقطة" (snapshot) الحالة (state) التي مُرّرت إلى التنبيه.

```js
setNumber(0 + 5);
setTimeout(() => {
  alert(0);
}, 3000);
```

قد تكون الحالة المخزّنة في React قد تغيرت بحلول وقت تشغيل التنبيه، لكنه جُدول باستخدام لقطة من الحالة وقت تفاعل المستخدم معه!

**قيمة متغير الحالة (state variable) لا تتغير أبدًا داخل الـ render الواحد،** حتى لو كانت شيفرة معالج الحدث (event handler) غير متزامنة (asynchronous). داخل `onClick` *الخاص بذلك الـ render*، تظل قيمة `number` تساوي `0` حتى بعد استدعاء `setNumber(number + 5)`. فقد "ثبتت" قيمتها عندما "التقط" React "لقطة" الواجهة باستدعاء الـ component.

إليك مثالًا يوضح كيف يجعل ذلك معالجات أحداثك أقل عرضة لأخطاء التوقيت. في ما يلي نموذج يرسل رسالة بعد تأخير خمس ثوانٍ. تخيّل هذا السيناريو:

1. تضغط زر "Send" فترسل "Hello" إلى Alice.
2. قبل انتهاء التأخير البالغ خمس ثوانٍ، تغيّر قيمة حقل "To" إلى "Bob".

ماذا تتوقع أن يعرضه `alert`؟ هل سيعرض "You said Hello to Alice"؟ أم سيعرض "You said Hello to Bob"؟ خمّن بناءً على ما تعرفه، ثم جرّب:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [to, setTo] = useState('Alice');
  const [message, setMessage] = useState('Hello');

  function handleSubmit(e) {
    e.preventDefault();
    setTimeout(() => {
      alert(`You said ${message} to ${to}`);
    }, 5000);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        To:{' '}
        <select
          value={to}
          onChange={e => setTo(e.target.value)}>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
      </label>
      <textarea
        placeholder="Message"
        value={message}
        onChange={e => setMessage(e.target.value)}
      />
      <button type="submit">Send</button>
    </form>
  );
}
```

```css
label, textarea { margin-bottom: 10px; display: block; }
```

</Sandpack>

**يُبقي React قيم الحالة "ثابتة" داخل معالجات أحداث الـ render الواحد.** فلا داعي للقلق من أن الحالة قد تغيرت أثناء تشغيل الشيفرة.

لكن ماذا لو أردت قراءة أحدث حالة قبل الـ re-render؟ ستحتاج حينها إلى [الـ updater function الخاص بالحالة](/learn/queueing-a-series-of-state-updates)، وهي موضوع الصفحة التالية!

<Recap>

* ضبط الحالة يطلب render جديدًا.
* يخزّن React الحالة خارج الـ component، كأنها على رف.
* عندما تستدعي `useState`، يعطيك React لقطة من الحالة *لذلك الـ render*.
* المتغيرات ومعالجات الأحداث لا "تنجو" من الـ re-renders. لكل render معالجات أحداثه الخاصة.
* كل render (والدوال (function) داخله) "يرى" دائمًا لقطة الحالة التي أعطاها React *لذلك* الـ render.
* يمكنك أن تستبدل الحالة ذهنيًا في معالجات الأحداث، تمامًا كما تفكر في JSX الناتج عن الـ render.
* معالجات الأحداث المنشأة في الماضي تحمل قيم الحالة من الـ render الذي أُنشئت فيه.

</Recap>



<Challenges>

#### نفّذ إشارة مرور {/*implement-a-traffic-light*/}

إليك component لإشارة عبور مشاة تتبدل عند الضغط على الزر:

<Sandpack>

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

</Sandpack>

أضف `alert` إلى معالج النقر (click handler). عندما تكون الإشارة خضراء وتعرض "Walk"، يجب أن تعرض رسالة النقر على الزر "Stop is next". وعندما تكون حمراء وتعرض "Stop"، يجب أن تعرض الرسالة "Walk is next".

هل يُحدث فرقًا أن تضع `alert` قبل استدعاء `setWalk` أو بعده؟

<Solution>

يجب أن يبدو `alert` لديك هكذا:

<Sandpack>

```js
import { useState } from 'react';

export default function TrafficLight() {
  const [walk, setWalk] = useState(true);

  function handleClick() {
    setWalk(!walk);
    alert(walk ? 'Stop is next' : 'Walk is next');
  }

  return (
    <>
      <button onClick={handleClick}>
        Change to {walk ? 'Stop' : 'Walk'}
      </button>
      <h1 style={{
        color: walk ? 'darkgreen' : 'darkred'
      }}>
        {walk ? 'Walk' : 'Stop'}
      </h1>
    </>
  );
}
```

```css
h1 { margin-top: 20px; }
```

</Sandpack>

لا فرق بين وضعه قبل استدعاء `setWalk` أو بعده. فقيمة `walk` في ذلك الـ render ثابتة. واستدعاء `setWalk` سيغيّرها في الـ render *التالي* فقط، ولن يؤثر في معالج الحدث (event handler) من الـ render السابق.

قد يبدو هذا السطر مخالفًا للبديهة في البداية:

```js
alert(walk ? 'Stop is next' : 'Walk is next');
```

لكنه منطقي إذا قرأته هكذا: "إذا كانت إشارة المرور تعرض 'Walk now'، فيجب أن تقول الرسالة 'Stop is next'." فالمتغير (variable) `walk` داخل معالج الحدث يطابق قيمة `walk` في ذلك الـ render ولا يتغير.

يمكنك التحقق من صحة ذلك بتطبيق طريقة الاستبدال. عندما تكون `walk` تساوي `true`، تحصل على:

```js
<button onClick={() => {
  setWalk(false);
  alert('Stop is next');
}}>
  Change to Stop
</button>
<h1 style={{color: 'darkgreen'}}>
  Walk
</h1>
```

لذا فإن النقر على "Change to Stop" يضيف إلى قائمة الانتظار (queue) render تكون فيه `walk` مضبوطة على `false`، ويعرض التنبيه "Stop is next".

</Solution>

</Challenges>
