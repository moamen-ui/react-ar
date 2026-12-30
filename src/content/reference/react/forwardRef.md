---
title: forwardRef
---

<Deprecated>

في React 19 لم تعد `forwardRef` ضرورية. مرّر `ref` كـ prop بدلًا منها.

ستصبح `forwardRef` مهملة (deprecated) في إصدار قادم. اعرف المزيد [هنا](/blog/2024/04/25/react-19#ref-as-a-prop).

</Deprecated>

<Intro>

تتيح لك `forwardRef` أن يعرض الـ component عقدة DOM (DOM node) للـ component الأب (parent) باستخدام [ref.](/learn/manipulating-the-dom-with-refs)

```js
const SomeComponent = forwardRef(render)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `forwardRef(render)` {/*forwardref*/}

استدعِ `forwardRef()` ليتمكن الـ component من استقبال ref وتمريره إلى الـ component الابن (child):

```js
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  // ...
});
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `render`: دالة الـ render (render function) الخاصة بالـ component. يستدعي React هذه الدالة مع `ref` والـ props التي استقبلها الـ component من الـ component الأب (parent). وستكون شيفرة JSX التي تُرجعها هي مخرجات الـ component.

#### القيمة المُرجعة {/*returns*/}

تُرجع `forwardRef` component في React يمكنك عمل render له في JSX. وعلى خلاف الـ components في React المعرَّفة كدوال (function) عادية، يستطيع الـ component الذي تُرجعه `forwardRef` أيضًا استقبال `ref` بوصفه prop.

#### محاذير {/*caveats*/}

* في الـ Strict Mode، **سيستدعي React دالة الـ render (render function) مرتين** ليساعدك على [اكتشاف الشوائب غير المقصودة.](/reference/react/useState#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص ببيئة التطوير فقط ولا يؤثر على الإنتاج. وإذا كانت دالة الـ render نقية (pure) كما ينبغي، فلن يؤثر ذلك على منطق الـ component. وسيُتجاهل ناتج أحد الاستدعاءين.


---

### الدالة `render` {/*render-function*/}

تقبل `forwardRef` دالة render (render function) كوسيط (argument). ويستدعي React هذه الدالة مع `props` و`ref`:

```js
const MyInput = forwardRef(function MyInput(props, ref) {
  return (
    <label>
      {props.label}
      <input ref={ref} />
    </label>
  );
});
```

#### المعاملات {/*render-parameters*/}

* `props`: الـ props التي مرّرها الـ component الأب (parent).

* `ref`: السمة `ref` التي مرّرها الـ component الأب. يمكن أن يكون `ref` كائنًا (object) أو دالة (function). وإذا لم يمرّر الـ component الأب ref فستكون قيمته `null`. عليك إما تمرير `ref` الذي استقبلته إلى component آخر، أو تمريره إلى [`useImperativeHandle`.](/reference/react/useImperativeHandle)

#### القيمة المُرجعة {/*render-returns*/}

تُرجع `forwardRef` component في React يمكنك عمل render له في JSX. وعلى خلاف الـ components في React المعرَّفة كدوال (function) عادية، يستطيع الـ component الذي تُرجعه `forwardRef` استقبال `ref` بوصفه prop.

---

## الاستخدام {/*usage*/}

### عرض عقدة DOM للـ component الأب {/*exposing-a-dom-node-to-the-parent-component*/}

افتراضيًا، تكون عقد DOM (DOM node) في كل component خاصة به. لكن من المفيد أحيانًا عرض عقدة DOM للأب (parent)، مثلًا للسماح له بإعطائها التركيز. ولتفعيل ذلك، لُفّ تعريف الـ component بـ `forwardRef()`:

```js {3,11}
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} />
    </label>
  );
});
```

ستستقبل <CodeStep step={1}>ref</CodeStep> كوسيط (argument) ثانٍ بعد الـ props. مرّره إلى عقدة DOM التي تريد عرضها:

```js {8} [[1, 3, "ref"], [1, 8, "ref", 30]]
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});
```

يتيح هذا للـ component الأب `Form` الوصول إلى <CodeStep step={2}>عقدة DOM الخاصة بـ `<input>`</CodeStep> التي يعرضها `MyInput`:

```js [[1, 2, "ref"], [1, 10, "ref", 41], [2, 5, "ref.current"]]
function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <MyInput label="Enter your name:" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

يمرّر هذا الـ component `Form` [ref](/reference/react/useRef#manipulating-the-dom-with-a-ref) إلى `MyInput`. و*يمرّر* الـ component `MyInput` ذلك الـ ref إلى وسم المتصفح `<input>`. وبذلك يستطيع الـ component `Form` الوصول إلى عقدة DOM الخاصة بـ `<input>` واستدعاء [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) عليها.

تذكّر أن عرض ref لعقدة DOM داخل الـ component يجعل تغيير البنية الداخلية للـ component لاحقًا أصعب. وعادةً ستعرض عقد DOM من الـ components القابلة لإعادة الاستخدام والمنخفضة المستوى مثل الأزرار أو حقول النص، لكنك لن تفعل ذلك مع الـ components على مستوى التطبيق مثل الصورة الشخصية أو التعليق.

<Recipes titleText="أمثلة على تمرير ref">

#### إعطاء التركيز لحقل نص {/*focusing-a-text-input*/}

يؤدي النقر على الزر إلى إعطاء التركيز للحقل. يعرّف الـ component `Form` الـ ref ويمرّره إلى الـ component `MyInput`. ويمرّر الـ component `MyInput` ذلك الـ ref إلى `<input>` في المتصفح. وبذلك يستطيع الـ component `Form` إعطاء التركيز لـ `<input>`.

<Sandpack>

```js
import { useRef } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <MyInput label="Enter your name:" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/MyInput.js
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

</Sandpack>

<Solution />

#### تشغيل فيديو وإيقافه مؤقتًا {/*playing-and-pausing-a-video*/}

يؤدي النقر على الزر إلى استدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) على عقدة DOM (DOM node) الخاصة بـ `<video>`. يعرّف الـ component `App` الـ ref ويمرّره إلى الـ component `MyVideoPlayer`. ويمرّر الـ component `MyVideoPlayer` ذلك الـ ref إلى عقدة `<video>` في المتصفح. وبذلك يستطيع الـ component `App` تشغيل `<video>` وإيقافه مؤقتًا.

