---
title: الحالة كلقطة
---

<Intro>

قد تبدو متغيرات الحالة (state) مثل متغيرات JavaScript العادية التي يمكنك قراءتها والكتابة إليها. لكن الحالة تتصرف أقرب إلى لقطة (snapshot). فضبطها لا يغيّر متغير الحالة الذي بين يديك بالفعل، بل يطلق إعادة تصيير.

</Intro>

<YouWillLearn>

* كيف يطلق ضبط الحالة عمليات إعادة التصيير
* متى تُحدَّث الحالة وكيف
* لماذا لا تُحدَّث الحالة فورًا بعد ضبطها
* كيف تصل معالجات الأحداث إلى "لقطة" من الحالة

</YouWillLearn>

## ضبط الحالة يطلق التصيير {/*setting-state-triggers-renders*/}

قد تتصور أن واجهة المستخدم تتغير مباشرةً استجابةً لحدث المستخدم، مثل النقر. لكن الأمر في React يختلف قليلًا عن هذا التصور الذهني. رأيت في الصفحة السابقة أن [ضبط الحالة يطلب إعادة تصيير](/learn/render-and-commit#step-1-trigger-a-render) من React. هذا يعني أنه لكي تستجيب الواجهة للحدث، عليك *تحديث الحالة*.

في هذا المثال، عندما تضغط "send"، يطلب `setIsSent(true)` من React إعادة تصيير الواجهة:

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

1. يُنفَّذ معالج الحدث `onSubmit`.
2. يضبط `setIsSent(true)` القيمة `isSent` على `true` ويضيف تصييرًا جديدًا إلى قائمة الانتظار.
3. يعيد React تصيير المكوّن وفق القيمة الجديدة لـ `isSent`.

لنلقِ نظرة أقرب على العلاقة بين الحالة والتصيير.

## التصيير يلتقط لقطة في لحظة زمنية {/*rendering-takes-a-snapshot-in-time*/}

["التصيير"](/learn/render-and-commit#step-2-react-renders-your-components) يعني أن React يستدعي مكوّنك، وهو دالة. وشيفرة JSX التي تُرجعها هذه الدالة أشبه بلقطة للواجهة في لحظة زمنية. فخصائصها (props) ومعالجات أحداثها ومتغيراتها المحلية كلها حُسبت **باستخدام حالتها وقت التصيير.**

وعلى خلاف الصورة الفوتوغرافية أو إطار الفيلم، فإن "لقطة" الواجهة التي تُرجعها تفاعلية. فهي تتضمن منطقًا مثل معالجات الأحداث التي تحدد ما يحدث استجابةً للمدخلات. يحدّث React الشاشة لتطابق هذه اللقطة ويربط معالجات الأحداث. ونتيجةً لذلك، سيؤدي الضغط على زر إلى تشغيل معالج النقر من شيفرة JSX لديك.

عندما يعيد React تصيير مكوّن:

1. يستدعي React دالتك مرة أخرى.
2. تُرجع دالتك لقطة JSX جديدة.
3. ثم يحدّث React الشاشة لتطابق اللقطة التي أرجعتها دالتك.

<IllustrationBlock sequential>
    <Illustration caption="React ينفّذ الدالة" src="/images/docs/illustrations/i_render1.png" />
    <Illustration caption="حساب اللقطة" src="/images/docs/illustrations/i_render2.png" />
    <Illustration caption="تحديث شجرة DOM" src="/images/docs/illustrations/i_render3.png" />
</IllustrationBlock>

الحالة هي ذاكرة المكوّن، وهي ليست كمتغير عادي يختفي بعد انتهاء دالتك. فالحالة "تعيش" فعليًا داخل React نفسه، كأنها على رف، خارج دالتك. وعندما يستدعي React مكوّنك، فإنه يعطيك لقطة من الحالة لهذا التصيير تحديدًا. ويُرجع مكوّنك لقطة من الواجهة، في شيفرة JSX الخاصة به، بمجموعة جديدة من الخصائص ومعالجات الأحداث، وكلها حُسبت **باستخدام قيم الحالة من ذلك التصيير!**

<IllustrationBlock sequential>
  <Illustration caption="تطلب من React تحديث الحالة" src="/images/docs/illustrations/i_state-snapshot1.png" />
  <Illustration caption="React يحدّث قيمة الحالة" src="/images/docs/illustrations/i_state-snapshot2.png" />
  <Illustration caption="React يمرّر لقطة من قيمة الحالة إلى المكوّن" src="/images/docs/illustrations/i_state-snapshot3.png" />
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

**ضبط الحالة يغيّرها في التصيير *التالي* فقط.** في التصيير الأول، كانت قيمة `number` تساوي `0`. ولهذا، في معالج `onClick` الخاص *بذلك التصيير*، تظل قيمة `number` تساوي `0` حتى بعد استدعاء `setNumber(number + 1)`:

```js
<button onClick={() => {
  setNumber(number + 1);
  setNumber(number + 1);
  setNumber(number + 1);
}}>+3</button>
```

إليك ما يطلبه معالج النقر لهذا الزر من React:

1. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في التصيير التالي.
2. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في التصيير التالي.
3. `setNumber(number + 1)`: قيمة `number` هي `0` فيكون الاستدعاء `setNumber(0 + 1)`.
    - يستعد React لتغيير `number` إلى `1` في التصيير التالي.

رغم أنك استدعيت `setNumber(number + 1)` ثلاث مرات، فإن `number` في معالج الحدث *لهذا التصيير* تساوي دائمًا `0`، فتضبط الحالة على `1` ثلاث مرات. ولهذا، بعد انتهاء معالج الحدث، يعيد React تصيير المكوّن بقيمة `number` تساوي `1` وليس `3`.

يمكنك أيضًا تصوّر ذلك بأن تستبدل في ذهنك متغيرات الحالة بقيمها في شيفرتك. بما أن متغير الحالة `number` يساوي `0` في *هذا التصيير*، يبدو معالج الحدث الخاص به هكذا:

```js
<button onClick={() => {
  setNumber(0 + 1);
  setNumber(0 + 1);
  setNumber(0 + 1);
}}>+3</button>
```

وفي التصيير التالي، تكون `number` تساوي `1`، فيبدو معالج النقر *لذلك التصيير* هكذا:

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

لكن ماذا لو وضعت مؤقتًا على التنبيه بحيث لا يعمل إلا _بعد_ إعادة تصيير المكوّن؟ هل سيعرض "0" أم "5"؟ خمّن!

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

هل فاجأتك النتيجة؟ إذا استخدمت طريقة الاستبدال، يمكنك أن ترى "لقطة" الحالة التي مُرّرت إلى التنبيه.

```js
setNumber(0 + 5);
setTimeout(() => {
  alert(0);
}, 3000);
```

قد تكون الحالة المخزّنة في React قد تغيرت بحلول وقت تشغيل التنبيه، لكنه جُدول باستخدام لقطة من الحالة وقت تفاعل المستخدم معه!

**قيمة متغير الحالة لا تتغير أبدًا داخل التصيير الواحد،** حتى لو كانت شيفرة معالج الحدث غير متزامنة. داخل `onClick` *الخاص بذلك التصيير*، تظل قيمة `number` تساوي `0` حتى بعد استدعاء `setNumber(number + 5)`. فقد "ثبتت" قيمتها عندما "التقط" React "لقطة" الواجهة باستدعاء مكوّنك.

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

**يُبقي React قيم الحالة "ثابتة" داخل معالجات أحداث التصيير الواحد.** فلا داعي للقلق من أن الحالة قد تغيرت أثناء تشغيل الشيفرة.

لكن ماذا لو أردت قراءة أحدث حالة قبل إعادة التصيير؟ ستحتاج حينها إلى [دالة تحديث الحالة (updater)](/learn/queueing-a-series-of-state-updates)، وهي موضوع الصفحة التالية!

<Recap>

* ضبط الحالة يطلب تصييرًا جديدًا.
* يخزّن React الحالة خارج مكوّنك، كأنها على رف.
* عندما تستدعي `useState`، يعطيك React لقطة من الحالة *لذلك التصيير*.
* المتغيرات ومعالجات الأحداث لا "تنجو" من إعادة التصيير. لكل تصيير معالجات أحداثه الخاصة.
* كل تصيير (والدوال داخله) "يرى" دائمًا لقطة الحالة التي أعطاها React *لذلك* التصيير.
* يمكنك أن تستبدل الحالة ذهنيًا في معالجات الأحداث، تمامًا كما تفكر في JSX المصيَّر.
* معالجات الأحداث المنشأة في الماضي تحمل قيم الحالة من التصيير الذي أُنشئت فيه.

</Recap>



<Challenges>

#### نفّذ إشارة مرور {/*implement-a-traffic-light*/}

إليك مكوّن إشارة عبور مشاة تتبدل عند الضغط على الزر:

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

أضف `alert` إلى معالج النقر. عندما تكون الإشارة خضراء وتعرض "Walk"، يجب أن تعرض رسالة النقر على الزر "Stop is next". وعندما تكون حمراء وتعرض "Stop"، يجب أن تعرض الرسالة "Walk is next".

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

لا فرق بين وضعه قبل استدعاء `setWalk` أو بعده. فقيمة `walk` في ذلك التصيير ثابتة. واستدعاء `setWalk` سيغيّرها في التصيير *التالي* فقط، ولن يؤثر في معالج الحدث من التصيير السابق.

قد يبدو هذا السطر مخالفًا للبديهة في البداية:

```js
alert(walk ? 'Stop is next' : 'Walk is next');
```

لكنه منطقي إذا قرأته هكذا: "إذا كانت إشارة المرور تعرض 'Walk now'، فيجب أن تقول الرسالة 'Stop is next'." فالمتغير `walk` داخل معالج الحدث يطابق قيمة `walk` في ذلك التصيير ولا يتغير.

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

لذا فإن النقر على "Change to Stop" يضيف إلى قائمة الانتظار تصييرًا تكون فيه `walk` مضبوطة على `false`، ويعرض التنبيه "Stop is next".

</Solution>

</Challenges>
