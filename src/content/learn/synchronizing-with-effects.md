---
title: 'المزامنة باستخدام الـ Effects'
---

<Intro>

تحتاج بعض الـ components إلى المزامنة مع أنظمة خارجية. فمثلًا، قد ترغب في التحكم في component غير تابع لـ React بناءً على حالة (state) React، أو إنشاء اتصال بخادم (server)، أو إرسال سجل تحليلات عندما يظهر component على الشاشة. تتيح لك *الـ Effects* تشغيل بعض الشيفرة بعد الـ render كي تزامن الـ component مع نظام خارج React.

</Intro>

<YouWillLearn>

- ما هي الـ Effects
- كيف تختلف الـ Effects عن الأحداث (event)
- كيف تصرّح عن Effect في الـ component
- كيف تتخطى إعادة تشغيل الـ Effect دون داعٍ
- لماذا تعمل الـ Effects مرتين أثناء التطوير وكيف تعالج ذلك

</YouWillLearn>

## ما الـ Effects وكيف تختلف عن الأحداث؟ {/*what-are-effects-and-how-are-they-different-from-events*/}

قبل الوصول إلى الـ Effects، تحتاج إلى الإلمام بنوعين من المنطق داخل الـ components في React:

- **شيفرة الـ render** (قُدِّمت في [وصف واجهة المستخدم](/learn/describing-the-ui)) توجد في المستوى الأعلى من الـ component. هنا تأخذ الـ props والحالة (state) وتحوّلها وتُرجع JSX الذي تريد رؤيته على الشاشة. [يجب أن تكون شيفرة الـ render نقية (pure).](/learn/keeping-components-pure) فهي، مثل صيغة رياضية، ينبغي أن *تحسب* النتيجة فقط، دون أن تفعل أي شيء آخر.

- **معالجات الأحداث (event handler)** (قُدِّمت في [إضافة التفاعلية](/learn/adding-interactivity)) هي دوال (function) متداخلة (nested) داخل الـ components *تفعل* أشياء ولا تكتفي بحسابها. قد يحدّث معالج الحدث حقل إدخال، أو يرسل طلب (request) HTTP POST لشراء منتج، أو ينقل المستخدم إلى شاشة أخرى. وتحتوي معالجات الأحداث على ["side effects"](https://en.wikipedia.org/wiki/Side_effect_(computer_science)) (فهي تغيّر حالة البرنامج) ناتجة عن إجراء معيّن من المستخدم (مثل النقر على زر أو الكتابة).

وأحيانًا لا يكفي هذا. تأمّل الـ component `ChatRoom` الذي يجب أن يتصل بخادم (server) الدردشة كلما كان ظاهرًا على الشاشة. الاتصال بخادم ليس حسابًا نقيًا (فهو side effect)، ولذلك لا يمكن أن يحدث أثناء الـ render. لكن لا يوجد حدث (event) واحد محدد مثل نقرة يتسبب في عرض `ChatRoom`.

**تتيح لك *الـ Effects* تحديد side effects ناتجة عن الـ render نفسه، لا عن حدث معيّن.** إرسال رسالة في الدردشة *حدث* لأنه ناتج مباشرةً عن نقر المستخدم على زر محدد. أما إنشاء اتصال بالخادم فهو *Effect* لأنه ينبغي أن يحدث بغض النظر عن التفاعل الذي تسبب في ظهور الـ component. تعمل الـ Effects في نهاية [الـ commit](/learn/render-and-commit) بعد تحديث الشاشة. وهذا وقت مناسب لمزامنة الـ components في React مع نظام خارجي (مثل الشبكة أو مكتبة طرف ثالث).

<Note>

هنا وفيما يلي من هذا النص، تشير كلمة "Effect" بحرف E كبير إلى تعريف React المحدد أعلاه، أي side effect ناتج عن الـ render. وللإشارة إلى المفهوم البرمجي الأوسع سنقول "side effect".

</Note>


## قد لا تحتاج إلى Effect {/*you-might-not-need-an-effect*/}

**لا تتعجل في إضافة Effects إلى الـ components.** تذكّر أن الـ Effects تُستخدم عادةً "للخروج" من شيفرة React والمزامنة مع نظام *خارجي*. ويشمل ذلك الـ APIs الخاصة بالمتصفح وأدوات الطرف الثالث والشبكة وغيرها. وإذا كان الـ Effect يعدّل بعض الحالة (state) بناءً على حالة أخرى فقط، فـ[قد لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)

## كيف تكتب Effect {/*how-to-write-an-effect*/}

لكتابة Effect، اتبع هذه الخطوات الثلاث:

1. **صرّح عن Effect.** افتراضيًا، سيعمل الـ Effect بعد كل [commit](/learn/render-and-commit).
2. **حدّد الـ dependencies للـ Effect.** ينبغي لمعظم الـ Effects ألا يُعاد تشغيلها إلا *عند الحاجة*، لا بعد كل render. فمثلًا، ينبغي ألا تعمل حركة الظهور التدريجي (fade-in) إلا عند ظهور الـ component. والاتصال بغرفة دردشة وقطع الاتصال بها ينبغي ألا يحدثا إلا عند ظهور الـ component واختفائه، أو عند تغيّر غرفة الدردشة. ستتعلم كيف تتحكم في ذلك بتحديد *الـ dependencies.*
3. **أضف التنظيف إذا لزم.** تحتاج بعض الـ Effects إلى تحديد كيفية إيقاف ما كانت تفعله أو التراجع عنه أو تنظيفه. فمثلًا، "الاتصال" يحتاج إلى "قطع الاتصال"، و"subscribe" يحتاج إلى "unsubscribe"، و"الجلب" يحتاج إلى "الإلغاء" أو "التجاهل". ستتعلم كيف تفعل ذلك بإرجاع *دالة التنظيف (cleanup)*.

لننظر إلى كل خطوة من هذه الخطوات بالتفصيل.

### الخطوة 1: صرّح عن Effect {/*step-1-declare-an-effect*/}

للتصريح عن Effect في الـ component، استورد [الـ Hook `useEffect`](/reference/react/useEffect) من React:

```js
import { useEffect } from 'react';
```

ثم استدعِه في المستوى الأعلى من الـ component وضع بعض الشيفرة داخل الـ Effect:

```js {2-4}
function MyComponent() {
  useEffect(() => {
    // Code here will run after *every* render
  });
  return <div />;
}
```

في كل مرة يعمل فيها React render للـ component، سيحدّث React الشاشة *ثم* يشغّل الشيفرة داخل `useEffect`. بعبارة أخرى، **يؤخّر `useEffect` تشغيل جزء من الشيفرة إلى أن ينعكس ذلك الـ render على الشاشة.**

لنرَ كيف يمكنك استخدام Effect للمزامنة مع نظام خارجي. تأمّل component باسم `<VideoPlayer>` في React. سيكون من الجميل التحكم في تشغيله أو إيقافه مؤقتًا بتمرير الـ prop `isPlaying` إليه:

```js
<VideoPlayer isPlaying={isPlaying} />;
```

يعرض الـ component `VideoPlayer` المخصص الوسم المدمج في المتصفح [`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video):

```js
function VideoPlayer({ src, isPlaying }) {
  // TODO: do something with isPlaying
  return <video src={src} />;
}
```

لكن وسم `<video>` في المتصفح لا يملك الـ prop `isPlaying`. والطريقة الوحيدة للتحكم فيه هي استدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) يدويًا على عنصر (element) DOM. **تحتاج إلى مزامنة قيمة الـ prop `isPlaying`، التي تخبرنا ما إذا كان الفيديو _ينبغي_ أن يعمل حاليًا، مع استدعاءات مثل `play()` و`pause()`.**

سنحتاج أولًا إلى [الحصول على ref](/learn/manipulating-the-dom-with-refs) لعقدة (node) DOM الخاصة بـ`<video>`.

قد تميل إلى محاولة استدعاء `play()` أو `pause()` أثناء الـ render، لكن هذا غير صحيح:

<Sandpack>

```js {expectedErrors: {'react-compiler': [7, 9]}}
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  if (isPlaying) {
    ref.current.play();  // Calling these while rendering isn't allowed.
  } else {
    ref.current.pause(); // Also, this crashes.
  }

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <>
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

سبب عدم صحة هذه الشيفرة أنها تحاول فعل شيء بعقدة DOM أثناء الـ render. في React، [ينبغي أن يكون الـ render حسابًا نقيًا (pure)](/learn/keeping-components-pure) لـ JSX، وألا يتضمن side effects مثل تعديل DOM.

علاوةً على ذلك، عندما يُستدعى `VideoPlayer` للمرة الأولى، لا يكون DOM الخاص به موجودًا بعد! فلا توجد عقدة DOM لاستدعاء `play()` أو `pause()` عليها، لأن React لا يعرف أي DOM يجب إنشاؤه إلى أن تُرجع JSX.

الحل هنا هو **تغليف الـ side effect بـ`useEffect` لنقله خارج حساب الـ render:**

```js {6,12}
import { useEffect, useRef } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  });

  return <video ref={ref} src={src} loop playsInline />;
}
```

بتغليف تحديث DOM داخل Effect، تتيح لـ React تحديث الشاشة أولًا. ثم يعمل الـ Effect.

عندما يعمل React render للـ component `VideoPlayer` (سواء في المرة الأولى أو عند حدوث re-render)، ستحدث عدة أشياء. أولًا، سيحدّث React الشاشة، ويضمن وجود وسم `<video>` في الـ DOM بالـ props الصحيحة. ثم سيشغّل React الـ Effect. وأخيرًا، سيستدعي الـ Effect `play()` أو `pause()` بحسب قيمة `isPlaying`.

اضغط تشغيل/إيقاف مؤقت عدة مرات وانظر كيف يبقى مشغّل الفيديو متزامنًا مع قيمة `isPlaying`:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  });

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <>
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

