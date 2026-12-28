---
title: 'المزامنة باستخدام التأثيرات'
---

<Intro>

تحتاج بعض المكوّنات (components) إلى المزامنة مع أنظمة خارجية. فمثلًا، قد ترغب في التحكم في مكوّن غير تابع لـ React بناءً على حالة React، أو إنشاء اتصال بخادم، أو إرسال سجل تحليلات عندما يظهر مكوّن على الشاشة. تتيح لك *التأثيرات (Effects)* تشغيل بعض الشيفرة بعد التصيير (render) كي تزامن مكوّنك مع نظام خارج React.

</Intro>

<YouWillLearn>

- ما هي التأثيرات
- كيف تختلف التأثيرات عن الأحداث
- كيف تعلن عن تأثير في مكوّنك
- كيف تتخطى إعادة تشغيل التأثير دون داعٍ
- لماذا تعمل التأثيرات مرتين أثناء التطوير وكيف تعالج ذلك

</YouWillLearn>

## ما التأثيرات وكيف تختلف عن الأحداث؟ {/*what-are-effects-and-how-are-they-different-from-events*/}

قبل الوصول إلى التأثيرات، تحتاج إلى الإلمام بنوعين من المنطق داخل مكوّنات React:

- **شيفرة التصيير** (قُدِّمت في [وصف واجهة المستخدم](/learn/describing-the-ui)) توجد في المستوى الأعلى من مكوّنك. هنا تأخذ الخصائص (props) والحالة (state) وتحوّلها وتُرجع JSX الذي تريد رؤيته على الشاشة. [يجب أن تكون شيفرة التصيير نقية.](/learn/keeping-components-pure) فهي، مثل صيغة رياضية، ينبغي أن *تحسب* النتيجة فقط، دون أن تفعل أي شيء آخر.

