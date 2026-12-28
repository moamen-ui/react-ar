---
title: forwardRef
---

<Deprecated>

في React 19 لم تعد `forwardRef` ضرورية. مرّر `ref` كخاصية (prop) بدلًا منها.

ستصبح `forwardRef` مهملة (deprecated) في إصدار قادم. اعرف المزيد [هنا](/blog/2024/04/25/react-19#ref-as-a-prop).

</Deprecated>

<Intro>

تتيح لك `forwardRef` أن يعرض مكوّنك (component) عقدة DOM للمكوّن الأب باستخدام [مرجع (ref).](/learn/manipulating-the-dom-with-refs)

```js
const SomeComponent = forwardRef(render)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `forwardRef(render)` {/*forwardref*/}

استدعِ `forwardRef()` ليتمكن مكوّنك من استقبال مرجع (ref) وتمريره إلى مكوّن ابن:

```js
import { forwardRef } from 'react';

const MyInput = forwardRef(function MyInput(props, ref) {
  // ...
});
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `render`: دالة التصيير (render) الخاصة بمكوّنك. يستدعي React هذه الدالة مع الخصائص (props) و`ref` اللذين استقبلهما مكوّنك من أبيه. وستكون شيفرة JSX التي تُرجعها هي مخرجات مكوّنك.

#### القيمة المُرجعة {/*returns*/}

تُرجع `forwardRef` مكوّن React يمكنك تصييره في JSX. وعلى خلاف مكوّنات React المعرَّفة كدوال عادية، يستطيع المكوّن الذي تُرجعه `forwardRef` أيضًا استقبال الخاصية `ref`.

#### محاذير {/*caveats*/}

* في الوضع الصارم (Strict Mode)، **سيستدعي React دالة التصيير مرتين** ليساعدك على [اكتشاف الشوائب غير المقصودة.](/reference/react/useState#my-initializer-or-updater-function-runs-twice) هذا السلوك خاص ببيئة التطوير فقط ولا يؤثر على الإنتاج. وإذا كانت دالة التصيير نقية (كما ينبغي)، فلن يؤثر ذلك على منطق مكوّنك. وسيُتجاهل ناتج أحد الاستدعاءين.


---

### الدالة `render` {/*render-function*/}

تقبل `forwardRef` دالة تصيير كوسيط. ويستدعي React هذه الدالة مع `props` و`ref`:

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

* `props`: الخصائص التي مرّرها المكوّن الأب.

* `ref`: السمة `ref` التي مرّرها المكوّن الأب. يمكن أن يكون `ref` كائنًا أو دالة. وإذا لم يمرّر المكوّن الأب مرجعًا فستكون قيمته `null`. عليك إما تمرير `ref` الذي استقبلته إلى مكوّن آخر، أو تمريره إلى [`useImperativeHandle`.](/reference/react/useImperativeHandle)

#### القيمة المُرجعة {/*render-returns*/}

تُرجع `forwardRef` مكوّن React يمكنك تصييره في JSX. وعلى خلاف مكوّنات React المعرَّفة كدوال عادية، يستطيع المكوّن الذي تُرجعه `forwardRef` استقبال الخاصية `ref`.

---

## الاستخدام {/*usage*/}

### عرض عقدة DOM للمكوّن الأب {/*exposing-a-dom-node-to-the-parent-component*/}

افتراضيًا، تكون عقد DOM في كل مكوّن خاصة به. لكن من المفيد أحيانًا عرض عقدة DOM للأب، مثلًا للسماح له بإعطائها التركيز. ولتفعيل ذلك، لُفّ تعريف مكوّنك بـ `forwardRef()`:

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

ستستقبل <CodeStep step={1}>ref</CodeStep> كوسيط ثانٍ بعد الخصائص. مرّره إلى عقدة DOM التي تريد عرضها:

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

يتيح هذا للمكوّن الأب `Form` الوصول إلى <CodeStep step={2}>عقدة DOM الخاصة بـ `<input>`</CodeStep> التي يعرضها `MyInput`:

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

يمرّر هذا المكوّن `Form` [مرجعًا](/reference/react/useRef#manipulating-the-dom-with-a-ref) إلى `MyInput`. و*يمرّر* المكوّن `MyInput` ذلك المرجع إلى وسم المتصفح `<input>`. وبذلك يستطيع المكوّن `Form` الوصول إلى عقدة DOM الخاصة بـ `<input>` واستدعاء [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) عليها.

تذكّر أن عرض مرجع لعقدة DOM داخل مكوّنك يجعل تغيير البنية الداخلية لمكوّنك لاحقًا أصعب. وعادةً ستعرض عقد DOM من المكوّنات القابلة لإعادة الاستخدام والمنخفضة المستوى مثل الأزرار أو حقول النص، لكنك لن تفعل ذلك مع مكوّنات مستوى التطبيق مثل الصورة الشخصية أو التعليق.

<Recipes titleText="Examples of forwarding a ref">

#### إعطاء التركيز لحقل نص {/*focusing-a-text-input*/}

يؤدي النقر على الزر إلى إعطاء التركيز للحقل. يعرّف المكوّن `Form` مرجعًا ويمرّره إلى المكوّن `MyInput`. ويمرّر المكوّن `MyInput` ذلك المرجع إلى `<input>` في المتصفح. وبذلك يستطيع المكوّن `Form` إعطاء التركيز لـ `<input>`.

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

يؤدي النقر على الزر إلى استدعاء [`play()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) و[`pause()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause) على عقدة DOM الخاصة بـ `<video>`. يعرّف المكوّن `App` مرجعًا ويمرّره إلى المكوّن `MyVideoPlayer`. ويمرّر المكوّن `MyVideoPlayer` ذلك المرجع إلى عقدة `<video>` في المتصفح. وبذلك يستطيع المكوّن `App` تشغيل `<video>` وإيقافه مؤقتًا.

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

### تمرير مرجع عبر عدة مكوّنات {/*forwarding-a-ref-through-multiple-components*/}

بدلًا من تمرير `ref` إلى عقدة DOM، يمكنك تمريره إلى مكوّن خاص بك مثل `MyInput`:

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

إذا كان المكوّن `MyInput` يمرّر مرجعًا إلى `<input>` الخاص به، فسيعطيك المرجع الموجّه إلى `FormField` ذلك `<input>`:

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

يعرّف المكوّن `Form` مرجعًا ويمرّره إلى `FormField`. ويمرّر المكوّن `FormField` ذلك المرجع إلى `MyInput`، الذي يمرّره بدوره إلى عقدة DOM الخاصة بـ `<input>` في المتصفح. هكذا يصل `Form` إلى عقدة DOM تلك.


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

بدلًا من عرض عقدة DOM كاملة، يمكنك عرض كائن مخصص يسمى *مقبضًا أمريًا (imperative handle)* يحتوي على مجموعة أضيق من الدوال. ولفعل ذلك ستحتاج إلى تعريف مرجع منفصل يحتفظ بعقدة DOM:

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

إذا حصل مكوّن ما على مرجع إلى `MyInput`، فسيستقبل كائنك `{ focus, scrollIntoView }` فقط بدلًا من عقدة DOM. يتيح لك هذا حصر المعلومات التي تعرضها عن عقدة DOM في أدنى حد.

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

**لا تفرط في استخدام المراجع.** استخدم المراجع فقط للسلوكيات *الأمرية* التي لا يمكنك التعبير عنها كخصائص: مثل التمرير إلى عقدة، أو إعطاء التركيز لعقدة، أو تشغيل رسم متحرك، أو تحديد نص، وما إلى ذلك.

**إذا كان بإمكانك التعبير عن شيء ما كخاصية، فلا ينبغي أن تستخدم مرجعًا.** فمثلًا، بدلًا من عرض مقبض أمري مثل `{ open, close }` من المكوّن `Modal`، من الأفضل أن تأخذ `isOpen` كخاصية هكذا `<Modal isOpen={isOpen} />`. ويمكن أن تساعدك [التأثيرات (Effects)](/learn/synchronizing-with-effects) في عرض السلوكيات الأمرية عبر الخصائص.

</Pitfall>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### مكوّني ملفوف بـ `forwardRef`، لكن `ref` الخاص به دائمًا `null` {/*my-component-is-wrapped-in-forwardref-but-the-ref-to-it-is-always-null*/}

يعني هذا عادةً أنك نسيت أن تستخدم فعليًا `ref` الذي استقبلته.

فمثلًا، هذا المكوّن لا يفعل أي شيء بـ `ref` الخاص به:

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

للإصلاح، مرّر `ref` إلى عقدة DOM أو إلى مكوّن آخر يقبل مرجعًا:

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

إذا كانت `showInput` تساوي `false`، فلن يُمرَّر المرجع إلى أي عقدة، وسيبقى المرجع الخاص بـ `MyInput` فارغًا. ومن السهل جدًا ألّا تنتبه لهذا إذا كان الشرط مخفيًا داخل مكوّن آخر، مثل `Panel` في هذا المثال:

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
