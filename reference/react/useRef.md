---
title: useRef
---

<Intro>

الـ Hook `useRef` في React يتيح لك الإشارة إلى قيمة لا تحتاجها عملية الـ render.

```js
const ref = useRef(initialValue)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useRef(initialValue)` {/*useref*/}

استدعِ `useRef` في المستوى الأعلى من الـ component للتصريح بـ[ref.](/learn/referencing-values-with-refs)

```js
import { useRef } from 'react';

function MyComponent() {
  const intervalRef = useRef(0);
  const inputRef = useRef(null);
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `initialValue`: القيمة التي تريدها أن تكون القيمة الأولية للخاصية `current` في كائن (object) الـ ref. يمكن أن تكون قيمة من أي نوع. يُتجاهل هذا الوسيط (argument) بعد الـ render الأول.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useRef` كائنًا (object) له خاصية (property) واحدة:

* `current`: تُضبط في البداية على `initialValue` التي مرّرتها. يمكنك لاحقًا ضبطها على شيء آخر. إذا مرّرت كائن الـ ref إلى React كسمة `ref` في عقدة (node) JSX، فسيضبط React الخاصية `current` فيه.

في عمليات الـ render التالية، سيُرجع `useRef` الكائن نفسه.

#### محاذير {/*caveats*/}