- **معالجات الأحداث** (قُدِّمت في [إضافة التفاعلية](/learn/adding-interactivity)) هي دوال متداخلة داخل مكوّناتك *تفعل* أشياء ولا تكتفي بحسابها. قد يحدّث معالج الحدث حقل إدخال، أو يرسل طلب HTTP POST لشراء منتج، أو ينقل المستخدم إلى شاشة أخرى. وتحتوي معالجات الأحداث على ["آثار جانبية"](https://en.wikipedia.org/wiki/Side_effect_(computer_science)) (فهي تغيّر حالة البرنامج) ناتجة عن إجراء معيّن من المستخدم (مثل النقر على زر أو الكتابة).

وأحيانًا لا يكفي هذا. تأمّل مكوّن `ChatRoom` الذي يجب أن يتصل بخادم الدردشة كلما كان ظاهرًا على الشاشة. الاتصال بخادم ليس حسابًا نقيًا (فهو أثر جانبي)، ولذلك لا يمكن أن يحدث أثناء التصيير. لكن لا يوجد حدث واحد محدد مثل نقرة يتسبب في عرض `ChatRoom`.

**تتيح لك *التأثيرات* تحديد آثار جانبية ناتجة عن التصيير نفسه، لا عن حدث معيّن.** إرسال رسالة في الدردشة *حدث* لأنه ناتج مباشرةً عن نقر المستخدم على زر محدد. أما إنشاء اتصال بالخادم فهو *تأثير* لأنه ينبغي أن يحدث بغض النظر عن التفاعل الذي تسبب في ظهور المكوّن. تعمل التأثيرات في نهاية [الالتزام (commit)](/learn/render-and-commit) بعد تحديث الشاشة. وهذا وقت مناسب لمزامنة مكوّنات React مع نظام خارجي (مثل الشبكة أو مكتبة طرف ثالث).

<Note>

هنا وفيما يلي من هذا النص، تشير كلمة "تأثير" (Effect) بحرف E كبير إلى تعريف React المحدد أعلاه، أي أثر جانبي ناتج عن التصيير. وللإشارة إلى المفهوم البرمجي الأوسع سنقول "أثر جانبي".

</Note>


## قد لا تحتاج إلى تأثير {/*you-might-not-need-an-effect*/}

**لا تتعجل في إضافة تأثيرات إلى مكوّناتك.** تذكّر أن التأثيرات تُستخدم عادةً "للخروج" من شيفرة React والمزامنة مع نظام *خارجي*. ويشمل ذلك واجهات المتصفح البرمجية وأدوات الطرف الثالث والشبكة وغيرها. وإذا كان تأثيرك يعدّل بعض الحالة بناءً على حالة أخرى فقط، فـ[قد لا تحتاج إلى تأثير.](/learn/you-might-not-need-an-effect)

## كيف تكتب تأثيرًا {/*how-to-write-an-effect*/}

لكتابة تأثير، اتبع هذه الخطوات الثلاث:

1. **أعلن عن تأثير.** افتراضيًا، سيعمل تأثيرك بعد كل [التزام (commit)](/learn/render-and-commit).
2. **حدّد تبعيات التأثير.** ينبغي لمعظم التأثيرات ألا يُعاد تشغيلها إلا *عند الحاجة*، لا بعد كل تصيير. فمثلًا، ينبغي ألا تعمل حركة الظهور التدريجي (fade-in) إلا عند ظهور المكوّن. والاتصال بغرفة دردشة وقطع الاتصال بها ينبغي ألا يحدثا إلا عند ظهور المكوّن واختفائه، أو عند تغيّر غرفة الدردشة. ستتعلم كيف تتحكم في ذلك بتحديد *التبعيات.*
3. **أضف التنظيف إذا لزم.** تحتاج بعض التأثيرات إلى تحديد كيفية إيقاف ما كانت تفعله أو التراجع عنه أو تنظيفه. فمثلًا، "الاتصال" يحتاج إلى "قطع الاتصال"، و"الاشتراك" يحتاج إلى "إلغاء الاشتراك"، و"الجلب" يحتاج إلى "الإلغاء" أو "التجاهل". ستتعلم كيف تفعل ذلك بإرجاع *دالة تنظيف*.

لننظر إلى كل خطوة من هذه الخطوات بالتفصيل.

### الخطوة 1: أعلن عن تأثير {/*step-1-declare-an-effect*/}

للإعلان عن تأثير في مكوّنك، استورد [الخطّاف `useEffect`](/reference/react/useEffect) من React:

```js
import { useEffect } from 'react';
```

ثم استدعِه في المستوى الأعلى من مكوّنك وضع بعض الشيفرة داخل التأثير:

```js {2-4}
function MyComponent() {
  useEffect(() => {
    // Code here will run after *every* render
  });
  return <div />;
}
```

في كل مرة يُصيَّر فيها مكوّنك، سيحدّث React الشاشة *ثم* يشغّل الشيفرة داخل `useEffect`. بعبارة أخرى، **يؤخّر `useEffect` تشغيل جزء من الشيفرة إلى أن ينعكس ذلك التصيير على الشاشة.**

لنرَ كيف يمكنك استخدام تأثير للمزامنة مع نظام خارجي. تأمّل مكوّن React باسم `<VideoPlayer>`. سيكون من الجميل التحكم في تشغيله أو إيقافه مؤقتًا بتمرير الخاصية `isPlaying` إليه:

```js
<VideoPlayer isPlaying={isPlaying} />;
```

يصيّر مكوّن `VideoPlayer` المخصص الوسم المدمج في المتصفح [`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video):

```js
function VideoPlayer({ src, isPlaying }) {
  // TODO: do something with isPlaying
  return <video src={src} />;
}
```

لكن وسم `<video>` في المتصفح لا يملك خاصية `isPlaying`. والطريقة الوحيدة للتحكم فيه هي استدعاء الدالتين [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) يدويًا على عنصر DOM. **تحتاج إلى مزامنة قيمة الخاصية `isPlaying`، التي تخبرنا ما إذا كان الفيديو _ينبغي_ أن يعمل حاليًا، مع استدعاءات مثل `play()` و`pause()`.**

سنحتاج أولًا إلى [الحصول على مرجع (ref)](/learn/manipulating-the-dom-with-refs) لعقدة DOM الخاصة بـ`<video>`.

قد تميل إلى محاولة استدعاء `play()` أو `pause()` أثناء التصيير، لكن هذا غير صحيح:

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

سبب عدم صحة هذه الشيفرة أنها تحاول فعل شيء بعقدة DOM أثناء التصيير. في React، [ينبغي أن يكون التصيير حسابًا نقيًا](/learn/keeping-components-pure) لـ JSX، وألا يتضمن آثارًا جانبية مثل تعديل DOM.

علاوةً على ذلك، عندما يُستدعى `VideoPlayer` للمرة الأولى، لا يكون DOM الخاص به موجودًا بعد! فلا توجد عقدة DOM لاستدعاء `play()` أو `pause()` عليها، لأن React لا يعرف أي DOM يجب إنشاؤه إلى أن تُرجع JSX.

الحل هنا هو **تغليف الأثر الجانبي بـ`useEffect` لنقله خارج حساب التصيير:**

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

بتغليف تحديث DOM داخل تأثير، تتيح لـ React تحديث الشاشة أولًا. ثم يعمل تأثيرك.

عندما يُصيَّر مكوّن `VideoPlayer` (سواء في المرة الأولى أو عند إعادة تصييره)، ستحدث عدة أشياء. أولًا، سيحدّث React الشاشة، ويضمن وجود وسم `<video>` في DOM بالخصائص الصحيحة. ثم سيشغّل React تأثيرك. وأخيرًا، سيستدعي تأثيرك `play()` أو `pause()` بحسب قيمة `isPlaying`.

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

في هذا المثال، كان "النظام الخارجي" الذي زامنتَه مع حالة React هو واجهة الوسائط في المتصفح. ويمكنك استخدام نهج مشابه لتغليف شيفرة قديمة غير تابعة لـ React (مثل إضافات jQuery) داخل مكوّنات React تصريحية.

لاحظ أن التحكم في مشغّل فيديو أكثر تعقيدًا بكثير في الواقع. فقد يفشل استدعاء `play()`، وقد يشغّل المستخدم الفيديو أو يوقفه مؤقتًا بأدوات التحكم المدمجة في المتصفح، وهكذا. وهذا المثال مبسّط جدًا وغير مكتمل.

<Pitfall>

افتراضيًا، تعمل التأثيرات بعد *كل* تصيير. ولهذا فإن شيفرة كهذه **ستنتج حلقة لا نهائية:**

```js
const [count, setCount] = useState(0);
useEffect(() => {
  setCount(count + 1);
});
```

تعمل التأثيرات *نتيجةً* للتصيير. وضبط الحالة *يُطلق* التصيير. وضبط الحالة فورًا داخل تأثير أشبه بتوصيل مقبس كهرباء بنفسه. يعمل التأثير، فيضبط الحالة، مما يسبب إعادة تصيير، فيعمل التأثير مرة أخرى، فيضبط الحالة من جديد، مما يسبب إعادة تصيير أخرى، وهكذا.

ينبغي للتأثيرات عادةً أن تزامن مكوّناتك مع نظام *خارجي*. وإذا لم يكن هناك نظام خارجي وكنت تريد فقط تعديل بعض الحالة بناءً على حالة أخرى، فـ[قد لا تحتاج إلى تأثير.](/learn/you-might-not-need-an-effect)

</Pitfall>

### الخطوة 2: حدّد تبعيات التأثير {/*step-2-specify-the-effect-dependencies*/}

افتراضيًا، تعمل التأثيرات بعد *كل* تصيير. وغالبًا **ليس هذا ما تريده:**

- أحيانًا يكون بطيئًا. فالمزامنة مع نظام خارجي ليست فورية دائمًا، وقد ترغب في تخطيها ما لم تكن ضرورية. فمثلًا، لا تريد إعادة الاتصال بخادم الدردشة عند كل ضغطة مفتاح.
- وأحيانًا يكون خاطئًا. فمثلًا، لا تريد إطلاق حركة الظهور التدريجي للمكوّن عند كل ضغطة مفتاح. فينبغي أن تعمل الحركة مرة واحدة فقط عند ظهور المكوّن لأول مرة.

لتوضيح المشكلة، إليك المثال السابق مع بعض استدعاءات `console.log` وحقل إدخال نصي يحدّث حالة المكوّن الأب. لاحظ كيف تؤدي الكتابة إلى إعادة تشغيل التأثير:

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

يمكنك إخبار React بأن **يتخطى إعادة تشغيل التأثير دون داعٍ** بتحديد مصفوفة من *التبعيات* وسيطًا ثانيًا لاستدعاء `useEffect`. ابدأ بإضافة مصفوفة `[]` فارغة إلى المثال أعلاه في السطر 14:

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

المشكلة أن الشيفرة داخل تأثيرك *تعتمد على* الخاصية `isPlaying` لتقرر ما تفعله، لكن هذه التبعية لم تُعلَن صراحةً. لإصلاح هذه المشكلة، أضف `isPlaying` إلى مصفوفة التبعيات:

```js {2,7}
  useEffect(() => {
    if (isPlaying) { // It's used here...
      // ...
    } else {
      // ...
    }
  }, [isPlaying]); // ...so it must be declared here!
```

الآن أُعلنت جميع التبعيات، فلا يظهر خطأ. وتحديد `[isPlaying]` مصفوفةً للتبعيات يخبر React بأن عليه تخطي إعادة تشغيل تأثيرك إذا كانت `isPlaying` كما كانت في التصيير السابق. ومع هذا التغيير، لا تؤدي الكتابة في حقل الإدخال إلى إعادة تشغيل التأثير، لكن الضغط على تشغيل/إيقاف مؤقت يفعل ذلك:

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

يمكن أن تحتوي مصفوفة التبعيات على عدة تبعيات. ولن يتخطى React إعادة تشغيل التأثير إلا إذا كانت *جميع* التبعيات التي حددتها لها القيم نفسها تمامًا كما كانت في التصيير السابق. ويقارن React قيم التبعيات باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). راجع [مرجع `useEffect`](/reference/react/useEffect#reference) للتفاصيل.

**لاحظ أنك لا تستطيع "اختيار" تبعياتك.** ستحصل على خطأ من أداة الفحص (lint) إذا لم تتطابق التبعيات التي حددتها مع ما يتوقعه React بناءً على الشيفرة داخل تأثيرك. وهذا يساعد على اكتشاف كثير من الأخطاء في شيفرتك. وإذا كنت لا تريد إعادة تشغيل بعض الشيفرة، فـ[*عدّل شيفرة التأثير نفسها* بحيث لا "تحتاج" إلى تلك التبعية.](/learn/lifecycle-of-reactive-effects#what-to-do-when-you-dont-want-to-re-synchronize)

<Pitfall>

يختلف السلوك بين عدم وجود مصفوفة تبعيات ووجود مصفوفة تبعيات *فارغة* `[]`:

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

سنلقي نظرة فاحصة على معنى "التركيب" (mount) في الخطوة التالية.

</Pitfall>

<DeepDive>

#### لماذا حُذف المرجع من مصفوفة التبعيات؟ {/*why-was-the-ref-omitted-from-the-dependency-array*/}

يستخدم هذا التأثير `ref` و`isPlaying` معًا، لكن `isPlaying` وحدها هي المعلنة تبعيةً:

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

والسبب أن كائن `ref` له *هوية ثابتة:* يضمن React أنك [ستحصل دائمًا على الكائن نفسه](/reference/react/useRef#returns) من استدعاء `useRef` نفسه في كل تصيير. فهو لا يتغير أبدًا، ولذلك لن يتسبب بذاته في إعادة تشغيل التأثير. وبالتالي لا يهم إن أدرجته أم لا. وإدراجه جائز أيضًا:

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

كما أن [دوال الضبط (`set` functions)](/reference/react/useState#setstate) التي يُرجعها `useState` لها هوية ثابتة أيضًا، ولذلك سترى كثيرًا أنها تُحذف من التبعيات كذلك. وإذا سمحت لك أداة الفحص بحذف تبعية دون أخطاء، فحذفها آمن.

لا يعمل حذف التبعيات الثابتة إلا عندما تستطيع أداة الفحص "رؤية" أن الكائن ثابت. فمثلًا، إذا مُرّر `ref` من مكوّن أب، فسيتعين عليك تحديده في مصفوفة التبعيات. لكن هذا أمر جيد لأنك لا تستطيع معرفة ما إذا كان المكوّن الأب يمرّر المرجع نفسه دائمًا، أم يمرّر أحد عدة مراجع بشكل شرطي. ولذلك سيعتمد تأثيرك _فعلًا_ على المرجع الذي يُمرَّر.

</DeepDive>

### الخطوة 3: أضف التنظيف إذا لزم {/*step-3-add-cleanup-if-needed*/}

تأمّل مثالًا مختلفًا. أنت تكتب مكوّن `ChatRoom` الذي يحتاج إلى الاتصال بخادم الدردشة عند ظهوره. وقد أُعطيتَ واجهة `createConnection()` تُرجع كائنًا له الدالتان `connect()` و`disconnect()`. كيف تُبقي المكوّن متصلًا ما دام معروضًا للمستخدم؟

ابدأ بكتابة منطق التأثير:

```js
useEffect(() => {
  const connection = createConnection();
  connection.connect();
});
```

سيكون الاتصال بالدردشة بعد كل إعادة تصيير بطيئًا، لذلك تضيف مصفوفة التبعيات:

```js {4}
useEffect(() => {
  const connection = createConnection();
  connection.connect();
}, []);
```

**لا تستخدم الشيفرة داخل التأثير أي خصائص أو حالة، ولذلك فإن مصفوفة تبعياتك هي `[]` (فارغة). وهذا يخبر React بأن يشغّل هذه الشيفرة فقط عندما "يُركَّب" المكوّن (mount)، أي عندما يظهر على الشاشة لأول مرة.**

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

لا يعمل هذا التأثير إلا عند التركيب، لذلك قد تتوقع أن تُطبع `"✅ Connecting..."` مرة واحدة في وحدة التحكم. **لكن إذا فحصت وحدة التحكم، فستجد أن `"✅ Connecting..."` تُطبع مرتين. لماذا يحدث ذلك؟**

تخيّل أن مكوّن `ChatRoom` جزء من تطبيق أكبر فيه شاشات كثيرة مختلفة. يبدأ المستخدم رحلته في صفحة `ChatRoom`. يُركَّب المكوّن ويستدعي `connection.connect()`. ثم تخيّل أن المستخدم ينتقل إلى شاشة أخرى، مثل صفحة الإعدادات. فيُزال مكوّن `ChatRoom` (unmount). وأخيرًا ينقر المستخدم على "رجوع" فيُركَّب `ChatRoom` من جديد. سيُنشئ هذا اتصالًا ثانيًا، لكن الاتصال الأول لم يُغلق قط! ومع تنقّل المستخدم عبر التطبيق، ستظل الاتصالات تتراكم.

من السهل إغفال أخطاء كهذه دون اختبار يدوي واسع. ولمساعدتك على اكتشافها بسرعة، يعيد React أثناء التطوير تركيب كل مكوّن مرة واحدة فور تركيبه الأول.

إن رؤية سجل `"✅ Connecting..."` مرتين تساعدك على ملاحظة المشكلة الحقيقية: شيفرتك لا تغلق الاتصال عند إزالة المكوّن.

لإصلاح المشكلة، أرجِع *دالة تنظيف* من تأثيرك:

```js {4-6}
  useEffect(() => {
    const connection = createConnection();
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, []);
```

سيستدعي React دالة التنظيف الخاصة بك قبل كل مرة يعمل فيها التأثير من جديد، ومرة أخيرة عند إزالة المكوّن. لنرَ ما يحدث عند تنفيذ دالة التنظيف:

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

**هذا هو السلوك الصحيح أثناء التطوير.** بإعادة تركيب مكوّنك، يتحقق React من أن الانتقال بعيدًا ثم الرجوع لن يكسر شيفرتك. وقطع الاتصال ثم الاتصال مجددًا هو بالضبط ما ينبغي أن يحدث! وعندما تنفّذ التنظيف جيدًا، ينبغي ألا يكون هناك فرق يراه المستخدم بين تشغيل التأثير مرة واحدة وبين تشغيله ثم تنظيفه ثم تشغيله مرة أخرى. هناك زوج إضافي من استدعاءات الاتصال/قطع الاتصال لأن React يفحص شيفرتك بحثًا عن الأخطاء أثناء التطوير. وهذا أمر طبيعي، فلا تحاول التخلص منه!

**في الإنتاج، ستُطبع `"✅ Connecting..."` مرة واحدة فقط.** تحدث إعادة تركيب المكوّنات أثناء التطوير فقط لمساعدتك على إيجاد التأثيرات التي تحتاج إلى تنظيف. ويمكنك إيقاف [الوضع الصارم (Strict Mode)](/reference/react/StrictMode) لتعطيل سلوك التطوير هذا، لكننا نوصي بإبقائه مفعّلًا. فهو يتيح لك إيجاد كثير من الأخطاء مثل الخطأ أعلاه.

## كيف تتعامل مع تشغيل التأثير مرتين أثناء التطوير؟ {/*how-to-handle-the-effect-firing-twice-in-development*/}

يعيد React تركيب مكوّناتك عمدًا أثناء التطوير لإيجاد أخطاء كالتي في المثال الأخير. **السؤال الصحيح ليس "كيف أشغّل التأثير مرة واحدة"، بل "كيف أصلح تأثيري ليعمل بعد إعادة التركيب".**

عادةً تكون الإجابة بتنفيذ دالة التنظيف. ينبغي لدالة التنظيف أن توقف كل ما كان التأثير يفعله أو تتراجع عنه. والقاعدة العامة أن المستخدم ينبغي ألا يستطيع التمييز بين تشغيل التأثير مرة واحدة (كما في الإنتاج) وبين تسلسل _إعداد ← تنظيف ← إعداد_ (كما سترى أثناء التطوير).

معظم التأثيرات التي ستكتبها ستندرج في أحد الأنماط الشائعة أدناه.

<Pitfall>

#### لا تستخدم المراجع لمنع تشغيل التأثيرات {/*dont-use-refs-to-prevent-effects-from-firing*/}

من المآزق الشائعة عند محاولة منع تشغيل التأثيرات مرتين أثناء التطوير استخدام `ref` لمنع التأثير من العمل أكثر من مرة. فمثلًا، يمكنك "إصلاح" الخطأ أعلاه باستخدام `useRef`:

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

لإصلاح الخطأ، لا يكفي جعل التأثير يعمل مرة واحدة فقط. فيجب أن يعمل التأثير بعد إعادة التركيب، أي أن الاتصال يحتاج إلى التنظيف كما في الحل أعلاه.

اطّلع على الأمثلة أدناه لمعرفة كيفية التعامل مع الأنماط الشائعة.

</Pitfall>

### التحكم في عناصر واجهة غير تابعة لـ React {/*controlling-non-react-widgets*/}

أحيانًا تحتاج إلى إضافة عناصر واجهة مستخدم (widgets) غير مكتوبة بـ React. فمثلًا، لنفترض أنك تضيف مكوّن خريطة إلى صفحتك. له دالة `setZoomLevel()`، وتريد إبقاء مستوى التكبير متزامنًا مع متغير الحالة `zoomLevel` في شيفرة React الخاصة بك. سيبدو تأثيرك مشابهًا لهذا:

```js
useEffect(() => {
  const map = mapRef.current;
  map.setZoomLevel(zoomLevel);
}, [zoomLevel]);
```

لاحظ أنه لا حاجة إلى تنظيف في هذه الحالة. أثناء التطوير، سيستدعي React التأثير مرتين، لكن هذا ليس مشكلة لأن استدعاء `setZoomLevel` مرتين بالقيمة نفسها لا يفعل شيئًا. قد يكون أبطأ قليلًا، لكن هذا لا يهم لأنه لن يعيد التركيب دون داعٍ في الإنتاج.

قد لا تسمح بعض الواجهات البرمجية باستدعائها مرتين متتاليتين. فمثلًا، ترمي الدالة [`showModal`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) الخاصة بالعنصر المدمج [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement) خطأً إذا استدعيتَها مرتين. نفّذ دالة التنظيف واجعلها تغلق مربع الحوار:

```js {4}
useEffect(() => {
  const dialog = dialogRef.current;
  dialog.showModal();
  return () => dialog.close();
}, []);
```

أثناء التطوير، سيستدعي تأثيرك `showModal()`، ثم `close()` فورًا، ثم `showModal()` مرة أخرى. وسلوكه الذي يراه المستخدم هو نفسه عند استدعاء `showModal()` مرة واحدة، كما سترى في الإنتاج.

### الاشتراك في الأحداث {/*subscribing-to-events*/}

إذا كان تأثيرك يشترك في شيء ما، فينبغي لدالة التنظيف أن تلغي الاشتراك:

```js {6}
useEffect(() => {
  function handleScroll(e) {
    console.log(window.scrollX, window.scrollY);
  }
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

أثناء التطوير، سيستدعي تأثيرك `addEventListener()`، ثم `removeEventListener()` فورًا، ثم `addEventListener()` مرة أخرى بالمعالج نفسه. وبذلك لن يكون هناك سوى اشتراك واحد نشط في كل مرة. وسلوكه الذي يراه المستخدم هو نفسه عند استدعاء `addEventListener()` مرة واحدة، كما في الإنتاج.

### تشغيل الحركات {/*triggering-animations*/}

إذا كان تأثيرك يُدخل شيئًا بحركة، فينبغي لدالة التنظيف أن تعيد الحركة إلى قيمها الأولية:

```js {4-6}
useEffect(() => {
  const node = ref.current;
  node.style.opacity = 1; // Trigger the animation
  return () => {
    node.style.opacity = 0; // Reset to the initial value
  };
}, []);
```

أثناء التطوير، ستُضبط الشفافية (opacity) على `1`، ثم على `0`، ثم على `1` مرة أخرى. وينبغي أن يكون سلوكه الذي يراه المستخدم هو نفسه عند ضبطها على `1` مباشرةً، وهو ما سيحدث في الإنتاج. وإذا كنت تستخدم مكتبة حركات من طرف ثالث تدعم الحركات الانتقالية (tweening)، فينبغي لدالة التنظيف أن تعيد المخطط الزمني (timeline) إلى حالته الأولية.

### جلب البيانات {/*fetching-data*/}

إذا كان تأثيرك يجلب شيئًا، فينبغي لدالة التنظيف إما أن [تلغي الجلب](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) أو تتجاهل نتيجته:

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

لا يمكنك "التراجع" عن طلب شبكة حدث بالفعل، لكن ينبغي لدالة التنظيف أن تضمن ألا يستمر الجلب الذي _لم يعد ذا صلة_ في التأثير في تطبيقك. فإذا تغيّر `userId` من `'Alice'` إلى `'Bob'`، فإن التنظيف يضمن تجاهل استجابة `'Alice'` حتى لو وصلت بعد `'Bob'`.

**أثناء التطوير، سترى طلبي جلب في تبويب الشبكة (Network).** ليس في ذلك أي خطأ. فبالنهج أعلاه، سيُنظَّف التأثير الأول فورًا، فتُضبط نسخته من المتغير `ignore` على `true`. وهكذا، حتى مع وجود طلب إضافي، لن يؤثر في الحالة بفضل الفحص `if (!ignore)`.

**في الإنتاج، سيكون هناك طلب واحد فقط.** وإذا كان الطلب الثاني أثناء التطوير يزعجك، فأفضل نهج هو استخدام حل يزيل تكرار الطلبات ويخزّن استجاباتها مؤقتًا بين المكوّنات:

```js
function TodoList() {
  const todos = useSomeDataLibrary(`/api/user/${userId}/todos`);
  // ...
```

لن يحسّن هذا تجربة التطوير فحسب، بل سيجعل تطبيقك يبدو أسرع أيضًا. فمثلًا، لن يضطر المستخدم الذي يضغط زر الرجوع إلى انتظار تحميل بعض البيانات مرة أخرى لأنها ستكون مخزّنة مؤقتًا. ويمكنك إما بناء ذاكرة تخزين مؤقت كهذه بنفسك أو استخدام أحد البدائل الكثيرة للجلب اليدوي داخل التأثيرات.

<DeepDive>

#### ما البدائل الجيدة لجلب البيانات داخل التأثيرات؟ {/*what-are-good-alternatives-to-data-fetching-in-effects*/}

كتابة استدعاءات `fetch` داخل التأثيرات [طريقة شائعة لجلب البيانات](https://www.robinwieruch.de/react-hooks-fetch-data/)، خصوصًا في التطبيقات التي تعمل بالكامل على جهة العميل. لكن هذا نهج يدوي جدًا وله عيوب كبيرة:

- **التأثيرات لا تعمل على الخادم.** وهذا يعني أن HTML الأولي المصيَّر على الخادم لن يتضمن سوى حالة تحميل دون بيانات. وسيتعين على جهاز العميل تنزيل كل JavaScript وتصيير تطبيقك ليكتشف أنه يحتاج الآن إلى تحميل البيانات. وهذا ليس فعّالًا جدًا.
- **الجلب مباشرةً داخل التأثيرات يسهّل إنشاء "شلالات الشبكة" (network waterfalls).** فتصيّر المكوّن الأب، فيجلب بعض البيانات، ثم يصيّر المكوّنات الأبناء، ثم تبدأ هي بجلب بياناتها. وإذا لم تكن الشبكة سريعة جدًا، فهذا أبطأ بكثير من جلب جميع البيانات بالتوازي.
- **الجلب مباشرةً داخل التأثيرات يعني عادةً أنك لا تحمّل البيانات مسبقًا ولا تخزّنها مؤقتًا.** فمثلًا، إذا أُزيل المكوّن ثم رُكِّب مرة أخرى، فسيتعين عليه جلب البيانات من جديد.
- **إنه غير مريح في الاستخدام.** فهناك قدر لا بأس به من الشيفرة المتكررة (boilerplate) عند كتابة استدعاءات `fetch` بطريقة لا تعاني من أخطاء مثل [حالات التسابق (race conditions).](https://maxrozen.com/race-conditions-fetching-data-react-with-useeffect)

قائمة العيوب هذه ليست خاصة بـ React. فهي تنطبق على جلب البيانات عند التركيب بأي مكتبة. وكما هو الحال مع التوجيه (routing)، فليس من السهل إتقان جلب البيانات، لذلك نوصي بالنُّهُج التالية:

- **إذا كنت تستخدم [إطار عمل](/learn/creating-a-react-app#full-stack-frameworks)، فاستخدم آلية جلب البيانات المدمجة فيه.** تتضمن أُطر عمل React الحديثة آليات متكاملة لجلب البيانات فعّالة ولا تعاني من المآزق أعلاه.
- **وإلا، ففكّر في استخدام ذاكرة تخزين مؤقت على جهة العميل أو بنائها.** تشمل الحلول المفتوحة المصدر الشائعة [TanStack Query](https://tanstack.com/query/latest) و[useSWR](https://swr.vercel.app/) و[React Router](https://reactrouter.com/). ويمكنك بناء حلك الخاص أيضًا، وفي هذه الحالة ستستخدم التأثيرات في الخلفية، لكن مع إضافة منطق لإزالة تكرار الطلبات وتخزين الاستجابات مؤقتًا وتجنّب شلالات الشبكة (بتحميل البيانات مسبقًا أو رفع متطلبات البيانات إلى المسارات).

يمكنك مواصلة جلب البيانات مباشرةً داخل التأثيرات إذا لم يناسبك أي من هذين النهجين.

</DeepDive>

### إرسال بيانات التحليلات {/*sending-analytics*/}

تأمّل هذه الشيفرة التي ترسل حدث تحليلات عند زيارة الصفحة:

```js
useEffect(() => {
  logVisit(url); // Sends a POST request
}, [url]);
```

أثناء التطوير، ستُستدعى `logVisit` مرتين لكل عنوان URL، ولذلك قد تميل إلى محاولة إصلاح ذلك. **نوصي بإبقاء هذه الشيفرة كما هي.** وكما في الأمثلة السابقة، لا يوجد فرق في السلوك *يراه المستخدم* بين تشغيلها مرة واحدة وتشغيلها مرتين. ومن الناحية العملية، ينبغي ألا تفعل `logVisit` شيئًا أثناء التطوير لأنك لا تريد أن تشوّه سجلات أجهزة التطوير مقاييس الإنتاج. ويُعاد تركيب مكوّنك في كل مرة تحفظ ملفه، فيسجّل زيارات إضافية أثناء التطوير على أي حال.

**في الإنتاج، لن تكون هناك سجلات زيارة مكررة.**

لتصحيح أخطاء أحداث التحليلات التي ترسلها، يمكنك نشر تطبيقك في بيئة تجريبية (staging) تعمل بوضع الإنتاج، أو تعطيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode) وفحوص إعادة التركيب الخاصة بالتطوير مؤقتًا. ويمكنك أيضًا إرسال التحليلات من معالجات أحداث تغيّر المسار بدلًا من التأثيرات. ولتحليلات أدق، يمكن لـ[مراقبات التقاطع (intersection observers)](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) أن تساعد في تتبّع المكوّنات الموجودة في منفذ العرض (viewport) ومدة بقائها ظاهرة.

### ليس تأثيرًا: تهيئة التطبيق {/*not-an-effect-initializing-the-application*/}

بعض المنطق ينبغي أن يعمل مرة واحدة فقط عند بدء التطبيق. يمكنك وضعه خارج مكوّناتك:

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

### ليس تأثيرًا: شراء منتج {/*not-an-effect-buying-a-product*/}

أحيانًا، حتى لو كتبت دالة تنظيف، لا توجد طريقة لمنع العواقب التي يراها المستخدم عند تشغيل التأثير مرتين. فمثلًا، ربما يرسل تأثيرك طلب POST مثل شراء منتج:

```js {2-3}
useEffect(() => {
  // 🔴 Wrong: This Effect fires twice in development, exposing a problem in the code.
  fetch('/api/buy', { method: 'POST' });
}, []);
```

لن ترغب في شراء المنتج مرتين. لكن هذا أيضًا هو سبب عدم وضع هذا المنطق داخل تأثير. ماذا لو انتقل المستخدم إلى صفحة أخرى ثم ضغط "رجوع"؟ سيعمل تأثيرك مرة أخرى. أنت لا تريد شراء المنتج عندما *يزور* المستخدم صفحة، بل عندما *ينقر* زر الشراء.

الشراء ليس ناتجًا عن التصيير، بل عن تفاعل محدد. وينبغي أن يعمل فقط عندما يضغط المستخدم الزر. **احذف التأثير وانقل طلب `/api/buy` إلى معالج حدث زر الشراء:**

```js {2-3}
  function handleClick() {
    // ✅ Buying is an event because it is caused by a particular interaction.
    fetch('/api/buy', { method: 'POST' });
  }
```

**وهذا يوضح أنه إذا كانت إعادة التركيب تكسر منطق تطبيقك، فهذا يكشف عادةً أخطاءً موجودة.** من منظور المستخدم، ينبغي ألا تختلف زيارة صفحة عن زيارتها ثم النقر على رابط ثم الضغط على "رجوع" لعرض الصفحة مرة أخرى. ويتحقق React من أن مكوّناتك تلتزم بهذا المبدأ بإعادة تركيبها مرة واحدة أثناء التطوير.

## جمع كل شيء معًا {/*putting-it-all-together*/}

يمكن أن تساعدك هذه الساحة التجريبية على "تكوين إحساس" بكيفية عمل التأثيرات عمليًا.

يستخدم هذا المثال [`setTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/setTimeout) لجدولة سجل في وحدة التحكم بنص الإدخال يظهر بعد ثلاث ثوانٍ من تشغيل التأثير. وتلغي دالة التنظيف المهلة المعلّقة. ابدأ بالضغط على "Mount the component":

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

سترى ثلاثة سجلات في البداية: `Schedule "a" log` و`Cancel "a" log` و`Schedule "a" log` مرة أخرى. وبعد ثلاث ثوانٍ سيظهر أيضًا سجل يقول `a`. وكما تعلمتَ سابقًا، فإن زوج الجدولة/الإلغاء الإضافي سببه أن React يعيد تركيب المكوّن مرة واحدة أثناء التطوير للتحقق من أنك نفّذت التنظيف جيدًا.

الآن عدّل الإدخال ليصبح `abc`. إذا فعلت ذلك بسرعة كافية، سترى `Schedule "ab" log` يتبعه فورًا `Cancel "ab" log` ثم `Schedule "abc" log`. **ينظّف React دائمًا تأثير التصيير السابق قبل تأثير التصيير التالي.** ولهذا، حتى لو كتبت في الإدخال بسرعة، لا توجد أكثر من مهلة واحدة مجدولة في كل مرة. عدّل الإدخال عدة مرات وراقب وحدة التحكم لتكوّن إحساسًا بكيفية تنظيف التأثيرات.

اكتب شيئًا في الإدخال ثم اضغط فورًا "Unmount the component". لاحظ كيف تنظّف الإزالة تأثير آخر تصيير. هنا، تمسح المهلة الأخيرة قبل أن تتاح لها فرصة العمل.

وأخيرًا، عدّل المكوّن أعلاه وحوّل دالة التنظيف إلى تعليق بحيث لا تُلغى المهلات. حاول كتابة `abcde` بسرعة. ماذا تتوقع أن يحدث بعد ثلاث ثوانٍ؟ هل ستطبع `console.log(text)` داخل المهلة قيمة `text` *الأحدث* وتنتج خمسة سجلات `abcde`؟ جرّب ذلك لتتحقق من حدسك!

بعد ثلاث ثوانٍ، ينبغي أن ترى سلسلة من السجلات (`a` و`ab` و`abc` و`abcd` و`abcde`) بدلًا من خمسة سجلات `abcde`. **يلتقط كل تأثير قيمة `text` من التصيير الذي يخصه.** ولا يهم أن حالة `text` تغيّرت: فالتأثير الخاص بالتصيير الذي كانت فيه `text = 'ab'` سيرى دائمًا `'ab'`. بعبارة أخرى، تأثيرات كل تصيير معزولة عن بعضها. وإذا كنت تتساءل كيف يعمل هذا، يمكنك قراءة [الإغلاقات (closures)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures).

<DeepDive>

#### لكل تصيير تأثيراته الخاصة {/*each-render-has-its-own-effects*/}

يمكنك التفكير في `useEffect` على أنه "يُرفق" جزءًا من السلوك بمخرجات التصيير. تأمّل هذا التأثير:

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

#### التصيير الأول {/*initial-render*/}

يزور المستخدم `<ChatRoom roomId="general" />`. لنُجرِ [استبدالًا ذهنيًا](/learn/state-as-a-snapshot#rendering-takes-a-snapshot-in-time) لـ`roomId` بالقيمة `'general'`:

```js
  // JSX for the first render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

**التأثير *جزء أيضًا* من مخرجات التصيير.** فيصبح تأثير التصيير الأول هكذا:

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

يشغّل React هذا التأثير، فيتصل بغرفة الدردشة `'general'`.

#### إعادة التصيير بالتبعيات نفسها {/*re-render-with-same-dependencies*/}

لنفترض أن `<ChatRoom roomId="general" />` أُعيد تصييره. مخرجات JSX هي نفسها:

```js
  // JSX for the second render (roomId = "general")
  return <h1>Welcome to general!</h1>;
```

يرى React أن مخرجات التصيير لم تتغير، فلا يحدّث DOM.

يبدو تأثير التصيير الثاني هكذا:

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

يقارن React القيمة `['general']` من التصيير الثاني بالقيمة `['general']` من التصيير الأول. **ولأن جميع التبعيات متطابقة، *يتجاهل* React تأثير التصيير الثاني.** فلا يُستدعى أبدًا.

#### إعادة التصيير بتبعيات مختلفة {/*re-render-with-different-dependencies*/}

ثم يزور المستخدم `<ChatRoom roomId="travel" />`. هذه المرة يُرجع المكوّن JSX مختلفًا:

```js
  // JSX for the third render (roomId = "travel")
  return <h1>Welcome to travel!</h1>;
```

يحدّث React الـ DOM ليغيّر `"Welcome to general"` إلى `"Welcome to travel"`.

يبدو تأثير التصيير الثالث هكذا:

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

يقارن React القيمة `['travel']` من التصيير الثالث بالقيمة `['general']` من التصيير الثاني. إحدى التبعيات مختلفة: `Object.is('travel', 'general')` تساوي `false`. فلا يمكن تخطي التأثير.

**قبل أن يتمكن React من تطبيق تأثير التصيير الثالث، عليه تنظيف آخر تأثير _عمل فعلًا_.** وقد تُخطّي تأثير التصيير الثاني، لذلك يحتاج React إلى تنظيف تأثير التصيير الأول. وإذا عدت إلى التصيير الأول، سترى أن تنظيفه يستدعي `disconnect()` على الاتصال الذي أُنشئ بـ`createConnection('general')`. فيقطع هذا اتصال التطبيق بغرفة الدردشة `'general'`.

بعد ذلك، يشغّل React تأثير التصيير الثالث. فيتصل بغرفة الدردشة `'travel'`.

#### الإزالة (Unmount) {/*unmount*/}

وأخيرًا، لنفترض أن المستخدم ينتقل بعيدًا، فيُزال مكوّن `ChatRoom`. يشغّل React دالة تنظيف آخر تأثير. وكان آخر تأثير من التصيير الثالث. فيُنهي تنظيف التصيير الثالث الاتصال `createConnection('travel')`. وهكذا ينقطع اتصال التطبيق بغرفة `'travel'`.

#### سلوكيات خاصة بالتطوير فقط {/*development-only-behaviors*/}

عندما يكون [الوضع الصارم (Strict Mode)](/reference/react/StrictMode) مفعّلًا، يعيد React تركيب كل مكوّن مرة واحدة بعد التركيب (مع الحفاظ على الحالة وDOM). و[يساعدك هذا على إيجاد التأثيرات التي تحتاج إلى تنظيف](#step-3-add-cleanup-if-needed) ويكشف أخطاء مثل حالات التسابق مبكرًا. بالإضافة إلى ذلك، سيعيد React تركيب التأثيرات كلما حفظت ملفًا أثناء التطوير. وكلا السلوكين خاص بالتطوير فقط.

</DeepDive>

<Recap>

- على عكس الأحداث، تنتج التأثيرات عن التصيير نفسه لا عن تفاعل معيّن.
- تتيح لك التأثيرات مزامنة مكوّن مع نظام خارجي (واجهة طرف ثالث، الشبكة، إلخ).
- افتراضيًا، تعمل التأثيرات بعد كل تصيير (بما في ذلك التصيير الأول).
- سيتخطى React التأثير إذا كانت جميع تبعياته لها القيم نفسها كما في التصيير الأخير.
- لا يمكنك "اختيار" تبعياتك. فهي تتحدد بالشيفرة داخل التأثير.
- مصفوفة التبعيات الفارغة (`[]`) تقابل "تركيب" المكوّن، أي إضافته إلى الشاشة.
- في الوضع الصارم، يركّب React المكوّنات مرتين (أثناء التطوير فقط!) لاختبار تأثيراتك تحت الضغط.
- إذا تعطّل تأثيرك بسبب إعادة التركيب، فعليك تنفيذ دالة تنظيف.
- سيستدعي React دالة التنظيف قبل أن يعمل التأثير في المرة التالية، وأثناء الإزالة.

</Recap>

<Challenges>

#### انقل التركيز إلى حقل عند التركيب {/*focus-a-field-on-mount*/}

في هذا المثال، يصيّر النموذج مكوّن `<MyInput />`.

استخدم الدالة [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) الخاصة بحقل الإدخال لجعل `MyInput` يحصل على التركيز تلقائيًا عند ظهوره على الشاشة. يوجد بالفعل تنفيذ محوَّل إلى تعليق، لكنه لا يعمل كما ينبغي. اكتشف سبب عدم عمله، وأصلحه. (إذا كنت تعرف السمة `autoFocus`، فتخيّل أنها غير موجودة: فنحن نعيد تنفيذ الوظيفة نفسها من الصفر.)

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

ينبغي أن يأخذ `MyInput` التركيز _عند التركيب_ فقط لا بعد كل تصيير. وللتحقق من صحة السلوك، اضغط "Show form" ثم اضغط مرارًا مربع الاختيار "Make it uppercase". ينبغي ألا يؤدي النقر على مربع الاختيار إلى إعطاء التركيز لحقل الإدخال الذي فوقه.

<Solution>

استدعاء `ref.current.focus()` أثناء التصيير خطأ لأنه *أثر جانبي*. وينبغي وضع الآثار الجانبية إما داخل معالج حدث أو الإعلان عنها بـ`useEffect`. وفي هذه الحالة، _ينتج_ الأثر الجانبي عن ظهور المكوّن لا عن أي تفاعل معيّن، لذلك من المنطقي وضعه في تأثير.

لإصلاح الخطأ، غلّف استدعاء `ref.current.focus()` في إعلان تأثير. ثم، لضمان أن يعمل هذا التأثير عند التركيب فقط لا بعد كل تصيير، أضف إليه مصفوفة التبعيات الفارغة `[]`.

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

يصيّر هذا النموذج مكوّنَي `<MyInput />`.

اضغط "Show form" ولاحظ أن الحقل الثاني يحصل على التركيز تلقائيًا. والسبب أن كلا المكوّنين `<MyInput />` يحاولان إعطاء التركيز للحقل بداخلهما. فعندما تستدعي `focus()` لحقلَي إدخال متتاليين، يكون الأخير هو "الفائز" دائمًا.

لنفترض أنك تريد إعطاء التركيز للحقل الأول. يتلقى أول مكوّن `MyInput` الآن الخاصية المنطقية `shouldFocus` بقيمة `true`. غيّر المنطق بحيث لا تُستدعى `focus()` إلا إذا كانت الخاصية `shouldFocus` التي يتلقاها `MyInput` تساوي `true`.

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

للتحقق من حلك، اضغط "Show form" و"Hide form" مرارًا. عندما يظهر النموذج، ينبغي أن يحصل حقل الإدخال *الأول* وحده على التركيز. والسبب أن المكوّن الأب يصيّر الحقل الأول بـ`shouldFocus={true}` والحقل الثاني بـ`shouldFocus={false}`. وتحقق أيضًا من أن كلا الحقلين لا يزالان يعملان وأنك تستطيع الكتابة في كليهما.

<Hint>

لا يمكنك الإعلان عن تأثير بشكل شرطي، لكن يمكن أن يتضمن تأثيرك منطقًا شرطيًا.

</Hint>

<Solution>

ضع المنطق الشرطي داخل التأثير. وستحتاج إلى تحديد `shouldFocus` تبعيةً لأنك تستخدمها داخل التأثير. (وهذا يعني أنه إذا تغيّرت `shouldFocus` لأي حقل إدخال من `false` إلى `true`، فسيحصل على التركيز بعد التركيب.)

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

يعرض مكوّن `Counter` هذا عدّادًا ينبغي أن يزداد كل ثانية. عند التركيب، يستدعي [`setInterval`.](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) فيؤدي ذلك إلى تشغيل `onTick` كل ثانية. وتزيد الدالة `onTick` العدّاد.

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

عندما يكون [الوضع الصارم (Strict Mode)](/reference/react/StrictMode) مفعّلًا (كما في بيئات التجربة على هذا الموقع)، يعيد React تركيب كل مكوّن مرة واحدة أثناء التطوير. وهذا يجعل الفاصل الزمني يُنشأ مرتين، ولهذا يزداد العدّاد مرتين كل ثانية.

لكن سلوك React ليس *سبب* الخطأ: فالخطأ موجود أصلًا في الشيفرة. وسلوك React يجعل الخطأ أكثر وضوحًا. والسبب الحقيقي أن هذا التأثير يبدأ عملية لكنه لا يوفّر طريقة لتنظيفها.

لإصلاح هذه الشيفرة، احفظ معرّف الفاصل الزمني الذي تُرجعه `setInterval`، ونفّذ دالة تنظيف باستخدام [`clearInterval`](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval):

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

أثناء التطوير، سيظل React يعيد تركيب مكوّنك مرة واحدة للتحقق من أنك نفّذت التنظيف جيدًا. وبذلك سيكون هناك استدعاء لـ`setInterval` يتبعه فورًا `clearInterval` ثم `setInterval` مرة أخرى. وفي الإنتاج، لن يكون هناك سوى استدعاء واحد لـ`setInterval`. والسلوك الذي يراه المستخدم في الحالتين واحد: العدّاد يزداد مرة كل ثانية.

</Solution>

#### أصلح الجلب داخل تأثير {/*fix-fetching-inside-an-effect*/}

يعرض هذا المكوّن السيرة الذاتية للشخص المحدد. ويحمّل السيرة باستدعاء الدالة غير المتزامنة `fetchBio(person)` عند التركيب وكلما تغيّر `person`. وتُرجع تلك الدالة غير المتزامنة [وعدًا (Promise)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) يُحَل في النهاية إلى سلسلة نصية. وعند انتهاء الجلب، يستدعي `setBio` لعرض تلك السلسلة تحت مربع الاختيار.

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

لماذا يحدث هذا؟ أصلح الخطأ داخل هذا التأثير.

<Hint>

إذا كان التأثير يجلب شيئًا بشكل غير متزامن، فهو يحتاج عادةً إلى تنظيف.

</Hint>

<Solution>

لإثارة الخطأ، يجب أن تحدث الأمور بهذا الترتيب:

- اختيار `'Bob'` يُطلق `fetchBio('Bob')`
- اختيار `'Taylor'` يُطلق `fetchBio('Taylor')`
- **ينتهي جلب `'Taylor'` *قبل* جلب `'Bob'`**
- يستدعي تأثير تصيير `'Taylor'` الدالة `setBio('This is Taylor’s bio')`
- ينتهي جلب `'Bob'`
- يستدعي تأثير تصيير `'Bob'` الدالة `setBio('This is Bob’s bio')`

ولهذا ترى سيرة Bob مع أن Taylor هو المحدد. تُسمّى الأخطاء من هذا النوع [حالات التسابق (race conditions)](https://en.wikipedia.org/wiki/Race_condition) لأن عمليتين غير متزامنتين "تتسابقان" مع بعضهما، وقد تصلان بترتيب غير متوقع.

لإصلاح حالة التسابق هذه، أضف دالة تنظيف:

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

لتأثير كل تصيير متغيره الخاص `ignore`. في البداية يُضبط المتغير `ignore` على `false`. لكن إذا نُظِّف تأثير (كما عند اختيار شخص آخر)، يصبح متغيره `ignore` مساويًا `true`. وهكذا لم يعد يهم بأي ترتيب تنتهي الطلبات. فتأثير الشخص الأخير وحده ستكون `ignore` فيه `false`، فيستدعي `setBio(result)`. أما التأثيرات السابقة فقد نُظِّفت، لذلك سيمنعها الفحص `if (!ignore)` من استدعاء `setBio`:

- اختيار `'Bob'` يُطلق `fetchBio('Bob')`
- اختيار `'Taylor'` يُطلق `fetchBio('Taylor')` **ويُنظّف التأثير السابق (تأثير Bob)**
- ينتهي جلب `'Taylor'` *قبل* جلب `'Bob'`
- يستدعي تأثير تصيير `'Taylor'` الدالة `setBio('This is Taylor’s bio')`
- ينتهي جلب `'Bob'`
- **لا يفعل تأثير تصيير `'Bob'` شيئًا لأن علامته `ignore` ضُبطت على `true`**

بالإضافة إلى تجاهل نتيجة استدعاء واجهة برمجية قديم، يمكنك أيضًا استخدام [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) لإلغاء الطلبات التي لم تعد مطلوبة. لكن هذا وحده لا يكفي للحماية من حالات التسابق. فقد تُسلسَل خطوات غير متزامنة أخرى بعد الجلب، لذلك فإن استخدام علامة صريحة مثل `ignore` هو الطريقة الأكثر موثوقية لإصلاح هذا النوع من المشكلات.

</Solution>

</Challenges>