في هذا المثال، كان "النظام الخارجي" الذي زامنتَه مع حالة (state) React هو الـ API الخاص بالوسائط في المتصفح. ويمكنك استخدام نهج مشابه لتغليف شيفرة قديمة غير تابعة لـ React (مثل الـ plugins الخاصة بـ jQuery) داخل components تصريحية (declarative) في React.

لاحظ أن التحكم في مشغّل فيديو أكثر تعقيدًا بكثير في الواقع. فقد يفشل استدعاء `play()`، وقد يشغّل المستخدم الفيديو أو يوقفه مؤقتًا بأدوات التحكم المدمجة في المتصفح، وهكذا. وهذا المثال مبسّط جدًا وغير مكتمل.

<Pitfall>

افتراضيًا، تعمل الـ Effects بعد *كل* render. ولهذا فإن شيفرة كهذه **ستنتج حلقة لا نهائية:**

```js
const [count, setCount] = useState(0);
useEffect(() => {
  setCount(count + 1);
});
```

تعمل الـ Effects *نتيجةً* للـ render. وضبط الحالة *يؤدي إلى* الـ render. وضبط الحالة فورًا داخل Effect أشبه بتوصيل مقبس كهرباء بنفسه. يعمل الـ Effect، فيضبط الحالة، مما يسبب re-render، فيعمل الـ Effect مرة أخرى، فيضبط الحالة من جديد، مما يسبب re-render آخر، وهكذا.

ينبغي للـ Effects عادةً أن تزامن الـ components مع نظام *خارجي*. وإذا لم يكن هناك نظام خارجي وكنت تريد فقط تعديل بعض الحالة بناءً على حالة أخرى، فـ[قد لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)

</Pitfall>

### الخطوة 2: حدّد الـ dependencies للـ Effect {/*step-2-specify-the-effect-dependencies*/}

افتراضيًا، تعمل الـ Effects بعد *كل* render. وغالبًا **ليس هذا ما تريده:**

- أحيانًا يكون بطيئًا. فالمزامنة مع نظام خارجي ليست فورية دائمًا، وقد ترغب في تخطيها ما لم تكن ضرورية. فمثلًا، لا تريد إعادة الاتصال بخادم (server) الدردشة عند كل ضغطة مفتاح.
- وأحيانًا يكون خاطئًا. فمثلًا، لا تريد إطلاق حركة الظهور التدريجي للـ component عند كل ضغطة مفتاح. فينبغي أن تعمل الحركة مرة واحدة فقط عند ظهور الـ component لأول مرة.

لتوضيح المشكلة، إليك المثال السابق مع بعض استدعاءات `console.log` وحقل إدخال نصي يحدّث حالة (state) الـ component الأب (parent). لاحظ كيف تؤدي الكتابة إلى إعادة تشغيل الـ Effect:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  });

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

يمكنك إخبار React بأن **يتخطى إعادة تشغيل الـ Effect دون داعٍ** بتحديد مصفوفة (array) من *الـ dependencies* وسيطًا (argument) ثانيًا لاستدعاء `useEffect`. ابدأ بإضافة مصفوفة `[]` فارغة إلى المثال أعلاه في السطر 14:

```js {3}
  useEffect(() => {
    // ...
  }, []);
```

ينبغي أن ترى خطأً يقول `React Hook useEffect has a missing dependency: 'isPlaying'`:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  }, []); // This causes an error

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

المشكلة أن الشيفرة داخل الـ Effect *تعتمد على* الـ prop `isPlaying` لتقرر ما تفعله، لكن هذا الـ dependency لم يُعلَن صراحةً. لإصلاح هذه المشكلة، أضف `isPlaying` إلى مصفوفة الـ dependencies:

```js {2,7}
  useEffect(() => {
    if (isPlaying) { // It's used here...
      // ...
    } else {
      // ...
    }
  }, [isPlaying]); // ...so it must be declared here!
```

الآن صُرِّح عن جميع الـ dependencies، فلا يظهر خطأ. وتحديد `[isPlaying]` مصفوفةً للـ dependencies يخبر React بأن عليه تخطي إعادة تشغيل الـ Effect إذا كانت `isPlaying` كما كانت في الـ render السابق. ومع هذا التغيير، لا تؤدي الكتابة في حقل الإدخال إلى إعادة تشغيل الـ Effect، لكن الضغط على تشغيل/إيقاف مؤقت يفعل ذلك:

<Sandpack>

```js
import { useState, useRef, useEffect } from 'react';

function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      console.log('Calling video.play()');
      ref.current.play();
    } else {
      console.log('Calling video.pause()');
      ref.current.pause();
    }
  }, [isPlaying]);

  return <video ref={ref} src={src} loop playsInline />;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [text, setText] = useState('');
  return (
    <>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <VideoPlayer
        isPlaying={isPlaying}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
    </>
  );
}
```

```css
input, button { display: block; margin-bottom: 20px; }
video { width: 250px; }
```

</Sandpack>