* يمكنك تعديل قيمة الخاصية `ref.current` نفسها (mutate). فعلى عكس الحالة (state)، هي قابلة للتعديل. لكن إذا كانت تحمل كائنًا (object) تستخدمه عملية الـ render (مثل جزء من حالتك)، فلا ينبغي أن تعدّل ذلك الكائن نفسه.
* عندما تغيّر الخاصية `ref.current`، لا يعمل React re-render للـ component. فلا يعلم React بتغييرها لأن الـ ref كائن JavaScript عادي.
* لا تكتب _أو تقرأ_ `ref.current` أثناء الـ render، باستثناء [التهيئة.](#avoiding-recreating-the-ref-contents) فهذا يجعل سلوك الـ component غير متوقع.
* في الـ Strict Mode، سيستدعي React **دالة (function) الـ component مرتين** من أجل [مساعدتك في اكتشاف الشوائب غير المقصودة.](/reference/react/useState#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص بالتطوير فقط ولا يؤثر في الإنتاج. سيُنشأ كل كائن ref مرتين، لكن إحدى النسختين ستُهمل. وإذا كانت دالة الـ component نقية (pure)، كما ينبغي، فلن يؤثر ذلك في السلوك.

---

## الاستخدام {/*usage*/}

### الإشارة إلى قيمة باستخدام ref {/*referencing-a-value-with-a-ref*/}

استدعِ `useRef` في المستوى الأعلى من الـ component للتصريح بـ[ref واحد أو أكثر.](/learn/referencing-values-with-refs)

```js [[1, 4, "intervalRef"], [3, 4, "0"]]
import { useRef } from 'react';

function Stopwatch() {
  const intervalRef = useRef(0);
  // ...
```

يُرجع `useRef` <CodeStep step={1}>كائن (object) ref</CodeStep> له <CodeStep step={2}>خاصية `current`</CodeStep> واحدة تُضبط في البداية على <CodeStep step={3}>القيمة الأولية</CodeStep> التي قدّمتها.

في عمليات الـ render التالية، سيُرجع `useRef` الكائن نفسه. يمكنك تغيير خاصيته `current` لتخزين معلومات وقراءتها لاحقًا. قد يذكّرك هذا بـ[الحالة (state)](/reference/react/useState)، لكن هناك فرقًا مهمًا.

**تغيير الـ ref لا يؤدي إلى re-render.** وهذا يعني أن الـ refs مثالية لتخزين المعلومات التي لا تؤثر في المخرجات المرئية للـ component. فمثلًا، إذا احتجت إلى تخزين [معرّف مؤقّت (interval ID)](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) واسترجاعه لاحقًا، فيمكنك وضعه في ref. ولتحديث القيمة داخل الـ ref، عليك تغيير <CodeStep step={2}>خاصيته `current`</CodeStep> يدويًا:

```js [[2, 5, "intervalRef.current"]]
function handleStartClick() {
  const intervalId = setInterval(() => {
    // ...
  }, 1000);
  intervalRef.current = intervalId;
}
```

لاحقًا، يمكنك قراءة معرّف المؤقّت من الـ ref لتتمكن من [إيقاف ذلك المؤقّت](https://developer.mozilla.org/en-US/docs/Web/API/clearInterval):

```js [[2, 2, "intervalRef.current"]]
function handleStopClick() {
  const intervalId = intervalRef.current;
  clearInterval(intervalId);
}
```

باستخدام الـ ref، تضمن ما يلي:

- يمكنك **تخزين المعلومات** بين عمليات الـ re-render، على عكس المتغيرات (variable) العادية التي تُعاد تهيئتها في كل render.
- تغييره **لا يؤدي إلى re-render**، على عكس متغيرات الحالة (state variable) التي تؤدي إلى re-render.
- **المعلومات محلية** لكل نسخة من الـ component (على عكس المتغيرات الخارجية التي تكون مشتركة).

تغيير الـ ref لا يؤدي إلى re-render، لذا فالـ refs غير مناسبة لتخزين المعلومات التي تريد عرضها على الشاشة. استخدم الحالة لذلك بدلًا منها. اقرأ المزيد عن [الاختيار بين `useRef` و`useState`.](/learn/referencing-values-with-refs#differences-between-refs-and-state)

<Recipes titleText="أمثلة على الإشارة إلى قيمة باستخدام useRef" titleId="examples-value">

#### عدّاد النقرات {/*click-counter*/}

يتتبع هذا الـ component عدد مرات النقر على الزر باستخدام ref. لاحظ أنه لا بأس باستخدام ref بدلًا من الحالة (state) هنا، لأن عدد النقرات يُقرأ ويُكتب فقط داخل معالج الحدث (event handler).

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

إذا عرضت `{ref.current}` في JSX، فلن يُحدَّث الرقم عند النقر. وذلك لأن ضبط `ref.current` لا يؤدي إلى re-render. أما المعلومات التي تُستخدم في الـ render فينبغي أن تكون حالة.

<Solution />

#### ساعة إيقاف {/*a-stopwatch*/}

يستخدم هذا المثال مزيجًا من الحالة (state) والـ refs. كلٌّ من `startTime` و`now` متغير حالة (state variable) لأنهما يُستخدمان في الـ render. لكننا نحتاج أيضًا إلى الاحتفاظ بـ[معرّف المؤقّت](https://developer.mozilla.org/en-US/docs/Web/API/setInterval) حتى نتمكن من إيقافه عند الضغط على الزر. وبما أن معرّف المؤقّت لا يُستخدم في الـ render، فمن المناسب الاحتفاظ به في ref وتحديثه يدويًا.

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

**لا تكتب _أو تقرأ_ `ref.current` أثناء الـ render.**

يتوقع React أن [يتصرف جسم الـ component كدالة نقية (pure function)](/learn/keeping-components-pure):

- إذا كانت المدخلات ([الـ props](/learn/passing-props-to-a-component) و[الحالة](/learn/state-a-components-memory) و[الـ context](/learn/passing-data-deeply-with-context)) هي نفسها، فيجب أن يُرجع JSX نفسه تمامًا.
- استدعاؤه بترتيب مختلف أو بوسائط (argument) مختلفة يجب ألا يؤثر في نتائج الاستدعاءات الأخرى.

قراءة الـ ref أو الكتابة فيه **أثناء الـ render** تخالف هذه التوقعات.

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

يمكنك بدلًا من ذلك قراءة الـ refs أو الكتابة فيها **من معالجات الأحداث (event handlers) أو الـ Effects.**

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

إذا كنت *مضطرًا* إلى قراءة شيء أثناء الـ render [أو كتابته](/reference/react/useState#storing-information-from-previous-renders)، فـ[استخدم الحالة](/reference/react/useState) بدلًا من ذلك.

عندما تخالف هذه القواعد، قد يظل الـ component يعمل، لكن معظم الميزات الجديدة التي نضيفها إلى React ستعتمد على هذه التوقعات. اقرأ المزيد عن [إبقاء الـ components نقية.](/learn/keeping-components-pure#where-you-_can_-cause-side-effects)

</Pitfall>

---

### التعامل مع الـ DOM باستخدام ref {/*manipulating-the-dom-with-a-ref*/}

من الشائع جدًا استخدام ref للتعامل مع [الـ DOM.](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API) ولدى React دعم مدمج لذلك.

أولًا، صرّح بـ<CodeStep step={1}>كائن (object) ref</CodeStep> <CodeStep step={3}>قيمته الأولية</CodeStep> `null`:

```js [[1, 4, "inputRef"], [3, 4, "null"]]
import { useRef } from 'react';

function MyComponent() {
  const inputRef = useRef(null);
  // ...
```

ثم مرّر كائن الـ ref كسمة `ref` إلى JSX الخاص بعقدة (node) DOM التي تريد التعامل معها:

```js [[1, 2, "inputRef"]]
  // ...
  return <input ref={inputRef} />;
```

بعد أن ينشئ React عقدة DOM ويضعها على الشاشة، سيضبط <CodeStep step={2}>الخاصية `current`</CodeStep> في كائن الـ ref على عقدة DOM تلك. يمكنك الآن الوصول إلى عقدة DOM الخاصة بـ `<input>` واستدعاء دوال مثل [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus):

```js [[2, 2, "inputRef.current"]]
  function handleClick() {
    inputRef.current.focus();
  }
```

سيعيد React ضبط الخاصية `current` إلى `null` عندما تُزال العقدة من الشاشة.

اقرأ المزيد عن [التعامل مع الـ DOM باستخدام الـ refs.](/learn/manipulating-the-dom-with-refs)

<Recipes titleText="أمثلة على التعامل مع الـ DOM باستخدام useRef" titleId="examples-dom">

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

في هذا المثال، يؤدي النقر على الزر إلى تمرير صورة إلى مجال الرؤية. يستخدم المثال ref إلى عقدة (node) DOM الخاصة بالقائمة، ثم يستدعي الـ API [`querySelectorAll`](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll) الخاص بـ DOM للعثور على الصورة التي نريد التمرير إليها.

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

يستخدم هذا المثال ref لاستدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) على عقدة (node) DOM الخاصة بـ `<video>`.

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

#### إتاحة ref للـ component الخاص بك {/*exposing-a-ref-to-your-own-component*/}

أحيانًا قد تريد أن تتيح للـ component الأب (parent) التعامل مع الـ DOM داخل الـ component. فمثلًا، قد تكتب الـ component `MyInput` وتريد أن يتمكن الأب من التركيز على الحقل (وهو لا يملك وصولًا إليه). يمكنك إنشاء `ref` في الأب وتمريره كـ prop إلى الـ component الابن (child). اقرأ [شرحًا مفصّلًا](/learn/manipulating-the-dom-with-refs#accessing-another-components-dom-nodes) هنا.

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

### تجنب إعادة إنشاء محتوى الـ ref {/*avoiding-recreating-the-ref-contents*/}

يحفظ React القيمة الأولية للـ ref مرة واحدة ويتجاهلها في عمليات الـ render التالية.

```js
function Video() {
  const playerRef = useRef(new VideoPlayer());
  // ...
```

مع أن نتيجة `new VideoPlayer()` تُستخدم في الـ render الأول فقط، فإنك ما زلت تستدعي هذه الدالة (function) في كل render. وقد يكون هذا إهدارًا إذا كانت تُنشئ كائنات (object) مكلفة.

لحل ذلك، يمكنك تهيئة الـ ref هكذا بدلًا من ذلك:

```js
function Video() {
  const playerRef = useRef(null);
  if (playerRef.current === null) {
    playerRef.current = new VideoPlayer();
  }
  // ...
```

عادةً لا يُسمح بالكتابة في `ref.current` أو قراءتها أثناء الـ render. لكن لا بأس بذلك هنا، لأن النتيجة هي نفسها دائمًا، ولأن الشرط لا يُنفَّذ إلا أثناء التهيئة، فهو متوقع تمامًا.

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

هنا، `playerRef` نفسه يمكن أن يكون `null`. لكن ينبغي أن تتمكن من إقناع مدقق الأنواع بأنه لا توجد حالة يُرجع فيها `getPlayer()` القيمة `null`. ثم استخدم `getPlayer()` في معالجات الأحداث (event handlers).

</DeepDive>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا أستطيع الحصول على ref إلى component مخصص {/*i-cant-get-a-ref-to-a-custom-component*/}

إذا حاولت تمرير `ref` إلى الـ component هكذا:

```js
const inputRef = useRef(null);

return <MyInput ref={inputRef} />;
```

فقد تحصل على خطأ في وحدة التحكم (console):

<ConsoleBlock level="error">

TypeError: Cannot read properties of null

</ConsoleBlock>

افتراضيًا، لا تتيح الـ components refs إلى عقد (node) DOM داخلها.

لإصلاح ذلك، ابحث عن الـ component الذي تريد الحصول على ref إليه:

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

ثم أضف `ref` إلى قائمة الـ props التي يقبلها الـ component ومرّره كـ prop إلى [الـ component المدمج](/reference/react-dom/components/common) المعني من أبنائه (child) هكذا:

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

عندها يستطيع الـ component الأب (parent) الحصول على ref إليه.

اقرأ المزيد عن [الوصول إلى عقد DOM الخاصة بـ component آخر.](/learn/manipulating-the-dom-with-refs#accessing-another-components-dom-nodes)
