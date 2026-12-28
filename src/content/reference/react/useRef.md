---
title: useRef
---

<Intro>

`useRef` خطّاف (Hook) في React يتيح لك الإشارة إلى قيمة لا تحتاجها عملية التصيير.

```js
const ref = useRef(initialValue)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useRef(initialValue)` {/*useref*/}

استدعِ `useRef` في المستوى الأعلى من مكوّنك للتصريح بـ[مرجع (ref).](/learn/referencing-values-with-refs)

```js
import { useRef } from 'react';

function MyComponent() {
  const intervalRef = useRef(0);
  const inputRef = useRef(null);
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `initialValue`: القيمة التي تريدها أن تكون القيمة الأولية للخاصية `current` في كائن المرجع. يمكن أن تكون قيمة من أي نوع. يُتجاهل هذا الوسيط بعد التصيير الأول.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useRef` كائنًا له خاصية واحدة:

* `current`: تُضبط في البداية على `initialValue` التي مرّرتها. يمكنك لاحقًا ضبطها على شيء آخر. إذا مرّرت كائن المرجع إلى React كخاصية `ref` في عقدة JSX، فسيضبط React الخاصية `current` فيه.

في عمليات التصيير التالية، سيُرجع `useRef` الكائن نفسه.

#### محاذير {/*caveats*/}