يمكن أن تحتوي مصفوفة الـ dependencies على عدة dependencies. ولن يتخطى React إعادة تشغيل الـ Effect إلا إذا كانت *جميع* الـ dependencies التي حددتها لها القيم نفسها تمامًا كما كانت في الـ render السابق. ويقارن React قيم الـ dependencies باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). راجع [مرجع `useEffect`](/reference/react/useEffect#reference) للتفاصيل.

**لاحظ أنك لا تستطيع "اختيار" الـ dependencies.** ستحصل على خطأ من الـ linter إذا لم تتطابق الـ dependencies التي حددتها مع ما يتوقعه React بناءً على الشيفرة داخل الـ Effect. وهذا يساعد على اكتشاف كثير من الأخطاء في شيفرتك. وإذا كنت لا تريد إعادة تشغيل بعض الشيفرة، فـ[*عدّل شيفرة الـ Effect نفسها* بحيث لا "تحتاج" إلى ذلك الـ dependency.](/learn/lifecycle-of-reactive-effects#what-to-do-when-you-dont-want-to-re-synchronize)

<Pitfall>

يختلف السلوك بين عدم وجود مصفوفة dependencies ووجود مصفوفة dependencies *فارغة* `[]`:

```js {3,7,11}
useEffect(() => {
  // This runs after every render
});

useEffect(() => {
  // This runs only on mount (when the component appears)
}, []);

useEffect(() => {
  // This runs on mount *and also* if either a or b have changed since the last render
}, [a, b]);
```

سنلقي نظرة فاحصة على معنى "mount" في الخطوة التالية.

</Pitfall>

<DeepDive>

#### لماذا حُذف الـ ref من مصفوفة الـ dependencies؟ {/*why-was-the-ref-omitted-from-the-dependency-array*/}

يستخدم هذا الـ Effect كلًا من `ref` و`isPlaying`، لكن `isPlaying` وحدها هي المصرَّح عنها بوصفها dependency:

```js {9}
function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);
  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);
```

والسبب أن كائن (object) `ref` له *هوية ثابتة:* يضمن React أنك [ستحصل دائمًا على الكائن نفسه](/reference/react/useRef#returns) من استدعاء `useRef` نفسه في كل render. فهو لا يتغير أبدًا، ولذلك لن يتسبب بذاته في إعادة تشغيل الـ Effect. وبالتالي لا يهم إن أدرجته أم لا. وإدراجه جائز أيضًا:

```js {9}
function VideoPlayer({ src, isPlaying }) {
  const ref = useRef(null);
  useEffect(() => {
    if (isPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [isPlaying, ref]);
```

كما أن [دوال الضبط (`set` function)](/reference/react/useState#setstate) التي يُرجعها `useState` لها هوية ثابتة أيضًا، ولذلك سترى كثيرًا أنها تُحذف من الـ dependencies كذلك. وإذا سمح لك الـ linter بحذف dependency دون أخطاء، فحذفه آمن.

لا يعمل حذف الـ dependencies الثابتة إلا عندما يستطيع الـ linter "رؤية" أن الكائن ثابت. فمثلًا، إذا مُرّر `ref` من الـ component الأب (parent)، فسيتعين عليك تحديده في مصفوفة (array) الـ dependencies. لكن هذا أمر جيد لأنك لا تستطيع معرفة ما إذا كان الـ component الأب يمرّر الـ ref نفسه دائمًا، أم يمرّر أحد عدة refs بشكل شرطي. ولذلك سيعتمد الـ Effect _فعلًا_ على الـ ref الذي يُمرَّر.

</DeepDive>

### الخطوة 3: أضف التنظيف إذا لزم {/*step-3-add-cleanup-if-needed*/}

تأمّل مثالًا مختلفًا. أنت تكتب الـ component `ChatRoom` الذي يحتاج إلى الاتصال بخادم (server) الدردشة عند ظهوره. وقد أُعطيتَ الـ API `createConnection()` الذي يُرجع كائنًا (object) له `connect()` و`disconnect()`. كيف تُبقي الـ component متصلًا ما دام معروضًا للمستخدم؟

ابدأ بكتابة منطق الـ Effect:

```js
useEffect(() => {
  const connection = createConnection();
  connection.connect();
});
```

سيكون الاتصال بالدردشة بعد كل re-render بطيئًا، لذلك تضيف مصفوفة (array) الـ dependencies:

```js {4}
useEffect(() => {
  const connection = createConnection();
  connection.connect();
}, []);
```

**لا تستخدم الشيفرة داخل الـ Effect أي props أو حالة (state)، ولذلك فإن مصفوفة الـ dependencies هي `[]` (فارغة). وهذا يخبر React بأن يشغّل هذه الشيفرة فقط عند الـ mount، أي عندما يظهر الـ component على الشاشة لأول مرة.**

لنجرّب تشغيل هذه الشيفرة:

<Sandpack>

```js
import { useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
  }, []);
  return <h1>Welcome to the chat!</h1>;
}
```

```js src/chat.js
export function createConnection() {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting...');
    },
    disconnect() {
      console.log('❌ Disconnected.');
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
```

</Sandpack>

لا يعمل هذا الـ Effect إلا عند الـ mount، لذلك قد تتوقع أن تُطبع `"✅ Connecting..."` مرة واحدة في وحدة التحكم (console). **لكن إذا فحصت وحدة التحكم، فستجد أن `"✅ Connecting..."` تُطبع مرتين. لماذا يحدث ذلك؟**

تخيّل أن الـ component `ChatRoom` جزء من تطبيق أكبر فيه شاشات كثيرة مختلفة. يبدأ المستخدم رحلته في صفحة `ChatRoom`. يحدث mount للـ component فيُستدعى `connection.connect()`. ثم تخيّل أن المستخدم ينتقل إلى شاشة أخرى، مثل صفحة الإعدادات. فيحدث unmount للـ component `ChatRoom`. وأخيرًا ينقر المستخدم على "رجوع" فيحدث mount لـ`ChatRoom` من جديد. سيُنشئ هذا اتصالًا ثانيًا، لكن الاتصال الأول لم يُغلق قط! ومع تنقّل المستخدم عبر التطبيق، ستظل الاتصالات تتراكم.

من السهل إغفال أخطاء كهذه دون اختبار يدوي واسع. ولمساعدتك على اكتشافها بسرعة، يعمل React remount لكل component مرة واحدة أثناء التطوير فور الـ mount الأول له.

إن رؤية سجل `"✅ Connecting..."` مرتين تساعدك على ملاحظة المشكلة الحقيقية: شيفرتك لا تغلق الاتصال عند عمل unmount للـ component.

لإصلاح المشكلة، أرجِع *دالة التنظيف (cleanup)* من الـ Effect:

```js {4-6}
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []);
```

سيستدعي React دالة التنظيف الخاصة بك قبل كل مرة يعمل فيها الـ Effect من جديد، ومرة أخيرة عند عمل unmount للـ component. لنرَ ما يحدث عند تنفيذ دالة التنظيف:

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom() {
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => connection.disconnect();
  }, []);
  return <h1>Welcome to the chat!</h1>;
}
```

```js src/chat.js
export function createConnection() {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting...');
    },
    disconnect() {
      console.log('❌ Disconnected.');
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
```

</Sandpack>

الآن ستحصل على ثلاثة سجلات في وحدة التحكم أثناء التطوير:

1. `"✅ Connecting..."`
2. `"❌ Disconnected."`
3. `"✅ Connecting..."`

**هذا هو السلوك الصحيح أثناء التطوير.** بعمل React remount للـ component، يتحقق React من أن الانتقال بعيدًا ثم الرجوع لن يكسر شيفرتك. وقطع الاتصال ثم الاتصال مجددًا هو بالضبط ما ينبغي أن يحدث! وعندما تنفّذ التنظيف جيدًا، ينبغي ألا يكون هناك فرق يراه المستخدم بين تشغيل الـ Effect مرة واحدة وبين تشغيله ثم تنظيفه ثم تشغيله مرة أخرى. هناك زوج إضافي من استدعاءات الاتصال/قطع الاتصال لأن React يفحص شيفرتك بحثًا عن الأخطاء أثناء التطوير. وهذا أمر طبيعي، فلا تحاول التخلص منه!

**في الإنتاج، ستُطبع `"✅ Connecting..."` مرة واحدة فقط.** يحدث الـ remount للـ components أثناء التطوير فقط لمساعدتك على إيجاد الـ Effects التي تحتاج إلى تنظيف. ويمكنك إيقاف [الـ Strict Mode](/reference/react/StrictMode) لتعطيل سلوك التطوير هذا، لكننا نوصي بإبقائه مفعّلًا. فهو يتيح لك إيجاد كثير من الأخطاء مثل الخطأ أعلاه.

## كيف تتعامل مع تشغيل الـ Effect مرتين أثناء التطوير؟ {/*how-to-handle-the-effect-firing-twice-in-development*/}

يعمل React remount للـ components عمدًا أثناء التطوير لإيجاد أخطاء كالتي في المثال الأخير. **السؤال الصحيح ليس "كيف أشغّل الـ Effect مرة واحدة"، بل "كيف أصلح الـ Effect ليعمل بعد الـ remount".**

عادةً تكون الإجابة بتنفيذ دالة التنظيف (cleanup). ينبغي لدالة التنظيف أن توقف كل ما كان الـ Effect يفعله أو تتراجع عنه. والقاعدة العامة أن المستخدم ينبغي ألا يستطيع التمييز بين تشغيل الـ Effect مرة واحدة (كما في الإنتاج) وبين تسلسل _إعداد ← تنظيف ← إعداد_ (كما سترى أثناء التطوير).

معظم الـ Effects التي ستكتبها ستندرج في أحد الأنماط الشائعة أدناه.

<Pitfall>

#### لا تستخدم الـ refs لمنع تشغيل الـ Effects {/*dont-use-refs-to-prevent-effects-from-firing*/}

من المآزق الشائعة عند محاولة منع تشغيل الـ Effects مرتين أثناء التطوير استخدام `ref` لمنع الـ Effect من العمل أكثر من مرة. فمثلًا، يمكنك "إصلاح" الخطأ أعلاه باستخدام `useRef`:

```js {1,3-4}
  const connectionRef = useRef(null);
  useEffect(() => {
    // 🚩 This wont fix the bug!!!
    if (!connectionRef.current) {
      connectionRef.current = createConnection();
      connectionRef.current.connect();
    }
  }, []);
```

يجعلك هذا ترى `"✅ Connecting..."` مرة واحدة فقط أثناء التطوير، لكنه لا يصلح الخطأ.

فعندما ينتقل المستخدم بعيدًا، يظل الاتصال غير مغلق، وعندما يعود يُنشأ اتصال جديد. ومع تنقّل المستخدم عبر التطبيق، ستظل الاتصالات تتراكم، تمامًا كما كان الحال قبل "الإصلاح".

لإصلاح الخطأ، لا يكفي جعل الـ Effect يعمل مرة واحدة فقط. فيجب أن يعمل الـ Effect بعد الـ remount، أي أن الاتصال يحتاج إلى التنظيف كما في الحل أعلاه.

اطّلع على الأمثلة أدناه لمعرفة كيفية التعامل مع الأنماط الشائعة.

</Pitfall>

### التحكم في عناصر واجهة غير تابعة لـ React {/*controlling-non-react-widgets*/}

أحيانًا تحتاج إلى إضافة عناصر واجهة مستخدم (widgets) غير مكتوبة بـ React. فمثلًا، لنفترض أنك تضيف component خريطة إلى صفحتك. له `setZoomLevel()`، وتريد إبقاء مستوى التكبير متزامنًا مع متغير الحالة (state variable) `zoomLevel` في شيفرة React الخاصة بك. سيبدو الـ Effect مشابهًا لهذا:

```js
useEffect(() => {
  const map = mapRef.current;
  map.setZoomLevel(zoomLevel);
}, [zoomLevel]);
```

لاحظ أنه لا حاجة إلى تنظيف في هذه الحالة. أثناء التطوير، سيستدعي React الـ Effect مرتين، لكن هذا ليس مشكلة لأن استدعاء `setZoomLevel` مرتين بالقيمة نفسها لا يفعل شيئًا. قد يكون أبطأ قليلًا، لكن هذا لا يهم لأنه لن يعمل remount دون داعٍ في الإنتاج.

قد لا تسمح بعض الـ APIs باستدعائها مرتين متتاليتين. فمثلًا، ترمي [`showModal`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) الخاصة بالعنصر (element) المدمج [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement) خطأً إذا استدعيتَها مرتين. نفّذ دالة التنظيف (cleanup) واجعلها تغلق مربع الحوار:

```js {4}
useEffect(() => {
  const dialog = dialogRef.current;
  dialog.showModal();
  return () => dialog.close();
}, []);
```

أثناء التطوير، سيستدعي الـ Effect `showModal()`، ثم `close()` فورًا، ثم `showModal()` مرة أخرى. وسلوكه الذي يراه المستخدم هو نفسه عند استدعاء `showModal()` مرة واحدة، كما سترى في الإنتاج.

### عمل subscribe للأحداث {/*subscribing-to-events*/}

إذا كان الـ Effect يعمل subscribe في شيء ما، فينبغي لدالة التنظيف (cleanup) أن تلغي الـ subscription:

```js {6}
useEffect(() => {
  function handleScroll(e) {
    console.log(window.scrollX, window.scrollY);
  }
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

أثناء التطوير، سيستدعي الـ Effect `addEventListener()`، ثم `removeEventListener()` فورًا، ثم `addEventListener()` مرة أخرى بالمعالج نفسه. وبذلك لن يكون هناك سوى subscription واحد نشط في كل مرة. وسلوكه الذي يراه المستخدم هو نفسه عند استدعاء `addEventListener()` مرة واحدة، كما في الإنتاج.

### تشغيل الحركات {/*triggering-animations*/}

إذا كان الـ Effect يُدخل شيئًا بحركة، فينبغي لدالة التنظيف (cleanup) أن تعيد الحركة إلى قيمها الأولية:

```js {4-6}
useEffect(() => {
  const node = ref.current;
  node.style.opacity = 1; // Trigger the animation
  return () => {
    node.style.opacity = 0; // Reset to the initial value
  };
}, []);
```

أثناء التطوير، ستُضبط الشفافية (opacity) على `1`، ثم على `0`، ثم على `1` مرة أخرى. وينبغي أن يكون سلوكه الذي يراه المستخدم هو نفسه عند ضبطها على `1` مباشرةً، وهو ما سيحدث في الإنتاج. وإذا كنت تستخدم مكتبة حركات من طرف ثالث تدعم الحركات الانتقالية (tweening)، فينبغي لدالة التنظيف أن تعيد المخطط الزمني (timeline) إلى حالته الابتدائية (state).

### جلب البيانات {/*fetching-data*/}

إذا كان الـ Effect يجلب شيئًا، فينبغي لدالة التنظيف (cleanup) إما أن [تلغي الجلب](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) أو تتجاهل نتيجته:

```js {2,6,13-15}
useEffect(() => {
  let ignore = false;

  async function startFetching() {
    const json = await fetchTodos(userId);
    if (!ignore) {
      setTodos(json);
    }
  }

  startFetching();

  return () => {
    ignore = true;
  };
}, [userId]);
```

لا يمكنك "التراجع" عن طلب (request) شبكة حدث بالفعل، لكن ينبغي لدالة التنظيف أن تضمن ألا يستمر الجلب الذي _لم يعد ذا صلة_ في التأثير في تطبيقك. فإذا تغيّر `userId` من `'Alice'` إلى `'Bob'`، فإن التنظيف يضمن تجاهل استجابة (response) `'Alice'` حتى لو وصلت بعد `'Bob'`.

**أثناء التطوير، سترى طلبي جلب في تبويب الشبكة (Network).** ليس في ذلك أي خطأ. فبالنهج أعلاه، سيُنظَّف الـ Effect الأول فورًا، فتُضبط نسخته من المتغير `ignore` على `true`. وهكذا، حتى مع وجود طلب إضافي، لن يؤثر في الحالة (state) بفضل الفحص `if (!ignore)`.

**في الإنتاج، سيكون هناك طلب واحد فقط.** وإذا كان الطلب الثاني أثناء التطوير يزعجك، فأفضل نهج هو استخدام حل يزيل تكرار الطلبات ويخزّن استجاباتها في الـ cache بين الـ components:

```js
function TodoList() {
  const todos = useSomeDataLibrary(`/api/user/${userId}/todos`);
  // ...
```

لن يحسّن هذا تجربة التطوير فحسب، بل سيجعل تطبيقك يبدو أسرع أيضًا. فمثلًا، لن يضطر المستخدم الذي يضغط زر الرجوع إلى انتظار تحميل بعض البيانات مرة أخرى لأنها ستكون مخزّنة في الـ cache. ويمكنك إما بناء cache كهذا بنفسك أو استخدام أحد البدائل الكثيرة للجلب اليدوي داخل الـ Effects.

<DeepDive>

#### ما البدائل الجيدة لجلب البيانات داخل الـ Effects؟ {/*what-are-good-alternatives-to-data-fetching-in-effects*/}

كتابة استدعاءات `fetch` داخل الـ Effects [طريقة شائعة لجلب البيانات](https://www.robinwieruch.de/react-hooks-fetch-data/)، خصوصًا في التطبيقات التي تعمل بالكامل على جهة العميل (client). لكن هذا نهج يدوي جدًا وله عيوب كبيرة:

- **الـ Effects لا تعمل على الخادم (server).** وهذا يعني أن HTML الأولي الناتج عن الـ server rendering لن يتضمن سوى حالة (state) تحميل دون بيانات. وسيتعين على جهاز العميل تنزيل كل JavaScript وعمل render للتطبيق ليكتشف أنه يحتاج الآن إلى تحميل البيانات. وهذا ليس فعّالًا جدًا.
- **الجلب مباشرةً داخل الـ Effects يسهّل إنشاء "الـ network waterfalls".** فيعمل React render للـ component الأب (parent)، فيجلب بعض البيانات، ثم يعمل render للـ components الأبناء (child)، ثم تبدأ هي بجلب بياناتها. وإذا لم تكن الشبكة سريعة جدًا، فهذا أبطأ بكثير من جلب جميع البيانات بالتوازي.
- **الجلب مباشرةً داخل الـ Effects يعني عادةً أنك لا تعمل preload للبيانات ولا تخزّنها في الـ cache.** فمثلًا، إذا حدث unmount للـ component ثم mount له مرة أخرى، فسيتعين عليه جلب البيانات من جديد.
- **إنه غير مريح في الاستخدام.** فهناك قدر لا بأس به من الـ boilerplate عند كتابة استدعاءات `fetch` بطريقة لا تعاني من أخطاء مثل [حالات التسابق (race condition).](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)

قائمة العيوب هذه ليست خاصة بـ React. فهي تنطبق على جلب البيانات عند الـ mount بأي مكتبة. وكما هو الحال مع الـ routing، فليس من السهل إتقان جلب البيانات، لذلك نوصي بالنُّهُج التالية:

- **إذا كنت تستخدم [إطار عمل (framework)](/learn/creating-a-react-app#full-stack-frameworks)، فاستخدم آلية جلب البيانات المدمجة فيه.** تتضمن أُطر عمل React الحديثة آليات متكاملة لجلب البيانات فعّالة ولا تعاني من المآزق أعلاه.
- **وإلا، ففكّر في استخدام cache على جهة العميل أو بنائه.** تشمل الحلول المفتوحة المصدر الشائعة [TanStack Query](https://tanstack.com/query/latest) و[useSWR](https://swr.vercel.app/) و[React Router](https://reactrouter.com/). ويمكنك بناء حلك الخاص أيضًا، وفي هذه الحالة ستستخدم الـ Effects في الخلفية، لكن مع إضافة منطق لإزالة تكرار الطلبات (request) وتخزين الاستجابات في الـ cache وتجنّب الـ network waterfalls (بعمل preload للبيانات أو رفع متطلبات البيانات إلى المسارات).

يمكنك مواصلة جلب البيانات مباشرةً داخل الـ Effects إذا لم يناسبك أي من هذين النهجين.

</DeepDive>

### إرسال بيانات التحليلات {/*sending-analytics*/}

تأمّل هذه الشيفرة التي ترسل حدث (event) تحليلات عند زيارة الصفحة:

```js
useEffect(() => {
  logVisit(url); // Sends a POST request
}, [url]);
```

أثناء التطوير، ستُستدعى `logVisit` مرتين لكل عنوان URL، ولذلك قد تميل إلى محاولة إصلاح ذلك. **نوصي بإبقاء هذه الشيفرة كما هي.** وكما في الأمثلة السابقة، لا يوجد فرق في السلوك *يراه المستخدم* بين تشغيلها مرة واحدة وتشغيلها مرتين. ومن الناحية العملية، ينبغي ألا تفعل `logVisit` شيئًا أثناء التطوير لأنك لا تريد أن تشوّه سجلات أجهزة التطوير مقاييس الإنتاج. ويحدث الـ remount للـ component في كل مرة تحفظ ملفه، فيسجّل زيارات إضافية أثناء التطوير على أي حال.

**في الإنتاج، لن تكون هناك سجلات زيارة مكررة.**

لتصحيح أخطاء أحداث التحليلات التي ترسلها، يمكنك نشر تطبيقك في بيئة تجريبية (staging) تعمل بوضع الإنتاج، أو تعطيل [الـ Strict Mode](/reference/react/StrictMode) وفحوص الـ remount الخاصة بالتطوير مؤقتًا. ويمكنك أيضًا إرسال التحليلات من معالجات الأحداث (event handler) الخاصة بتغيّر المسار بدلًا من الـ Effects. ولتحليلات أدق، يمكن لـ[مراقبات التقاطع (intersection observers)](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) أن تساعد في تتبّع الـ components الموجودة في منفذ العرض (viewport) ومدة بقائها ظاهرة.

### ليس Effect: تهيئة التطبيق {/*not-an-effect-initializing-the-application*/}

بعض المنطق ينبغي أن يعمل مرة واحدة فقط عند بدء التطبيق. يمكنك وضعه خارج الـ components:

```js {2-3}
if (typeof window !== 'undefined') { // Check if we're running in the browser.
  checkAuthToken();
  loadDataFromLocalStorage();
}

function App() {
  // ...
}
```

يضمن هذا أن هذا المنطق لا يعمل إلا مرة واحدة بعد أن يحمّل المتصفح الصفحة.

### ليس Effect: شراء منتج {/*not-an-effect-buying-a-product*/}

أحيانًا، حتى لو كتبت دالة تنظيف (cleanup)، لا توجد طريقة لمنع العواقب التي يراها المستخدم عند تشغيل الـ Effect مرتين. فمثلًا، ربما يرسل الـ Effect طلب (request) POST مثل شراء منتج:

```js {2-3}
useEffect(() => {
  // 🔴 Wrong: This Effect fires twice in development, exposing a problem in the code.
  fetch('/api/buy', { method: 'POST' });
}, []);
```

لن ترغب في شراء المنتج مرتين. لكن هذا أيضًا هو سبب عدم وضع هذا المنطق داخل Effect. ماذا لو انتقل المستخدم إلى صفحة أخرى ثم ضغط "رجوع"؟ سيعمل الـ Effect مرة أخرى. أنت لا تريد شراء المنتج عندما *يزور* المستخدم صفحة، بل عندما *ينقر* زر الشراء.

الشراء ليس ناتجًا عن الـ render، بل عن تفاعل محدد. وينبغي أن يعمل فقط عندما يضغط المستخدم الزر. **احذف الـ Effect وانقل طلب `/api/buy` إلى معالج الحدث (event handler) الخاص بزر الشراء:**

```js {2-3}
  function handleClick() {
    // ✅ Buying is an event because it is caused by a particular interaction.
    fetch('/api/buy', { method: 'POST' });
  }
```

**وهذا يوضح أنه إذا كان الـ remount يكسر منطق تطبيقك، فهذا يكشف عادةً أخطاءً موجودة.** من منظور المستخدم، ينبغي ألا تختلف زيارة صفحة عن زيارتها ثم النقر على رابط ثم الضغط على "رجوع" لعرض الصفحة مرة أخرى. ويتحقق React من أن الـ components تلتزم بهذا المبدأ بعمل remount لها مرة واحدة أثناء التطوير.

## جمع كل شيء معًا {/*putting-it-all-together*/}

يمكن أن تساعدك هذه الساحة التجريبية على "تكوين إحساس" بكيفية عمل الـ Effects عمليًا.

يستخدم هذا المثال [`setTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout) لجدولة سجل في وحدة التحكم (console) بنص الإدخال يظهر بعد ثلاث ثوانٍ من تشغيل الـ Effect. وتلغي دالة التنظيف (cleanup) المهلة المعلّقة. ابدأ بالضغط على "Mount the component":

<Sandpack>

```js
import { useState, useEffect } from 'react';

function Playground() {
  const [text, setText] = useState('a');

  useEffect(() => {
    function onTimeout() {
      console.log('⏰ ' + text);
    }

    console.log('🔵 Schedule "' + text + '" log');
    const timeoutId = setTimeout(onTimeout, 3000);

    return () => {
      console.log('🟡 Cancel "' + text + '" log');
      clearTimeout(timeoutId);
    };
  }, [text]);

  return (
    <>
      <label>
        What to log:{' '}
        <input
          value={text}
          onChange={e => setText(e.target.value)}
        />
      </label>
      <h1>{text}</h1>
    </>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Unmount' : 'Mount'} the component
      </button>
      {show && <hr />}
      {show && <Playground />}
    </>
  );
}
```

</Sandpack>

سترى ثلاثة سجلات في البداية: `Schedule "a" log` و`Cancel "a" log` و`Schedule "a" log` مرة أخرى. وبعد ثلاث ثوانٍ سيظهر أيضًا سجل يقول `a`. وكما تعلمتَ سابقًا، فإن زوج الجدولة/الإلغاء الإضافي سببه أن React يعمل remount للـ component مرة واحدة أثناء التطوير للتحقق من أنك نفّذت التنظيف جيدًا.

الآن عدّل الإدخال ليصبح `abc`. إذا فعلت ذلك بسرعة كافية، سترى `Schedule "ab" log` يتبعه فورًا `Cancel "ab" log` ثم `Schedule "abc" log`. **ينظّف React دائمًا الـ Effect الخاص بالـ render السابق قبل الـ Effect الخاص بالـ render التالي.** ولهذا، حتى لو كتبت في الإدخال بسرعة، لا توجد أكثر من مهلة واحدة مجدولة في كل مرة. عدّل الإدخال عدة مرات وراقب وحدة التحكم لتكوّن إحساسًا بكيفية تنظيف الـ Effects.

اكتب شيئًا في الإدخال ثم اضغط فورًا "Unmount the component". لاحظ كيف ينظّف الـ unmount الـ Effect الخاص بآخر render. هنا، تمسح المهلة الأخيرة قبل أن تتاح لها فرصة العمل.

وأخيرًا، عدّل الـ component أعلاه وحوّل دالة التنظيف إلى تعليق بحيث لا تُلغى المهلات. حاول كتابة `abcde` بسرعة. ماذا تتوقع أن يحدث بعد ثلاث ثوانٍ؟ هل ستطبع `console.log(text)` داخل المهلة قيمة `text` *الأحدث* وتنتج خمسة سجلات `abcde`؟ جرّب ذلك لتتحقق من حدسك!

بعد ثلاث ثوانٍ، ينبغي أن ترى سلسلة من السجلات (`a` و`ab` و`abc` و`abcd` و`abcde`) بدلًا من خمسة سجلات `abcde`. **يلتقط كل Effect قيمة `text` من الـ render الذي يخصه.** ولا يهم أن حالة (state) `text` تغيّرت: فالـ Effect الخاص بالـ render الذي كانت فيه `text = 'ab'` سيرى دائمًا `'ab'`. بعبارة أخرى، الـ Effects الخاصة بكل render معزولة عن بعضها. وإذا كنت تتساءل كيف يعمل هذا، يمكنك قراءة [الإغلاقات (closure)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures).

<DeepDive>

#### لكل render الـ Effects الخاصة به {/*each-render-has-its-own-effects*/}

يمكنك التفكير في `useEffect` على أنه "يُرفق" جزءًا من السلوك بمخرجات الـ render. تأمّل هذا الـ Effect:

```js
export default function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <h1>Welcome to {roomId}!</h1>;
}
```

لنرَ ما الذي يحدث بالضبط أثناء تنقّل المستخدم في التطبيق.

#### الـ render الأول {/*initial-render*/}

يزور المستخدم `<ChatRoom roomId="general" />`. لنُجرِ [استبدالًا ذهنيًا](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) لـ`roomId` بالقيمة `'general'`:

```js
  // JSX for the first render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

**الـ Effect *جزء أيضًا* من مخرجات الـ render.** فيصبح الـ Effect الخاص بالـ render الأول هكذا:

```js
  // Effect for the first render (roomId = "general")
  () => {
    const connection = createConnection('general');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the first render (roomId = "general")
  ['general']
```

يشغّل React هذا الـ Effect، فيتصل بغرفة الدردشة `'general'`.

#### الـ re-render بالـ dependencies نفسها {/*re-render-with-same-dependencies*/}

لنفترض أنه حدث re-render للـ component `<ChatRoom roomId="general" />`. مخرجات JSX هي نفسها:

```js
  // JSX for the second render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

يرى React أن مخرجات الـ render لم تتغير، فلا يحدّث DOM.

يبدو الـ Effect الخاص بالـ render الثاني هكذا:

```js
  // Effect for the second render (roomId = "general")
  () => {
    const connection = createConnection('general');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the second render (roomId = "general")
  ['general']
```

يقارن React القيمة `['general']` من الـ render الثاني بالقيمة `['general']` من الـ render الأول. **ولأن جميع الـ dependencies متطابقة، *يتجاهل* React الـ Effect الخاص بالـ render الثاني.** فلا يُستدعى أبدًا.

#### الـ re-render بـ dependencies مختلفة {/*re-render-with-different-dependencies*/}

ثم يزور المستخدم `<ChatRoom roomId="travel" />`. هذه المرة يُرجع الـ component JSX مختلفًا:

```js
  // JSX for the third render (roomId = "travel")
  return <h1>Welcome to travel!</h1>;
```

يحدّث React الـ DOM ليغيّر `"Welcome to general"` إلى `"Welcome to travel"`.

يبدو الـ Effect الخاص بالـ render الثالث هكذا:

```js
  // Effect for the third render (roomId = "travel")
  () => {
    const connection = createConnection('travel');
    connection.connect();
    return () => connection.disconnect();
  },
  // Dependencies for the third render (roomId = "travel")
  ['travel']
```

يقارن React القيمة `['travel']` من الـ render الثالث بالقيمة `['general']` من الـ render الثاني. إحدى الـ dependencies مختلفة: `Object.is('travel', 'general')` تساوي `false`. فلا يمكن تخطي الـ Effect.

**قبل أن يتمكن React من تطبيق الـ Effect الخاص بالـ render الثالث، عليه تنظيف آخر Effect _عمل فعلًا_.** وقد تخطّى React الـ Effect الخاص بالـ render الثاني، لذلك يحتاج React إلى تنظيف الـ Effect الخاص بالـ render الأول. وإذا عدت إلى الـ render الأول، سترى أن تنظيفه يستدعي `disconnect()` على الاتصال الذي أُنشئ بـ`createConnection('general')`. فيقطع هذا اتصال التطبيق بغرفة الدردشة `'general'`.

بعد ذلك، يشغّل React الـ Effect الخاص بالـ render الثالث. فيتصل بغرفة الدردشة `'travel'`.

#### الـ unmount {/*unmount*/}

وأخيرًا، لنفترض أن المستخدم ينتقل بعيدًا، فيحدث unmount للـ component `ChatRoom`. يشغّل React دالة تنظيف (cleanup) آخر Effect. وكان آخر Effect من الـ render الثالث. فيُنهي تنظيف الـ render الثالث الاتصال `createConnection('travel')`. وهكذا ينقطع اتصال التطبيق بغرفة `'travel'`.

#### سلوكيات خاصة بالتطوير فقط {/*development-only-behaviors*/}

عندما يكون [الـ Strict Mode](/reference/react/StrictMode) مفعّلًا، يعمل React remount لكل component مرة واحدة بعد الـ mount، مع الحفاظ على الحالة (state) والـ DOM. و[يساعدك هذا على إيجاد الـ Effects التي تحتاج إلى تنظيف](#step-3-add-cleanup-if-needed) ويكشف أخطاء مثل حالات التسابق (race condition) مبكرًا. بالإضافة إلى ذلك، سيعمل React remount للـ Effects كلما حفظت ملفًا أثناء التطوير. وكلا السلوكين خاص بالتطوير فقط.

</DeepDive>

<Recap>

- على عكس الأحداث (event)، تنتج الـ Effects عن الـ render نفسه لا عن تفاعل معيّن.
- تتيح لك الـ Effects مزامنة component مع نظام خارجي (API من طرف ثالث، الشبكة، إلخ).
- افتراضيًا، تعمل الـ Effects بعد كل render (بما في ذلك الـ render الأول).
- سيتخطى React الـ Effect إذا كانت جميع الـ dependencies الخاصة به لها القيم نفسها كما في الـ render الأخير.
- لا يمكنك "اختيار" الـ dependencies. فهي تتحدد بالشيفرة داخل الـ Effect.
- مصفوفة (array) الـ dependencies الفارغة (`[]`) تقابل الـ mount للـ component، أي إضافته إلى الشاشة.
- في الـ Strict Mode، يعمل React mount للـ components مرتين (أثناء التطوير فقط!) لاختبار الـ Effects تحت الضغط.
- إذا تعطّل الـ Effect بسبب الـ remount، فعليك تنفيذ دالة تنظيف (cleanup).
- سيستدعي React دالة التنظيف قبل أن يعمل الـ Effect في المرة التالية، وأثناء الـ unmount.

</Recap>

<Challenges>

#### انقل التركيز إلى حقل عند الـ mount {/*focus-a-field-on-mount*/}

في هذا المثال، يعرض النموذج الـ component `<MyInput />`.

استخدم [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) في حقل الإدخال لجعل `MyInput` يحصل على التركيز تلقائيًا عند ظهوره على الشاشة. يوجد بالفعل تنفيذ محوَّل إلى تعليق، لكنه لا يعمل كما ينبغي. اكتشف سبب عدم عمله، وأصلحه. (إذا كنت تعرف السمة `autoFocus`، فتخيّل أنها غير موجودة: فنحن نعيد تنفيذ الوظيفة نفسها من الصفر.)

<Sandpack>

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ value, onChange }) {
  const ref = useRef(null);

  // TODO: This doesn't quite work. Fix it.
  // ref.current.focus()

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [name, setName] = useState('Taylor');
  const [upper, setUpper] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your name:
            <MyInput
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={upper}
              onChange={e => setUpper(e.target.checked)}
            />
            Make it uppercase
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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


للتحقق من أن حلك يعمل، اضغط "Show form" وتحقق من أن حقل الإدخال يحصل على التركيز (يصبح مميّزًا ويوضع المؤشر داخله). اضغط "Hide form" ثم "Show form" مرة أخرى. وتحقق من أن الحقل يتميّز مجددًا.

ينبغي أن يأخذ `MyInput` التركيز _عند الـ mount_ فقط لا بعد كل render. وللتحقق من صحة السلوك، اضغط "Show form" ثم اضغط مرارًا مربع الاختيار "Make it uppercase". ينبغي ألا يؤدي النقر على مربع الاختيار إلى إعطاء التركيز لحقل الإدخال الذي فوقه.

<Solution>

استدعاء `ref.current.focus()` أثناء الـ render خطأ لأنه *side effect*. وينبغي وضع الـ side effects إما داخل معالج حدث (event handler) أو التصريح عنها بـ`useEffect`. وفي هذه الحالة، _ينتج_ الـ side effect عن ظهور الـ component لا عن أي تفاعل معيّن، لذلك من المنطقي وضعه في Effect.

لإصلاح الخطأ، غلّف استدعاء `ref.current.focus()` في التصريح عن Effect. ثم، لضمان أن يعمل هذا الـ Effect عند الـ mount فقط لا بعد كل render، أضف إليه مصفوفة (array) الـ dependencies الفارغة `[]`.

<Sandpack>

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ value, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.focus();
  }, []);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [name, setName] = useState('Taylor');
  const [upper, setUpper] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your name:
            <MyInput
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={upper}
              onChange={e => setUpper(e.target.checked)}
            />
            Make it uppercase
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

</Solution>

#### انقل التركيز إلى حقل بشكل شرطي {/*focus-a-field-conditionally*/}

يعرض هذا النموذج اثنين من الـ components `<MyInput />`.

اضغط "Show form" ولاحظ أن الحقل الثاني يحصل على التركيز تلقائيًا. والسبب أن كلًّا من الـ components `<MyInput />` يحاول إعطاء التركيز للحقل بداخله. فعندما تستدعي `focus()` لحقلَي إدخال متتاليين، يكون الأخير هو "الفائز" دائمًا.

لنفترض أنك تريد إعطاء التركيز للحقل الأول. يتلقى أول component `MyInput` الآن الـ prop `shouldFocus` بقيمة منطقية (boolean) هي `true`. غيّر المنطق بحيث لا تُستدعى `focus()` إلا إذا كان الـ prop `shouldFocus` الذي يتلقاه `MyInput` يساوي `true`.

<Sandpack>

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ shouldFocus, value, onChange }) {
  const ref = useRef(null);

  // TODO: call focus() only if shouldFocus is true.
  useEffect(() => {
    ref.current.focus();
  }, []);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  const [upper, setUpper] = useState(false);
  const name = firstName + ' ' + lastName;
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your first name:
            <MyInput
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              shouldFocus={true}
            />
          </label>
          <label>
            Enter your last name:
            <MyInput
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              shouldFocus={false}
            />
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

للتحقق من حلك، اضغط "Show form" و"Hide form" مرارًا. عندما يظهر النموذج، ينبغي أن يحصل حقل الإدخال *الأول* وحده على التركيز. والسبب أن الـ component الأب (parent) يعرض الحقل الأول بـ`shouldFocus={true}` والحقل الثاني بـ`shouldFocus={false}`. وتحقق أيضًا من أن كلا الحقلين لا يزالان يعملان وأنك تستطيع الكتابة في كليهما.

<Hint>

لا يمكنك التصريح عن Effect بشكل شرطي، لكن يمكن أن يتضمن الـ Effect منطقًا شرطيًا.

</Hint>

<Solution>

ضع المنطق الشرطي داخل الـ Effect. وستحتاج إلى تحديد `shouldFocus` بوصفها dependency لأنك تستخدمها داخل الـ Effect. (وهذا يعني أنه إذا تغيّرت `shouldFocus` لأي حقل إدخال من `false` إلى `true`، فسيحصل على التركيز بعد الـ mount.)

<Sandpack>

```js src/MyInput.js active
import { useEffect, useRef } from 'react';

export default function MyInput({ shouldFocus, value, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (shouldFocus) {
      ref.current.focus();
    }
  }, [shouldFocus]);

  return (
    <input
      ref={ref}
      value={value}
      onChange={onChange}
    />
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const [show, setShow] = useState(false);
  const [firstName, setFirstName] = useState('Taylor');
  const [lastName, setLastName] = useState('Swift');
  const [upper, setUpper] = useState(false);
  const name = firstName + ' ' + lastName;
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} form</button>
      <br />
      <hr />
      {show && (
        <>
          <label>
            Enter your first name:
            <MyInput
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              shouldFocus={true}
            />
          </label>
          <label>
            Enter your last name:
            <MyInput
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              shouldFocus={false}
            />
          </label>
          <p>Hello, <b>{upper ? name.toUpperCase() : name}</b></p>
        </>
      )}
    </>
  );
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

</Solution>

#### أصلح فاصلًا زمنيًا يعمل مرتين {/*fix-an-interval-that-fires-twice*/}

يعرض الـ component `Counter` هذا عدّادًا ينبغي أن يزداد كل ثانية. عند الـ mount، يستدعي [`setInterval`.](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) فيؤدي ذلك إلى تشغيل `onTick` كل ثانية. وتزيد الدالة `onTick` العدّاد.

لكن بدلًا من أن يزداد مرة في الثانية، يزداد مرتين. لماذا يحدث ذلك؟ اكتشف سبب الخطأ وأصلحه.

<Hint>

تذكّر أن `setInterval` تُرجع معرّف الفاصل الزمني (interval ID)، ويمكنك تمريره إلى [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval) لإيقاف الفاصل.

</Hint>

<Sandpack>

```js src/Counter.js active
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function onTick() {
      setCount(c => c + 1);
    }

    setInterval(onTick, 1000);
  }, []);

  return <h1>{count}</h1>;
}
```

```js src/App.js hidden
import { useState } from 'react';
import Counter from './Counter.js';

export default function Form() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} counter</button>
      <br />
      <hr />
      {show && <Counter />}
    </>
  );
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

<Solution>

عندما يكون [الـ Strict Mode](/reference/react/StrictMode) مفعّلًا (كما في بيئات التجربة على هذا الموقع)، يعمل React remount لكل component مرة واحدة أثناء التطوير. وهذا يجعل الفاصل الزمني يُنشأ مرتين، ولهذا يزداد العدّاد مرتين كل ثانية.

لكن سلوك React ليس *سبب* الخطأ: فالخطأ موجود أصلًا في الشيفرة. وسلوك React يجعل الخطأ أكثر وضوحًا. والسبب الحقيقي أن هذا الـ Effect يبدأ عملية لكنه لا يوفّر طريقة لتنظيفها.

لإصلاح هذه الشيفرة، احفظ معرّف الفاصل الزمني الذي تُرجعه `setInterval`، ونفّذ دالة تنظيف (cleanup) باستخدام [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval):

<Sandpack>

```js src/Counter.js active
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function onTick() {
      setCount(c => c + 1);
    }

    const intervalId = setInterval(onTick, 1000);
    return () => clearInterval(intervalId);
  }, []);

  return <h1>{count}</h1>;
}
```

```js src/App.js hidden
import { useState } from 'react';
import Counter from './Counter.js';

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'} counter</button>
      <br />
      <hr />
      {show && <Counter />}
    </>
  );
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

أثناء التطوير، سيظل React يعمل remount للـ component مرة واحدة للتحقق من أنك نفّذت التنظيف جيدًا. وبذلك سيكون هناك استدعاء لـ`setInterval` يتبعه فورًا `clearInterval` ثم `setInterval` مرة أخرى. وفي الإنتاج، لن يكون هناك سوى استدعاء واحد لـ`setInterval`. والسلوك الذي يراه المستخدم في الحالتين واحد: العدّاد يزداد مرة كل ثانية.

</Solution>

#### أصلح الجلب داخل Effect {/*fix-fetching-inside-an-effect*/}

يعرض هذا الـ component السيرة الذاتية للشخص المحدد. ويحمّل السيرة باستدعاء الدالة (function) غير المتزامنة (asynchronous) `fetchBio(person)` عند الـ mount وكلما تغيّر `person`. وتُرجع تلك الدالة غير المتزامنة [promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) يُحَل في النهاية إلى سلسلة نصية (string). وعند انتهاء الجلب، يستدعي `setBio` لعرض تلك السلسلة تحت مربع الاختيار.

<Sandpack>

{/* not the most efficient, but this validation is enabled in the linter only, so it's fine to ignore it here since we know what we're doing */}
```js {expectedErrors: {'react-compiler': [9]}} src/App.js
import { useState, useEffect } from 'react';
import { fetchBio } from './api.js';

export default function Page() {
  const [person, setPerson] = useState('Alice');
  const [bio, setBio] = useState(null);

  useEffect(() => {
    setBio(null);
    fetchBio(person).then(result => {
      setBio(result);
    });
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


هناك خطأ في هذه الشيفرة. ابدأ باختيار "Alice". ثم اختر "Bob" ثم اختر "Taylor" فور ذلك. إذا فعلت هذا بسرعة كافية، فستلاحظ الخطأ: Taylor محدد، لكن الفقرة أدناه تقول "This is Bob's bio."

لماذا يحدث هذا؟ أصلح الخطأ داخل هذا الـ Effect.

<Hint>

إذا كان الـ Effect يجلب شيئًا بشكل غير متزامن، فهو يحتاج عادةً إلى تنظيف.

</Hint>

<Solution>

لإثارة الخطأ، يجب أن تحدث الأمور بهذا الترتيب:

- اختيار `'Bob'` يُطلق `fetchBio('Bob')`
- اختيار `'Taylor'` يُطلق `fetchBio('Taylor')`
- **ينتهي جلب `'Taylor'` *قبل* جلب `'Bob'`**
- يستدعي الـ Effect من الـ render الخاص بـ`'Taylor'` الدالة `setBio('This is Taylor’s bio')`
- ينتهي جلب `'Bob'`
- يستدعي الـ Effect من الـ render الخاص بـ`'Bob'` الدالة `setBio('This is Bob’s bio')`

ولهذا ترى سيرة Bob مع أن Taylor هو المحدد. تُسمّى الأخطاء من هذا النوع [حالات التسابق (race condition)](https://en.wikipedia.org/wiki/Race_condition) لأن عمليتين غير متزامنتين "تتسابقان" مع بعضهما، وقد تصلان بترتيب غير متوقع.

لإصلاح حالة التسابق هذه، أضف دالة تنظيف (cleanup):

<Sandpack>

{/* not the most efficient, but this validation is enabled in the linter only, so it's fine to ignore it here since we know what we're doing */}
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

لـ Effect كل render متغير (variable) خاص به هو `ignore`. في البداية يُضبط المتغير `ignore` على `false`. لكن إذا نُظِّف Effect (كما عند اختيار شخص آخر)، يصبح متغيره `ignore` مساويًا `true`. وهكذا لم يعد يهم بأي ترتيب تنتهي الطلبات (request). فالـ Effect الخاص بالشخص الأخير وحده ستكون `ignore` فيه `false`، فيستدعي `setBio(result)`. أما الـ Effects السابقة فقد نُظِّفت، لذلك سيمنعها الفحص `if (!ignore)` من استدعاء `setBio`:

- اختيار `'Bob'` يُطلق `fetchBio('Bob')`
- اختيار `'Taylor'` يُطلق `fetchBio('Taylor')` **ويُنظّف الـ Effect السابق (الخاص بـ Bob)**
- ينتهي جلب `'Taylor'` *قبل* جلب `'Bob'`
- يستدعي الـ Effect من الـ render الخاص بـ`'Taylor'` الدالة `setBio('This is Taylor’s bio')`
- ينتهي جلب `'Bob'`
- **لا يفعل الـ Effect من الـ render الخاص بـ`'Bob'` شيئًا لأن علامته `ignore` ضُبطت على `true`**

بالإضافة إلى تجاهل نتيجة استدعاء API قديم، يمكنك أيضًا استخدام [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) لإلغاء الطلبات التي لم تعد مطلوبة. لكن هذا وحده لا يكفي للحماية من حالات التسابق. فقد تُسلسَل خطوات غير متزامنة أخرى بعد الجلب، لذلك فإن استخدام علامة صريحة مثل `ignore` هو الطريقة الأكثر موثوقية لإصلاح هذا النوع من المشكلات.

</Solution>

</Challenges>