<Sandpack>

```js
import { useRef } from 'react';
import MyVideoPlayer from './MyVideoPlayer.js';

export default function App() {
  const ref = useRef(null);
  return (
    <>
      <button onClick={() => ref.current.play()}>
        Play
      </button>
      <button onClick={() => ref.current.pause()}>
        Pause
      </button>
      <br />
      <MyVideoPlayer
        ref={ref}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        type="video/mp4"
        width="250"
      />
    </>
  );
}
```

```js src/MyVideoPlayer.js
import { forwardRef } from 'react';

const VideoPlayer = forwardRef(function VideoPlayer({ src, type, width }, ref) {
  return (
    <video width={width} ref={ref}>
      <source
        src={src}
        type={type}
      />
    </video>
  );
});

export default VideoPlayer;
```

```css
button { margin-bottom: 10px; margin-right: 10px; }
```

</Sandpack>

<Solution />

</Recipes>

---

### تمرير ref عبر عدة components {/*forwarding-a-ref-through-multiple-components*/}

بدلًا من تمرير `ref` إلى عقدة DOM (DOM node)، يمكنك تمريره إلى component خاص بك مثل `MyInput`:

```js {1,5}
const FormField = forwardRef(function FormField(props, ref) {
  // ...
  return (
    <>
      <MyInput ref={ref} />
      ...
    </>
  );
});
```

إذا كان الـ component `MyInput` يمرّر ref إلى `<input>` الخاص به، فسيعطيك الـ ref الخاص بـ `FormField` ذلك `<input>`:

```js {2,5,10}
function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <FormField label="Enter your name:" ref={ref} isRequired={true} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

يعرّف الـ component `Form` الـ ref ويمرّره إلى `FormField`. ويمرّر الـ component `FormField` ذلك الـ ref إلى `MyInput`، الذي يمرّره بدوره إلى عقدة DOM الخاصة بـ `<input>` في المتصفح. هكذا يصل `Form` إلى عقدة DOM تلك.


<Sandpack>

```js
import { useRef } from 'react';
import FormField from './FormField.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
  }

  return (
    <form>
      <FormField label="Enter your name:" ref={ref} isRequired={true} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/FormField.js
import { forwardRef, useState } from 'react';
import MyInput from './MyInput.js';

const FormField = forwardRef(function FormField({ label, isRequired }, ref) {
  const [value, setValue] = useState('');
  return (
    <>
      <MyInput
        ref={ref}
        label={label}
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      {(isRequired && value === '') &&
        <i>Required</i>
      }
    </>
  );
});

export default FormField;
```


```js src/MyInput.js
import { forwardRef } from 'react';

const MyInput = forwardRef((props, ref) => {
  const { label, ...otherProps } = props;
  return (
    <label>
      {label}
      <input {...otherProps} ref={ref} />
    </label>
  );
});

export default MyInput;
```

```css
input, button {
  margin: 5px;
}
```

</Sandpack>

---

### عرض مقبض أمري بدلًا من عقدة DOM {/*exposing-an-imperative-handle-instead-of-a-dom-node*/}

بدلًا من عرض عقدة DOM (DOM node) كاملة، يمكنك عرض كائن (object) مخصص يسمى *مقبضًا أمريًا (imperative handle)* يحتوي على مجموعة أضيق من الدوال. ولفعل ذلك ستحتاج إلى تعريف ref منفصل يحتفظ بعقدة DOM:

```js {2,6}
const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  // ...

  return <input {...props} ref={inputRef} />;
});
```

مرّر `ref` الذي استقبلته إلى [`useImperativeHandle`](/reference/react/useImperativeHandle) وحدّد القيمة التي تريد عرضها عبر `ref`:

```js {6-15}
import { forwardRef, useRef, useImperativeHandle } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input {...props} ref={inputRef} />;
});
```

إذا حصل component ما على ref إلى `MyInput`، فسيستقبل كائنك `{ focus, scrollIntoView }` فقط بدلًا من عقدة DOM. يتيح لك هذا حصر المعلومات التي تعرضها عن عقدة DOM في أدنى حد.

<Sandpack>

```js
import { useRef } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
    // This won't work because the DOM node isn't exposed:
    // ref.current.style.opacity = 0.5;
  }

  return (
    <form>
      <MyInput placeholder="Enter your name" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/MyInput.js
import { forwardRef, useRef, useImperativeHandle } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input {...props} ref={inputRef} />;
});

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

</Sandpack>

[اقرأ المزيد عن استخدام المقابض الأمرية.](/reference/react/useImperativeHandle)

<Pitfall>

**لا تفرط في استخدام الـ refs.** استخدم الـ refs فقط للسلوكيات *الأمرية* التي لا يمكنك التعبير عنها كـ props: مثل التمرير إلى عقدة، أو إعطاء التركيز لعقدة، أو تشغيل رسم متحرك، أو تحديد نص، وما إلى ذلك.

**إذا كان بإمكانك التعبير عن شيء ما كـ prop، فلا ينبغي أن تستخدم ref.** فمثلًا، بدلًا من عرض مقبض أمري مثل `{ open, close }` من الـ component `Modal`، من الأفضل أن تأخذ `isOpen` كـ prop هكذا `<Modal isOpen={isOpen} />`. ويمكن أن تساعدك [الـ Effects](/learn/synchronizing-with-effects) في عرض السلوكيات الأمرية عبر الـ props.

</Pitfall>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### الـ component الخاص بي ملفوف بـ `forwardRef`، لكن `ref` الخاص به دائمًا `null` {/*my-component-is-wrapped-in-forwardref-but-the-ref-to-it-is-always-null*/}

يعني هذا عادةً أنك نسيت أن تستخدم فعليًا `ref` الذي استقبلته.

فمثلًا، هذا الـ component لا يفعل أي شيء بـ `ref` الخاص به:

```js {1}
const MyInput = forwardRef(function MyInput({ label }, ref) {
  return (
    <label>
      {label}
      <input />
    </label>
  );
});
```

للإصلاح، مرّر `ref` إلى عقدة DOM (DOM node) أو إلى component آخر يقبل ref:

```js {1,5}
const MyInput = forwardRef(function MyInput({ label }, ref) {
  return (
    <label>
      {label}
      <input ref={ref} />
    </label>
  );
});
```

وقد تكون قيمة `ref` الخاص بـ `MyInput` هي `null` أيضًا إذا كان جزء من المنطق شرطيًا:

```js {1,5}
const MyInput = forwardRef(function MyInput({ label, showInput }, ref) {
  return (
    <label>
      {label}
      {showInput && <input ref={ref} />}
    </label>
  );
});
```

إذا كانت `showInput` تساوي `false`، فلن يُمرَّر الـ ref إلى أي عقدة، وسيبقى الـ ref الخاص بـ `MyInput` فارغًا. ومن السهل جدًا ألّا تنتبه لهذا إذا كان الشرط مخفيًا داخل component آخر، مثل `Panel` في هذا المثال:

```js {5,7}
const MyInput = forwardRef(function MyInput({ label, showInput }, ref) {
  return (
    <label>
      {label}
      <Panel isExpanded={showInput}>
        <input ref={ref} />
      </Panel>
    </label>
  );
});
```