* يمكنك تعديل الخاصية `ref.current` مباشرةً. فعلى عكس الحالة، هي قابلة للتعديل. لكن إذا كانت تحمل كائنًا تستخدمه عملية التصيير (مثل جزء من حالتك)، فلا ينبغي أن تعدّل ذلك الكائن مباشرةً.
* عندما تغيّر الخاصية `ref.current`، لا يعيد React تصيير مكوّنك. فلا يعلم React بتغييرها لأن المرجع كائن JavaScript عادي.
* لا تكتب _أو تقرأ_ `ref.current` أثناء التصيير، باستثناء [التهيئة.](#avoiding-recreating-the-ref-contents) فهذا يجعل سلوك مكوّنك غير متوقع.
* في الوضع الصارم (Strict Mode)، سيستدعي React **دالة مكوّنك مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](/reference/react/useState#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. سيُنشأ كل كائن مرجع مرتين، لكن إحدى النسختين ستُهمل. وإذا كانت دالة مكوّنك نقية (كما ينبغي)، فلن يؤثر ذلك في السلوك.

---

## الاستخدام {/*usage*/}

### الإشارة إلى قيمة باستخدام مرجع {/*referencing-a-value-with-a-ref*/}

استدعِ `useRef` في المستوى الأعلى من مكوّنك للتصريح بـ[مرجع واحد أو أكثر.](/learn/referencing-values-with-refs)

```js [[1, 4, "intervalRef"], [3, 4, "0"]]
import { useRef } from 'react';

function Stopwatch() {
  const intervalRef = useRef(0);
  // ...
```

يُرجع `useRef` <CodeStep step={1}>كائن مرجع</CodeStep> له <CodeStep step={2}>خاصية `current`</CodeStep> واحدة تُضبط في البداية على <CodeStep step={3}>القيمة الأولية</CodeStep> التي قدّمتها.

في عمليات التصيير التالية، سيُرجع `useRef` الكائن نفسه. يمكنك تغيير خاصيته `current` لتخزين معلومات وقراءتها لاحقًا. قد يذكّرك هذا بـ[الحالة](/reference/react/useState)، لكن هناك فرقًا مهمًا.

**تغيير المرجع لا يطلق إعادة تصيير.** وهذا يعني أن المراجع مثالية لتخزين المعلومات التي لا تؤثر في المخرجات المرئية لمكوّنك. فمثلًا، إذا احتجت إلى تخزين [معرّف مؤقّت (interval ID)](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) واسترجاعه لاحقًا، فيمكنك وضعه في مرجع. ولتحديث القيمة داخل المرجع، عليك تغيير <CodeStep step={2}>خاصيته `current`</CodeStep> يدويًا:

```js [[2, 5, "intervalRef.current"]]
function handleStartClick() {
  const intervalId = setInterval(() => {
    // ...
  }, 1000);
  intervalRef.current = intervalId;
}
```

لاحقًا، يمكنك قراءة معرّف المؤقّت من المرجع لتتمكن من [إيقاف ذلك المؤقّت](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval):

```js [[2, 2, "intervalRef.current"]]
function handleStopClick() {
  const intervalId = intervalRef.current;
  clearInterval(intervalId);
}
```

باستخدام المرجع، تضمن ما يلي:

- يمكنك **تخزين المعلومات** بين عمليات إعادة التصيير (على عكس المتغيرات العادية التي تُعاد تهيئتها في كل تصيير).
- تغييره **لا يطلق إعادة تصيير** (على عكس متغيرات الحالة التي تطلق إعادة تصيير).
- **المعلومات محلية** لكل نسخة من مكوّنك (على عكس المتغيرات الخارجية التي تكون مشتركة).

تغيير المرجع لا يطلق إعادة تصيير، لذا فالمراجع غير مناسبة لتخزين المعلومات التي تريد عرضها على الشاشة. استخدم الحالة لذلك بدلًا منها. اقرأ المزيد عن [الاختيار بين `useRef` و`useState`.](/learn/referencing-values-with-refs#differences-between-refs-and-state)

<Recipes titleText="أمثلة على الإشارة إلى قيمة باستخدام useRef" titleId="examples-value">

#### عدّاد النقرات {/*click-counter*/}

يستخدم هذا المكوّن مرجعًا لتتبع عدد مرات النقر على الزر. لاحظ أنه لا بأس باستخدام مرجع بدلًا من الحالة هنا، لأن عدد النقرات يُقرأ ويُكتب فقط داخل معالج حدث.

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

إذا عرضت `{ref.current}` في JSX، فلن يُحدَّث الرقم عند النقر. وذلك لأن ضبط `ref.current` لا يطلق إعادة تصيير. أما المعلومات التي تُستخدم في التصيير فينبغي أن تكون حالة.

<Solution />

#### ساعة إيقاف {/*a-stopwatch*/}

يستخدم هذا المثال مزيجًا من الحالة والمراجع. كلٌّ من `startTime` و`now` متغير حالة لأنهما يُستخدمان في التصيير. لكننا نحتاج أيضًا إلى الاحتفاظ بـ[معرّف المؤقّت](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) حتى نتمكن من إيقافه عند الضغط على الزر. وبما أن معرّف المؤقّت لا يُستخدم في التصيير، فمن المناسب الاحتفاظ به في مرجع وتحديثه يدويًا.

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

<Solution />

</Recipes>

<Pitfall>

**لا تكتب _أو تقرأ_ `ref.current` أثناء التصيير.**

يتوقع React أن [يتصرف جسم مكوّنك كدالة نقية](/learn/keeping-components-pure):

- إذا كانت المدخلات ([الخصائص (props)](/learn/passing-props-to-a-component) و[الحالة](/learn/state-a-components-memory) و[السياق (context)](/learn/passing-data-deeply-with-context)) هي نفسها، فيجب أن يُرجع JSX نفسه تمامًا.
- استدعاؤه بترتيب مختلف أو بوسائط مختلفة يجب ألا يؤثر في نتائج الاستدعاءات الأخرى.

قراءة المرجع أو الكتابة فيه **أثناء التصيير** تخالف هذه التوقعات.

```js {expectedErrors: {'react-compiler': [4]}} {3-4,6-7}
function MyComponent() {
  // ...
  // 🚩 Don't write a ref during rendering
  myRef.current = 123;
  // ...
  // 🚩 Don't read a ref during rendering
  return <h1>{myOtherRef.current}</h1>;
}
```

يمكنك بدلًا من ذلك قراءة المراجع أو الكتابة فيها **من معالجات الأحداث أو التأثيرات (Effects).**

```js {4-5,9-10}
function MyComponent() {
  // ...
  useEffect(() => {
    // ✅ You can read or write refs in effects
    myRef.current = 123;
  });
  // ...
  function handleClick() {
    // ✅ You can read or write refs in event handlers
    doSomething(myOtherRef.current);
  }
  // ...
}
```

إذا كنت *مضطرًا* إلى قراءة شيء أثناء التصيير [أو كتابته](/reference/react/useState#storing-information-from-previous-renders)، فـ[استخدم الحالة](/reference/react/useState) بدلًا من ذلك.

عندما تخالف هذه القواعد، قد يظل مكوّنك يعمل، لكن معظم الميزات الجديدة التي نضيفها إلى React ستعتمد على هذه التوقعات. اقرأ المزيد عن [إبقاء مكوّناتك نقية.](/learn/keeping-components-pure#where-you-_can_-cause-side-effects)

</Pitfall>

---

### التعامل مع DOM باستخدام مرجع {/*manipulating-the-dom-with-a-ref*/}

من الشائع جدًا استخدام مرجع للتعامل مع [DOM.](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API) ولدى React دعم مدمج لذلك.

أولًا، صرّح بـ<CodeStep step={1}>كائن مرجع</CodeStep> <CodeStep step={3}>قيمته الأولية</CodeStep> `null`:

```js [[1, 4, "inputRef"], [3, 4, "null"]]
import { useRef } from 'react';

function MyComponent() {
  const inputRef = useRef(null);
  // ...
```

ثم مرّر كائن المرجع كخاصية `ref` إلى JSX الخاص بعقدة DOM التي تريد التعامل معها:

```js [[1, 2, "inputRef"]]
  // ...
  return <input ref={inputRef} />;
```

بعد أن ينشئ React عقدة DOM ويضعها على الشاشة، سيضبط <CodeStep step={2}>الخاصية `current`</CodeStep> في كائن المرجع على عقدة DOM تلك. يمكنك الآن الوصول إلى عقدة DOM الخاصة بـ `<input>` واستدعاء دوال مثل [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus):

```js [[2, 2, "inputRef.current"]]
  function handleClick() {
    inputRef.current.focus();
  }
```

سيعيد React ضبط الخاصية `current` إلى `null` عندما تُزال العقدة من الشاشة.

اقرأ المزيد عن [التعامل مع DOM باستخدام المراجع.](/learn/manipulating-the-dom-with-refs)

<Recipes titleText="أمثلة على التعامل مع DOM باستخدام useRef" titleId="examples-dom">

#### التركيز على حقل نصي {/*focusing-a-text-input*/}

في هذا المثال، يؤدي النقر على الزر إلى التركيز على الحقل:

<Sandpack>

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<Solution />

#### تمرير صورة إلى مجال الرؤية {/*scrolling-an-image-into-view*/}

في هذا المثال، يؤدي النقر على الزر إلى تمرير صورة إلى مجال الرؤية. يستخدم المثال مرجعًا إلى عقدة DOM الخاصة بالقائمة، ثم يستدعي واجهة DOM البرمجية [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll) للعثور على الصورة التي نريد التمرير إليها.

<Sandpack>

```js
import { useRef } from 'react';

export default function CatFriends() {
  const listRef = useRef(null);

  function scrollToIndex(index) {
    const listNode = listRef.current;
    // This line assumes a particular DOM structure:
    const imgNode = listNode.querySelectorAll('li > img')[index];
    imgNode.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }

  return (
    <>
      <nav>
        <button onClick={() => scrollToIndex(0)}>
          Neo
        </button>
        <button onClick={() => scrollToIndex(1)}>
          Millie
        </button>
        <button onClick={() => scrollToIndex(2)}>
          Bella
        </button>
      </nav>
      <div>
        <ul ref={listRef}>
          <li>
            <img
              src="https://placecats.com/neo/300/200"
              alt="Neo"
            />
          </li>
          <li>
            <img
              src="https://placecats.com/millie/200/200"
              alt="Millie"
            />
          </li>
          <li>
            <img
              src="https://placecats.com/bella/199/200"
              alt="Bella"
            />
          </li>
        </ul>
      </div>
    </>
  );
}
```

```css
div {
  width: 100%;
  overflow: hidden;
}

nav {
  text-align: center;
}

button {
  margin: .25rem;
}

ul,
li {
  list-style: none;
  white-space: nowrap;
}

li {
  display: inline;
  padding: 0.5rem;
}
```

</Sandpack>

<Solution />

#### تشغيل فيديو وإيقافه مؤقتًا {/*playing-and-pausing-a-video*/}

يستخدم هذا المثال مرجعًا لاستدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) على عقدة DOM الخاصة بـ `<video>`.

<Sandpack>

```js
import { useState, useRef } from 'react';

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ref = useRef(null);

  function handleClick() {
    const nextIsPlaying = !isPlaying;
    setIsPlaying(nextIsPlaying);

    if (nextIsPlaying) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }

  return (
    <>
      <button onClick={handleClick}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <video
        width="250"
        ref={ref}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
    </>
  );
}
```

```css
button { display: block; margin-bottom: 20px; }
```

</Sandpack>

<Solution />

#### إتاحة مرجع لمكوّنك الخاص {/*exposing-a-ref-to-your-own-component*/}

أحيانًا قد تريد أن تتيح للمكوّن الأب التعامل مع DOM داخل مكوّنك. فمثلًا، قد تكتب مكوّن `MyInput` وتريد أن يتمكن الأب من التركيز على الحقل (وهو لا يملك وصولًا إليه). يمكنك إنشاء `ref` في الأب وتمريره كخاصية إلى المكوّن الابن. اقرأ [شرحًا مفصّلًا](/learn/manipulating-the-dom-with-refs#accessing-another-components-dom-nodes) هنا.

<Sandpack>

```js
import { useRef } from 'react';

function MyInput({ ref }) {
  return <input ref={ref} />;
};

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <MyInput ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

<Solution />

</Recipes>

---

### تجنب إعادة إنشاء محتوى المرجع {/*avoiding-recreating-the-ref-contents*/}

يحفظ React القيمة الأولية للمرجع مرة واحدة ويتجاهلها في عمليات التصيير التالية.

```js
function Video() {
  const playerRef = useRef(new VideoPlayer());
  // ...
```

مع أن نتيجة `new VideoPlayer()` تُستخدم في التصيير الأول فقط، فإنك ما زلت تستدعي هذه الدالة في كل تصيير. وقد يكون هذا إهدارًا إذا كانت تُنشئ كائنات مكلفة.

لحل ذلك، يمكنك تهيئة المرجع هكذا بدلًا من ذلك:

```js
function Video() {
  const playerRef = useRef(null);
  if (playerRef.current === null) {
    playerRef.current = new VideoPlayer();
  }
  // ...
```

عادةً لا يُسمح بالكتابة في `ref.current` أو قراءتها أثناء التصيير. لكن لا بأس بذلك هنا، لأن النتيجة هي نفسها دائمًا، ولأن الشرط لا يُنفَّذ إلا أثناء التهيئة، فهو متوقع تمامًا.

<DeepDive>

#### كيف تتجنب فحوص null عند تهيئة useRef لاحقًا {/*how-to-avoid-null-checks-when-initializing-use-ref-later*/}

إذا كنت تستخدم مدقق أنواع (type checker) ولا تريد فحص `null` دائمًا، فيمكنك تجربة نمط كهذا بدلًا من ذلك:

```js
function Video() {
  const playerRef = useRef(null);

  function getPlayer() {
    if (playerRef.current !== null) {
      return playerRef.current;
    }
    const player = new VideoPlayer();
    playerRef.current = player;
    return player;
  }

  // ...
```

هنا، `playerRef` نفسه يمكن أن يكون `null`. لكن ينبغي أن تتمكن من إقناع مدقق الأنواع بأنه لا توجد حالة يُرجع فيها `getPlayer()` القيمة `null`. ثم استخدم `getPlayer()` في معالجات الأحداث.

</DeepDive>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا أستطيع الحصول على مرجع إلى مكوّن مخصص {/*i-cant-get-a-ref-to-a-custom-component*/}

إذا حاولت تمرير `ref` إلى مكوّنك الخاص هكذا:

```js
const inputRef = useRef(null);

return <MyInput ref={inputRef} />;
```

فقد تحصل على خطأ في وحدة التحكم:

<ConsoleBlock level="error">

TypeError: Cannot read properties of null

</ConsoleBlock>

افتراضيًا، لا تتيح مكوّناتك الخاصة مراجع إلى عقد DOM داخلها.

لإصلاح ذلك، ابحث عن المكوّن الذي تريد الحصول على مرجع إليه:

```js
export default function MyInput({ value, onChange }) {
  return (
    <input
      value={value}
      onChange={onChange}
    />
  );
}
```

ثم أضف `ref` إلى قائمة الخصائص التي يقبلها مكوّنك ومرّره كخاصية إلى [المكوّن المدمج](/reference/react-dom/components/common) المعني من أبنائه هكذا:

```js {1,6}
function MyInput({ value, onChange, ref }) {
  return (
    <input
      value={value}
      onChange={onChange}
      ref={ref}
    />
  );
};

export default MyInput;
```

عندها يستطيع المكوّن الأب الحصول على مرجع إليه.

اقرأ المزيد عن [الوصول إلى عقد DOM الخاصة بمكوّن آخر.](/learn/manipulating-the-dom-with-refs#accessing-another-components-dom-nodes)
